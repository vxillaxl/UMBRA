/**
 * Recorrido de campaña — enemigos por nivel, jefe trío en el portal.
 */
const CampaignHorde = {
  AGGRO_RANGE: 580,
  FLYING_AGGRO_RANGE: 620,

  init(scene) {
    scene.fairyPhaseStarted = false;
    scene.fairyPhaseDone = false;
    scene.fairyCinematic = false;
    scene.fairyTrioSpawned = false;
    scene.fairyTrioActive = false;
    scene.journeyStarted = false;
    scene.magosTotal = 0;
    scene.magosKilled = 0;
    scene.portalBossTriggered = false;
  },

  gruntWave(scene) {
    return scene.campaignCfg?.gruntWave ?? "wizard";
  },

  syncEnemyFeet(scene) {
    CharacterAlignment.syncAll(scene);
  },

  start(scene) {
    scene.journeyStarted = true;
    scene.magosKilled = 0;

    const route = scene.campaignRoute ?? Level1Route;
    const placements = route.getEnemyPlacements(scene);
    scene.magosTotal = placements.length;
    const wave = this.gruntWave(scene);

    placements.forEach((p, i) => {
      if (p.flying) {
        const flyer = new FlyingWizard(scene, {
          enemyId: p.enemyId,
          x: p.x,
          hp: p.hp,
          damage: p.damage,
          dormant: true,
          aggroRange: this.FLYING_AGGRO_RANGE,
          platformTop: p.y,
        });
        scene.enemies.push(flyer);
        return;
      }

      const def = EnemyRegistry.getDef(p.enemyId);
      const platformSniper = p.platformSniper === true;
      let attackMode = "melee";
      if (platformSniper) attackMode = "platform";
      else if (def?.kind === "warrior") attackMode = "warrior";
      else if (def?.kind === "grim") attackMode = "grim";
      else if (def?.kind === "fairy" || def?.kind === "elf") attackMode = "ranged";

      const e = new CampaignEnemy(scene, {
        enemyId: p.enemyId,
        x: p.x,
        scale: p.scale,
        zoneId: scene.levelId ?? 1,
        hp: p.hp,
        damage: p.damage,
        wave,
        moveSpeed: platformSniper ? 0 : (p.moveSpeed ?? 100) + i * 2,
        attackRange: platformSniper ? 640 : attackMode === "warrior" ? 110 : attackMode === "grim" ? 480 : attackMode === "ranged" ? 420 : 92,
        attackMode,
        platformSniper,
        alwaysChase: false,
        dormant: true,
        aggroRange: platformSniper ? this.FLYING_AGGRO_RANGE : this.AGGRO_RANGE,
        surfaceY: EnemyVisuals.resolveSurfaceY(scene, p.y),
        spawnY: p.y,
        elementTheme: platformSniper ? ElementThemes.getFairy(p.enemyId) : undefined,
        projectileDamage: p.damage,
        projectileSpeed: 300,
        spellCooldownMs: 1500,
      });
      e.homeX = p.x;
      e.homeY = e.sprite.y;
      scene.enemies.push(e);
    });

    this.syncEnemyFeet(scene);
    scene.time.delayedCall(0, () => this.syncEnemyFeet(scene));
    scene.time.delayedCall(100, () => this.syncEnemyFeet(scene));
    scene.time.delayedCall(400, () => this.syncEnemyFeet(scene));

    this.updateHud(scene);
    const cfg = scene.campaignCfg ?? CampaignLevels.get(1);
    CampaignHud.setZone(cfg.zoneTitle, cfg.zoneSubtitle);
    scene.showBanner(cfg.startBanner, 0x88ffcc);
    const seg = scene.bgSegmentW;
    Level1Pickups.spawnHealRune(scene, scene.spawnX + 220, scene.feetLineY);
    Level1Pickups.spawnHealRune(scene, scene.spawnX + seg * 3.2, scene.feetLineY);
    Level1Pickups.spawnPowerRune(scene, scene.spawnX + seg * 5.1, scene.feetLineY);
  },

  update(scene) {
    if (!scene.journeyStarted || scene.fairyCinematic) return;
    if (scene.fairyPhaseStarted && !scene.fairyTrioActive) return;

    if (!scene.portalBossTriggered && !scene.fairyPhaseStarted) {
      const px = scene.player?.sprite?.x ?? 0;
      const dist = Math.abs(px - scene.hordePortalX);
      if (dist < scene.portalTriggerRadius) {
        scene.portalBossTriggered = true;
        this.triggerBoss(scene);
      }
    }
  },

  onGruntKilled(scene) {
    scene.magosKilled += 1;
    this.pruneDefeated(scene);
    this.updateHud(scene);

    const left = scene.magosTotal - scene.magosKilled;
    if (left === 0 && !scene.fairyPhaseStarted) {
      scene.showBanner("Camino despejado — ¡al portal!", 0xa8f0ff);
    }
  },

  pruneDefeated(scene) {
    scene.enemies = scene.enemies.filter((e) => {
      if (e.defeated) {
        e.destroy();
        return false;
      }
      return true;
    });
  },

  updateHud(scene) {
    if (scene.fairyPhaseStarted) return;
    const left = scene.magosTotal - scene.magosKilled;
    const px = scene.player?.sprite?.x ?? scene.spawnX;
    const distPortal = Math.max(0, scene.hordePortalX - px);
    const pct = Math.min(100, Math.round((1 - distPortal / (scene.hordePortalX - scene.spawnX)) * 100));
    const cfg = scene.campaignCfg ?? CampaignLevels.get(1);

    CampaignHud.setZone(cfg.zoneTitle, `${pct}% del recorrido`);
    const gruntLabel =
      scene.levelId === 4
        ? "Sombras"
        : scene.levelId === 2
          ? "Guerreras"
          : scene.levelId === 3
            ? "Segadores"
            : "Magos";
    CampaignHud.setStats(`${gruntLabel} restantes: ${left} / ${scene.magosTotal}`);
  },

  clearGrunts(scene) {
    const wave = this.gruntWave(scene);
    scene.enemies.filter((e) => e.wave === wave).forEach((e) => e.destroy());
    scene.enemies = scene.enemies.filter((e) => e.wave !== wave);
  },

  triggerBoss(scene) {
    if (scene.fairyPhaseStarted) return;
    scene.journeyStarted = false;
    this.clearGrunts(scene);
    EnemyProjectiles.clear(scene);

    GameAudio?.startDarkBossMusic?.();
    // Nivel 4: trío Umbra + 2 guardianes (misma cinemática que otros jefes).
    TrioBossIntro.play(scene, () => this.spawnBoss(scene));
  },

  spawnBoss(scene) {
    if (scene.fairyTrioSpawned) return;
    scene.fairyTrioSpawned = true;
    scene.fairyPhaseStarted = true;
    scene.fairyTrioActive = true;
    EnemyProjectiles.clear(scene);

    const bossCfg = scene.campaignCfg?.boss;
    TrioBossController.spawn(scene);
    scene.showBanner(bossCfg?.spawnBanner ?? "¡JEFE FINAL!", 0xff99ff);
  },

  onBossDefeated(scene) {
    if (scene.fairyPhaseDone) return;
    scene.fairyPhaseDone = true;
    scene.fairyTrioActive = false;
    TrioBossController.clearHazardGfx?.(scene);

    scene.enemies = scene.enemies.filter((e) => {
      if (e.trioBossPart || e.fairyBossPart) {
        e.destroy();
        return false;
      }
      return true;
    });

    TrioBossController.destroy(scene);
    EnemyProjectiles.clear(scene);
    const bossCfg = scene.campaignCfg?.boss;
    scene.showBanner(bossCfg?.defeatedBanner ?? "¡JEFE DERROTADO!", 0xa8f0ff);
    scene.time.delayedCall(600, () => scene.spawnCrystalBeacon());
    scene.time.delayedCall(1600, () => scene.dropCrystalFragment());
  },
};

/** Alias */
const Level1Horde = CampaignHorde;
