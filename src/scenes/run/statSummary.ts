/** 인벤토리 캐릭터 칸의 '늘어난 스탯' 요약: 기본값에서 아이템·강화·직업·스킬로 바뀐 중요 수치만 (0이면 뺀다) */
import type { StatLine } from '../../core/session';
import type { RunScene } from '../RunScene';

export function statSummary(run: RunScene): StatLine[] {
  const d = run.ctx.data;
  const p = run.session.player;
  const it = run.itemRt.sums;
  const mods = run.skillRt.playerMods();
  const tag = run.damage.tagBonus();
  const range = run.damage.rangeBonus();
  const out: StatLine[] = [];
  const flat = (key: string, v: number) => {
    if (Math.round(v) !== 0) out.push({ key, value: `${v > 0 ? '+' : ''}${Math.round(v)}`, good: v > 0 });
  };
  // good: 플레이어에게 좋은 쪽이면 true (감소형은 값이 음수일 때 좋다)
  const pct = (key: string, v: number, lowerIsBetter = false) => {
    const r = Math.round(v * 1000) / 10;
    if (r !== 0) out.push({ key, value: `${r > 0 ? '+' : ''}${r}%`, good: lowerIsBetter ? r < 0 : r > 0 });
  };
  flat('stat.maxHp', p.maxHp - d.player.maxHp);
  flat('stat.sanity', p.sanityMax - d.player.sanity.base);
  flat('stat.energy', p.energyMax - d.player.energy.max);
  pct('stat.damageAll', it.damage.all + run.itemRt.extraDamageAll() + (mods.damage ?? 0));
  pct('stat.melee', range.melee);
  pct('stat.ranged', range.ranged);
  pct('stat.physical', tag.physical ?? 0);
  pct('stat.magic', tag.magic ?? 0);
  pct('stat.tech', tag.tech ?? 0);
  pct('stat.boss', it.damage.boss);
  pct('stat.taken', -it.damageTaken + (mods.damageTaken ?? 0) - (mods.damageReduction ?? 0), true);
  pct('stat.moveSpeed', it.moveSpeed);
  pct('stat.skillCooldown', -it.skillCooldown, true);
  pct('stat.ultimateCooldown', -run.itemRt.ultimateCooldownFor(p.ultimate.id), true);
  pct('stat.energyGain', it.energyGain);
  pct('stat.coinGain', it.coinGain);
  pct('stat.lifesteal', it.lifesteal + (mods.lifesteal ?? 0));
  pct('stat.critChance', run.itemRt.total('critChance'));
  pct('stat.critDamage', run.itemRt.total('critDamage'));
  pct('stat.dodgeDistance', run.itemRt.total('dodgeDistance'));
  return out;
}
