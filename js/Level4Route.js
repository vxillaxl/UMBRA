/**
 * Ruta nivel 4 — trono final; mezcla de enemigos de toda la campaña.
 */
const Level4Route = {
  SEGMENTS: 8,

  applyWorldSize(scene) {
    const seg = scene.bgSegmentW ?? 1200;
    scene.WORLD_WIDTH = Math.ceil(seg * this.SEGMENTS);
    scene.spawnX = Math.round(seg * 0.08);
    scene.hordePortalX = scene.WORLD_WIDTH - Math.round(seg * 0.22);
    scene.portalTriggerRadius = 460;
  },

  buildTerrain(scene) {
    const sx = scene.spawnX;
    const seg = scene.bgSegmentW;
    const end = scene.WORLD_WIDTH;

    scene.groundChunks = [
      { left: 0, right: sx + seg * 1.2 },
      { left: sx + seg * 1.45, right: sx + seg * 2.5 },
      { left: sx + seg * 2.75, right: sx + seg * 3.9 },
      { left: sx + seg * 4.15, right: sx + seg * 5.3 },
      { left: sx + seg * 5.55, right: sx + seg * 6.7 },
      { left: sx + seg * 6.95, right: end - seg * 0.08 },
    ];

    scene.pits = [
      { id: 0, left: sx + seg * 1.2, right: sx + seg * 1.45 },
      { id: 1, left: sx + seg * 2.5, right: sx + seg * 2.75 },
      { id: 2, left: sx + seg * 3.9, right: sx + seg * 4.15 },
      { id: 3, left: sx + seg * 5.3, right: sx + seg * 5.55 },
      { id: 4, left: sx + seg * 6.7, right: sx + seg * 6.95 },
    ];

    this._drawGroundVisuals(scene);
    this._drawPitVisuals(scene);
  },

  _drawGroundVisuals(scene) {
    const foot = scene.feetLineY;
    scene.groundChunks.forEach((c) => {
      const w = c.right - c.left;
      const cx = (c.left + c.right) / 2;
      scene.add.rectangle(cx, foot + 26, w, 72, 0x1a1018, 1).setDepth(5);
      scene.add.rectangle(cx, foot + 2, w, 6, 0x4a2838, 0.95).setDepth(6);
      scene.add.rectangle(cx, foot - 2, w, 4, 0x8a4466, 0.35).setDepth(7);
    });
  },

  _drawPitVisuals(scene) {
    const foot = scene.feetLineY;
    scene.pits.forEach((p) => {
      const w = p.right - p.left;
      const cx = (p.left + p.right) / 2;
      scene.add.rectangle(cx, foot + 55, w, 100, 0x080408, 0.94).setDepth(4);
    });
  },

  getEnemyPlacements(scene) {
    const sx = scene.spawnX;
    const seg = scene.bgSegmentW;
    const g = () => CampaignRouteHelper.groundSurface(scene);
    const pc = (i) => CampaignRouteHelper.pitCenter(scene, i);
    const ps = (i) => CampaignRouteHelper.platSurface(scene, i);

    return [
      { x: sx + seg * 0.35, y: g(), enemyId: "warrior1", hp: 20, damage: 13, flying: false },
      { x: sx + seg * 0.88, y: g(), enemyId: "grim1", hp: 22, damage: 14, flying: false },
      { x: pc(0), y: ps(0), enemyId: "wizard2", hp: 18, damage: 12, flying: true },
      { x: sx + seg * 2.05, y: g(), enemyId: "troll1", hp: 24, damage: 15, flying: false, scale: 0.78 },
      { x: pc(1), y: ps(1), enemyId: "warrior2", hp: 22, damage: 14, flying: false, platformSniper: true },
      { x: sx + seg * 3.35, y: g(), enemyId: "grim2", hp: 26, damage: 16, flying: false },
      { x: pc(2), y: ps(2), enemyId: "warrior3", hp: 26, damage: 16, flying: false, platformSniper: true },
      { x: sx + seg * 4.85, y: g(), enemyId: "wizard3", hp: 20, damage: 13, flying: true },
      { x: pc(3), y: ps(3), enemyId: "grim3", hp: 28, damage: 17, flying: false, platformSniper: true },
      { x: scene.hordePortalX - seg * 0.55, y: g(), enemyId: "warrior2", hp: 30, damage: 18, flying: false },
    ];
  },

  getMagoPlacements(scene) {
    return this.getEnemyPlacements(scene);
  },

  buildPlatforms(scene) {
    PlatformBuilder.buildOverPits(scene, { floatAboveFoot: [144, 152, 140, 150, 146], widthScale: 0.62 });
  },

  isOnSolidGround(scene, x) {
    return scene.groundChunks?.some((c) => x >= c.left && x <= c.right) ?? true;
  },
};
