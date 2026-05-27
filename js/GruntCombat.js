/**
 * Ataques únicos de la horda por tipo (guerrera, segador, plataforma).
 */
const GruntCombat = {
  tryAttack(enemy) {
    if (enemy.defeated || enemy.state === "attack") return false;
    if ((enemy.scene.homingBolts?.length ?? 0) >= EnemyProjectiles.MAX_BOLTS) return false;

    const dist = enemy.distanceToPlayer();
    if (enemy.attackMode === "warrior") {
      if (dist > enemy.attackRange + 40) return false;
      enemy.playAttack(() => {
        if (enemy.defeated) return;
        GruntCombat.warriorDashSlash(enemy);
      });
      return true;
    }
    if (enemy.attackMode === "grim") {
      if (dist > enemy.rangedMax) return false;
      enemy.playAttack(() => {
        if (enemy.defeated) return;
        GruntCombat.grimSoulArc(enemy);
      });
      return true;
    }
    return false;
  },

  tryPlatformAttack(enemy) {
    if (enemy.defeated || enemy.state === "attack") return false;
    if ((enemy.scene.homingBolts?.length ?? 0) >= EnemyProjectiles.MAX_BOLTS - 2) return false;

    if (enemy.def?.kind === "warrior") {
      enemy.playAttack(() => {
        if (enemy.defeated) return;
        EnemyProjectiles.spawnWarriorSpearVolley(enemy.scene, enemy, enemy.projectileDamage);
      });
      return true;
    }
    if (enemy.def?.kind === "grim") {
      enemy.playAttack(() => {
        if (enemy.defeated) return;
        EnemyProjectiles.spawnGrimCrescent(enemy.scene, enemy, enemy.projectileDamage);
      });
      return true;
    }
    enemy.playAttack(() => {
      if (enemy.defeated) return;
      EnemyProjectiles.spawnWizardSpell(
        enemy.scene,
        enemy,
        enemy.projectileDamage,
        enemy.projectileSpeed
      );
    });
    return true;
  },

  warriorDashSlash(enemy) {
    const scene = enemy.scene;
    const player = scene.player?.sprite;
    if (!player?.active) return;

    const dir = player.x >= enemy.sprite.x ? 1 : -1;
    enemy.facing = dir;
    enemy.sprite.setFlipX(dir < 0);
    const startX = enemy.sprite.x;
    const dashX = Phaser.Math.Clamp(startX + dir * 140, scene.spawnX + 40, scene.WORLD_WIDTH - 40);

    scene.tweens.add({
      targets: enemy.sprite,
      x: dashX,
      duration: 180,
      ease: "Quad.easeOut",
      onComplete: () => {
        if (enemy.defeated) return;
        const hit = Math.abs(player.x - enemy.sprite.x) <= enemy.attackRange + 50;
        if (hit) scene.takePlayerDamage?.(enemy.damage);
        CombatVfx.hitFlash(scene, enemy.sprite.x + dir * 30, enemy.sprite.y - 80);
      },
    });
  },

  grimSoulArc(enemy) {
    const scene = enemy.scene;
    const theme = enemy.elementTheme ?? ElementThemes.getFairy(enemy.enemyId);
    const fromX = enemy.sprite.x;
    const fromY = enemy.sprite.y - enemy.sprite.displayHeight * 0.55;
    const player = scene.player;
    if (!player?.sprite?.active) return;

    const target = KaelCombat.getBodyCenter(player);
    enemy.facing = target.x >= fromX ? 1 : -1;
    enemy.sprite.setFlipX(enemy.facing < 0);

    [-0.35, 0, 0.35].forEach((spread, i) => {
      scene.time.delayedCall(i * 90, () => {
        if (enemy.defeated) return;
        const angle = Math.atan2(target.y - fromY, target.x - fromX) + spread;
        EnemyProjectiles.spawnDirectedBolt(
          scene,
          fromX,
          fromY,
          theme,
          angle,
          enemy.projectileDamage,
          enemy.projectileSpeed * 0.92
        );
      });
    });
  },
};
