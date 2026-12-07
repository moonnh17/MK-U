/**
 * 캐릭터 정보창 (DOM). 열려 있는 동안 게임은 멈춘다. 실험 기록 단말처럼 한 화면에 모은다.
 * 왼쪽: 캐릭터(모습·체력·정신력·에너지·무기·버프) / 오른쪽: 스킬(장착 칸 + 패시브 + 궁극기 + 보관), 아이템.
 * 설명: 스킬·궁극기·아이템을 누르면 그 옆에 설명 카드가 뜬다(다시 누르거나 바깥을 누르면 닫힘, 모바일은 아래에서).
 * 스킬 교체: 끌어다 놓기(PC) 또는 스킬 탭 → 칸 탭. 모바일은 화면이 낮아 세 칸을 탭으로 나눈다.
 */
import { hackCost, hackMaxed, pathLevelText, type PathState } from '../systems/paths';
import { applyArtIcon } from './artIcon';
import { imprintText, skillTextValues } from './skillText';
import { activeImprint } from '../systems/magiMage';
import type { GameContext } from '../core/context';
import { buffText } from '../core/session';
import { bus } from '../core/events';
import { conversionLines } from './cutscenePages';
import { playerArtKey, artKeys } from '../systems/art';
import { weaponInfoLines } from './weaponInfo';
import { findSkill, skillValues, ownedMasteries, storedSkills } from '../systems/skills';
import { skillTags, tagBadges } from '../systems/tags';
import { emptyHanded, type WeaponItem } from '../systems/weapons';
import type { TagId } from '../types/data';
import { itemDescText } from './itemCard';

type Target = number | 'passive';
type Tab = 'character' | 'skill' | 'items';

const DRAG_START_PX = 6;

export class InventoryWindow {
  private readonly root: HTMLDivElement;
  private readonly notice: HTMLDivElement;
  private open = false;
  private selected: string | null = null;
  /** 설명 카드에 보이는 것 (스킬 id, 'ultimate', 'item:<id>'). null이면 닫힘 */
  private detailId: string | null = null;
  /** 누르면 뜨는 설명 카드 */
  private pop: HTMLDivElement | null = null;
  private drag: { id: string; x: number; y: number; ghost: HTMLDivElement | null } | null = null;
  private noticeTimer = 0;
  private tab: Tab = 'character';

  constructor(private readonly ctx: GameContext) {
    this.root = document.createElement('div');
    this.root.id = 'inventory-window';
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.root.addEventListener('pointermove', (e) => this.onMove(e));
    this.root.addEventListener('pointerup', (e) => this.onUp(e));
    // 설명 카드 바깥(다른 칸이 아닌 곳)을 누르면 닫는다
    this.root.addEventListener('click', (e) => {
      const el = e.target as HTMLElement;
      if (!el.closest('.iw-pop, [data-detail]')) this.hideDetail();
    });
    this.root.addEventListener('scroll', () => this.hideDetail(), true);
    document.body.appendChild(this.root);

    this.notice = document.createElement('div');
    this.notice.id = 'stored-notice';
    this.notice.addEventListener('pointerdown', (e) => e.stopPropagation());
    document.body.appendChild(this.notice);

    bus.on('modal', ({ kind }) => {
      this.open = kind === 'inventory';
      this.selected = null;
      this.detailId = null;
      if (this.open) {
        this.notice.style.display = 'none';
        this.render();
      }
      this.root.style.display = this.open ? 'flex' : 'none';
    });
    bus.on('inventoryChanged', () => {
      if (this.open) this.render();
    });
    bus.on('storedNotice', ({ skillId }) => this.showNotice(skillId));
  }

