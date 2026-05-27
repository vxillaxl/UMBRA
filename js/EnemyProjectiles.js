/**
 * Proyectiles enemigos — visibles, con límite para rendimiento.
 */
const EnemyProjectiles = {
  MAX_BOLTS: 18,

  init(scene) {
    scene.homingBolts = [];
  },

  _makeBoltSprite(scene, x, y, theme, scale = 1.05) {
    const bolt = scene.add
      .image(x, y, theme.boltKey)
      .setDepth(56)
      .setScale(scale)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(theme.boltTint);

    const glow = scene.add
      .circle(x, y, 14 * scale, theme.boltTint, 0.35)
      .setDepth(55)
      .setBlendMode(Phaser.BlendModes.ADD);

    return { bolt, glow };
  },

  _makeArrowSprite(scene, x, y, theme, scale = 1.25) {
    const bolt = scene.add
      .ellipse(x, y, 52 * scale, 14 * scale, theme.boltTint, 0.95)
      .setDepth(56)
      .setStrokeStyle(2, 0xffffff, 0.85)
      .setBlendMode(Phaser.BlendModes.ADD);

    const glow = scene.add
      .circle(x, y, 12 * scale, theme.boltTint, 0.3)
      .setDepth(55)
      .setBlendMode(Phaser.BlendModes.ADD);

    return { bolt, glow };
  },

  spawnFairyBolt(scene, enemy, damage, speed = 240) {
    this.spawnTelegraphedBolt(scene, enemy, damage, speed);
  },

  spawnWizardSpell(scene, wizard, damage, speed = 265) {
    if (!scene.homingBolts) scene.homingBolts = [];
    if (scene.homingBolts.length >= this.MAX_BOLTS) return;
    const player = scene.player;
    if (!player?.sprite?.active || wizard.defeated) return;

    const theme = wizard.elementTheme ?? ElementThemes.arcane;
    const fromX = wizard.sprite.x + (wizard.facing >= 0 ? 40 : -40);
    const fromY = wizard.sprite.y - wizard.sprite.displayHeight * 0.55;
    const target = KaelCombat.getBodyCenter(player);

    wizard.facing = target.x >= wizard.sprite.x ? 1 : -1;
    wizard.sprite.setFlipX(wizard.facing < 0);

    const aimX = target.x;
    const aimY = target.y;
    const warn = scene.add
      .circle(aimX, aimY, 20, theme.boltTint, 0.22)
      .setDepth(48)
      .setStrokeStyle(2, theme.boltTint, 0.65);
    scene.tweens.add({
      targets: warn,
      scale: { from: 0.6, to: 1.15 },
      alpha: { from: 0.2, to: 0.55 },
      duration: 280,
      yoyo: true,
      repeat: 1,
    });

    scene.time.delayedCall(520, () => {
      warn.destroy();
      if (wizard.defeated) return;
      GameAudio?.wizardCast?.();
      CombatVfx.fairyCast(scene, fromX, fromY, theme, wizard.facing < 0);
      const angle = Math.atan2(aimY - fromY, aimX - fromX);
      this.spawnDirectedBolt(scene, fromX, fromY, theme, angle, damage, speed);
    });
  },

  spawnTelegraphedBolt(scene, enemy, damage, speed = 230, opts = {}) {
    if (!scene.homingBolts) scene.homingBolts = [];
    if (scene.homingBolts.length >= this.MAX_BOLTS) return;

    const player = scene.player;
    if (!player?.sprite?.active || enemy.defeated) return;

    const epic = opts.epic === true;
    const theme = enemy.elementTheme ?? ElementThemes.getFairy(enemy.enemyId);
    const wand = KaelCombat.getWandTip(enemy);
    const target = KaelCombat.getBodyCenter(player);

    enemy.facing = target.x >= enemy.sprite.x ? 1 : -1;
    enemy.sprite.setFlipX(enemy.facing < 0);

    const aimX = target.x;
    const aimY = target.y;
    const warnR = epic ? 46 : 28;
    const floorY = KaelVisuals.getPlayFloorY(scene);
    const gfx = [];

    const floorMark = scene.add
      .ellipse(aimX, floorY, warnR * 1.35, 38, theme.boltTint, epic ? 0.42 : 0.28)
      .setDepth(47)
      .setStrokeStyle(3, 0xffffff, 0.75);
    gfx.push(floorMark);

    const warn = scene.add
      .circle(aimX, aimY, warnR * 0.55, theme.boltTint, epic ? 0.3 : 0.18)
      .setDepth(54)
      .setStrokeStyle(epic ? 3 : 2, 0xffffff, epic ? 0.85 : 0.5);
    gfx.push(warn);

    const pulseTween = scene.tweens.add({
      targets: [warn, floorMark],
      scale: { from: 0.45, to: epic ? 1.25 : 1.1 },
      alpha: { from: 0.25, to: epic ? 0.88 : 0.6 },
      duration: epic ? 480 : 500,
      yoyo: true,
      repeat: epic ? 2 : 0,
    });

    const cleanup = () => {
      pulseTween?.remove?.();
      gfx.forEach((g) => {
        if (g?.scene) scene.tweens.killTweensOf(g);
        g?.destroy?.();
      });
    };

    const delay = epic ? 720 : 620;
    scene.time.delayedCall(delay, () => {
      cleanup();
      if (enemy.defeated) return;
      GameAudio?.forEnemy?.(enemy)?.();
      CombatVfx.fairyCast(scene, wand.x, wand.y, theme, enemy.facing < 0);
      if (epic) CombatVfx.sparkBurst(scene, wand.x, wand.y, 6, theme.particleTint);
      const angle = Math.atan2(aimY - wand.y, aimX - wand.x);
      this.spawnDirectedBolt(scene, wand.x, wand.y, theme, angle, damage, speed, {
        scale: epic ? 1.65 : 0.95,
        hitRadius: epic ? 42 : 30,
        homing: opts.homing ?? false,
        homingStrength: opts.homingStrength ?? 0.28,
      });
    });
  },

  /** Flecha visible (elfos) — sin telegraph largo, sale rápido. */
  spawnArrowBolt(scene, enemy, damage, speed = 280, spread = 0) {
    if (!scene.homingBolts) scene.homingBolts = [];
    if (scene.homingBolts.length >= this.MAX_BOLTS) return;
    const player = scene.player;
    if (!player?.sprite?.active || enemy.defeated) return;

    const theme = enemy.elementTheme ?? ElementThemes.getFairy(enemy.enemyId);
    const muzzle = KaelCombat.getWandTip(enemy);
    const target = KaelCombat.getBodyCenter(player);
    enemy.facing = target.x >= enemy.sprite.x ? 1 : -1;
    enemy.sprite.setFlipX(enemy.facing < 0);

    const base = Math.atan2(target.y - muzzle.y, target.x - muzzle.x) + spread;
    CombatVfx.sparkBurst(scene, muzzle.x, muzzle.y, 3, theme.particleTint);

    const { bolt, glow } = this._makeArrowSprite(scene, muzzle.x, muzzle.y, theme, 1.35);
    bolt.setRotation(base);
    glow.setPosition(muzzle.x, muzzle.y);

    scene.homingBolts.push({
      sprite: bolt,
      glow,
      homing: false,
      vx: Math.cos(base) * speed,
      vy: Math.sin(base) * speed,
      speed,
      damage,
      theme,
      hitRadius: 36,
      trailTimer: 0,
    });
  },

  spawnDirectedBolt(scene, x, y, theme, angle, damage, speed = 320, opts = {}) {
    if (!scene.homingBolts) scene.homingBolts = [];
    if (scene.homingBolts.length >= this.MAX_BOLTS) return;

    CombatVfx.fairyCast(scene, x, y, theme, false);
    const scale = opts.scale ?? 0.95;

    const { bolt, glow } = this._makeBoltSprite(scene, x, y, theme, scale);
    bolt.setRotation(angle);
    glow.setPosition(x, y);

    scene.homingBolts.push({
      sprite: bolt,
      glow,
      homing: opts.homing === true,
      homingStrength: opts.homingStrength ?? 0.3,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      speed,
      damage,
      theme,
      hitRadius: opts.hitRadius ?? 30,
      trailTimer: 0,
    });
  },

  _spawnTrail(scene, x, y, tint, size = 5) {
    if (!CombatVfx._canPlay(scene, "boltTrail", 40)) return;
    const t = scene.add
      .circle(x, y, size, tint, 0.55)
      .setDepth(54)
      .setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({ targets: t, alpha: 0, scale: 0.15, duration: 240, onComplete: () => t.destroy() });
  },

  update(scene, delta) {
    const player = scene.player;
    if (!player?.sprite?.active || !scene.homingBolts?.length) return;

    const target = KaelCombat.getBodyCenter(player);
    const dt = delta / 1000;
    const remaining = [];

    scene.homingBolts.forEach((bolt) => {
      if (!bolt.sprite?.active) return;

      bolt.trailTimer = (bolt.trailTimer ?? 0) + delta;
      if (bolt.trailTimer > 48) {
        bolt.trailTimer = 0;
        const big = (bolt.hitRadius ?? 30) >= 38;
        this._spawnTrail(scene, bolt.sprite.x, bolt.sprite.y, bolt.theme?.boltTint ?? 0xffffff, big ? 9 : 5);
      }

      if (bolt.homing) {
        let dx = target.x - bolt.sprite.x;
        let dy = target.y - bolt.sprite.y;
        const dist = Math.hypot(dx, dy) || 1;
        dx /= dist;
        dy /= dist;
        const strength = bolt.homingStrength ?? 0.35;
        if (bolt.vx == null) {
          bolt.vx = dx * bolt.speed;
          bolt.vy = dy * bolt.speed;
        }
        bolt.vx = bolt.vx * (1 - strength) + dx * bolt.speed * strength;
        bolt.vy = bolt.vy * (1 - strength) + dy * bolt.speed * strength;
        bolt.sprite.x += bolt.vx * dt;
        bolt.sprite.y += bolt.vy * dt;
        bolt.sprite.setRotation(Math.atan2(bolt.vy, bolt.vx));
      } else {
        bolt.sprite.x += bolt.vx * dt;
        bolt.sprite.y += bolt.vy * dt;
      }

      bolt.glow?.setPosition(bolt.sprite.x, bolt.sprite.y);

      const dist = Phaser.Math.Distance.Between(
        bolt.sprite.x,
        bolt.sprite.y,
        target.x,
        target.y
      );

      if (dist < bolt.hitRadius) {
        scene.takePlayerDamage?.(bolt.damage);
        CombatVfx.fairyHit(scene, bolt.sprite.x, bolt.sprite.y, bolt.theme);
        bolt.sprite.destroy();
        bolt.glow?.destroy();
        return;
      }

      if (
        bolt.sprite.x < -120 ||
        bolt.sprite.x > scene.WORLD_WIDTH + 120 ||
        bolt.sprite.y < -80 ||
        bolt.sprite.y > scene.scale.height + 80
      ) {
        bolt.sprite.destroy();
        bolt.glow?.destroy();
        return;
      }

      remaining.push(bolt);
    });

    scene.homingBolts = remaining;
  },

  spawnSkyMeteor(scene, targetX, damage = 12, theme = ElementThemes.arcane, opts = {}) {
    const floorY = opts.groundY ?? KaelVisuals.getPlayFloorY(scene);
    const x = Phaser.Math.Clamp(targetX, scene.spawnX + 60, scene.hordePortalX + 60);
    const epic = opts.epic === true;
    const radius = epic ? 58 : 40;
    const gfx = [];

    const warn = scene.add
      .circle(x, floorY, radius, 0xff5500, epic ? 0.55 : 0.38)
      .setDepth(47)
      .setStrokeStyle(epic ? 4 : 2, 0xffaa44, 0.95);
    gfx.push(warn);

    let metLabel = null;
    if (epic) {
      metLabel = scene.add
        .text(x, floorY - 46, "¡METEORO!", {
          fontFamily: '"Cinzel", serif',
          fontSize: "16px",
          color: "#ff8844",
          stroke: "#000",
          strokeThickness: 5,
        })
        .setOrigin(0.5)
        .setDepth(48);
      gfx.push(metLabel);
    }

    const pulseTween = scene.tweens.add({
      targets: warn,
      scale: { from: 0.55, to: 1.3 },
      alpha: { from: 0.3, to: epic ? 0.92 : 0.75 },
      duration: 280,
      yoyo: true,
      repeat: epic ? 4 : 3,
    });

    const cleanupWarn = () => {
      pulseTween?.remove?.();
      gfx.forEach((g) => {
        if (g?.scene) scene.tweens.killTweensOf(g);
        g?.destroy?.();
      });
    };

    scene.time.delayedCall(epic ? 1150 : 1050, () => {
      cleanupWarn();

      const startY = floorY - 420;
      const meteor = scene.add
        .image(x, startY, theme.boltKey)
        .setDepth(57)
        .setScale(epic ? 2.1 : 1.5)
        .setTint(theme.boltTint)
        .setBlendMode(Phaser.BlendModes.ADD);

      const trail = scene.add
        .circle(x, startY, epic ? 32 : 20, theme.boltTint, 0.4)
        .setDepth(56)
        .setBlendMode(Phaser.BlendModes.ADD);

      scene.tweens.add({
        targets: [meteor, trail],
        y: floorY - 12,
        duration: 280,
        ease: "Quad.easeIn",
        onUpdate: () => trail.setPosition(meteor.x, meteor.y + 12),
        onComplete: () => {
          CombatVfx.sparkBurst(scene, x, floorY - 24, 10, theme.particleTint);
          scene.cameras.main.shake(80, 0.008);

          const player = scene.player?.sprite;
          const hitR = epic ? 72 : 52;
          if (player?.active && Math.abs(player.x - x) < hitR && Math.abs(player.y - floorY) < 72) {
            scene.takePlayerDamage?.(damage);
          }

          meteor.destroy();
          trail.destroy();
        },
      });
    });
  },

  /** Guerrera en plataforma — tres lanzas en abanico. */
  spawnWarriorSpearVolley(scene, enemy, damage) {
    if (!scene.homingBolts) scene.homingBolts = [];
    if (scene.homingBolts.length >= this.MAX_BOLTS - 2) return;
    const player = scene.player;
    if (!player?.sprite?.active || enemy.defeated) return;

    const theme = enemy.elementTheme ?? ElementThemes.fire;
    const fromX = enemy.sprite.x;
    const fromY = enemy.sprite.y - enemy.sprite.displayHeight * 0.5;
    const target = KaelCombat.getBodyCenter(player);
    const base = Math.atan2(target.y - fromY, target.x - fromX);

    [-0.22, 0, 0.22].forEach((spread, i) => {
      scene.time.delayedCall(i * 70, () => {
        if (enemy.defeated) return;
        this.spawnDirectedBolt(scene, fromX, fromY, theme, base + spread, damage, 310, {
          scale: 1.2,
          hitRadius: 34,
        });
      });
    });
  },

  /** Segador en plataforma — media luna baja que barre el suelo. */
  spawnGrimCrescent(scene, enemy, damage) {
    if (!scene.homingBolts) scene.homingBolts = [];
    if (scene.homingBolts.length >= this.MAX_BOLTS) return;
    const player = scene.player;
    if (!player?.sprite?.active || enemy.defeated) return;

    const theme = enemy.elementTheme ?? ElementThemes.ice;
    const floorY = KaelVisuals.getPlayFloorY(scene);
    const px = player.sprite.x;
    const fromX = enemy.sprite.x + (enemy.facing >= 0 ? 50 : -50);
    const fromY = enemy.sprite.y - enemy.sprite.displayHeight * 0.45;

    const arc = scene.add
      .arc(fromX, floorY - 8, 90, Phaser.Math.DegToRad(200), Phaser.Math.DegToRad(340), false, theme.boltTint, 0.35)
      .setDepth(48)
      .setStrokeStyle(4, theme.boltTint, 0.9);
    scene.tweens.add({
      targets: arc,
      x: px,
      alpha: { from: 0.2, to: 0.75 },
      duration: 520,
      ease: "Sine.easeIn",
      onComplete: () => {
        if (player?.active && Math.abs(player.x - arc.x) < 100 && Math.abs(player.y - floorY) < 70) {
          scene.takePlayerDamage?.(damage);
        }
        arc.destroy();
      },
    });

    this.spawnDirectedBolt(scene, fromX, fromY, theme, Math.atan2(floorY - fromY, px - fromX), damage * 0.85, 240, {
      scale: 1.35,
      hitRadius: 40,
      homing: true,
      homingStrength: 0.18,
    });
  },

  clear(scene) {
    scene.homingBolts?.forEach((b) => {
      b.sprite?.destroy();
      b.glow?.destroy();
    });
    scene.homingBolts = [];
  },
};
