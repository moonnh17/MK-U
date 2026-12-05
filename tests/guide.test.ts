import { describe, expect, it } from 'vitest';
import { gameData } from '../src/data/index';
import { codexSections } from '../src/systems/codex';
import { guideActive, guideWaves } from '../src/systems/guide';

describe('첫 판 안내', () => {
  it('안내를 다 보기 전 본편 런의 1-1에서만 켜진다', () => {
    expect(guideActive(false, { chapter: 1, stage: 1 }, false)).toBe(true);
    expect(guideActive(true, { chapter: 1, stage: 1 }, false)).toBe(false);
    expect(guideActive(false, { chapter: 1, stage: 2 }, false)).toBe(false);
    expect(guideActive(false, { chapter: 1, stage: 1 }, true)).toBe(false);
  });

  it('전투 칸 웨이브를 줄이되 1 웨이브는 남긴다', () => {
    expect(guideWaves([1, 2, 3], 1)).toEqual([1, 2]);
    expect(guideWaves([1, 2], 5)).toEqual([1]);
    expect(guideWaves([], 1)).toEqual([]);
    expect(guideWaves([1, 2, 3], 0)).toEqual([1, 2, 3]);
  });

  it('연습 더미는 공격하지 않고 보상이 없으며 도감에 들지 않는다', () => {
    const def = gameData.enemies.enemies.find((e) => e.id === gameData.mapgen.guide.dummyEnemy)!;
    expect(def.contactDamage).toBe(0);
    expect(def.attacks ?? []).toEqual([]);
    expect(def.energyOrbs).toEqual([0, 0]);
    expect(def.coins).toEqual([0, 0]);
    const ids = codexSections(gameData, 'monsters').flatMap((s) => s.entries.map((e) => e.id));
    expect(ids).not.toContain(def.id);
  });

  it('안내 단계마다 제미니 대사가 있다', () => {
    for (const step of ['dummy', 'roomLocked', 'skill', 'hurt', 'roomClear', 'portal']) {
      expect(gameData.gemini.minis.some((m) => m.event === 'guide' && m.when === step)).toBe(true);
    }
  });
});