  private render(): void {
    const t = this.ctx.t;
    const p = this.ctx.session?.player;
    if (!p) return;
    const mobile = this.ctx.uiMode === 'mobile';
    this.root.className = this.ctx.uiMode;
    this.root.replaceChildren();

    const head = document.createElement('div');
    head.className = 'iw-head';
    const titleBox = document.createElement('div');
    titleBox.className = 'iw-titlebox';
    const tag = document.createElement('small');
    tag.textContent = t('inventory.fileTag');
    const title = document.createElement('b');
    title.textContent = t('inventory.character');
    titleBox.append(tag, title);
    const close = document.createElement('button');
    close.className = 'iw-close';
    close.textContent = t('inventory.close');
    close.addEventListener('click', () => bus.emit('inventoryCloseRequest', {}));
    head.appendChild(titleBox);
    if (mobile) {
      const tabs = document.createElement('div');
      tabs.className = 'iw-tabs';
      for (const id of ['character', 'skill', 'items'] as const) {
        const b = document.createElement('button');
        b.textContent = t(`inventory.tab.${id}`);
        b.classList.toggle('on', this.tab === id);
        b.addEventListener('click', () => {
          this.tab = id;
          this.selected = null;
          this.render();
        });
        tabs.appendChild(b);
      }
      head.appendChild(tabs);
    }
    // 오버플로우: 실험 기록 창으로
    if (p.overflow) {
      const log = document.createElement('button');
      log.className = 'iw-olog';
      log.textContent = t('olog.open');
      log.addEventListener('click', () => bus.emit('overflowLogRequest', { open: true }));
      head.appendChild(log);
    }
    head.appendChild(close);

    const body = document.createElement('div');
    body.className = 'iw-sheet';
    if (mobile) {
      if (this.tab === 'character') body.append(this.characterPanel());
      else if (this.tab === 'skill') body.append(this.skillPanel());
      else body.append(this.itemPanel());
    } else {
      const right = document.createElement('div');
      right.className = 'iw-col iw-col-right';
      right.append(this.skillPanel(), this.itemPanel());
      body.append(this.characterPanel(), right);
    }
    this.pop = document.createElement('div');
    this.pop.className = 'iw-pop';
    this.root.append(head, body, this.pop);
    this.refreshDetail();
  }

  /** 섹션 하나: 번호 · 제목 머리줄, 모서리 브래킷 */
  private panel(titleText: string, cls: string, no: number): HTMLDivElement {
    const el = document.createElement('div');
    el.className = `iw-panel ${cls}`;
    const h = document.createElement('div');
    h.className = 'iw-panel-title';
    const n = document.createElement('i');
    n.textContent = String(no).padStart(2, '0');
    const s = document.createElement('span');
    s.textContent = titleText;
    h.append(n, s);
    el.appendChild(h);
    return el;
  }

  /** 체력·정신력·에너지 막대 */
  private meter(label: string, value: number, max: number, color: string): HTMLDivElement {
    const row = document.createElement('div');
    row.className = 'iw-meter';
    const name = document.createElement('span');
    name.textContent = label;
    const track = document.createElement('div');
    track.className = 'iw-meter-track';
    const fill = document.createElement('i');
    fill.style.width = `${max > 0 ? Math.min(100, (value / max) * 100) : 0}%`;
    fill.style.background = color;
    fill.style.color = color;
    track.appendChild(fill);
    const num = document.createElement('b');
    num.textContent = `${Math.ceil(value)} / ${Math.round(max)}`;
    row.append(name, track, num);
    return row;
  }

  /** 왼쪽: 캐릭터 모습과 상태, 무기 */
  private characterPanel(): HTMLDivElement {
    const t = this.ctx.t;
    const d = this.ctx.data;
    const s = this.ctx.session!;
    const p = s.player;
    const el = this.panel(t('inventory.tab.character'), 'iw-char', 1);
    const job = d.jobs.jobs.find((j) => j.id === p.job);
    const adv = job?.advancements.find((a) => a.id === p.advancement);
    const hero = document.createElement('div');
    hero.className = 'iw-hero';
    const face = document.createElement('span');
    face.className = 'iw-face';
    applyArtIcon(face, this.ctx, playerArtKey(this.ctx.artLoaded, d.player.spriteKey, p.job, p.advancement), d.player.color);
    const who = document.createElement('div');
    who.className = 'iw-who';
    const advChip = this.line('iw-adv', adv ? t(adv.nameKey) : t('settlement.noAdv'));
    if (adv?.color) advChip.style.setProperty('--accent', adv.color);
    who.append(this.line('iw-job', job ? t(job.nameKey) : p.job), advChip, this.line('iw-coins', t('inventory.coins', { coins: p.coins })));
    // 각성자의 길 (오버플로우)
    const path = p.overflow?.path;
    const pathDef = path?.id ? d.overflow.paths.paths.find((x) => x.id === path.id) : undefined;
    if (path && pathDef) {
      const chip = this.line('iw-adv iw-path', `${t(pathDef.nameKey)} Lv${pathLevelText(path.level, d.overflow.paths.displayMaxLevel)}`);
      chip.style.setProperty('--accent', pathDef.color);
      who.append(chip);
    }
    hero.append(face, who);
    const bars = d.ui.hud.bars;
    const meters = document.createElement('div');
    meters.className = 'iw-meters';
    meters.append(this.meter(t('inventory.hp'), p.hp, p.maxHp, bars.hpColor), this.meter(t('inventory.sanity'), p.sanity, p.sanityMax, bars.sanityColor), this.meter(t('inventory.energy'), p.energy, p.energyMax, bars.energyColor));
    el.append(hero, meters);
    // 늘어난 중요 스탯: 체력·피해·에너지 등 바뀐 것만 칩으로
    if (s.statView.length) {
      const stats = document.createElement('div');
      stats.className = 'iw-stats';
      for (const l of s.statView) {
        const chip = document.createElement('div');
        chip.className = `iw-stat${l.good ? '' : ' bad'}`;
        chip.append(this.line('', t(l.key)), this.line('iw-stat-v', l.value));
        stats.appendChild(chip);
      }
      el.append(stats);
    }

    const weapons = document.createElement('div');
    weapons.className = 'iw-weapons';
    ([0, 1] as const).forEach((i) => weapons.appendChild(this.weaponCard(i, p.weapons.slots[i], p.weapons.active === i)));
    el.append(this.line('iw-sub', t('inventory.weapons')), weapons);
    if (emptyHanded(p.weapons)) {
      const fist = d.weapons.weapons.find((w) => w.id === d.weapons.fistWeapon)!;
      el.appendChild(this.line('iw-hint', t('inventory.emptyHands', { fist: t(fist.nameKey) })));
    }
    // 현재 버프: 버프 색 칩
    const buffs = document.createElement('div');
    buffs.className = 'iw-buffs';
    if (s.buffs.length === 0) buffs.appendChild(this.line('iw-none', t('inventory.noBuffs')));
    for (const b of s.buffs) {
      const chip = this.line('iw-buff', buffText(b, t));
      chip.style.setProperty('--accent', b.color);
      buffs.appendChild(chip);
    }
    el.append(this.line('iw-sub', t('inventory.buffs')), buffs);
    if (path?.id === 'regulus') el.append(this.line('iw-sub', t('hack.title')), this.hackShop(path, p.coins));
    return el;
  }

