import Phaser from 'phaser';
import { getContext, type GameContext } from '../core/context';
import { bus } from '../core/events';
import { fitBaseCamera } from '../entities/art';
import { hexColor } from '../core/scale';
import { pickTrack } from '../systems/music';
import { runSceneData } from '../systems/runSave';
import { initialFocus, stepFocus, titleMenu, type TitleItem, type TitleItemId } from '../systems/title';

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
  /** 진행 중인 런을 지우고 새로 시작할지 묻는 중 */
  private confirming = false;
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
    // 로그인(C)은 아직 없다
    this.items = titleMenu({ run: this.ctx.save.data.run, accounts: false });
    this.focus = initialFocus(this.items);
    this.sub = null;
    this.confirming = false;
    this.unsubs.push(
      bus.on('titleAction', ({ id }) => this.act(id)),
      bus.on('titleConfirm', ({ yes }) => this.answer(yes)),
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
    if (this.confirming) {
      if (frame.pressed.has('attack') || frame.pressed.has('interact')) this.answer(true);
      else if (frame.pressed.has('pause')) this.answer(false);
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
    if (this.sub || this.confirming || !this.items.find((it) => it.id === id)?.enabled) return;
    this.focus = this.items.findIndex((it) => it.id === id);
    if (id === 'start') {
      // 진행 중인 런이 있으면 먼저 묻는다
      if (this.ctx.save.data.run) {
        this.confirming = true;
        this.render();
        return;
      }
      this.leave('Lab');
    } else if (id === 'continue') {
      const run = this.ctx.save.data.run;
      if (!run) return;
      // 저장한 시드로 그 스테이지를 다시 연다 (실험장에서 다음 런을 열 때는 새 시드)
      this.ctx.config.seed = run.seed;
      this.ctx.config.seedFromUrl = false;
      this.leave('Run', runSceneData(run));
    } else if (id === 'codex') {
      this.sub = 'codex';
      bus.emit('modal', { kind: 'codex' });
      bus.emit('codexShow', {});
    } else if (id === 'settings') {
      this.sub = 'settings';
      bus.emit('modal', { kind: 'settings' });
    }
  }

  private answer(yes: boolean): void {
    if (!this.confirming) return;
    this.confirming = false;
    if (!yes) return this.render();
    this.ctx.save.data.run = null;
    this.ctx.save.write();
    this.leave('Lab');
  }

  private leave(scene: 'Lab' | 'Run', data?: object): void {
    bus.emit('modal', { kind: null });
    this.scene.start(scene, data);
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
    bus.emit('titleShow', { items: this.items, focus: this.focus, confirm: this.confirming });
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
