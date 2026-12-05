import Phaser from 'phaser';
import { getContext, type GameContext } from '../core/context';
import { bus } from '../core/events';
import { fitBaseCamera } from '../entities/art';
import { hexColor } from '../core/scale';
import { pickTrack } from '../systems/music';
import { stepFocus, titleMenu, type TitleItem, type TitleItemId } from '../systems/title';

/**
 * 시작창: Boot 다음에 뜬다. 뒤에는 실험장 색의 격자를 깔고, 메뉴는 DOM(TitleWindow)이 그린다.
 * 위아래(이동)로 고르고 공격·상호작용으로 확인, 도감·설정은 Esc·상호작용으로 닫는다.
 */
export class TitleScene extends Phaser.Scene {
  private ctx!: GameContext;
  private items: TitleItem[] = [];
  private focus = 0;
  /** 지금 열린 하위 창 */
  private sub: 'codex' | 'settings' | null = null;
  /** 이동 입력을 한 번 기울일 때 한 칸만 */
  private lastStep = 0;
  private unsubs: (() => void)[] = [];

  constructor() {
    super('Title');
  }

  create(): void {
    this.ctx = getContext();
    const d = this.ctx.data;
    bus.emit('music', { track: pickTrack(d.sounds.music, { place: 'lab' }) });
    fitBaseCamera(this, d.ui.baseWidth, d.ui.baseHeight, this.ctx.renderScale);
    this.drawBackground();
    // 로그인(C)·런 이어하기(B)는 아직 없다
    this.items = titleMenu({ hasRun: false, accounts: false });
    this.focus = 0;
    this.sub = null;
    this.unsubs.push(
      bus.on('titleAction', ({ id }) => this.act(id)),
      bus.on('codexClose', () => this.closeSub()),
      bus.on('pauseResume', () => this.closeSub()),
    );
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubs.forEach((u) => u());
      this.unsubs = [];
    });
    this.show();
  }

  override update(): void {
    const frame = this.ctx.input.poll();
    if (this.sub) {
      if (frame.pressed.has('pause') || frame.pressed.has('interact')) this.closeSub();
      return;
    }
    const y = frame.move.y;
    const step = y < -0.5 ? -1 : y > 0.5 ? 1 : 0;
    if (step !== 0 && step !== this.lastStep) {
      this.focus = stepFocus(this.items, this.focus, step);
      bus.emit('sfx', { id: 'uiClick' });
      this.render();
    }
    this.lastStep = step;
    if (frame.pressed.has('attack') || frame.pressed.has('interact')) {
      bus.emit('sfx', { id: 'uiClick' });
      this.act(this.items[this.focus]!.id);
    }
  }

  private act(id: TitleItemId): void {
    if (this.sub || !this.items.find((it) => it.id === id)?.enabled) return;
    this.focus = this.items.findIndex((it) => it.id === id);
    if (id === 'start') {
      bus.emit('modal', { kind: null });
      this.scene.start('Lab');
    } else if (id === 'codex') {
      this.sub = 'codex';
      bus.emit('modal', { kind: 'codex' });
      bus.emit('codexShow', {});
    } else if (id === 'settings') {
      this.sub = 'settings';
      bus.emit('modal', { kind: 'settings' });
    }
  }

  private closeSub(): void {
    if (!this.sub) return;
    this.sub = null;
    this.show();
  }

  private show(): void {
    bus.emit('modal', { kind: 'title' });
    this.render();
  }

  private render(): void {
    bus.emit('titleShow', { items: this.items, focus: this.focus });
  }

  /** 실험장 바닥색 + 측정 격자 */
  private drawBackground(): void {
    const d = this.ctx.data;
    const c = d.lab.colors;
    const W = d.ui.baseWidth;
    const H = d.ui.baseHeight;
    const g = this.add.graphics();
    g.fillStyle(hexColor(c.floor), 1).fillRect(0, 0, W, H);
    g.lineStyle(1, hexColor(c.grid), 0.6);
    const cell = d.lab.gridStep;
    for (let x = 0; x <= W; x += cell) g.lineBetween(x, 0, x, H);
    for (let y = 0; y <= H; y += cell) g.lineBetween(0, y, W, y);
  }
}
