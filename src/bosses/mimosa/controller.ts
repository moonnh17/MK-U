/**
 * 4-5 헥타르 학파 연구원 미모사 (제안): 맵 위쪽이 부서지고 포털에서 내려와 기계 위에 누운 채 움직이지 않고 공격한다.
 * 실험 절차대로 4페이즈(체력 75·50·25%):
 * 1 통제 실험(밝은 격자): 드론·격자 낙하·스캔·대조군/실험군
 * 2 변수 통제(SIM.CONSOLE 접속, 변조 시작): 격자 이동·척력 펄스·역장·샘플 투여·호출·표본 채집
 * 3 재현 실험(붉은 경고, 플레이어를 스캔): 플레이어와 다른 직업의 스킬을 보스 규모로 재현·추적 위성 포격·벼락 실증·연산 오류
 * 4 관측 종료(관측 결과, 암전): 예측 사격·전역 레이저·최종 정리·케라우노스, 체력 8%에서 '실험 종료' 카운트다운
 * 수치·규칙은 overflow.json mimosa, 공식은 systems/mimosa.ts. 전투 씬의 bossControllers에 BossControl로 들어간다.
 */
import Phaser from 'phaser';
import { bus } from '../../core/events';
import { hexColor } from '../../core/scale';
import type { Enemy } from '../../entities/enemy';
import { shake } from '../../entities/juice';
import { Beams, DelayedBlast, Ring, SectorBlast } from '../../entities/hazard';
import type { Rect } from '../../entities/hazard';
import { startSpaceCut } from '../../entities/spaceCutFx';
import { cutLines } from '../../systems/acroMimosa';
import { animKey, artKeys } from '../../systems/art';
import type { EvolutionState } from '../../systems/evolution';
import {
  coverRects,
  coverShadows,
  derangement,
  dropCells,
  halfCells,
  makeGrid,
  makeScan,
  mimosaPhase,
  observation,
  predictAim,
  replicaPicks,
  purgeCells,
  satelliteMarks,
  shiftCells,
  tamperBlocksAttacks,
  tamperStage,
  type Grid,
  type PatchRule,
  type TamperKind,
  type TamperStage,
} from '../../systems/mimosa';
import type { BossCore, MimosaData, MimosaPatternDef, ReplicaKind } from '../../types/data';
import type { BossHost } from '../host';
import { CoverLaser, GridStrike, ScanSweep, type GridArt } from './hazards';
import { CutHazard, MarkHazard } from './acroHazards';
import { loopArt, playFx } from '../../skills/skillFx';
import type { SpriteRef } from '../../types/data';

/** 전투 씬의 보스 조종기 공통 모양 (BossController와 미모사) */
export interface BossControl {
  readonly def: Pick<BossCore, 'id' | 'enrageAt' | 'unlocks'>;
  readonly enraged: boolean;
  update(dt: number, host: BossHost): void;
  destroy(): void;
}

export type MimosaUiEvent =
  | { kind: 'scan' }
  | { kind: 'patch'; rule: PatchRule }
  | { kind: 'rollback' }
  | { kind: 'shuffleWarn' }
  | { kind: 'shuffle'; perm: number[] }
  | { kind: 'shuffleBack' }
  | { kind: 'glitch'; on: boolean }
  | { kind: 'observe'; lines: string[] }
  | { kind: 'crack' }
  | { kind: 'clear' };

/** 미모사가 전투 씬에 바라는 것 (변조는 표시·입력 쪽이라 씬이 맡는다) */
export interface MimosaHooks {
  setPatch(rules: PatchRule[]): void;
  setSlotPerm(perm: number[] | null): void;
  setGlitch(on: boolean): void;
  ui(ev: MimosaUiEvent): void;
  /** 미니 대사 (텍스트 키) */
  say(keys: string[], mood: 'calm' | 'ominous'): void;
  evolution(): EvolutionState | null;
  /** 보스 이름 띠 */
  band(): void;
  /** 등장 동안 카메라가 볼 곳 (null이면 원래대로) */
  focus(at: { x: number; y: number } | null): void;
  /** 헥타르 디버프 아이템 하나 (한도면 null) */
  debuff(): string | null;
  /** 이 디버프 아이템의 아이콘 키 (날아가는 샘플 그림) */
  debuffIcons(): string[];
  activeSlots: number;
  /** 재현 실험: 모든 액티브 스킬 id, 플레이어 장착 스킬, 이름·색 */
  skills(): { all: string[]; equipped: readonly (string | null)[]; name(id: string): string; color(id: string): string };
}

interface Run {
  update(dt: number): boolean;
  destroy(): void;
}

/** 시간표 실행: at(초, 일) + 끝나는 시각 */
class Seq implements Run {
  private t = 0;
  private readonly steps: { at: number; fn: () => void; done: boolean }[] = [];
  private readonly cleanups: (() => void)[] = [];
  constructor(
    private readonly endSec: number,
    private readonly tick?: (t: number, dt: number) => void,
  ) {}
  at(sec: number, fn: () => void): this {
    this.steps.push({ at: sec, fn, done: false });
    return this;
  }
  onDestroy(fn: () => void): this {
    this.cleanups.push(fn);
    return this;
  }
  update(dt: number): boolean {
    this.t += dt;
    for (const s of this.steps) {
      if (!s.done && this.t >= s.at) {
        s.done = true;
        s.fn();
      }
    }
    this.tick?.(this.t, dt);
    return this.t < this.endSec;
  }
  destroy(): void {
    for (const f of this.cleanups) f();
  }
}

export class MimosaController implements BossControl {
  readonly def: Pick<BossCore, 'id' | 'enrageAt' | 'unlocks'>;
  private phase = 1;
  private introLeft: number;
  private idle: number;
  private run: Run | null = null;
  private cooldowns: Record<string, number> = {};
  private last: string | null = null;
  private tamper: { kind: TamperKind; t: number; stage: TamperStage; run: Seq } | null = null;
  private tamperIn = 0;
  private transitionLeft = 0;
  private readonly grid: Grid;
  private host: BossHost | null = null;
  private fields: Enemy[] = [];
  private calls: Enemy[] = [];
  private gfx: Phaser.GameObjects.GameObject[] = [];
  private obs = { takenMul: 1, damageMul: 1, gapMul: 1 };
  private poseLeft = 0;
  private readonly home: { x: number; y: number };
  private readonly floor: Phaser.GameObjects.Graphics;
  private floorT = 0;
  /** 역장이 있는 동안 미모사를 덮는 돔 */
  private dome: Phaser.GameObjects.Sprite | null = null;
  /** 재현 실험: 돌아가며 재현할 스킬 */
  private replicas: string[] = [];
  private replicaIdx = 0;
  /** 페이즈 분위기: 2 바닥을 훑는 스캔선, 3 붉은 경고 테두리, 4 암전 */
  private look: Phaser.GameObjects.Graphics;
  private dark: Phaser.GameObjects.Rectangle | null = null;
  /** 실험 종료 (마지막 발악): 남은 카운트다운, 끝났는지 */
  private finaleLeft = -1;
  private finaleDone = false;
  private finaleTick = 0;
  private finaleText: Phaser.GameObjects.Text | null = null;

  constructor(
    readonly enemy: Enemy,
    private readonly M: MimosaData,
    private readonly arena: Rect,
    private readonly hooks: MimosaHooks,
    private readonly scene: Phaser.Scene,
    /** 오버플로우 장 배율·보스 진화 피해 */
    private readonly damageMul = 1,
  ) {
    this.def = { id: enemy.def.id, enrageAt: 0, unlocks: M.phases };
    this.grid = makeGrid(arena, M.grid.cellPx);
    this.home = { x: arena.x + arena.w / 2, y: arena.y + M.intro.topOffset };
    (enemy.sprite.body as Phaser.Physics.Arcade.Body).reset(this.home.x, this.home.y);
    enemy.sprite.setImmovable(true).setAlpha(0);
    const i = M.intro;
    this.introLeft = i.breakSec + i.portalSec + i.descendSec;
    enemy.warn = this.introLeft + 0.1;
    this.idle = M.firstDelaySec;
    this.floor = scene.add.graphics().setDepth(0.6);
    this.look = scene.add.graphics().setDepth(0.62);
    this.hooks.focus({ x: this.home.x, y: this.home.y + 20 });
    this.playIntro();
    this.playPose('idle');
  }

