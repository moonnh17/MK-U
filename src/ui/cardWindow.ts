/**
 * 카드 선택창 (DOM). 게임이 멈춘 동안 화면 위에 뜬다.
 * PC: 카드 3장 가로, 클릭하면 바로 고른다(1/2/3 키는 RunScene이 명령으로 받는다).
 * 모바일: 카드 3장 세로, 탭으로 고른 뒤 '확정'(오터치 방지).
 * 카드: 등급 색 띠(종류·등급) → 빛나는 아이콘 칸 → 이름·레벨 칩 → 태그 → 설명(숫자 강조) → 보상.
 * 전설·유니크는 테두리에서 불꽃이, 신화는 빛줄기가 (도감과 같은 꾸밈).
 */
import { applyArtIcon } from './artIcon';
import type { GameContext } from '../core/context';
import { bus } from '../core/events';
import type { AnyCard } from '../systems/cards';
import { describeCard, type CardView } from './cardView';

const SPARKS = 9;
const PATH_MOTES = 18;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

/** 설명 문구의 숫자(±, %, ×, 초 포함)를 굵게: 글자는 textContent로만 넣어 HTML이 섞이지 않게 */
export function emphasizeNumbers(target: HTMLElement, text: string): void {
  const re = /[+\-−×]?\d+(?:\.\d+)?(?:%|초)?/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index! > last) target.append(text.slice(last, m.index));
    target.append(el('b', 'cw-num', m[0]));
    last = m.index! + m[0].length;
  }
  if (last < text.length) target.append(text.slice(last));
}

/** 등급 꾸밈: 불꽃(전설·유니크) 또는 빛줄기(신화) */
function gradeFx(card: HTMLElement, fx: CardView['fx']): void {
  if (!fx) return;
  if (fx === 'mythic') {
    card.classList.add('fx-mythic');
    card.appendChild(el('span', 'cw-rays'));
    return;
  }
  card.classList.add('fx-spark');
  const box = el('span', 'cw-fx');
  // 위치·박자는 번호로 정한다 (꾸밈이라 시드 RNG를 쓰지 않아도 매번 같게)
  for (let k = 0; k < SPARKS; k++) {
    const sp = el('i', 'cw-spark');
    const side = k % 3;
    sp.style.left = side === 0 ? '0%' : side === 1 ? '100%' : `${(k * 37) % 100}%`;
    sp.style.bottom = side === 2 ? '0%' : `${(k * 29) % 90}%`;
    sp.style.animationDelay = `${((k * 0.37) % 1.6).toFixed(2)}s`;
    sp.style.setProperty('--drift', `${side === 0 ? -5 : side === 1 ? 5 : 0}px`);
    box.appendChild(sp);
  }
  card.appendChild(box);
}

/** 각성자의 길 카드: 흰 번쩍임 + 위로 흩날리는 빛 가루 */
function pathFx(card: HTMLElement): void {
  card.classList.add('path');
  card.appendChild(el('span', 'cw-path-flash'));
  const box = el('span', 'cw-fx');
  for (let k = 0; k < PATH_MOTES; k++) {
    const m = el('i', 'cw-mote');
    m.style.left = `${(k * 41 + 7) % 100}%`;
    m.style.top = `${(k * 23 + 30) % 100}%`;
    m.style.animationDelay = `${((k * 0.29) % 2.2).toFixed(2)}s`;
    m.style.setProperty('--drift', `${((k * 13) % 21) - 10}px`);
    box.appendChild(m);
  }
  card.appendChild(box);
}

export class CardWindow {
  private readonly root: HTMLDivElement;
  private selected = -1;

  constructor(private readonly ctx: GameContext) {
    this.root = document.createElement('div');
    this.root.id = 'card-window';
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    document.body.appendChild(this.root);
    bus.on('cardsShow', ({ titleKey, cards, reroll }) => this.show(titleKey, cards, reroll));
    bus.on('modal', ({ kind }) => {
      if (kind !== 'cards') this.hide();
    });
  }

