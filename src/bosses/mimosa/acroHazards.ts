/** 아크로·헥타르 미모사의 위험 지대: 공간 베기 선, 각인(디버프), 되감기 파편, 실험 샘플(디버프) */
import Phaser from 'phaser';
import type { Vec2 } from '../../core/actions';
import { bus } from '../../core/events';
import { shake } from '../../entities/juice';
import type { Hazard, HazardHost } from '../../entities/hazard';
import { loopArt, playFx } from '../../skills/skillFx';
import { segmentDist, voidInset, voidSafeRect, type CutLine } from '../../systems/acroMimosa';
import type { SpriteRef } from '../../types/data';

/** 베기 선의 추가 동작: 맞힘 처리 바꾸기(공간격 비례 피해), 벤 순간(화면 절단·시간의 틈), 남는 자국, 시간격 모양 */
export interface CutOpts {
  /** 있으면 고정 피해 대신 이걸로 맞힌다. 맞았으면 true */
  hit?: () => boolean;
  /** 맞힌 뒤 (시간 절단 등) */
  onHit?: () => void;
  /** 벤 순간 (양 끝점) */
  onCut?: (a: Vec2, b: Vec2) => void;
  /** 벤 자국이 sec초 남아 닿으면 간격마다 tickDamage (방을 나누는 벽) */
  linger?: { sec: number; widthPx: number; tickDamage: number; tickSec: number };
  /** time: 시간격 — 예고선에 시계 눈금이 새겨지고 금빛으로 번쩍인다 */
  look?: 'space' | 'time';
}

/** 공간격·시간격 베기: 가는 예고 선이 짙어지다가 한 번에 갈라진다 */
export class CutHazard implements Hazard {
  private readonly g: Phaser.GameObjects.Graphics;
  private left: number;
  private flash = 0;
  private lingerLeft = 0;
  private tick = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly line: CutLine,
    private readonly warnSec: number,
    private readonly width: number,
    private readonly length: number,
    private readonly damage: number,
    private readonly color: number,
    private readonly slash?: { ref: SpriteRef; px: number },
    private readonly opts: CutOpts = {},
  ) {
    this.left = warnSec;
    this.g = scene.add.graphics().setDepth(2.2);
  }

  /** 시간격 예고: 선을 따라 시계 눈금 (차오를수록 많아진다) */
  private ticks(a: Vec2, b: Vec2, k: number): void {
    const n = 14;
    const dx = (b.x - a.x) / n;
    const dy = (b.y - a.y) / n;
    const nx = -Math.sin(this.line.angle);
    const ny = Math.cos(this.line.angle);
    for (let i = 1; i < n; i++) {
      if (i / n > k + 0.15) break;
      const big = i % 7 === 0 ? 2 : 1;
      const x = a.x + dx * i;
      const y = a.y + dy * i;
      this.g.lineStyle(1, 0xffffff, 0.5 + 0.4 * k).lineBetween(x - nx * 3 * big, y - ny * 3 * big, x + nx * 3 * big, y + ny * 3 * big);
    }
  }

  private ends(): [Vec2, Vec2] {
    const dx = Math.cos(this.line.angle) * (this.length / 2);
    const dy = Math.sin(this.line.angle) * (this.length / 2);
    return [
      { x: this.line.x - dx, y: this.line.y - dy },
      { x: this.line.x + dx, y: this.line.y + dy },
    ];
  }

  update(dt: number, host: HazardHost): boolean {
    const [a, b] = this.ends();
    if (this.flash > 0) {
      this.flash -= dt;
      const k = Math.max(0, this.flash / 0.18);
      this.g.clear().lineStyle(this.width * (0.6 + k), 0xffffff, 0.9 * k).lineBetween(a.x, a.y, b.x, b.y);
      this.g.lineStyle(this.width * 2 * k, this.color, 0.5 * k).lineBetween(a.x, a.y, b.x, b.y);
      if (this.flash > 0 || !this.opts.linger) return this.flash > 0;
      this.lingerLeft = this.opts.linger.sec;
    }
    // 남는 자국: 붉게 일렁이는 벽, 닿으면 간격마다 피해
    if (this.lingerLeft > 0) {
      const L = this.opts.linger!;
      this.lingerLeft -= dt;
      const fade = Math.min(1, this.lingerLeft / 0.5);
      const pulse = 0.55 + 0.25 * Math.sin(this.lingerLeft * 14);
      this.g.clear().lineStyle(L.widthPx * 2, this.color, 0.22 * fade).lineBetween(a.x, a.y, b.x, b.y);
      this.g.lineStyle(L.widthPx * 0.6, this.color, pulse * fade).lineBetween(a.x, a.y, b.x, b.y);
      this.g.lineStyle(1, 0xffffff, 0.6 * fade).lineBetween(a.x, a.y, b.x, b.y);
      this.tick -= dt;
      if (this.tick <= 0 && segmentDist(host.playerPos(), this.line, this.length) <= L.widthPx / 2 + host.playerRadius && host.hurtPlayer(L.tickDamage)) this.tick = L.tickSec;
      return this.lingerLeft > 0;
    }
    this.left -= dt;
    const k = 1 - Math.max(0, this.left) / this.warnSec;
    this.g.clear().lineStyle(1 + k * 2, this.color, 0.25 + 0.6 * k).lineBetween(a.x, a.y, b.x, b.y);
    if (this.opts.look === 'time') this.ticks(a, b, k);
    if (this.left > 0) return true;
    if (segmentDist(host.playerPos(), this.line, this.length) <= this.width / 2 + host.playerRadius) {
      const hit = this.opts.hit ? this.opts.hit() : host.hurtPlayer(this.damage);
      if (hit) this.opts.onHit?.();
    }
    this.opts.onCut?.(a, b);
    bus.emit('sfx', { id: 'spaceRupture' });
    if (this.slash) {
      const p = host.playerPos();
      // 베인 자리: 선 위에서 플레이어와 가장 가까운 점
      const dx = Math.cos(this.line.angle);
      const dy = Math.sin(this.line.angle);
      const t = Math.max(-this.length / 2, Math.min(this.length / 2, (p.x - this.line.x) * dx + (p.y - this.line.y) * dy));
      playFx(host.scene, this.slash.ref, this.line.x + dx * t, this.line.y + dy * t, { w: this.slash.px, rotation: this.line.angle, depth: 6 }).setBlendMode('ADD');
    }
    this.flash = 0.18;
    return true;
  }

  destroy(): void {
    this.g.destroy();
  }
}

