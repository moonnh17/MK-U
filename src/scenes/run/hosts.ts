/** 전투 씬이 아이템·적·보스에게 넘기는 Host(씬 기능을 좁혀 건넨 것)를 만든다. */
import type Phaser from 'phaser';
import { bus } from '../../core/events';
import { ItemRuntime } from '../../items/runtime';
import type { RunScene } from '../RunScene';

export function buildHosts(run: RunScene): void {
  const d = run.ctx.data;
  run.itemRt = new ItemRuntime({
    scene: run,
    ctx: run.ctx,
    player: () => run.session.player,
    skill: () => run.skillRt.hostFor('item'),
    skillFor: (id) => run.skillRt.hostFor(id),
    fireBullet: (from, angle, speed, range, base, tags, pierce) => run.combat.fireBullet(from, angle, speed, range, base, tags, 'item', { pierce, crit: 0 }),
    setInvuln: (sec) => {
      run.invuln = Math.max(run.invuln, sec);
    },
    buffDuration: (sec) => run.skillRt.hostFor('item').buffDuration(sec, ['buff']),
    area: (r) => run.skillRt.area(r),
    toast: (text) => bus.emit('toast', { text }),
    arena: () => run.roomRt.currentArena(),
    blink: (distance) => run.playerLife.blinkPlayer(distance),
    absorbEnemyBullets: (at, radius) => run.bulletRt.absorbEnemyBullets(at, radius),
  });
  run.enemyHost = {
    scene: run,
    playerPos: () => ({ x: run.player.x, y: run.player.y }),
    playerRadius: d.player.size / 2,
    hurtPlayer: (amount, attacker, mental) => run.playerLife.hurtPlayer(amount * run.playerLife.enemyDamageMul(), attacker ?? null, mental === undefined ? undefined : mental * run.playerLife.enemyDamageMul()),
    fireEnemyBullet: (from, angle, speed, range, damage, refractable, mental, sprite, tint) =>
      run.bulletRt.fireEnemyBullet(from, angle, speed, range, damage * run.playerLife.enemyDamageMul(), refractable, 0, (mental ?? 0) * run.playerLife.enemyDamageMul(), sprite, tint),
    addHazard: (h) => run.hazards.push(h),
    linkWindup: (e, attackId) => run.roomRt.linkWindup(e, attackId),
    rng: run.rng,
    pullPlayer: (to, speed) => run.playerLife.pullPlayer(to, speed),
    pathDir: (from, radius) => run.roomRt.enemyPathDir(from, radius),
    bulletRoom: (n) => run.evo.bulletRoom(n),
  };
  run.bossHost = {
    ...run.enemyHost,
    rng: run.rng,
    t: (key) => run.ctx.t(key),
    addHazard: (h) => run.hazards.push(h),
    fireEnemyBullet: (from, angle, speed, range, damage, refractable, sprite) =>
      run.bulletRt.fireEnemyBullet(from, angle, speed, range, damage * run.playerLife.enemyDamageMul(), refractable, 0, 0, sprite),
    fireEnemyMissile: (from, angle, speed, range, damage, turnRate, sprite) => run.bulletRt.fireEnemyBullet(from, angle, speed, range, damage * run.playerLife.enemyDamageMul(), true, turnRate, 0, sprite),
    pushPlayer: (raw) => {
      const v = run.tamper.push(raw);
      const body = run.player.body as Phaser.Physics.Arcade.Body;
      body.velocity.x += v.x;
      body.velocity.y += v.y;
    },
    playerVel: () => {
      const v = (run.player.body as Phaser.Physics.Arcade.Body).velocity;
      return { x: v.x, y: v.y };
    },
    playerSanity: () => run.session.player.sanity,
    rootPlayer: (sec) => {
      if (run.rootLeft <= 0) run.floatLabel({ x: run.player.x, y: run.player.y - 14 }, run.ctx.t('boss.rooted'), '#ff5a5a');
      run.rootLeft = Math.max(run.rootLeft, sec);
    },
    spawnMinion: (id, at, maxHp) => run.roomRt.spawnMinion(id, at, maxHp),
    removeMinion: (e) => {
      if (!e.dead) run.enemyLife.removeEnemy(e);
    },
    addObstacle: (at, radius, doorClear, art) => run.world.addObstacle(at, radius, doorClear, art),
    chapterRoster: () => run.roomRt.chapterRoster(),
    arena: () => run.roomRt.currentArena(),
    bossPhaseFx: (text, color, at) => run.stageFx.bossPhaseFx(text, color, at),
    hurtPlayerRatio: (ratio) => run.playerLife.hurtPlayer(run.session.player.maxHp * ratio, null, undefined, true),
    timeCut: (sec) => {
      const p = run.session.player;
      const cds = { ...p.cooldowns };
      for (const id of p.loadout.active) if (id) cds[id] = (cds[id] ?? 0) + sec;
      p.cooldowns = cds;
      run.floatLabel({ x: run.player.x, y: run.player.y - 16 }, run.ctx.t('boss.timeCut'), '#f4e7b8');
    },
    addSeam: (a, b, r, sec) => run.bulletRt.addSeam(a, b, r, sec),
  };
}
