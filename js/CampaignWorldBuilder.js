/**
 * Mundo de campaña — fondo por nivel, terreno de ruta, portal.
 */
const CampaignWorldBuilder = {
  resolveBgKey(scene) {
    const levelId = scene.levelId ?? 1;
    const cfg = scene.campaignCfg ?? CampaignLevels.get(levelId);
    const preferred = cfg.bgKey ?? "forest_bg";
    if (scene.textures.exists(preferred)) return preferred;

    if (levelId === 4) {
      if (scene.textures.exists("throne_bg")) return "throne_bg";
      if (scene.textures.exists("cripta_bg")) return "cripta_bg";
      return preferred;
    }
    if (levelId === 3) {
      if (scene.textures.exists("cripta_bg")) return "cripta_bg";
      if (scene.textures.exists("catacomb_bg")) return "catacomb_bg";
      return preferred;
    }
    if (levelId === 2 && scene.textures.exists("catacomb_bg")) return "catacomb_bg";
    if (scene.textures.exists("forest_bg")) return "forest_bg";
    return preferred;
  },

  build(scene) {
    const cfg = scene.campaignCfg ?? CampaignLevels.get(scene.levelId ?? 1);
    const bgKey = this.resolveBgKey(scene);
    const { height } = scene.scale;
    scene.levelPickups = scene.levelPickups ?? [];
    scene.feetLineY = Math.round(height * 0.76);

    const tex = scene.textures.exists(bgKey) ? scene.textures.get(bgKey).getSourceImage() : null;
    const scale = tex?.height ? height / tex.height : 1;
    const segmentW = tex?.width ? tex.width * scale : scene.bgSegmentW ?? 1200;
    scene.bgSegmentW = segmentW;

    if (!scene.WORLD_WIDTH || scene.WORLD_WIDTH < 1000) {
      const route = scene.campaignRoute ?? Level1Route;
      route.applyWorldSize(scene);
    }
    const worldW = scene.WORLD_WIDTH;

    const segments = Math.ceil(worldW / segmentW) + 1;
    const tint = cfg.bgTint ?? 0x000000;
    const tintAlpha =
      scene.levelId === 4 ? 0.28 : scene.levelId === 3 ? 0.12 : scene.levelId === 2 ? 0.22 : 0.1;

    if (!tex?.height) {
      scene.add.rectangle(worldW / 2, height / 2, worldW, height, 0x0d0a12, 1).setDepth(0);
    }

    for (let i = 0; i < segments; i++) {
      const cx = i * segmentW + segmentW / 2;
      scene.add.image(cx, height / 2, bgKey).setOrigin(0.5, 0.5).setScale(scale).setDepth(0);
    }

    scene.add.rectangle(worldW / 2, height / 2, worldW, height, tint, tintAlpha).setDepth(1);

    const route = scene.campaignRoute ?? Level1Route;
    route.buildTerrain(scene);
    this.buildTorches(scene);
    this.buildSignposts(scene);
    this.buildAmbient(scene);
  },

  buildTorches(scene) {
    const foot = scene.feetLineY;
    const seg = scene.bgSegmentW ?? 1100;
    const sx = scene.spawnX;
    const color = scene.levelId === 3 ? 0x66aaff : 0xff9030;
    [0.35, 0.9, 1.6, 2.4, 3.3, 4.2, 5.1, 6.2, 7.0].forEach((mul) => {
      const x = sx + seg * mul;
      if (x > scene.WORLD_WIDTH - 200) return;
      const torch = scene.add.circle(x, foot - 95, 7, color, 0.85).setDepth(12);
      scene.tweens.add({
        targets: torch,
        alpha: { from: 0.45, to: 1 },
        scale: { from: 0.85, to: 1.2 },
        duration: 500 + Math.random() * 400,
        yoyo: true,
        repeat: -1,
      });
    });
  },

  buildSignposts(scene) {
    const foot = scene.feetLineY;
    const seg = scene.bgSegmentW;
    const sx = scene.spawnX;
    const cfg = scene.campaignCfg ?? CampaignLevels.get(1);

    scene.add
      .text(sx + seg * 0.5, foot - 120, "→ Portal", {
        fontFamily: '"Cinzel", serif',
        fontSize: "13px",
        color: "#ffd87a",
        stroke: "#000",
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(4)
      .setAlpha(0.7);

    scene.add
      .text(scene.hordePortalX, foot - 200, `◆ ${cfg.portalLabel} ◆`, {
        fontFamily: '"Cinzel Decorative", serif',
        fontSize: "16px",
        color: "#ffd87a",
        stroke: "#000",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(4)
      .setAlpha(0.65);
  },

  buildAmbient(scene) {
    const foot = scene.feetLineY;
    if (!scene.textures.exists("particle_gold")) return;
    if (scene.levelId >= 3) return;

    const tints =
      scene.levelId === 4
        ? [0xaa4466, 0xcc66aa, 0x8844aa]
        : scene.levelId === 2
          ? [0x88aa88, 0xaaccaa, 0xccddaa]
          : scene.levelId === 3
            ? [0x6688cc, 0x88aaff, 0xaa88ff]
            : [0x88ffaa, 0xaaccff, 0xffcc88];

    scene.ambientDust = scene.add.particles(0, foot - 60, "particle_gold", {
      x: { min: scene.spawnX, max: scene.WORLD_WIDTH },
      speed: { min: 4, max: 18 },
      angle: { min: 260, max: 280 },
      scale: { start: 0.25, end: 0 },
      lifespan: 2200,
      frequency: 400,
      quantity: 1,
      blendMode: "ADD",
      tint: tints,
    });
    scene.ambientDust.setDepth(3);
  },

  buildHordePortal(scene) {
    const x = scene.hordePortalX;
    const y = scene.feetLineY - 10;
    const portalScale = 6.2;
    const ringColor =
      scene.levelId === 4
        ? 0x552244
        : scene.levelId === 3
          ? 0x445566
          : scene.levelId === 2
            ? 0x443322
            : 0x332255;

    scene.hordePortalRing = scene.add
      .ellipse(x, y - 50, 220, 72, ringColor, 0)
      .setDepth(20)
      .setStrokeStyle(3, 0xd4af37, 0.65);

    scene.hordePortalSprite = scene.add
      .sprite(x, y, scene.textures.exists("portal_f1") ? "portal_f1" : "particle_gold")
      .setOrigin(0.5, 1)
      .setDepth(22)
      .setScale(portalScale)
      .setBlendMode(Phaser.BlendModes.ADD);

    if (scene.anims.exists("portal_loop")) {
      scene.hordePortalSprite.play("portal_loop");
    }

    scene.tweens.add({
      targets: scene.hordePortalSprite,
      scale: { from: portalScale * 0.94, to: portalScale * 1.06 },
      alpha: { from: 0.8, to: 1 },
      duration: 1200,
      yoyo: true,
      repeat: -1,
    });

    scene.tweens.add({
      targets: scene.hordePortalRing,
      scaleX: { from: 0.92, to: 1.1 },
      alpha: { from: 0.3, to: 0.65 },
      duration: 1000,
      yoyo: true,
      repeat: -1,
    });

    if (scene.textures.exists("particle_gold") && (scene.levelId ?? 1) < 3) {
      scene.hordePortalParticles = scene.add.particles(x, y - 80, "particle_gold", {
        speed: { min: 15, max: 45 },
        angle: { min: 250, max: 290 },
        scale: { start: 0.35, end: 0 },
        lifespan: 1100,
        frequency: 120,
        blendMode: "ADD",
      });
      scene.hordePortalParticles.setDepth(21);
    }

    const portalText = scene.campaignCfg?.portalLabel ?? "PORTAL DE UMBRA";
    scene.hordePortalLabel = scene.add
      .text(x, y - scene.hordePortalSprite.displayHeight - 42, portalText, {
        fontFamily: '"Cinzel Decorative", serif',
        fontSize: "22px",
        color: "#ffd87a",
        stroke: "#1a0a20",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(23);
  },

  pulseHordePortal(scene) {
    CombatVfx.portalBurst(scene, scene.hordePortalX, scene.feetLineY - 70);
  },
};

const Level1WorldBuilder = CampaignWorldBuilder;
