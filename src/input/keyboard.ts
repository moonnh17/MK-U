import { BUTTON_ACTIONS, type ButtonAction, type Vec2 } from '../core/actions';
import type { InputSourceState } from './inputManager';

export type DebugKey = 'toggle' | 'revealMap' | 'invincible' | 'clearRoom';

/** keybindings.json 형태. 키는 KeyboardEvent.code (배열 = 여러 키 허용) */
export interface KeybindingsData {
  move: { up: string[]; down: string[]; left: string[]; right: string[] };
  buttons: Record<ButtonAction, string[]>;
  /** 디버그 단축키 (게임 명령이 아님) */
  debug: Record<DebugKey, string[]>;
}

function debugKeyOf(code: string, b: KeybindingsData): DebugKey | null {
  for (const [k, codes] of Object.entries(b.debug) as [DebugKey, string[]][]) if (codes.includes(code)) return k;
  return null;
}

/** 눌린 키 코드 집합 → 이동 벡터 + 눌린 버튼 (순수 함수) */
export function resolveKeyboard(down: ReadonlySet<string>, b: KeybindingsData): InputSourceState {
  const any = (codes: readonly string[]) => codes.some((c) => down.has(c));
  let x = 0;
  let y = 0;
  if (any(b.move.left)) x -= 1;
  if (any(b.move.right)) x += 1;
  if (any(b.move.up)) y -= 1;
  if (any(b.move.down)) y += 1;
  const len = Math.hypot(x, y);
  const move: Vec2 = len > 0 ? { x: x / len, y: y / len } : { x: 0, y: 0 };

  const held = new Set<ButtonAction>();
  for (const action of BUTTON_ACTIONS) {
    if (any(b.buttons[action])) held.add(action);
  }
  return { move, held };
}

/** 이 키 코드가 게임에 묶여 있는지 (브라우저 기본 동작을 막을지 판단) */
export function isBoundKey(code: string, b: KeybindingsData): boolean {
  if (debugKeyOf(code, b)) return true;
  if (Object.values(b.move).some((codes) => codes.includes(code))) return true;
  return BUTTON_ACTIONS.some((a) => b.buttons[a].includes(code));
}

/** 글 입력 칸(로그인 창 등)에 치는 키는 게임 명령으로 바꾸지 않는다 */
export function isTyping(e: { target: EventTarget | null }): boolean {
  const t = e.target as { tagName?: string; isContentEditable?: boolean } | null;
  return !!t && (t.isContentEditable === true || t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT');
}

/** 브라우저 키 이벤트를 받아 눌린 키 집합을 유지한다. */
export class KeyboardSource {
  private down = new Set<string>();
  private readonly onKeyDown = (e: KeyboardEvent) => {
    if (isTyping(e) || !isBoundKey(e.code, this.bindings)) return;
    e.preventDefault();
    if (e.repeat) return;
    const debugKey = debugKeyOf(e.code, this.bindings);
    if (debugKey) {
      this.onDebugKey?.(debugKey);
      return;
    }
    this.down.add(e.code);
    this.onActivity?.();
  };
  private readonly onKeyUp = (e: KeyboardEvent) => {
    if (isTyping(e) || !isBoundKey(e.code, this.bindings)) return;
    e.preventDefault();
    this.down.delete(e.code);
  };
  private readonly onBlur = () => this.down.clear();
  /** 마우스 커서: 게임 캔버스 안 비율 (마우스만, 터치는 무시) */
  private pointer: Vec2 | null = null;
  private readonly onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const canvas = document.querySelector('canvas');
    if (!canvas) return;
    const r = canvas.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    this.pointer = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };

  /** 키보드를 쓰기 시작했을 때(UI 모드 자동 전환용) */
  onActivity?: () => void;
  onDebugKey?: (key: DebugKey) => void;

  constructor(private readonly bindings: KeybindingsData) {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    window.addEventListener('pointermove', this.onPointerMove);
  }

  state(): InputSourceState {
    return { ...resolveKeyboard(this.down, this.bindings), pointer: this.pointer };
  }

  destroy(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    window.removeEventListener('pointermove', this.onPointerMove);
  }
}