/**
 * 표식 하나: 예고 원이 차오른 뒤 터진다. 맞으면 피해 + onHit (디버프 아이템을 주는 쪽이 한 패턴에 한 번만 주도록 판단).
 * 각인(아크로)·실험 샘플(헥타르)이 같이 쓴다. linger > 0이면 터진 자리에 그만큼 남아 밟아도 맞는다(샘플 웅덩이).
 */
export class MarkHazard implements Hazard {
  private readonly ring: Phaser.GameObjects.Arc;
  private readonly fill: Phaser.GameObjects.Arc;
  private readonly art: Phaser.GameObjects.Sprite | null = null;
  private readonly flyer: Phaser.GameObjects.Image | null = null;
  private left: number;
  private linger: number;
  private hit = false;

  constructor(
    scene: Phaser.Scene,
    private readonly at: Vec2,
    private readonly radius: number,
    private readonly warnSec: number,
    lingerSec: number,
    private readonly damage: number,
    private readonly color: number,
    private readonly onHit: () => void,
    opts: { mark?: SpriteRef; markPx?: number; burst?: SpriteRef; burstPx?: number; flyFrom?: Vec2; flyKey?: string; flyPx?: number; flightPx?: number } = {},
  ) {
    this.left = warnSec;
    this.linger = lingerSec;
    this.ring = scene.add.circle(at.x, at.y, radius).setStrokeStyle(1, color, 0.9).setDepth(2);
    this.fill = scene.add.circle(at.x, at.y, 1, color, 0.3).setDepth(2);
    if (opts.mark) {
      this.art = scene.add.sprite(at.x, at.y, opts.mark.spriteKey).setDepth(2.1).setAlpha(0.7).setBlendMode('ADD');
      const px = opts.markPx ?? radius * 2;
      this.art.setDisplaySize(px, (px * this.art.height) / Math.max(1, this.art.width));
      loopArt(this.art, opts.mark);
    }
    // 날아오는 물건 (실험 샘플): 던진 자리에서 포물선으로
    if (opts.flyFrom && opts.flyKey && scene.textures.exists(opts.flyKey)) {
      const from = opts.flyFrom;
      const img = scene.add.image(from.x, from.y, opts.flyKey).setDepth(6);
      img.setDisplaySize(opts.flyPx ?? 12, opts.flyPx ?? 12);
      this.flyer = img;
      const h = opts.flightPx ?? 40;
      scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: warnSec * 1000,
        onUpdate: (tw) => {
          const t = tw.getValue() ?? 0;
          img.setPosition(from.x + (at.x - from.x) * t, from.y + (at.y - from.y) * t - Math.sin(Math.PI * t) * h).setAngle(t * 540);
        },
      });
    }
    this.burst = opts.burst ? { ref: opts.burst, px: opts.burstPx ?? radius * 3 } : null;
  }

  private readonly burst: { ref: SpriteRef; px: number } | null;

  private touching(host: HazardHost): boolean {
    const p = host.playerPos();
    return Math.hypot(p.x - this.at.x, p.y - this.at.y) <= this.radius + host.playerRadius;
  }

  update(dt: number, host: HazardHost): boolean {
    if (this.left > 0) {
      this.left -= dt;
      this.fill.setRadius(Math.max(1, this.radius * (1 - Math.max(0, this.left) / this.warnSec)));
      if (this.left > 0) return true;
      // 터짐
      this.flyer?.destroy();
      this.art?.destroy();
      bus.emit('sfx', { id: 'explosion', size: this.radius });
      if (this.burst) playFx(host.scene, this.burst.ref, this.at.x, this.at.y, { w: this.burst.px, depth: 6 }).setBlendMode('ADD');
      if (this.touching(host)) this.strike(host);
      this.fill.setRadius(this.radius).setAlpha(this.linger > 0 ? 0.55 : 0.2);
      return this.linger > 0;
    }
    this.linger -= dt;
    this.fill.setAlpha(0.35 + 0.2 * Math.sin(this.linger * 10));
    if (!this.hit && this.touching(host)) this.strike(host);
    return this.linger > 0;
  }

  /** 맞았을 때만 디버프 (회피 무적 등으로 막히면 고인 동안 다시 판정) */
  private strike(host: HazardHost): void {
    if (this.hit) return;
    if (this.damage > 0 && !host.hurtPlayer(this.damage)) return;
    this.hit = true;
    shake(host.scene, 'light');
    this.onHit();
  }

  destroy(): void {
    this.ring.destroy();
    this.fill.destroy();
    this.art?.destroy();
    this.flyer?.destroy();
  }
}

