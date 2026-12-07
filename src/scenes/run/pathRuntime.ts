/** 각성자의 길 (오버플로우): 길별 효과를 전투·보상 계산에 붙이는 곳. 규칙은 systems/paths.ts */
import { bus } from '../../core/events';
import { activePath, buyHack, hackTotal, onPath, pathValue, pickPath, type PathState } from '../../systems/paths';
import type { WeaponItem } from '../../systems/weapons';
import type { GradeId, PathId } from '../../types/data';
import type { Enemy } from '../../entities/enemy';
import type { RunScene } from '../RunScene';

export class PathRuntime {
  constructor(private readonly run: RunScene) {}

  get state(): PathState | undefined {
    return this.run.session.player.overflow?.path;
  }

  private get data() {
    return this.run.ctx.data.overflow.paths;
  }

  v(id: PathId, key: string): number {
    return pathValue(this.state, this.data, id, key);
  }

  on(id: PathId): boolean {
    return onPath(this.state, this.data, id);
  }

  hack(kind: Parameters<typeof hackTotal>[2]): number {
    return hackTotal(this.state, this.data, kind);
  }

  /** 시리우스: 유니크 가중치 배율 */
  lootWeights(w: Partial<Record<GradeId, number>>): Partial<Record<GradeId, number>> {
    const k = this.v('sirius', 'uniqueWeight');
    return k > 0 ? { ...w, unique: (w.unique ?? 0) * (1 + k) } : w;
  }

  /** 시리우스: 신화 확률 (0이면 신화 없는 상자라 그대로 0) */
  mythic(base: number): number {
    return base > 0 ? base + this.v('sirius', 'mythicChance') : 0;
  }

  /** 레굴루스·해킹: 마기 입자 획득 배율에 더할 값 */
  coinGain(): number {
    return this.v('regulus', 'coinGain') + this.hack('coinGain');
  }

  /** 스킬 쿨타임 감소 (베텔기우스) */
  skillCooldown(): number {
    return this.v('betelgeuse', 'skillCooldown');
  }

  /** 라스알게티: 원거리 무기인가 (근접 태그가 없는 원거리) */
  isRanged(item: WeaponItem): boolean {
    const tags = this.run.weaponDefOf(item.defId).tags;
    return tags.includes('ranged') && !tags.includes('melee');
  }

  /** 라스알게티: 다른 피해 증가를 근접으로 옮긴 뒤의 (근접 더할 값, 태그 보정을 지울지) */
  convert(tagSum: number, ranged: number, all: number): number {
    const def = activePath(this.state, this.data);
    if (def?.id !== 'rasalgethi') return 0;
    return this.v('rasalgethi', 'meleeDamage') + (tagSum + ranged + all) * (def.convertRatio ?? 1);
  }

  lifesteal(): number {
    return this.v('rasalgethi', 'lifesteal');
  }

  /** 적중 피해 배율: 베텔기우스·아트리아(스킬), 레굴루스(마기 입자 비례), 해킹 */
  damageMul(source: string | null, magicBonus: number): number {
    const d = this.run.ctx.data;
    let m = 1;
    const skill = !!source && (d.skills.skills.some((s) => s.id === source) || d.ultimates.ultimates.some((u) => u.id === source));
    if (skill) {
      m *= 1 + this.v('betelgeuse', 'skillDamage');
      m *= 1 + this.v('betelgeuse', 'magicEcho') * (1 + magicBonus);
      m *= 1 + this.v('atria', 'perSkillDamage') * Object.keys(this.run.session.player.loadout.owned).length;
    }
    m *= 1 + this.v('regulus', 'damagePerCoin') * this.run.session.player.coins;
    m *= 1 + this.hack('damage');
    return m;
  }

  /** 해킹: 새로 나온 적 체력 깎기 */
  onSpawn(e: Enemy): void {
    const cut = Math.min(0.9, this.hack('enemyHp'));
    if (cut > 0) e.setMaxHp(e.maxHp * (1 - cut));
  }

  /** 해킹: 적에게 받는 피해 깎기 */
  takenMul(): number {
    return 1 - Math.min(0.9, this.hack('enemyDamage'));
  }

  /** 길 카드를 골랐다 */
  pick(id: PathId): void {
    const ovf = this.run.session.player.overflow;
    if (!ovf?.path) return;
    const first = !ovf.path.id;
    ovf.path = pickPath(ovf.path, id);
    const def = activePath(ovf.path, this.data)!;
    const t = this.run.ctx.t;
    bus.emit('toast', { text: t(first ? 'path.chosen' : 'path.levelUp', { name: t(def.nameKey), level: ovf.path.level }) });
    if (!first) return;
    if (id === 'rasalgethi') this.dropRanged();
    const slots = def.activeSlots ?? 0;
    const lo = this.run.session.player.loadout;
    if (slots > lo.active.length) {
      this.run.session.player.loadout = { ...lo, active: [...lo.active, ...Array<null>(slots - lo.active.length).fill(null)] };
      this.run.skillRt.refreshSkillView();
    }
    bus.emit('inventoryChanged', {});
  }

  /** 라스알게티를 고른 순간: 원거리 무기를 발밑에 내려놓는다 (근접 무기가 없으면 맨손) */
  private dropRanged(): void {
    const p = this.run.session.player;
    const keep = p.weapons.slots.filter((s): s is WeaponItem => !!s && !this.isRanged(s));
    const drop = p.weapons.slots.filter((s): s is WeaponItem => !!s && this.isRanged(s));
    if (drop.length === 0) return;
    p.weapons = { slots: [keep[0] ?? null, keep[1] ?? null], active: 0 };
    drop.forEach((w, i) => this.run.loot.dropWeapon(w, this.run.player.x + (i ? 14 : -14), this.run.player.y + 14));
    this.run.combat.fireCooldown = 0;
    this.run.combat.resetCharge();
  }

  /** 해킹 상점에서 하나 사기 */
  buy(hackId: string): boolean {
    const p = this.run.session.player;
    const s = this.state;
    const def = this.data.hacks.find((h) => h.id === hackId);
    if (!s || !def || !this.on('regulus')) return false;
    const r = buyHack(s, def, p.coins);
    if (!r) return false;
    p.overflow!.path = r.state;
    p.coins = r.coins;
    bus.emit('inventoryChanged', {});
    return true;
  }
}
