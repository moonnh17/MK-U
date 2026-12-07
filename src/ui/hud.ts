import Phaser from 'phaser';
import type { ButtonAction } from '../core/actions';
import type { GameContext } from '../core/context';
import { DISABLED_ACTIONS } from '../core/features';
import { hexColor } from '../core/scale';
import { OVERCOME_BUFF, type RunSession } from '../core/session';
import type { UiMode } from '../input/uiMode';
import { storedSkills } from '../systems/skills';
import { gradeEnergyMultiplier } from '../systems/damage';
import { activeWeapon, otherWeapon, weaponStats } from '../systems/weapons';
import { Minimap } from './minimap';
import { OverflowHud } from './overflowHud';

/** 스킬바 칸 순서는 RunSession.skillView와 같다 (액티브 3 + 궁극기 + 패시브 + 액티브 4). 화면에는 액티브 4를 궁극기 앞에 놓는다 */
const SKILLBAR: { action: ButtonAction | 'passive'; keyLabel: string }[] = [
  { action: 'skill1', keyLabel: '1' },
  { action: 'skill2', keyLabel: '2' },
  { action: 'skill3', keyLabel: '3' },
  { action: 'ultimate', keyLabel: '4' },
  { action: 'passive', keyLabel: 'P' },
  { action: 'skill4', keyLabel: '5' },
];
/** 화면에 놓는 순서 (SKILLBAR 번호). 마지막 칸(패시브) 앞에 간격이 더 벌어진다 */
const BAR_ORDER = { three: [0, 1, 2, 3, 4], four: [0, 1, 2, 5, 3, 4] };

interface Bar {
  fill: Phaser.GameObjects.Rectangle;
  text: Phaser.GameObjects.Text;
  color: number;
}

interface SlotUi {
  x: number;
  y: number;
  bg: Phaser.GameObjects.Rectangle;
  label: Phaser.GameObjects.Text;
  cd: Phaser.GameObjects.Graphics;
  cdText: Phaser.GameObjects.Text;
  dots: Phaser.GameObjects.Rectangle[];
  star: Phaser.GameObjects.Text;
  container: Phaser.GameObjects.Container;
  /** 스킬 아이콘 그림 (없으면 숨기고 짧은 이름) */
  icon: Phaser.GameObjects.Image;
  frame: Phaser.GameObjects.Image;
}

/**
 * HUD.
 * PC: 좌상단 체력·보호막·에너지 바 / 우상단 미니맵 / 하단 중앙 스킬바 / 우하단 무기 2슬롯
 * 모바일: 바는 가방·일시정지 버튼 오른쪽, 미니맵은 지도 탭 아래, 스킬·무기는 터치 버튼이 대신한다.
 */
interface BuffRow {
  box: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Rectangle;
  accent: Phaser.GameObjects.Rectangle;
  bar: Phaser.GameObjects.Rectangle;
  name: Phaser.GameObjects.Text;
  value: Phaser.GameObjects.Text;
}

