/**
 * Assets de campaña — fondos y enemigos por nivel.
 */
const LevelAssets = {
  BG_VERSION: "3",

  preload(scene, levelId) {
    const lid = levelId ?? scene.levelId ?? 1;
    const cfg = CampaignLevels.get(lid);
    const v = this.BG_VERSION;

    if (!scene.textures.exists(cfg.bgKey)) {
      scene.load.image(cfg.bgKey, `${cfg.bgPath}?v=${v}`);
    }

    if (!scene.textures.exists("kael_idle_0")) {
      AssetLoader.preloadKaelCombat(scene);
    }

    if (!scene.textures.exists("fx_spell_1")) {
      MagicVfxLoader.preload(scene);
    }

    if (!scene.textures.exists("portal_f1")) {
      for (let i = 1; i <= 7; i++) {
        scene.load.image(`portal_f${i}`, `assets/effects/portal/portal1_frame_${i}.png`);
      }
    }

    EnemyLoader.preloadRoster(scene, lid);
  },

  purgeRoster(scene, levelId) {
    const lid = levelId ?? scene.levelId ?? 1;
    const roster = EnemyRegistry.getRoster(lid);
    roster.forEach((entry) => {
      const id = entry.id ?? entry;
      const def = EnemyRegistry.getDef(id);
      if (!def?.sequences) return;
      def.sequences.forEach((seq) => {
        const animKey = `${id}_${seq.key}`;
        if (scene.anims?.exists(animKey)) scene.anims.remove(animKey);
        const n = seq.files?.length ?? seq.count ?? 0;
        for (let i = 0; i < n; i++) {
          const tex = `${id}_${seq.key}_${i}`;
          if (scene.textures?.exists(tex)) scene.textures.remove(tex);
        }
      });
    });
  },

  register(scene) {
    AssetLoader.registerKaelCombat(scene);
    MagicVfxLoader.register(scene);
    EnemyLoader.registerRoster(scene, scene.levelId ?? 1);

    if (!scene.anims.exists("portal_loop")) {
      const portalFrames = [];
      for (let i = 1; i <= 7; i++) {
        if (scene.textures.exists(`portal_f${i}`)) portalFrames.push({ key: `portal_f${i}` });
      }
      if (portalFrames.length) {
        scene.anims.create({ key: "portal_loop", frames: portalFrames, frameRate: 10, repeat: -1 });
      }
    }
  },
};
