/**
 * Ruta del nivel 1 — mapa largo, suelo con huecos, puentes solo en huecos.
 */
const Level1Route = {
  SEGMENTS: 8,

  applyWorldSize(scene) {
    const seg = scene.bgSegmentW ?? 1200;
    scene.WORLD_WIDTH = Math.ceil(seg * this.SEGMENTS);
    scene.spawnX = Math.round(seg * 0.08);
    scene.hordePortalX = scene.WORLD_WIDTH - Math.round(seg * 0.28);
    scene.portalTriggerRadius = 480;
  },

  buildTerrain(scene) {
    const sx = scene.spawnX;
    const seg = scene.bgSegmentW;
    const end = scene.WORLD_WIDTH;

    scene.groundChunks = [
      { left: 0, right: sx + seg * 1.35 },
      { left: sx + seg * 1.62, right: sx + seg * 2.85 },
      { left: sx + seg * 3.12, right: sx + seg * 4.35 },
      { left: sx + seg * 4.58, right: sx + seg * 5.55 },
      { left: sx + seg * 5.78, right: end - seg * 0.15 },
    ];

    scene.pits = [
      { id: 0, left: sx + seg * 1.35, right: sx + seg * 1.62 },
      { id: 1, left: sx + seg * 2.85, right: sx + seg * 3.12 },
      { id: 2, left: sx + seg * 4.35, right: sx + seg * 4.58 },
      { id: 3, left: sx + seg * 5.55, right: sx + seg * 5.78 },
    ];

    this._drawGroundVisuals(scene);
    this._drawPitVisuals(scene);
  },

  _drawGroundVisuals(scene) {
    const foot = scene.feetLineY;
    scene.groundChunks.forEach((c) => {
      const w = c.right - c.left;
      const cx = (c.left + c.right) / 2;
      scene.add.rectangle(cx, foot + 26, w, 72, 0x3d2e22, 1).setDepth(5);
      scene.add.rectangle(cx, foot + 2, w, 6, 0x6b5340, 0.95).setDepth(6);
      scene.add.rectangle(cx, foot - 2, w, 4, 0xd4b898, 0.5).setDepth(7);
    });
  },

  _drawPitVisuals(scene) {
    const foot = scene.feetLineY;
    scene.pits.forEach((p) => {
      const w = p.right - p.left;
      const cx = (p.left + p.right) / 2;
      scene.add.rectangle(cx, foot + 55, w, 100, 0x1a1208, 0.85).setDepth(4);
      scene.add
        .text(cx, foot + 20, "▼", {
          fontSize: "18px",
          color: "#553322",
        })
        .setOrigin(0.5)
        .setDepth(5)
        .setAlpha(0.6);
    });
  },

  getEnemyPlacements(scene) {
    return this.getMagoPlacements(scene);
  },

  getMagoPlacements(scene) {
    const sx = scene.spawnX;
    const seg = scene.bgSegmentW;
    const g = () => CampaignRouteHelper.groundSurface(scene);
    const pc = (i) => CampaignRouteHelper.pitCenter(scene, i);
    const ps = (i) => CampaignRouteHelper.platSurface(scene, i);

    return [
      { x: sx + seg * 0.45, y: g(), enemyId: "wizard1", hp: 14, damage: 9, flying: false },
      { x: sx + seg * 0.85, y: g(), enemyId: "wizard2", hp: 14, damage: 9, flying: false },
      { x: pc(0), y: ps(0), enemyId: "wizard3", hp: 16, damage: 10, flying: true },
      { x: sx + seg * 2.1, y: g(), enemyId: "wizard1", hp: 16, damage: 10, flying: false },
      { x: pc(1), y: ps(1), enemyId: "wizard2", hp: 16, damage: 10, flying: true },
      { x: sx + seg * 3.55, y: g(), enemyId: "wizard3", hp: 16, damage: 11, flying: false },
      { x: pc(2), y: ps(2), enemyId: "wizard1", hp: 18, damage: 11, flying: true },
      { x: sx + seg * 4.9, y: g(), enemyId: "wizard2", hp: 18, damage: 11, flying: false },
      { x: pc(3), y: ps(3), enemyId: "wizard3", hp: 18, damage: 12, flying: true },
      { x: sx + seg * 6.2, y: g(), enemyId: "wizard1", hp: 20, damage: 12, flying: false },
      { x: scene.hordePortalX - seg * 0.72, y: g(), enemyId: "wizard2", hp: 20, damage: 12, flying: false },
    ];
  },

  buildPlatforms(scene) {
    PlatformBuilder.buildOverPits(scene, {
      floatAboveFoot: [148, 158, 142, 152],
      widthScale: 0.65,
    });
  },

  isOnSolidGround(scene, x) {
    return scene.groundChunks?.some((c) => x >= c.left && x <= c.right) ?? true;
  },
};
