import { pickTrack } from '../systems/music';
import Phaser from 'phaser';
import { playerArtKey } from '../systems/art';
import type { Vec2 } from '../core/actions';
import { makeFallbackSeed } from '../core/config';
import { getContext, type GameContext } from '../core/context';
import { bus } from '../core/events';
import { registerGemini } from '../core/save';
import { hexColor } from '../core/scale';
import { animateArt, fitArt, fitBaseCamera } from '../entities/art';
import { hasLines, storyFor, storyLines } from '../systems/gemini';
import { jobChoices, nearestInteractable, overflowPortalOpen, portalActive } from '../systems/lab';
import type { LabObjectDef } from '../types/data';
import type { TouchControlId } from '../ui/mobileLayout';

/** 실험장에서 숨기는 런 전용 터치 버튼 */
const RUN_ONLY_BUTTONS: TouchControlId[] = ['dodge', 'weaponSpecial', 'skill1', 'skill2', 'skill3', 'skill4', 'ultimate', 'swapWeapon', 'inventory', 'map'];
const JOB_KEYS = ['skill1', 'skill2', 'skill3'] as const;

/**
 * 미모사 제미니의 실험장 (시작 방). 걸어 다니며 캡슐 → 직업 선택 장치 → 포털로 런에 들어간다.
 * 도감 단말·제미니 홀로그램은 '준비 중', 관측창은 장식. 기억조각 보관대는 3탭 창(과거·현재·실험체의 기억).
 * 런이 끝나면(결산 확인) 여기로 돌아온다.
 */
export class LabScene extends Phaser.Scene {
  private ctx!: GameContext;
  private player!: Phaser.Physics.Arcade.Sprite;
  private walls!: Phaser.Physics.Arcade.StaticGroup;
  private prompt!: Phaser.GameObjects.Text;
  private crystalText!: Phaser.GameObjects.Text;
  private portal!: Phaser.GameObjects.Image;
  private overflowPortal!: Phaser.GameObjects.Image;
  /** 포털마다 안쪽 소용돌이 (나선 팔, 반대로 도는 불티) */
  private swirls = new Map<Phaser.GameObjects.Image, Phaser.GameObjects.Graphics[]>();
  private near: LabObjectDef | null = null;
  /** 물건 이름표 (id → 글자) */
  private labels = new Map<string, Phaser.GameObjects.Text>();
  private hintOn = false;
  private waking = false;
  private jobOpen = false;
  private archiveOpen = false;
  private codexOpen = false;
  private historyOpen = false;
  /** 첫 만남 스토리 대화가 떠 있다 */
  private storyOpen = false;
  private unsubs: (() => void)[] = [];
  /** 고른 직업 (실험장에 돌아와도 기억한다) */
  private job: string | null = null;
  /** 이번 실행에서 포털로 들어간 횟수 (두 번째 런부터 새 시드) */
  private runs = 0;

  constructor() {
    super('Lab');
  }

