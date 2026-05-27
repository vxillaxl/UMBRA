/**
 * Plataformas FLOTANTES sobre huecos (Y menor = más arriba en pantalla).
 */
const PlatformBuilder = {
  /** Cuánto SUBIR (restar a feetLineY) — valores altos = plataforma más arriba. */
  FLOAT_ABOVE_FOOT: [148, 158, 142, 152],

  SKIN: {
    1: {
      stone: 0x4a3828,
      stoneDark: 0x2a2018,
      grass: 0x5a8a44,
      grassHi: 0x7ab85a,
      rim: 0xd4af37,
      glow: 0x88ffaa,
    },
    2: {
      stone: 0x3a3430,
      stoneDark: 0x1e1a18,
      grass: 0x4a5048,
      grassHi: 0x6a7068,
      rim: 0xaa8866,
      glow: 0xddbb88,
    },
    3: {
      stone: 0x2e2c38,
      stoneDark: 0x14121a,
      grass: 0x3a4a5a,
      grassHi: 0x5a6a7a,
      rim: 0x8899cc,
      glow: 0xaabbff,
    },
  },

  buildOverPits(scene, opts = {}) {
    const pits = scene.pits;
    if (!pits?.length) {
      scene.platforms = [];
      return;
    }

    const foot = scene.feetLineY;
    const floats = opts.floatAboveFoot ?? this.FLOAT_ABOVE_FOOT;
    const widthScale = opts.widthScale ?? 0.68;

    const defs = pits.map((pit, i) => {
      const pitW = pit.right - pit.left;
      return {
        x: (pit.left + pit.right) / 2,
        w: Math.max(88, Math.round(pitW * widthScale)),
        surfaceY: foot - floats[i % floats.length],
      };
    });

    this.add(scene, defs);
  },

  add(scene, defs) {
    scene.platforms = [];
    const levelId = scene.levelId ?? 1;
    const skin = this.SKIN[levelId] ?? this.SKIN[1];

    defs.forEach((d, i) => {
      const w = d.w;
      const x = d.x;
      const surfaceY = d.surfaceY;
      const bodyH = 24;
      const grassH = 8;
      const left = x - w / 2;
      const right = x + w / 2;

      scene.add
        .ellipse(x, surfaceY + bodyH + grassH + 28, w * 0.65, 6, 0x000000, 0.35)
        .setDepth(11);

      scene.add
        .rectangle(x, surfaceY + grassH + bodyH / 2, w, bodyH, skin.stoneDark, 1)
        .setDepth(14);

      scene.add
        .rectangle(x, surfaceY + grassH + bodyH / 2 - 2, w - 4, bodyH - 4, skin.stone, 1)
        .setDepth(15)
        .setStrokeStyle(2, skin.rim, 0.85);

      scene.add
        .rectangle(x, surfaceY + grassH / 2, w, grassH, skin.grass, 1)
        .setDepth(16);

      scene.add
        .rectangle(x, surfaceY + 1, w - 6, 2, skin.grassHi, 1)
        .setDepth(17);

      scene.platforms.push({
        id: i,
        x,
        top: surfaceY,
        surfaceY,
        left,
        right,
        w,
        h: bodyH + grassH,
        overPit: true,
      });
    });
  },
};
