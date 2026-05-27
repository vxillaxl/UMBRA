/**
 * Disparos desde el bastón — rayo dorado con estela, apuntar con ratón.
 */
const PlayerRanged = {
  fireIntervalMs: 130,
  burstPauseMs: 100,
  bulletSpeed: 920,
  bulletDamage: 1,
  maxRange: 720,
  hitRadius: 48,
  holdThresholdMs: 160,

  init(scene) {
    scene.rangedFireHeld = false;
    scene.rangedNextShotAt = 0;
    scene.rangedBurstPauseUntil = 0;
    scene.pointerDownAt = 0;
    scene.combatPointerUsedRanged = false;
  },

  setHeld(scene, held) {
    scene.rangedFireHeld = held;
    if (held) {
      scene.combatPointerUsedRanged = true;
      this._cancelMeleeAnim(scene);
    }
    if (!held) scene.rangedBurstPauseUntil = scene.time.now + this.burstPauseMs;
  },

  /** Evita quedar congelado en kael_attack al mantener clic para el bastón. */
  _cancelMeleeAnim(scene) {
    const p = scene.player;
    if (!p?.sprite?.active) return;
    p.isAttacking = false;
    p.isUsingSpecial = false;
    p.sprite.off("animationcomplete");
    if (p.sprite.anims?.isPlaying) p.sprite.anims.stop();
    p.playIdle?.();
  },

  updateAim(scene) {
    const player = scene.player;
    if (!player?.sprite?.active) return;
    const world = KaelCombat.getPointerWorld(scene);
    player.aimFromWorld(world.x, world.y);
  },

  update(scene, time) {
    if (scene.fairyCinematic) return;
    const ptr = scene.input.activePointer;

    if (ptr.isDown && scene.pointerDownAt > 0) {
      this.updateAim(scene);
      if (time - scene.pointerDownAt >= this.holdThresholdMs) {
        if (!scene.rangedFireHeld) this.setHeld(scene, true);
      }
    } else if (scene.rangedFireHeld) {
      this.setHeld(scene, false);
    }

    if (!scene.rangedFireHeld || scene.introPlaying || scene.paused || scene.gameOver || scene.completed) return;
    if (time < scene.rangedBurstPauseUntil || time < scene.rangedNextShotAt) return;
    if (!scene.player?.sprite?.active) return;

    this.fireBullet(scene);
    scene.rangedNextShotAt = time + this.fireIntervalMs;
  },

  _muzzleFlash(scene, x, y) {
    const flash = scene.add
      .circle(x, y, 10, 0xffeebb, 0.75)
      .setDepth(55)
      .setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({
      targets: flash,
      alpha: 0,
      scaleX: 2.2,
      scaleY: 2.2,
      duration: 100,
      onComplete: () => flash.destroy(),
    });
  },

  _trailDot(scene, x, y) {
    const dot = scene.add
      .circle(x, y, 4, 0xffcc66, 0.55)
      .setDepth(53)
      .setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({
      targets: dot,
      alpha: 0,
      scale: 0.15,
      duration: 180,
      onComplete: () => dot.destroy(),
    });
  },

  fireBullet(scene) {
    const player = scene.player;
    if (player) player.hasUsedRanged = true;
    this.updateAim(scene);

    const muzzle = KaelCombat.getStaffMuzzle(player);
    const theme = ElementThemes.kael;

    let tx = player.aimWorldX ?? muzzle.x + muzzle.forward * 400;
    let ty = player.aimWorldY ?? muzzle.y;
    let dx = tx - muzzle.x;
    let dy = ty - muzzle.y;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const angle = Math.atan2(dy, dx);

    this._muzzleFlash(scene, muzzle.x, muzzle.y);
    GameAudio?.boltShot?.();

    const destX = muzzle.x + dx * this.maxRange;
    const destY = muzzle.y + dy * this.maxRange;
    const duration = (this.maxRange / this.bulletSpeed) * 1000;

    const bolt = scene.add
      .ellipse(muzzle.x, muzzle.y, 36, 12, 0xffeeaa, 0.95)
      .setDepth(54)
      .setStrokeStyle(2, 0xff8833, 1)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setRotation(angle);

    const core = scene.add
      .circle(muzzle.x, muzzle.y, 5, 0xffffff, 0.9)
      .setDepth(55)
      .setBlendMode(Phaser.BlendModes.ADD);

    const hitCooldown = new Map();
    let prevX = muzzle.x;
    let prevY = muzzle.y;
    let trailAcc = 0;

    const flight = { t: 0 };
    scene.tweens.add({
      targets: flight,
      t: 1,
      duration,
      ease: "Linear",
      onUpdate: () => {
        const bx = muzzle.x + dx * this.maxRange * flight.t;
        const by = muzzle.y + dy * this.maxRange * flight.t;
        bolt.setPosition(bx, by);
        core.setPosition(bx, by);

        trailAcc += 16;
        if (trailAcc > 42) {
          trailAcc = 0;
          this._trailDot(scene, bx, by);
        }

        (scene.enemies ?? []).forEach((enemy) => {
          if (enemy.defeated) return;
          const last = hitCooldown.get(enemy) ?? 0;
          if (scene.time.now - last < 220) return;
          if (!KaelCombat.bulletHitsEnemy(prevX, prevY, bx, by, enemy, this.hitRadius)) return;
          hitCooldown.set(enemy, scene.time.now);
          CombatVfx.kaelBoltImpact(scene, bx, by);
          const dmg =
            scene.damageBuffUntil && scene.time.now < scene.damageBuffUntil
              ? this.bulletDamage + 1
              : this.bulletDamage;
          enemy.takeHit(dmg);
        });

        scene.dummies?.forEach((d) => {
          const spr = d.sprite;
          if (!spr?.active || spr.getData("defeated")) return;
          const last = hitCooldown.get(d) ?? 0;
          if (scene.time.now - last < 220) return;
          const proxy = { sprite: spr, defeated: false };
          if (!KaelCombat.bulletHitsEnemy(prevX, prevY, bx, by, proxy, this.hitRadius)) return;
          hitCooldown.set(d, scene.time.now);
          CombatVfx.kaelBoltImpact(scene, bx, by);
          scene.applyTutorialRangedHit?.(d);
        });

        prevX = bx;
        prevY = by;
      },
      onComplete: () => {
        bolt.destroy();
        core.destroy();
      },
    });
  },
};
