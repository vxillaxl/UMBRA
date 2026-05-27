/**
 * Ruta nivel 3 — cripta, puentes solo en huecos.
 */
const Level3Route = {
  SEGMENTS: 9,

  applyWorldSize(scene) {
    const seg = scene.bgSegmentW ?? 1200;
    scene.WORLD_WIDTH = Math.ceil(seg * this.SEGMENTS);
    scene.spawnX = Math.round(seg * 0.07);
    scene.hordePortalX = scene.WORLD_WIDTH - Math.round(seg * 0.24);
    scene.portalTriggerRadius = 480;
  },

  buildTerrain(scene) {
    const sx = scene.spawnX;
    const seg = scene.bgSegmentW;
    const end = scene.WORLD_WIDTH;

    scene.groundChunks = [
      { left: 0, right: sx + seg * 1.15 },
      { left: sx + seg * 1.42, right: sx + seg * 2.55 },
      { left: sx + seg * 2.8, right: sx + seg * 3.95 },
      { left: sx + seg * 4.2, right: sx + seg * 5.35 },
      { left: sx + seg * 5.6, right: sx + seg * 6.75 },
      { left: sx + seg * 7.0, right: end - seg * 0.1 },
    ];

    scene.pits = [
      { id: 0, left: sx + seg * 1.15, right: sx + seg * 1.42 },
      { id: 1, left: sx + seg * 2.55, right: sx + seg * 2.8 },
      { id: 2, left: sx + seg * 3.95, right: sx + seg * 4.2 },
      { id: 3, left: sx + seg * 5.35, right: sx + seg * 5.6 },
      { id: 4, left: sx + seg * 6.75, right: sx + seg * 7.0 },
    ];

    this._drawGroundVisuals(scene);
    this._drawPitVisuals(scene);
  },

  _drawGroundVisuals(scene) {
    const foot = scene.feetLineY;
    scene.groundChunks.forEach((c) => {
      const w = c.right - c.left;
      const cx = (c.left + c.right) / 2;
      scene.add.rectangle(cx, foot + 26, w, 72, 0x1a1828, 1).setDepth(5);
      scene.add.rectangle(cx, foot + 2, w, 6, 0x3a3848, 0.95).setDepth(6);
      scene.add.rectangle(cx, foot - 2, w, 4, 0x6a6888, 0.4).setDepth(7);
    });
  },

  _drawPitVisuals(scene) {
    const foot = scene.feetLineY;
    scene.pits.forEach((p) => {
      const w = p.right - p.left;
      const cx = (p.left + p.right) / 2;
      scene.add.rectangle(cx, foot + 55, w, 100, 0x050408, 0.92).setDepth(4);
    });
  },

  getEnemyPlacements(scene) {
    const sx = scene.spawnX;
    const seg = scene.bgSegmentW;
    const g = () => CampaignRouteHelper.groundSurface(scene);
    const pc = (i) => CampaignRouteHelper.pitCenter(scene, i);
    const ps = (i) => CampaignRouteHelper.platSurface(scene, i);

    return [
      { x: sx + seg * 0.38, y: g(), enemyId: "grim1", hp: 18, damage: 12, flying: false },
      { x: sx + seg * 0.92, y: g(), enemyId: "grim2", hp: 18, damage: 12, flying: false },
      { x: pc(0), y: ps(0), enemyId: "grim3", hp: 20, damage: 13, flying: false, platformSniper: true },
      { x: sx + seg * 2.15, y: g(), enemyId: "grim1", hp: 20, damage: 13, flying: false },
      { x: pc(1), y: ps(1), enemyId: "grim2", hp: 22, damage: 14, flying: false, platformSniper: true },
      { x: sx + seg * 3.4, y: g(), enemyId: "grim3", hp: 22, damage: 14, flying: false },
      { x: pc(2), y: ps(2), enemyId: "grim1", hp: 24, damage: 15, flying: false, platformSniper: true },
      { x: sx + seg * 5.0, y: g(), enemyId: "grim2", hp: 24, damage: 15, flying: false },
      { x: pc(3), y: ps(3), enemyId: "grim3", hp: 26, damage: 16, flying: false, platformSniper: true },
      { x: pc(4), y: ps(4), enemyId: "grim1", hp: 26, damage: 16, flying: false, platformSniper: true },
      { x: scene.hordePortalX - seg * 0.62, y: g(), enemyId: "grim2", hp: 28, damage: 17, flying: false },
    ];
  },

  getMagoPlacements(scene) {
    return this.getEnemyPlacements(scene);
  },

  buildPlatforms(scene) {
    PlatformBuilder.buildOverPits(scene, { floatAboveFoot: [146, 156, 142, 154, 148], widthScale: 0.65 });
  },

  isOnSolidGround(scene, x) {
    return scene.groundChunks?.some((c) => x >= c.left && x <= c.right) ?? true;
  },
};