  get enraged(): boolean {
    return this.phase >= 4;
  }

  // ---------- 등장 ----------

  /** 맵 위쪽이 부서지고 포털이 열려 미모사가 내려온다 */
  private playIntro(): void {
    const i = this.M.intro;
    const s = this.scene;
    const a = this.arena;
    const color = hexColor(i.color);
    const x = this.home.x;
    const top = a.y;
    // 부서지는 위쪽 벽: 금 → 구멍
    const crack = s.add.graphics().setDepth(1.5);
    this.gfx.push(crack);
    s.time.delayedCall(0, () => {
      shake(s, 'medium');
      bus.emit('sfx', { id: 'bossSlam' });
    });
    s.tweens.addCounter({
      from: 0,
      to: 1,
      duration: i.breakSec * 1000,
      onUpdate: (tw) => {
        const k = tw.getValue() ?? 0;
        crack.clear().lineStyle(1, color, 0.9);
        for (let j = -3; j <= 3; j++) crack.lineBetween(x + j * 8 * k, top - 4, x + j * 14 * k, top + 6 + Math.abs(j) * 3 * k);
        crack.fillStyle(0x000000, 0.9 * k).fillRect(x - 60 * k, top - 8, 120 * k, 10);
        crack.lineStyle(1, color, 0.6 * k).strokeRect(x - 60 * k, top - 8, 120 * k, 10);
      },
      onComplete: () => {
        shake(s, 'heavy');
        bus.emit('sfx', { id: 'explosionLarge' });
        for (let j = 0; j < i.debris; j++) {
          const bit = s.add.rectangle(x + (j - i.debris / 2) * 10, top, 3 + (j % 3), 3 + (j % 2), 0xc8dde2).setDepth(3);
          s.tweens.add({ targets: bit, y: top + 30 + (j * 37) % 70, x: bit.x + ((j * 13) % 21) - 10, angle: 180, alpha: 0, duration: 700, onComplete: () => bit.destroy() });
        }
      },
    });
    // 포털
    s.time.delayedCall(i.breakSec * 1000, () => {
      const portal = s.add.sprite(x, this.home.y - 6, i.portalKey).setDepth(2).setTint(color).setBlendMode('ADD').setAlpha(0);
      if (portal.texture.key === '__MISSING') portal.setVisible(false);
      portal.setDisplaySize(1, 1);
      this.gfx.push(portal);
      bus.emit('sfx', { id: 'warp' });
      s.tweens.add({ targets: portal, displayWidth: i.portalPx, displayHeight: i.portalPx * 0.55, alpha: 0.9, duration: i.portalSec * 1000, ease: 'Back.easeOut' });
      s.tweens.add({ targets: portal, alpha: 0, duration: 500, delay: (i.portalSec + i.descendSec) * 1000, onComplete: () => portal.destroy() });
      this.hooks.band();
    });
    // 내려오기
    s.time.delayedCall((i.breakSec + i.portalSec) * 1000, () => {
      const e = this.enemy;
      e.sprite.setY(this.home.y - 30).setAlpha(0);
      s.tweens.add({ targets: e.sprite, y: this.home.y, alpha: 1, duration: i.descendSec * 1000, ease: 'Sine.easeOut' });
      this.hooks.say(['mimosa.line.intro'], 'calm');
    });
  }

  // ---------- 매 프레임 ----------

  update(dt: number, host: BossHost): void {
    this.host = host;
    const e = this.enemy;
    this.drawFloor(dt);
    this.fields = this.fields.filter((f) => {
      if (!f.dead) return true;
      this.fieldBreak(f);
      return false;
    });
    this.calls = this.calls.filter((c) => !c.dead);
    // 역장·관측 결과: 받는 피해
    e.guardMul = (this.fields.length > 0 ? this.M.field.takenMul : 1) * this.obs.takenMul;
    this.updateDome();
    if (e.dead) return;
    if (this.introLeft > 0) {
      this.introLeft -= dt;
      e.sprite.setVelocity(0, 0);
      if (this.introLeft <= 0) {
        (e.sprite.body as Phaser.Physics.Arcade.Body).reset(this.home.x, this.home.y);
        this.hooks.focus(null);
      }
      return;
    }
    e.sprite.setVelocity(0, 0);
    if (this.poseLeft > 0) {
      this.poseLeft -= dt;
      if (this.poseLeft <= 0) this.playPose('idle');
    }
    for (const k of Object.keys(this.cooldowns)) this.cooldowns[k] = Math.max(0, this.cooldowns[k]! - dt);
    // 페이즈
    const ph = mimosaPhase(e.hp / e.maxHp, this.M.phases);
    if (ph > this.phase) {
      this.phase = ph;
      this.enterPhase(ph);
    }
    if (this.transitionLeft > 0) {
      this.transitionLeft -= dt;
      return;
    }
    // 실험 종료: 4페이즈 체력이 바닥나면 한 번, 카운트다운 동안 장비가 과부하된다 (그동안 평소 패턴은 쉰다)
    if (this.phase >= 4 && !this.finaleDone && this.finaleLeft < 0 && !this.run && e.hp / e.maxHp <= this.M.finale.hpRatio) this.startFinale();
    if (this.finaleLeft >= 0) {
      this.updateFinale(dt);
      return;
    }
    this.updateTamper(dt);
    if (this.run && !this.run.update(dt)) {
      this.run.destroy();
      this.run = null;
      this.idle = (this.M.gapSec[String(this.phase)] ?? 1) * this.obs.gapMul;
    }
    if (this.run) return;
    this.idle -= dt;
    if (this.idle > 0) return;
    // 연산 오류는 표시만 흔들어 공격을 막지 않는다
    if (this.tamper && this.tamper.kind !== 'computeError' && tamperBlocksAttacks(this.tamper.stage)) return;
    // 곧 변조가 시작되면 새 공격을 열지 않는다 (변조 앞 쉼이 실제로 비게)
    if (this.pendingTamper) return;
    this.startPattern();
  }

  private patternsNow(): MimosaPatternDef[] {
    const room = this.tamperRoom();
    return this.M.patterns.filter((p) => p.phases.includes(this.phase) && (this.cooldowns[p.id] ?? 0) <= 0 && p.id !== this.last && this.allowed(p.id) && p.durationSec <= room);
  }

  /** 변조 발동 중이면 원복 전에 끝나는 공격만 (원복 앞뒤 쉼을 지킨다) */
  private tamperRoom(): number {
    if (!this.tamper || this.tamper.kind === 'computeError') return Infinity;
    const T = this.M.tamper[this.tamper.kind];
    return T.quietSec + T.telegraphSec + T.activeSec - this.tamper.t;
  }

  private allowed(id: string): boolean {
    if (id === 'field') return this.fields.length === 0;
    if (id === 'call') return this.calls.length === 0;
    return true;
  }

  private startPattern(): void {
    const host = this.host!;
    const pool = this.patternsNow();
    if (pool.length === 0) {
      this.idle = 0.3;
      return;
    }
    const p = host.rng.weighted(pool.map((x) => ({ item: x, weight: x.weight })));
    this.cooldowns[p.id] = p.cooldownSec;
    this.last = p.id;
    this.run = this.makePattern(p);
  }

  private dmg(v: number): number {
    return v * this.damageMul * this.obs.damageMul;
  }

  private ref(key: string): SpriteRef {
    return { spriteKey: key, color: this.M.color, size: 8 };
  }

  /** 이펙트 한 번 (그림 키·화면 폭, 기준점 아래 가운데면 ground) */
  private fx(key: string, x: number, y: number, w: number, ground = false, depth = 6): Phaser.GameObjects.Sprite {
    const sp = playFx(this.scene, this.ref(key), x, y, { w, depth });
    if (ground) sp.setOrigin(0.5, 1);
    return sp;
  }

  private gridArt(): GridArt {
    const A = this.M.art;
    return { cube: this.ref(A.cube), slam: this.ref(A.slam), maxFx: A.maxGridFx, cubePx: A.cubePx, slamPx: A.slamPx };
  }

