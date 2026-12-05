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
  /** 새로 시작하면 진행 중인 런이 사라진다는 확인창 */
  private readonly confirm: HTMLDivElement;
  private readonly foot: HTMLDivElement;

  constructor(private readonly ctx: GameContext) {
    const t = ctx.t;
    this.root = el('div', '');
    this.root.id = 'title-window';
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    // 로고 그림 (헥타르판). 글자 이름은 읽기 도구용
    const logo = el('img', 'tt-logo');
    const setLogo = () => {
      const acro = ctx.save.data.acroCleared;
      logo.src = acro ? 'assets/logo_acro.webp' : 'assets/logo_hectar.webp';
      logo.classList.toggle('acro', acro);
    };
    setLogo();
    logo.alt = `${t('title.logo')} ${t('title.sub')}`;
    this.menu = el('div', 'tt-menu');
    this.hint = el('small', 'tt-hint', t('title.hint'));
    this.confirm = el('div', 'tt-confirm');
    this.foot = el('div', 'tt-foot');
    // 배경 그림(실험실) 위에 훑는 스캔선, 아래쪽 판에 로고·메뉴
    const panel = el('div', 'tt-panel');
    panel.append(logo, this.menu, this.confirm, this.foot, this.hint);
    this.root.append(el('div', 'tt-scan'), panel);
    document.body.appendChild(this.root);
    bus.on('modal', ({ kind }) => {
      this.root.style.display = kind === 'title' ? 'flex' : 'none';
    });
    bus.on('titleShow', ({ items, focus, confirm, foot }) => {
      // 계정을 바꾸면 저장도 바뀐다: 그릴 때마다 로고를 맞춘다
      setLogo();
      this.foot.textContent = foot;
      this.render(items, focus, confirm);
    });
  }

  private render(items: readonly TitleItem[], focus: number, confirm: boolean): void {
    const t = this.ctx.t;
    this.menu.style.display = confirm ? 'none' : '';
    this.confirm.style.display = confirm ? '' : 'none';
    if (confirm) {
      const run = items.find((it) => it.id === 'continue')?.stage;
      const answer = (yes: boolean, key: string) => {
        const b = el('button', 'tt-item', t(key));
        b.addEventListener('click', () => {
          bus.emit('sfx', { id: 'uiClick' });
          bus.emit('titleConfirm', { yes });
        });
        return b;
      };
      this.confirm.replaceChildren(el('p', '', t('title.overwrite', { stage: run ? `${run.chapter}-${run.stage}` : '' })), answer(true, 'title.overwriteYes'), answer(false, 'title.overwriteNo'));
    }
    this.menu.replaceChildren(
      ...items.map((it, i) => {
        const b = el('button', `tt-item${i === focus ? ' focus' : ''}`, t(it.id === 'account' && it.name ? 'title.logout' : `title.${it.id}`));
        b.disabled = !it.enabled;
        // 이어하기는 이어할 스테이지, 로그아웃은 계정 이름
        if (it.name) b.append(el('small', '', it.name));
        if (it.stage) b.append(el('small', '', `${it.stage.chapter}-${it.stage.stage}`));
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
