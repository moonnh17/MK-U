/** 카드 한 장을 화면에 그릴 문구·배지로 바꾼다 (카드 선택창과 테스트에서 쓴다). */
import type { GameContext } from '../core/context';
import { imprintText, skillTextValues } from './skillText';
import type { PlayerState } from '../core/session';
import type { AnyCard } from '../systems/cards';
import { findSkill, skillValues } from '../systems/skills';
import { skillTags, tagBadges, type TagBadge } from '../systems/tags';
import { itemDescText } from './itemCard';
import { artKeys } from '../systems/art';
import { pathLevelText } from '../systems/paths';

export interface CardView {
  /** 신규 · 액티브 / Lv1 → Lv2 / 각성 / 스탯 */
  kindLabel: string;
  name: string;
  /** 각성 카드: 원래 스킬 이름 */
  subName: string;
  levelText: string;
  desc: string;
  /** 개전 각인 문구 (마기법사 스킬) */
  imprint?: string;
  /** 오버플로우 진화 카드의 플레이어 보상 */
  reward?: string;
  /** 각성 아이템 알림: 가진 스킬·궁극기를 각성시키는 아이템이면 '○○ 각성' */
  awaken?: string;
  /** 플레이버 문구 (아이템, 도감과 같은 글) */
  flavor?: string;
  badges: TagBadge[];
  /** 테두리 강조 색 */
  accent: string;
  /** 등급 꾸밈(도감과 같다): legendary·unique는 불꽃, mythic은 빛줄기. 없으면 꾸밈 없음 */
  fx?: 'legendary' | 'unique' | 'mythic';
  /** 각성자의 길 카드: 흰 번쩍임·흩날리는 빛 */
  path?: boolean;
  /** 띠 오른쪽에 붙는 등급 이름 (아이템·진화) */
  gradeLabel?: string;
  /** 계열 (스탯 카드는 빈 문자열) */
  school: string;
  /** 아이콘: 아이템은 그림이 없으면 색 사각형, 스킬(artOnly)은 그림이 있을 때만 */
  icon?: { color: string; key: string; artOnly?: boolean };
}

function fxOf(grade: string | undefined): CardView['fx'] {
  return grade === 'legendary' || grade === 'unique' || grade === 'mythic' ? grade : undefined;
}