  private pick(n: number): number[] {
    return this.host!.rng.shuffle(Array.from({ length: n }, (_, i) => i));
  }

  // ---------- 페이즈 전환 ----------

  private enterPhase(ph: number): void {
    const e = this.enemy;
    const host = this.host!;
    this.run?.destroy();
    this.run = null;
    this.transitionLeft = this.M.transitionSec;
    e.invuln = this.M.transitionSec;
    this.floorT = 0;
    this.flashGrid(0.9);
    shake(this.scene, 'heavy');
    host.bossPhaseFx(host.t(`boss.unlock.${this.def.id}.${ph - 1}`), this.M.color, { x: e.sprite.x, y: e.sprite.y });
    if (ph === 2) {
      this.hooks.say(['mimosa.line.phase2'], 'ominous');
      // SIM.CONSOLE 접속: 첫 패치 노트는 전환 직후에
      this.hooks.ui({ kind: 'scan' });
      this.tamperIn = this.M.transitionSec;
      this.queueTamper('patchNote', 0);
    } else if (ph === 3) this.replicaProtocol();
    else if (ph === 4) {
      // 관측 종료: 관측 결과를 적용하고 방이 암전된다 (격자만 빛난다)
      this.hooks.say(['mimosa.line.phase3'], 'ominous');
      e.sprite.setAlpha(0.9);
      this.hooks.ui({ kind: 'glitch', on: true });
      this.scene.time.delayedCall(700, () => this.hooks.ui({ kind: 'glitch', on: false }));
      this.applyObservation();
      const a = this.arena;
      this.dark = this.scene.add.rectangle(a.x + a.w / 2, a.y + a.h / 2, a.w + 40, a.h + 40, 0x000000, 0).setDepth(0.55);
      this.scene.tweens.add({ targets: this.dark, fillAlpha: this.M.phaseLook.darkAlpha, duration: 900 });
      bus.emit('sfx', { id: 'doorLock' });
      this.tamperIn = this.M.transitionSec + host.rng.range(...(this.M.tamperEverySec['4'] ?? [8, 12]));
    }
  }

  /**
   * 2→3 재현 프로토콜: 스캔선이 방을 훑으며 플레이어를 지나가고, 재현할 스킬을 정해 미모사 위에 '학습 데이터'로 띄운다.
   * 방 테두리가 붉은 경고등으로 바뀐다
   */
  private replicaProtocol(): void {
    const host = this.host!;
    const R = this.M.replica;
    const sk = this.hooks.skills();
    this.replicas = replicaPicks(host.rng, sk.equipped, sk.all, R.fromPlayer, R.total);
    this.replicaIdx = 0;
    this.hooks.say(['mimosa.line.replica'], 'ominous');
    this.hooks.ui({ kind: 'scan' });
    bus.emit('sfx', { id: 'electric' });
    // 스캔선이 위에서 아래로 훑는다
    const a = this.arena;
    const bar = this.scene.add.rectangle(a.x + a.w / 2, a.y, a.w, 3, hexColor(this.M.phaseLook.warnColor), 0.85).setDepth(6).setBlendMode('ADD');
    this.scene.tweens.add({ targets: bar, y: a.y + a.h, duration: this.M.transitionSec * 700, ease: 'Sine.easeInOut', onComplete: () => bar.destroy() });
    // 학습 데이터: 고른 스킬 이름을 한 줄씩
    this.replicas.forEach((id, i) =>
      this.scene.time.delayedCall(300 + i * 280, () => {
        if (!this.enemy.dead) this.callout(`${host.t('mimosa.replica.learn')} ${sk.name(id)}`, sk.color(id), 14 + i * 12);
      }),
    );
  }

  /** 미모사 위에 글자가 떠올랐다 사라진다 */
  private callout(text: string, color: string, rise = 0): void {
    const at = { x: this.home.x, y: this.home.y - 40 - rise };
    const t = this.scene.add.text(at.x, at.y, text, { fontFamily: 'sans-serif', fontSize: '10px', fontStyle: 'bold', color, stroke: '#000000', strokeThickness: 3 }).setOrigin(0.5).setDepth(8).setScale(0.6);
    this.scene.tweens.chain({
      targets: t,
      tweens: [
        { scale: 1.08, duration: 120, ease: 'Back.easeOut' },
        { scale: 1, duration: 80 },
        { y: at.y - 12, alpha: 0, delay: 900, duration: 400 },
      ],
      onComplete: () => t.destroy(),
    });
  }

  // ---------- 실험 종료 (마지막 발악) ----------

  private startFinale(): void {
    const F = this.M.finale;
    this.finaleLeft = F.countdownSec;
    this.finaleTick = 0.6;
    this.hooks.say(['mimosa.line.finale'], 'ominous');
    this.hooks.ui({ kind: 'glitch', on: true });
    shake(this.scene, 'heavy');
    bus.emit('sfx', { id: 'warning' });
    const a = this.arena;
    this.finaleText = this.scene.add
      .text(a.x + a.w / 2, a.y + 18, '', { fontFamily: 'monospace', fontSize: '14px', fontStyle: 'bold', color: this.M.phaseLook.warnColor, stroke: '#000000', strokeThickness: 4 })
      .setOrigin(0.5)
      .setDepth(8);
  }

  /** 카운트다운 동안 everySec마다 장비가 하나씩 과부하 (격자 낙하·척력 펄스·드론 사격 차례로), 끝나면 최종 정리 */
  private updateFinale(dt: number): void {
    const F = this.M.finale;
    const host = this.host!;
    this.finaleLeft -= dt;
    this.finaleText?.setText(host.t('mimosa.finale.count').replace('{n}', String(Math.max(0, Math.ceil(this.finaleLeft))))).setAlpha(0.7 + 0.3 * Math.sin(this.finaleLeft * 10));
    this.run?.update(dt);
    this.finaleTick -= dt;
    if (this.finaleTick <= 0 && this.finaleLeft > 1) {
      this.finaleTick = F.everySec;
      const which = Math.floor(this.finaleLeft / F.everySec) % 3;
      const def = (id: MimosaPatternDef['id']) => this.M.patterns.find((x) => x.id === id)!;
      this.run?.destroy();
      this.run = which === 0 ? this.gridDrop(def('gridDrop')) : which === 1 ? this.pulse(def('pulse')) : this.drones(def('drones'));
    }
    if (this.finaleLeft <= 0) {
      this.finaleLeft = -1;
      this.finaleDone = true;
      this.hooks.ui({ kind: 'glitch', on: false });
      this.finaleText?.destroy();
      this.finaleText = null;
      this.run?.destroy();
      this.run = this.purge(this.M.patterns.find((x) => x.id === 'purge')!);
    }
  }

  /** 관측 결과: 고른 진화 중 체력·공격·속도 계열이 보스에게 (제안) */
  private applyObservation(): void {
    const o = observation(this.hooks.evolution(), this.M.observation);
    this.obs = { takenMul: o.takenMul, damageMul: o.damageMul, gapMul: o.gapMul };
    const t = this.host!.t;
    const lines = [t('mimosa.observe.title')];
    if (o.counts.hp > 0) lines.push(t('mimosa.observe.hp').replace('{n}', String(Math.round((1 - o.takenMul) * 100))));
    if (o.counts.attack > 0) lines.push(t('mimosa.observe.attack').replace('{n}', String(Math.round((o.damageMul - 1) * 100))));
    if (o.counts.speed > 0) lines.push(t('mimosa.observe.speed').replace('{n}', String(Math.round((1 - o.gapMul) * 100))));
    if (lines.length === 1) lines.push(t('mimosa.observe.none'));
    this.hooks.ui({ kind: 'observe', lines });
  }

  // ---------- 시스템 변조 ----------

  private pendingTamper: { kind: TamperKind; inSec: number } | null = null;

  private queueTamper(kind: TamperKind, inSec: number): void {
    this.pendingTamper = { kind, inSec };
  }

