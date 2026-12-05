/** 시작창 메뉴: 항목 목록과 위아래 고르기 (순수 함수) */

export type TitleItemId = 'start' | 'continue' | 'codex' | 'settings' | 'account';

export interface TitleItem {
  id: TitleItemId;
  enabled: boolean;
}

/** hasRun: 이어할 런이 있다 / accounts: 로그인을 쓸 수 있다 */
export function titleMenu(opts: { hasRun: boolean; accounts: boolean }): TitleItem[] {
  return [
    { id: 'start', enabled: true },
    { id: 'continue', enabled: opts.hasRun },
    { id: 'codex', enabled: true },
    { id: 'settings', enabled: true },
    { id: 'account', enabled: opts.accounts },
  ];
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
