/**
 * Utilidades cinematográficas para la intro de UMBRA.
 */
const IntroCinematic = {
  setup(scene) {
    const { width, height } = scene.scale;
    scene.cineCam = scene.cameras.main;
    scene.cineCam.setZoom(1);
    scene.cineCam.setBackgroundColor("#000000");

    scene.camBackdrop = scene.add
      .rectangle(width / 2, height / 2, width * 4, height * 4, 0x000000, 1)
      .setDepth(-10)
      .setScrollFactor(1);

    const edgeW = 48;
    scene.edgeLeft = scene.add
      .rectangle(edgeW / 2, height / 2, edgeW, height + 200, 0x000000, 1)
      .setDepth(209)
      .setScrollFactor(0)
      .setAlpha(0);
    scene.edgeRight = scene.add
      .rectangle(width - edgeW / 2, height / 2, edgeW, height + 200, 0x000000, 1)
      .setDepth(209)
      .setScrollFactor(0)
      .setAlpha(0);

    scene.hitStopActive = false;
    scene.hitStopTimer = null;

    scene.letterboxTop = scene.add
      .rectangle(width / 2, 0, width, 56, 0x000000, 1)
      .setOrigin(0.5, 0)
      .setDepth(210)
      .setScrollFactor(0)
      .setAlpha(0);

    scene.letterboxBottom = scene.add
      .rectangle(width / 2, height, width, 56, 0x000000, 1)
      .setOrigin(0.5, 1)
      .setDepth(210)
      .setScrollFactor(0)
      .setAlpha(0);

    scene.sceneTint = scene.add
      .rectangle(width / 2, height / 2, width, height, 0x0c1830, 0)
      .setDepth(55)
      .setScrollFactor(0)
      .setBlendMode(Phaser.BlendModes.NORMAL);

    scene.fadeCurtain = scene.add
      .rectangle(width / 2, height / 2, width, height, 0x000000, 0)
      .setDepth(240)
      .setScrollFactor(0);

    scene.chapterCard = scene.add
      .text(width / 2, height * 0.22, "", {
        fontFamily: '"Cinzel", serif',
        fontSize: "18px",
        color: "#c9a84c",
        letterSpacing: 12,
      })
      .setOrigin(0.5)
      .setAlpha(0)
      .setDepth(215)
      .setScrollFactor(0)
      .setStroke("#000000", 3);
  },

  showLetterbox(scene, duration = 800) {
    scene.tweens.add({
      targets: [scene.letterboxTop, scene.letterboxBottom],
      alpha: 1,
      duration,
      ease: "Sine.easeOut",
    });
  },

  hideLetterbox(scene, duration = 600) {
    scene.tweens.add({
      targets: [scene.letterboxTop, scene.letterboxBottom],
      alpha: 0,
      duration,
    });
  },

  setTint(scene, color, alpha = 0.35, duration = 600) {
    scene.sceneTint.setFillStyle(color, 1);
    scene.sceneTint.setAlpha(0);
    scene.tweens.add({
      targets: scene.sceneTint,
      alpha: Math.min(alpha, 0.45),
      duration,
    });
  },

  clearTint(scene, duration = 500) {
    scene.tweens.add({
      targets: scene.sceneTint,
      alpha: 0,
      duration,
    });
  },

  getCenter(scene) {
    return {
      x: scene.scale.width * 0.5,
      y: scene.scale.height * 0.5,
    };
  },

  snapCenter(scene) {
    const { x, y } = IntroCinematic.getCenter(scene);
    scene.cineCam.centerOn(x, y);
  },

  setEdgeCurtains(scene, visible) {
    const alpha = visible ? 1 : 0;
    if (scene.edgeLeft) scene.edgeLeft.setAlpha(alpha);
    if (scene.edgeRight) scene.edgeRight.setAlpha(alpha);
  },

  zoomTo(scene, zoom, duration = 1400, ease = "Sine.easeInOut") {
    IntroCinematic.snapCenter(scene);
    const z = Phaser.Math.Clamp(zoom, 1, 1.06);
    IntroCinematic.setEdgeCurtains(scene, z > 1.01);
    scene.cineCam.zoomTo(z, duration, ease);
    if (duration > 0) {
      scene.time.delayedCall(duration, () => {
        if (scene.cineCam.zoom <= 1.01) IntroCinematic.setEdgeCurtains(scene, false);
      });
    }
  },

  panTo(scene) {
    IntroCinematic.snapCenter(scene);
  },

  focusOn(scene, x, y, zoom = 1.05, duration = 1100) {
    IntroCinematic.zoomTo(scene, zoom, duration);
  },

  resetCamera(scene, duration = 900) {
    IntroCinematic.snapCenter(scene);
    IntroCinematic.setEdgeCurtains(scene, false);
    scene.cineCam.zoomTo(1, duration, "Sine.easeOut");
    if (duration > 0) {
      const { x, y } = IntroCinematic.getCenter(scene);
      scene.cineCam.pan(x, y, duration, "Sine.easeOut");
    }
  },

  flash(scene, color = 0xfff8e7, peak = 0.75, duration = 220) {
    // Algunas escenas (como `Level1Scene`) no tienen `flashOverlay`.
    // En ese caso, usamos el flash nativo de la cámara para evitar crash.
    if (!scene?.flashOverlay?.setFillStyle || !scene?.tweens) {
      const cam = scene?.cameras?.main;
      if (cam?.flash) {
        const r = (color >> 16) & 255;
        const g = (color >> 8) & 255;
        const b = color & 255;
        cam.flash(duration, r, g, b);
      }
      return;
    }

    scene.flashOverlay.setFillStyle(color, 0);
    scene.flashOverlay.setAlpha(0);
    scene.tweens.add({
      targets: scene.flashOverlay,
      alpha: peak,
      duration: duration * 0.35,
      yoyo: true,
      ease: "Quad.easeOut",
      onComplete: () => scene.flashOverlay.setAlpha(0),
    });
  },

  hitStop(scene, ms = 90) {
    if (scene.hitStopActive) return;
    if (scene.hitStopTimer) scene.hitStopTimer.remove();

    scene.hitStopActive = true;
    scene.time.timeScale = 0.06;
    scene.hitStopTimer = scene.time.delayedCall(ms, () => {
      scene.time.timeScale = 1;
      scene.hitStopActive = false;
      scene.hitStopTimer = null;
    });
  },

  slowMo(scene, scale = 0.45, duration = 500) {
    scene.time.timeScale = scale;
    scene.time.delayedCall(duration, () => {
      if (!scene.hitStopActive) scene.time.timeScale = 1;
    });
  },

  punchZoom(scene, zoom = 1.05, duration = 220) {
    IntroCinematic.snapCenter(scene);
    scene.cineCam.zoomTo(zoom, duration * 0.45, "Quad.easeOut");
    scene.time.delayedCall(duration * 0.5, () => {
      scene.cineCam.zoomTo(1, duration * 0.55, "Sine.easeOut");
      IntroCinematic.setEdgeCurtains(scene, false);
    });
  },

  vignettePulse(scene, peak = 0.55, duration = 400) {
    scene.tweens.add({
      targets: scene.darkOverlay,
      alpha: peak,
      duration: duration * 0.4,
      yoyo: true,
      ease: "Sine.easeInOut",
    });
  },

  fadeToBlack(scene, duration = 500, onMid = null) {
    scene.fadeCurtain.setAlpha(0);
    return new Promise((resolve) => {
      scene.tweens.add({
        targets: scene.fadeCurtain,
        alpha: 1,
        duration,
        ease: "Sine.easeIn",
        onComplete: () => {
          if (onMid) onMid();
          scene.tweens.add({
            targets: scene.fadeCurtain,
            alpha: 0,
            duration: duration * 0.85,
            delay: 120,
            ease: "Sine.easeOut",
            onComplete: resolve,
          });
        },
      });
    });
  },

  showChapter(scene, line1, line2, hold = 1400) {
    const text = line2 ? `${line1}\n${line2}` : line1;
    scene.chapterCard.setText(text);
    scene.chapterCard.setAlpha(0);
    scene.chapterCard.setScale(0.92);

    scene.tweens.add({
      targets: scene.chapterCard,
      alpha: 1,
      scale: 1,
      duration: 700,
      ease: "Back.easeOut",
    });

    scene.time.delayedCall(hold, () => {
      scene.tweens.add({
        targets: scene.chapterCard,
        alpha: 0,
        duration: 500,
      });
    });
  },

  speedLines(scene, x, y, direction = -1) {
    const g = scene.add.graphics().setDepth(88).setAlpha(0.7);
    g.lineStyle(2, 0xffffff, 0.5);
    for (let i = 0; i < 8; i++) {
      const oy = Phaser.Math.Between(-40, 40);
      g.lineBetween(x, y + oy, x + direction * 90, y + oy);
    }
    scene.tweens.add({
      targets: g,
      alpha: 0,
      x: g.x + direction * 30,
      duration: 280,
      onComplete: () => g.destroy(),
    });
  },

  shockwave(scene, x, y, color = 0xffd87a) {
    const ring = scene.add
      .circle(x, y, 10, color, 0)
      .setStrokeStyle(4, color, 0.85)
      .setDepth(87);
    scene.tweens.add({
      targets: ring,
      scaleX: 14,
      scaleY: 14,
      alpha: 0,
      duration: 480,
      ease: "Quad.easeOut",
      onComplete: () => ring.destroy(),
    });
  },

  spawnImpact(scene, x, y, scale = 1) {
    GameAudio?.enemySpawn?.();
    scene.playVfxAt(x, y, "lightning_hit", 0.9 * scale);
    scene.playVfxAt(x + 12, y, "priest_burst", 0.8 * scale);
    scene.burstGoldParticles?.(x, y, 18);
    IntroCinematic.shockwave(scene, x, y);
  },

  /** Rayo vertical + destello (Umbra / jefes). */
  lightningStrike(scene, x, y, scale = 1) {
    const g = scene.add.graphics().setDepth(92).setBlendMode(Phaser.BlendModes.ADD);
    const h = 220 * scale;
    const w = 28 * scale;
    g.lineStyle(3, 0xaaccff, 0.95);
    g.fillStyle(0xffffff, 0.85);
    let py = y - h;
    let px = x;
    const segs = 9;
    g.beginPath();
    g.moveTo(px, py);
    for (let i = 1; i <= segs; i++) {
      py += h / segs;
      px = x + Phaser.Math.Between(-w, w);
      g.lineTo(px, py);
    }
    g.strokePath();
    g.fillCircle(x, y, 14 * scale);
    scene.tweens.add({
      targets: g,
      alpha: 0,
      duration: 320,
      ease: "Quad.easeIn",
      onComplete: () => g.destroy(),
    });
    IntroCinematic.flash(scene, 0xccddff, 0.55, 180);
    IntroCinematic.shockwave(scene, x, y, 0x88aaff);
    if (scene.burstGoldParticles) scene.burstGoldParticles(x, y, 12);
  },

  /** Golpe de espada cinematográfico al matar enemigo en intro. */
  swordKillBurst(scene, x, y, facing = 1) {
    // Sonido de espada (Kael) en la cinemática de la intro.
    GameAudio?.swordSlashLight?.();
    GameAudio?.enemySpawn?.();
    GameAudio?.bossMissile?.();
    const g = scene.add.graphics().setDepth(91).setBlendMode(Phaser.BlendModes.ADD);
    g.lineStyle(5, 0xffffff, 0.9);
    g.lineBetween(x - 70 * facing, y - 50, x + 90 * facing, y + 30);
    g.lineStyle(3, 0xffeeaa, 0.7);
    g.lineBetween(x - 40 * facing, y - 20, x + 55 * facing, y + 10);
    scene.tweens.add({
      targets: g,
      alpha: 0,
      scaleX: 1.4,
      scaleY: 1.4,
      duration: 220,
      onComplete: () => g.destroy(),
    });

    IntroCinematic.flash(scene, 0xffffff, 0.72, 140);
    IntroCinematic.flash(scene, 0xffd87a, 0.45, 200);
    scene.playVfxAt(x, y - 20, "lightning_hit", 1.15);
    scene.playVfxAt(x + facing * 25, y, "priest_burst", 1);
    scene.playVfxAt(x - facing * 15, y + 10, "explosion_big", 0.85);
    IntroCinematic.shockwave(scene, x, y, 0xffaa66);
    IntroCinematic.shockwave(scene, x, y - 10, 0xffffff);
    if (scene.burstGoldParticles) scene.burstGoldParticles(x, y, 32);
    for (let i = 0; i < 6; i++) {
      const spark = scene.add
        .circle(x + Phaser.Math.Between(-50, 50), y + Phaser.Math.Between(-40, 20), Phaser.Math.Between(3, 8), 0xffffff, 0.9)
        .setDepth(90)
        .setBlendMode(Phaser.BlendModes.ADD);
      scene.tweens.add({
        targets: spark,
        x: spark.x + Phaser.Math.Between(-80, 80),
        y: spark.y + Phaser.Math.Between(-60, 40),
        alpha: 0,
        scale: 0,
        duration: Phaser.Math.Between(280, 520),
        onComplete: () => spark.destroy(),
      });
    }
    scene.cameras?.main?.shake(180, 0.018);
  },

  bossEntranceFx(scene, portalX, footY, levelId) {
    GameAudio?.bossEntrance?.(levelId);
    GameAudio?.enemySpawn?.();
    const lid = levelId ?? 1;
    if (lid === 4) {
      IntroCinematic.lightningStrike(scene, portalX, footY - 120, 1.4);
      IntroCinematic.lightningStrike(scene, portalX - 60, footY - 90, 0.9);
      IntroCinematic.lightningStrike(scene, portalX + 55, footY - 100, 0.85);
      IntroCinematic.flash(scene, 0xff2244, 0.5, 350);
      scene.cameras?.main?.shake(500, 0.028);
      return;
    }
    if (lid === 3) {
      IntroCinematic.flash(scene, 0xff4422, 0.45, 280);
      IntroCinematic.shockwave(scene, portalX, footY - 40, 0xff6644);
      scene.cameras?.main?.shake(400, 0.022);
      return;
    }
    if (lid === 2) {
      for (let i = 0; i < 5; i++) {
        scene.time.delayedCall(i * 90, () => {
          IntroCinematic.shockwave(scene, portalX + Phaser.Math.Between(-80, 80), footY - 60, 0x88ffaa);
        });
      }
      IntroCinematic.flash(scene, 0x88ffcc, 0.35, 220);
      return;
    }
    IntroCinematic.lightningStrike(scene, portalX, footY - 80, 1);
    IntroCinematic.flash(scene, 0xcc88ff, 0.4, 260);
  },
};