  private updateTamper(dt: number): void {
    const host = this.host!;
    if (this.tamper) {
      this.tamper.t += dt;
      this.tamper.stage = tamperStage(this.tamper.t, this.M.tamper[this.tamper.kind]);
      if (!this.tamper.run.update(dt) || this.tamper.stage === 'done') {
        this.tamper.run.destroy();
        this.tamper = null;
        const r = this.M.tamperEverySec[String(this.phase)];
        if (r) this.tamperIn = host.rng.range(r[0], r[1]);
      }
      return;
    }
    if (this.pendingTamper) {
      this.pendingTamper.inSec -= dt;
      if (this.pendingTamper.inSec <= 0 && !this.run) {
        this.startTamper(this.pendingTamper.kind);
        this.pendingTamper = null;
      }
      return;
    }
    if (this.phase < 2) return;
    this.tamperIn -= dt;
    // 공격 중에는 시작하지 않는다 (변조 앞 쉼이 실제로 비어 있게)
    if (this.tamperIn > 0 || (this.run && this.phase < 3)) return;
    // 2페이즈: 패치 노트·슬롯 셔플 번갈아, 3페이즈: 연산 오류, 4페이즈: 셋 중 아무거나
    const kind: TamperKind = this.phase === 3 ? 'computeError' : this.phase >= 4 ? host.rng.pick<TamperKind>(['patchNote', 'slotShuffle', 'computeError']) : host.rng.chance(0.5) ? 'patchNote' : 'slotShuffle';
    this.startTamper(kind);
  }

  private startTamper(kind: TamperKind): void {
    const T = this.M.tamper[kind];
    const host = this.host!;
    const tele = T.quietSec;
    const act = tele + T.telegraphSec;
    const back = act + T.activeSec;
    const total = back + T.rollbackSec + T.quietSec;
    const s = new Seq(total);
    const h = this.hooks;
    if (kind === 'patchNote') {
      const rule = host.rng.pick(this.M.tamper.patchNote.rules);
      s.at(tele, () => {
        h.ui({ kind: 'scan' });
        h.say(['mimosa.line.patch'], 'calm');
        bus.emit('sfx', { id: 'electric' });
        this.playPose('command');
      })
        .at(act, () => {
          h.setPatch([rule]);
          h.ui({ kind: 'patch', rule });
          bus.emit('sfx', { id: 'warning' });
        })
        .at(back, () => {
          h.setPatch([]);
          h.ui({ kind: 'rollback' });
          bus.emit('sfx', { id: 'uiClick' });
        })
        .onDestroy(() => h.setPatch([]));
    } else if (kind === 'slotShuffle') {
      s.at(tele, () => {
        h.ui({ kind: 'shuffleWarn' });
        h.say(['mimosa.line.shuffle'], 'calm');
        bus.emit('sfx', { id: 'warning' });
        this.playPose('swing');
      })
        .at(act, () => {
          const perm = derangement(host.rng, h.activeSlots);
          h.setSlotPerm(perm);
          h.ui({ kind: 'shuffle', perm });
          bus.emit('sfx', { id: 'cardPick' });
        })
        .at(back, () => {
          h.setSlotPerm(null);
          h.ui({ kind: 'shuffleBack' });
          bus.emit('sfx', { id: 'heal' });
        })
        .onDestroy(() => h.setSlotPerm(null));
    } else {
      // 연산 오류: 말이 끊기고 → 표시가 깨지고 → 돌아온다 (판정은 그대로)
      s.at(tele, () => h.say(['mimosa.line.errorCut'], 'ominous'))
        .at(act, () => {
          h.setGlitch(true);
          h.ui({ kind: 'glitch', on: true });
          h.say(['mimosa.line.error1', 'mimosa.line.error2'], 'ominous');
          bus.emit('sfx', { id: 'electric' });
        })
        .at(back, () => {
          h.setGlitch(false);
          h.ui({ kind: 'glitch', on: false });
        })
        .onDestroy(() => {
          h.setGlitch(false);
          h.ui({ kind: 'glitch', on: false });
        });
    }
    this.tamper = { kind, t: 0, stage: 'quietBefore', run: s };
  }

  // ---------- 패턴 ----------

  private makePattern(p: MimosaPatternDef): Run {
    switch (p.id) {
      case 'drones':
        return this.drones(p);
      case 'gridDrop':
        return this.gridDrop(p);
      case 'field':
        return this.field(p);
      case 'scan':
        return this.scan(p);
      case 'call':
        return this.call(p);
      case 'gridShift':
        return this.gridShift(p);
      case 'pulse':
        return this.pulse(p);
      case 'satellite':
        return this.satellite(p);
      case 'laser':
        return this.laser(p);
      case 'purge':
        return this.purge(p);
      case 'sample':
        return this.sample(p);
      case 'control':
        return this.control(p);
      case 'collect':
        return this.collect(p);
      case 'replica':
        return this.replica(p);
      case 'thunder':
        return this.thunder(p);
      case 'predict':
        return this.predict(p);
      case 'keraunos':
        return this.keraunos(p);
    }
  }

