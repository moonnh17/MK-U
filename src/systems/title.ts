/** 시작창 메뉴: 항목 목록과 위아래 고르기 (순수 함수) */

export type TitleItemId = 'start' | 'continue' | 'codex' | 'settings' | 'account';

export interface TitleItem {
  id: TitleItemId;
  enabled: boolean;
  /** 아직 없는 기능 ('준비 중' 표시) */
  soon?: boolean;
  /** 이어하기: 이어할 스테이지 */
  stage?: { chapter: number; stage: number };
}

/** run: 이어할 런의 스테이지(없으면 null) / accounts: 로그인을 쓸 수 있다 */
export function titleMenu(opts: { run: { chapter: number; stage: number } | null; accounts: boolean }): TitleItem[] {
  return [
    { id: 'start', enabled: true },
    opts.run ? { id: 'continue', enabled: true, stage: { chapter: opts.run.chapter, stage: opts.run.stage } } : { id: 'continue', enabled: false },
    { id: 'codex', enabled: true },
    { id: 'settings', enabled: true },
    { id: 'account', enabled: opts.accounts, soon: !opts.accounts },
  ];
}

/** 처음 고를 칸: 이어할 런이 있으면 이어하기 */
export function initialFocus(items: readonly TitleItem[]): number {
  const i = items.findIndex((it) => it.id === 'continue' && it.enabled);
  return i >= 0 ? i : 0;
}

/** from에서 step(±1)만큼 움직여 다음 켜진 항목으로 (끝에서 반대쪽으로 넘어간다) */
export function stepFocus(items: readonly TitleItem[], from: number, step: 1 | -1): number {
  const n = items.length;
  for (let i = 1; i <= n; i++) {
    const j = (((from + step * i) % n) + n) % n;
    if (items[j]!.enabled) return j;
  }
  return from;
}
