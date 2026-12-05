/**
 * 7-5 아크로 학파 연구원 미모사 (제안, 수치 임시): 정체를 드러낸 미모사. 시간과 공간을 벤다. 4페이즈.
 * 1 각인: 공간격[Petra](최대 체력 비례)·개벽·역천·창세 3연격·각인(디버프)·파편
 * 2 시간 접기 (전환: 시간이 멈춘 듯 회색, 시곗바늘): 시간격[Claves](되감기·재사용 대기 되돌림·시간의 틈)·잔상 재생·인과 역전·되감기·소환(한 번)
 * 3 공간 접기 (전환: 바닥이 갈라져 공간이 접힘): 공간격 자국이 벽으로 남음·특이점 실험 : 역설 룰렛·균열 연쇄
 * 4 살의의 공간 (전환: 맵 곳곳 합 겨루기 시네마틱, 체력 가득): 시공 동시 절단·교차 공간격·붉은 허공 수축·마지막 발악
 * 수치는 overflow.json acro, 공식은 systems/acroMimosa.ts.
 */
import Phaser from 'phaser';
import type { Vec2 } from '../../core/actions';
import { bus } from '../../core/events';
import { hexColor } from '../../core/scale';
import type { Enemy } from '../../entities/enemy';
import { Beams, Ring, SectorBlast, type Rect } from '../../entities/hazard';
import { shake } from '../../entities/juice';
import { startSpaceCut } from '../../entities/spaceCutFx';
import { playFx } from '../../skills/skillFx';
import { animKey } from '../../systems/art';
import { blinkTarget, causalityDamage, clashTimes, crossLines, cutLines, hopRoom, paradoxOutcome, rewindPos, summonPlan, themeBosses, type CutLine, type ParadoxOutcome } from '../../systems/acroMimosa';
import { mimosaPhase } from '../../systems/mimosa';
import type { AcroData, AcroPatternDef, AcroPatternId, BossCore, BossesData, SpriteRef } from '../../types/data';
import type { BossHost } from '../host';
import { CutHazard, MarkHazard, RewindShards, SeamFx, VoidField, type CutOpts } from './acroHazards';
import type { BossControl } from './controller';

/** 아크로 미모사가 전투 씬에 바라는 것 (칸 넘나들기·연출은 씬이 맡는다) */
export interface AcroHooks {
  say(keys: string[], mood: 'calm' | 'ominous'): void;
  band(): void;
  focus(at: Vec2 | null): void;
  /** 전용 스토리 대화 (게임을 멈춘다). 끝나면 then */
  story(event: 'bossMet', then: () => void): void;
  rooms(): { id: number }[];
  bossRoomId(): number;
  /** 방 안쪽 / 벽까지 포함한 방 */
  roomArena(id: number): Rect;
  roomRect(id: number): Rect;
  movePlayer(to: Vec2): void;
  lockRoom(id: number, locked: boolean): void;
  /** 넘나드는 동안 방 입장(웨이브·조우)을 막는다 */
  freezeRooms(on: boolean): void;
  /** 그 장 바닥 무늬를 방 위에 덮는다 (다른 맵) */
  floorOverlay(rect: Rect, chapter: number, alpha: number): Phaser.GameObjects.GameObject | null;
  roster(chapter: number): string[];
  summonBoss(id: string, at: Vec2, hpMul: number, damageMul: number): Enemy;
  removeEnemy(e: Enemy): void;
  /** 아크로 디버프 아이템 하나 (한도면 null) */
  debuff(): string | null;
  /** 카메라 배율 (1 = 평소) */
  zoom(k: number, ms: number): void;
  /** 연출 중: 입력·피격을 막는다 */
  cinematic(on: boolean): void;
  /** 무너진 붉은 공간을 보스방에 깐다 (null이면 걷는다) */
  redSpace(on: boolean): void;
  /** 설정 '화면 효과 약하게' */
  reduceFx(): boolean;
  /** 시네마틱 덮개 (레터박스·하얀 막·큰 글자) */
  cinema(ev: { bars?: boolean; white?: number; ms?: number; big?: string | null }): void;
  /** HUD 스테이지 표시 바꿔 쓰기 (null이면 평소) */
  stageLabel(text: string | null): void;
  /** 지금 스테이지 표시 앞부분 ("7-") */
  stagePrefix(): string;
  hitStop(sec: number): void;
  /** 연출 속 플레이어가 angle 쪽으로 무기를 휘두르거나 쏜다 */
  playerStrike(angle: number): void;
  /** 연출 속 플레이어 스킬 모습 (n번째 장착 스킬) */
  playerSkillFx(n: number): void;
  data: { bosses: BossesData };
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

type Pose = 'idle' | 'vanish' | 'appear' | 'command' | 'slash' | 'clash' | 'rage';

export class AcroController implements BossControl {
  def: Pick<BossCore, 'id' | 'enrageAt' | 'unlocks'>;
  private phase = 1;
  private started = false;
  private introLeft = Infinity;
  private idle: number;
  private run: Run | null = null;
  private cooldowns: Record<string, number> = {};
  private last: string | null = null;
  private transitionLeft = 0;
  private clash: Seq | null = null;
  private host: BossHost | null = null;
  private summons: Enemy[] = [];
  private poseLeft = 0;
  private home: Vec2;
  private arena: Rect;
  private readonly bossRoom: number;
  /** 한 패턴에서 각인 디버프는 한 번만 */
  private brandGiven = false;
  /** 시간격 되감기용 플레이어 자리 기록 (오래된 순) */
  private history: { t: number; x: number; y: number }[] = [];
  private clock = 0;
  /** 페이즈마다 바뀌는 미모사 기운 */
  private aura: Phaser.GameObjects.Arc | null = null;
  /** 2페이즈 시간 접기: 화면 채도 낮춤, 방 둘레를 도는 시계 눈금 */
  private desat: Phaser.FX.ColorMatrix | null = null;
  private clockRing: Phaser.GameObjects.Graphics | null = null;
  /** 3페이즈 공간 접기: 갈라진 바닥 */
  private cracks: Phaser.GameObjects.Graphics | null = null;
  private crackLines: { a: Vec2; b: Vec2 }[] = [];
  /** 4페이즈 붉은 허공 */
  private voidField: VoidField | null = null;
  /** 특이점 대실패: 이 시간 동안 받는 피해 증가 */
  private exposeLeft = 0;
  /** 마지막 발악: 몰아 쓸 패턴 */
  private finaleQueue: AcroPatternId[] | null = null;

  constructor(
    readonly enemy: Enemy,
    private readonly A: AcroData,
    arena: Rect,
    private readonly hooks: AcroHooks,
    private readonly scene: Phaser.Scene,
    private readonly damageMul = 1,
  ) {
    this.def = { id: enemy.def.id, enrageAt: 0, unlocks: A.phases };
    this.arena = arena;
    this.bossRoom = hooks.bossRoomId();
    this.home = { x: arena.x + arena.w / 2, y: arena.y + arena.h * 0.32 };
    (enemy.sprite.body as Phaser.Physics.Arcade.Body).reset(this.home.x, this.home.y);
    enemy.sprite.setImmovable(true).setVisible(false);
    enemy.warn = 999;
    this.idle = A.firstDelaySec;
    // 정체 공개 대화가 끝나면 붉은 균열에서 나타난다
    hooks.story('bossMet', () => this.beginIntro());
  }

  get enraged(): boolean {
    return this.phase >= 4;
  }

  // ---------- 등장 ----------