  /** 대조군/실험군: 방을 반으로 나눠 '실험군' 쪽에만 격자가 쏟아진다. 몇 번 서로 바뀐다 */
  private control(p: MimosaPatternDef): Run {
    const C = this.M.control;
    const host = this.host!;
    const a = this.arena;
    this.playPose('command');
    this.callout(host.t('mimosa.skill.control'), this.M.phaseLook.gridColors[0] ?? this.M.color);
    const labels = [true, false].map((left) =>
      this.scene.add
        .text(a.x + a.w * (left ? 0.25 : 0.75), a.y + a.h - 14, '', { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#ffffff', stroke: '#000000', strokeThickness: 3 })
        .setOrigin(0.5)
        .setDepth(3)
        .setAlpha(0.85),
    );
    const s = new Seq(p.durationSec);
    let left = host.rng.chance(0.5);
    for (let i = 0; i < C.swaps; i++) {
      s.at(i * C.stepSec, () => {
        const exp = left;
        labels[0]!.setText(host.t(exp ? 'mimosa.control.exp' : 'mimosa.control.ctl')).setColor(exp ? this.M.phaseLook.warnColor : '#9adfff');
        labels[1]!.setText(host.t(exp ? 'mimosa.control.ctl' : 'mimosa.control.exp')).setColor(exp ? '#9adfff' : this.M.phaseLook.warnColor);
        const cells = halfCells(this.grid, dropCells(host.rng, this.grid, C.ratio * 2), exp);
        host.addHazard(new GridStrike(this.scene, this.grid, cells, C.warnSec, this.dmg(C.damage), hexColor(this.M.phaseLook.warnColor), [], 0, this.gridArt(), (n) => this.pick(n)));
        bus.emit('sfx', { id: 'warning' });
        left = !left;
      });
    }
    return s.onDestroy(() => labels.forEach((l) => l.destroy()));
  }

  /** 표본 채집: 집게 광선이 플레이어를 붙잡아 표시 칸으로 끌어당기고, 그 둘레에 격자가 떨어진다 */
  private collect(p: MimosaPatternDef): Run {
    const C = this.M.collect;
    const host = this.host!;
    const col = hexColor(C.color);
    this.playPose('swing');
    this.callout(host.t('mimosa.skill.collect'), C.color);
    // 끌려갈 칸: 플레이어에게서 먼 쪽 방 안 칸
    const pl = host.playerPos();
    const g = this.grid;
    const tc = { c: pl.x < this.arena.x + this.arena.w / 2 ? g.cols - 2 : 1, r: Math.max(1, Math.min(g.rows - 2, Math.floor((pl.y - this.arena.y) / g.ch))) };
    const target = { x: this.arena.x + (tc.c + 0.5) * g.cw, y: this.arena.y + (tc.r + 0.5) * g.ch };
    const beam = this.scene.add.graphics().setDepth(5).setBlendMode('ADD');
    const mark = this.scene.add.rectangle(target.x, target.y, g.cw, g.ch).setStrokeStyle(2, col, 0.9).setDepth(2);
    let pulling = false;
    const s = new Seq(p.durationSec, (t) => {
      const pp = host.playerPos();
      const k = Math.min(1, t / C.aimSec);
      beam.clear().lineStyle(pulling ? 3 : 1, col, pulling ? 0.85 : 0.35 + 0.4 * k).lineBetween(this.home.x, this.home.y, pp.x, pp.y);
      if (pulling) {
        beam.lineStyle(1, 0xffffff, 0.7).lineBetween(pp.x, pp.y, target.x, target.y);
        const d = Math.hypot(target.x - pp.x, target.y - pp.y) || 1;
        if (d > 6) host.pushPlayer({ x: ((target.x - pp.x) / d) * C.pullSpeed, y: ((target.y - pp.y) / d) * C.pullSpeed });
      }
      mark.setAlpha(0.5 + 0.5 * Math.sin(t * 12));
    });
    s.at(C.aimSec, () => {
      pulling = true;
      bus.emit('sfx', { id: 'electric' });
    });
    s.at(C.aimSec + C.pullSec, () => {
      pulling = false;
      beam.clear();
      const cells = [];
      for (let dc = -C.radiusCells; dc <= C.radiusCells; dc++) for (let dr = -C.radiusCells; dr <= C.radiusCells; dr++) {
        const c = { c: tc.c + dc, r: tc.r + dr };
        if (c.c >= 0 && c.r >= 0 && c.c < g.cols && c.r < g.rows) cells.push(c);
      }
      host.addHazard(new GridStrike(this.scene, g, cells, C.warnSec, this.dmg(C.damage), col, [], 0, this.gridArt(), (n) => this.pick(n)));
    });
    return s.onDestroy(() => {
      beam.destroy();
      mark.destroy();
    });
  }

  /**
   * 재현 실험: 고른 스킬을 차례로, 미모사 위에 그 스킬 아이콘 홀로그램을 띄우고 보스 규모로 따라 한다.
   * 스킬마다 모양(포탑·지뢰·광선·포격·파동·참격·탄막)은 데이터 map, 4페이즈는 더 세다
   */
  private replica(p: MimosaPatternDef): Run {
    const R = this.M.replica;
    const host = this.host!;
    const sk = this.hooks.skills();
    if (this.replicas.length === 0) this.replicas = replicaPicks(host.rng, sk.equipped, sk.all, R.fromPlayer, R.total);
    const id = this.replicas[this.replicaIdx++ % this.replicas.length]!;
    const kind: ReplicaKind = R.map[id] ?? R.fallback;
    const color = sk.color(id);
    const col = hexColor(color);
    const boost = this.phase >= 4 ? R.boost : 1;
    this.playPose('command');
    this.callout(`${host.t('mimosa.replica.cast')} ${sk.name(id)}`, color);
    // 스킬 아이콘 홀로그램
    const holo = this.scene.add.image(this.home.x, this.home.y - 30, artKeys.skillIcon(id)).setDepth(7).setBlendMode('ADD').setAlpha(0).setTint(0x9adfff);
    holo.setDisplaySize(R.hologramPx, R.hologramPx);
    this.scene.tweens.add({ targets: holo, alpha: 0.85, y: this.home.y - 36, duration: 300 });
    this.scene.tweens.add({ targets: holo, alpha: 0, delay: 1400, duration: 500, onComplete: () => holo.destroy() });
    bus.emit('sfx', { id: 'skill' });
    const s = new Seq(p.durationSec);
    const o = { x: this.home.x, y: this.home.y + 14 };
    const n = (v: number) => Math.round(v * boost);
    const a = this.arena;
    const inArena = (pt: { x: number; y: number }, pad: number) => ({ x: Math.max(a.x + pad, Math.min(a.x + a.w - pad, pt.x)), y: Math.max(a.y + pad, Math.min(a.y + a.h - pad, pt.y)) });
    if (kind === 'turret') {
      const T = R.turret;
      const spots = Array.from({ length: n(T.count) }, (_, i) => ({ x: a.x + a.w * ((i + 1) / (n(T.count) + 1)), y: a.y + a.h * 0.38 }));
      const guns = spots.map((at) => {
        const img = this.scene.add.image(at.x, at.y, artKeys.skillIcon(id)).setDepth(4).setAlpha(0.9).setTint(col);
        img.setDisplaySize(16, 16);
        this.fx(this.M.art.warp, at.x, at.y + 6, this.M.art.warpPx * 0.6, true);
        return { at, img };
      });
      const shots = Math.floor(T.liveSec / T.fireEverySec);
      for (let k = 1; k <= shots; k++) {
        s.at(0.5 + k * T.fireEverySec, () => {
          const pl = host.playerPos();
          for (const gun of guns) {
            const base = Math.atan2(pl.y - gun.at.y, pl.x - gun.at.x);
            for (let b = 0; b < T.burst; b++) host.fireEnemyBullet(gun.at, base + ((b - (T.burst - 1) / 2) * T.spreadDeg * Math.PI) / 180, T.speed, T.range, this.dmg(T.damage) * boost, true, this.ref(this.M.art.shot));
          }
          bus.emit('sfx', { id: 'shotLaser' });
        });
      }
      s.onDestroy(() => guns.forEach((g) => g.img.destroy()));
    } else if (kind === 'mines') {
      const M = R.mines;
      const pl = host.playerPos();
      for (let i = 0; i < n(M.count); i++) {
        const at = inArena(i === 0 ? pl : { x: host.rng.range(a.x, a.x + a.w), y: host.rng.range(a.y + 30, a.y + a.h) }, M.radius);
        s.at(0.3 + i * M.stepSec, () => host.addHazard(new DelayedBlast(this.scene, at, M.radius, M.warnSec, this.dmg(M.damage) * boost, col)));
      }
    } else if (kind === 'beam') {
      const B = R.beam;
      const pl = host.playerPos();
      const aim = Math.atan2(pl.y - o.y, pl.x - o.x);
      host.addHazard(
        new Beams(this.scene, {
          center: () => o,
          count: 1,
          length: B.length,
          width: B.width,
          spin: 0,
          startAngle: aim,
          telegraphSec: B.warnSec,
          liveSec: B.liveSec,
          damage: this.dmg(B.damage) * boost,
          tickSec: 0.3,
          color: col,
        }),
      );
      for (let i = 1; i <= Math.floor(n(B.count) / 2); i++) {
        for (const sgn of [-1, 1]) {
          const an = aim + (sgn * i * B.spreadDeg * Math.PI) / 180;
          host.addHazard(new Beams(this.scene, { center: () => o, count: 1, length: B.length, width: B.width, spin: 0, startAngle: an, telegraphSec: B.warnSec + i * 0.25, liveSec: B.liveSec, damage: this.dmg(B.damage) * boost, tickSec: 0.3, color: col }));
        }
      }
    } else if (kind === 'artillery') {
      const A = R.artillery;
      for (let i = 0; i < n(A.count); i++) {
        s.at(0.3 + i * A.stepSec, () => {
          const pl = host.playerPos();
          const at = inArena(i % 2 === 0 ? pl : { x: pl.x + host.rng.range(-60, 60), y: pl.y + host.rng.range(-40, 40) }, A.radius);
          host.addHazard(new DelayedBlast(this.scene, at, A.radius, A.warnSec, this.dmg(A.damage) * boost, col));
        });
      }
    } else if (kind === 'wave') {
      const W = R.wave;
      const base = host.rng.range(0, Math.PI * 2);
      for (let i = 0; i < n(W.rings); i++) {
        s.at(i * W.gapSec, () =>
          host.addHazard(new Ring(this.scene, { center: o, fromR: 6, toR: W.toR, moveSec: W.moveSec, telegraphSec: i === 0 ? W.warnSec : W.warnSec * 0.5, holdSec: 0, thickness: W.thickness, damage: this.dmg(W.damage) * boost, tickSec: 0, color: col, gapAngle: base + i * 1.3, gapDeg: W.gapDeg })),
        );
      }
    } else if (kind === 'slash') {
      const S = R.slash;
      for (let i = 0; i < n(S.sweeps); i++) {
        s.at(i * S.gapSec, () => {
          const pl = host.playerPos();
          const an = Math.atan2(pl.y - o.y, pl.x - o.x) + (i % 2 ? 0.35 : -0.35);
          host.addHazard(new SectorBlast(this.scene, o, an, S.radius, S.arcDeg, S.warnSec, this.dmg(S.damage) * boost, col));
          this.playPose('swing');
        });
      }
    } else {
      const B = R.barrage;
      for (let w = 0; w < n(B.waves); w++) {
        s.at(0.2 + w * B.gapSec, () => {
          for (let i = 0; i < B.count; i++) host.fireEnemyBullet(o, (i / B.count) * Math.PI * 2 + w * B.spin, B.speed, B.range, this.dmg(B.damage) * boost, true, this.ref(this.M.art.shot));
          bus.emit('sfx', { id: 'shotNeedle' });
        });
      }
    }
    return s;
  }

  /** 벼락 실증: 낙뢰가 플레이어를 쫓아 차례로 떨어진 뒤, 마지막에 화면을 가르는 절단 한 줄 */
  private thunder(p: MimosaPatternDef): Run {
    const T = this.M.thunder;
    const host = this.host!;
    const col = hexColor(T.color);
    this.playPose('command');
    this.callout(host.t('mimosa.skill.thunder'), T.color);
    const s = new Seq(p.durationSec);
    for (let i = 0; i < T.strikes; i++) {
      s.at(i * T.stepSec, () => {
        const pl = host.playerPos();
        host.addHazard(new Ring(this.scene, { center: pl, fromR: T.radius, toR: T.radius, moveSec: 0, telegraphSec: T.warnSec, holdSec: 0.12, thickness: T.radius * 2, damage: this.dmg(T.damage), tickSec: 0, color: col, bolt: { rng: host.rng, color: col } }));
      });
    }
    s.at(T.strikes * T.stepSec + 0.2, () => {
      const l = cutLines(host.rng, host.playerPos(), 1, 0)[0]!;
      host.addHazard(
        new CutHazard(this.scene, l, T.cutWarnSec, T.cutWidthPx, 640, this.dmg(T.cutDamage), col, undefined, {
          onCut: (a, b) => startSpaceCut(this.scene, this.M.keraunos.spaceCut, a, b),
        }),
      );
    });
    return s;
  }

  /** 예측 사격: 관측한 움직임으로 플레이어가 갈 자리를 노려 여러 포구에서 일제 사격 */
  private predict(p: MimosaPatternDef): Run {
    const P = this.M.predict;
    const host = this.host!;
    const a = this.arena;
    this.playPose('swing');
    this.callout(host.t('mimosa.skill.predict'), this.M.phaseLook.warnColor);
    const emitters = Array.from({ length: P.emitters }, (_, i) => ({ x: a.x + a.w * ((i + 0.5) / P.emitters), y: a.y + 10 }));
    const s = new Seq(p.durationSec);
    for (let v = 0; v < P.volleys; v++) {
      s.at(0.4 + v * P.gapSec, () => {
        const aim = predictAim(host.playerPos(), host.playerVel(), P.lead * (v % 2 ? 1.4 : 1), a);
        for (const em of emitters) {
          const base = Math.atan2(aim.y - em.y, aim.x - em.x);
          for (let k = 0; k < P.perEmitter; k++) host.fireEnemyBullet(em, base + ((k - (P.perEmitter - 1) / 2) * P.spreadDeg * Math.PI) / 180, P.speed, P.range, this.dmg(P.damage), true, this.ref(this.M.art.shot));
          const fl = this.scene.add.circle(em.x, em.y, 4, hexColor(this.M.phaseLook.warnColor), 0.9).setDepth(6).setBlendMode('ADD');
          this.scene.tweens.add({ targets: fl, scale: 2, alpha: 0, duration: 160, onComplete: () => fl.destroy() });
        }
        // 노린 자리 표시
        const ret = this.scene.add.circle(aim.x, aim.y, 6).setStrokeStyle(1, hexColor(this.M.phaseLook.warnColor), 0.9).setDepth(3);
        this.scene.tweens.add({ targets: ret, scale: 0.3, alpha: 0, duration: 500, onComplete: () => ret.destroy() });
        bus.emit('sfx', { id: 'shotLaser' });
      });
    }
    return s;
  }

  /** 케라우노스: 방을 사선으로 가르는 절단 몇 줄 (첫 줄은 화면이 실제로 갈라진다) */
  private keraunos(p: MimosaPatternDef): Run {
    const K = this.M.keraunos;
    const host = this.host!;
    const col = hexColor(this.M.thunder.color);
    this.playPose('command');
    this.callout(host.t('mimosa.skill.keraunos'), this.M.thunder.color);
    cutLines(host.rng, host.playerPos(), K.lines, 60).forEach((l, i) =>
      host.addHazard(
        new CutHazard(this.scene, l, (p.warnSec ?? K.warnSec) + i * 0.2, K.widthPx, 700, this.dmg(K.damage), col, undefined, {
          onCut: i === 0 ? (a, b) => startSpaceCut(this.scene, K.spaceCut, a, b) : undefined,
        }),
      ),
    );
    bus.emit('sfx', { id: 'electric' });
    return new Seq(p.durationSec);
  }

  /** 드론 전개: 공전한 뒤 각 드론이 플레이어를 노려 교차 사격 */
  private drones(p: MimosaPatternDef): Run {
    const D = this.M.drones;
    const host = this.host!;
    const n = D.countByPhase[String(this.phase)] ?? 4;
    const c = this.home;
    const A = this.M.art;
    const sprites = Array.from({ length: n }, () => {
      const sp = this.scene.add.sprite(c.x, c.y, A.drone).setDepth(4).setAlpha(0);
      sp.setDisplaySize(A.dronePx, (A.dronePx * sp.height) / Math.max(1, sp.width));
      this.scene.tweens.add({ targets: sp, alpha: 1, duration: 300 });
      return sp;
    });
    let ang = 0;
    const pos = (i: number) => ({ x: c.x + Math.cos(ang + (i * Math.PI * 2) / n) * D.orbitRadius, y: c.y + 14 + Math.sin(ang + (i * Math.PI * 2) / n) * D.orbitRadius * 0.7 });
    this.playPose('swing');
    const s = new Seq(p.durationSec, (_t, dt) => {
      ang += D.spinPerSec * dt;
      sprites.forEach((sp, i) => sp.setPosition(pos(i).x, pos(i).y));
    });
    for (let v = 0; v < D.volleys; v++) {
      s.at(D.orbitSec + v * D.volleyGapSec, () => {
        const pl = host.playerPos();
        bus.emit('sfx', { id: 'shotLaser' });
        sprites.forEach((_sp, i) => {
          const at = pos(i);
          host.fireEnemyBullet(at, Math.atan2(pl.y - at.y, pl.x - at.x), D.shotSpeed, D.shotRange, this.dmg(D.damage), true, this.ref(A.shot));
          const fl = this.scene.add.circle(at.x, at.y, 3, 0xffffff, 0.9).setDepth(6).setBlendMode('ADD');
          this.scene.tweens.add({ targets: fl, scale: 2.2, alpha: 0, duration: 140, onComplete: () => fl.destroy() });
        });
      });
    }
    return s.onDestroy(() => sprites.forEach((sp) => sp.destroy()));
  }

  /** 격자 낙하: 예고 칸 후 일제 낙하 */
  private gridDrop(p: MimosaPatternDef): Run {
    const G = this.M.grid;
    const host = this.host!;
    this.playPose('command');
    const cells = dropCells(host.rng, this.grid, G.dropRatio);
    host.addHazard(new GridStrike(this.scene, this.grid, cells, p.warnSec ?? G.dropWarnSec, this.dmg(G.dropDamage), hexColor(G.color), [], 0, this.gridArt(), (n) => this.pick(n)));
    return new Seq(p.durationSec);
  }

  /** 역장 전개: 발생기가 있는 동안 보스 받는 피해 감소, 부수면 척력 충격파 */
  private field(p: MimosaPatternDef): Run {
    const F = this.M.field;
    const host = this.host!;
    const n = F.countByPhase[String(this.phase)] ?? 1;
    this.playPose('command');
    for (let i = 0; i < n; i++) {
      const side = n === 1 ? 0 : i === 0 ? -1 : 1;
      const at = { x: this.home.x + side * F.offset * 1.6, y: this.home.y + F.offset };
      const f = host.spawnMinion('mimosaField', at, F.hp);
      this.fields.push(f);
    }
    bus.emit('sfx', { id: 'skill' });
    return new Seq(p.durationSec);
  }

  private fieldBreak(f: Enemy): void {
    const F = this.M.field;
    const host = this.host;
    if (!host) return;
    const at = { x: f.sprite.x, y: f.sprite.y };
    host.addHazard(
      new Ring(this.scene, { center: at, fromR: 4, toR: 260, moveSec: 260 / F.ringSpeed, telegraphSec: 0, holdSec: 0, thickness: F.ringThickness, damage: this.dmg(F.ringDamage), tickSec: 0, color: hexColor(F.color) }),
    );
    // 척력: 플레이어를 밀어낸다 (패치 노트 중력이면 끌려온다)
    const p = host.playerPos();
    const d = Math.hypot(p.x - at.x, p.y - at.y) || 1;
    for (let i = 0; i < 6; i++) this.scene.time.delayedCall(i * 16, () => host.pushPlayer({ x: ((p.x - at.x) / d) * F.pushPx, y: ((p.y - at.y) / d) * F.pushPx }));
    shake(this.scene, 'medium');
    bus.emit('sfx', { id: 'explosionMid' });
    this.fx(this.M.art.emp, at.x, at.y + 6, this.M.art.empPx, true);
  }

  /** 격자 스캔: 1페이즈 느린 한 줄, 2·3페이즈 빠른 가로·세로 교차 */
  private scan(p: MimosaPatternDef): Run {
    const S = this.M.scan;
    const host = this.host!;
    const fast = this.phase >= 2;
    const warn = fast ? S.warnSecFast : S.warnSecSlow;
    const speed = fast ? S.speedFast : S.speedSlow;
    const axes: ('h' | 'v')[] = fast ? ['h', 'v'] : [host.rng.chance(0.5) ? 'h' : 'v'];
    this.playPose('swing');
    for (const ax of axes) host.addHazard(new ScanSweep(this.scene, this.arena, makeScan(host.rng, this.arena, ax, S.width, speed, S.gaps, S.gapPx), Math.max(warn, p.warnSec ?? 0), this.dmg(S.damage), hexColor(S.color)));
    const longest = Math.max(this.arena.w, this.arena.h) / speed + warn;
    return new Seq(Math.min(p.durationSec, longest));
  }

  /** 호출: 헥타르 전투원 2 + 수석 연구원 1 (진화 적용) */
  private call(p: MimosaPatternDef): Run {
    const host = this.host!;
    this.playPose('command');
    const ids = this.M.call.enemies.slice(0, this.M.call.maxAlive);
    ids.forEach((id, i) => {
      const at = { x: this.arena.x + this.arena.w * ((i + 1) / (ids.length + 1)), y: this.home.y + 70 };
      this.fx(this.M.art.warp, at.x, at.y + 6, this.M.art.warpPx, true);
      this.scene.time.delayedCall(450, () => {
        if (!this.enemy.dead) this.calls.push(host.spawnMinion(id, at));
      });
    });
    bus.emit('sfx', { id: 'warp' });
    return new Seq(p.durationSec);
  }

  /** 격자 이동: 위험·안전 띠가 한 칸씩 옮겨 가며 차례로 떨어진다 */
  private gridShift(p: MimosaPatternDef): Run {
    const G = this.M.grid;
    const host = this.host!;
    const warn = p.warnSec ?? G.shiftWarnSec;
    const start = host.rng.int(0, G.shiftBandCols * 2 - 1);
    this.playPose('command');
    const s = new Seq(p.durationSec);
    for (let i = 0; i < G.shiftSteps; i++) {
      s.at(i * (warn + G.shiftGapSec), () => host.addHazard(new GridStrike(this.scene, this.grid, shiftCells(this.grid, start + i, G.shiftBandCols), warn, this.dmg(G.shiftDamage), hexColor(G.color), [], 0, this.gridArt(), (n) => this.pick(n))));
    }
    return s;
  }

  /** 전역 척력 펄스: 단말에서 틈 있는 고리가 박자에 맞춰 퍼진다 */
  private pulse(p: MimosaPatternDef): Run {
    const P = this.M.pulse;
    const host = this.host!;
    const base = host.rng.range(0, Math.PI * 2);
    this.playPose('swing');
    const s = new Seq(p.durationSec);
    for (let i = 0; i < P.rings; i++) {
      s.at(i * P.gapSec, () => {
        bus.emit('sfx', { id: 'bossSlam' });
        this.fx(this.M.art.emp, this.home.x, this.home.y + 16, this.M.art.empPx * 0.8, true);
        host.addHazard(
          new Ring(this.scene, {
            center: { x: this.home.x, y: this.home.y + 10 },
            fromR: 6,
            toR: P.toR,
            moveSec: P.moveSec,
            telegraphSec: i === 0 ? (p.warnSec ?? P.warnSec) : P.warnSec * 0.5,
            holdSec: 0,
            thickness: P.thickness,
            damage: this.dmg(P.damage),
            tickSec: 0,
            color: hexColor(P.color),
            gapAngle: Math.PI / 2 + base + (i % 2 ? 0.9 : -0.9),
            gapDeg: P.gapDeg,
          }),
        );
      });
    }
    return s;
  }

  /** 위성 포격: 조준 표지 후 순차 낙하 (첫 발은 플레이어 자리). 3페이즈부터는 표지가 한 발씩 플레이어를 따라온다 */
  private satellite(p: MimosaPatternDef): Run {
    const S = this.M.satellite;
    const host = this.host!;
    this.playPose('command');
    const A = this.M.art;
    if (this.phase >= 3) {
      const s = new Seq(p.durationSec);
      for (let i = 0; i < S.count; i++) {
        s.at(i * S.stepSec * 1.3, () => {
          const m = host.playerPos();
          const warn = (p.warnSec ?? S.warnSec) * 0.75;
          host.addHazard(new DelayedBlast(this.scene, m, S.radius, warn, this.dmg(S.damage), hexColor(S.color)));
          const ret = this.scene.add.sprite(m.x, m.y, A.reticle).setDepth(4).setAlpha(0).setBlendMode('ADD');
          ret.setDisplaySize(A.reticlePx * 1.6, A.reticlePx * 1.6);
          this.scene.tweens.add({ targets: ret, alpha: 0.9, displayWidth: A.reticlePx, displayHeight: A.reticlePx, angle: 90, duration: warn * 1000, ease: 'Sine.easeIn' });
          this.scene.time.delayedCall(warn * 1000, () => {
            ret.destroy();
            this.fx(A.beam, m.x, m.y + 4, A.beamPx, true).setBlendMode('ADD');
            this.fx(A.slam, m.x, m.y + 6, A.slamPx * 0.8, true);
          });
          this.gfx.push(ret);
        });
      }
      return s;
    }
    const marks = satelliteMarks(host.rng, this.arena, host.playerPos(), S.count, S.maxCount, S.radius);
    marks.forEach((m, i) => {
      const delay = (p.warnSec ?? S.warnSec) + i * S.stepSec;
      host.addHazard(new DelayedBlast(this.scene, m, S.radius, delay, this.dmg(S.damage), hexColor(S.color)));
      // 조준 표지가 좁혀 들어오고, 떨어지는 순간 궤도 광선
      const ret = this.scene.add.sprite(m.x, m.y, A.reticle).setDepth(4).setAlpha(0).setBlendMode('ADD');
      ret.setDisplaySize(A.reticlePx * 1.6, A.reticlePx * 1.6);
      this.scene.tweens.add({ targets: ret, alpha: 0.9, displayWidth: A.reticlePx, displayHeight: A.reticlePx, angle: 90, duration: delay * 1000, ease: 'Sine.easeIn' });
      this.scene.time.delayedCall(delay * 1000, () => {
        ret.destroy();
        this.fx(A.beam, m.x, m.y + 4, A.beamPx, true).setBlendMode('ADD');
        this.fx(A.slam, m.x, m.y + 6, A.slamPx * 0.8, true);
      });
      this.gfx.push(ret);
    });
    return new Seq(p.durationSec);
  }

  /** 전역 레이저: 엄폐물 뒤(아래)만 안전 */
  private laser(p: MimosaPatternDef): Run {
    const L = this.M.laser;
    const host = this.host!;
    const covers = coverRects(host.rng, this.arena, L.covers, L.coverW, L.coverH);
    this.playPose('command');
    this.hooks.say(['mimosa.line.laser'], 'ominous');
    const A = this.M.art;
    host.addHazard(new CoverLaser(this.scene, this.arena, covers, coverShadows(this.arena, covers), Math.max(L.chargeSec, p.warnSec ?? 0), this.dmg(L.damage), hexColor(L.color), hexColor(L.coverColor), { cover: this.ref(A.cover), beam: this.ref(A.beam), beamGap: A.beamGap }));
    return new Seq(p.durationSec);
  }

  /** 최종 정리: 안전 칸 1~2개만 남기고 일제 낙하 */
  private purge(p: MimosaPatternDef): Run {
    const G = this.M.grid;
    const host = this.host!;
    const { danger, safe } = purgeCells(host.rng, this.grid, G.purgeSafeCells);
    this.playPose('command');
    this.hooks.say(['mimosa.line.purge'], 'ominous');
    host.addHazard(new GridStrike(this.scene, this.grid, danger, Math.max(G.purgeWarnSec, p.warnSec ?? 0), this.dmg(G.purgeDamage), hexColor(G.color), safe, G.purgeHighlightSec, this.gridArt(), (n) => this.pick(n)));
    return new Seq(p.durationSec);
  }

  /** 실험 샘플 투여: 샘플이 날아와 웅덩이로 고인다. 밟거나 맞으면 헥타르 디버프 아이템 (한 패턴에 한 번) */
  private sample(p: MimosaPatternDef): Run {
    const S = this.M.sample;
    const host = this.host!;
    const n = S.count[String(this.phase)] ?? 3;
    const icons = this.hooks.debuffIcons();
    this.playPose('swing');
    this.hooks.say([host.rng.pick(['mimosa.line.sample1', 'mimosa.line.sample2', 'mimosa.line.sample3'])], 'calm');
    let given = false;
    const pl = host.playerPos();
    const v = host.playerVel();
    const pad = S.radius + 4;
    for (let i = 0; i < n; i++) {
      // 첫 샘플은 플레이어가 갈 자리, 나머지는 방 곳곳
      const raw = i === 0 ? { x: pl.x + v.x * S.warnSec * 0.6, y: pl.y + v.y * S.warnSec * 0.6 } : { x: host.rng.range(this.arena.x + pad, this.arena.x + this.arena.w - pad), y: host.rng.range(this.arena.y + pad + 30, this.arena.y + this.arena.h - pad) };
      const at = { x: Math.max(this.arena.x + pad, Math.min(this.arena.x + this.arena.w - pad, raw.x)), y: Math.max(this.arena.y + pad, Math.min(this.arena.y + this.arena.h - pad, raw.y)) };
      host.addHazard(
        new MarkHazard(
          this.scene,
          at,
          S.radius,
          S.warnSec + i * 0.12,
          S.lingerSec,
          this.dmg(S.damage),
          hexColor(S.color),
          () => {
            if (given) return;
            given = true;
            if (this.hooks.debuff()) this.hooks.say([host.rng.pick(['mimosa.line.sampleHit1', 'mimosa.line.sampleHit2', 'mimosa.line.sampleHit3'])], 'calm');
          },
          { flyFrom: { x: this.home.x, y: this.home.y - 6 }, flyKey: icons.length > 0 ? host.rng.pick(icons) : undefined, flyPx: S.iconPx, flightPx: S.flightPx, burst: this.ref(this.M.art.slam), burstPx: S.radius * 2.6 },
        ),
      );
    }
    return new Seq(p.durationSec);
  }

  // ---------- 그림 ----------

  /** 역장 돔: 발생기가 하나라도 있으면 미모사를 덮는다 */
  private updateDome(): void {
    const on = this.fields.length > 0 && !this.enemy.dead;
    if (on && !this.dome) {
      const A = this.M.art;
      this.dome = this.scene.add.sprite(this.home.x, this.home.y + 6, A.dome).setOrigin(0.5, 1).setDepth(4).setAlpha(0.85).setBlendMode('ADD');
      this.dome.setDisplaySize(A.domePx, (A.domePx * this.dome.height) / Math.max(1, this.dome.width));
      loopArt(this.dome, this.ref(A.dome));
    } else if (!on && this.dome) {
      this.dome.destroy();
      this.dome = null;
    }
  }

  private playPose(name: 'idle' | 'swing' | 'command'): void {
    const sp = this.enemy.sprite;
    const key = animKey(sp.texture.key, name);
    if (!sp.scene.anims.exists(key)) return;
    this.enemy.poseHold = name !== 'idle';
    sp.play(key);
    if (name === 'command') this.fx(this.M.art.rune, this.home.x, this.home.y + 4, this.M.art.runePx, true, 2).setAlpha(0.9);
    this.poseLeft = name === 'idle' ? 0 : 0.9;
  }

  /**
   * 시뮬레이션 격자 바닥 (페이즈 전환 때 번쩍). 페이즈마다 격자 색이 바뀌고,
   * 2페이즈는 바닥을 훑는 스캔선, 3페이즈는 붉은 경고 테두리, 4페이즈는 암전 속에서 격자만 밝게
   */
  private drawFloor(dt: number): void {
    this.floorT += dt;
    const g = this.grid;
    const a = this.arena;
    const L = this.M.phaseLook;
    const flash = Math.max(0, 1 - this.floorT / 0.6);
    const lit = this.phase >= 4 ? 2.2 : 1;
    const alpha = this.M.grid.lineAlpha * lit + flash * 0.5 + (this.phase >= 3 ? 0.04 * Math.sin(this.floorT * 9) : 0);
    this.floor.clear().lineStyle(1, hexColor(L.gridColors[this.phase - 1] ?? this.M.grid.color), alpha);
    for (let c = 1; c < g.cols; c++) this.floor.lineBetween(a.x + c * g.cw, a.y, a.x + c * g.cw, a.y + a.h);
    for (let r = 1; r < g.rows; r++) this.floor.lineBetween(a.x, a.y + r * g.ch, a.x + a.w, a.y + r * g.ch);
    const look = this.look.clear();
    if (this.phase === 2) {
      // 바닥을 천천히 훑는 스캔선
      const y = a.y + ((this.floorT * 40) % a.h);
      look.lineStyle(2, hexColor(L.gridColors[1] ?? this.M.color), 0.22).lineBetween(a.x, y, a.x + a.w, y);
      look.lineStyle(6, hexColor(L.gridColors[1] ?? this.M.color), 0.06).lineBetween(a.x, y, a.x + a.w, y);
    } else if (this.phase === 3) {
      // 붉은 경고등: 테두리가 맥박친다
      const k = 0.35 + 0.3 * Math.sin(this.floorT * 5);
      look.lineStyle(3, hexColor(L.warnColor), k).strokeRect(a.x + 2, a.y + 2, a.w - 4, a.h - 4);
      look.lineStyle(8, hexColor(L.warnColor), k * 0.25).strokeRect(a.x + 2, a.y + 2, a.w - 4, a.h - 4);
    }
    void dt;
  }

  private flashGrid(_k: number): void {
    this.floorT = 0;
  }

  /** 격파·정리: 변조를 모두 되돌리고 시뮬레이션 균열 연출 */
  destroy(): void {
    this.run?.destroy();
    this.run = null;
    this.tamper?.run.destroy();
    this.tamper = null;
    this.hooks.setPatch([]);
    this.hooks.setSlotPerm(null);
    this.hooks.setGlitch(false);
    this.hooks.focus(null);
    this.hooks.ui({ kind: 'clear' });
    if (this.enemy.dead) {
      this.hooks.ui({ kind: 'crack' });
      this.hooks.say(['mimosa.line.death1', 'mimosa.line.death2'], 'ominous');
      shake(this.scene, 'heavy');
    }
    for (const f of this.fields) if (!f.dead) this.host?.removeMinion(f);
    for (const c of this.calls) if (!c.dead) this.host?.removeMinion(c);
    this.fields = [];
    this.calls = [];
    for (const o of this.gfx) o.destroy();
    this.gfx = [];
    this.dome?.destroy();
    this.dome = null;
    if (this.enemy.dead) this.fx(this.M.art.emp, this.enemy.sprite.x, this.enemy.sprite.y + 10, this.M.art.empPx * 1.6, true, 7);
    this.floor.destroy();
    this.look.destroy();
    this.dark?.destroy();
    this.dark = null;
    this.finaleText?.destroy();
    this.finaleText = null;
  }
}
