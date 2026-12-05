/**
 * 클리어 일러스트 (DOM): 게임을 멈춘 채 그림 한 장을 화면 가득 보여 준다.
 * 본편 클리어(엔딩 대화 뒤) · 오버플로우 아크로 미모사 처치(처치 대화 뒤). 클릭·Enter·Space·Esc로 닫으면 illustDone.
 */
import type { GameContext } from '../core/context';
import { bus } from '../core/events';
import { el } from './dom';

/** 뜨자마자 누른 키(대화를 넘기던 입력)로 바로 닫히지 않게 */
const CLOSE_GUARD_MS = 900;
const CLOSE_KEYS = new Set(['Enter', 'NumpadEnter', 'Space', 'Escape']);

export class IllustWindow {
  private readonly root: HTMLDivElement;
  private readonly img: HTMLImageElement;
  private open = false;
  private shownAt = 0;

  constructor(ctx: GameContext) {
    this.root = el('div', '');
    this.root.id = 'illust-window';
    this.img = el('img', 'iw-img');
    this.img.alt = '';
    this.root.append(this.img, el('small', 'iw-hint', ctx.t('illust.hint')));
    document.body.appendChild(this.root);
    this.root.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      this.close();
    });
    window.addEventListener(
      'keydown',
      (e) => {
        if (!this.open) return;
        // 게임 조작으로 새지 않게
        e.stopPropagation();
        if (CLOSE_KEYS.has(e.code)) {
          e.preventDefault();
          this.close();
        }
      },
      true,
    );
    bus.on('illustShow', ({ src }) => {
      this.img.src = src;
      this.open = true;
      this.shownAt = performance.now();
      this.root.classList.remove('show');
      this.root.style.display = 'flex';
      // 다음 프레임에 페이드인
      requestAnimationFrame(() => this.root.classList.add('show'));
    });
    bus.on('modal', ({ kind }) => {
      if (kind !== 'illust') this.hide();
    });
  }

  private close(): void {
    if (!this.open || performance.now() - this.shownAt < CLOSE_GUARD_MS) return;
    bus.emit('sfx', { id: 'uiClick' });
    this.hide();
    bus.emit('illustDone', {});
  }

  private hide(): void {
    this.open = false;
    this.root.style.display = 'none';
    this.root.classList.remove('show');
  }
}