  /** 해킹 상점 (레굴루스의 길): 마기 입자로 산다 */
  private hackShop(path: PathState, coins: number): HTMLDivElement {
    const t = this.ctx.t;
    const box = document.createElement('div');
    box.className = 'iw-hacks';
    box.append(this.line('iw-hint', t('hack.hint')));
    for (const h of this.ctx.data.overflow.paths.hacks) {
      const n = path.hacks[h.id] ?? 0;
      const cost = hackCost(h, n);
      const maxed = hackMaxed(h, n);
      const row = document.createElement('div');
      row.className = 'iw-hack';
      const info = document.createElement('div');
      info.append(this.line('iw-hack-name', `${t(`hack.${h.id}`)} ${t('hack.level', { n })}`), this.line('iw-hack-desc', t(`hack.${h.id}.desc`, { v: Number((h.value * Math.max(1, n) * 100).toFixed(1)) })));
      const btn = document.createElement('button');
      btn.className = 'iw-hack-buy';
      btn.textContent = maxed ? t('hack.max') : `◆ ${cost}`;
      btn.disabled = maxed || coins < cost;
      btn.addEventListener('click', () => bus.emit('hackBuy', { id: h.id }));
      row.append(info, btn);
      box.appendChild(row);
    }
    return box;
  }

