/** 런 이어하기: 스테이지를 시작할 때의 씬 데이터를 저장용 JSON으로 (순수 함수) */
import type { RunSave } from '../core/save';
import type { RunSceneData } from '../scenes/run/shared';
import type { StageRef } from './run';

/** 포탈 도착 연출(warpIn)은 빼고 나머지를 깊은 복사한다 (이후 플레이로 바뀌어도 저장은 그대로) */
export function makeRunSave(seed: number, stage: StageRef, data: RunSceneData): RunSave {
  const { warpIn: _warp, ...rest } = data;
  return { seed, chapter: stage.chapter, stage: stage.stage, data: JSON.parse(JSON.stringify(rest)) as Record<string, unknown> };
}

/** 저장 → 씬 시작 데이터 */
export function runSceneData(save: RunSave): RunSceneData {
  return save.data as RunSceneData;
}