export class Hud {
  private readonly bars: Phaser.GameObjects.Container;
  private readonly hp: Bar;
  private readonly sanity: Bar;
  private readonly energy: Bar;
  private readonly stageText: Phaser.GameObjects.Text;
  private readonly coinText: Phaser.GameObjects.Text;
  readonly minimap: Minimap;
  private readonly overflowHud: OverflowHud;
  private readonly pcOnly: Phaser.GameObjects.Container;
  private readonly slots: SlotUi[] = [];
  private readonly dodgeLabel: Phaser.GameObjects.Text;
  private readonly dodgeCd: Phaser.GameObjects.Graphics;
  private readonly dodgeCdText: Phaser.GameObjects.Text;
  private readonly storedBadge: Phaser.GameObjects.Text;
  private readonly dodgeBox: Phaser.GameObjects.Container;
  private barFour: boolean | null = null;
  private readonly mainWeaponText: Phaser.GameObjects.Text;
  private readonly mainCostText: Phaser.GameObjects.Text;
  private readonly subWeaponText: Phaser.GameObjects.Text;
  private minimapVisible = true;
  /** 헥타르 미모사 연산 오류: 표시만 흔들고 깨뜨린다 (판정과 무관) */
  private glitch: { on: boolean; reduced: boolean; t: number } = { on: false, reduced: false, t: 0 };
  /** 런 중에만 보인다 (실험장에서는 숨김) */
  private shown = true;
  private mode: UiMode = 'pc';
  private readonly buffY: number;
  private readonly buffRows: BuffRow[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly ctx: GameContext,
  ) {
    const { ui } = ctx.data;
    const h = ui.hud;
    const W = ui.baseWidth;
    const H = ui.baseHeight;
    const text = (x: number, y: number, s: string, size = h.fontSize) =>
      scene.add.text(x, y, s, { fontFamily: 'sans-serif', fontSize: `${size}px`, color: '#ffffff' });

    // --- 체력·정신력·에너지 바 ---
    this.bars = scene.add.container(h.margin, h.margin);
    const makeBar = (i: number, color: string): Bar => {
      const y = i * (h.bars.height + h.bars.gap);
      const back = scene.add.rectangle(0, y, h.bars.width, h.bars.height, hexColor(h.bars.backColor)).setOrigin(0);
      const fill = scene.add.rectangle(0, y, h.bars.width, h.bars.height, hexColor(color)).setOrigin(0);
      const label = text(h.bars.width + 3, y - 2, '', h.fontSize - 2);
      this.bars.add([back, fill, label]);
      return { fill, text: label, color: hexColor(color) };
    };
    this.hp = makeBar(0, h.bars.hpColor);
    this.sanity = makeBar(1, h.bars.sanityColor);
    this.energy = makeBar(2, h.bars.energyColor);
    const barsBottom = 3 * (h.bars.height + h.bars.gap);
    this.stageText = text(0, barsBottom, '');
    this.coinText = text(0, barsBottom + h.fontSize + 2, '');
    this.bars.add([this.stageText, this.coinText]);
    // 현재 버프: 코인 아래 한 줄
    this.buffY = barsBottom + 2 * (h.fontSize + 2) + 2;

    // --- 미니맵 ---
    this.minimap = new Minimap(scene, ctx);
    this.minimap.container.setPosition(W - h.margin - h.minimap.width, h.margin);
    this.overflowHud = new OverflowHud(scene, ctx);

    // --- PC 전용: 스킬바 + 무기 슬롯 ---
    this.pcOnly = scene.add.container(0, 0);
    const sb = h.skillbar;
    const x = 0;
    const y = H - h.margin - sb.slotSize;
    const size = sb.slotSize;
    const small = h.fontSize - 3;
    SKILLBAR.forEach((slot) => {
      const bg = scene.add.rectangle(0, 0, size, size, 0x000000, 0.5).setOrigin(0).setStrokeStyle(1, hexColor(sb.emptyColor));
      const label = text(size / 2, size / 2 - 1, '', h.fontSize - 2).setOrigin(0.5);
      const icon = scene.add.image(size / 2, size / 2, '__DEFAULT').setVisible(false);
      const cd = scene.add.graphics();
      const cdText = text(size / 2, size / 2 - 1, '', h.fontSize).setOrigin(0.5).setStroke('#000000', 2);
      const key = text(1, 0, slot.keyLabel, small).setAlpha(0.7);
      const star = text(size - 1, 0, '★', small).setOrigin(1, 0).setColor(sb.awakenedColor);
      const dots = [0, 1, 2].map((k) => scene.add.rectangle(size / 2 - 5 + k * 4, size - 3, 3, 2, 0x333333).setOrigin(0));
      // 개전 각인 칸 장식 틀 (각인이 걸린 칸만 보인다)
      const frame = scene.add.image(size / 2, size / 2, '__DEFAULT').setVisible(false);
      const container = scene.add.container(x, y, [bg, icon, label, cd, cdText, frame, key, star, ...dots]);
      if (DISABLED_ACTIONS.has(slot.action as ButtonAction)) container.setAlpha(sb.disabledAlpha);
      this.slots.push({ x, y, bg, label, cd, cdText, dots, star, container, icon, frame });
      this.pcOnly.add(container);
    });
    // 회피 칸: 스킬바 왼쪽. 이름 + 재사용 대기
    const dodgeBg = scene.add.rectangle(0, 0, size, size, 0x000000, 0.5).setOrigin(0).setStrokeStyle(1, hexColor(sb.emptyColor));
    this.dodgeLabel = text(size / 2, size / 2, '', h.fontSize - 3).setOrigin(0.5);
    this.dodgeCd = scene.add.graphics();
    this.dodgeCdText = text(size / 2, size / 2 - 1, '', h.fontSize).setOrigin(0.5).setStroke('#000000', 2);
    const dodgeKey = text(1, 0, 'Shift', small - 1).setAlpha(0.7);
    this.dodgeBox = scene.add.container(0, y, [dodgeBg, this.dodgeLabel, this.dodgeCd, this.dodgeCdText, dodgeKey]);
    this.pcOnly.add(this.dodgeBox);
    this.storedBadge = text(0, y + size / 2, '', h.fontSize - 2).setOrigin(0, 0.5).setColor(sb.awakenedColor);
    this.pcOnly.add(this.storedBadge);
    this.layoutSkillbar(false);

    const wp = h.weapons;
    const mainX = W - h.margin - wp.mainWidth;
    const mainY = H - h.margin - wp.mainHeight;
    const subX = mainX - wp.gap - wp.subWidth;
    const subY = H - h.margin - wp.subHeight;
    this.mainWeaponText = text(mainX + 2, mainY + 1, '');
    this.mainCostText = text(mainX + wp.mainWidth - 2, mainY + wp.mainHeight - 1, '').setOrigin(1, 1).setColor(h.bars.energyColor);
    this.subWeaponText = text(subX + 2, subY + 1, '', h.fontSize - 2).setAlpha(0.7);
    this.pcOnly.add([
      scene.add.rectangle(mainX, mainY, wp.mainWidth, wp.mainHeight, 0x000000, 0.5).setOrigin(0).setStrokeStyle(1, 0xffffff),
      scene.add.rectangle(subX, subY, wp.subWidth, wp.subHeight, 0x000000, 0.5).setOrigin(0).setStrokeStyle(1, 0x888888),
      this.mainWeaponText,
      this.mainCostText,
      this.subWeaponText,
    ]);
  }