/** 되감기: 퍼진 파편이 멈췄다가 처음 자리로 되돌아오며 지나간다 (파편마다 한 번만 맞힌다) */
export class RewindShards implements Hazard {
  private readonly shards: { sp: Phaser.GameObjects.Sprite; a: number; d: number; hit: boolean }[] = [];
  private t = 0;
  private readonly outSec: number;
  private readonly backSec: number;

  constructor(
    scene: Phaser.Scene,
    private readonly origin: Vec2,
    count: number,
    base: number,
    private readonly speed: number,
    private readonly range: number,
    private readonly freezeSec: number,
    returnSpeed: number,
    private readonly damage: number,
    ref: SpriteRef,
    px: number,
  ) {
    this.outSec = range / speed;
    this.backSec = (range * 1.15) / returnSpeed;
    for (let i = 0; i < count; i++) {
      const a = base + (i * Math.PI * 2) / count;
      const sp = scene.add.sprite(origin.x, origin.y, ref.spriteKey).setDepth(5).setRotation(a + Math.PI / 2);
      sp.setDisplaySize(px, (px * sp.height) / Math.max(1, sp.width));
      loopArt(sp, ref);
      this.shards.push({ sp, a, d: 0, hit: false });
    }
  }

  update(dt: number, host: HazardHost): boolean {
    this.t += dt;
    const freezeAt = this.outSec;
    const backAt = freezeAt + this.freezeSec;
    for (const s of this.shards) {
      if (this.t < freezeAt) s.d = this.speed * this.t;
      else if (this.t < backAt) {
        s.d = this.range;
        // 멈춘 동안 붉게 떨린다 (되감기 전조)
        s.sp.setTint(Math.sin(this.t * 40) > 0 ? 0xffffff : 0xff4a5a);
      } else {
        s.d = this.range - ((this.t - backAt) / this.backSec) * this.range * 1.15;
        s.sp.clearTint().setRotation(s.a - Math.PI / 2);
      }
      const x = this.origin.x + Math.cos(s.a) * s.d;
      const y = this.origin.y + Math.sin(s.a) * s.d;
      s.sp.setPosition(x, y);
      if (!s.hit) {
        const p = host.playerPos();
        if (Math.hypot(p.x - x, p.y - y) <= 4 + host.playerRadius) {
          s.hit = true;
          host.hurtPlayer(this.damage);
        }
      }
    }
    if (Math.abs(this.t - backAt) < dt) bus.emit('sfx', { id: 'warp' });
    return this.t < backAt + this.backSec;
  }

  destroy(): void {
    for (const s of this.shards) s.sp.destroy();
  }
}