  private card(v: CardView, i: number, mobile: boolean): HTMLElement {
    const t = this.ctx.t;
    const c = el('div', 'cw-card');
    c.style.setProperty('--accent', v.accent);
    c.style.setProperty('--i', String(i));
    gradeFx(c, v.fx);
    if (v.path) pathFx(c);

    // 띠: [1] 종류 · 계열 ········ 등급
    const band = el('div', 'cw-band');
    if (!mobile) band.append(el('span', 'cw-key', String(i + 1)));
    band.append(el('span', 'cw-kind', [v.kindLabel, v.school].filter(Boolean).join(' · ')));
    if (v.gradeLabel) band.append(el('span', 'cw-grade', v.gradeLabel));

    const hero = el('div', 'cw-hero');
    const art = el('span', '');
    if (v.icon && (applyArtIcon(art, this.ctx, v.icon.key, v.icon.color) || !v.icon.artOnly)) hero.appendChild(art);
    else hero.classList.add('empty');

    const name = el('div', 'cw-name', v.name);
    const sub = v.subName ? el('div', 'cw-sub', v.subName) : null;
    const level = v.levelText ? el('span', 'cw-level', v.levelText) : null;
    const badges = el('div', 'cw-badges');
    for (const b of v.badges) {
      const s = el('span', '', t(b.nameKey));
      s.style.setProperty('--tag', b.color);
      badges.appendChild(s);
    }

    const desc = el('div', 'cw-desc');
    emphasizeNumbers(desc, v.desc);
    if (v.imprint) {
      const im = el('div', 'cw-imprint');
      emphasizeNumbers(im, v.imprint);
      desc.append(im);
    }
    if (v.flavor) desc.append(el('div', 'cw-flavor', v.flavor));
    if (v.awaken) {
      c.classList.add('awaken');
      desc.prepend(el('div', 'cw-awaken', v.awaken));
    }
    const reward = v.reward ? el('div', 'cw-reward', v.reward) : null;

    if (mobile) {
      // 가로 화면은 높이가 낮아 한 장을 두 칸으로: [아이콘 · 이름·레벨] [띠·태그 / 설명]
      const left = el('div', 'cw-left');
      const lt = el('div', 'cw-left-text');
      lt.append(name, ...(sub ? [sub] : []), ...(level ? [level] : []));
      left.append(hero, lt);
      const right = el('div', 'cw-right');
      right.append(band, ...(v.badges.length ? [badges] : []), desc, ...(reward ? [reward] : []));
      c.append(left, right);
    } else {
      const title = el('div', 'cw-title');
      title.append(name, ...(sub ? [sub] : []), ...(level ? [level] : []));
      c.append(band, hero, title, ...(v.badges.length ? [badges] : []), el('div', 'cw-rule'), desc, ...(reward ? [reward] : []));
    }
    return c;
  }

  private show(titleKey: string, cards: AnyCard[], reroll: { cost: number; enabled: boolean; used: boolean } | null): void {
    const t = this.ctx.t;
    const player = this.ctx.session?.player;
    if (!player) return;
    const mobile = this.ctx.uiMode === 'mobile';
    this.selected = -1;
    this.root.className = mobile ? 'mobile' : 'pc';
    this.root.replaceChildren();

    const head = el('div', 'cw-head');
    head.append(el('b', '', t(titleKey)), el('small', '', t(mobile ? 'card.hint.mobile' : 'card.hint.pc')));
    this.root.appendChild(head);

    const list = el('div', 'cw-list');
    list.classList.toggle('four', cards.length >= 4);
    const confirm = el('button', 'cw-confirm', t('card.confirm'));
    confirm.disabled = true;
    confirm.addEventListener('click', () => {
      if (this.selected >= 0) bus.emit('cardPick', { index: this.selected });
    });

    cards.forEach((card, i) => {
      const c = this.card(describeCard(card, player, this.ctx), i, mobile);
      c.addEventListener('click', () => {
        if (!mobile) {
          bus.emit('cardPick', { index: i });
          return;
        }
        this.selected = i;
        for (const x of list.children) x.classList.toggle('selected', x === c);
        confirm.disabled = false;
      });
      list.appendChild(c);
    });
    this.root.appendChild(list);
    const bar = el('div', 'cw-bar');
    // 리롤: 카드창마다 1회, 코인 (아이템 선택 카드에는 없다)
    if (reroll) {
      const rr = el('button', 'cw-reroll', reroll.used ? t('card.rerollUsed') : t('card.reroll', { cost: reroll.cost }));
      rr.disabled = !reroll.enabled;
      rr.addEventListener('click', () => bus.emit('cardReroll', {}));
      bar.appendChild(rr);
    }
    if (mobile) bar.appendChild(confirm);
    this.root.appendChild(bar);
    this.root.style.display = 'flex';
  }

  private hide(): void {
    this.root.style.display = 'none';
    this.root.replaceChildren();
  }
}
