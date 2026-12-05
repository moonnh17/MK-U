/**
 * 일시정지 창 (DOM): 계속하기 / 소리 켜기·끄기. 런 중 일시정지(Esc·모바일 일시정지 버튼)로 열린다.
 */
import type { GameContext } from '../core/context';
import { bus } from '../core/events';

export class PauseWindow {
  private readonly root: HTMLDivElement;
  private readonly sound: HTMLButtonElement;
  private fx!: HTMLButtonElement;
  private readonly hint: HTMLElement;
  private readonly title: HTMLElement;
  private readonly resume: HTMLButtonElement;
  /** 시작창에서 연 설정 창 (제목·닫기 문구만 다르다) */
  private settings = false;
  private readonly sliders: (() => void)[] = [];

  constructor(private readonly ctx: GameContext) {
    const t = ctx.t;
    this.root = document.createElement('div');
    this.root.id = 'pause-window';
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    const box = document.createElement('div');
    box.className = 'pw-box';
    const title = document.createElement('b');
    this.title = title;
    const resume = document.createElement('button');
    this.resume = resume;
    resume.addEventListener('click', () => {
      bus.emit('sfx', { id: 'uiClick' });
      bus.emit('pauseResume', {});
    });
    this.sound = document.createElement('button');
    this.sound.addEventListener('click', () => {
      bus.emit('muteToggle', {});
      bus.emit('sfx', { id: 'uiClick' });
    });
    const slider = (labelKey: string, read: () => number, write: (v: number) => void) => {
      const row = document.createElement('label');
      row.className = 'pw-volume';
      const name = document.createElement('span');
      name.textContent = t(labelKey);
      const input = document.createElement('input');
      input.type = 'range';
      input.min = '0';
      input.max = '100';
      input.addEventListener('input', () => {
        write(Number(input.value) / 100);
        ctx.save.write();
        bus.emit('volumeChanged', {});
      });
      // 효과음은 놓을 때 한 번 들려준다
      input.addEventListener('change', () => bus.emit('sfx', { id: 'uiClick' }));
      row.append(name, input);
      this.sliders.push(() => {
        input.value = String(Math.round(read() * 100));
      });
      return row;
    };
    const music = slider('pause.music', () => ctx.save.data.musicVolume, (v) => {
      ctx.save.data.musicVolume = v;
    });
    const sfx = slider('pause.sfx', () => ctx.save.data.sfxVolume, (v) => {
      ctx.save.data.sfxVolume = v;
    });
    // 화면 효과 약하게 (헥타르 미모사 연산 오류 등 점멸·글리치)
    this.fx = document.createElement('button');
    this.fx.addEventListener('click', () => {
      ctx.save.data.reduceFx = !ctx.save.data.reduceFx;
      ctx.save.write();
      bus.emit('sfx', { id: 'uiClick' });
      this.refresh();
    });
    const hint = document.createElement('small');
    hint.textContent = t('pause.hint');
    this.hint = hint;
    box.append(title, resume, this.sound, music, sfx, this.fx, hint);
    this.root.appendChild(box);
    document.body.appendChild(this.root);
    bus.on('modal', ({ kind }) => {
      const open = kind === 'pause' || kind === 'settings';
      this.root.style.display = open ? 'flex' : 'none';
      if (!open) return;
      this.settings = kind === 'settings';
      this.refresh();
    });
    bus.on('muteChanged', () => this.refresh());
  }

  private refresh(): void {
    this.title.textContent = this.ctx.t(this.settings ? 'title.settings' : 'pause.title');
    this.resume.textContent = this.ctx.t(this.settings ? 'title.close' : 'pause.resume');
    this.hint.textContent = this.ctx.t(this.settings ? 'title.settingsHint' : 'pause.hint');
    this.sound.textContent = this.ctx.t(this.ctx.save.data.muted ? 'pause.soundOff' : 'pause.soundOn');
    this.fx.textContent = this.ctx.t(this.ctx.save.data.reduceFx ? 'pause.fxReduced' : 'pause.fxNormal');
    for (const s of this.sliders) s();
    // 키보드 안내는 PC에서만
    this.hint.style.display = this.ctx.uiMode === 'mobile' ? 'none' : '';
  }
}