/**
 * 붉은 허공 (4페이즈 살의의 공간): 방 가장자리부터 허공이 차오르며 안전 구역이 fullSec에 걸쳐 줄어든다.
 * 허공 위에 있으면 간격마다 피해. 안전 구역 테두리는 붉게 일렁인다. stop()하면 걷힌다
 */
export class VoidField implements Hazard {
  private readonly g: Phaser.GameObjects.Graphics;
  private t = 0;
  private tick = 0;
  private stopped = false;

  constructor(
    scene: Phaser.Scene,
    private readonly arena: { x: number; y: number; w: number; h: number },
    private readonly s: { fullSec: number; maxInset: number; tickDamage: number; tickSec: number; color: number },
  ) {
    this.g = scene.add.graphics().setDepth(2.1);
  }

  stop(): void {
    this.stopped = true;
  }

  update(dt: number, host: HazardHost): boolean {
    if (this.stopped) return false;
    this.t += dt;
    const safe = voidSafeRect(this.arena, voidInset(this.t, this.s.fullSec, this.s.maxInset));
    const a = this.arena;
    const pulse = 0.5 + 0.2 * Math.sin(this.t * 5);
    const g = this.g.clear().fillStyle(this.s.color, 0.16 + 0.06 * pulse);
    // 안전 구역 바깥 네 띠
    g.fillRect(a.x, a.y, a.w, safe.y - a.y);
    g.fillRect(a.x, safe.y + safe.h, a.w, a.y + a.h - safe.y - safe.h);
    g.fillRect(a.x, safe.y, safe.x - a.x, safe.h);
    g.fillRect(safe.x + safe.w, safe.y, a.x + a.w - safe.x - safe.w, safe.h);
    g.lineStyle(3, this.s.color, 0.35 + 0.3 * pulse).strokeRect(safe.x, safe.y, safe.w, safe.h);
    g.lineStyle(1, 0xffffff, 0.5).strokeRect(safe.x, safe.y, safe.w, safe.h);
    const p = host.playerPos();
    const inside = p.x >= safe.x && p.x <= safe.x + safe.w && p.y >= safe.y && p.y <= safe.y + safe.h;
    this.tick -= dt;
    if (!inside && this.tick <= 0 && host.hurtPlayer(this.s.tickDamage)) this.tick = this.s.tickSec;
    return true;
  }

  destroy(): void {
    this.g.destroy();
  }
}

/** 시간의 틈 (그림만): 벤 자리에 금빛 띠와 멈춘 시계 눈금이 sec초 남았다가 닫힌다. 탄 멈춤은 host.addSeam이 맡는다 */
export class SeamFx implements Hazard {
  private readonly g: Phaser.GameObjects.Graphics;
  private t = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly a: Vec2,
    private readonly b: Vec2,
    private readonly halfW: number,
    private readonly sec: number,
    private readonly color: number,
  ) {
    this.g = scene.add.graphics().setDepth(2.15).setBlendMode('ADD');
  }

  update(dt: number): boolean {
    this.t += dt;
    const left = this.sec - this.t;
    if (left <= 0) return false;
    const fade = Math.min(1, left / 0.4, this.t / 0.15);
    const { a, b } = this;
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    const nx = -Math.sin(ang);
    const ny = Math.cos(ang);
    const g = this.g.clear();
    g.lineStyle(this.halfW * 2, this.color, 0.12 * fade).lineBetween(a.x, a.y, b.x, b.y);
    g.lineStyle(2, this.color, 0.55 * fade).lineBetween(a.x + nx * this.halfW, a.y + ny * this.halfW, b.x + nx * this.halfW, b.y + ny * this.halfW);
    g.lineStyle(2, this.color, 0.55 * fade).lineBetween(a.x - nx * this.halfW, a.y - ny * this.halfW, b.x - nx * this.halfW, b.y - ny * this.halfW);
    // 멈춘 시계 눈금: 틈을 따라 천천히 깜빡인다
    const n = 18;
    for (let i = 1; i < n; i++) {
      const k = i / n;
      const x = a.x + (b.x - a.x) * k;
      const y = a.y + (b.y - a.y) * k;
      const on = Math.sin(this.t * 3 + i * 0.7) > -0.2;
      if (!on) continue;
      const l = i % 3 === 0 ? this.halfW : this.halfW * 0.5;
      g.lineStyle(1, 0xffffff, 0.7 * fade).lineBetween(x - nx * l, y - ny * l, x + nx * l, y + ny * l);
    }
    return true;
  }

  destroy(): void {
    this.g.destroy();
  }
}
