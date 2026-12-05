import { describe, expect, it } from 'vitest';
import { initialFocus, stepFocus, titleMenu } from '../src/systems/title';

describe('시작창 메뉴', () => {
  it('이어할 런이 없으면 이어하기만 꺼진다', () => {
    const m = titleMenu({ run: null, account: null, ready: true });
    expect(m.map((x) => x.id)).toEqual(['start', 'continue', 'codex', 'settings', 'account']);
    expect(m.filter((x) => !x.enabled).map((x) => x.id)).toEqual(['continue']);
    expect(m[4]!.name).toBeUndefined();
    expect(initialFocus(m)).toBe(0);
  });

  it('이어할 런이 있으면 이어하기에 스테이지를 적고 먼저 고른다, 로그인하면 이름', () => {
    const m = titleMenu({ run: { chapter: 2, stage: 3 }, account: '미모사', ready: true });
    expect(m.every((x) => x.enabled)).toBe(true);
    expect(m[1]!.stage).toEqual({ chapter: 2, stage: 3 });
    expect(m[4]!.name).toBe('미모사');
    expect(initialFocus(m)).toBe(1);
  });

  it('서버와 맞추는 동안은 도감·설정만', () => {
    const m = titleMenu({ run: { chapter: 1, stage: 2 }, account: 'a', ready: false });
    expect(m.filter((x) => x.enabled).map((x) => x.id)).toEqual(['codex', 'settings']);
    expect(initialFocus(m)).toBe(0);
  });

  it('위아래로 고르면 꺼진 칸을 건너뛰고 끝에서 넘어간다', () => {
    const m = titleMenu({ run: null, account: null, ready: true });
    expect(stepFocus(m, 0, 1)).toBe(2);
    expect(stepFocus(m, 2, -1)).toBe(0);
    expect(stepFocus(m, 4, 1)).toBe(0);
    expect(stepFocus(m, 0, -1)).toBe(4);
  });
});