  /** 연산 오류 표시 켜기/끄기 */
  setGlitch(on: boolean, reduced: boolean): void {
    this.glitch = { on, reduced, t: 0 };
    if (!on) {
      for (const c of [this.bars, this.pcOnly, this.minimap.container]) c.setAlpha(1);
      this.bars.setPosition(this.ctx.data.ui.hud.margin, this.ctx.data.ui.hud.margin);
      this.pcOnly.setPosition(0, 0);
    }
  }

  /** 연산 오류 한 프레임: HUD가 떨리고 미니맵이 깜빡인다 */
  private updateGlitch(dt: number): void {
    if (!this.glitch.on) return;
    const g = this.ctx.data.overflow.mimosa.glitch;
    this.glitch.t += dt;
    const hz = this.glitch.reduced ? g.flickerHzReduced : g.flickerHz;
    const px = this.glitch.reduced ? g.jitterPxReduced : g.jitterPx;
    const step = Math.floor(this.glitch.t * hz);
    const r = (k: number) => (((step * 9301 + k * 49297) % 233280) / 233280 - 0.5) * 2;
    const m = this.ctx.data.ui.hud.margin;
    this.bars.setPosition(m + r(1) * px, m + r(2) * px);
    this.pcOnly.setPosition(r(3) * px, r(4) * px);
    this.minimap.container.setAlpha(step % 3 === 0 ? g.alphaMin : 1);
  }

