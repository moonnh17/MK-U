import { describe, expect, it } from 'vitest';
import { AccountApi, AccountSync, hasProgress, saveKeyFor, ACCOUNT_KEY } from '../src/core/account';
import { defaultSave, SAVE_KEY, SaveStore, type KeyValueStore } from '../src/core/save';
import { handleApi } from '../worker/api';
import { memoryDb } from './helpers/memoryDb';

/** 기기 하나: 자기 localStorage + 같은 서버 */
function device(server: ReturnType<typeof memoryDb>, online = { on: true }) {
  const m = new Map<string, string>();
  const store: KeyValueStore = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
  const fetchFn = (async (url: string, init?: RequestInit) => {
    if (!online.on) throw new TypeError('offline');
    return handleApi(new Request(`https://mku.test${url}`, init), server.db);
  }) as unknown as typeof fetch;
  const save = new SaveStore(store);
  const sync = new AccountSync(save, store, new AccountApi(fetchFn), 0);
  return { m, save, sync, online };
}

const tick = () => new Promise((r) => setTimeout(r, 5));

describe('계정 저장 동기화', () => {
  it('게스트 진행이 있으면 가입할 때 옮길지 묻고, 옮기면 계정 저장이 된다', async () => {
    const server = memoryDb();
    const a = device(server);
    a.save.data.crystals = 120;
    a.save.data.firstRunDone = true;
    a.save.write();
    expect(hasProgress(a.save.data)).toBe(true);
    const r = await a.sync.login('Hectar', 'secret-pass', true);
    expect(r).toEqual({ ok: true, needsImport: true });
    a.sync.finishLogin(true);
    await a.sync.flush();
    expect(a.save.currentKey).toBe(saveKeyFor('Hectar'));
    expect(a.save.data.crystals).toBe(120);
    // 새 계정은 첫 대화부터 (게스트 칸은 그대로)
    expect(a.save.data.firstRunDone).toBe(false);
    expect(a.sync.status).toBe('synced');
    // 게스트 칸은 그대로 남는다
    expect(JSON.parse(a.m.get(SAVE_KEY)!).crystals).toBe(120);
    expect(JSON.parse(a.m.get(SAVE_KEY)!).firstRunDone).toBe(true);
  });

  it('옮기지 않으면 계정은 처음부터', async () => {
    const a = device(memoryDb());
    a.save.data.crystals = 5;
    a.save.write();
    await a.sync.login('Acro', 'secret-pass', true);
    a.sync.finishLogin(false);
    expect(a.save.data.crystals).toBe(0);
  });

  it('다른 기기에서 로그인하면 서버 저장을 받고, 쓰면 다시 올라간다', async () => {
    const server = memoryDb();
    const a = device(server);
    await a.sync.login('Gemini', 'secret-pass', true);
    a.save.data.crystals = 300;
    a.save.write();
    await a.sync.flush();

    const b = device(server);
    expect((await b.sync.login('gemini', 'secret-pass', false)).ok).toBe(true);
    expect(b.save.data.crystals).toBe(300);
    b.save.data.crystals = 10;
    b.save.write();
    await b.sync.flush();

    // a가 다시 켜면 서버(b의 진행)를 받는다
    const a2 = new AccountSync(new SaveStore({ getItem: (k) => a.m.get(k) ?? null, setItem: (k, v) => void a.m.set(k, v), removeItem: (k) => void a.m.delete(k) }), { getItem: (k) => a.m.get(k) ?? null, setItem: (k, v) => void a.m.set(k, v), removeItem: (k) => void a.m.delete(k) }, (a.sync as unknown as { api: AccountApi }).api, 0);
    const s2 = (a2 as unknown as { save: SaveStore }).save;
    await a2.start();
    expect(a2.info?.name).toBe('Gemini');
    expect(s2.data.crystals).toBe(10);
  });

  it('오프라인에서 쓴 것은 이 기기에 남았다가 다음 시작 때 올라간다', async () => {
    const server = memoryDb();
    const a = device(server);
    await a.sync.login('Mimosa', 'secret-pass', true);
    a.online.on = false;
    a.save.data.crystals = 77;
    a.save.write();
    await a.sync.flush();
    expect(a.sync.status).toBe('offline');
    a.online.on = true;
    // 다시 시작: 못 올린 게 있으니 이 기기 것이 이긴다
    await a.sync.start();
    expect(a.sync.status).toBe('synced');
    const b = device(server);
    await b.sync.login('Mimosa', 'secret-pass', false);
    expect(b.save.data.crystals).toBe(77);
  });

  it('로그아웃하면 게스트 저장으로 돌아가고 로그인 정보를 지운다', async () => {
    const a = device(memoryDb());
    a.save.data.crystals = 1;
    a.save.write();
    await a.sync.login('Kaiser', 'secret-pass', true);
    a.sync.finishLogin(false);
    a.save.data.crystals = 50;
    a.save.write();
    await a.sync.logout();
    await tick();
    expect(a.sync.status).toBe('guest');
    expect(a.m.has(ACCOUNT_KEY)).toBe(false);
    expect(a.save.currentKey).toBe(SAVE_KEY);
    expect(a.save.data.crystals).toBe(1);
  });

  it('틀린 비밀번호·서버 없음은 오류 코드로', async () => {
    const server = memoryDb();
    const a = device(server);
    await a.sync.login('Orion', 'secret-pass', true);
    const b = device(server);
    expect(await b.sync.login('Orion', 'nope-nope', false)).toMatchObject({ ok: false, error: 'wrongLogin' });
    b.online.on = false;
    expect(await b.sync.login('Orion', 'secret-pass', false)).toMatchObject({ ok: false, error: 'offline' });
    expect(defaultSave().crystals).toBe(0);
  });
});
