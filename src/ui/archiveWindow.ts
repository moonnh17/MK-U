/**
 * 기억조각 보관대 (DOM). 실험장에서 조사하면 열린다.
 * 과거의 기억: 칸·순서·잠금만 (내용은 미공개)
 * 현재의 기억: 처음 본 컷씬·제미니 대사 다시 보기, 안 본 칸은 ???, 연출·대사 내용이 없는 칸은 준비 중
 * 실험체의 기억: 직업별 영구 강화 (마기학자만 열림), 초기화(전액 반환)
 */
import type { GameContext } from '../core/context';
import { bus } from '../core/events';
import { isSkillImplemented, isUltimateImplemented } from '../skills/registry';
import { geminiSlots, storyLines } from '../systems/gemini';
import { cutsceneSlots, pastSlots } from '../systems/memories';
import { buyUpgrade, nextCost, resetUpgrades, spentOn, upgradeLevel } from '../systems/upgrades';
import type { UpgradeDef } from '../types/data';
import { el } from './dom';
import { applyArtIcon } from './artIcon';
import { playerArtKey } from '../systems/art';

type Tab = 'past' | 'present' | 'subject';

export class ArchiveWindow {
  private readonly root: HTMLDivElement;
  private tab: Tab = 'subject';
  private job: string;
  private open = false;

  constructor(private readonly ctx: GameContext) {
    this.root = document.createElement('div');
    this.root.id = 'archive-window';
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    document.body.appendChild(this.root);
    this.job = ctx.data.jobs.startJob;
    bus.on('archiveShow', () => {
      this.open = true;
      this.render();
    });
    bus.on('modal', ({ kind }) => {
      if (kind !== 'archive') this.hide();
    });
    // 디버그 결정 지급·저장 초기화 등으로 저장이 바뀌면 다시 그린다
    bus.on('saveChanged', () => {
      if (this.open && this.root.style.display !== 'none') this.render();
    });
    // 다시 보기를 마치면 창을 다시 보여 준다
    bus.on('cutsceneDone', () => {
      if (this.open) this.root.style.display = 'flex';
    });
    bus.on('storyDone', () => {
      if (this.open) this.root.style.display = 'flex';
    });
  }

  private render(): void {
    const t = this.ctx.t;
    // 다시 그려도 같은 탭이면 스크롤 위치를 지킨다
    const keep = this.root.dataset.tab === this.tab ? (this.root.querySelector('.ax-body')?.scrollTop ?? 0) : 0;
    this.root.dataset.tab = this.tab;
    this.root.className = this.ctx.uiMode;
    this.root.replaceChildren();
    // 창 크기는 탭과 상관없이 고정, 안쪽만 스크롤한다 (도감과 같은 틀)
    const frame = el('div', 'ax-frame');
    const head = el('div', 'ax-head');
    const tabs = el('div', 'ax-tabs');
    for (const id of ['past', 'present', 'subject'] as const) {
      const b = el('button', `ax-btn${this.tab === id ? ' on' : ''}`, t(`archive.tab.${id}`));
      b.addEventListener('click', () => {
        this.tab = id;
        this.render();
      });
      tabs.appendChild(b);
    }
    const close = el('button', 'ax-btn', t('archive.close'));
    close.addEventListener('click', () => bus.emit('archiveClose', {}));
    head.append(el('b', 'ax-title', t('archive.title')), tabs, el('span', 'ax-crystals', t('archive.crystals', { n: this.ctx.save.data.crystals })), close);

    const body = el('div', 'ax-body');
    body.appendChild(this.tab === 'past' ? this.pastTab() : this.tab === 'present' ? this.presentTab() : this.subjectTab());
    frame.append(head, body, el('div', 'ax-hint', t(this.ctx.uiMode === 'mobile' ? 'archive.hint.mobile' : 'archive.hint.pc')));
    this.root.appendChild(frame);
    this.root.style.display = 'flex';
    body.scrollTop = keep;
  }

  /** 묶음 하나: 머리말 + 칸 격자 */
  private section(title: string, cells: HTMLElement[], note?: string): HTMLElement {
    const sec = el('section', 'ax-sec');
    const h = el('h3', '', title);
    if (note) h.appendChild(el('small', '', note));
    const grid = el('div', 'ax-grid');
    grid.append(...cells);
    sec.append(h, grid);
    return sec;
  }

  private cell(open: boolean, top: string, name: string, onClick?: () => void): HTMLElement {
    const c = el('div', `ax-cell${open ? ' open' : ''}`);
    c.append(el('small', '', top), el('b', '', name));
    if (onClick) c.addEventListener('click', onClick);
    return c;
  }

  private pastTab(): HTMLElement {
    const t = this.ctx.t;
    const mem = this.ctx.data.meta.memory;
    const have = this.ctx.save.data.pastShards;
    // 과거의 기억 내용은 미공개 설정이라 비워 둔다
    const cells = pastSlots(mem.pastSlots, have).map((s) => this.cell(s.open, s.open ? t('archive.past.sealed') : '', s.open ? t('archive.past.open', { n: s.index + 1 }) : t('archive.past.locked')));
    return this.section(t('archive.tab.past'), cells, t('archive.past.count', { have: Math.min(have, mem.pastSlots), slots: mem.pastSlots }));
  }