  /** 슬롯 셔플: 스킬 칸이 카드처럼 뒤집힌다 / warn: 붉게 떨린다 */
  flipSkills(kind: 'warn' | 'flip'): void {
    const n = this.ctx.data.skills.activeSlots;
    this.slots.slice(0, n).forEach((ui) => {
      this.scene.tweens.killTweensOf(ui.container);
      if (kind === 'warn') {
        ui.bg.setFillStyle(0x802020, 0.8);
        this.scene.tweens.add({ targets: ui.container, x: ui.x + 1.5, duration: 40, yoyo: true, repeat: 18, onComplete: () => ui.container.setX(ui.x) });
        this.scene.time.delayedCall(1500, () => ui.bg.setFillStyle(0x000000, 0.5));
      } else {
        this.scene.tweens.add({ targets: ui.container, scaleX: 0, duration: 140, yoyo: true, onComplete: () => ui.container.setScale(1) });
      }
    });
  }

  update(s: RunSession, now: number): void {
    this.updateGlitch(1 / 60);
    const dv = s.dodgeView;
    const dsb = this.ctx.data.ui.hud.skillbar;
    this.dodgeLabel.setText(this.ctx.t(dv.nameKey));
    this.dodgeCd.clear();
    this.dodgeCdText.setText('');
    if (dv.left > 0) {
      const half = dsb.slotSize / 2;
      const st = -Math.PI / 2;
      this.dodgeCd.fillStyle(hexColor(dsb.cooldownColor), dsb.cooldownAlpha).slice(half, half, half - 1, st, st + Math.min(1, dv.left / dv.total) * Math.PI * 2, false).fillPath();
      this.dodgeCdText.setText(dv.left >= 1 ? String(Math.ceil(dv.left)) : dv.left.toFixed(1));
    }
    const p = s.player;
    const barW = this.ctx.data.ui.hud.bars.width;
    const setBar = (bar: Bar, value: number, max: number, color = bar.color) => {
      bar.fill.width = max > 0 ? (barW * Math.max(0, value)) / max : 0;
      bar.fill.setFillStyle(color);
      bar.text.setText(max > 0 ? `${Math.ceil(value)}/${max}` : '');
    };
    setBar(this.hp, p.hp, p.maxHp);
    // 극복 중에는 바가 금빛으로 일렁인다
    const overcome = s.buffs.some((b) => b.id === OVERCOME_BUFF);
    setBar(this.sanity, p.sanity, p.sanityMax, overcome ? hexColor(this.ctx.data.player.sanity.overcome.color) : this.sanity.color);
    // 패닉 중에는 바가 깜빡인다
    this.sanity.fill.setAlpha(p.panic ? 0.5 + 0.5 * Math.abs(Math.sin(now / 120)) : overcome ? 0.75 + 0.25 * Math.sin(now / 90) : 1);
    const empty = now - s.energyEmptyAt < this.ctx.data.ui.energyEmptyFlashSec * 1000;
    setBar(this.energy, p.energy, p.energyMax, empty ? hexColor(this.ctx.data.ui.hud.bars.hpColor) : this.energy.color);

    this.stageText.setText(s.stageLabel ?? this.ctx.t('hud.stage', { chapter: s.stage.chapter, stage: s.stage.stage }));
    this.coinText.setText(this.ctx.t('hud.coins', { coins: p.coins }));

    const weapons = this.ctx.data.weapons.weapons;
    // 맨손이면 주먹
    const mainItem = activeWeapon(p.weapons) ?? { defId: this.ctx.data.weapons.fistWeapon, grade: 'common' as const, options: [] };
    const subItem = otherWeapon(p.weapons);
    const main = weapons.find((w) => w.id === mainItem?.defId);
    const sub = weapons.find((w) => w.id === subItem?.defId);
    const gradeColor = (g: string | undefined) => this.ctx.data.groupMultipliers.grades.find((x) => x.id === g)?.color ?? '#ffffff';
    this.mainWeaponText.setText(main ? this.ctx.t(main.nameKey) : '').setColor(gradeColor(mainItem?.grade));
    const cost = main && mainItem ? weaponStats(main, mainItem, 1, gradeEnergyMultiplier(mainItem.grade, this.ctx.data.groupMultipliers)).energyCost : 0;
    this.mainCostText.setText(String(cost)).setColor(empty ? '#ff5555' : this.ctx.data.ui.hud.bars.energyColor);
    this.subWeaponText.setText(sub ? this.ctx.t(sub.nameKey) : '').setColor(gradeColor(subItem?.grade));

    this.updateBuffs(s);
    this.minimap.render(s.map, s.visited, s.currentRoomId, this.ctx.debugFlags.revealMap, s.encounters);
    const mc = this.minimap.container;
    this.overflowHud.update(s, now, { x: mc.x, y: mc.y, w: this.ctx.data.ui.hud.minimap.width, h: this.ctx.data.ui.hud.minimap.height, visible: mc.visible && this.shown });
    if (this.pcOnly.visible) this.updateSkillbar(s, now);
  }