  /** 오른쪽 위: 스킬 칸과 보관 목록 */
  private skillPanel(): HTMLDivElement {
    const t = this.ctx.t;
    const d = this.ctx.data;
    const p = this.ctx.session!.player;
    const el = this.panel(t('inventory.skills'), 'iw-skills', 2);
    const equipRow = document.createElement('div');
    equipRow.className = 'iw-row';
    // 마기법사: 각인 칸에 '개전 각인' 표시
    const imprintSlot = d.jobs.jobs.find((j) => j.id === p.job)?.imprint?.slot;
    p.loadout.active.forEach((id, i) => equipRow.appendChild(this.slot(t('inventory.active') + ` ${i + 1}` + (i === imprintSlot ? ` · ${t('imprint.label')}` : ''), id, i)));
    equipRow.appendChild(this.slot(t('inventory.passive'), p.loadout.passive, 'passive'));
    const ult = d.ultimates.ultimates.find((u) => u.id === p.ultimate.id);
    const ultEl = document.createElement('div');
    ultEl.className = 'iw-slot fixed';
    const ultSmall = document.createElement('small');
    ultSmall.textContent = t('inventory.ultimate');
    ultEl.appendChild(ultSmall);
    if (ult) {
      const aw = p.ultimate.awakened && !!ult.awakening;
      const card = document.createElement('div');
      card.className = 'iw-skill ult';
      card.classList.toggle('awakened', aw);
      card.dataset.detail = 'ultimate';
      card.style.setProperty('--accent', aw ? d.ui.hud.skillbar.awakenedColor : ult.color);
      const icon = document.createElement('span');
      icon.className = 'iw-skillicon';
      applyArtIcon(icon, this.ctx, aw ? artKeys.awakenedIcon(artKeys.ultimateIcon(ult.id), (k) => this.ctx.artLoaded.has(k)) : artKeys.ultimateIcon(ult.id));
      card.append(icon, this.line('iw-name', t(aw ? ult.awakening!.nameKey : ult.nameKey)));
      card.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleDetail('ultimate');
      });
      ultEl.appendChild(card);
    }
    equipRow.appendChild(ultEl);
    const storedRow = document.createElement('div');
    storedRow.className = 'iw-row stored';
    const stored = storedSkills(p.loadout, d.skills);
    if (stored.length === 0) storedRow.appendChild(this.line('iw-none', t('inventory.none')));
    for (const id of stored) storedRow.appendChild(this.skillCard(id));
    el.append(equipRow, this.line('iw-sub', t('inventory.stored')), storedRow);
    // 전사 숙련: 칸 없이 늘 켜져 있다
    const masteries = ownedMasteries(p.loadout, d.skills);
    if (masteries.length > 0) {
      const row = document.createElement('div');
      row.className = 'iw-row stored';
      for (const id of masteries) row.appendChild(this.skillCard(id));
      el.append(this.line('iw-sub', t('inventory.mastery')), row);
    }
    el.append(this.line('iw-hint', t('inventory.hint')));
    // 전직 후 스킬 변환 기록
    if (p.advancementLog) {
      el.append(this.line('iw-sub', t('inventory.advancementLog', { adv: t(`job.adv.${p.advancementLog.school}`) })), this.line('iw-log', conversionLines(p.advancementLog, this.ctx).join(' · ')));
    }
    return el;
  }

  /** 오른쪽 아래: 아이템 아이콘 + 설명 칸 */
  private itemPanel(): HTMLDivElement {
    const t = this.ctx.t;
    const d = this.ctx.data;
    const p = this.ctx.session!.player;
    const el = this.panel(t('inventory.items'), 'iw-itemspanel', 3);
    const count = document.createElement('em');
    count.className = 'iw-count';
    count.textContent = String(p.items.length);
    el.firstElementChild!.appendChild(count);
    const grid = document.createElement('div');
    grid.className = 'iw-itemgrid';
    if (p.items.length === 0) grid.appendChild(this.line('iw-none', t('inventory.noItems')));
    for (const id of p.items) {
      const def = d.items.items.find((x) => x.id === id);
      if (!def) continue;
      const grade = d.groupMultipliers.grades.find((g) => g.id === def.grade);
      const cell = document.createElement('button');
      cell.className = 'iw-itemcell';
      cell.classList.toggle('debuff', def.pool === 'debuff');
      // 꺼진 아이템(케플러의 혼천의)은 잿빛
      cell.classList.toggle('spent', !!p.itemState[id]?.spent);
      cell.style.setProperty('--accent', def.pool === 'debuff' ? d.items.debuff.color : (grade?.color ?? '#ffffff'));
      cell.dataset.detail = `item:${id}`;
      cell.setAttribute('aria-label', t(def.nameKey));
      const icon = document.createElement('span');
      applyArtIcon(icon, this.ctx, def.spriteKey, def.color);
      cell.appendChild(icon);
      cell.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleDetail(`item:${id}`);
      });
      grid.appendChild(cell);
    }
    el.append(grid, this.line('iw-hint', t('inventory.itemHint')));
    return el;
  }

  /** 다시 그린 뒤 열려 있던 설명 카드를 같은 칸 옆에 다시 띄운다 */
  private refreshDetail(): void {
    if (this.detailId) this.showDetail(this.detailId);
  }

  /** 누른 칸: 같은 것을 다시 누르면 닫고, 아니면 연다 */
  private toggleDetail(id: string): void {
    if (this.detailId === id && this.pop?.classList.contains('open')) this.hideDetail();
    else this.showDetail(id);
  }

  private hideDetail(): void {
    this.detailId = null;
    this.pop?.classList.remove('open');
    this.root.querySelectorAll('[data-detail].on').forEach((el) => el.classList.remove('on'));
  }

  /** 설명 카드를 누른 칸 옆(오른쪽, 모자라면 왼쪽)에 두고 화면 안으로 맞춘다. 모바일은 CSS가 아래에 붙인다 */
  private placePop(anchor: HTMLElement): void {
    const pop = this.pop!;
    pop.classList.add('open');
    if (this.ctx.uiMode === 'mobile') {
      pop.style.left = pop.style.top = '';
      return;
    }
    const r = anchor.getBoundingClientRect();
    const W = window.innerWidth;
    const H = window.innerHeight;
    const pw = pop.offsetWidth;
    const ph = pop.offsetHeight;
    const gap = 10;
    let x = r.right + gap;
    if (x + pw > W - 8) x = r.left - gap - pw;
    let y = r.top;
    if (x < 8) {
      // 양옆이 모자라면 칸 아래(또는 위)
      x = Math.min(Math.max(8, r.left + r.width / 2 - pw / 2), W - pw - 8);
      y = r.bottom + gap + ph > H - 8 ? r.top - gap - ph : r.bottom + gap;
    }
    y = Math.min(Math.max(8, y), H - ph - 8);
    pop.style.left = `${Math.round(x)}px`;
    pop.style.top = `${Math.round(y)}px`;
  }

  /** 무기 한 칸: 아이콘·이름·등급·수치·옵션·고유 효과·장착 보너스 + 버리기 */
  private weaponCard(slot: 0 | 1, item: WeaponItem | null, holding: boolean): HTMLDivElement {
    const t = this.ctx.t;
    const d = this.ctx.data;
    const el = document.createElement('div');
    el.className = 'iw-weaponcard';
    el.classList.toggle('holding', holding && !!item);
    const small = document.createElement('small');
    small.textContent = t('inventory.slot', { n: slot + 1 }) + (holding && item ? ` · ${t('inventory.holding')}` : '');
    el.appendChild(small);
    if (!item) {
      el.appendChild(this.line('iw-empty', t('inventory.empty')));
      return el;
    }
    const def = d.weapons.weapons.find((w) => w.id === item.defId)!;
    const grade = d.groupMultipliers.grades.find((g) => g.id === item.grade);
    if (grade) el.style.setProperty('--accent', grade.color);
    const top = document.createElement('div');
    top.className = 'iw-weapontop';
    const icon = document.createElement('span');
    icon.className = 'iw-weaponicon';
    applyArtIcon(icon, this.ctx, def.spriteKey, def.color);
    const names = document.createElement('div');
    names.append(this.line('iw-name', t(def.nameKey)), this.line('iw-grade', grade ? t(grade.nameKey) : ''));
    top.append(icon, names);
    el.appendChild(top);
    for (const l of weaponInfoLines(this.ctx, item)) el.appendChild(this.line(l.sig ? 'iw-desc sig' : 'iw-desc', l.text));
    if (def.flavor) el.appendChild(this.line('iw-desc iw-flavor', t(def.flavor)));
    const drop = document.createElement('button');
    drop.className = 'iw-drop';
    drop.textContent = t('inventory.drop');
    drop.addEventListener('click', () => bus.emit('inventoryDropWeapon', { slot }));
    el.appendChild(drop);
    return el;
  }

  /** 장착 칸 (놓을 수 있는 자리) */
  private slot(label: string, id: string | null, target: Target): HTMLDivElement {
    const el = document.createElement('div');
    el.className = 'iw-slot';
    el.dataset.target = String(target);
    const small = document.createElement('small');
    small.textContent = label;
    el.appendChild(small);
    if (id) el.appendChild(this.skillCard(id));
    else {
      const empty = document.createElement('div');
      empty.className = 'iw-empty';
      empty.textContent = this.ctx.t('inventory.empty');
      el.appendChild(empty);
    }
    el.addEventListener('click', () => this.onSlotTap(target));
    return el;
  }

  /** 스킬 한 장: 이름·Lv 점·각성·요구 스탯 진행도 */
  private skillCard(id: string): HTMLDivElement {
    const t = this.ctx.t;
    const d = this.ctx.data;
    const p = this.ctx.session!.player;
    const def = findSkill(d.skills, id);
    const owned = p.loadout.owned[id]!;
    const sb = d.ui.hud.skillbar;
    const el = document.createElement('div');
    el.className = 'iw-skill';
    if (this.selected === id) el.classList.add('selected');
    el.classList.toggle('awakened', owned.awakened);
    el.dataset.skill = id;
    el.dataset.detail = id;
    el.style.setProperty('--accent', owned.awakened ? sb.awakenedColor : (sb.levelColors[owned.level - 1] ?? sb.emptyColor));
    const icon = document.createElement('span');
    icon.className = 'iw-skillicon';
    applyArtIcon(icon, this.ctx, owned.awakened ? artKeys.awakenedIcon(artKeys.skillIcon(id), (k) => this.ctx.artLoaded.has(k)) : artKeys.skillIcon(id));
    const name = document.createElement('div');
    name.className = 'iw-name';
    name.textContent = owned.awakened && def.awakening ? t(def.awakening.nameKey) : t(def.nameKey);
    // 레벨: 칸 점, 각성이면 별
    const lv = document.createElement('div');
    lv.className = 'iw-lv';
    for (let i = 1; i <= d.skills.maxLevel; i++) {
      const pip = document.createElement('i');
      pip.classList.toggle('on', i <= owned.level);
      lv.appendChild(pip);
    }
    if (owned.awakened) {
      const star = document.createElement('b');
      star.textContent = '★';
      lv.appendChild(star);
    }
    el.append(icon, name, lv);
    // 각성 재료: 아직 각성 전이면 보유 여부만 작은 점으로 (자세한 조건은 설명 카드에)
    const a = def.awakening;
    if (a && !owned.awakened) {
      const req = document.createElement('div');
      req.className = 'iw-req';
      req.textContent = t('inventory.requirement', { item: this.itemName(a.requiredItem) });
      req.classList.toggle('met', p.items.includes(a.requiredItem));
      el.appendChild(req);
    }
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      this.drag = { id, x: e.clientX, y: e.clientY, ghost: null };
    });
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      this.onSkillTap(id);
    });
    return el;
  }

  /** 설명 카드를 그 칸 옆에 연다. 칸이 화면에 없으면(탭 전환 등) 닫는다 */
  private showDetail(id: string): void {
    const pop = this.pop;
    const anchor = this.root.querySelector<HTMLElement>(`[data-detail="${CSS.escape(id)}"]`);
    if (!pop || !anchor) {
      this.hideDetail();
      return;
    }
    this.detailId = id;
    this.root.querySelectorAll('[data-detail].on').forEach((el) => el.classList.remove('on'));
    anchor.classList.add('on');
    pop.replaceChildren();
    const close = document.createElement('button');
    close.className = 'iw-pop-x';
    close.textContent = '×';
    close.setAttribute('aria-label', this.ctx.t('inventory.close'));
    close.addEventListener('click', () => this.hideDetail());
    const body = document.createElement('div');
    body.className = 'iw-pop-body';
    pop.append(close, body);
    const accent = this.fillDetail(body, id);
    pop.style.setProperty('--accent', accent ?? '#7fa8d8');
    this.placePop(anchor);
  }

  /** 설명 내용: 이름·계열·레벨·태그·쿨타임, 지금 효과(수치), 다음 레벨, 각성 조건과 각성 효과 / 궁극기 / 아이템. 강조 색을 돌려준다 */
  private fillDetail(box: HTMLDivElement, id: string): string | undefined {
    const t = this.ctx.t;
    const d = this.ctx.data;
    const p = this.ctx.session?.player;
    if (!p) return undefined;
    if (id.startsWith('item:')) {
      const def = d.items.items.find((x) => x.id === id.slice(5));
      if (!def) return undefined;
      const grade = d.groupMultipliers.grades.find((g) => g.id === def.grade);
      const debuff = def.pool === 'debuff';
      const color = debuff ? d.items.debuff.color : (grade?.color ?? '#ffffff');
      // 꺼진 아이템(케플러의 혼천의)은 효과 대신 꺼진 설명
      const spent = !!(p.itemState[def.id]?.spent && def.spentDescKey);
      box.append(this.detailHead(def.spriteKey, def.color, t(def.nameKey), [debuff ? t(d.items.debuff.nameKey) : grade ? t(grade.nameKey) : ''], spent));
      if (debuff) box.append(this.line('iw-dmeta', t('inventory.debuffNote')));
      box.append(this.rule(), this.line(spent ? 'iw-desc dim' : 'iw-desc', spent ? t(def.spentDescKey!) : itemDescText(def, d.groupMultipliers, t)));
      // 플레이버 문구 (도감과 같은 글)
      if (def.flavor) box.append(this.line('iw-desc iw-flavor', t(def.flavor)));
      // 버리기: 한 번 누르면 확인 문구, 한 번 더 누르면 버린다 (사라짐)
      const drop = document.createElement('button');
      drop.className = 'iw-drop';
      drop.textContent = t('inventory.discard');
      let armed = false;
      drop.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!armed) {
          armed = true;
          drop.textContent = t('inventory.discardConfirm');
          drop.classList.add('armed');
          return;
        }
        this.hideDetail();
        bus.emit('inventoryDiscardItem', { id: def.id });
      });
      box.append(drop);
      return color;
    }
    const sb = d.ui.hud.skillbar;
    if (id === 'ultimate') {
      const u = d.ultimates.ultimates.find((x) => x.id === p.ultimate.id);
      if (!u) return undefined;
      const aw = p.ultimate.awakened && !!u.awakening;
      const key = aw ? artKeys.awakenedIcon(artKeys.ultimateIcon(u.id), (k) => this.ctx.artLoaded.has(k)) : artKeys.ultimateIcon(u.id);
      box.append(
        this.detailHead(key, u.color, t(aw ? u.awakening!.nameKey : u.nameKey), [t('inventory.ultimate'), ...(aw ? [`★ ${t('inventory.awakened')}`] : [])]),
        this.badges(u.tags),
        this.rule(),
        this.line('iw-desc', t(aw ? u.awakening!.descKey : u.descKey, skillTextValues(aw ? { ...u.values, ...u.awakening!.values } : u.values))),
      );
      if (u.awakening && !p.ultimate.awakened) box.append(this.line('iw-dsub', t('inventory.detailAwakened')), this.line('iw-desc dim', t(u.awakening.descKey, skillTextValues({ ...u.values, ...u.awakening.values }))));
      return aw ? sb.awakenedColor : u.color;
    }
    const owned = p.loadout.owned[id];
    if (!owned) return undefined;
    const def = findSkill(d.skills, id);
    const sv = skillValues(def, owned);
    const aw = owned.awakened && !!def.awakening;
    const meta = [t(`school.${def.school}`), t(`card.${def.kind}`), `Lv${owned.level}`];
    if (aw) meta.push(`★ ${t('inventory.awakened')}`);
    if (def.kind === 'active') meta.push(t('inventory.detailCooldown', { sec: Math.round(sv.cooldownSec * 10) / 10 }));
    const key = aw ? artKeys.awakenedIcon(artKeys.skillIcon(id), (k) => this.ctx.artLoaded.has(k)) : artKeys.skillIcon(id);
    box.append(
      this.detailHead(key, def.color, aw ? t(def.awakening!.nameKey) : t(def.nameKey), meta),
      this.badges(skillTags(def, owned.awakened)),
      this.rule(),
      this.line('iw-desc', t(aw ? def.awakening!.descKey : def.descKey, skillTextValues(sv.values))),
    );
    // 개전 각인: 지금 1번 칸에서 적용 중이면 공명까지 반영하고 표시
    const job = d.jobs.jobs.find((j) => j.id === p.job);
    const im = job ? activeImprint(p.loadout, d.skills, job, p.advancement) : null;
    const on = im?.skillId === id;
    const imText = imprintText(def, owned.level, t, on && im!.resonance ? 1 + job!.imprint!.resonance : 1, owned.awakened);
    if (imText) {
      const extra = on ? (im!.resonance ? ` (${t('imprint.resonance', { pct: Math.round(job!.imprint!.resonance * 100) })})` : '') : ` (${t('imprint.slotHint')})`;
      box.append(this.line(`iw-desc iw-imprint${on && im!.resonance ? ' resonance' : ''}${on ? '' : ' dim'}`, imText + extra));
    }
    if (!owned.awakened && owned.level < d.skills.maxLevel) {
      const next = skillValues(def, { level: owned.level + 1, awakened: false });
      box.append(this.line('iw-dsub', t('inventory.detailNext', { level: owned.level + 1 })), this.line('iw-desc dim', t(def.descKey, skillTextValues(next.values))));
    }
    const a = def.awakening;
    if (!owned.awakened && a) {
      const met = p.items.includes(a.requiredItem) && owned.level >= d.skills.maxLevel;
      const req = this.line('iw-dsub', t('inventory.detailAwaken', { item: this.itemName(a.requiredItem), level: d.skills.maxLevel }));
      req.classList.toggle('met', met);
      const after = skillValues(def, { level: d.skills.maxLevel, awakened: true });
      box.append(req, this.line('iw-desc dim', `${t(a.nameKey)} — ${t(a.descKey, skillTextValues(after.values))}`));
    }
    // 고른 스킬이면 교체 방법 안내
    if (this.selected === id) box.append(this.line('iw-hint', t('inventory.swapHint')));
    return aw ? sb.awakenedColor : (sb.levelColors[owned.level - 1] ?? def.color);
  }

  /** 설명 카드 머리: 표본 유리 아이콘 + 이름 + 칩 */
  private detailHead(iconKey: string, color: string, name: string, chips: string[], dim = false): HTMLDivElement {
    const head = document.createElement('div');
    head.className = 'iw-dhead';
    const icon = document.createElement('span');
    icon.className = 'iw-dicon';
    icon.classList.toggle('spent', dim);
    applyArtIcon(icon, this.ctx, iconKey, color);
    const right = document.createElement('div');
    const row = document.createElement('div');
    row.className = 'iw-dchips';
    for (const c of chips.filter(Boolean)) row.appendChild(this.line('iw-chip', c));
    right.append(this.line('iw-dname', name), row);
    head.append(icon, right);
    return head;
  }

  private rule(): HTMLDivElement {
    const el = document.createElement('div');
    el.className = 'iw-rule';
    return el;
  }

  private itemName(id: string): string {
    return this.ctx.t(this.ctx.data.items.items.find((x) => x.id === id)!.nameKey);
  }

  private line(cls: string, text: string, color?: string): HTMLDivElement {
    const el = document.createElement('div');
    el.className = cls;
    el.textContent = text;
    if (color) el.style.color = color;
    return el;
  }

  private badges(tags: readonly TagId[]): HTMLDivElement {
    const row = document.createElement('div');
    row.className = 'cw-badges';
    for (const b of tagBadges(tags, this.ctx.data.tags)) {
      const s = document.createElement('span');
      s.textContent = this.ctx.t(b.nameKey);
      s.style.background = b.color;
      row.appendChild(s);
    }
    return row;
  }

  private onSkillTap(id: string): void {
    // 이미 고른 스킬이 있고 이 스킬이 장착 칸에 있으면 그 칸으로 교체
    if (this.selected && this.selected !== id) {
      const target = this.targetOf(id);
      if (target !== null && this.tryEquip(this.selected, target)) return;
    }
    // 고르면 설명 카드도 열고, 같은 스킬을 다시 누르면 둘 다 닫는다
    this.selected = this.selected === id ? null : id;
    this.detailId = this.selected;
    this.render();
  }

  private onSlotTap(target: Target): void {
    if (this.selected) this.tryEquip(this.selected, target);
  }

  /** 이 스킬이 장착된 칸 (보관 중이면 null) */
  private targetOf(id: string): Target | null {
    const lo = this.ctx.session!.player.loadout;
    if (lo.passive === id) return 'passive';
    const i = lo.active.indexOf(id);
    return i === -1 ? null : i;
  }

  private tryEquip(id: string, target: Target): boolean {
    const def = findSkill(this.ctx.data.skills, id);
    const ok = target === 'passive' ? def.kind === 'passive' : def.kind === 'active';
    if (!ok) return false;
    this.selected = null;
    this.detailId = null;
    bus.emit('inventoryEquip', { skillId: id, target });
    return true;
  }

  private onMove(e: PointerEvent): void {
    const dr = this.drag;
    if (!dr) return;
    if (!dr.ghost) {
      if (Math.hypot(e.clientX - dr.x, e.clientY - dr.y) < DRAG_START_PX) return;
      dr.ghost = document.createElement('div');
      dr.ghost.className = 'iw-ghost';
      const def = findSkill(this.ctx.data.skills, dr.id);
      dr.ghost.textContent = this.ctx.t(def.nameKey);
      document.body.appendChild(dr.ghost);
    }
    dr.ghost.style.left = `${e.clientX}px`;
    dr.ghost.style.top = `${e.clientY}px`;
  }

  private onUp(e: PointerEvent): void {
    const dr = this.drag;
    this.drag = null;
    if (!dr?.ghost) return;
    dr.ghost.remove();
    // 끌어다 놓기: 손을 뗀 곳의 칸으로
    const under = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-target]');
    const raw = under?.dataset.target;
    if (raw !== undefined) this.tryEquip(dr.id, raw === 'passive' ? 'passive' : Number(raw));
    // 끌었으면 이어지는 click은 선택으로 치지 않는다
    const swallow = (ev: Event) => ev.stopPropagation();
    window.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0);
  }

  /** 새 스킬이 칸이 없어 보관됐을 때: 알림 + 바로 여는 버튼 */
  private showNotice(skillId: string): void {
    const t = this.ctx.t;
    const def = findSkill(this.ctx.data.skills, skillId);
    this.notice.replaceChildren();
    const text = document.createElement('span');
    text.textContent = t('inventory.storedNotice', { skill: t(def.nameKey) });
    const btn = document.createElement('button');
    btn.textContent = t('inventory.openButton');
    btn.addEventListener('click', () => {
      this.notice.style.display = 'none';
      bus.emit('inventoryOpenRequest', {});
    });
    this.notice.append(text, btn);
    this.notice.style.display = 'flex';
    window.clearTimeout(this.noticeTimer);
    this.noticeTimer = window.setTimeout(() => (this.notice.style.display = 'none'), this.ctx.data.ui.storedNoticeSec * 1000);
  }
}

/** 설명 문구에 넣을 수치 (소수점 정리) */
