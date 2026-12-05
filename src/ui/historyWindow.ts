/**
 * 관측 기록 (DOM). 실험장 관측창을 조사하면 열린다 (끝난 런이 하나라도 있을 때).
 * 위: 판 수·클리어·누적 처치·최고 도달, 아래: 최근 런부터 한 줄씩.
 */
import type { GameContext } from '../core/context';
import { bus } from '../core/events';
import type { RunHistoryEntry } from '../core/save';
import { playerArtKey } from '../systems/art';
import { formatPlayTime } from '../systems/runRecord';
import { applyArtIcon } from './artIcon';
import { el } from './dom';

/** 본편 기록 중 가장 멀리 간 스테이지 */
export function bestReached(list: readonly RunHistoryEntry[]): { chapter: number; stage: number } | null {
  let best: { chapter: number; stage: number } | null = null;
  for (const h of list) {
    if (h.overflow) continue;
    if (!best || h.chapter > best.chapter || (h.chapter === best.chapter && h.stage > best.stage)) best = { chapter: h.chapter, stage: h.stage };
  }
  return best;
}

export class HistoryWindow {
  private readonly root: HTMLDivElement;

  constructor(private readonly ctx: GameContext) {
    this.root = document.createElement('div');
    this.root.id = 'history-window';
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    document.body.appendChild(this.root);
    bus.on('historyShow', () => this.render());
    bus.on('modal', ({ kind }) => {
      if (kind !== 'history') this.root.style.display = 'none';
    });
  }

  private render(): void {
    const t = this.ctx.t;
    const d = this.ctx.data;
    const list = this.ctx.save.data.history;
    this.root.className = this.ctx.uiMode;
    this.root.replaceChildren();
    const frame = el('div', 'hw-frame');

    const head = el('div', 'hw-head');
    const close = el('button', 'hw-btn', t('history.close'));
    close.addEventListener('click', () => bus.emit('historyClose', {}));
    head.append(el('b', 'hw-title', t('history.title')), close);

    const best = bestReached(list);
    const ob = this.ctx.save.data.overflowBest;
    const stat = (label: string, value: string) => {
      const x = el('div', 'hw-stat');
      x.append(el('b', '', value), el('span', '', label));
      return x;
    };
    const stats = el('div', 'hw-stats');
    stats.append(
      stat(t('history.stat.runs'), String(list.length)),
      stat(t('history.stat.clears'), String(list.filter((h) => h.cleared).length)),
      stat(t('history.stat.kills'), String(list.reduce((n, h) => n + h.kills, 0))),
      stat(t('history.stat.best'), best ? `${best.chapter}-${best.stage}` : '-'),
    );
    if (ob) stats.append(stat(t('history.stat.overflowBest'), `${ob.chapter}-${ob.stage}`));

    const rows = el('div', 'hw-rows');
    for (const h of list) {
      const job = d.jobs.jobs.find((j) => j.id === h.job);
      const adv = job?.advancements.find((a) => a.id === h.advancement);
      const row = el('div', `hw-row${h.cleared ? ' clear' : ''}${h.overflow ? ' overflow' : ''}`);
      const face = el('span', 'hw-face');
      applyArtIcon(face, this.ctx, playerArtKey(this.ctx.artLoaded, d.player.spriteKey, h.job, h.advancement), d.player.color);
      const who = el('div', 'hw-who');
      who.append(el('b', '', job ? t(job.nameKey) : h.job), el('small', '', adv ? t(adv.nameKey) : t('settlement.noAdv')));
      const mode = el('span', 'hw-mode', t(h.overflow ? 'history.mode.overflow' : 'history.mode.story'));
      const result = el('span', 'hw-result', t(h.cleared ? 'history.result.clear' : 'history.result.dead', { chapter: h.chapter, stage: h.stage }));
      const nums = el('span', 'hw-nums', t('history.nums', { time: formatPlayTime(h.playSec), kills: h.kills, bosses: h.bossKills, crystals: h.crystals }));
      const when = el('small', 'hw-when', h.at ? new Date(h.at).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
      row.append(face, who, mode, result, nums, when);
      rows.appendChild(row);
    }

    frame.append(head, stats, rows);
    this.root.appendChild(frame);
    this.root.style.display = 'flex';
  }
}