  private presentTab(): HTMLElement {
    const t = this.ctx.t;
    const seen = this.ctx.save.data.cutscenes;
    const wrap = el('div', 'ax-col');
    const groups = new Map<string, HTMLElement[]>();
    const add = (g: string, c: HTMLElement) => (groups.get(g) ?? groups.set(g, []).get(g)!).push(c);
    for (const s of cutsceneSlots(this.ctx.data, { skill: isSkillImplemented, ultimate: isUltimateImplemented })) {
      const saved = s.id ? seen[s.id] : undefined;
      add(
        s.group,
        this.cell(!!saved, t(`archive.group.${s.group}`), !s.id ? t('archive.present.notReady') : saved ? t(s.nameKey) : t('archive.present.unseen'), saved
          ? () => {
              // 저장해 둔 컷인·설명창 그대로 다시 본다 (보관대는 잠깐 숨김)
              this.root.style.display = 'none';
              bus.emit('cutsceneShow', { cut: saved.cut, pages: saved.pages });
            }
          : undefined),
      );
    }
    // 미모사 제미니: 스토리 대화·복선 미니 대사 (본 문장 그대로 다시 본다)
    const said = this.ctx.save.data.gemini;
    for (const s of geminiSlots(this.ctx.data.gemini, this.ctx.data.text)) {
      const saved = said[s.id];
      add(
        'gemini',
        this.cell(!!saved, t('archive.group.gemini'), !s.ready ? t('archive.present.notReady') : saved ? t(s.nameKey) : t('archive.present.unseen'), saved
          ? () => {
              this.root.style.display = 'none';
              bus.emit('storyShow', { lines: storyLines(saved.lines, this.ctx.data.text, t('gemini.speaker')) });
            }
          : undefined),
      );
    }
    wrap.appendChild(el('div', 'ax-note', t('archive.present.hint')));
    for (const [g, cells] of groups) {
      const open = cells.filter((c) => c.classList.contains('open')).length;
      wrap.appendChild(this.section(t(`archive.group.${g}`), cells, `${open}/${cells.length}`));
    }
    return wrap;
  }

  private subjectTab(): HTMLElement {
    const t = this.ctx.t;
    const d = this.ctx.data;
    const save = this.ctx.save.data;
    const wrap = el('div', 'ax-subject');
    // 왼쪽: 직업 목록 (그림 + 이름, 고를 수 있는 직업만 열림)
    const jobs = el('div', 'ax-jobs');
    for (const j of d.jobs.jobs) {
      const b = el('button', `ax-job${j.id === this.job ? ' on' : ''}`) as HTMLButtonElement;
      b.disabled = !j.enabled;
      const face = el('span', 'ax-face');
      applyArtIcon(face, this.ctx, playerArtKey(this.ctx.artLoaded, d.player.spriteKey, j.id, null), d.player.color);
      b.append(face, el('b', '', t(j.nameKey)), el('small', '', j.enabled ? t('upgrade.spent', { n: spentOn(save.upgrades[j.id], d.meta.upgrades) }) : t('archive.subject.locked')));
      b.addEventListener('click', () => {
        this.job = j.id;
        this.render();
      });
      jobs.appendChild(b);
    }
    // 오른쪽: 분류별 강화
    const right = el('div', 'ax-col');
    right.appendChild(el('div', 'ax-note', t('archive.subject.hint')));
    const levels = save.upgrades[this.job];
    for (const cat of ['survival', 'combat', 'supply'] as const) {
      const list = d.meta.upgrades.filter((u) => u.category === cat);
      if (list.length) right.appendChild(this.section(t(`upgrade.category.${cat}`), list.map((u) => this.upgradeRow(u, upgradeLevel(levels, u.id)))));
    }
    const spent = spentOn(levels, d.meta.upgrades);
    const reset = el('button', 'ax-btn ax-reset', t('upgrade.reset', { n: spent })) as HTMLButtonElement;
    reset.disabled = spent === 0;
    reset.addEventListener('click', () => {
      const n = resetUpgrades(save, this.job, d.meta.upgrades);
      this.ctx.save.write();
      bus.emit('toast', { text: t('upgrade.resetDone', { n }) });
      bus.emit('saveChanged', {});
      this.render();
    });
    right.appendChild(reset);
    wrap.append(jobs, right);
    return wrap;
  }

  private upgradeRow(u: UpgradeDef, lv: number): HTMLElement {
    const t = this.ctx.t;
    const save = this.ctx.save.data;
    const max = u.costs.length;
    // 비율 강화는 %로
    const pct = u.kind === 'techDamage' || u.kind === 'magicDamage' || u.kind === 'physicalDamage' || u.kind === 'awakenItemChance';
    const v = (n: number) => String(Math.round(n * (pct ? 100 : 1) * 10) / 10);
    const row = el('div', `ax-up${lv >= max ? ' max' : ''}`);
    const info = el('div', 'ax-up-info');
    info.append(el('b', '', t(`upgrade.${u.kind}`)), el('small', '', t(`upgrade.effect.${u.kind}`, { v: v(u.perLevel) })));
    if (max > 1 && lv > 0) info.append(el('small', 'ax-up-now', t('upgrade.now', { v: v(u.perLevel * lv) })));
    const dots = el('span', 'ax-dots');
    for (let i = 0; i < max; i++) dots.appendChild(el('i', i < lv ? 'on' : ''));
    const cost = nextCost(u, lv);
    const buy = el('button', 'ax-buy', cost === null ? t('upgrade.max') : t('upgrade.buy', { cost })) as HTMLButtonElement;
    buy.disabled = cost === null || save.crystals < cost;
    buy.addEventListener('click', () => {
      if (!buyUpgrade(save, this.job, u)) return;
      this.ctx.save.write();
      bus.emit('saveChanged', {});
      this.render();
    });
    row.append(info, dots, buy);
    return row;
  }

  private hide(): void {
    this.open = false;
    this.root.style.display = 'none';
    this.root.replaceChildren();
  }
}
