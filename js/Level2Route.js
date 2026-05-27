/**
 * Ruta nivel 2 — catacumbas, puentes solo en huecos.
 */
const Level2Route = {
  SEGMENTS: 9,

  applyWorldSize(scene) {
    const seg = scene.bgSegmentW ?? 1200;
    scene.WORLD_WIDTH = Math.ceil(seg * this.SEGMENTS);
    scene.spawnX = Math.round(seg * 0.07);
    scene.hordePortalX = scene.WORLD_WIDTH - Math.round(seg * 0.26);
    scene.portalTriggerRadius = 480;
  },

  buildTerrain(scene) {
    const sx = scene.spawnX;
    const seg = scene.bgSegmentW;
    const end = scene.WORLD_WIDTH;

    scene.groundChunks = [
      { left: 0, right: sx + seg * 1.2 },
      { left: sx + seg * 1.5, right: sx + seg * 2.6 },
      { left: sx + seg * 2.85, right: sx + seg * 4.0 },
      { left: sx + seg * 4.25, right: sx + seg * 5.4 },
      { left: sx + seg * 5.65, right: sx + seg * 6.8 },
      { left: sx + seg * 7.05, right: end - seg * 0.12 },
    ];

    scene.pits = [
      { id: 0, left: sx + seg * 1.2, right: sx + seg * 1.5 },
      { id: 1, left: sx + seg * 2.6, right: sx + seg * 2.85 },
      { id: 2, left: sx + seg * 4.0, right: sx + seg * 4.25 },
      { id: 3, left: sx + seg * 5.4, right: sx + seg * 5.65 },
      { id: 4, left: sx + seg * 6.8, right: sx + seg * 7.05 },
    ];

    this._drawGroundVisuals(scene);
    this._drawPitVisuals(scene);
  },

  _drawGroundVisuals(scene) {
    const foot = scene.feetLineY;
    scene.groundChunks.forEach((c) => {
      const w = c.right - c.left;
      const cx = (c.left + c.right) / 2;
      scene.add.rectangle(cx, foot + 26, w, 72, 0x2a2420, 1).setDepth(5);
      scene.add.rectangle(cx, foot + 2, w, 6, 0x4a4038, 0.95).setDepth(6);
      scene.add.rectangle(cx, foot - 2, w, 4, 0x8a7a68, 0.45).setDepth(7);
    });
  },

  _drawPitVisuals(scene) {
    const foot = scene.feetLineY;
    scene.pits.forEach((p) => {
      const w = p.right - p.left;
      const cx = (p.left + p.right) / 2;
      scene.add.rectangle(cx, foot + 55, w, 100, 0x0a0806, 0.9).setDepth(4);
    });
  },

  getEnemyPlacements(scene) {
    const sx = scene.spawnX;
    const seg = scene.bgSegmentW;
    const g = () => CampaignRouteHelper.groundSurface(scene);
    const pc = (i) => CampaignRouteHelper.pitCenter(scene, i);
    const ps = (i) => CampaignRouteHelper.platSurface(scene, i);

    return [
      { x: sx + seg * 0.4, y: g(), enemyId: "warrior1", hp: 16, damage: 11, flying: false },
      { x: sx + seg * 0.95, y: g(), enemyId: "warrior2", hp: 16, damage: 11, flying: false },
      { x: pc(0), y: ps(0), enemyId: "warrior3", hp: 18, damage: 12, flying: false, platformSniper: true },
      { x: sx + seg * 2.2, y: g(), enemyId: "warrior1", hp: 18, damage: 12, flying: false },
      { x: pc(1), y: ps(1), enemyId: "warrior2", hp: 20, damage: 13, flying: false, platformSniper: true },
      { x: sx + seg * 3.6, y: g(), enemyId: "warrior3", hp: 20, damage: 13, flying: false },
      { x: pc(2), y: ps(2), enemyId: "warrior1", hp: 22, damage: 14, flying: false, platformSniper: true },
      { x: sx + seg * 5.0, y: g(), enemyId: "warrior2", hp: 24, damage: 15, flying: false },
      { x: pc(3), y: ps(3), enemyId: "warrior3", hp: 24, damage: 15, flying: false, platformSniper: true },
      { x: pc(4), y: ps(4), enemyId: "warrior1", hp: 26, damage: 16, flying: false, platformSniper: true },
      { x: scene.hordePortalX - seg * 0.65, y: g(), enemyId: "warrior2", hp: 26, damage: 16, flying: false },
    ];
  },

  getMagoPlacements(scene) {
    return this.getEnemyPlacements(scene);
  },

  buildPlatforms(scene) {
    PlatformBuilder.buildOverPits(scene, { floatAboveFoot: [145, 155, 140, 150, 146], widthScale: 0.65 });
  },

  isOnSolidGround(scene, x) {
    return scene.groundChunks?.some((c) => x >= c.left && x <= c.right) ?? true;
  },
};
