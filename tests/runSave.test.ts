import { describe, expect, it } from 'vitest';
import { newPlayerState } from '../src/core/session';
import { defaultSave, parseSave, pushHistory, type RunHistoryEntry } from '../src/core/save';
import { bestReached } from '../src/ui/historyWindow';
import { gameData } from '../src/data/index';
import { makeRunSave, runSceneData } from '../src/systems/runSave';

describe('런 이어하기 저장', () => {
  it('플레이어 상태가 JSON을 거쳐도 그대로다 (Set·Infinity 같은 값이 없다)', () => {
    for (const job of gameData.jobs.jobs.map((j) => j.id)) {
      const p = newPlayerState(gameData, job);
      expect(JSON.parse(JSON.stringify(p))).toEqual(p);
    }
  });

  it('스테이지 시작 데이터를 복사해 두고, 저장 문자열을 거쳐 되살린다', () => {
    const player = newPlayerState(gameData);
    const rs = makeRunSave(42, { chapter: 2, stage: 3 }, { stage: { chapter: 2, stage: 3 }, player, offers: [], warpIn: true });
    player.hp = 1;
    const back = parseSave(JSON.stringify({ ...defaultSave(), run: rs })).run!;
    expect(back.seed).toBe(42);
    expect([back.chapter, back.stage]).toEqual([2, 3]);
    const data = runSceneData(back);
    expect(data.warpIn).toBeUndefined();
    expect(data.player!.hp).toBe(newPlayerState(gameData).hp);
  });

  it('새 런은 직업만 남아 같은 시드로 처음부터 다시 시작한다', () => {
    const rs = makeRunSave(7, { chapter: 1, stage: 1 }, { job: 'magiScholar', overflow: false });
    expect(runSceneData(rs)).toEqual({ job: 'magiScholar', overflow: false });
  });

  it('깨진 런 저장은 버린다', () => {
    for (const run of [null, 3, { seed: 'x', chapter: 1, stage: 1, data: {} }, { seed: 1, chapter: 0, stage: 1, data: {} }, { seed: 1, chapter: 1, stage: 1, data: [] }]) {
      expect(parseSave(JSON.stringify({ ...defaultSave(), run })).run).toBeNull();
    }
  });
});

describe('아크로 미모사 처치 기록 (시작창 로고)', () => {
  it('없던 옛 저장은 false, 저장한 값은 그대로 되읽는다', () => {
    const { acroCleared: _, ...old } = defaultSave();
    expect(parseSave(JSON.stringify(old)).acroCleared).toBe(false);
    expect(parseSave(JSON.stringify({ ...defaultSave(), acroCleared: true })).acroCleared).toBe(true);
  });
});

describe('관측 기록 (끝난 런)', () => {
  const run = (o: Partial<RunHistoryEntry>): RunHistoryEntry => ({ job: 'magiScholar', advancement: null, overflow: false, cleared: false, chapter: 1, stage: 2, playSec: 60, kills: 5, bossKills: 0, crystals: 3, at: 1, ...o });
  it('새 기록이 앞, 최대 수까지만', () => {
    let list: RunHistoryEntry[] = [];
    for (let i = 0; i < 5; i++) list = pushHistory(list, run({ at: i }), 3);
    expect(list.map((h) => h.at)).toEqual([4, 3, 2]);
  });
  it('옛 저장은 빈 목록, 깨진 칸은 버리고 나머지는 되읽는다', () => {
    const { history: _, ...old } = defaultSave();
    expect(parseSave(JSON.stringify(old)).history).toEqual([]);
    const got = parseSave(JSON.stringify({ ...defaultSave(), history: [run({ cleared: true }), { nope: 1 }, 'x'] })).history;
    expect(got).toEqual([run({ cleared: true })]);
  });
  it('본편 최고 도달은 오버플로우를 빼고 고른다', () => {
    expect(bestReached([])).toBeNull();
    expect(bestReached([run({ chapter: 2, stage: 1 }), run({ chapter: 1, stage: 5 }), run({ overflow: true, chapter: 5, stage: 3 })])).toEqual({ chapter: 2, stage: 1 });
  });
});
