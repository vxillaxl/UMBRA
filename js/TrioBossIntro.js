/**
 * Cinemática del jefe trío (configurable por nivel).
 */
const TrioBossIntro = {
  play(scene, onComplete) {
    const bossCfg = scene.campaignCfg?.boss ?? CampaignLevels.get(scene.levelId ?? 1).boss;
    const lines = bossCfg.introLines ?? [];

    scene.fairyCinematic = true;
    scene.fairyPhaseStarted = false;
    PlayerRanged.setHeld(scene, false);
    EnemyProjectiles.clear(scene);

    const portalX = scene.hordePortalX;
    const footY = scene.feetLineY;
    const lid = scene.levelId ?? 1;
    GameAudio?.bossEntrance?.(lid);
    IntroCinematic.bossEntranceFx(scene, portalX, footY, lid);
    const surfaceY = KaelVisuals.getGroundSurfaceY(scene);
    const flyBoss = bossCfg.flying !== false;
    const groundBoss = !flyBoss;
    const { width, height } = scene.scale;
    const player = scene.player;

    this.createCinematicOverlay(scene, width, height, portalX, footY);

    scene.cameras.main.stopFollow();
    const watchX = Math.max(scene.spawnX + 100, portalX - scene.bgSegmentW * 1.05);
    player.sprite.setFlipX(false);

    scene.tweens.add({
      targets: player.sprite,
      x: watchX,
      duration: 1600,
      ease: "Sine.easeInOut",
    });

    scene.cameras.main.pan(portalX - width * 0.2, footY - height * 0.38, 1800, "Sine.easeInOut");

    scene.hordePortalSprite?.setTint(0xff88dd);
    this.startPortalPulse(scene, portalX, footY);

    scene.previewFairies = [];
    const layout = bossCfg.layout ?? [];
    layout.forEach((slot, idx) => {
      const key = `${slot.id}_idle_0`;
      if (!scene.textures.exists(key)) return;

      const sp = scene.add
        .sprite(portalX + (slot.x ?? 0), footY, key)
        .setOrigin(0.5, 1)
        .setScale(slot.scale ?? 1.2)
        .setFlipX(true)
        .setAlpha(0)
        .setDepth(38);

      EnemyVisuals.ensureMinHeight(
        sp,
        TrioBossController.previewMinHeight(slot, groundBoss, scene)
      );
      EnemyVisuals.capDisplayHeight(
        sp,
        TrioBossController.previewMaxHeight(slot, groundBoss, scene)
      );
      const fakePart = { enemyId: slot.id, def: EnemyRegistry.getDef(slot.id) };
      const standY = flyBoss
        ? TrioBossController.flyBossSpawnY(scene, slot)
        : TrioBossController.groundBossFeetY(scene, fakePart);
      sp.y = standY;
      scene.previewFairies.push(sp);

      scene.time.delayedCall(700 + idx * 500, () => {
        GameAudio?.enemySpawn?.();
        IntroCinematic.lightningStrike(scene, portalX + (slot.x ?? 0), standY - 50, 0.85);
        CombatVfx.portalBurst(scene, portalX + (slot.x ?? 0), standY - 40);
        scene.cameras.main.shake(120, 0.008);
        scene.tweens.add({
          targets: sp,
          alpha: 1,
          y: standY,
          duration: 500,
          ease: "Back.easeOut",
        });
        if (scene.anims.exists(`${slot.id}_idle`)) sp.play(`${slot.id}_idle`);
      });
    });

    let lineIdx = 0;
    const showNext = () => {
      if (lineIdx >= lines.length) {
        this.endIntro(scene, onComplete);
        return;
      }
      const line = lines[lineIdx++];
      this.showDialogue(scene, line, showNext);
    };

    scene.time.delayedCall(2400, showNext);
  },

  createCinematicOverlay(scene, width, height, portalX, footY) {
    scene.fairyCineTop = scene.add
      .rectangle(width / 2, height * 0.12, width, height * 0.28, 0x000000, 0.72)
      .setScrollFactor(0)
      .setDepth(280);
    scene.fairyCineBottom = scene.add
      .rectangle(width / 2, height * 0.88, width, height * 0.28, 0x000000, 0.72)
      .setScrollFactor(0)
      .setDepth(280);
    scene.fairyCineVignette = scene.add
      .rectangle(width / 2, height / 2, width, height, 0x000000, 0.35)
      .setScrollFactor(0)
      .setDepth(279);

    if (scene.textures.exists("particle_gold")) {
      scene.fairyCineParticles = scene.add.particles(portalX, footY - 60, "particle_gold", {
        speed: { min: 20, max: 60 },
        angle: { min: 230, max: 310 },
        scale: { start: 0.5, end: 0 },
        lifespan: 1200,
        frequency: 70,
        blendMode: "ADD",
      });
      scene.fairyCineParticles.setDepth(33);
    }
  },

  startPortalPulse(scene, portalX, footY) {
    scene.fairyPortalPulse = scene.time.addEvent({
      delay: 900,
      loop: true,
      callback: () => {
        if (!scene.fairyCinematic) return;
        CombatVfx.portalBurst(scene, portalX, footY - 50);
      },
    });
  },

  destroyCinematicOverlay(scene) {
    scene.fairyCineTop?.destroy();
    scene.fairyCineBottom?.destroy();
    scene.fairyCineVignette?.destroy();
    scene.fairyCineParticles?.destroy();
    scene.fairyPortalPulse?.remove();
    scene.fairyPortalPulse = null;
  },

  showDialogue(scene, line, onDone) {
    this.closeDialogue(scene);
    const { width, height } = scene.scale;

    const box = scene.add
      .rectangle(width / 2, height - 95, width * 0.72, 110, 0x0a0810, 0.92)
      .setScrollFactor(0)
      .setDepth(282)
      .setStrokeStyle(2, 0xd4af37, 0.8);

    const name = scene.add
      .text(width / 2, height - 145, line.speaker, {
        fontFamily: '"Cinzel Decorative", serif',
        fontSize: "17px",
        color: line.color ?? "#ffd87a",
        stroke: "#000",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(283);

    const body = scene.add
      .text(width / 2, height - 95, line.text, {
        fontFamily: '"Cinzel", serif',
        fontSize: "15px",
        color: "#f5e6c8",
        align: "center",
        wordWrap: { width: width * 0.62 },
        lineSpacing: 6,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(283);

    scene.fairyDialogue = { box, name, body, onDone };
    scene.time.delayedCall(2600, () => {
      if (scene.fairyDialogue?.onDone === onDone) {
        this.closeDialogue(scene);
        onDone?.();
      }
    });
  },

  closeDialogue(scene) {
    scene.fairyDialogue?.box?.destroy();
    scene.fairyDialogue?.name?.destroy();
    scene.fairyDialogue?.body?.destroy();
    scene.fairyDialogue = null;
  },

  destroyPreviews(scene) {
    scene.previewFairies?.forEach((sp) => {
      if (sp?.scene) scene.tweens.killTweensOf(sp);
      sp?.destroy();
    });
    scene.previewFairies = [];
  },

  endIntro(scene, onComplete) {
    this.closeDialogue(scene);
    this.destroyCinematicOverlay(scene);
    this.destroyPreviews(scene);

    const bossCfg = scene.campaignCfg?.boss;
    const { width } = scene.scale;
    scene.cameras.main.pan(
      scene.player.sprite.x - width * 0.12,
      scene.cameras.main.scrollY,
      800,
      "Sine.easeInOut",
      false,
      () => {
        scene.cameras.main.startFollow(scene.player.sprite, true, 0.08, 0);
        scene.cameras.main.setFollowOffset(-width * 0.12, -60);
        scene.fairyCinematic = false;
        scene.showBanner(bossCfg?.endBanner ?? "¡A POR ELLOS!", 0xffd87a);
        onComplete?.();
      }
    );
  },
};

const FairyBossIntro = TrioBossIntro;