/** 숫자 수치를 설명 문구에 넣을 때 소수점 정리 */
export function describeCard(card: AnyCard, player: PlayerState, ctx: GameContext): CardView {
  const t = ctx.t;
  const d = ctx.data;
  if (card.kind === 'school') {
    // 전직 동점: 학파 이름·색, 학파 궁극기, 사라질 반대 학파 스킬 수
    const job = d.jobs.jobs.find((j) => j.id === player.job)!;
    const adv = job.advancements.find((a) => a.id === card.school)!;
    const ult = d.ultimates.ultimates.find((u) => u.id === adv.ultimate);
    const others = new Set(job.advancements.map((a) => a.id).filter((id) => id !== card.school));
    // 마기법사는 스킬 변환이 없어 사라지는 스킬이 없다
    const lose = job.keepSkillsOnAdvance ? 0 : Object.keys(player.loadout.owned).filter((id) => others.has(findSkill(d.skills, id).school)).length;
    return {
      kindLabel: t('card.school'),
      name: t(adv.nameKey),
      subName: '',
      levelText: t('card.schoolPicks', { n: player.schoolPicks[card.school] ?? 0 }),
      desc: t('card.schoolDesc', { ult: ult ? t(ult.nameKey) : '', n: lose }),
      badges: [],
      accent: adv.color,
      fx: 'unique',
      school: '',
      icon: ult ? { color: adv.color, key: artKeys.ultimateIcon(ult.id), artOnly: true } : undefined,
    };
  }
  if (card.kind === 'path') {
    // 각성자의 길: 이 레벨에서의 수치 (상한 적용)를 %로
    const P = d.overflow.paths;
    const def = P.paths.find((x) => x.id === card.pathId)!;
    const vals: Record<string, string> = {};
    for (const [k, v] of Object.entries(def.values)) {
      const cap = def.caps?.[k];
      const n = cap === undefined ? v * card.level : Math.min(cap, v * card.level);
      vals[k] = String(Number((n * 100).toFixed(2)));
    }
    const first = !player.overflow?.path?.id;
    return {
      kindLabel: t('card.path'),
      name: t(def.nameKey),
      subName: '',
      levelText: first ? t('card.path.choose') : `Lv${pathLevelText(card.level - 1, P.displayMaxLevel)} → Lv${pathLevelText(card.level, P.displayMaxLevel)}`,
      desc: t(def.descKey, vals),
      badges: [],
      accent: def.color,
      path: true,
      school: '',
      icon: { color: def.color, key: def.iconKey },
    };
  }
  if (card.kind === 'evolution') {
    // 오버플로우 적 진화: 진화 등급 색, 적 진화 효과 + 플레이어 보상
    const E = d.overflow.evolution;
    const grade = d.groupMultipliers.grades.find((g) => g.id === card.grade);
    const unique = E.uniques.find((u) => u.id === card.evoId);
    const st = player.overflow?.evolution;
    const n = st?.stacks[card.evoId] ?? 0;
    const target = E.evolutions.find((e) => e.id === card.evoId)?.target;
    const enemy = unique ? d.enemies.enemies.find((x) => x.id === unique.enemy) : undefined;
    return {
      kindLabel: t(target === 'boss' ? 'card.evolution.boss' : unique ? 'card.evolution.unique' : 'card.evolution', { grade: grade ? t(grade.nameKey) : '' }),
      name: t(`evo.${card.evoId}.name`),
      subName: '',
      levelText: unique ? t('card.evolution.once') : card.evoId === E.overloadCard.id ? t('card.evolution.stack', { n: st?.overloadStacks ?? 0 }) : t('card.evolution.level', { from: n, to: n + 1, max: E.maxStacks }),
      desc: t(`evo.${card.evoId}.desc`),
      reward: t('card.evolution.reward', { reward: t(`evoReward.${card.rewardId}`) }),
      badges: [],
      accent: grade?.color ?? '#ffffff',
      fx: fxOf(card.grade),
      gradeLabel: grade ? t(grade.nameKey) : undefined,
      school: '',
      icon: enemy ? { color: enemy.color, key: enemy.spriteKey } : { color: grade?.color ?? '#ffffff', key: artKeys.evoIcon(card.evoId), artOnly: true },
    };
  }
  if (card.kind === 'item') {
    const def = d.items.items.find((x) => x.id === card.itemId)!;
    const grade = d.groupMultipliers.grades.find((g) => g.id === def.grade);
    // 가진 스킬·지금 궁극기의 각성 요구 아이템이면 알린다
    const awakens = [
      ...d.skills.skills.filter((s) => s.awakening?.requiredItem === def.id && player.loadout.owned[s.id]),
      ...d.ultimates.ultimates.filter((u) => u.awakening?.requiredItem === def.id && u.id === player.ultimate.id),
    ];
    return {
      awaken: awakens.length ? t('card.awakenItem', { names: awakens.map((s) => t(s.nameKey)).join(', ') }) : undefined,
      kindLabel: t('card.item'),
      name: t(def.nameKey),
      subName: '',
      levelText: '',
      gradeLabel: grade ? t(grade.nameKey) : undefined,
      desc: itemDescText(def, d.groupMultipliers, t),
      flavor: def.flavor ? t(def.flavor) : undefined,
      badges: tagBadges(def.tags, d.tags),
      accent: grade?.color ?? '#ffffff',
      fx: fxOf(def.grade),
      school: '',
      icon: { color: def.color, key: def.spriteKey },
    };
  }
  const def = findSkill(d.skills, card.skillId);
  const owned = player.loadout.owned[def.id];
  const sb = d.ui.hud.skillbar;
  const slotKind = t(`card.${def.kind}`);
  const school = t(`school.${def.school}`);
  const from = owned?.level ?? 0;
  const to = from + 1;
  const v = skillValues(def, { level: to, awakened: false });
  return {
    kindLabel: card.kind === 'skillNew' ? `${t('card.new')} · ${slotKind}` : slotKind,
    name: t(def.nameKey),
    subName: '',
    levelText: card.kind === 'skillNew' ? `Lv${to}` : t('card.levelUp', { from, to }),
    desc: t(def.descKey, skillTextValues(v.values)),
    imprint: imprintText(def, to, t) ?? undefined,
    badges: tagBadges(skillTags(def, false), d.tags),
    accent: sb.levelColors[to - 1] ?? '#ffffff',
    // 최고 레벨 카드는 전설처럼 빛난다
    fx: to >= sb.levelColors.length ? 'legendary' : undefined,
    school,
    icon: { color: def.color, key: artKeys.skillIcon(def.id), artOnly: true },
  };
}
