/**
 * Carga de assets exclusivos del tutorial (arena Valdris).
 */
const TutorialAssets = {
  preload(scene) {
    const t = "assets/backgrounds/tutorial";
    scene.load.image("tut_bg_back", `${t}/bg_back.png`);
    scene.load.image("tut_wall", `${t}/wall.png`);
    scene.load.image("tut_columns", `${t}/columns.png`);
    scene.load.image("tut_floor", `${t}/floor.png`);
    scene.load.image("tut_dragon", `${t}/dragon.png`);

    for (let i = 1; i <= 7; i++) {
      scene.load.image(`portal_f${i}`, `assets/effects/portal/portal1_frame_${i}.png`);
    }

    AssetLoader.preloadIntroAssets(scene);
    EnemyLoader.preloadRoster(scene, 0);
  },

  register(scene) {
    AssetLoader.registerAnimations(scene);
    EnemyLoader.registerRoster(scene, 0);

    if (!scene.anims.exists("portal_loop")) {
      const portalFrames = [];
      for (let i = 1; i <= 7; i++) {
        if (scene.textures.exists(`portal_f${i}`)) {
          portalFrames.push({ key: `portal_f${i}` });
        }
      }
      if (portalFrames.length) {
        scene.anims.create({
          key: "portal_loop",
          frames: portalFrames,
          frameRate: 10,
          repeat: -1,
        });
      }
    }
  },
};
