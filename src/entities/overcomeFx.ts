/**
 * 극복 연출. 들어갈 때(burst): 금빛 섬광, 겹친 충격파 고리, 사방으로 뻗는 빛줄기, 떠오르며 커지는 "극복" 글자, 짧은 흔들림.
 * 그동안(update): 몸을 비스듬히 도는 두 고리(혼천의처럼 서로 엇갈려 돈다)와 발밑 빛, 위로 오르는 불티.
 * 끝나기 fadeSec 전부터 고리가 깜빡이며 옅어진다. shatter: 케플러의 혼천의가 꺼질 때 고리가 잿빛 조각으로 부서져 떨어진다.
 */
import type Phaser from 'phaser';
import type { Rng } from '../core/rng';
import { hexColor } from '../core/scale';
import type { SanityConfig } from '../types/data';

type Cfg = SanityConfig['overcome'];

/** 플레이어(depth 4) 뒤·앞 */
const BACK = 3.9;
const FRONT = 4.1;
/** 고리 납작함(세로/가로)과 두 고리의 기울기 */
const SQUASH = 0.38;
const TILT = 0.5;

export class OvercomeFx {
  private readonly back: Phaser.GameObjects.Graphics;
  private readonly front: Phaser.GameObjects.Graphics;
  private t = 0;
  private sparkIn = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly c: Cfg,
    private readonly rng: Rng,
  ) {
    this.back = scene.add.graphics().setDepth(BACK);
    this.front = scene.add.graphics().setDepth(FRONT);
  }

  /** 들어가는 순간 한 번 */
  static burst(scene: Phaser.Scene, c: Cfg, x: number, y: number, label: string, renderScale: number): void {
    const col = hexColor(c.color);
    const rgb = { r: (col >> 16) & 255, g: (col >> 8) & 255, b: col & 255 };
    const cam = scene.cameras.main;
    cam.flash(c.flashMs, rgb.r, rgb.g, rgb.b);
    cam.shake(c.flashMs, 0.006 / renderScale);
    const ms = c.burstSec * 1000;
    // 충격파: 굵은 금빛 고리 뒤로 흰 고리가 조금 늦게 따라간다
    [
      { w: 6, color: col, delay: 0, alpha: 0.9 },
      { w: 2, color: 0xffffff, delay: ms * 0.18, alpha: 1 },
      { w: 3, color: col, delay: ms * 0.36, alpha: 0.6 },
    ].forEach((r) => {
      const ring = scene.add.circle(x, y, c.burstRadius, col, 0).setStrokeStyle(r.w, r.color, r.alpha).setDepth(FRONT).setScale(0.05);
      scene.tweens.add({ targets: ring, scale: 1, alpha: 0, delay: r.delay, duration: ms, ease: 'Cubic.easeOut', onComplete: () => ring.destroy() });
    });
    // 빛줄기: 가운데에서 사방으로 길어지며 사라진다
    const rays = scene.add.graphics().setDepth(BACK);
    const angles = Array.from({ length: c.rays }, (_, i) => (i / c.rays) * Math.PI * 2 + (i % 2) * 0.12);
    scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: ms * 1.3,
      ease: 'Quad.easeOut',
      onUpdate: (tw) => {
        const k = tw.getValue() ?? 0;
        rays.clear();
        angles.forEach((a, i) => {
          const len = c.burstRadius * (i % 2 ? 0.7 : 1.1) * k;
          const w = (i % 2 ? 2 : 4) * (1 - k) + 1;
          rays.lineStyle(w, i % 3 ? col : 0xffffff, 0.85 * (1 - k));
          rays.lineBetween(x + Math.cos(a) * 6, y + Math.sin(a) * 6, x + Math.cos(a) * (6 + len), y + Math.sin(a) * (6 + len));
        });
      },
      onComplete: () => rays.destroy(),
    });
    // 발밑에서 한 번 크게 번지는 빛
    const glow = scene.add.circle(x, y, 20, col, 0.55).setDepth(BACK).setBlendMode('ADD').setScale(0.3);
    scene.tweens.add({ targets: glow, scale: 2.2, alpha: 0, duration: ms * 1.4, ease: 'Quad.easeOut', onComplete: () => glow.destroy() });
    // "극복": 작게 튀어나와 커졌다가 위로 떠오르며 사라진다
    const text = scene.add
      .text(x, y - 18, label, { fontFamily: 'sans-serif', fontSize: '14px', fontStyle: 'bold', color: c.color, stroke: '#3a2400', strokeThickness: 3 })
      .setOrigin(0.5)
      .setDepth(8)
      .setScale(0.2);
    scene.tweens.chain({
      targets: text,
      tweens: [
        { scale: 1.35, duration: 140, ease: 'Back.easeOut' },
        { scale: 1, duration: 120 },
        { y: y - 34, alpha: 0, delay: 500, duration: 600, ease: 'Quad.easeIn' },
      ],
      onComplete: () => text.destroy(),
    });
  }

  /** leftSec: 남은 극복 시간 (늘 극복이면 Infinity) */
  update(dt: number, x: number, y: number, leftSec: number): void {
    this.t += dt;
    const col = hexColor(this.c.color);
    // 끝나 갈수록 빠르게 깜빡이며 옅어진다
    const fading = leftSec < this.c.fadeSec;
    const k = fading ? Math.max(0, leftSec / this.c.fadeSec) : 1;
    const blink = fading && Math.floor(this.t * (8 + (1 - k) * 16)) % 2 === 0 ? 0.35 : 1;
    const a = k * blink;
    const r = this.c.auraRadius;
    this.back.clear();
    this.front.clear();
    // 발밑 빛
    this.back.fillStyle(col, 0.18 * a * (0.8 + 0.2 * Math.sin(this.t * 6))).fillEllipse(x, y + 6, r * 2.4, r * 0.9);
    // 두 고리: 서로 반대로 기울어 반대 방향으로 돈다. 뒤쪽 반은 플레이어 뒤에, 앞쪽 반은 앞에
    for (const [tilt, spin, w] of [
      [TILT, 1.6, 2],
      [-TILT, -2.3, 1],
    ] as const) {
      this.ring(tilt, this.t * spin, r, y - 2, x, col, a, w);
    }
    // 불티: 몸 둘레에서 위로 오르며 사라진다
    this.sparkIn -= dt;
    if (this.sparkIn <= 0 && a > 0.3) {
      this.sparkIn = this.c.sparkEverySec;
      const ang = this.rng.range(0, Math.PI * 2);
      const sx = x + Math.cos(ang) * r * 0.9;
      const sy = y + Math.sin(ang) * r * SQUASH + 2;
      const s = this.scene.add.rectangle(sx, sy, 1, this.rng.range(0, 1) < 0.3 ? 2 : 1, this.rng.range(0, 1) < 0.25 ? 0xffffff : col, 1).setDepth(FRONT);
      this.scene.tweens.add({ targets: s, y: sy - this.rng.range(12, 22), alpha: 0, duration: this.rng.range(450, 750), onComplete: () => s.destroy() });
    }
  }

  /** 기운 타원 고리 하나: 점을 이어 그리며, 화면 아래쪽(앞) 반은 front, 위쪽(뒤) 반은 back에 */
  private ring(tilt: number, phase: number, r: number, cy: number, cx: number, col: number, a: number, w: number): void {
    const n = 28;
    const pt = (i: number) => {
      const u = (i / n) * Math.PI * 2;
      const ex = Math.cos(u) * r;
      const ey = Math.sin(u) * r * SQUASH;
      return { x: cx + ex * Math.cos(tilt) - ey * Math.sin(tilt), y: cy + ex * Math.sin(tilt) + ey * Math.cos(tilt), front: Math.sin(u) > 0 };
    };
    for (let i = 0; i < n; i++) {
      const p0 = pt(i);
      const p1 = pt(i + 1);
      const g = p0.front ? this.front : this.back;
      g.lineStyle(w, col, (p0.front ? 0.95 : 0.45) * a).lineBetween(p0.x, p0.y, p1.x, p1.y);
    }
    // 고리 위를 도는 빛 구슬
    const b = pt(((phase / (Math.PI * 2)) % 1 + 1) % 1 * n);
    (b.front ? this.front : this.back).fillStyle(0xffffff, a).fillCircle(b.x, b.y, w === 2 ? 1.5 : 1);
  }

  /** 케플러의 혼천의가 꺼질 때: 고리가 잿빛 조각으로 흩어져 떨어진다 */
  shatter(x: number, y: number): void {
    const col = hexColor(this.c.ashColor);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r = this.c.auraRadius;
      const px = x + Math.cos(a) * r;
      const py = y - 2 + Math.sin(a) * r * SQUASH;
      const bit = this.scene.add.rectangle(px, py, 2, 1, i % 4 ? col : hexColor(this.c.color), 1).setDepth(FRONT).setRotation(a);
      this.scene.tweens.add({
        targets: bit,
        x: px + Math.cos(a) * this.rng.range(8, 20),
        y: py + this.rng.range(10, 24),
        angle: this.rng.range(-180, 180),
        alpha: 0,
        duration: this.rng.range(600, 1000),
        ease: 'Quad.easeIn',
        onComplete: () => bit.destroy(),
      });
    }
  }

  destroy(): void {
    this.back.destroy();
    this.front.destroy();
  }
}