  private beginIntro(): void {
    const i = this.A.intro;
    this.started = true;
    this.introLeft = i.riftSec + i.appearSec;
    this.enemy.warn = this.introLeft + 0.1;
    this.hooks.focus({ x: this.home.x, y: this.home.y + 10 });
    const rift = this.fx(this.A.art.portal, this.home.x, this.home.y, i.riftPx);
    rift.setAlpha(0);
    this.scene.tweens.add({ targets: rift, alpha: 1, duration: i.riftSec * 500 });
    shake(this.scene, 'medium');
    bus.emit('sfx', { id: 'spaceRupture' });
    this.scene.time.delayedCall(i.riftSec * 1000, () => {
      this.enemy.sprite.setVisible(true).setAlpha(1);
      this.pose('appear');
      this.hooks.band();
      this.hooks.say(['acro.line.intro'], 'ominous');
      bus.emit('sfx', { id: 'blink' });
      this.scene.tweens.add({ targets: rift, alpha: 0, duration: 400, onComplete: () => rift.destroy() });
    });
  }

  // ---------- 매 프레임 ----------

  update(dt: number, host: BossHost): void {
    this.host = host;
    const e = this.enemy;
    this.summons = this.summons.filter((s) => !s.dead);
    this.exposeLeft = Math.max(0, this.exposeLeft - dt);
    // 부른 적이 있는 동안은 거의 맞지 않는다 (먼저 치우라는 뜻). 특이점 대실패면 크게 맞는다
    e.guardMul = this.summons.length > 0 ? this.A.summon.guardMul : this.exposeLeft > 0 ? this.A.paradox.fail.takenMul : 1;
    if (this.exposeLeft <= 0 && e.sprite.isTinted && !e.dead) e.sprite.clearTint();
    if (e.dead || !this.started) return;
    e.sprite.setVelocity(0, 0);
    // 시간격 되감기용: 플레이어 자리를 조금 넉넉히 기록
    this.clock += dt;
    const pl = host.playerPos();
    this.history.push({ t: this.clock, x: pl.x, y: pl.y });
    while (this.history.length > 0 && this.history[0]!.t < this.clock - this.A.claves.rewindSec - 0.5) this.history.shift();
    this.updateLooks(dt);
    if (this.introLeft > 0) {
      this.introLeft -= dt;
      if (this.introLeft <= 0) {
        this.hooks.focus(null);
        this.setIdle();
      }
      return;
    }
    if (this.poseLeft > 0) {
      this.poseLeft -= dt;
      if (this.poseLeft <= 0) this.setIdle();
    }
    for (const k of Object.keys(this.cooldowns)) this.cooldowns[k] = Math.max(0, this.cooldowns[k]! - dt);
    // 합 겨루기 연출
    if (this.clash) {
      if (!this.clash.update(dt)) {
        this.clash.destroy();
        this.clash = null;
      }
      return;
    }
    const ph = this.phase >= 4 ? 4 : mimosaPhase(e.hp / e.maxHp, this.A.phases);
    // 마지막 발악: 4페이즈 체력이 바닥나면 한 번, 패턴을 몰아 쓴다
    if (this.phase >= 4 && !this.finaleQueue && e.hp / e.maxHp <= this.A.finale.hpRatio) {
      this.finaleQueue = [...this.A.finale.patterns];
      this.hooks.say(['acro.line.final'], 'ominous');
      shake(this.scene, 'heavy');
    }
    if (ph > this.phase) {
      this.phase = ph;
      this.enterPhase(ph);
      return;
    }
    if (this.transitionLeft > 0) {
      this.transitionLeft -= dt;
      return;
    }
    if (this.run && !this.run.update(dt)) {
      this.run.destroy();
      this.run = null;
      this.idle = this.finaleQueue && this.finaleQueue.length > 0 ? this.A.finale.gapSec : (this.A.gapSec[String(this.phase)] ?? 1);
    }
    if (this.run) return;
    this.idle -= dt;
    if (this.idle > 0) return;
    this.startPattern();
  }

  private startPattern(): void {
    const host = this.host!;
    // 마지막 발악: 정해 둔 순서대로
    const next = this.finaleQueue?.shift();
    const forced = next ? this.A.patterns.find((x) => x.id === next) : undefined;
    if (forced) {
      this.last = forced.id;
      this.brandGiven = false;
      this.run = this.makePattern(forced);
      return;
    }
    const pool = this.A.patterns.filter((p) => p.phases.includes(this.phase) && (this.cooldowns[p.id] ?? 0) <= 0 && p.id !== this.last);
    if (pool.length === 0) {
      this.idle = 0.3;
      return;
    }
    const p = host.rng.weighted(pool.map((x) => ({ item: x, weight: x.weight })));
    this.cooldowns[p.id] = p.cooldownSec;
    this.last = p.id;
    this.brandGiven = false;
    this.run = this.makePattern(p);
  }

  private makePattern(p: AcroPatternDef): Run {
    switch (p.id) {
      case 'petra':
        return this.petra(p);
      case 'claves':
        return this.claves(p);
      case 'triple':
        return this.triple(p);
      case 'echo':
        return this.echo(p);
      case 'causality':
        return this.causality(p);
      case 'paradox':
        return this.paradox(p);
      case 'spacetime':
        return this.spacetime(p);
      case 'shards':
        return this.shards(p);
      case 'brand':
        return this.brand(p);
      case 'rewind':
        return this.rewind(p);
      case 'summon':
        return this.summon(p);
      case 'crossCut':
        return this.crossCut(p);
      case 'riftChain':
        return this.riftChain(p);
    }
  }

  private dmg(v: number): number {
    return v * this.damageMul;
  }

  private ref(key: string): SpriteRef {
    return { spriteKey: key, color: this.A.color, size: 8 };
  }

  private fx(key: string, x: number, y: number, w: number, depth = 6): Phaser.GameObjects.Sprite {
    return playFx(this.scene, this.ref(key), x, y, { w, depth });
  }

  private get color(): number {
    return hexColor(this.A.color);
  }

  // ---------- 그림 ----------

  private pose(name: Pose): void {
    const sp = this.enemy.sprite;
    const key = animKey(sp.texture.key, name);
    if (!sp.scene.anims.exists(key)) return;
    this.enemy.poseHold = name !== 'idle';
    sp.play(key);
    // 옆모습 동작은 플레이어 쪽을 본다 (그림은 오른쪽을 봄)
    if (name === 'slash' || name === 'clash') sp.setFlipX((this.host?.playerPos().x ?? sp.x) < sp.x);
    this.poseLeft = name === 'idle' || name === 'rage' ? 0 : 0.8;
  }

  /** 평소 모습: 3페이즈는 살의(rage) */
  private setIdle(): void {
    this.pose(this.phase >= 3 ? 'rage' : 'idle');
  }

  /** 순간이동: 사라졌다가 to에서 나타난다. 나타난 뒤 then */
  private blink(to: Vec2, then?: () => void): void {
    const B = this.A.blink;
    const e = this.enemy;
    const A = this.A.art;
    this.pose('vanish');
    this.fx(A.blink, e.sprite.x, e.sprite.y, A.blinkPx).setBlendMode('ADD');
    bus.emit('sfx', { id: 'blink' });
    this.scene.time.delayedCall(B.vanishSec * 1000, () => {
      if (e.dead) return;
      (e.sprite.body as Phaser.Physics.Arcade.Body).reset(to.x, to.y);
      this.fx(A.blinkRing, to.x, to.y, A.blinkPx).setBlendMode('ADD');
      this.pose('appear');
      this.scene.time.delayedCall(B.appearSec * 1000, () => {
        if (e.dead) return;
        this.setIdle();
        then?.();
      });
    });
  }

  private blinkNear(): Vec2 {
    const B = this.A.blink;
    return blinkTarget(this.host!.rng, this.arena, this.host!.playerPos(), B.minDistPx, B.maxDistPx, B.edgePx);
  }

  private at(): Vec2 {
    return { x: this.enemy.sprite.x, y: this.enemy.sprite.y };
  }

  // ---------- 페이즈 ----------

  private enterPhase(ph: number): void {
    this.run?.destroy();
    this.run = null;
    if (ph === 2) this.timeStop();
    else if (ph === 3) this.spaceFold();
    else if (ph === 4) this.startClash();
  }

