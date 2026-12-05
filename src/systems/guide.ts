/** 첫 판 안내: 안내를 다 보기 전 런의 1-1에서만 (순수 함수) */
import type { StageRef } from './run';

export type GuideStep = 'dummy' | 'roomLocked' | 'skill' | 'hurt' | 'roomClear' | 'portal';

export function guideActive(guideDone: boolean, stage: StageRef, overflow: boolean): boolean {
  return !guideDone && !overflow && stage.chapter === 1 && stage.stage === 1;
}

/** 전투 칸 웨이브를 reduce개 줄인다 (최소 1 웨이브는 남긴다) */
export function guideWaves<T>(waves: readonly T[], reduce: number): T[] {
  return waves.slice(0, Math.max(Math.min(1, waves.length), waves.length - reduce));
}
