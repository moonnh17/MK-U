/**
 * 계정 API: 가입·로그인·로그아웃·저장 불러오기/올리기.
 * POST /api/signup {name, password} → {name, token}
 * POST /api/login  {name, password} → {name, token}
 * POST /api/logout (Bearer)
 * GET  /api/save   (Bearer) → {save: string | null, updatedAt}
 * PUT  /api/save   (Bearer) {save: string} → {updatedAt}
 * 실패는 {error: 코드} (화면 문구는 클라이언트 ko.json의 account.error.<코드>).
 */
import { hashPassword, nameKey, PBKDF2_ITER, randomHex, safeEqual, sha256Hex, validName, validPassword } from './auth';

/** D1에서 쓰는 만큼만 (테스트는 SQLite로 같은 모양을 만든다) */
export interface DbStatement {
  bind(...values: unknown[]): DbStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
}
export interface Db {
  prepare(sql: string): DbStatement;
}

export const LIMITS = {
  sessionMs: 30 * 24 * 3600 * 1000,
  /** 이만큼 연달아 틀리면 잠시 잠근다 */
  maxFails: 5,
  lockMs: 10 * 60 * 1000,
  /** 저장 문자열 최대 길이 */
  maxSave: 1_000_000,
  /** 요청 본문 최대 길이 */
  maxBody: 1_100_000,
};

export type ApiError = 'badRequest' | 'badName' | 'badPassword' | 'nameTaken' | 'wrongLogin' | 'locked' | 'unauthorized' | 'tooLarge' | 'notFound';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const fail = (error: ApiError, status: number, extra: Record<string, unknown> = {}) => json({ error, ...extra }, status);

interface UserRow {
  id: number;
  name: string;
  pw_hash: string;
  pw_salt: string;
  pw_iter: number;
  fail_count: number;
  locked_until: number;
}

async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  const text = await req.text();
  if (text.length > LIMITS.maxBody) return null;
  try {
    const v: unknown = JSON.parse(text);
    return typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

async function newSession(db: Db, userId: number, now: number): Promise<string> {
  const token = randomHex(32);
  await db.prepare('DELETE FROM sessions WHERE user_id = ? AND expires_at < ?').bind(userId, now).run();
  await db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').bind(await sha256Hex(token), userId, now + LIMITS.sessionMs).run();
  return token;
}

/** Bearer 토큰 → 사용자 id (없거나 만료면 null) */
async function authUser(req: Request, db: Db, now: number): Promise<number | null> {
  const m = /^Bearer ([0-9a-f]{64})$/.exec(req.headers.get('authorization') ?? '');
  if (!m) return null;
  const row = await db.prepare('SELECT user_id, expires_at FROM sessions WHERE token_hash = ?').bind(await sha256Hex(m[1]!)).first<{ user_id: number; expires_at: number }>();
  return row && row.expires_at > now ? row.user_id : null;
}

async function signup(req: Request, db: Db, now: number): Promise<Response> {
  const body = await readJson(req);
  if (!body) return fail('badRequest', 400);
  if (!validName(body.name)) return fail('badName', 400);
  if (!validPassword(body.password)) return fail('badPassword', 400);
  const key = nameKey(body.name);
  if (await db.prepare('SELECT id FROM users WHERE name_key = ?').bind(key).first()) return fail('nameTaken', 409);
  const salt = randomHex(16);
  const hash = await hashPassword(body.password, salt);
  try {
    await db.prepare('INSERT INTO users (name, name_key, pw_hash, pw_salt, pw_iter, created_at) VALUES (?, ?, ?, ?, ?, ?)').bind(body.name, key, hash, salt, PBKDF2_ITER, now).run();
  } catch {
    // 동시에 같은 이름으로 가입 (UNIQUE)
    return fail('nameTaken', 409);
  }
  const user = await db.prepare('SELECT id FROM users WHERE name_key = ?').bind(key).first<{ id: number }>();
  return json({ name: body.name, token: await newSession(db, user!.id, now) });
}

async function login(req: Request, db: Db, now: number): Promise<Response> {
  const body = await readJson(req);
  if (!body || typeof body.name !== 'string' || typeof body.password !== 'string') return fail('badRequest', 400);
  const user = await db.prepare('SELECT id, name, pw_hash, pw_salt, pw_iter, fail_count, locked_until FROM users WHERE name_key = ?').bind(nameKey(body.name)).first<UserRow>();
  if (!user) return fail('wrongLogin', 401);
  if (user.locked_until > now) return fail('locked', 429, { retrySec: Math.ceil((user.locked_until - now) / 1000) });
  const hash = await hashPassword(body.password, user.pw_salt, user.pw_iter);
  if (!safeEqual(hash, user.pw_hash)) {
    const fails = user.fail_count + 1;
    const lock = fails >= LIMITS.maxFails;
    await db.prepare('UPDATE users SET fail_count = ?, locked_until = ? WHERE id = ?').bind(lock ? 0 : fails, lock ? now + LIMITS.lockMs : user.locked_until, user.id).run();
    return lock ? fail('locked', 429, { retrySec: LIMITS.lockMs / 1000 }) : fail('wrongLogin', 401);
  }
  if (user.fail_count > 0) await db.prepare('UPDATE users SET fail_count = 0 WHERE id = ?').bind(user.id).run();
  return json({ name: user.name, token: await newSession(db, user.id, now) });
}

export async function handleApi(req: Request, db: Db, now = Date.now()): Promise<Response> {
  const path = new URL(req.url).pathname;
  const route = `${req.method} ${path}`;
  if (route === 'POST /api/signup') return signup(req, db, now);
  if (route === 'POST /api/login') return login(req, db, now);
  if (route !== 'POST /api/logout' && route !== 'GET /api/save' && route !== 'PUT /api/save') return fail('notFound', 404);

  const userId = await authUser(req, db, now);
  if (userId === null) return fail('unauthorized', 401);
  if (route === 'POST /api/logout') {
    const token = req.headers.get('authorization')!.slice('Bearer '.length);
    await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256Hex(token)).run();
    return json({ ok: true });
  }
  if (route === 'GET /api/save') {
    const row = await db.prepare('SELECT data, updated_at FROM saves WHERE user_id = ?').bind(userId).first<{ data: string; updated_at: number }>();
    return json({ save: row?.data ?? null, updatedAt: row?.updated_at ?? 0 });
  }
  const body = await readJson(req);
  if (!body) return fail('badRequest', 400);
  if (typeof body.save !== 'string') return fail('badRequest', 400);
  if (body.save.length > LIMITS.maxSave) return fail('tooLarge', 413);
  try {
    JSON.parse(body.save);
  } catch {
    return fail('badRequest', 400);
  }
  await db
    .prepare('INSERT INTO saves (user_id, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at')
    .bind(userId, body.save, now)
    .run();
  return json({ updatedAt: now });
}