  /**
   * 현재 버프: 왼쪽에 작은 줄로 하나씩. 어두운 칸 + 버프 색 띠 + 이름 / 오른쪽 값, 아래 가는 줄은 남은 비율.
   * 지속 중이면 남은 초, 쿨타임이면 흐리게 ↻초, 겹·횟수면 ×n, 상시면 이름만.
   */
  private updateBuffs(s: RunSession): void {
    const b = this.ctx.data.ui.hud.buffs;
    let y = this.buffY;
    s.buffs.forEach((v, i) => {
      const row = this.buffRows[i] ?? this.makeBuffRow();
      const cd = v.cdSec !== undefined;
      const value =
        v.leftSec !== undefined
          ? this.ctx.t('hud.buff.short.timed', { s: Math.ceil(v.leftSec) })
          : cd
            ? this.ctx.t('hud.buff.short.cooldown', { s: Math.ceil(v.cdSec!) })
            : v.count !== undefined
              ? this.ctx.t('hud.buff.short.count', { n: v.count })
              : '';
      const frac = v.leftSec !== undefined && v.totalSec ? v.leftSec / v.totalSec : cd && v.cdTotalSec ? 1 - v.cdSec! / v.cdTotalSec : null;
      const color = hexColor(v.color);
      row.name.setText(v.label);
      row.value.setText(value).setColor(cd ? b.cooldownTextColor : b.valueColor);
      const w = Math.max(b.minWidth, b.padX * 2 + b.accentWidth + row.name.width + (value ? row.value.width + b.padX : 0));
      row.bg.setSize(w, b.height);
      row.accent.setFillStyle(color);
      row.value.setX(w - b.padX);
      row.bar.setVisible(frac !== null).setFillStyle(color).setSize(Math.max(0, (w - b.accentWidth) * (frac ?? 0)), 1);
      row.box.setVisible(true).setY(y).setAlpha(cd ? b.cooldownAlpha : 1);
      y += b.height + b.gap;
    });
    for (let i = s.buffs.length; i < this.buffRows.length; i++) this.buffRows[i]!.box.setVisible(false);
  }

