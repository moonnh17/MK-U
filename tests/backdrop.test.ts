import { describe, expect, it } from 'vitest';
import { backdropFor } from '../src/systems/backdrop';
import { gameData } from '../src/data';

const tiers = [
  { fromStage: 1, spriteKey: 'a', color: '#000', parallax: 0.7, alpha: 1 },
  { fromStage: 3, spriteKey: 'b', color: '#000', parallax: 0.7, alpha: 1 },
];

describe('방 바깥 풍경', () => {
  it('스테이지에 맞는 단계: 1~2는 앞, 3~5는 뒤', () => {
    expect([1, 2, 3, 4, 5].map((s) => backdropFor(tiers, s)?.spriteKey)).toEqual(['a', 'a', 'b', 'b', 'b']);
  });
  it('없으면 undefined, 첫 단계보다 앞 스테이지는 첫 단계', () => {
    expect(backdropFor(undefined, 1)).toBeUndefined();
    expect(backdropFor(tiers, 0)?.spriteKey).toBe('a');
  });
  it('데이터: 챕터마다 X-1과 X-3부터 다른 풍경', () => {
    for (const c of ['1', '2', '3']) {
      const list = gameData.ui.backdrops[c]!;
      expect(backdropFor(list, 1)!.spriteKey).not.toBe(backdropFor(list, 3)!.spriteKey);
      expect(backdropFor(list, 2)!.spriteKey).toBe(backdropFor(list, 1)!.spriteKey);
      expect(backdropFor(list, 5)!.spriteKey).toBe(backdropFor(list, 3)!.spriteKey);
    }
  });
});
