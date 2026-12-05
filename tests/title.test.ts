import { describe, expect, it } from 'vitest';
import { stepFocus, titleMenu } from '../src/systems/title';

describe('시작창 메뉴', () => {
  it('이어할 런·로그인이 없으면 그 칸은 꺼진다', () => {
    const m = titleMenu({ hasRun: false, accounts: false });
    expect(m.map((x) => x.id)).toEqual(['start', 'continue', 'codex', 'settings', 'account']);
    expect(m.filter((x) => !x.enabled).map((x) => x.id)).toEqual(['continue', 'account']);
    expect(titleMenu({ hasRun: true, accounts: true }).every((x) => x.enabled)).toBe(true);
  });

  it('위아래로 고르면 꺼진 칸을 건너뛰고 끝에서 넘어간다', () => {
    const m = titleMenu({ hasRun: false, accounts: false });
    expect(stepFocus(m, 0, 1)).toBe(2);
    expect(stepFocus(m, 2, -1)).toBe(0);
    expect(stepFocus(m, 3, 1)).toBe(0);
    expect(stepFocus(m, 0, -1)).toBe(3);
  });
});
