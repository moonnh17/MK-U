import type { BackdropDef } from '../types/data';

/** 이 스테이지의 방 바깥 풍경: fromStage가 스테이지 이하인 마지막 단계 (없으면 첫 단계) */
export function backdropFor(list: readonly BackdropDef[] | undefined, stage: number): BackdropDef | undefined {
  if (!list?.length) return undefined;
  return [...list].reverse().find((b) => b.fromStage <= stage) ?? list[0];
}
