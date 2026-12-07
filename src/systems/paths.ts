/**
 * 각성자의 길 (오버플로우 전용, 순수 함수).
 * 스킬을 더 고를 수 없게 되면(마기법사는 한 학파 스킬을 모두 최대 레벨로 올리면) 열린다.
 * 첫 선택은 길 offerCount개 중 하나(리롤 가능), 그 뒤로는 고른 길의 레벨업 카드만 나온다. 레벨은 끝없이 오르고 표시는 displayMaxLevel+까지.
 */
import type { Rng } from '../core/rng';
import type { AwakenedPathsData, HackDef, PathDef, PathId, SkillDef } from '../types/data';
import type { SkillLoadout } from './skills';

export interface PathState {
  unlocked: boolean;
  id: PathId | null;
  level: number;
  /** 해킹 상점 구매 횟수 (해킹 id → 횟수) */
  hacks: Record<string, number>;
}

/** 길 카드: 고르면 그 길로 정하고(첫 선택) 레벨 +1 */
export type PathCard = { kind: 'path'; pathId: PathId; level: number };

export function newPathState(): PathState {
  return { unlocked: false, id: null, level: 0, hacks: {} };
}

/** 지금 걷는 길 (아직 안 골랐으면 null) */
export function activePath(s: PathState | undefined, data: AwakenedPathsData): PathDef | null {
  if (!s?.id || s.level <= 0) return null;
  return data.paths.find((p) => p.id === s.id) ?? null;
}

/** 이 길의 수치: 레벨 × 값 (상한이 있으면 거기까지). 다른 길이면 0 */
export function pathValue(s: PathState | undefined, data: AwakenedPathsData, id: PathId, key: string): number {
  const def = activePath(s, data);
  if (!def || def.id !== id) return 0;
  const v = (def.values[key] ?? 0) * s!.level;
  const cap = def.caps?.[key];
  return cap === undefined ? v : Math.min(cap, v);
}

export function onPath(s: PathState | undefined, data: AwakenedPathsData, id: PathId): boolean {
  return activePath(s, data)?.id === id;
}

/** 길 카드: 첫 선택이면 서로 다른 길 offerCount장, 그 뒤로는 고른 길 하나 */
export function pathCards(rng: Rng, s: PathState, data: AwakenedPathsData): PathCard[] {
  if (s.id) return [{ kind: 'path', pathId: s.id, level: s.level + 1 }];
  const pool = [...data.paths];
  const out: PathCard[] = [];
  while (out.length < data.offerCount && pool.length > 0) {
    const i = rng.int(0, pool.length - 1);
    out.push({ kind: 'path', pathId: pool[i]!.id, level: 1 });
    pool.splice(i, 1);
  }
  return out;
}

/** 길 카드를 골랐다: 첫 선택이면 그 길로 정하고 레벨 +1 */
export function pickPath(s: PathState, id: PathId): PathState {
  if (s.id && s.id !== id) return s;
  return { ...s, id, level: s.level + 1 };
}

/** 레벨 표시: 상한을 넘으면 '99+' */
export function pathLevelText(level: number, max: number): string {
  return level > max ? `${max}+` : String(level);
}

/** 마기법사 해금: 자기 직업의 한 학파 스킬(구현된 것)을 모두 최대 레벨로 가졌는지 */
export function schoolMastered(lo: SkillLoadout, skills: readonly SkillDef[], job: string, schools: readonly string[], maxLevel: number, implemented: (id: string) => boolean): boolean {
  return schools.some((school) => {
    const list = skills.filter((s) => s.job === job && s.school === school && implemented(s.id));
    return list.length > 0 && list.every((s) => (lo.owned[s.id]?.level ?? 0) >= maxLevel);
  });
}

// ---------- 해킹 상점 (레굴루스) ----------

export function hackCost(def: HackDef, bought: number): number {
  return Math.round(def.baseCost * Math.pow(def.growth, bought));
}

export function hackMaxed(def: HackDef, bought: number): boolean {
  return def.max !== undefined && bought >= def.max;
}

/** 산 해킹의 합 (종류별) */
export function hackTotal(s: PathState | undefined, data: AwakenedPathsData, kind: HackDef['kind']): number {
  if (!s) return 0;
  return data.hacks.filter((h) => h.kind === kind).reduce((sum, h) => sum + h.value * (s.hacks[h.id] ?? 0), 0);
}

/** 해킹 한 번 사기: 마기 입자가 모자라거나 최대면 null */
export function buyHack(s: PathState, def: HackDef, coins: number): { state: PathState; coins: number } | null {
  const n = s.hacks[def.id] ?? 0;
  const cost = hackCost(def, n);
  if (hackMaxed(def, n) || coins < cost) return null;
  return { state: { ...s, hacks: { ...s.hacks, [def.id]: n + 1 } }, coins: coins - cost };
}
