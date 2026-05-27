/**
 * Carga y registra animaciones de enemigos desde EnemyRegistry.
 */
const EnemyLoader = {
  preloadRoster(scene, levelId) {
    const roster = EnemyRegistry.getRoster(levelId);
    roster.forEach((enemy) => this.preloadEnemy(scene, enemy.id));
  },

  preloadEnemy(scene, enemyId) {
    const def = EnemyRegistry.getDef(enemyId);
    if (!def) return;

    const idleTex = `${enemyId}_idle_0`;
    if (scene.textures.exists(idleTex)) return;

    def.sequences.forEach((seq) => {
      const texKey = `${enemyId}_${seq.key}`;
      if (scene.textures.exists(`${texKey}_0`)) return;
      if (seq.files?.length) {
        AssetLoader.loadFrameFiles(scene, texKey, seq.folder, seq.files);
      } else {
        AssetLoader.loadFrameSequence(
          scene,
          texKey,
          seq.folder,
          seq.prefix,
          seq.count,
          seq.pad ?? 3
        );
      }
    });
  },

  registerRoster(scene, levelId) {
    const roster = EnemyRegistry.getRoster(levelId);
    roster.forEach((enemy) => this.registerEnemy(scene, enemy.id));
  },

  registerEnemy(scene, enemyId) {
    const def = EnemyRegistry.getDef(enemyId);
    if (!def) return;

    def.sequences.forEach((seq) => {
      const animKey = `${enemyId}_${seq.key}`;
      const texKey = `${enemyId}_${seq.key}`;
      const count = seq.files?.length ?? seq.count;
      if (!scene.textures.exists(`${texKey}_0`)) return;
      AssetLoader.createAnimation(
        scene,
        animKey,
        texKey,
        count,
        seq.rate,
        seq.repeat ?? -1
      );
    });
  },

  idleKey(enemyId) {
    return `${enemyId}_idle`;
  },

  walkKey(enemyId) {
    return `${enemyId}_walk`;
  },

  attackKey(enemyId) {
    return `${enemyId}_attack`;
  },

  dieKey(enemyId) {
    return `${enemyId}_die`;
  },

  hurtKey(enemyId) {
    return `${enemyId}_hurt`;
  },
};