  private makeBuffRow(): BuffRow {
    const b = this.ctx.data.ui.hud.buffs;
    const style = { fontFamily: 'sans-serif', fontSize: `${b.fontSize}px`, color: b.nameColor };
    const bg = this.scene.add.rectangle(0, 0, b.minWidth, b.height, hexColor(b.backColor), b.backAlpha).setOrigin(0);
    const accent = this.scene.add.rectangle(0, 0, b.accentWidth, b.height, 0xffffff).setOrigin(0);
    const bar = this.scene.add.rectangle(b.accentWidth, b.height - 1, 0, 1, 0xffffff).setOrigin(0);
    const name = this.scene.add.text(b.accentWidth + b.padX, b.height / 2, '', style).setOrigin(0, 0.5);
    const value = this.scene.add.text(0, b.height / 2, '', style).setOrigin(1, 0.5);
    const box = this.scene.add.container(0, 0, [bg, accent, bar, name, value]);
    this.bars.add(box);
    const row = { box, bg, accent, bar, name, value };
    this.buffRows.push(row);
    return row;
  }

  /** 스킬바 칸 자리: 액티브가 4칸(아트리아의 길)이면 한 칸 늘린다. 회피 칸·보관 표시도 따라 옮긴다 */
  private layoutSkillbar(four: boolean): void {
    if (four === this.barFour) return;
    this.barFour = four;
    const { ui } = this.ctx.data;
    const sb = ui.hud.skillbar;
    const size = sb.slotSize;
    const order = four ? BAR_ORDER.four : BAR_ORDER.three;
    const totalW = order.length * size + (order.length - 2) * sb.gap + sb.groupGap;
    let x = (ui.baseWidth - totalW) / 2;
    this.dodgeBox.setX(x - size - sb.groupGap);
    order.forEach((idx, k) => {
      if (k === order.length - 1) x += sb.groupGap - sb.gap;
      const s = this.slots[idx]!;
      s.x = x;
      s.container.setX(x);
      x += size + sb.gap;
    });
    this.slots[5]!.container.setVisible(four);
    this.storedBadge.setX(x + 2);
  }

