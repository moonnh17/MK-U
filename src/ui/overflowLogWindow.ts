/**
 * 오버플로우 '실험 기록' 창 (DOM). HUD 미니맵 아래 칩이나 인벤토리의 버튼으로 연다(게임은 멈춘다).
 * 왼쪽: 고른 적 진화 카드(아이콘·등급 색·중첩 눈금) — 누르면 오른쪽에 자세히.
 * 아래: 고른 순서대로의 실험 로그 (#01 진화 → 보상).
 */
import type { GameContext } from '../core/context';
import { bus } from '../core/events';
import { artKeys } from '../systems/art';
import { applyArtIcon } from './artIcon';
import { emphasizeNumbers } from './cardWindow';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

interface EvoEntry {
  id: string;
  grade: string;
  /** 중첩 (유니크는 1, 과부하 누적은 끝없이) */
  n: number;
  max: number | null;
  unique: boolean;
}

export class OverflowLogWindow {
  private readonly root: HTMLDivElement;
  private selected: string | null = null;

  constructor(private readonly ctx: GameContext) {
    this.root = document.createElement('div');
    this.root.id = 'overflow-log';
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    document.body.appendChild(this.root);
    bus.on('modal', ({ kind }) => {
      if (kind === 'overflowLog') this.render();
      this.root.style.display = kind === 'overflowLog' ? 'flex' : 'none';
    });
  }

  private entries(): EvoEntry[] {
    const E = this.ctx.data.overflow.evolution;
    const st = this.ctx.session?.player.overflow?.evolution;
    if (!st) return [];
    const out: EvoEntry[] = [];
    for (const e of E.evolutions) {
      const n = st.stacks[e.id] ?? 0;
      if (n > 0) out.push({ id: e.id, grade: e.grade, n, max: E.maxStacks, unique: false });
    }
    for (const id of st.uniques) out.push({ id, grade: 'unique', n: 1, max: 1, unique: true });
    if (st.overloadStacks > 0) out.push({ id: E.overloadCard.id, grade: 'common', n: st.overloadStacks, max: null, unique: false });
    return out;
  }

  private gradeColor(g: string): string {
    return this.ctx.data.groupMultipliers.grades.find((x) => x.id === g)?.color ?? '#ffffff';
  }

  private icon(id: string, unique: boolean): HTMLSpanElement {
    const s = el('span', 'ol-icon');
    const E = this.ctx.data.overflow.evolution;
    const u = unique ? E.uniques.find((x) => x.id === id) : undefined;
    const enemy = u ? this.ctx.data.enemies.enemies.find((x) => x.id === u.enemy) : undefined;
    applyArtIcon(s, this.ctx, enemy ? enemy.spriteKey : artKeys.evoIcon(id), enemy?.color ?? this.ctx.data.ui.hud.overflow.color);
    return s;
  }

  /** 중첩 눈금: ■■□ (끝없는 누적은 ×n) */
  private pips(e: EvoEntry): HTMLElement {
    const box = el('span', 'ol-pips');
    if (e.max === null) box.textContent = `×${e.n}`;
    else for (let i = 0; i < e.max; i++) box.appendChild(el('i', i < e.n ? 'on' : ''));
    return box;
  }

  private render(): void {
    const t = this.ctx.t;
    const s = this.ctx.session;
    const ovf = s?.player.overflow;
    this.root.className = this.ctx.uiMode;
    this.root.replaceChildren();
    if (!s || !ovf) return;
    const list = this.entries();
    if (!list.some((e) => e.id === this.selected)) this.selected = list[0]?.id ?? null;

    // 머리: 제목 · 피험체·스테이지 · 닫기
    const head = el('div', 'ol-head');
    head.append(el('b', 'ol-title', t('olog.title')), el('span', 'ol-meta', t('olog.meta', { stage: s.stageLabel ?? `${s.stage.chapter}-${s.stage.stage}`, n: list.length, picks: ovf.picks?.length ?? 0 })));
    const close = el('button', 'ol-close', t('olog.close'));
    close.addEventListener('click', () => bus.emit('overflowLogRequest', { open: false }));
    head.append(close);

    // 진화 카드 격자
    const grid = el('div', 'ol-grid');
    if (list.length === 0) grid.append(el('div', 'ol-empty', t('olog.empty')));
    for (const e of list) {
      const c = el('button', `ol-card${e.id === this.selected ? ' on' : ''}`);
      c.style.setProperty('--g', this.gradeColor(e.grade));
      c.append(this.icon(e.id, e.unique), el('span', 'ol-name', t(`evo.${e.id}.name`)), this.pips(e));
      c.addEventListener('click', () => {
        this.selected = e.id;
        this.render();
      });
      grid.append(c);
    }

    // 자세히
    const detail = el('div', 'ol-detail');
    const sel = list.find((e) => e.id === this.selected);
    if (sel) {
      const g = this.ctx.data.groupMultipliers.grades.find((x) => x.id === sel.grade);
      detail.style.setProperty('--g', this.gradeColor(sel.grade));
      const top = el('div', 'ol-dtop');
      const info = el('div', 'ol-dinfo');
      info.append(el('span', 'ol-dgrade', `${sel.unique ? t('card.evolution.unique') : g ? t(g.nameKey) : ''} · ${t('olog.specimen', { no: String(list.indexOf(sel) + 1).padStart(2, '0') })}`), el('b', 'ol-dname', t(`evo.${sel.id}.name`)), this.pips(sel));
      top.append(this.icon(sel.id, sel.unique), info);
      const desc = el('p', 'ol-ddesc');
      emphasizeNumbers(desc, t(`evo.${sel.id}.desc`));
      detail.append(top, desc);
      // 이 진화를 고르며 받은 보상
      const got = (ovf.picks ?? []).filter((p) => p.evo === sel.id);
      if (got.length > 0) {
        detail.append(el('div', 'ol-sub', t('olog.rewardsFor')));
        for (const p of got) detail.append(el('div', 'ol-rw', t(`evoReward.${p.reward}`)));
      }
    } else detail.append(el('div', 'ol-empty', t('olog.pick')));

    // 실험 로그: 고른 순서
    const log = el('div', 'ol-log');
    log.append(el('div', 'ol-sub', t('olog.log')));
    const picks = ovf.picks ?? [];
    if (picks.length === 0) log.append(el('div', 'ol-empty', t('olog.empty')));
    picks.forEach((p, i) => {
      const row = el('div', 'ol-row');
      const evo = this.ctx.data.overflow.evolution.evolutions.find((x) => x.id === p.evo);
      row.style.setProperty('--g', this.gradeColor(evo?.grade ?? (this.ctx.data.overflow.evolution.uniques.some((u) => u.id === p.evo) ? 'unique' : 'common')));
      row.append(el('span', 'ol-no', `#${String(i + 1).padStart(2, '0')}`), el('span', 'ol-rname', t(`evo.${p.evo}.name`)), el('span', 'ol-arrow', '→'), el('span', 'ol-rrw', t(`evoReward.${p.reward}`)));
      log.append(row);
    });

    const body = el('div', 'ol-body');
    body.append(grid, detail);
    this.root.append(head, body, log);
  }
}
