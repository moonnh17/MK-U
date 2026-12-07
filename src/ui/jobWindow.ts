/**
 * 직업 선택 장치 창 (DOM). 직업마다 큰 스프라이트(일러스트 카드)·스탯·전직 갈래를 보여 준다. 잠긴 직업은 흐리게.
 * PC: 클릭 또는 1/2/3, Esc로 닫기. 모바일: 탭.
 */
import type { GameContext } from '../core/context';
import { bus } from '../core/events';
import { jobChoices } from '../systems/lab';
import { playerArtKey } from '../systems/art';
import { applyArtIcon } from './artIcon';
import { el } from './dom';

export class JobWindow {
  private readonly root: HTMLDivElement;

  constructor(private readonly ctx: GameContext) {
    this.root = document.createElement('div');
    this.root.id = 'job-window';
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    document.body.appendChild(this.root);
    bus.on('jobWindowShow', ({ selected }) => this.show(selected));
    bus.on('modal', ({ kind }) => {
      if (kind !== 'job') this.hide();
    });
  }

  private show(selected: string | null): void {
    const t = this.ctx.t;
    const mobile = this.ctx.uiMode === 'mobile';
    this.root.className = mobile ? 'mobile' : 'pc';
    this.root.replaceChildren();

    const head = document.createElement('div');
    head.className = 'cw-head';
    head.innerHTML = '<b></b><small></small>';
    head.querySelector('b')!.textContent = t('job.title');
    head.querySelector('small')!.textContent = t(mobile ? 'job.hint.mobile' : 'job.hint.pc');

    // 직업마다 일러스트처럼: 빛 기둥 위에 선 큰 스프라이트, 스탯 막대, 전직 두 갈래
    const d = this.ctx.data;
    const list = el('div', 'jw-list');
    const statMax = Math.max(...d.jobs.jobs.flatMap((j) => [d.player.maxHp + j.stats.maxHp, d.player.sanity.base + j.stats.sanity, d.player.energy.max + j.stats.energy]));
    jobChoices(d.jobs.jobs).forEach((j, i) => {
      const def = d.jobs.jobs.find((x) => x.id === j.id)!;
      const [a, b] = def.advancements;
      const card = el('div', `jw-card${j.enabled ? '' : ' locked'}${j.id === selected ? ' selected' : ''}`);
      card.style.setProperty('--c1', a?.color ?? '#7ae0e0');
      card.style.setProperty('--c2', b?.color ?? a?.color ?? '#7ae0e0');
      card.style.setProperty('--i', String(i));
      const hero = el('div', 'jw-hero');
      const art = el('span', 'jw-art');
      applyArtIcon(art, this.ctx, playerArtKey(this.ctx.artLoaded, d.player.spriteKey, j.id, null), d.player.color);
      hero.append(el('i', 'jw-rays'), el('i', 'jw-ring'), art);
      if (!mobile) hero.append(el('span', 'jw-key', String(i + 1)));
      if (j.id === selected) hero.append(el('span', 'jw-tag', t('job.selected')));
      else if (!j.enabled) hero.append(el('span', 'jw-tag', t('job.locked')));
      const stats = el('div', 'jw-stats');
      for (const [k, v] of [
        ['codex.stat.hp', d.player.maxHp + def.stats.maxHp],
        ['codex.stat.sanity', d.player.sanity.base + def.stats.sanity],
        ['codex.stat.energy', d.player.energy.max + def.stats.energy],
      ] as const) {
        const row = el('div', `jw-stat ${k.split('.').pop()}`);
        const bar = el('i', '');
        bar.style.setProperty('--p', `${(v / statMax) * 100}%`);
        row.append(el('span', '', t(k)), bar, el('b', '', String(v)));
        stats.appendChild(row);
      }
      const advs = el('div', 'jw-advs');
      for (const ad of def.advancements) {
        const chip = el('div', 'jw-adv');
        chip.style.setProperty('--c', ad.color);
        const face = el('span', 'jw-adv-face');
        applyArtIcon(face, this.ctx, playerArtKey(this.ctx.artLoaded, d.player.spriteKey, j.id, ad.id), ad.color);
        chip.append(face, el('span', '', t(ad.nameKey)));
        advs.appendChild(chip);
      }
      card.append(hero, el('div', 'jw-name', t(j.nameKey)), stats, el('small', 'jw-advlabel', t('job.advLabel')), advs);
      if (j.enabled) card.addEventListener('click', () => bus.emit('labJobPicked', { jobId: j.id }));
      list.appendChild(card);
    });

    const close = document.createElement('button');
    close.className = 'cw-reroll';
    close.textContent = t('job.close');
    close.addEventListener('click', () => bus.emit('jobWindowClose', {}));
    this.root.append(head, list, close);
    this.root.style.display = 'flex';
  }

  private hide(): void {
    this.root.style.display = 'none';
    this.root.replaceChildren();
  }
}