  private updateSkillbar(s: RunSession, now: number): void {
    this.layoutSkillbar(s.skillView.length > 5);
    const sb = this.ctx.data.ui.hud.skillbar;
    const size = sb.slotSize;
    const ultIndex = SKILLBAR.findIndex((x) => x.action === 'ultimate');
    s.skillView.forEach((v, i) => {
      const ui = this.slots[i];
      if (!ui) return;
      const filled = v.skillId !== null;
      const borderColor = !filled
        ? sb.emptyColor
        : i === ultIndex
          ? v.usable
            ? sb.ultimateReadyColor
            : sb.emptyColor
          : v.awakened
            ? sb.awakenedColor
            : (sb.levelColors[v.level - 1] ?? sb.emptyColor);
      ui.bg.setStrokeStyle(v.awakened || (i === ultIndex && v.usable) ? 2 : 1, hexColor(borderColor));
      // 아이콘 그림이 있으면 그림, 없으면 짧은 이름
      const art = filled && v.iconKey !== null && this.ctx.artLoaded.has(v.iconKey);
      if (art && ui.icon.texture.key !== v.iconKey) ui.icon.setTexture(v.iconKey!, 0).setDisplaySize(size - 4, size - 4);
      ui.icon.setVisible(art);
      ui.label.setText(art ? '' : v.label).setColor(filled ? '#ffffff' : '#666666');
      ui.star.setVisible(v.awakened);
      ui.dots.forEach((dot, k) => {
        dot.setVisible(filled && i !== ultIndex);
        dot.setFillStyle(k < v.level ? hexColor(sb.levelColors[v.level - 1] ?? sb.emptyColor) : 0x333333);
      });

      // 쿨타임: 위에서부터 시계 방향으로 줄어드는 원형 게이지 + 숫자 (궁극기도 같다)
      ui.cd.clear();
      ui.cdText.setText('');
      if (v.cooldownLeft > 0 && v.cooldownTotal > 0) {
        const frac = Math.min(1, v.cooldownLeft / v.cooldownTotal);
        const start = -Math.PI / 2;
        ui.cd.fillStyle(hexColor(sb.cooldownColor), sb.cooldownAlpha);
        ui.cd.slice(size / 2, size / 2, size / 2 - 1, start, start + frac * Math.PI * 2, false);
        ui.cd.fillPath();
        ui.cdText.setText(this.glitch.on && Math.random() < (this.glitch.reduced ? 0.15 : 0.45) ? String(Math.floor(Math.random() * 99)) : String(Math.ceil(v.cooldownLeft)));
      }
      // 추가 스킬이 준비됨: 노란 테두리 조각이 칸 둘레를 돈다 (다시 누르면 쓸 수 있다)
      if (v.followUp) {
        const a = ((now / 1000) / sb.followUpSpinSec) * Math.PI * 2;
        const r = size / 2 + 1;
        ui.cd.lineStyle(2, hexColor(sb.followUpColor), 1);
        ui.cd.beginPath().arc(size / 2, size / 2, r, a, a + Math.PI * 0.6, false).strokePath();
        ui.cd.beginPath().arc(size / 2, size / 2, r, a + Math.PI, a + Math.PI * 1.6, false).strokePath();
      }
      // 개전 각인: 마법진 장식 틀이 칸을 두르고 천천히 맥박친다 (계열 공명이면 금빛 틀). 그림이 없으면 안쪽 색 테두리
      const fref = v.imprint === 'resonance' ? sb.imprintFrameResonance : sb.imprintFrame;
      const framed = !!v.imprint && this.ctx.artLoaded.has(fref.spriteKey);
      if (framed && ui.frame.texture.key !== fref.spriteKey) ui.frame.setTexture(fref.spriteKey, 0).setDisplaySize(fref.size, fref.size);
      ui.frame.setVisible(framed).setAlpha(1 - sb.imprintPulse * (0.5 + 0.5 * Math.sin((now / 1000) * sb.imprintPulseHz * Math.PI * 2)));
      if (v.imprint && !framed) {
        ui.cd.lineStyle(1, hexColor(v.imprint === 'resonance' ? sb.imprintResonanceColor : sb.imprintColor), 1);
        ui.cd.strokeRect(2, 2, size - 4, size - 4);
      }
      ui.container.setAlpha(filled && !v.usable && i !== ultIndex ? sb.disabledAlpha : 1);
    });
    // 보관 중인 스킬이 있으면 스킬바 옆에 개수 배지
    const stored = storedSkills(s.player.loadout, this.ctx.data.skills).length;
    this.storedBadge.setText(stored > 0 ? this.ctx.t('hud.stored', { count: stored }) : '');
  }

  setShown(on: boolean): void {
    if (this.shown === on) return;
    this.shown = on;
    this.bars.setVisible(on);
    this.minimap.container.setVisible(on && this.minimapVisible);
    this.pcOnly.setVisible(on && this.mode === 'pc');
    // 런이 끝나면(죽어서 실험장으로) update가 멈추므로 오버플로우 표시도 여기서 끈다
    if (!on) this.overflowHud.hide();
  }

  applyMode(mode: UiMode, mobileBarsX: number | null, mobileMinimapY: number | null): void {
    const h = this.ctx.data.ui.hud;
    this.mode = mode;
    this.pcOnly.setVisible(this.shown && mode === 'pc');
    this.bars.setX(mode === 'mobile' && mobileBarsX !== null ? mobileBarsX : h.margin);
    this.minimap.container.setY(mode === 'mobile' && mobileMinimapY !== null ? mobileMinimapY : h.margin);
  }

  toggleMinimap(): void {
    this.minimapVisible = !this.minimapVisible;
    this.minimap.container.setVisible(this.minimapVisible);
  }

  /** 명령 입력이 들어왔음을 슬롯 깜빡임으로 보여준다(확인용) */
  flash(action: ButtonAction): void {
    const i = SKILLBAR.findIndex((s) => s.action === action);
    const bg = this.slots[i]?.bg;
    if (!bg) return;
    bg.setFillStyle(0xffffff, 0.6);
    this.scene.time.delayedCall(120, () => bg.setFillStyle(0x000000, 0.5));
  }
}
