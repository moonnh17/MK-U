import { describe, expect, it } from 'vitest';
import { initialFocus, stepFocus, titleMenu } from '../src/systems/title';

describe('시작창 메뉴', () => {
  it('이어할 런·로그인이 없으면 그 칸은 꺼진다 (로그인만 준비 중)', () => {
    const m = titleMenu({ run: null, accounts: false });
    expect(m.map((x) => x.id)).toEqual(['start', 'continue', 'codex', 'settings', 'account']);
    expect(m.filter((x) => !x.enabled).map((x) => x.id)).toEqual(['continue', 'account']);
    expect(m.filter((x) => x.soon).map((x) => x.id)).toEqual(['account']);
    expect(initialFocus(m)).toBe(0);
  });

  it('이어할 런이 있으면 이어하기에 스테이지를 적고 먼저 고른다', () => {
    const m = titleMenu({ run: { chapter: 2, stage: 3 }, accounts: true });
    expect(m.every((x) => x.enabled)).toBe(true);
    expect(m[1]!.stage).toEqual({ chapter: 2, stage: 3 });
    expect(initialFocus(m)).toBe(1);
  });

  it('위아래로 고르면 꺼진 칸을 건너뛰고 끝에서 넘어간다', () => {
    const m = titleMenu({ run: null, accounts: false });
    expect(stepFocus(m, 0, 1)).toBe(2);
    expect(stepFocus(m, 2, -1)).toBe(0);
    expect(stepFocus(m, 3, 1)).toBe(0);
    expect(stepFocus(m, 0, -1)).toBe(3);
  });
});
