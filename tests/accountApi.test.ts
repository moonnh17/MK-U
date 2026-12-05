import { beforeEach, describe, expect, it } from 'vitest';
import { handleApi, LIMITS, type Db } from '../worker/api';
import { validName, validPassword } from '../worker/auth';
import { memoryDb, type SqliteDb } from './helpers/memoryDb';

const T0 = 1_800_000_000_000;
let db: Db;
let raw: SqliteDb;

async function call(method: string, path: string, body?: unknown, token?: string, now = T0): Promise<{ status: number; data: Record<string, unknown> }> {
  const headers: Record<string, string> = {};
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await handleApi(new Request(`https://mku.test${path}`, { method, headers, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body) }), db, now);
  return { status: res.status, data: (await res.json()) as Record<string, unknown> };
}

beforeEach(() => {
  ({ db, raw } = memoryDb());
});

describe('계정 API', () => {
  it('아이디·비밀번호 규칙', () => {
    expect(validName('미모사_01')).toBe(true);
    expect(validName('a')).toBe(false);
    expect(validName('띄어 쓰기')).toBe(false);
    expect(validName('abcdefghijklm')).toBe(false);
    expect(validPassword('1234567')).toBe(false);
    expect(validPassword('12345678')).toBe(true);
  });

  it('가입하면 토큰을 주고, 비밀번호 원문은 저장하지 않는다', async () => {
    const r = await call('POST', '/api/signup', { name: 'Hectar', password: 'secret-pass' });
    expect(r.status).toBe(200);
    expect(r.data.name).toBe('Hectar');
    expect(String(r.data.token)).toMatch(/^[0-9a-f]{64}$/);
    const row = raw.prepare('SELECT pw_hash, pw_salt FROM users').get() as { pw_hash: string; pw_salt: string };
    expect(row.pw_hash).not.toContain('secret-pass');
    expect(row.pw_hash).toHaveLength(64);
    const s = raw.prepare('SELECT token_hash FROM sessions').get() as { token_hash: string };
    expect(s.token_hash).not.toBe(r.data.token);
  });

  it('대소문자만 다른 아이디는 이미 있는 것으로 본다', async () => {
    await call('POST', '/api/signup', { name: 'Hectar', password: 'secret-pass' });
    expect((await call('POST', '/api/signup', { name: 'hectar', password: 'other-pass' })).data.error).toBe('nameTaken');
    expect((await call('POST', '/api/signup', { name: 'x', password: 'secret-pass' })).data.error).toBe('badName');
    expect((await call('POST', '/api/signup', { name: 'acro', password: 'short' })).data.error).toBe('badPassword');
    expect((await call('POST', '/api/signup', 'not json')).data.error).toBe('badRequest');
  });

  it('로그인: 맞으면 토큰, 틀리면 거절, 5번 연달아 틀리면 10분 잠금', async () => {
    await call('POST', '/api/signup', { name: 'Acro', password: 'secret-pass' });
    expect((await call('POST', '/api/login', { name: 'acro', password: 'secret-pass' })).status).toBe(200);
    expect((await call('POST', '/api/login', { name: 'nobody', password: 'secret-pass' })).data.error).toBe('wrongLogin');
    for (let i = 0; i < LIMITS.maxFails - 1; i++) expect((await call('POST', '/api/login', { name: 'Acro', password: 'wrong-pass' })).data.error).toBe('wrongLogin');
    expect((await call('POST', '/api/login', { name: 'Acro', password: 'wrong-pass' })).data.error).toBe('locked');
    // 잠긴 동안은 맞는 비밀번호도 거절
    expect((await call('POST', '/api/login', { name: 'Acro', password: 'secret-pass' }, undefined, T0 + 1000)).data.error).toBe('locked');
    expect((await call('POST', '/api/login', { name: 'Acro', password: 'secret-pass' }, undefined, T0 + LIMITS.lockMs + 1)).status).toBe(200);
  });

  it('저장: 없으면 null, 올린 뒤 그대로 받고, 토큰이 없거나 만료면 거절', async () => {
    const token = String((await call('POST', '/api/signup', { name: 'Gemini', password: 'secret-pass' })).data.token);
    expect((await call('GET', '/api/save', undefined, token)).data.save).toBeNull();
    const save = JSON.stringify({ version: 1, crystals: 99 });
    expect((await call('PUT', '/api/save', { save }, token, T0 + 5)).data.updatedAt).toBe(T0 + 5);
    const got = await call('GET', '/api/save', undefined, token);
    expect(got.data).toEqual({ save, updatedAt: T0 + 5 });
    expect((await call('GET', '/api/save')).status).toBe(401);
    expect((await call('GET', '/api/save', undefined, 'f'.repeat(64))).status).toBe(401);
    expect((await call('GET', '/api/save', undefined, token, T0 + LIMITS.sessionMs + 1)).status).toBe(401);
  });

  it('저장은 JSON 문자열만, 너무 크면 거절', async () => {
    const token = String((await call('POST', '/api/signup', { name: 'Gemini', password: 'secret-pass' })).data.token);
    expect((await call('PUT', '/api/save', { save: '{broken' }, token)).data.error).toBe('badRequest');
    expect((await call('PUT', '/api/save', { save: 3 }, token)).data.error).toBe('badRequest');
    expect((await call('PUT', '/api/save', { save: JSON.stringify('x'.repeat(LIMITS.maxSave)) }, token)).data.error).toBe('tooLarge');
  });

  it('로그아웃하면 그 토큰은 더 못 쓴다 (다른 기기 토큰은 그대로)', async () => {
    const a = String((await call('POST', '/api/signup', { name: 'Gemini', password: 'secret-pass' })).data.token);
    const b = String((await call('POST', '/api/login', { name: 'Gemini', password: 'secret-pass' })).data.token);
    expect((await call('POST', '/api/logout', undefined, a)).status).toBe(200);
    expect((await call('GET', '/api/save', undefined, a)).status).toBe(401);
    expect((await call('GET', '/api/save', undefined, b)).status).toBe(200);
    expect((await call('GET', '/api/nothing')).status).toBe(404);
  });
});
