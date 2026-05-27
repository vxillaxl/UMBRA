/**
 * Intro nivel 4 — Umbra en el trono envía a los guardianes minotauro.
 */
const UmbraBossIntro = {
  play(scene, onComplete) {
    const bossCfg = scene.campaignCfg?.boss ?? {};
    const lines = bossCfg.introLines ?? [];
    const portalX = scene.hordePortalX;
    const footY = scene.feetLineY;
    const { width, height } = scene.scale;
    const player = scene.player;

    scene.fairyCinematic = true;
    scene.fairyPhaseStarted = false;
    PlayerRanged.setHeld(scene, false);
    EnemyProjectiles.clear(scene);
    GameAudio?.umbraEntrance?.();
    IntroCinematic.bossEntranceFx(scene, portalX, footY, 4);

    const umbraX = portalX + Math.round(scene.bgSegmentW * 0.35);
    const umbraY = TrioBossController.groundBossFeetY(scene, {
      enemyId: "umbra",
      def: EnemyRegistry.getDef("umbra"),
    });

    TrioBossIntro.createCinematicOverlay(scene, width, height, portalX, footY);
    scene.cameras.main.stopFollow();
    const watchX = Math.max(scene.spawnX + 100, portalX - scene.bgSegmentW * 0.9);
    player.sprite.setFlipX(false);

    scene.tweens.add({
      targets: player.sprite,
      x: watchX,
      duration: 1400,
      ease: "Sine.easeInOut",
    });

    scene.cameras.main.pan(umbraX - width * 0.15, footY - height * 0.42, 1600, "Sine.easeInOut");
    scene.hordePortalSprite?.setTint(0xff2244);
    TrioBossIntro.startPortalPulse(scene, portalX, footY);

    scene.previewFairies = [];
    const umbraKey = scene.textures.exists("umbra_idle_0") ? "umbra_idle_0" : "troll2_idle_0";
    const umbraSp = scene.add
      .sprite(umbraX, umbraY, umbraKey)
      .setOrigin(0.5, 1)
      .setScale(1.35)
      .setFlipX(true)
      .setAlpha(0)
      .setDepth(40);
    EnemyVisuals.ensureMinHeight(umbraSp, 460);
    EnemyVisuals.capDisplayHeight(umbraSp, 560);
    scene.previewFairies.push(umbraSp);

    scene.tweens.add({
      targets: umbraSp,
      alpha: 1,
      duration: 700,
      delay: 400,
      ease: "Cubic.easeOut",
      onStart: () => {
        IntroCinematic.lightningStrike(scene, umbraX, umbraY - 90, 1.2);
      },
    });
    if (scene.anims.exists("umbra_idle")) umbraSp.play("umbra_idle");
    else if (scene.anims.exists("troll2_idle")) umbraSp.play("troll2_idle");

    const sendMinotaurs = () => {
      GameAudio?.enemySpawn?.();
      ["minotaur1", "minotaur3"].forEach((id, idx) => {
        const key = scene.textures.exists(`${id}_idle_0`) ? `${id}_idle_0` : `troll${idx === 0 ? 1 : 3}_idle_0`;
        const slotX = portalX + (idx === 0 ? -120 : 120);
        const standY = TrioBossController.groundBossFeetY(scene, {
          enemyId: id,
          def: EnemyRegistry.getDef(id),
        });
        const sp = scene.add
          .sprite(portalX, standY + 40, key)
          .setOrigin(0.5, 1)
          .setScale(1.32)
          .setFlipX(true)
          .setAlpha(0)
          .setDepth(39);
        scene.previewFairies.push(sp);
        scene.tweens.add({
          targets: sp,
          alpha: 1,
          x: slotX,
          y: standY,
          duration: 900,
          delay: idx * 200,
          ease: "Quad.easeOut",
          onStart: () => CombatVfx.portalBurst(scene, portalX, standY - 30),
        });
        const anim = scene.anims.exists(`${id}_walk`) ? `${id}_walk` : `troll${idx === 0 ? 1 : 3}_walk`;
        if (scene.anims.exists(anim)) sp.play(anim);
      });
      scene.cameras.main.shake(280, 0.015);
    };

    let lineIdx = 0;
    const showNext = () => {
      if (lineIdx >= lines.length) {
        scene.time.delayedCall(600, () => {
          TrioBossIntro.endIntro(scene, onComplete);
        });
        return;
      }
      const line = lines[lineIdx++];
      if (lineIdx === 2) sendMinotaurs();
      TrioBossIntro.showDialogue(scene, line, showNext);
    };

    scene.time.delayedCall(2200, showNext);
  },
};
