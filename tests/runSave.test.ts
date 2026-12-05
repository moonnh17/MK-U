import { describe, expect, it } from 'vitest';
import { newPlayerState } from '../src/core/session';
import { defaultSave, parseSave } from '../src/core/save';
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