  create(): void {
    bus.emit('music', { track: pickTrack(getContext().data.sounds.music, { place: 'lab' }) });
    this.ctx = getContext();
    this.ctx.session = null;
    this.near = null;
    this.labels = new Map();
    this.hintOn = false;
    this.jobOpen = false;
    this.archiveOpen = false;
    this.codexOpen = false;
    this.historyOpen = false;
    this.swirls.clear();
    const d = this.ctx.data;
    const L = d.lab;
    const c = L.colors;
    fitBaseCamera(this, d.ui.baseWidth, d.ui.baseHeight, this.ctx.renderScale);

    this.drawRoom();
    this.walls = this.physics.add.staticGroup();
    const r = L.room;
    const w = L.wall;
    for (const [x, y, ww, hh] of [
      [r.x - w, r.y - w, r.w + w * 2, w],
      [r.x - w, r.y + r.h, r.w + w * 2, w],
      [r.x - w, r.y, w, r.h],
      [r.x + r.w, r.y, w, r.h],
    ] as const) {
      // 방 그림이 있으면 벽은 판정만 (그림 속 벽이 보인다)
      this.walls.add(this.add.rectangle(x + ww / 2, y + hh / 2, ww, hh, hexColor(c.wall)).setDepth(1).setAlpha(this.textures.exists(L.roomArt.key) ? 0 : 1));
    }

    for (const o of L.objects) {
      const img = this.add.image(o.x, o.y, o.spriteKey).setDepth(2);
      fitArt(this.ctx.data, img, o.w, o.h);
      if (o.flipX) img.setFlipX(true);
      if (o.solid) this.walls.add(img);
      if (o.kind === 'portal') this.portal = img;
      if (o.kind === 'overflowPortal') this.overflowPortal = img;
      if (o.kind === 'portal' || o.kind === 'overflowPortal') this.swirls.set(img, this.makeSwirl(o));
      if (o.kind === 'window' && !this.textures.exists(L.roomArt.key)) this.drawWindow(o);
      if (o.kind === 'gemini') this.flicker(img);
      // 이름표: 그림 위에 떠 있는 작은 홀로그램 글자 (다가가면 그 자리에 '[F] 이름' 안내가 대신 뜬다)
      const top = img.getBounds().top;
      const label = this.add
        .text(o.x, top - 1, this.ctx.t(`lab.object.${o.kind}`), { fontFamily: 'sans-serif', fontSize: `${L.labelHolo.fontSize}px`, color: L.labelHolo.color, stroke: '#04161a', strokeThickness: 2 })
        .setOrigin(0.5, 1)
        .setDepth(7)
        .setShadow(0, 0, L.labelHolo.color, 4, false, true);
      this.labels.set(o.id, label);
    }
    this.holoLabels();
    this.refreshPortal();

    this.player = this.physics.add.sprite(L.start.x, L.start.y, d.player.spriteKey).setDepth(4);
    fitArt(d, this.player, d.player.size, d.player.height ?? d.player.size);
    this.physics.add.collider(this.player, this.walls);

    const fs = d.ui.hud.fontSize;
    this.prompt = this.add
      .text(0, 0, '', { fontFamily: 'sans-serif', fontSize: `${fs - 1}px`, color: '#ffffff', backgroundColor: '#000000aa', padding: { x: 3, y: 1 } })
      .setOrigin(0.5, 1)
      .setDepth(8)
      .setVisible(false);
    this.crystalText = this.add
      .text(r.x + r.w - 4, 4, this.ctx.t('lab.crystals', { n: this.ctx.save.data.crystals }), { fontFamily: 'sans-serif', fontSize: `${fs}px`, color: '#7ae0ff', stroke: '#04080c', strokeThickness: 3 })
      .setOrigin(1, 0)
      .setDepth(8);

    for (const id of RUN_ONLY_BUTTONS) this.ctx.touch.setHidden(id, true);
    this.unsubs.push(
      bus.on('labJobPicked', ({ jobId }) => this.pickJob(jobId)),
      bus.on('jobWindowClose', () => this.closeJobWindow()),
      bus.on('archiveClose', () => this.closeArchive()),
      bus.on('codexClose', () => this.closeCodex()),
      bus.on('historyClose', () => this.closeHistory()),
      bus.on('storyDone', () => {
        if (!this.storyOpen) return;
        this.storyOpen = false;
        bus.emit('modal', { kind: null });
      }),
      bus.on('saveChanged', () => this.crystalText.setText(this.ctx.t('lab.crystals', { n: this.ctx.save.data.crystals }))),
    );
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubs.forEach((u) => u());
      this.unsubs = [];
      for (const id of RUN_ONLY_BUTTONS) this.ctx.touch.setHidden(id, false);
      bus.emit('interactHint', { kind: null });
    });

    if (!this.ctx.save.data.firstRunDone) this.wakeUp();
  }

  // ---------- 그리기 ----------

  private drawRoom(): void {
    const L = this.ctx.data.lab;
    const c = L.colors;
    const r = L.room;
    // 힉스필드 방 그림(바닥·벽)이 있으면 그것만: 그림 속 바닥 영역이 실제 방(room)에 겹치게 늘려 놓는다
    if (this.textures.exists(L.roomArt.key)) {
      const [x0, y0, x1, y1] = L.roomArt.floor;
      const dw = r.w / (x1 - x0);
      const dh = r.h / (y1 - y0);
      this.add.image(r.x - x0 * dw, r.y - y0 * dh, L.roomArt.key).setOrigin(0).setDisplaySize(dw, dh).setDepth(0);
      return;
    }
    this.add.rectangle(r.x, r.y, r.w, r.h, hexColor(c.floor)).setOrigin(0).setDepth(0);
    // 바닥 격자와 측정 눈금
    const g = this.add.graphics().setDepth(0);
    g.lineStyle(1, hexColor(c.grid), 0.6);
    for (let x = r.x + L.gridStep; x < r.x + r.w; x += L.gridStep) g.lineBetween(x, r.y, x, r.y + r.h);
    for (let y = r.y + L.gridStep; y < r.y + r.h; y += L.gridStep) g.lineBetween(r.x, y, r.x + r.w, y);
    g.lineStyle(1, hexColor(c.light), 0.5);
    for (let x = r.x; x <= r.x + r.w; x += L.gridStep) g.lineBetween(x, r.y + r.h - 3, x, r.y + r.h);
    // 차가운 조명 띠
    this.add.rectangle(r.x, r.y, r.w, 2, hexColor(c.light), 0.7).setOrigin(0).setDepth(1);
    this.add.rectangle(r.x, r.y + r.h - 2, r.w, 2, hexColor(c.light), 0.4).setOrigin(0).setDepth(1);
    // 벽면 모니터 (기록이 흐르는 막대)
    const mon = this.add.graphics().setDepth(1);
    for (const mx of L.monitors) {
      mon.fillStyle(hexColor(c.monitor), 1).fillRect(mx, r.y + 4, 50, 18);
      mon.fillStyle(hexColor(c.monitorText), 0.8);
      for (let i = 0; i < 4; i++) mon.fillRect(mx + 4, r.y + 7 + i * 4, 10 + ((i * 13) % 30), 2);
    }
  }

  /** 관측창: 너머로 비어 있는 다른 캡슐들 */
  private drawWindow(o: LabObjectDef): void {
    const c = this.ctx.data.lab.colors;
    const n = 4;
    for (let i = 0; i < n; i++) {
      const x = o.x - o.w / 2 + ((i + 0.5) * o.w) / n;
      this.add.rectangle(x, o.y, 6, o.h - 4, hexColor(c.emptyCapsule)).setDepth(3);
    }
    this.add.rectangle(o.x, o.y, o.w, o.h).setStrokeStyle(1, hexColor(c.light), 0.8).setDepth(3);
  }

  private flicker(img: Phaser.GameObjects.Image): void {
    const f = this.ctx.data.lab.geminiFlicker;
    this.time.addEvent({
      delay: f.periodSec * 1000,
      loop: true,
      callback: () => img.setAlpha(f.minAlpha + Math.random() * (f.maxAlpha - f.minAlpha)),
    });
  }

  /** 이름표 홀로그램: 투명도가 떨리고, 가끔 한 글자판이 옆으로 튀며 색이 번진다 */
  private holoLabels(): void {
    const h = this.ctx.data.lab.labelHolo;
    const home = new Map([...this.labels].map(([id, t]) => [id, t.x]));
    this.time.addEvent({
      delay: h.periodSec * 1000,
      loop: true,
      callback: () => {
        for (const [id, t] of this.labels) {
          const glitch = Math.random() < h.glitchChance;
          t.setAlpha(h.minAlpha + Math.random() * (h.maxAlpha - h.minAlpha));
          t.setX(home.get(id)! + (glitch ? (Math.random() < 0.5 ? -1 : 1) * h.glitchPx : 0));
          t.setColor(glitch ? h.glitchColor : h.color);
        }
      },
    });
  }

  private refreshPortal(): void {
    const on = portalActive(this.ctx.data.jobs.jobs, this.job);
    for (const [img, lit] of [[this.portal, on], [this.overflowPortal, on && this.overflowOpen()]] as const) {
      this.tweens.killTweensOf(img);
      img.setAlpha(lit ? 1 : this.ctx.data.lab.portalDimAlpha).setScale(1);
      if (lit) this.tweens.add({ targets: img, scaleX: 1.12, scaleY: 1.12, duration: this.ctx.data.lab.portalPulseSec * 500, yoyo: true, repeat: -1 });
      for (const g of this.swirls.get(img) ?? []) g.setVisible(lit);
    }
  }

  /** 포털 고리 안에서 도는 나선 팔 + 반대로 도는 불티. 켜졌을 때만 보인다 */
  private makeSwirl(o: LabObjectDef): Phaser.GameObjects.Graphics[] {
    const s = this.ctx.data.lab.portalSwirl;
    const color = hexColor(o.color);
    const arms = this.add.graphics({ x: o.x, y: o.y + s.dy }).setDepth(3).setBlendMode(Phaser.BlendModes.ADD);
    const steps = 14;
    for (let a = 0; a < s.arms; a++) {
      const base = (a / s.arms) * Math.PI * 2;
      for (let i = 0; i < steps; i++) {
        // 바깥에서 안으로 감기며 점점 밝아지는 나선
        const f0 = i / steps;
        const f1 = (i + 1) / steps;
        const p = (f: number) => ({ x: Math.cos(base + f * 3.2) * s.radius * (1 - f * 0.85), y: Math.sin(base + f * 3.2) * s.radius * (1 - f * 0.85) });
        const p0 = p(f0);
        const p1 = p(f1);
        arms.lineStyle(1.2, color, s.alpha * (0.25 + 0.75 * f1)).lineBetween(p0.x, p0.y, p1.x, p1.y);
      }
    }
    arms.fillStyle(0xffffff, s.alpha * 0.5).fillCircle(0, 0, 1.5);
    const sparks = this.add.graphics({ x: o.x, y: o.y + s.dy }).setDepth(3).setBlendMode(Phaser.BlendModes.ADD);
    for (let i = 0; i < s.sparks; i++) {
      const a = (i / s.sparks) * Math.PI * 2;
      const r = s.radius * (0.55 + 0.4 * ((i * 37) % 10) / 10);
      sparks.fillStyle(i % 2 ? 0xffffff : color, s.alpha).fillRect(Math.cos(a) * r - 0.5, Math.sin(a) * r - 0.5, 1, 1);
    }
    this.tweens.add({ targets: arms, angle: -360, duration: s.spinSec * 1000, repeat: -1 });
    this.tweens.add({ targets: sparks, angle: 360, duration: s.sparkSpinSec * 1000, repeat: -1 });
    return [arms, sparks];
  }

  private overflowOpen(): boolean {
    return overflowPortalOpen(this.ctx.save.data.storyCleared, this.ctx.config.debug, this.ctx.data.lab.overflowAlwaysOpen);
  }

  /** 첫 실행: 캡슐 뚜껑이 열리고 걸어 나온다 (첫 대화는 M6에서 여기에) */
  private wakeUp(): void {
    const L = this.ctx.data.lab;
    const cap = L.objects.find((o) => o.kind === 'capsule')!;
    this.waking = true;
    this.player.setPosition(L.start.x, L.start.y - L.wake.stepDistance).setAlpha(0);
    const lid = this.add.rectangle(cap.x, cap.y, cap.w, cap.h, hexColor(L.colors.light), 0.8).setDepth(5);
    this.tweens.add({
      targets: lid,
      y: cap.y - cap.h,
      alpha: 0,
      duration: L.wake.lidSec * 1000,
      onComplete: () => {
        lid.destroy();
        this.player.setPosition(cap.x, cap.y - cap.h / 2).setAlpha(1);
        this.tweens.add({
          targets: this.player,
          y: L.start.y,
          duration: L.wake.stepSec * 1000,
          onComplete: () => {
            this.waking = false;
            this.ctx.save.data.firstRunDone = true;
            this.ctx.save.write();
            this.playFirstRunStory();
          },
        });
      },
    });
  }

  /** 첫 실행: 캡슐에서 깨어난 뒤 미모사 제미니와 처음 만나는 대화 (내용이 비어 있으면 건너뜀) */
  private playFirstRunStory(): void {
    const d = this.ctx.data;
    const story = storyFor(d.gemini, 'firstRun');
    if (!story || !hasLines(story.lines, d.text)) return;
    if (registerGemini(this.ctx.save.data, `gemini.${story.id}`, story.lines)) this.ctx.save.write();
    this.storyOpen = true;
    bus.emit('modal', { kind: 'story' });
    bus.emit('storyShow', { lines: storyLines(story.lines, d.text, d.text['gemini.speaker'] ?? '') });
  }

  // ---------- 루프 ----------

  override update(): void {
    const frame = this.ctx.input.poll();
    animateArt(this.ctx.data, this.player);
    if (this.jobOpen) {
      // 직업 선택 창: PC 1/2/3으로 고르고 Esc로 닫는다
      const jobs = jobChoices(this.ctx.data.jobs.jobs);
      JOB_KEYS.forEach((k, i) => {
        if (frame.pressed.has(k) && jobs[i]?.enabled) this.pickJob(jobs[i].id);
      });
      if (frame.pressed.has('pause') || frame.pressed.has('interact')) this.closeJobWindow();
      return;
    }
    if (this.codexOpen) {
      if (frame.pressed.has('pause') || frame.pressed.has('interact')) this.closeCodex();
      return;
    }
    if (this.historyOpen) {
      if (frame.pressed.has('pause') || frame.pressed.has('interact')) this.closeHistory();
      return;
    }
    if (this.archiveOpen) {
      if (frame.pressed.has('pause') || frame.pressed.has('interact')) this.closeArchive();
      return;
    }
    if (this.waking || this.storyOpen) {
      this.player.setVelocity(0, 0);
      return;
    }
    // Esc·일시정지 버튼: 시작창으로 (로그인·로그아웃은 시작창에서)
    if (frame.pressed.has('pause')) {
      this.scene.start('Title');
      return;
    }
    const speed = this.ctx.data.player.moveSpeed;
    this.player.setVelocity(frame.move.x * speed, frame.move.y * speed);

    const L = this.ctx.data.lab;
    const p: Vec2 = { x: this.player.x, y: this.player.y };
    this.near = nearestInteractable(L.objects, p, L.interactRadius);
    this.updatePrompt();
    // 포털도 다가가서 F(조사)로 들어간다
    if (frame.pressed.has('interact') && this.near) this.interact(this.near);
  }

  private updatePrompt(): void {
    const n = this.near;
    for (const [id, label] of this.labels) label.setVisible(id !== n?.id);
    if (n) {
      const label = this.labels.get(n.id);
      this.prompt
        // 모바일은 공격 버튼이 '조사'로 바뀌므로 키 표시 없이 이름만
        .setText(this.ctx.t(this.ctx.uiMode === 'mobile' ? 'lab.prompt.mobile' : 'lab.prompt', { name: this.ctx.t(`lab.object.${n.kind}`) }))
        .setPosition(n.x, label ? label.y : n.y - n.h / 2 - 2)
        .setVisible(true);
    } else {
      this.prompt.setVisible(false);
    }
    if (!!n !== this.hintOn) {
      this.hintOn = !!n;
      bus.emit('interactHint', { kind: n ? 'lab' : null });
    }
  }

  private interact(o: LabObjectDef): void {
    const t = this.ctx.t;
    const name = t(`lab.object.${o.kind}`);
    if (o.kind === 'jobSelect') {
      this.openJobWindow();
    } else if (o.kind === 'portal') {
      if (portalActive(this.ctx.data.jobs.jobs, this.job)) this.enterRun(false);
      else bus.emit('toast', { text: t('lab.pickJobFirst') });
    } else if (o.kind === 'overflowPortal') {
      const best = this.ctx.save.data.overflowBest;
      if (!this.overflowOpen()) bus.emit('toast', { text: t('lab.overflowLocked') });
      else if (!portalActive(this.ctx.data.jobs.jobs, this.job)) bus.emit('toast', { text: t('lab.pickJobFirst') });
      else this.enterRun(true);
      if (best && this.overflowOpen()) bus.emit('toast', { text: t('lab.overflowBest', best) });
    } else if (o.kind === 'archive') {
      this.archiveOpen = true;
      this.player.setVelocity(0, 0);
      bus.emit('modal', { kind: 'archive' });
      bus.emit('archiveShow', {});
    } else if (o.kind === 'codex') {
      this.codexOpen = true;
      this.player.setVelocity(0, 0);
      bus.emit('modal', { kind: 'codex' });
      bus.emit('codexShow', {});
    } else if (o.kind === 'window') {
      if (this.ctx.save.data.history.length === 0) {
        bus.emit('toast', { text: t('lab.noHistory') });
        return;
      }
      this.historyOpen = true;
      this.player.setVelocity(0, 0);
      bus.emit('modal', { kind: 'history' });
      bus.emit('historyShow', {});
    } else {
      // 제미니 홀로그램
      bus.emit('toast', { text: t('lab.notReady', { name }) });
    }
  }

  private closeCodex(): void {
    if (!this.codexOpen) return;
    this.codexOpen = false;
    bus.emit('modal', { kind: null });
  }

  private closeHistory(): void {
    if (!this.historyOpen) return;
    this.historyOpen = false;
    bus.emit('modal', { kind: null });
  }

  private closeArchive(): void {
    if (!this.archiveOpen) return;
    this.archiveOpen = false;
    bus.emit('modal', { kind: null });
  }

  private openJobWindow(): void {
    this.jobOpen = true;
    this.player.setVelocity(0, 0);
    bus.emit('modal', { kind: 'job' });
    bus.emit('jobWindowShow', { selected: this.job });
  }

  private closeJobWindow(): void {
    if (!this.jobOpen) return;
    this.jobOpen = false;
    bus.emit('modal', { kind: null });
  }

  private pickJob(jobId: string): void {
    const job = this.ctx.data.jobs.jobs.find((j) => j.id === jobId);
    if (!job?.enabled) return;
    this.job = jobId;
    // 고른 직업 모습으로 (전사 그림이 없으면 기본 그림)
    const d = this.ctx.data;
    const key = playerArtKey(this.ctx.artLoaded, d.player.spriteKey, jobId, null);
    if (this.player.texture.key !== key) {
      this.player.anims.stop();
      this.player.setTexture(key, 0);
      fitArt(d, this.player, d.player.size, d.player.height ?? d.player.size);
    }
    this.closeJobWindow();
    this.refreshPortal();
    bus.emit('toast', { text: this.ctx.t('lab.jobPicked', { job: this.ctx.t(job.nameKey) }) });
  }

  private enterRun(overflow: boolean): void {
    if (!this.job) return;
    // ?seed=로 연 첫 런만 그 시드, 나머지는 늘 새 시드 (같은 시드로 계속 돌면 매 판 같은 아이템·무기가 나온다. 이어한 런의 시드도 다시 쓰지 않는다)
    if (this.runs > 0 || !this.ctx.config.seedFromUrl) this.ctx.config.seed = makeFallbackSeed();
    this.runs++;
    this.scene.start('Run', { job: this.job, overflow });
  }
}
