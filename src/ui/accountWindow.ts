/**
 * 로그인·가입 창 (DOM, 시작창에서 연다). 아이디·비밀번호를 받아 계정 동기화(AccountSync)에 넘긴다.
 * 게스트 진행이 있는 채로 빈 계정에 들어가면 옮길지 묻는다. 글자를 치는 창이라 Esc·Enter는 여기서 직접 받는다.
 */
import type { GameContext } from '../core/context';
import { bus } from '../core/events';
import { el } from './dom';

export class AccountWindow {
  private readonly root: HTMLDivElement;
  private readonly form: HTMLFormElement;
  private readonly name: HTMLInputElement;
  private readonly password: HTMLInputElement;
  private readonly msg: HTMLParagraphElement;
  private readonly importBox: HTMLDivElement;
  private readonly buttons: HTMLButtonElement[] = [];
  private busy = false;

  constructor(private readonly ctx: GameContext) {
    const t = ctx.t;
    this.root = el('div', '');
    this.root.id = 'account-window';
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    const box = el('div', 'aw-box');

    this.form = el('form', 'aw-form');
    const field = (labelKey: string, input: HTMLInputElement) => {
      const row = el('label', 'aw-field');
      row.append(el('span', '', t(labelKey)), input);
      return row;
    };
    this.name = el('input', '');
    this.name.autocomplete = 'username';
    this.name.maxLength = 12;
    this.name.spellcheck = false;
    this.name.autocapitalize = 'off';
    this.password = el('input', '');
    this.password.type = 'password';
    this.password.autocomplete = 'current-password';
    this.password.maxLength = 64;
    this.msg = el('p', 'aw-msg');
    const button = (key: string, onClick: () => void, type: 'submit' | 'button' = 'button') => {
      const b = el('button', 'aw-btn', t(key));
      b.type = type;
      if (type === 'button') b.addEventListener('click', onClick);
      this.buttons.push(b);
      return b;
    };
    const actions = el('div', 'aw-actions');
    actions.append(
      button('account.login', () => {}, 'submit'),
      button('account.signup', () => void this.submit(true)),
      button('account.close', () => this.close()),
    );
    this.form.append(el('b', '', t('account.title')), field('account.name', this.name), field('account.password', this.password), this.msg, actions, el('small', 'aw-note', t('account.note')));
    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      void this.submit(false);
    });

    // 빈 계정에 게스트 진행을 옮길지
    this.importBox = el('div', 'aw-import');
    const yes = el('button', 'aw-btn', t('account.importYes'));
    yes.type = 'button';
    yes.addEventListener('click', () => this.answerImport(true));
    const no = el('button', 'aw-btn', t('account.importNo'));
    no.type = 'button';
    no.addEventListener('click', () => this.answerImport(false));
    const row = el('div', 'aw-actions');
    row.append(yes, no);
    this.importBox.append(el('p', '', t('account.importAsk')), row);

    box.append(this.form, this.importBox);
    this.root.appendChild(box);
    document.body.appendChild(this.root);
    this.root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (this.importBox.style.display !== 'none') this.answerImport(false, true);
        else this.close();
      }
    });
    bus.on('modal', ({ kind }) => {
      const open = kind === 'account';
      this.root.style.display = open ? 'flex' : 'none';
      if (open) this.reset();
    });
  }

  private reset(): void {
    this.form.style.display = '';
    this.importBox.style.display = 'none';
    this.password.value = '';
    this.setBusy(false);
    this.msg.textContent = '';
    this.name.focus();
  }

  private setBusy(b: boolean): void {
    this.busy = b;
    for (const x of this.buttons) x.disabled = b;
  }

  private async submit(signup: boolean): Promise<void> {
    if (this.busy) return;
    bus.emit('sfx', { id: 'uiClick' });
    this.setBusy(true);
    this.msg.textContent = this.ctx.t('account.working');
    const r = await this.ctx.account.login(this.name.value.trim(), this.password.value, signup);
    this.setBusy(false);
    if (!r.ok) {
      this.msg.textContent = this.ctx.t(`account.error.${r.error}`, { sec: r.retrySec ?? 0 });
      return;
    }
    this.password.value = '';
    if (r.needsImport) {
      this.form.style.display = 'none';
      this.importBox.style.display = '';
      return;
    }
    this.done();
  }

  /** cancel: Esc로 닫음 = 로그인 취소 */
  private answerImport(yes: boolean, cancel = false): void {
    bus.emit('sfx', { id: 'uiClick' });
    if (cancel) {
      this.ctx.account.cancelLogin();
      return this.close();
    }
    this.ctx.account.finishLogin(yes);
    this.done();
  }

  private done(): void {
    bus.emit('toast', { text: this.ctx.t('account.welcome', { name: this.ctx.account.info?.name ?? '' }) });
    this.close();
  }

  private close(): void {
    if (this.busy) return;
    bus.emit('accountClose', {});
  }
}