  /** 페이즈 이름 띠 + 잠깐 무적·쉼 */
  private phaseBand(ph: number, sec: number, line: string): void {
    const host = this.host!;
    host.bossPhaseFx(host.t(`boss.unlock.${this.def.id}.${ph - 1}`), this.A.auraColors[ph - 1] ?? this.A.color, this.at());
    this.transitionLeft = sec;
    this.enemy.invuln = sec + 0.1;
    this.hooks.say([line], 'ominous');
  }

  /**
   * 1→2 시간 접기: 시간이 멈춘 듯 화면이 회색이 되고, 미모사 둘레에 큰 시계가 떠 한 바퀴 돈다. 날던 탄은 그 자리에 멈춘다.
   * 끝나면 채도가 조금 빠진 화면과 방 둘레를 천천히 도는 시계 눈금이 2페이즈 내내 남는다
   */
  private timeStop(): void {
    const F = this.A.phaseFx;
    const host = this.host!;
    const sec = F.timeStopSec;
    this.phaseBand(2, sec + 0.4, 'acro.line.phase2');
    this.pose('command');
    const cam = this.scene.cameras.main;
    const cm = cam.postFX?.addColorMatrix() ?? null;
    cm?.grayscale(1);
    this.desat = cm;
    // 날던 탄이 모두 멈춘다 (방 전체를 덮는 틈)
    const a = this.arena;
    host.addSeam({ x: a.x, y: a.y + a.h / 2 }, { x: a.x + a.w, y: a.y + a.h / 2 }, a.h, sec);
    bus.emit('sfx', { id: 'warp' });
    shake(this.scene, 'medium');
    // 큰 시계: 바늘이 한 바퀴
    const c = this.at();
    const g = this.scene.add.graphics().setDepth(7).setBlendMode('ADD');
    const R = 46;
    this.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: sec * 1000,
      onUpdate: (tw) => {
        const k = tw.getValue() ?? 0;
        const fade = Math.min(1, k * 6, (1 - k) * 4);
        g.clear().lineStyle(2, 0xffffff, 0.7 * fade).strokeCircle(c.x, c.y, R);
        g.lineStyle(1, hexColor(this.A.claves.color), 0.6 * fade).strokeCircle(c.x, c.y, R + 5);
        for (let i = 0; i < 12; i++) {
          const an = (i / 12) * Math.PI * 2;
          const l = i % 3 === 0 ? 8 : 4;
          g.lineBetween(c.x + Math.cos(an) * (R - l), c.y + Math.sin(an) * (R - l), c.x + Math.cos(an) * R, c.y + Math.sin(an) * R);
        }
        const hand = -Math.PI / 2 + k * Math.PI * 2;
        g.lineStyle(3, 0xffffff, fade).lineBetween(c.x, c.y, c.x + Math.cos(hand) * (R - 6), c.y + Math.sin(hand) * (R - 6));
        g.lineStyle(2, hexColor(this.A.claves.color), fade).lineBetween(c.x, c.y, c.x + Math.cos(hand * 12) * (R - 16), c.y + Math.sin(hand * 12) * (R - 16));
      },
      onComplete: () => {
        g.destroy();
        // 회색 → 채도만 조금 빠진 화면
        if (cm) {
          cm.reset();
          cm.saturate(-F.desaturate);
        }
        bus.emit('sfx', { id: 'warpArrive' });
      },
    });
    this.clockRing = this.scene.add.graphics().setDepth(2.05);
  }

  /**
   * 2→3 공간 접기: 바닥이 여러 갈래로 갈라지며 붉은 금이 번지고, 마지막 금을 따라 화면이 붉게 베인다.
   * 시간 접기의 회색·시계는 걷히고, 갈라진 바닥이 3페이즈 내내 일렁인다
   */
  private spaceFold(): void {
    const F = this.A.phaseFx;
    const host = this.host!;
    this.phaseBand(3, 2.0, 'acro.line.spaceFold');
    this.pose('command');
    this.clearTimeLook();
    const a = this.arena;
    const c = { x: a.x + a.w / 2, y: a.y + a.h / 2 };
    this.crackLines = Array.from({ length: F.crackLines }, (_, i) => {
      const an = (i / F.crackLines) * Math.PI * 2 + host.rng.range(-0.25, 0.25);
      const reach = Math.hypot(a.w, a.h);
      const from = { x: c.x + host.rng.range(-20, 20), y: c.y + host.rng.range(-14, 14) };
      return { a: from, b: { x: from.x + Math.cos(an) * reach, y: from.y + Math.sin(an) * reach } };
    });
    this.cracks = this.scene.add.graphics().setDepth(1.6);
    const col = hexColor(F.crackColor);
    const g = this.cracks;
    // 금이 가운데에서 바깥으로 번진다
    this.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 1100,
      ease: 'Cubic.easeOut',
      onUpdate: (tw) => {
        const k = tw.getValue() ?? 0;
        g.clear();
        for (const l of this.crackLines) {
          const end = { x: l.a.x + (l.b.x - l.a.x) * k, y: l.a.y + (l.b.y - l.a.y) * k };
          g.lineStyle(4, col, 0.25).lineBetween(l.a.x, l.a.y, end.x, end.y);
          g.lineStyle(1, 0xffffff, 0.8).lineBetween(l.a.x, l.a.y, end.x, end.y);
        }
      },
      onComplete: () => {
        const l = this.crackLines[0]!;
        startSpaceCut(this.scene, this.A.petra.spaceCut, l.a, l.b);
        bus.emit('sfx', { id: 'spaceRupture' });
        shake(this.scene, 'heavy');
      },
    });
    bus.emit('sfx', { id: 'bossSlam' });
    shake(this.scene, 'medium');
  }

  /** 시간 접기 화면(회색·시계 눈금)을 걷는다 */
  private clearTimeLook(): void {
    if (this.desat) this.scene.cameras.main.postFX?.remove(this.desat as unknown as Phaser.FX.Controller);
    this.desat = null;
    this.clockRing?.destroy();
    this.clockRing = null;
  }

  /** 매 프레임: 기운 색·맥박, 시계 눈금 회전, 갈라진 바닥 일렁임 */
  private updateLooks(dt: number): void {
    const e = this.enemy;
    const col = hexColor(this.A.auraColors[this.phase - 1] ?? this.A.color);
    if (!this.aura) this.aura = this.scene.add.circle(e.sprite.x, e.sprite.y, 14, col, 0.2).setBlendMode('ADD').setDepth(e.sprite.depth - 0.01);
    const beat = 0.16 + 0.07 * Math.sin(this.clock * (2 + this.phase)) + (this.exposeLeft > 0 ? -0.1 : 0);
    this.aura.setPosition(e.sprite.x, e.sprite.y - 4).setFillStyle(col, beat).setScale(1 + 0.06 * this.phase + 0.05 * Math.sin(this.clock * 3)).setVisible(e.sprite.visible);
    if (this.clockRing) {
      const a = this.arena;
      const g = this.clockRing.clear();
      const cx = a.x + a.w / 2;
      const cy = a.y + a.h / 2;
      const rx = a.w / 2 - 6;
      const ry = a.h / 2 - 6;
      const spin = this.clock * 0.25;
      for (let i = 0; i < 60; i++) {
        const an = (i / 60) * Math.PI * 2 + spin;
        const big = i % 5 === 0;
        const l = big ? 7 : 3;
        const x = cx + Math.cos(an) * rx;
        const y = cy + Math.sin(an) * ry;
        g.lineStyle(big ? 2 : 1, hexColor(this.A.claves.color), big ? 0.45 : 0.25).lineBetween(x, y, x - Math.cos(an) * l, y - Math.sin(an) * l);
      }
    }
    if (this.cracks && this.phase === 3) this.cracks.setAlpha(0.65 + 0.25 * Math.sin(this.clock * 2.4));
    void dt;
  }

  /**
   * 2→3 전환 (시네마틱): ① 레터박스가 내려오고 카메라가 둘에게 확 다가가 보스방에서 느리게 합을 겨룬다
   * ② 맵 곳곳을 넘나들며 합 — 플레이어도 무기를 휘두르거나 쏘고 스킬을 쓴다. 갈수록 빨라지고 카메라가 멀어지며
   *    왼쪽 스테이지 표시(7-5)의 숫자가 기하급수로 불어나고 화면이 하얘진다 ③ 표시가 ∞가 되고 화면이 새하얗게 →
   * ④ 하얀 막이 걷히면 무너진 붉은 공간, 미모사 체력이 가득 차며 최종전이 시작된다
   */
  private startClash(): void {
    const C = this.A.clash;
    const host = this.host!;
    const h = this.hooks;
    const e = this.enemy;
    const stage = this.stagePrefix();
    const flashK = h.reduceFx() ? 0.3 : 1;
    const introEnd = C.introSec + C.introClashes * C.introGapSec;
    const times = clashTimes(C.hops, C.startGapSec, C.endGapSec).map((t) => introEnd + t);
    const last = times[times.length - 1]!;
    const whiteAt = last + C.endGapSec;
    const revealAt = whiteAt + C.whiteHoldSec;
    const end = revealAt + C.revealSec;
    e.invuln = end + 0.5;
    h.cinematic(true);
    h.freezeRooms(true);
    h.say(['acro.line.clash'], 'ominous');
    const rooms = h.rooms();
    const flash = this.scene.add.rectangle(0, 0, this.scene.scale.width * 4, this.scene.scale.height * 4, 0xffffff, 0).setScrollFactor(0).setDepth(40).setOrigin(0.5);
    const place = (c: Vec2, side: number, gap: number) => {
      h.movePlayer({ x: c.x - side * gap, y: c.y });
      (e.sprite.body as Phaser.Physics.Arcade.Body).reset(c.x + side * gap, c.y);
      e.sprite.setFlipX(side > 0);
    };
    /** 한 합: 미모사 합 자세, 플레이어 공격(+스킬), 불꽃, 번쩍임, 멈칫 */
    const strike = (c: Vec2, side: number, k: number, i: number, skill: boolean, hit: number) => {
      this.pose('clash');
      e.sprite.setFlipX(side > 0);
      h.playerStrike(side > 0 ? 0 : Math.PI);
      if (skill) h.playerSkillFx(i);
      this.fx(this.A.art.blink, c.x, c.y, this.A.art.blinkPx * (1 + k)).setBlendMode('ADD');
      this.fx(this.A.art.slash, c.x, c.y, this.A.art.slashPx * (0.6 + 0.6 * k)).setRotation(host.rng.range(0, Math.PI)).setBlendMode('ADD');
      flash.setFillStyle(i % 2 ? 0xffffff : this.color, C.flashAlpha * flashK * (0.4 + 0.6 * k));
      this.scene.tweens.add({ targets: flash, fillAlpha: 0, duration: Math.max(60, (C.startGapSec - (C.startGapSec - C.endGapSec) * k) * 700) });
      bus.emit('sfx', { id: i % 2 ? 'hitHeavy' : 'swingHeavy' });
      shake(this.scene, k > 0.6 ? 'medium' : 'light');
      h.hitStop(hit);
    };
    const s = new Seq(end).onDestroy(() => {
      flash.destroy();
      h.cinema({ bars: false, white: 0, big: null, ms: 200 });
    });

    // ① 다가가기: 레터박스, 보스방 가운데에서 마주 서고 확대
    const c0 = { x: this.arena.x + this.arena.w / 2, y: this.arena.y + this.arena.h * 0.55 };
    s.at(0, () => {
      h.cinema({ bars: true, ms: C.introSec * 1000 });
      place(c0, 1, C.introGapPx * 2);
      h.focus(c0);
      h.zoom(C.introZoom, C.introSec * 1000);
      this.pose('command');
    });
    for (let j = 0; j < C.introClashes; j++) {
      s.at(C.introSec + j * C.introGapSec, () => {
        const side = j % 2 ? -1 : 1;
        place(c0, side, C.introGapPx);
        strike(c0, side, 0.2 + 0.15 * j, j, j === C.introClashes - 1, C.introHitstopSec);
      });
    }

    // ② 맵 곳곳에서: 빨라지고, 멀어지고, 숫자가 불어나고, 하얘진다
    let lastRoom = -1;
    times.forEach((t, i) => {
      s.at(t, () => {
        const pool = rooms.filter((r) => r.id !== lastRoom);
        const room = host.rng.pick(pool.length > 0 ? pool : rooms).id;
        lastRoom = room;
        const ar = h.roomArena(room);
        const c = { x: ar.x + ar.w * host.rng.range(0.3, 0.7), y: ar.y + ar.h * host.rng.range(0.35, 0.7) };
        const side = host.rng.chance(0.5) ? 1 : -1;
        const k = (i + 1) / times.length;
        place(c, side, C.hopGapPx);
        h.focus(c);
        h.zoom(C.introZoom + (C.zoomTo - C.introZoom) * k, 60);
        strike(c, side, k, i + C.introClashes, i % C.skillEvery === 0, C.hitstopSec);
        // 스테이지 표시: 숫자 자리가 기하급수로 늘다가 ∞
        const len = Math.floor(Math.pow(C.labelGrowth, i + 1));
        const digits = Array.from({ length: len }, () => String(host.rng.int(0, 9))).join('');
        h.stageLabel(len >= C.labelDigits ? host.t('boss.stageLabel.infinite').replace('{s}', stage) : `${stage}${host.rng.int(1, 9)}${digits}`);
        if (k >= C.whiteFrom) h.cinema({ white: ((k - C.whiteFrom) / (1 - C.whiteFrom)) * C.whiteMax, ms: 60 });
      });
    });

    // ③ 새하얗게, ∞ — 그 뒤에서 무대를 바꾼다
    s.at(whiteAt, () => {
      h.cinema({ white: 1, ms: 120 });
      h.cinema({ big: host.t('boss.stageLabel.mark'), ms: 500 });
      h.stageLabel(host.t('boss.stageLabel.infinite').replace('{s}', stage));
      bus.emit('sfx', { id: 'explosionLarge' });
      shake(this.scene, 'heavy');
    });
    s.at(whiteAt + 0.15, () => {
      // 공간 접기의 갈라진 바닥은 무너진 붉은 공간에 덮인다
      this.cracks?.destroy();
      this.cracks = null;
      h.redSpace(true);
      h.movePlayer({ x: this.arena.x + this.arena.w / 2, y: this.arena.y + this.arena.h * 0.78 });
      (e.sprite.body as Phaser.Physics.Arcade.Body).reset(this.home.x, this.home.y);
      e.sprite.setFlipX(false);
      h.focus({ x: this.home.x, y: this.home.y + 20 });
      h.zoom(C.revealZoom, 1);
      this.setIdle();
    });

    // ④ 걷히며 최종전: 체력이 가득 차고, 카메라가 물러나며 레터박스가 걷힌다
    s.at(revealAt, () => {
      h.cinema({ white: 0, big: null, ms: C.revealSec * 1000 });
      this.fx(this.A.art.implode, this.home.x, this.home.y, this.A.art.burstPx * 1.6).setBlendMode('ADD');
      this.fx(this.A.art.burst, this.home.x, this.home.y + 10, this.A.art.burstPx * 1.8).setBlendMode('ADD');
      bus.emit('sfx', { id: 'bossPhase' });
      // 체력 가득 (페이즈 눈금은 이제 없다)
      this.def = { ...this.def, unlocks: [] };
      this.scene.tweens.addCounter({
        from: e.hp,
        to: e.maxHp,
        duration: C.refillSec * 1000,
        ease: 'Cubic.easeOut',
        onUpdate: (tw) => {
          if (!e.dead) e.hp = tw.getValue() ?? e.hp;
        },
      });
      host.bossPhaseFx(host.t(`boss.unlock.${this.def.id}.3`), this.A.color, this.at());
    });
    s.at(revealAt + C.revealSec * 0.5, () => {
      h.zoom(1, C.revealSec * 500);
      h.focus(null);
    });
    s.at(end, () => {
      h.cinema({ bars: false });
      h.cinematic(false);
      h.freezeRooms(false);
      h.say(['acro.line.phase3'], 'ominous');
      this.idle = this.A.firstDelaySec;
      // 붉은 허공이 가장자리부터 차오른다
      const V = this.A.voidShrink;
      this.voidField = new VoidField(this.scene, this.arena, { ...V, tickDamage: this.dmg(V.tickDamage), color: hexColor(V.color) });
      host.addHazard(this.voidField);
    });
    this.clash = s;
  }

  /** 스테이지 표시 앞부분 ("7-") */
  private stagePrefix(): string {
    return this.hooks.stagePrefix();
  }

  // ---------- 패턴 ----------

  /** 미모사 머리 위에 기술 이름이 떠올랐다 사라진다 */
  private callout(text: string, color = this.A.color, at = this.at()): void {
    const t = this.scene.add
      .text(at.x, at.y - 30, text, { fontFamily: 'sans-serif', fontSize: '11px', fontStyle: 'bold', color, stroke: '#000000', strokeThickness: 3 })
      .setOrigin(0.5)
      .setDepth(8)
      .setScale(0.6);
    this.scene.tweens.chain({
      targets: t,
      tweens: [
        { scale: 1.1, duration: 120, ease: 'Back.easeOut' },
        { scale: 1, duration: 80 },
        { y: at.y - 44, alpha: 0, delay: 650, duration: 400 },
      ],
      onComplete: () => t.destroy(),
    });
  }

  /** 공간격 한 줄: 최대 체력 비례 피해, 첫 줄은 화면을 붉게 가른다, 3페이즈부터 자국이 벽으로 남는다 */
  private petraLine(l: CutLine, warn: number, first: boolean, linger = true): CutHazard {
    const P = this.A.petra;
    const host = this.host!;
    const ratio = P.ratioByPhase[String(this.phase)] ?? 0.22;
    const L = P.linger;
    const opts: CutOpts = {
      hit: () => host.hurtPlayerRatio(ratio),
      onCut: first ? (a, b) => startSpaceCut(this.scene, P.spaceCut, a, b) : undefined,
      linger: linger && this.phase >= L.fromPhase ? { sec: L.sec, widthPx: L.widthPx, tickDamage: this.dmg(L.tickDamage), tickSec: L.tickSec } : undefined,
    };
    return new CutHazard(this.scene, l, warn, P.widthPx, P.lengthPx, 0, hexColor(P.glow), { ref: this.ref(this.A.art.slash), px: this.A.art.slashPx }, opts);
  }

  /** 시간격 한 줄: 맞으면 시간이 잘린다(되감기·재사용 대기·멈춤), 벤 자리는 시간의 틈이 되어 탄을 멈춘다 */
  private clavesLine(l: CutLine, warn: number): CutHazard {
    const C = this.A.claves;
    const host = this.host!;
    const col = hexColor(C.color);
    return new CutHazard(this.scene, l, warn, C.widthPx, C.lengthPx, this.dmg(C.damage), col, { ref: this.ref(this.A.art.slash), px: this.A.art.slashPx }, {
      look: 'time',
      onHit: () => this.timeCutHit(),
      onCut: (a, b) => {
        host.addSeam(a, b, C.seamWidthPx / 2, C.seamSec);
        host.addHazard(new SeamFx(this.scene, a, b, C.seamWidthPx / 2, C.seamSec, col));
      },
    });
  }

  /** 시간이 잘림: rewindSec초 전 자리로 끌려가고(잔상 궤적), 장착 스킬 재사용 대기가 되돌아가고, 잠깐 멈춘다 */
  private timeCutHit(): void {
    const C = this.A.claves;
    const host = this.host!;
    const now = host.playerPos();
    const back = rewindPos(this.history, this.clock, C.rewindSec);
    if (back) {
      const g = this.scene.add.graphics().setDepth(6).setBlendMode('ADD');
      const col = hexColor(C.color);
      // 되감기 궤적: 기록된 자리를 거꾸로 이은 점선
      const path = this.history.filter((h) => h.t >= this.clock - C.rewindSec);
      for (let i = 0; i < path.length; i += 3) g.fillStyle(col, 0.25 + (0.6 * i) / Math.max(1, path.length)).fillCircle(path[i]!.x, path[i]!.y, 2);
      g.lineStyle(1, 0xffffff, 0.6).lineBetween(now.x, now.y, back.x, back.y);
      this.scene.tweens.add({ targets: g, alpha: 0, duration: 700, onComplete: () => g.destroy() });
      this.hooks.movePlayer(back);
      this.history = this.history.filter((h) => h.t < this.clock - C.rewindSec);
    }
    host.timeCut(C.cooldownSec);
    host.rootPlayer(C.stopSec);
    // 잠깐 화면이 회색으로 멈칫 (이미 회색 시간 접기면 더 짙게)
    const cam = this.scene.cameras.main;
    const cm = cam.postFX?.addColorMatrix() ?? null;
    cm?.grayscale(0.85);
    this.scene.time.delayedCall(260, () => cm && cam.postFX?.remove(cm as unknown as Phaser.FX.Controller));
    bus.emit('sfx', { id: 'warp' });
    this.hooks.hitStop(0.08);
  }

  /** 공간격[Petra]: 가까이 나타나 플레이어를 지나는 선들을 벤다. 맞으면 최대 체력 비례 */
  private petra(p: AcroPatternDef): Run {
    const P = this.A.petra;
    const host = this.host!;
    this.blink(this.blinkNear(), () => {
      if (this.enemy.dead) return;
      this.pose('slash');
      this.callout(host.t('acro.skill.petra'), P.glow);
      const n = P.linesByPhase[String(this.phase)] ?? 2;
      cutLines(host.rng, host.playerPos(), n, 40).forEach((l, i) => host.addHazard(this.petraLine(l, P.warnSec + i * P.stepSec, i === 0)));
    });
    return new Seq(p.durationSec);
  }

  /** 시간격[Claves]: 시계 눈금이 새겨진 금빛 선으로 시간을 벤다 */
  private claves(p: AcroPatternDef): Run {
    const C = this.A.claves;
    const host = this.host!;
    this.blink(this.blinkNear(), () => {
      if (this.enemy.dead) return;
      this.pose('slash');
      this.callout(host.t('acro.skill.claves'), C.color);
      const n = C.linesByPhase[String(this.phase)] ?? 1;
      cutLines(host.rng, host.playerPos(), n, 50).forEach((l, i) => host.addHazard(this.clavesLine(l, C.warnSec + i * 0.15)));
    });
    return new Seq(p.durationSec);
  }

  /** 개벽·역천·창세: 세로로 내려치고, 거꾸로 휘두르고, 십자로 벤다 */
  private triple(p: AcroPatternDef): Run {
    const T = this.A.triple;
    const host = this.host!;
    const s = new Seq(p.durationSec);
    const col = this.color;
    const slash = { ref: this.ref(this.A.art.slash), px: this.A.art.slashPx };
    this.blink(this.blinkNear());
    const step = (i: number, fn: () => void) =>
      s.at(this.A.blink.vanishSec + this.A.blink.appearSec + i * T.gapSec, () => {
        if (this.enemy.dead) return;
        this.pose('slash');
        this.callout(host.t(`acro.skill.triple.${i + 1}`));
        fn();
      });
    step(0, () => {
      const pl = host.playerPos();
      host.addHazard(new CutHazard(this.scene, { x: pl.x, y: pl.y, angle: Math.PI / 2 }, T.warnSec, T.lineWidthPx, T.lineLengthPx, this.dmg(T.damage), col, slash));
    });
    step(1, () => {
      const o = this.at();
      const pl = host.playerPos();
      host.addHazard(new SectorBlast(this.scene, o, Math.atan2(pl.y - o.y, pl.x - o.x), T.sweepRadius, T.sweepDeg, T.warnSec, this.dmg(T.damage), col, this.ref(this.A.art.slash)));
    });
    step(2, () => {
      const pl = host.playerPos();
      for (const an of [Math.PI / 4, -Math.PI / 4]) host.addHazard(new CutHazard(this.scene, { x: pl.x, y: pl.y, angle: an }, T.warnSec, T.lineWidthPx, T.lineLengthPx, this.dmg(T.damage), col, slash));
      shake(this.scene, 'medium');
    });
    return s;
  }

  /** 잔상 재생: 자리를 옮기며 베고 잔상을 남긴다. 잠시 뒤 잔상들이 시간을 되감듯 같은 선을 한꺼번에 다시 벤다 */
  private echo(p: AcroPatternDef): Run {
    const E = this.A.echo;
    const host = this.host!;
    const s = new Seq(p.durationSec);
    const ghosts: Phaser.GameObjects.Image[] = [];
    const lines: CutLine[] = [];
    const col = hexColor(this.A.claves.color);
    const slash = { ref: this.ref(this.A.art.slash), px: this.A.art.slashPx };
    this.callout(host.t('acro.skill.echo'), this.A.claves.color);
    for (let i = 0; i < E.blinks; i++) {
      s.at(i * E.gapSec, () => {
        if (this.enemy.dead) return;
        const sp = this.enemy.sprite;
        // 떠나는 자리에 잔상
        ghosts.push(this.scene.add.image(sp.x, sp.y, sp.texture.key, sp.frame.name).setOrigin(sp.originX, sp.originY).setFlipX(sp.flipX).setAlpha(E.ghostAlpha).setTint(col).setDepth(sp.depth - 0.02));
        const to = this.blinkNear();
        (sp.body as Phaser.Physics.Arcade.Body).reset(to.x, to.y);
        this.fx(this.A.art.blinkRing, to.x, to.y, this.A.art.blinkPx).setBlendMode('ADD');
        this.pose('slash');
        bus.emit('sfx', { id: 'blink' });
        const pl = host.playerPos();
        const l = { x: pl.x, y: pl.y, angle: Math.atan2(pl.y - to.y, pl.x - to.x) + Math.PI / 2 };
        lines.push(l);
        host.addHazard(new CutHazard(this.scene, l, E.warnSec, E.widthPx, E.lengthPx, this.dmg(E.damage), this.color, slash));
      });
    }
    // 되감기: 잔상들이 금빛으로 번쩍이며 같은 선을 다시 벤다
    s.at(E.blinks * E.gapSec + E.replaySec, () => {
      if (this.enemy.dead) return;
      this.callout(host.t('acro.skill.echoReplay'), this.A.claves.color);
      bus.emit('sfx', { id: 'warp' });
      for (const g of ghosts) g.setAlpha(0.85);
      for (const l of lines) host.addHazard(new CutHazard(this.scene, l, E.replayWarnSec, E.widthPx, E.lengthPx, this.dmg(E.damage), col, slash, { look: 'time' }));
    });
    s.at(E.blinks * E.gapSec + E.replaySec + E.replayWarnSec + 0.2, () => {
      for (const g of ghosts) this.scene.tweens.add({ targets: g, alpha: 0, duration: 300, onComplete: () => g.destroy() });
      ghosts.length = 0;
    });
    s.onDestroy(() => ghosts.forEach((g) => g.destroy()));
    return s;
  }

  /** 인과 역전: 머리 위 표식이 받은 피해를 세다가, 그만큼(일부)을 방 전체 충격파로 되돌린다 */
  private causality(p: AcroPatternDef): Run {
    const C = this.A.causality;
    const host = this.host!;
    const e = this.enemy;
    const s = new Seq(p.durationSec);
    this.blink({ x: this.arena.x + this.arena.w / 2, y: this.arena.y + this.arena.h * 0.4 });
    let start = e.hp;
    let recorded = 0;
    const label = this.scene.add.text(0, 0, '', { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: this.A.claves.color, stroke: '#000000', strokeThickness: 3 }).setOrigin(0.5).setDepth(8);
    const mark = this.scene.add.circle(0, 0, 9, hexColor(this.A.claves.color), 0).setStrokeStyle(2, hexColor(this.A.claves.color), 0.9).setDepth(8);
    let recording = false;
    const follow = new Seq(p.durationSec, () => {
      label.setPosition(e.sprite.x, e.sprite.y - 40);
      mark.setPosition(e.sprite.x, e.sprite.y - 28).setRotation(this.clock * 3);
      if (recording) {
        recorded = Math.max(0, start - e.hp);
        label.setText(`${host.t('acro.causality.record')} ${Math.round(recorded)}`);
      }
    });
    s.at(this.A.blink.vanishSec + this.A.blink.appearSec, () => {
      this.pose('command');
      this.callout(host.t('acro.skill.causality'), this.A.claves.color);
      start = e.hp;
      recording = true;
    });
    s.at(this.A.blink.vanishSec + this.A.blink.appearSec + C.recordSec, () => {
      if (e.dead) return;
      recording = false;
      const dmg = causalityDamage(recorded, C.ratio, C.min, C.max);
      label.setText(`${host.t('acro.causality.return')} ${dmg}`).setColor('#ff6a6a');
      const a = this.arena;
      host.addHazard(
        new Ring(this.scene, {
          center: this.at(),
          fromR: 6,
          toR: Math.hypot(a.w, a.h),
          moveSec: C.ringSec,
          telegraphSec: C.warnSec,
          holdSec: 0,
          thickness: C.thickness,
          damage: dmg,
          tickSec: 0,
          color: hexColor(this.A.claves.color),
        }),
      );
      this.scene.time.delayedCall(C.warnSec * 1000, () => {
        bus.emit('sfx', { id: 'explosionLarge' });
        shake(this.scene, 'heavy');
      });
    });
    return {
      update: (dt) => {
        follow.update(dt);
        return s.update(dt);
      },
      destroy: () => {
        label.destroy();
        mark.destroy();
        s.destroy();
      },
    };
  }

  /** 특이점 실험 : 역설 — 방 가운데로 끌어당기며 결과 룰렛을 돌리고, 나온 결과대로 터진다 */
  private paradox(p: AcroPatternDef): Run {
    const X = this.A.paradox;
    const host = this.host!;
    const c = { x: this.arena.x + this.arena.w / 2, y: this.arena.y + this.arena.h / 2 };
    const s = new Seq(p.durationSec);
    const names: ParadoxOutcome[] = ['collapse', 'multiply', 'mutate', 'overload', 'fail'];
    const result = paradoxOutcome(host.rng, X.weights);
    const appear = this.A.blink.vanishSec + this.A.blink.appearSec;
    this.blink({ x: c.x, y: c.y - 24 });
    let core: Phaser.GameObjects.Sprite | null = null;
    const roll = this.scene.add.text(c.x, c.y - 52, '', { fontFamily: 'sans-serif', fontSize: '12px', fontStyle: 'bold', color: '#ffffff', stroke: '#000000', strokeThickness: 3 }).setOrigin(0.5).setDepth(8);
    let pulling = false;
    let rolling = false;
    let spin = 0;
    const tick = new Seq(p.durationSec, (_t, dt) => {
      if (pulling) {
        const pl = host.playerPos();
        const d = Math.hypot(c.x - pl.x, c.y - pl.y) || 1;
        host.pushPlayer({ x: ((c.x - pl.x) / d) * X.pullSpeed, y: ((c.y - pl.y) / d) * X.pullSpeed });
      }
      if (rolling) {
        spin += dt;
        if (spin > 0.08) {
          spin = 0;
          roll.setText(host.t(`acro.paradox.${host.rng.pick(names)}`));
        }
      }
    });
    s.at(appear, () => {
      this.pose('command');
      this.callout(host.t('acro.skill.paradox'));
      core = this.fx(this.A.art.implode, c.x, c.y, this.A.art.burstPx * 1.3);
      core.setBlendMode('ADD');
      pulling = true;
      rolling = true;
      bus.emit('sfx', { id: 'warp' });
    });
    s.at(appear + X.pullSec, () => {
      pulling = false;
    });
    s.at(appear + X.rollSec + 0.4, () => {
      rolling = false;
      roll.setText(host.t(`acro.paradox.${result}`)).setColor(result === 'fail' ? '#9aff9a' : '#ff6a6a').setScale(1.4);
      this.scene.tweens.add({ targets: roll, scale: 1, duration: 200 });
      bus.emit('sfx', { id: result === 'fail' ? 'uiClick' : 'bossPhase' });
    });
    s.at(appear + X.pullSec + 0.1, () => {
      if (this.enemy.dead) return;
      this.paradoxResult(result, c);
    });
    return {
      update: (dt) => {
        tick.update(dt);
        return s.update(dt);
      },
      destroy: () => {
        roll.destroy();
        s.destroy();
      },
    };
  }

  private paradoxResult(r: ParadoxOutcome, c: Vec2): void {
    const X = this.A.paradox;
    const host = this.host!;
    const col = this.color;
    if (r === 'collapse') {
      host.addHazard(new SectorBlast(this.scene, c, 0, X.collapse.radius, 360, 0.55, this.dmg(X.collapse.damage), col, this.ref(this.A.art.burst)));
      this.scene.time.delayedCall(550, () => shake(this.scene, 'heavy'));
    } else if (r === 'multiply') {
      const M = X.multiply;
      const pl = host.playerPos();
      for (let i = 0; i < M.count; i++) {
        const an = (i / M.count) * Math.PI * 2 + host.rng.range(0, 1);
        const at = i === 0 ? pl : { x: c.x + Math.cos(an) * M.spreadPx, y: c.y + Math.sin(an) * M.spreadPx };
        this.scene.time.delayedCall(i * M.stepSec * 1000, () => {
          if (this.enemy.dead) return;
          this.fx(this.A.art.implode, at.x, at.y, this.A.art.burstPx * 0.6).setBlendMode('ADD');
          host.addHazard(new SectorBlast(this.scene, at, 0, M.radius, 360, 0.6, this.dmg(M.damage), col, this.ref(this.A.art.burst)));
        });
      }
    } else if (r === 'mutate') {
      const M = X.mutate;
      for (let w = 0; w < M.waves; w++) {
        this.scene.time.delayedCall(w * M.gapSec * 1000, () => {
          if (this.enemy.dead) return;
          bus.emit('sfx', { id: 'shotNeedle' });
          for (let i = 0; i < M.count; i++) host.fireEnemyBullet(c, (i / M.count) * Math.PI * 2 + w * 0.2, M.speed, M.range, this.dmg(M.damage), true, this.ref(this.A.art.shard));
        });
      }
    } else if (r === 'overload') {
      const O = X.overload;
      const pl = host.playerPos();
      host.addHazard(
        new Beams(this.scene, {
          center: () => c,
          count: O.beams,
          length: O.length,
          width: O.width,
          spin: O.spin,
          startAngle: Math.atan2(pl.y - c.y, pl.x - c.x) + Math.PI / O.beams,
          telegraphSec: 0.7,
          liveSec: O.liveSec,
          damage: this.dmg(O.damage),
          tickSec: 0.4,
          color: col,
        }),
      );
    } else {
      // 대실패: 미모사가 휘청이며 잠깐 크게 맞는다
      this.exposeLeft = X.fail.exposeSec;
      this.enemy.sprite.setTint(0x8a8a9a);
      this.pose('vanish');
      this.hooks.say(['acro.line.paradoxFail'], 'calm');
    }
  }

  /** 시공 동시 절단 (4페이즈): 공간격과 시간격을 한꺼번에 — 피할 곳을 둘 다 읽어야 한다 */
  private spacetime(p: AcroPatternDef): Run {
    const S = this.A.spacetime;
    const host = this.host!;
    this.blink(this.blinkNear(), () => {
      if (this.enemy.dead) return;
      this.pose('slash');
      this.callout(host.t('acro.skill.spacetime'));
      const lines = cutLines(host.rng, host.playerPos(), S.petraLines + 1, 46);
      lines.forEach((l, i) => host.addHazard(i < S.petraLines ? this.petraLine(l, S.warnSec, i === 0, false) : this.clavesLine(l, S.warnSec)));
    });
    return new Seq(p.durationSec);
  }

  /** 붉은 파편: 틈이 있는 원형 탄막 두 겹 */
  private shards(p: AcroPatternDef): Run {
    const S = this.A.shards;
    const host = this.host!;
    const n = S.countByPhase[String(this.phase)] ?? 14;
    this.pose('command');
    const s = new Seq(p.durationSec);
    for (let w = 0; w < S.waves; w++) {
      s.at(0.35 + w * S.waveGapSec, () => {
        const o = this.at();
        const pl = host.playerPos();
        const toP = Math.atan2(pl.y - o.y, pl.x - o.x);
        // 틈: 첫 겹은 플레이어 반대쪽, 둘째 겹은 플레이어 옆
        const gapAt = toP + (w % 2 ? Math.PI / 2 : Math.PI);
        const gap = (S.gapDeg * Math.PI) / 180;
        bus.emit('sfx', { id: 'shotNeedle' });
        for (let i = 0; i < n; i++) {
          const a = toP + (i * Math.PI * 2) / n + (w % 2 ? Math.PI / n : 0);
          const diff = Math.abs(Math.atan2(Math.sin(a - gapAt), Math.cos(a - gapAt)));
          if (diff < gap / 2) continue;
          host.fireEnemyBullet(o, a, S.speed, S.range, this.dmg(S.damage), true, this.ref(this.A.art.shard));
        }
      });
    }
    return s;
  }

  /** 각인: 플레이어 자리부터 표식이 차례로 터진다. 맞으면 아크로 디버프 아이템 (한 패턴에 한 번) */
  private brand(p: AcroPatternDef): Run {
    const B = this.A.brand;
    const host = this.host!;
    const n = B.countByPhase[String(this.phase)] ?? 2;
    this.pose('command');
    const pl = host.playerPos();
    const A = this.A.art;
    for (let i = 0; i < n; i++) {
      const at = i === 0 ? pl : { x: pl.x + host.rng.range(-B.spreadPx, B.spreadPx), y: pl.y + host.rng.range(-B.spreadPx, B.spreadPx) };
      const c = { x: Math.max(this.arena.x + 8, Math.min(this.arena.x + this.arena.w - 8, at.x)), y: Math.max(this.arena.y + 8, Math.min(this.arena.y + this.arena.h - 8, at.y)) };
      host.addHazard(
        new MarkHazard(this.scene, c, B.radius, B.warnSec + i * B.stepSec, 0, this.dmg(B.damage), this.color, () => this.onBrand(), {
          mark: this.ref(A.mark),
          markPx: A.markPx,
          burst: this.ref(A.burst),
          burstPx: A.burstPx * 0.6,
        }),
      );
    }
    return new Seq(p.durationSec);
  }

  private onBrand(): void {
    if (this.brandGiven) return;
    this.brandGiven = true;
    if (this.hooks.debuff()) this.hooks.say([this.host!.rng.pick(['acro.line.brand1', 'acro.line.brand2', 'acro.line.brand3'])], 'ominous');
  }

  /** 되감기: 퍼진 파편이 멈췄다가 미모사에게 되돌아온다 */
  private rewind(p: AcroPatternDef): Run {
    const R = this.A.rewind;
    const host = this.host!;
    this.pose('command');
    this.hooks.say(['acro.line.rewind'], 'ominous');
    const o = this.at();
    host.addHazard(new RewindShards(this.scene, o, R.count, host.rng.range(0, Math.PI * 2), R.speed, R.range, R.freezeSec, R.returnSpeed, this.dmg(R.damage), this.ref(this.A.art.shard), 10));
    bus.emit('sfx', { id: 'shotNeedle' });
    return new Seq(p.durationSec);
  }

  /** 공간격 · 교차 (4페이즈): 방 가운데로 가서 쐐기만 남기고 공간격으로 벤다 (최대 체력 비례) */
  private crossCut(p: AcroPatternDef): Run {
    const C = this.A.crossCut;
    const host = this.host!;
    const center = { x: this.arena.x + this.arena.w / 2, y: this.arena.y + this.arena.h / 2 };
    this.blink(center, () => {
      if (this.enemy.dead) return;
      this.pose('slash');
      this.callout(host.t('acro.skill.crossCut'), this.A.petra.glow);
      crossLines(host.rng, center, C.lines).forEach((l, i) => host.addHazard(this.petraLine(l, C.warnSec, i === 0, false)));
    });
    return new Seq(p.durationSec);
  }

  /** 균열 연쇄 (3페이즈): 연달아 나타나며 틈 있는 고리를 터뜨린다 */
  private riftChain(p: AcroPatternDef): Run {
    const R = this.A.riftChain;
    const host = this.host!;
    const s = new Seq(p.durationSec);
    for (let i = 0; i < R.blinks; i++) {
      s.at(i * R.gapSec, () => {
        if (this.enemy.dead) return;
        const to = this.blinkNear();
        (this.enemy.sprite.body as Phaser.Physics.Arcade.Body).reset(to.x, to.y);
        this.pose('clash');
        this.fx(this.A.art.blinkRing, to.x, to.y, this.A.art.blinkPx).setBlendMode('ADD');
        bus.emit('sfx', { id: 'blink' });
        const pl = host.playerPos();
        host.addHazard(
          new Ring(this.scene, {
            center: to,
            fromR: 4,
            toR: R.ringR,
            moveSec: R.ringSec,
            telegraphSec: 0.25,
            holdSec: 0,
            thickness: R.ringThickness,
            damage: this.dmg(R.damage),
            tickSec: 0,
            color: this.color,
            gapAngle: Math.atan2(pl.y - to.y, pl.x - to.x) + Math.PI,
            gapDeg: R.gapDeg,
          }),
        );
      });
    }
    return s;
  }

  /**
   * 맵 곳곳 소환: 함께 다른 칸으로 넘어가 그 장(1~3장 중 하나)의 바닥으로 바뀌고, 그 장 잡몹과 보스(약화)를 부른다.
   * 부른 적을 다 잡거나 시간이 다 되면 보스방으로 돌아온다. 중간에 끊기면(페이즈 전환) 바로 돌아온다.
   */
  private summon(_p: AcroPatternDef): Run {
    const S = this.A.summon;
    const host = this.host!;
    const h = this.hooks;
    const target = hopRoom(host.rng, h.rooms(), this.bossRoom, null);
    if (target === null) return this.shards(_p);
    const chapter = host.rng.pick(S.themeChapters);
    const plan = summonPlan(host.rng, h.roster(chapter), themeBosses(h.data, chapter, S.excludeBosses), S.normalsByPhase[String(this.phase)] ?? 5);
    const back = { x: this.arena.x + this.arena.w / 2, y: this.arena.y + this.arena.h * 0.78 };
    let overlay: Phaser.GameObjects.GameObject | null = null;
    let arrived = false;
    let returned = false;
    let attack = S.attackGapSec;
    const tar = h.roomArena(target);
    this.pose('command');
    h.say([host.rng.pick(['acro.line.summon1', 'acro.line.summon2'])], 'ominous');
    this.fx(this.A.art.portal, host.playerPos().x, host.playerPos().y, this.A.art.portalPx).setBlendMode('ADD');
    bus.emit('sfx', { id: 'warp' });
    const goBack = () => {
      if (returned) return;
      returned = true;
      for (const e of this.summons) if (!e.dead) h.removeEnemy(e);
      this.summons = [];
      if (arrived) {
        h.movePlayer(back);
        (this.enemy.sprite.body as Phaser.Physics.Arcade.Body).reset(this.home.x, this.home.y);
        h.lockRoom(target, false);
        bus.emit('sfx', { id: 'warpArrive' });
      }
      h.cinematic(false);
      h.freezeRooms(false);
      if (overlay) {
        const o = overlay;
        this.scene.tweens.add({ targets: o, alpha: 0, duration: 500, onComplete: () => o.destroy() });
      }
      this.setIdle();
    };
    const s = new Seq(S.timeoutSec + S.hopSec, (t, dt) => {
      if (!arrived || returned) return;
      // 넘어간 칸에서: 가끔 파편으로 거든다, 다 잡으면 돌아온다
      attack -= dt;
      if (attack <= 0) {
        attack = S.attackGapSec;
        const o = this.at();
        const pl = host.playerPos();
        const a0 = Math.atan2(pl.y - o.y, pl.x - o.x);
        for (let k = -2; k <= 2; k++) host.fireEnemyBullet(o, a0 + k * 0.22, this.A.shards.speed, this.A.shards.range, this.dmg(this.A.shards.damage), true, this.ref(this.A.art.shard));
        this.pose('command');
      }
      if (this.summons.every((e) => e.dead) && t > S.hopSec + 1) goBack();
    });
    s.at(S.hopSec, () => {
      if (this.enemy.dead) return;
      h.cinematic(true);
      h.freezeRooms(true);
      overlay = h.floorOverlay(h.roomRect(target), chapter, S.overlayAlpha);
      h.movePlayer({ x: tar.x + tar.w / 2, y: tar.y + tar.h * 0.75 });
      (this.enemy.sprite.body as Phaser.Physics.Arcade.Body).reset(tar.x + tar.w / 2, tar.y + tar.h * 0.25);
      h.lockRoom(target, true);
      this.pose('appear');
      bus.emit('sfx', { id: 'warpArrive' });
      shake(this.scene, 'medium');
      arrived = true;
      const c = { x: tar.x + tar.w / 2, y: tar.y + tar.h * 0.45 };
      plan.normals.forEach((id, i) => {
        const a = (i / plan.normals.length) * Math.PI * 2;
        const at = { x: c.x + Math.cos(a) * S.spreadPx, y: c.y + Math.sin(a) * S.spreadPx * 0.6 };
        this.fx(this.A.art.portal, at.x, at.y, this.A.art.portalPx * 0.6).setBlendMode('ADD');
        this.summons.push(host.spawnMinion(id, at));
      });
      if (plan.boss) {
        this.fx(this.A.art.portal, c.x, c.y, this.A.art.portalPx * 1.4).setBlendMode('ADD');
        this.summons.push(h.summonBoss(plan.boss, c, S.bossHpMul, S.bossDamageMul));
      }
      this.scene.time.delayedCall(400, () => h.cinematic(false));
    });
    // 시간이 다 되면 돌아온다
    s.at(S.timeoutSec + S.hopSec - 0.01, goBack);
    return {
      update: (dt) => {
        if (returned) return false;
        return s.update(dt);
      },
      destroy: () => {
        goBack();
        s.destroy();
      },
    };
  }

  /** 격파·정리: 부른 적과 연출을 모두 치운다 */
  destroy(): void {
    this.run?.destroy();
    this.run = null;
    this.clash?.destroy();
    this.clash = null;
    this.clearTimeLook();
    this.cracks?.destroy();
    this.cracks = null;
    this.aura?.destroy();
    this.aura = null;
    this.voidField?.stop();
    this.voidField = null;
    for (const e of this.summons) if (!e.dead) this.hooks.removeEnemy(e);
    this.summons = [];
    this.hooks.cinematic(false);
    this.hooks.freezeRooms(false);
    this.hooks.focus(null);
    this.hooks.zoom(1, 300);
    this.hooks.stageLabel(null);
    this.hooks.cinema({ bars: false, white: 0, big: null, ms: 200 });
    if (this.enemy.dead) {
      this.hooks.say(['acro.line.death1', 'acro.line.death2'], 'ominous');
      shake(this.scene, 'heavy');
      this.fx(this.A.art.implode, this.enemy.sprite.x, this.enemy.sprite.y, this.A.art.burstPx * 1.6, 7).setBlendMode('ADD');
      this.scene.time.delayedCall(900, () => this.hooks.redSpace(false));
    } else this.hooks.redSpace(false);
  }
}
