import { describe, expect, it } from 'vitest';
import { Rng } from '../src/core/rng';
import { gameData as d } from '../src/data/index';
import { buyHack, hackCost, hackTotal, newPathState, pathCards, pathLevelText, pathValue, pickPath, schoolMastered, type PathState } from '../src/systems/paths';
import { emptyLoadout } from '../src/systems/skills';
import { crystalBreakdown, newRunRecord } from '../src/systems/runRecord';

const P = d.overflow.paths;

describe('각성자의 길', () => {
  it('첫 선택은 서로 다른 길 3장, 고른 뒤로는 그 길 한 장', () => {
    const s = { ...newPathState(), unlocked: true };
    const cards = pathCards(new Rng(1), s, P);
    expect(cards).toHaveLength(P.offerCount);
    expect(new Set(cards.map((c) => c.pathId)).size).toBe(P.offerCount);
    const picked = pickPath(s, 'sirius');
    expect(pathCards(new Rng(2), picked, P)).toEqual([{ kind: 'path', pathId: 'sirius', level: 2 }]);
    // 다른 길은 고를 수 없다
    expect(pickPath(picked, 'atria')).toBe(picked);
  });

  it('수치는 레벨 × 값, 상한이 있으면 거기까지, 다른 길은 0', () => {
    const s = { ...newPathState(), unlocked: true, id: 'rasalgethi' as const, level: 10 };
    expect(pathValue(s, P, 'rasalgethi', 'meleeDamage')).toBeCloseTo(0.4);
    expect(pathValue({ ...s, level: 1000 }, P, 'rasalgethi', 'lifesteal')).toBe(0.3);
    expect(pathValue(s, P, 'sirius', 'mythicChance')).toBe(0);
  });

  it('99를 넘으면 99+로 보이고 효과는 계속 오른다', () => {
    expect(pathLevelText(99, P.displayMaxLevel)).toBe('99');
    expect(pathLevelText(150, P.displayMaxLevel)).toBe('99+');
    const s = { ...newPathState(), id: 'betelgeuse' as const, level: 150 };
    expect(pathValue(s, P, 'betelgeuse', 'skillDamage')).toBeCloseTo(4.5);
  });

  it('마기법사: 한 학파 스킬을 모두 최대 레벨로 가지면 해금', () => {
    const lo = emptyLoadout(3);
    const school = d.skills.skills.filter((s) => s.job === 'magiMage' && s.school === 'hwigang');
    expect(school.length).toBeGreaterThan(0);
    expect(schoolMastered(lo, d.skills.skills, 'magiMage', ['hwigang', 'baekon'], d.skills.maxLevel, () => true)).toBe(false);
    for (const s of school) lo.owned[s.id] = { level: d.skills.maxLevel, awakened: false, order: 0 };
    expect(schoolMastered(lo, d.skills.skills, 'magiMage', ['hwigang', 'baekon'], d.skills.maxLevel, () => true)).toBe(true);
  });

  it('해킹: 값은 산 횟수만큼 오르고, 모자라거나 최대면 못 산다', () => {
    const h = P.hacks.find((x) => x.max !== undefined)!;
    let s: PathState = { ...newPathState(), id: 'regulus', level: 1 };
    expect(hackCost(h, 0)).toBe(h.baseCost);
    expect(buyHack(s, h, h.baseCost - 1)).toBeNull();
    const r = buyHack(s, h, h.baseCost)!;
    expect(r.coins).toBe(0);
    s = r.state;
    expect(hackTotal(s, P, h.kind)).toBeCloseTo(h.value);
    expect(buyHack({ ...s, hacks: { [h.id]: h.max! } }, h, 1e9)).toBeNull();
  });

  it('레굴루스: 결산 결정에 길 보너스 줄이 붙는다', () => {
    const r = { ...newRunRecord(), stagesCleared: 10 };
    const base = crystalBreakdown(r, false, d.meta.crystals);
    const up = crystalBreakdown(r, false, d.meta.crystals, 0.5);
    expect(up.lines.at(-1)!.key).toBe('path');
    expect(up.total).toBe(base.total + Math.round(base.subtotal * 0.5));
  });
});
