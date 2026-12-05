/**
 * 시작창 (DOM): 로고 + 메뉴(게임 시작·이어하기·도감·설정·로그인) + 저장 안내.
 * 고르기·확인 입력은 TitleScene이 명령으로 받아 titleShow로 다시 그리게 한다. 여기서는 클릭만 받는다.
 */
import type { GameContext } from '../core/context';
import { bus } from '../core/events';
import type { TitleItem } from '../systems/title';
import { el } from './dom';

export class TitleWindow {
  private readonly root: HTMLDivElement;
  private readonly menu: HTMLDivElement;
  private readonly hint: HTMLElement;

  constructor(private readonly ctx: GameContext) {
    const t = ctx.t;
    this.root = el('div', '');
    this.root.id = 'title-window';
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    const logo = el('div', 'tt-logo');
    logo.append(el('b', '', t('title.logo')), el('span', '', t('title.sub')));
    this.menu = el('div', 'tt-menu');
    this.hint = el('small', 'tt-hint', t('title.hint'));
    this.root.append(logo, this.menu, el('div', 'tt-foot', t('title.guest')), this.hint);
    document.body.appendChild(this.root);
    bus.on('modal', ({ kind }) => {
      this.root.style.display = kind === 'title' ? 'flex' : 'none';
    });
    bus.on('titleShow', ({ items, focus }) => this.render(items, focus));
  }

  private render(items: readonly TitleItem[], focus: number): void {
    const t = this.ctx.t;
    this.menu.replaceChildren(
      ...items.map((it, i) => {
        const b = el('button', `tt-item${i === focus ? ' focus' : ''}`, t(`title.${it.id}`));
        b.disabled = !it.enabled;
        // 아직 없는 기능은 흐리게 + '준비 중'
        if (!it.enabled) b.append(el('small', '', t('title.soon')));
        b.addEventListener('click', () => {
          bus.emit('sfx', { id: 'uiClick' });
          bus.emit('titleAction', { id: it.id });
        });
        return b;
      }),
    );
    // 키보드 안내는 PC에서만
    this.hint.style.display = this.ctx.uiMode === 'mobile' ? 'none' : '';
  }
}
