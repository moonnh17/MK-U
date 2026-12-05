/** 시작창 메뉴: 항목 목록과 위아래 고르기 (순수 함수) */

export type TitleItemId = 'start' | 'continue' | 'codex' | 'settings' | 'account';

export interface TitleItem {
  id: TitleItemId;
  enabled: boolean;
  /** 이어하기: 이어할 스테이지 */
  stage?: { chapter: number; stage: number };
  /** 계정: 로그인한 이름 (있으면 '로그아웃') */
  name?: string;
}

/**
 * run: 이어할 런의 스테이지(없으면 null) / account: 로그인한 이름(게스트 null)
 * ready: 시작 때 서버와 맞추기가 끝났다 (그 전에는 게임 시작·이어하기·로그인을 막는다)
 */
export function titleMenu(opts: { run: { chapter: number; stage: number } | null; account: string | null; ready: boolean }): TitleItem[] {
  const { ready } = opts;
  return [
    { id: 'start', enabled: ready },
    opts.run ? { id: 'continue', enabled: ready, stage: { chapter: opts.run.chapter, stage: opts.run.stage } } : { id: 'continue', enabled: false },
    { id: 'codex', enabled: true },
    { id: 'settings', enabled: true },
    opts.account !== null ? { id: 'account', enabled: ready, name: opts.account } : { id: 'account', enabled: ready },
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
