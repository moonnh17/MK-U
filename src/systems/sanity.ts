/**
 * 정신력 (순수 함수). 정신 피해로 줄고 시간이 지나면 회복한다. 0이 되면 패닉.
 * 패닉 중 받는 정신 피해는 체력 피해로 바뀐다. 패닉에서 벗어나면 잠깐 극복 상태(정신 피해 감소·회복 증가).
 */
import type { SanityConfig } from '../types/data';

export interface SanityState {
  sanity: number;
  sanityMax: number;
  panic: boolean;
  /** 극복 남은 시간(초). 예전 저장에는 없다 */
  overcomeLeft?: number;
}

/** 아이템이 바꾸는 정신력 규칙 */
export interface SanityMods {
  /** 패닉 중 회복 배율 (기숲 비석의 조각: 0.5 → 패닉이 2배 오래감) */
  panicRegenMul: number;
  /** 패닉에서 벗어나면 드는 극복 시간 (0이면 들지 않음) */
  overcomeSec: number;
  /** 늘 극복 상태 (케플러의 혼천의) */
  alwaysOvercome: boolean;
}

export const NO_MODS: SanityMods = { panicRegenMul: 1, overcomeSec: 0, alwaysOvercome: false };

/** bonus: 아이템·영구 강화로 늘어난 양 */
export function sanityMaxFor(bonus: number, c: Pick<SanityConfig, 'base'>): number {
  return Math.max(1, c.base + bonus);
}

/** 아트로스 비석 필사본: 정신력이 낮을수록 피해 증가 */
export function lowSanityBonus(sanity: number, sanityMax: number, maxDamage: number): number {
  return maxDamage * (1 - Math.min(1, sanity / Math.max(1, sanityMax)));
}

/** 지금 극복 상태인지 (패닉 중에는 아니다) */
export function overcoming(s: SanityState, alwaysOvercome: boolean): boolean {
  return !s.panic && (alwaysOvercome || (s.overcomeLeft ?? 0) > 0);
}

/** 정신 피해. mul: 받는 정신 피해 배율(극복). hpDamage: 패닉 중이라 체력 피해로 바뀐 양 */
export function applyMental(s: SanityState, amount: number, mul = 1): { sanity: number; panic: boolean; hpDamage: number } {
  const v = amount * mul;
  if (v <= 0) return { sanity: s.sanity, panic: s.panic, hpDamage: 0 };
  if (s.panic) return { sanity: s.sanity, panic: true, hpDamage: v };
  const sanity = Math.max(0, s.sanity - v);
  return { sanity, panic: sanity <= 0, hpDamage: 0 };
}

/**
 * 한 프레임: 패닉이면 빠르게 회복해 벗어나고(벗어나면 극복 시작), 보스와 마주하면 줄고, 아니면 회복한다.
 * 극복 중에는 회복이 c.overcome.regenMul배
 */
export function stepSanity(
  s: SanityState,
  dt: number,
  facingBoss: boolean,
  c: SanityConfig,
  mods: SanityMods = { ...NO_MODS, overcomeSec: c.overcome.durationSec },
): { sanity: number; panic: boolean; overcomeLeft: number } {
  if (s.panic) {
    const sanity = Math.min(s.sanityMax, s.sanity + c.panic.regenPerSec * mods.panicRegenMul * dt);
    const panic = sanity < s.sanityMax * c.panic.exitRatio;
    return { sanity, panic, overcomeLeft: panic ? 0 : mods.overcomeSec };
  }
  const overcomeLeft = Math.max(0, (s.overcomeLeft ?? 0) - dt);
  if (facingBoss) {
    const sanity = Math.max(0, s.sanity - c.bossDrainPerSec * dt);
    return { sanity, panic: sanity <= 0, overcomeLeft: sanity <= 0 ? 0 : overcomeLeft };
  }
  const regen = c.regenPerSec * (overcoming(s, mods.alwaysOvercome) ? c.overcome.regenMul : 1);
  return { sanity: Math.min(s.sanityMax, s.sanity + regen * dt), panic: false, overcomeLeft };
}
