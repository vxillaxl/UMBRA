/**
 * Carga secuencias de frames PNG numerados para animaciones en Phaser.
 */
const AssetLoader = {
  loadFrameSequence(scene, key, folder, filePrefix, count, pad = 3) {
    for (let i = 0; i < count; i++) {
      const num = String(i).padStart(pad, "0");
      scene.load.image(`${key}_${i}`, `${folder}/${filePrefix}${num}.png`);
    }
  },

  loadFrameFiles(scene, key, folder, files) {
    files.forEach((file, i) => {
      scene.load.image(`${key}_${i}`, `${folder}/${file}`);
    });
  },

  createAnimation(scene, animKey, textureKey, count, frameRate = 12, repeat = -1) {
    const frames = [];
    for (let i = 0; i < count; i++) {
      frames.push({ key: `${textureKey}_${i}` });
    }
    if (!scene.anims.exists(animKey)) {
      scene.anims.create({
        key: animKey,
        frames,
        frameRate,
        repeat,
      });
    }
  },

  /** Solo Kael + VFX de combate (niveles de campaña, sin intro/hub). */
  preloadKaelCombat(scene) {
    const kaelPrefix = "Knight_03__";
    this.loadFrameSequence(scene, "kael_attack", "assets/kael/attack", `${kaelPrefix}ATTACK_`, 10);
    this.loadFrameSequence(scene, "kael_jump", "assets/kael/jump", `${kaelPrefix}JUMP_`, 10);
    this.loadFrameSequence(scene, "kael_walk", "assets/kael/walk", `${kaelPrefix}WALK_`, 10);
    this.loadFrameSequence(scene, "kael_run", "assets/kael/run", `${kaelPrefix}RUN_`, 10);
    this.loadFrameSequence(scene, "kael_idle", "assets/kael/idle", `${kaelPrefix}IDLE_`, 10);

    for (let i = 1; i <= 10; i++) {
      scene.load.image(`explosion_${i}`, `assets/effects/explosion/Explosion_${i}.png`);
    }
    for (let i = 1; i <= 8; i++) {
      scene.load.image(`priest_vfx_${i}`, `assets/effects/priest/Priest_skill1_frame${i}.png`);
    }
    for (let i = 1; i <= 5; i++) {
      scene.load.image(`lightning_${i}`, `assets/effects/lightning/lightning_skill3_frame${i}.png`);
    }
  },

  registerKaelCombat(scene) {
    this.createAnimation(scene, "kael_attack", "kael_attack", 10, 14, 0);
    this.createAnimation(scene, "kael_jump", "kael_jump", 10, 12, 0);
    this.createAnimation(scene, "kael_walk", "kael_walk", 10, 12, -1);
    this.createAnimation(scene, "kael_run", "kael_run", 10, 14, -1);
    this.createAnimation(scene, "kael_idle", "kael_idle", 10, 8, -1);
    this.createVfxAnimation(scene, "priest_burst", "priest_vfx_", 8, 14);
    this.createVfxAnimation(scene, "lightning_hit", "lightning_", 5, 16);
    this.createVfxAnimation(scene, "explosion_big", "explosion_", 10, 18);
  },

  preloadIntroAssets(scene) {
    scene.load.image("bg_sky", "assets/backgrounds/bg4/sky.png");
    scene.load.image("bg_plan1", "assets/backgrounds/bg4/plan1.png");
    scene.load.image("bg_plan2", "assets/backgrounds/bg4/plan2.png");
    scene.load.image("bg_plan3", "assets/backgrounds/bg4/plan3.png");

    const kaelPrefix = "Knight_03__";
    this.loadFrameSequence(scene, "kael_attack", "assets/kael/attack", `${kaelPrefix}ATTACK_`, 10);
    this.loadFrameSequence(scene, "kael_jump", "assets/kael/jump", `${kaelPrefix}JUMP_`, 10);
    this.loadFrameSequence(scene, "kael_walk", "assets/kael/walk", `${kaelPrefix}WALK_`, 10);
    this.loadFrameSequence(scene, "kael_run", "assets/kael/run", `${kaelPrefix}RUN_`, 10);
    this.loadFrameSequence(scene, "kael_idle", "assets/kael/idle", `${kaelPrefix}IDLE_`, 10);

    this.loadFrameSequence(
      scene,
      "umbra_idle",
      "assets/umbra/idle",
      "Minotaur_02_Idle_",
      12
    );
    this.loadFrameSequence(
      scene,
      "umbra_dying",
      "assets/umbra/dying",
      "Minotaur_02_Dying_",
      15
    );
    this.loadFrameSequence(
      scene,
      "umbra_hurt",
      "assets/umbra/hurt",
      "Minotaur_02_Hurt_",
      12
    );

    scene.load.image("wraith1", "assets/enemies/wraith1/Wraith_01_Idle_000.png");
    this.loadFrameSequence(
      scene,
      "wraith1_idle",
      "assets/enemies/wraith1/idle",
      "Wraith_01_Idle_",
      12
    );
    scene.load.image("wraith2", "assets/enemies/wraith2/Wraith_02_Idle_000.png");
    scene.load.image("wraith3", "assets/enemies/wraith3/Wraith_03_Idle_000.png");

    this.loadFrameSequence(
      scene,
      "wraith1_die",
      "assets/enemies/wraith1/die",
      "Wraith_01_Dying_",
      15
    );
    this.loadFrameSequence(
      scene,
      "wraith2_die",
      "assets/enemies/wraith2/die",
      "Wraith_02_Dying_",
      15
    );
    this.loadFrameSequence(
      scene,
      "wraith3_die",
      "assets/enemies/wraith3/die",
      "Wraith_03_Dying_",
      15
    );

    for (let i = 1; i <= 8; i++) {
      scene.load.image(
        `priest_vfx_${i}`,
        `assets/effects/priest/Priest_skill1_frame${i}.png`
      );
    }
    for (let i = 1; i <= 5; i++) {
      scene.load.image(
        `lightning_${i}`,
        `assets/effects/lightning/lightning_skill3_frame${i}.png`
      );
    }
    for (let i = 1; i <= 10; i++) {
      scene.load.image(
        `explosion_${i}`,
        `assets/effects/explosion/Explosion_${i}.png`
      );
    }
  },

  registerAnimations(scene) {
    this.createAnimation(scene, "kael_attack", "kael_attack", 10, 14, 0);
    this.createAnimation(scene, "kael_jump", "kael_jump", 10, 12, 0);
    this.createAnimation(scene, "kael_walk", "kael_walk", 10, 12, -1);
    this.createAnimation(scene, "kael_run", "kael_run", 10, 14, -1);
    this.createAnimation(scene, "kael_idle", "kael_idle", 10, 8, -1);
    this.createAnimation(scene, "wraith1_idle", "wraith1_idle", 12, 8, -1);
    this.createAnimation(scene, "umbra_idle", "umbra_idle", 12, 6, -1);
    this.createAnimation(scene, "umbra_dying", "umbra_dying", 15, 10, 0);
    this.createAnimation(scene, "umbra_hurt", "umbra_hurt", 12, 10, 0);
    this.createAnimation(scene, "wraith1_die", "wraith1_die", 15, 12, 0);
    this.createAnimation(scene, "wraith2_die", "wraith2_die", 15, 12, 0);
    this.createAnimation(scene, "wraith3_die", "wraith3_die", 15, 12, 0);

    this.createVfxAnimation(scene, "priest_burst", "priest_vfx_", 8, 14);
    this.createVfxAnimation(scene, "lightning_hit", "lightning_", 5, 16);
    this.createVfxAnimation(scene, "explosion_big", "explosion_", 10, 18);
  },

  createVfxAnimation(scene, key, framePrefix, count, frameRate) {
    if (scene.anims.exists(key)) return;
    const frames = [];
    for (let i = 1; i <= count; i++) {
      frames.push({ key: `${framePrefix}${i}` });
    }
    scene.anims.create({
      key,
      frames,
      frameRate,
      repeat: 0,
    });
  },
};
