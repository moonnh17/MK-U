import { describe, expect, it } from 'vitest';
import { formatText } from '../src/core/text';
import { gameData } from '../src/data/index';
import ko from '../src/data/text/ko.json';
import { itemDescText, itemInfo } from '../src/ui/itemCard';

const t = (key: string, vars?: Record<string, string>) => formatText(ko as Record<string, string>, key, vars);
const item = (id: string) => gameData.items.items.find((x) => x.id === id)!;

describe('아이템 설명 (도감·게임 안 공용)', () => {
  it('수치 줄, 능력 이름·설명, 플레이버를 한 벌로', () => {
    const i = itemInfo(item('gisupStone'), gameData.groupMultipliers, t);
    expect(i.desc).toContain('-70');
    expect(i.abilityName).toBe(t('item.gisupStone.ability'));
    expect(i.ability).toContain('패닉');
    expect(i.flavor).toBe(t('codex.itemFlavor.gisupStone'));
  });
  it('게임 안 한 덩어리 글: 수치 줄 다음 줄에 "능력 이름: 설명"', () => {
    const s = itemDescText(item('gisupStone'), gameData.groupMultipliers, t);
    expect(s.split('\n')).toHaveLength(2);
    expect(s.split('\n')[1]!.startsWith(`${t('item.gisupStone.ability')}: `)).toBe(true);
  });
  it('채워지지 않은 자리({…})가 남는 아이템 설명이 없다', () => {
    for (const def of gameData.items.items) {
      const i = itemInfo(def, gameData.groupMultipliers, t);
      expect(`${i.desc} ${i.abilityName} ${i.ability}`, def.id).not.toMatch(/\{\w+\}/);
    }
  });
});
