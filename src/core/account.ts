/**
 * 계정 로그인과 저장 동기화.
 * - 로그인 정보(이름·토큰)는 이 브라우저에 남겨 다음 실행에도 로그인 상태로 시작한다.
 * - 계정 저장은 이 기기에도 계정 칸(mku.save@이름)으로 남기고, 쓸 때마다 조금 모아서 서버에 올린다.
 * - 서버에 아직 못 올린 변경이 있으면(dirty) 이 기기 것이 이기고, 없으면 서버 것을 받는다(다른 기기에서 한 진행).
 * - 두 기기에서 동시에 하면 나중에 올린 쪽이 이긴다.
 */
import { accountSaveKey, defaultSave, SAVE_KEY, type KeyValueStore, type SaveData, type SaveStore } from './save';

export const ACCOUNT_KEY = 'mku.account';
const dirtyKey = (key: string) => `mku.dirty@${key}`;

export interface AccountInfo {
  name: string;
  token: string;
}

/** 서버 오류 코드 (worker/api.ts) + 연결 실패 */
export type AccountError = 'badRequest' | 'badName' | 'badPassword' | 'nameTaken' | 'wrongLogin' | 'locked' | 'unauthorized' | 'tooLarge' | 'notFound' | 'server' | 'offline';

type Result<T> = { ok: true; value: T } | { ok: false; error: AccountError; retrySec?: number };

/** 서버 API (fetch를 넣을 수 있게: 테스트) */
export class AccountApi {
  constructor(
    private readonly fetchFn: typeof fetch = (...a) => fetch(...a),
    private readonly base = '',
  ) {}

