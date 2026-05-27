/**
 * Cinemática final — unión de fragmentos y victoria de Valdris.
 */
const CampaignVictoryFinale = {
  play(scene, onDone) {
    const cfg = scene.campaignCfg ?? CampaignLevels.get(4);
    const { width, height } = scene.scale;
    const px = scene.player?.sprite?.x ?? width / 2;
    const py = scene.player?.sprite?.y ?? scene.feetLineY;
    const portalX = scene.hordePortalX;
    const footY = scene.feetLineY;

    GameAudio?.victory?.();
    scene.cameras.main.stopFollow();
    scene.cameras.main.pan(px, py - 160, 500);
    scene.cameras.main.zoomTo(1.12, 900, "Sine.easeInOut");

    const veil = scene.add
      .rectangle(width / 2, height / 2, width, height, 0x000000, 0)
      .setScrollFactor(0)
      .setDepth(400);
    scene.tweens.add({ targets: veil, fillAlpha: 0.82, duration: 900 });

    const rays = scene.add
      .rectangle(width / 2, height * 0.42, width * 1.4, height * 0.55, 0xffd87a, 0.08)
      .setScrollFactor(0)
      .setDepth(399)
      .setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({
      targets: rays,
      alpha: { from: 0.05, to: 0.22 },
      scaleX: { from: 0.8, to: 1.15 },
      duration: 1400,
      yoyo: true,
      repeat: 2,
    });

    const fragColors = [0xff6644, 0x66aaff, 0xcc66ff, 0xffd87a];
    const frags = fragColors.map((tint, i) => {
      const ang = (i / 4) * Math.PI * 2 - Math.PI / 2;
      const dist = 160;
      const s = scene.add
        .circle(px + Math.cos(ang) * dist, py - 260 + Math.sin(ang) * dist * 0.4, 24, tint, 0.95)
        .setDepth(410)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setStrokeStyle(4, 0xffffff, 1)
        .setScale(0.4);
      scene.tweens.add({
        targets: s,
        scale: 1.2,
        duration: 500,
        delay: 200 + i * 120,
        ease: "Back.easeOut",
      });
      scene.tweens.add({
        targets: s,
        x: portalX,
        y: footY - 380,
        duration: 2400,
        delay: 500 + i * 200,
        ease: "Cubic.easeInOut",
      });
      return s;
    });

    if (scene.textures.exists("particle_gold")) {
      const trail = scene.add.particles(px, py - 120, "particle_gold", {
        speed: { min: 40, max: 140 },
        angle: { min: 240, max: 300 },
        scale: { start: 1, end: 0 },
        lifespan: 1200,
        frequency: 40,
        blendMode: "ADD",
        tint: [0xffffff, 0xffd87a, 0xa8f0ff],
      });
      trail.setDepth(408);
      scene.time.delayedCall(3200, () => trail.destroy());
    }

    scene.time.delayedCall(3000, () => {
      frags.forEach((f) => f.destroy());
      scene.cameras.main.flash(1200, 255, 250, 255);
      scene.cameras.main.shake(900, 0.045);
      GameAudio?.crystalComplete?.();

      const burst = scene.add
        .circle(portalX, footY - 350, 50, 0xffffff, 1)
        .setDepth(412)
        .setBlendMode(Phaser.BlendModes.ADD);
      scene.tweens.add({
        targets: burst,
        scale: 16,
        alpha: 0,
        duration: 1800,
        ease: "Cubic.easeOut",
        onComplete: () => burst.destroy(),
      });

      if (scene.hordePortalSprite?.active) {
        scene.tweens.add({
          targets: scene.hordePortalSprite,
          scale: scene.hordePortalSprite.scale * 1.5,
          alpha: 1,
          duration: 1100,
        });
      }
    });

    scene.time.delayedCall(4000, () => {
      const k = scene.player?.sprite;
      if (k?.active) {
        scene.cameras.main.zoomTo(1.45, 1600, "Sine.easeInOut");
        scene.tweens.add({
          targets: k,
          y: k.y - 35,
          duration: 650,
          yoyo: true,
          repeat: 3,
          ease: "Sine.easeInOut",
          onYoyo: () => GameAudio?.attackSwing?.(),
        });
      }
    });

    scene.time.delayedCall(5600, () => {
      const title = scene.add
        .text(
          width / 2,
          height * 0.34,
          cfg.victoryTitle ?? "¡VALDRIS LIBERADO!",
          {
            fontFamily: '"Cinzel Decorative", serif',
            fontSize: "52px",
            color: "#ffd87a",
            stroke: "#000",
            strokeThickness: 8,
            align: "center",
          }
        )
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(420)
        .setAlpha(0)
        .setScale(0.7);

      const body = scene.add
        .text(
          width / 2,
          height * 0.5,
          cfg.victoryBody ?? "El cristal está completo.\nKael, el último guardián, ha vencido.",
          {
            fontFamily: '"Cinzel", serif',
            fontSize: "24px",
            color: "#e8f4ff",
            align: "center",
            lineSpacing: 14,
          }
        )
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(420)
        .setAlpha(0);

      scene.tweens.add({
        targets: title,
        alpha: 1,
        scale: 1,
        duration: 1100,
        ease: "Back.easeOut",
      });
      scene.tweens.add({ targets: body, alpha: 1, duration: 900, delay: 350 });
      scene.time.delayedCall(4800, () => {
        veil.destroy();
        rays.destroy();
        title.destroy();
        body.destroy();
        scene.cameras.main.zoomTo(1, 500);
        onDone?.();
      });
    });
  },
};