  private async call<T>(method: string, path: string, body?: unknown, token?: string, keepalive = false): Promise<Result<T>> {
    let res: Response;
    try {
      res = await this.fetchFn(`${this.base}/api/${path}`, {
        method,
        keepalive,
        // 서버가 멈춰 있어도 시작창이 오래 기다리지 않게
        signal: keepalive ? undefined : AbortSignal.timeout(8000),
        headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      return { ok: false, error: 'offline' };
    }
    let data: Record<string, unknown> = {};
    try {
      data = (await res.json()) as Record<string, unknown>;
    } catch {
      // 서버가 JSON이 아닌 걸 돌려줬다 (개발 서버에 API가 없을 때 등)
      return { ok: false, error: res.ok ? 'server' : 'offline' };
    }
    if (!res.ok) return { ok: false, error: (typeof data.error === 'string' ? data.error : 'server') as AccountError, retrySec: typeof data.retrySec === 'number' ? data.retrySec : undefined };
    return { ok: true, value: data as T };
  }

  signup(name: string, password: string) {
    return this.call<AccountInfo>('POST', 'signup', { name, password });
  }
  login(name: string, password: string) {
    return this.call<AccountInfo>('POST', 'login', { name, password });
  }
  logout(token: string) {
    return this.call<{ ok: true }>('POST', 'logout', undefined, token);
  }
  pull(token: string) {
    return this.call<{ save: string | null; updatedAt: number }>('GET', 'save', undefined, token);
  }
  push(token: string, save: string, keepalive = false) {
    return this.call<{ updatedAt: number }>('PUT', 'save', { save }, token, keepalive);
  }
}

/** 게스트 저장에 옮길 만한 진행이 있는지 */
export function hasProgress(s: SaveData): boolean {
  const d = defaultSave();
  return s.crystals > 0 || s.firstRunDone || s.run !== null || s.storyCleared || s.pastShards > 0 || s.codex.enemies.length + s.codex.items.length + s.codex.weapons.length > 0 || JSON.stringify(s.upgrades) !== JSON.stringify(d.upgrades);
}

/** 계정 이름 → 이 기기의 계정 저장 칸 */
export function saveKeyFor(name: string): string {
  return accountSaveKey(name.normalize('NFC').toLowerCase());
}

export type SyncStatus = 'guest' | 'synced' | 'pending' | 'offline';

export class AccountSync {
  info: AccountInfo | null = null;
  status: SyncStatus = 'guest';
  /** 상태가 바뀌면 (시작창 표시) */
  onChange: (() => void) | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  /** 시작 때 서버와 맞추기가 끝나면 (시작창은 그때까지 게임 시작을 막는다) */
  ready: Promise<void> = Promise.resolve();
  /** 로그인 직후 게스트 진행을 옮길지 묻는 동안: 이 계정 정보로 기다린다 */
  private pendingLogin: AccountInfo | null = null;

  constructor(
    private readonly save: SaveStore,
    private readonly store: KeyValueStore | null,
    private readonly api = new AccountApi(),
    private readonly pushDelayMs = 1500,
  ) {
    save.onWrite = () => this.markDirty();
  }

  /** 시작: 남아 있는 로그인으로 계정 저장을 열고 서버와 맞춘다 */
  async start(): Promise<void> {
    const raw = this.get(ACCOUNT_KEY);
    try {
      const v = raw ? (JSON.parse(raw) as AccountInfo) : null;
      if (v && typeof v.name === 'string' && typeof v.token === 'string') this.info = v;
    } catch {
      this.info = null;
    }
    if (!this.info) return this.setStatus('guest');
    this.save.use(saveKeyFor(this.info.name));
    await this.reconcile();
  }

  /** 이 기기에 못 올린 게 있으면 올리고, 없으면 서버 것을 받는다 */
  private async reconcile(): Promise<void> {
    const info = this.info!;
    if (this.isDirty()) return this.flush();
    const r = await this.api.pull(info.token);
    if (!r.ok) return this.handleFail(r.error);
    if (r.value.save !== null) this.save.use(saveKeyFor(info.name), r.value.save);
    this.setStatus('synced');
  }

  /** 로그인·가입. 게스트 진행이 있고 계정에 저장이 없으면 needsImport → finishLogin으로 답한다 */
  async login(name: string, password: string, signup: boolean): Promise<{ ok: true; needsImport: boolean } | { ok: false; error: AccountError; retrySec?: number }> {
    const r = signup ? await this.api.signup(name, password) : await this.api.login(name, password);
    if (!r.ok) return r;
    const pulled = await this.api.pull(r.value.token);
    if (!pulled.ok) return pulled;
    const guest = this.save.data;
    if (pulled.value.save === null && this.save.currentKey === SAVE_KEY && hasProgress(guest)) {
      this.pendingLogin = r.value;
      return { ok: true, needsImport: true };
    }
    this.adopt(r.value, pulled.value.save);
    return { ok: true, needsImport: false };
  }

  /** 게스트 진행을 계정으로 옮길지 답 (옮기지 않으면 새 계정은 처음부터) */
  finishLogin(importGuest: boolean): void {
    const info = this.pendingLogin;
    if (!info) return;
    this.pendingLogin = null;
    // 옮겨 와도 새 계정은 캡슐에서 깨어나는 첫 대화부터 본다
    this.adopt(info, JSON.stringify(importGuest ? { ...this.save.data, firstRunDone: false } : defaultSave()));
    this.markDirty();
    void this.flush();
  }

  cancelLogin(): void {
    if (this.pendingLogin) void this.api.logout(this.pendingLogin.token);
    this.pendingLogin = null;
  }

  private adopt(info: AccountInfo, serverSave: string | null): void {
    this.info = info;
    this.set(ACCOUNT_KEY, JSON.stringify(info));
    const key = saveKeyFor(info.name);
    // 이 기기에 못 올린 계정 저장이 있거나 서버에 저장이 없으면 이 기기 계정 칸(없으면 새 저장)을 올린다
    const dirty = this.get(dirtyKey(key)) === '1';
    if (serverSave !== null && !dirty) this.save.use(key, serverSave);
    else this.save.use(key);
    if (dirty || serverSave === null) this.markDirty();
    else this.setStatus('synced');
  }

  /** 로그아웃: 못 올린 걸 올려 보고(실패해도 이 기기 계정 칸에 남는다) 게스트 저장으로 */
  async logout(): Promise<void> {
    if (!this.info) return;
    await this.flush();
    const token = this.info.token;
    this.info = null;
    this.remove(ACCOUNT_KEY);
    this.save.use(SAVE_KEY);
    this.setStatus('guest');
    await this.api.logout(token);
  }

  private markDirty(): void {
    if (!this.info) return;
    this.set(dirtyKey(this.save.currentKey), '1');
    this.setStatus('pending');
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.flush(), this.pushDelayMs);
  }

  /** 지금 서버에 올린다. keepalive: 페이지를 닫는 중 */
  async flush(keepalive = false): Promise<void> {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    if (!this.info || !this.isDirty()) return;
    const key = this.save.currentKey;
    const r = await this.api.push(this.info.token, JSON.stringify(this.save.data), keepalive);
    if (!r.ok) return this.handleFail(r.error);
    // 올리는 동안 또 썼으면 dirty를 남긴다
    if (this.save.currentKey === key && this.timer === null) this.remove(dirtyKey(key));
    this.setStatus(this.isDirty() ? 'pending' : 'synced');
  }

  private handleFail(error: AccountError): void {
    // 토큰이 만료·삭제됨: 게스트로 돌아가되 계정 칸과 못 올린 표시는 남긴다 (다시 로그인하면 올라간다)
    if (error === 'unauthorized') {
      this.info = null;
      this.remove(ACCOUNT_KEY);
      this.save.use(SAVE_KEY);
      return this.setStatus('guest');
    }
    this.setStatus('offline');
  }

  private isDirty(): boolean {
    return this.get(dirtyKey(this.save.currentKey)) === '1';
  }

  private setStatus(s: SyncStatus): void {
    this.status = s;
    this.onChange?.();
  }

  private get(k: string): string | null {
    try {
      return this.store?.getItem(k) ?? null;
    } catch {
      return null;
    }
  }
  private set(k: string, v: string): void {
    try {
      this.store?.setItem(k, v);
    } catch {
      // 무시
    }
  }
  private remove(k: string): void {
    try {
      this.store?.removeItem(k);
    } catch {
      // 무시
    }
  }
}
