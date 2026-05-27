class CinematicIntro extends Phaser.Scene {
  constructor() {
    super({ key: "CinematicIntro" });
    this.sceneIndex = 0;
    this.canSkip = false;
    this.introFinished = false;
    this.introTimers = [];
    this.skipEnabled = false;
    this.autoStart = false;
  }

  init(data) {
    this.autoStart = data?.autoStart === true;
    this.sceneIndex = 0;
    this.canSkip = false;
    this.introFinished = false;
    this.introTimers = [];
    this.skipEnabled = false;
    this.scene3Finished = false;
    this.hitStopActive = false;
    this._titleContinueBound = false;
    this._returningToHub = false;
  }

  skipToTitle() {
    this.clearIntroTimers();
    this.clearNarrative();
    this.time.timeScale = 1;
    if (this.hitStopTimer) this.hitStopTimer.remove();
    this.hitStopActive = false;
    if (this.titleParticleTimer) {
      this.titleParticleTimer.remove();
      this.titleParticleTimer = null;
    }
    ParallaxBackground.stop(this);
    this.children.list
      .filter((c) => c.depth >= 30 && c.depth < 80)
      .forEach((c) => c.destroy());
    this.fxLayer.removeAll(true);
    this.flashOverlay.setAlpha(0);
    if (this.fadeCurtain) this.fadeCurtain.setAlpha(0);
    IntroCinematic.resetCamera(this, 0);
    IntroCinematic.clearTint(this, 0);
    this.scene4Title(true);
  }

  scheduleIntro(delay, callback) {
    const event = this.time.delayedCall(delay, callback);
    this.introTimers.push(event);
    return event;
  }

  clearIntroTimers() {
    this.introTimers.forEach((e) => {
      if (e) e.remove();
    });
    this.introTimers = [];
  }

  clearNarrative() {
    this.textLayer.removeAll(true);
  }

  preload() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xffffff, 1);
    g.fillCircle(4, 4, 4);
    g.generateTexture("particle_dot", 8, 8);
    g.clear();
    g.fillStyle(0xffd700, 1);
    g.fillCircle(6, 6, 6);
    g.generateTexture("particle_gold", 12, 12);

    AssetLoader.preloadIntroAssets(this);
  }

  create() {
    const { width, height } = this.scale;

    MenuUI.hide();
    this.hideTitleScreen();
    this.cameras.main.setBackgroundColor("#000000");

    ParallaxBackground.install(this);
    ParallaxBackground.setAlpha(this, 0);

    this.darkOverlay = this.add
      .rectangle(width / 2, height / 2, width, height, 0x000000, 1)
      .setDepth(50)
      .setScrollFactor(0);

    this.vignette = this.add
      .rectangle(width / 2, height / 2, width, height, 0x000000, 0.45)
      .setDepth(51)
      .setScrollFactor(0)
      .setAlpha(0);

    this.flashOverlay = this.add
      .rectangle(width / 2, height / 2, width, height, 0xfff8e7, 0)
      .setDepth(200)
      .setScrollFactor(0);

    this.fxLayer = this.add.container(0, 0).setDepth(80);
    this.textLayer = this.add.container(0, 0).setDepth(120).setScrollFactor(0);

    AssetLoader.registerAnimations(this);
    this.setupParticles();
    IntroCinematic.setup(this);
    IntroCinematic.snapCenter(this);

    this._onEscKey = () => {
      if (this.sceneIndex === 4) {
        if (this.introFinished && this.canSkip) this.returnToGameHub();
        return;
      }
      if (this.skipEnabled && this.sceneIndex < 4) this.skipToTitle();
    };
    this.input.keyboard.on("keydown-ESC", this._onEscKey);

    // Intro: sin música (solo SFX / silencio según configuración).
    GameAudio.unlock().then(() => GameAudio.startIntroMusic());

    if (this.autoStart) {
      document.fonts.ready.then(() => this.startIntro());
    }
  }

  /**
   * Línea del suelo (baldosa gris inferior del fondo).
   * Los pies del sprite se alinean aquí usando originY por tipo.
   */
  getGroundY() {
    return this.scale.height - 10;
  }

  /** Dónde están los pies dentro del frame PNG (0=arriba, 1=abajo). */
  getFeetOrigin(type) {
    const map = {
      kael: 0.58,
      enemy: 0.9,
      umbra: 0.88,
    };
    return map[type] ?? 0.85;
  }

  getKaelScale() {
    return 1;
  }

  getEnemyScale() {
    return 0.85;
  }

  getUmbraScale() {
    return 1.52;
  }

  getUmbraIntroScale() {
    return 0.32;
  }

  setBackgroundAlpha(alpha) {
    ParallaxBackground.setAlpha(this, alpha);
  }

  setupParticles() {
    this.magicParticleTimer = null;
    this.titleParticleTimer = null;
  }

  spawnMagicDot() {
    const { width, height } = this.scale;
    const dot = this.add
      .image(Phaser.Math.Between(20, width - 20), height + 8, "particle_dot")
      .setDepth(60)
      .setScale(Phaser.Math.FloatBetween(0.08, 0.16))
      .setAlpha(Phaser.Math.FloatBetween(0.5, 0.9))
      .setBlendMode(Phaser.BlendModes.ADD);

    dot.setTint(
      Phaser.Math.RND.pick([0xc9a84c, 0xe8d5a3, 0x8ab4f8, 0xffffff])
    );

    this.tweens.add({
      targets: dot,
      y: Phaser.Math.Between(-30, height * 0.35),
      x: dot.x + Phaser.Math.Between(-20, 20),
      alpha: 0,
      duration: Phaser.Math.Between(2800, 5500),
      ease: "Sine.easeOut",
      onComplete: () => {
        if (dot.active) dot.destroy();
      },
    });
  }

  startMagicParticles(intensity = 1) {
    this.stopMagicParticles();
    const delay = Math.max(60, Math.floor(140 * intensity));
    this.magicParticleTimer = this.time.addEvent({
      delay,
      loop: true,
      callback: () => this.spawnMagicDot(),
    });
    this.spawnMagicDot();
    this.spawnMagicDot();
  }

  stopMagicParticles() {
    if (this.magicParticleTimer) {
      this.magicParticleTimer.remove();
      this.magicParticleTimer = null;
    }
    if (this.titleParticleTimer) {
      this.titleParticleTimer.remove();
      this.titleParticleTimer = null;
    }
  }

  narrativeText(content, yRatio = 0.22, color = "#f5e6c8", fontSize = "26px") {
    const { width } = this.scale;
    const text = this.add
      .text(width / 2, this.scale.height * yRatio, content, {
        fontFamily: '"Cinzel Decorative", serif',
        fontSize,
        color,
        align: "center",
        wordWrap: { width: width * 0.82 },
        lineSpacing: 12,
      })
      .setOrigin(0.5)
      .setAlpha(0)
      .setDepth(130)
      .setStroke("#000000", 5)
      .setPadding(8, 12);

    this.textLayer.add(text);
    return text;
  }

  screenShake(intensity = 0.008, duration = 200) {
    this.cameras.main.shake(duration, intensity);
  }

  burstGoldParticles(x, y, count = 40) {
    const amount = Math.min(count, 28);
    for (let i = 0; i < amount; i++) {
      const p = this.add
        .image(x, y, "particle_gold")
        .setDepth(150)
        .setScale(Phaser.Math.FloatBetween(0.2, 0.45))
        .setBlendMode(Phaser.BlendModes.ADD);

      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.Between(50, 160);

      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0,
        duration: Phaser.Math.Between(500, 1300),
        ease: "Quad.easeOut",
        onComplete: () => {
          if (p.active) p.destroy();
        },
      });
    }
  }

  playVfxAt(x, y, animKey, scale = 0.9, depth = 85) {
    const anim = this.anims.get(animKey);
    if (!anim || !anim.frames.length) return null;

    const firstFrame = anim.frames[0];
    const frameKey = firstFrame.textureKey || firstFrame.key;
    if (!frameKey || !this.textures.exists(frameKey)) return null;

    const fx = this.add.sprite(x, y, frameKey).setDepth(depth).setScale(scale);
    fx.setBlendMode(Phaser.BlendModes.ADD);
    fx.play(animKey);
    fx.once("animationcomplete", () => {
      if (fx.active) fx.destroy();
    });
    return fx;
  }

  placeActor(sprite, xRatio, type = "kael", groundY = null) {
    const y = groundY ?? this.getGroundY();
    const originY = this.getFeetOrigin(type);
    sprite.setOrigin(0.5, originY);
    sprite.setPosition(this.scale.width * xRatio, y);
    return sprite;
  }

  placeActorPx(sprite, x, type = "kael", groundY = null) {
    const y = groundY ?? this.getGroundY();
    sprite.setOrigin(0.5, this.getFeetOrigin(type));
    sprite.setPosition(x, y);
    return sprite;
  }

  /** Reproduce una animación y deja el último frame (pose final). */
  playAnimThenHold(sprite, animKey, onComplete) {
    if (!sprite.anims.exists(animKey)) {
      onComplete?.();
      return;
    }
    sprite.play(animKey);
    sprite.once("animationcomplete", () => {
      const anim = sprite.anims.currentAnim;
      if (anim?.frames?.length) {
        const last = anim.frames[anim.frames.length - 1];
        sprite.setTexture(last.key, last.frame);
      }
      sprite.anims.stop();
      onComplete?.();
    });
  }

  showDramaticLine(content, yRatio = 0.78, color = "#e8c878", size = "22px", hold = 2200) {
    const line = this.narrativeText(content, yRatio, color, size);
    GameAudio?.narrativeWhisper?.();
    this.tweens.add({
      targets: line,
      alpha: 1,
      duration: 600,
      ease: "Sine.easeOut",
    });
    this.scheduleIntro(hold, () => {
      this.tweens.add({
        targets: line,
        alpha: 0,
        duration: 500,
        onComplete: () => line.destroy(),
      });
    });
    return line;
  }

  /** Umbra tambalea en el mismo sitio (sin caminar) y cae al piso. */
  knockoutUmbra(sprite, groundY, onComplete) {
    if (sprite.getData("knockedOut")) return;
    sprite.setData("knockedOut", true);
    this.time.timeScale = 1;
    this.tweens.killTweensOf(sprite);

    const fullScale = sprite.scaleX;
    const feetOrigin = this.getFeetOrigin("umbra");
    const anchorX = sprite.x;
    let fallStarted = false;

    const slamToFloor = () => {
      if (fallStarted) return;
      fallStarted = true;

      sprite.anims.stop();
      sprite.setDepth(22);
      sprite.setFlipX(sprite.flipX);
      sprite.setOrigin(0.5, 0.5);
      sprite.x = anchorX;

      const lieY = groundY + 8;
      const startY = sprite.y;
      IntroCinematic.zoomTo(this, 1.06, 320);
      IntroCinematic.hitStop(this, 80);

      this.tweens.add({
        targets: sprite,
        angle: -38,
        y: startY + sprite.displayHeight * 0.18,
        duration: 380,
        ease: "Quad.easeIn",
        onComplete: () => {
          IntroCinematic.flash(this, 0xff4422, 0.65, 260);
          GameAudio?.enemySpawn?.();
          IntroCinematic.spawnImpact(this, anchorX, lieY - 6, 1.45);
          this.screenShake(0.038, 580);

          this.tweens.add({
            targets: sprite,
            x: anchorX,
            y: lieY,
            angle: -90,
            scaleX: fullScale * 1.02,
            scaleY: fullScale * 0.74,
            duration: 520,
            ease: "Cubic.easeIn",
            onComplete: () => {
              sprite.setTint(0x7a8a9a);
              sprite.setAlpha(0.95);
              const shadowW = Math.max(sprite.displayWidth * 0.9, 160);
              this.add
                .ellipse(anchorX, groundY + 2, shadowW, 26, 0x000000, 0.58)
                .setDepth(21);
              IntroCinematic.punchZoom(this, 1.05, 300);
              onComplete?.();
            },
          });
        },
      });
    };

    const stumbleInPlace = () => {
      sprite.setOrigin(0.5, feetOrigin);
      sprite.x = anchorX;
      if (sprite.anims.exists("umbra_hurt")) {
        sprite.play("umbra_hurt");
      }

      this.tweens.add({
        targets: sprite,
        angle: 11,
        duration: 80,
        yoyo: true,
        repeat: 4,
        ease: "Sine.easeInOut",
        onComplete: () => {
          sprite.angle = 0;
          sprite.x = anchorX;
          slamToFloor();
        },
      });
    };

    stumbleInPlace();
  }

  poseKaelOverDefeated(kael, umbra, groundY, onComplete) {
    const standX = umbra.x + Math.max(umbra.displayWidth * 0.15, 72);
    kael.setDepth(50);
    kael.setFlipX(true);
    kael.setOrigin(0.5, this.getFeetOrigin("kael"));
    kael.setTint(0xffffff);

    this.tweens.add({
      targets: kael,
      x: standX,
      y: groundY,
      duration: 480,
      ease: "Sine.easeInOut",
      onComplete: () => {
        this.playAnimThenHold(kael, "kael_attack", onComplete);
      },
    });
  }

  /* ───────── ESCENA 1 — El Castillo ───────── */
  scene1Castle() {
    this.sceneIndex = 1;
    this.skipEnabled = true;
    this.darkOverlay.setAlpha(1);
    this.setBackgroundAlpha(0);
    IntroCinematic.showLetterbox(this);
    IntroCinematic.snapCenter(this);
    this.cineCam.setZoom(1.05);

    this.tweens.add({
      targets: this.darkOverlay,
      alpha: 0.48,
      duration: 2800,
      ease: "Sine.easeOut",
    });

    const bgSprites = this.parallaxLayers
      .map((l) => l.sprite)
      .filter((s) => s && s.active);
    if (bgSprites.length) {
      this.tweens.add({
        targets: bgSprites,
        alpha: 1,
        duration: 4000,
        ease: "Sine.easeInOut",
      });
    }

    IntroCinematic.zoomTo(this, 1, 4000, "Sine.easeInOut");

    this.tweens.add({
      targets: this.vignette,
      alpha: 0.38,
      duration: 3200,
      delay: 400,
    });

    IntroCinematic.setTint(this, 0x1a1008, 0.18, 1200);

    this.scheduleIntro(600, () => {
      IntroCinematic.showChapter(this, "— PROLOGO —", "EL REINO DE VALDRIS", 1600);
    });

    this.scheduleIntro(1000, () => this.startMagicParticles(0.85));

    const line1 = this.narrativeText(
      "En los tiempos antes del tiempo...\nlos Guardianes protegían el mundo de Valdris",
      0.7,
      "#f8f0dc",
      "30px"
    );

    this.tweens.add({
      targets: line1,
      alpha: 1,
      duration: 2400,
      delay: 2200,
      ease: "Sine.easeIn",
    });

    this.scheduleIntro(7800, () => {
      this.tweens.add({
        targets: line1,
        alpha: 0,
        duration: 1200,
        onComplete: () => {
          if (line1.active) line1.destroy();
        },
      });
    });

    this.scheduleIntro(9000, () => {
      IntroCinematic.fadeToBlack(this, 550, () => {
        this.clearNarrative();
        IntroCinematic.clearTint(this, 300);
        this.scene2Combat();
      });
    });
  }

  /* ───────── ESCENA 2 — Kael en combate ───────── */
  scene2Combat() {
    this.clearNarrative();
    this.flashOverlay.setAlpha(0);
    this.sceneIndex = 2;
    const { width, height } = this.scale;
    const groundY = this.getGroundY();

    GameAudio?.startDarkBossMusic?.();
    IntroCinematic.showChapter(this, "— CAPÍTULO II —", "LA BATALLA COMIENZA", 1500);
    IntroCinematic.setTint(this, 0x0a1428, 0.28, 800);
    IntroCinematic.zoomTo(this, 1.04, 900);
    this.scheduleIntro(1200, () => {
      this.showDramaticLine("Las sombras del castillo despiertan...", 0.76, "#a8c4e8", "20px", 2200);
    });

    this.tweens.add({
      targets: this.darkOverlay,
      alpha: 0.58,
      duration: 900,
    });

    const kael = this.add
      .sprite(0, 0, "kael_attack_0")
      .setScale(this.getKaelScale())
      .setFlipX(false)
      .setAlpha(0)
      .setDepth(35);

    this.placeActor(kael, 0.34, "kael", groundY);

    this.tweens.add({
      targets: kael,
      alpha: 1,
      duration: 700,
      ease: "Back.easeOut",
    });

    let lastSlashSound = 0;
    const runAttackLoop = () => {
      if (!kael.active) return;
      kael.play("kael_attack");
      kael.once("animationcomplete", () => {
        const now = this.time.now;
        if (now - lastSlashSound > 280) {
          lastSlashSound = now;
          GameAudio?.swordSlashLight?.();
        }
        runAttackLoop();
      });
    };
    runAttackLoop();

    const enemies = [
      { key: "wraith1", die: "wraith1_die", yOff: 0 },
      { key: "wraith2", die: "wraith2_die", yOff: 6 },
      { key: "wraith3", die: "wraith3_die", yOff: -4 },
    ];

    const spawnEnemy = (index) => {
      if (index >= enemies.length) {
        kael.removeAllListeners();
        this.tweens.killTweensOf(kael);
        this.scheduleIntro(900, () => {
          IntroCinematic.fadeToBlack(this, 500, () => {
            IntroCinematic.clearTint(this, 300);
            IntroCinematic.resetCamera(this, 400);
            this.scene3Boss();
          });
        });
        return;
      }

      const cfg = enemies[index];
      const enemy = this.add
        .sprite(0, 0, cfg.key)
        .setScale(this.getEnemyScale())
        .setFlipX(true)
        .setAlpha(0)
        .setDepth(34);

      this.placeActorPx(enemy, width + 120, "enemy", groundY + cfg.yOff);

      const stopX = width * (0.52 + index * 0.05);

      this.tweens.add({
        targets: enemy,
        alpha: 1,
        x: stopX,
        duration: 620,
        ease: "Power3",
        onStart: () => IntroCinematic.speedLines(this, width - 40, groundY - 50, -1),
        onComplete: () => {
          kael.play("kael_attack");
          GameAudio?.swordSlashHeavy?.();
          IntroCinematic.hitStop(this, 100);
          this.screenShake(0.022, 380);
          IntroCinematic.flash(this, 0xe8f4ff, 0.55, 180);
          IntroCinematic.zoomTo(this, 1.05, 100);
          this.scheduleIntro(120, () => IntroCinematic.zoomTo(this, 1, 180));

          const hitX = enemy.x - 28;
          const hitY = enemy.y - enemy.displayHeight * 0.45;
          IntroCinematic.swordKillBurst(this, hitX, hitY, 1);
          IntroCinematic.spawnImpact(this, hitX, hitY, 1.25);

          enemy.setVisible(false);
          const dieSprite = this.add
            .sprite(0, 0, `${cfg.die}_0`)
            .setScale(this.getEnemyScale())
            .setFlipX(true)
            .setDepth(33);

          this.placeActorPx(dieSprite, stopX, "enemy", groundY);
          dieSprite.setAngle(index === 1 ? -90 : 0);
          dieSprite.play(cfg.die);

          this.scheduleIntro(850, () => {
            this.tweens.add({
              targets: dieSprite,
              alpha: 0,
              duration: 450,
              onComplete: () => dieSprite.destroy(),
            });
          });

          this.scheduleIntro(1000, () => spawnEnemy(index + 1));
        },
      });
    };

    this.scheduleIntro(1700, () => spawnEnemy(0));
  }

  /* ───────── ESCENA 3 — Kael vs Umbra ───────── */
  scene3Boss() {
    this.clearIntroTimers();
    this.clearNarrative();
    this.flashOverlay.setAlpha(0);
    this.sceneIndex = 3;
    this.scene3Finished = false;
    this.time.timeScale = 1;

    const { width } = this.scale;
    const groundY = this.getGroundY();
    const centerX = width * 0.5;
    const kaelCornerX = width * 0.12;
    const umbraCornerX = width * 0.88;
    const clashKaelX = width * 0.34;
    const clashUmbraX = width * 0.66;

    this.children.list
      .filter((c) => c.depth >= 30 && c.depth < 80)
      .forEach((c) => c.destroy());
    this.fxLayer.removeAll(true);

    IntroCinematic.showLetterbox(this, 500);
    GameAudio?.startDarkBossMusic?.();
    IntroCinematic.showChapter(this, "— CAPÍTULO III —", "EL ENFRENTAMIENTO FINAL", 1800);
    IntroCinematic.setTint(this, 0x2a0808, 0.38, 700);
    IntroCinematic.resetCamera(this, 0);

    this.tweens.add({
      targets: this.darkOverlay,
      alpha: 0.82,
      duration: 900,
    });

    const umbraFullScale = this.getUmbraScale();

    const umbra = this.add
      .sprite(0, 0, "umbra_idle_0")
      .setScale(this.getUmbraIntroScale())
      .setFlipX(true)
      .setAlpha(0)
      .setDepth(32);

    this.placeActorPx(umbra, umbraCornerX, "umbra", groundY);
    umbra.play("umbra_idle");

    const kael = this.add
      .sprite(0, 0, "kael_idle_0")
      .setScale(this.getKaelScale())
      .setFlipX(false)
      .setAlpha(0)
      .setDepth(40);

    this.placeActorPx(kael, kaelCornerX, "kael", groundY);
    kael.play("kael_idle");

    this.tweens.add({
      targets: umbra,
      alpha: 1,
      scale: umbraFullScale,
      duration: 1500,
      ease: "Back.easeOut",
      onStart: () => {
        GameAudio?.umbraEntrance?.();
        IntroCinematic.lightningStrike(this, umbraCornerX, groundY - 100, 1.35);
      },
      onComplete: () => {
        IntroCinematic.lightningStrike(this, umbra.x, umbra.y - umbra.displayHeight * 0.7, 1.1);
        this.screenShake(0.035, 750);
        IntroCinematic.flash(this, 0xff3311, 0.48, 320);
        IntroCinematic.vignettePulse(this, 0.9, 550);
        GameAudio?.narrativeWhisper?.();
      },
    });

    this.tweens.add({
      targets: kael,
      alpha: 1,
      duration: 650,
      delay: 450,
      ease: "Sine.easeOut",
    });

    const goToTitle = () => {
      if (this.scene3Finished) return;
      this.scene3Finished = true;
      this.clearNarrative();
      this.flashOverlay.setAlpha(0);
      this.time.timeScale = 1;
      if (kael.active) this.tweens.killTweensOf(kael);
      if (umbra.active) this.tweens.killTweensOf(umbra);

      IntroCinematic.fadeToBlack(this, 700, () => {
        IntroCinematic.resetCamera(this, 0);
        IntroCinematic.clearTint(this, 0);
        [kael, umbra].filter((s) => s?.active).forEach((s) => s.destroy());
        this.scene4Title();
      });
    };

    const showClosingText = () => {
      IntroCinematic.resetCamera(this, 900);
      this.clearNarrative();
      const line = this.narrativeText(
        "Y el destino de Valdris...\ndescansa en su espada.",
        0.68,
        "#ffd87a",
        "34px"
      );
      this.tweens.add({
        targets: line,
        alpha: 1,
        duration: 1600,
        ease: "Sine.easeIn",
      });
      this.startMagicParticles(0.35);
      this.scheduleIntro(3200, goToTitle);
    };

    const playVictoryBeat = () => {
      this.time.timeScale = 1;
      IntroCinematic.punchZoom(this, 1.06, 280);
      IntroCinematic.hitStop(this, 100);
      this.screenShake(0.028, 520);
      IntroCinematic.flash(this, 0xfff5d4, 0.75, 320);
      IntroCinematic.vignettePulse(this, 0.7, 450);

      const cx = umbra.x;
      const cy = umbra.y;
      this.playVfxAt(cx, cy - 30, "explosion_big", 1.4);
      this.playVfxAt(cx - 50, cy, "priest_burst", 1.1);
      this.playVfxAt(cx + 40, cy, "lightning_hit", 1.15);
      IntroCinematic.shockwave(this, cx, cy, 0xffaa44);
      IntroCinematic.shockwave(this, cx, cy, 0xffffff);
      this.burstGoldParticles(cx, cy - 20, 45);
      this.showDramaticLine("El último guardián prevalece.", 0.72, "#ffd87a", "24px", 2400);
      this.scheduleIntro(2800, showClosingText);
    };

    const deliverFinalBlow = () => {
      this.time.timeScale = 1;
      const strikeX = umbra.x - 75;
      const hitY = umbra.y - umbra.displayHeight * 0.4;

      IntroCinematic.zoomTo(this, 1.05, 280);
      IntroCinematic.slowMo(this, 0.28, 750);
      this.showDramaticLine("¡Por Valdris!", 0.58, "#ffe8a8", "28px", 1200);

      const jumpPeakY = groundY - kael.displayHeight * 0.68;
      kael.play("kael_jump");
      IntroCinematic.speedLines(this, kael.x + 50, groundY - 70, 1);
      IntroCinematic.speedLines(this, umbra.x - 40, groundY - 80, -1);

      this.tweens.add({
        targets: kael,
        x: strikeX,
        y: jumpPeakY,
        duration: 400,
        ease: "Quad.easeOut",
        onComplete: () => {
          IntroCinematic.flash(this, 0xffffff, 0.35, 120);
          this.tweens.add({
            targets: kael,
            y: groundY,
            x: strikeX - 12,
            duration: 260,
            ease: "Bounce.easeOut",
            onComplete: () => {
              this.time.timeScale = 1;
              GameAudio?.swordSlashHeavy?.();
              GameAudio?.enemySpawn?.();
              GameAudio?.bossMissile?.();
              IntroCinematic.hitStop(this, 160);
              this.screenShake(0.04, 620);
              IntroCinematic.flash(this, 0xffffff, 0.82, 280);
              IntroCinematic.vignettePulse(this, 0.95, 400);
              IntroCinematic.swordKillBurst(this, umbra.x - 20, hitY, 1);
              IntroCinematic.spawnImpact(this, umbra.x - 20, hitY, 1.5);
              this.playVfxAt(umbra.x, hitY, "explosion_big", 1.35);
              this.playVfxAt(umbra.x - 45, hitY, "lightning_hit", 1.2);
              IntroCinematic.shockwave(this, umbra.x, hitY, 0xffffff);

              this.knockoutUmbra(umbra, groundY, () => {
                this.poseKaelOverDefeated(kael, umbra, groundY, playVictoryBeat);
              });
            },
          });
        },
      });
    };

    const clashInCenter = () => {
      this.time.timeScale = 1;
      IntroCinematic.punchZoom(this, 1.05, 240);
      kael.play("kael_attack");
      GameAudio?.swordSlashHeavy?.();
      GameAudio?.enemySpawn?.();
      umbra.play("umbra_hurt");
      IntroCinematic.hitStop(this, 120);
      this.screenShake(0.026, 450);
      IntroCinematic.flash(this, 0xff4422, 0.58, 200);
      const hitX = (kael.x + umbra.x) * 0.5;
      const hitY = umbra.y - umbra.displayHeight * 0.42;
      IntroCinematic.spawnImpact(this, hitX, hitY, 1.2);
      IntroCinematic.shockwave(this, hitX, hitY, 0xff6644);
      this.playVfxAt(hitX, hitY - 15, "lightning_hit", 1.15);
      this.scheduleIntro(420, deliverFinalBlow);
    };

    const chargeToCenter = () => {
      this.showDramaticLine("Dos titanes. Un solo reino.", 0.76, "#c9a84c", "20px", 2000);
      kael.play("kael_idle");
      umbra.play("umbra_idle");
      IntroCinematic.zoomTo(this, 1.03, 800);

      IntroCinematic.speedLines(this, kael.x + 30, groundY - 55, 1);
      IntroCinematic.speedLines(this, umbra.x - 30, groundY - 55, -1);
      this.screenShake(0.01, 850);

      this.tweens.add({
        targets: kael,
        x: clashKaelX,
        duration: 900,
        ease: "Power3",
      });
      this.tweens.add({
        targets: umbra,
        x: clashUmbraX,
        duration: 900,
        ease: "Power3",
        onComplete: clashInCenter,
      });
    };

    this.scheduleIntro(2600, chargeToCenter);
    this.scheduleIntro(14000, goToTitle);
  }

  showTitleScreen() {
    const el = document.getElementById("title-screen");
    if (!el) return;
    el.classList.remove("is-visible");
    void el.offsetWidth;
    el.setAttribute("aria-hidden", "false");
    el.classList.add("is-visible");
    GameAudio.unlock().then(() => {
      GameAudio.titleReveal();
      GameAudio.startMenuMusic();
    });
  }

  hideTitleScreen() {
    const el = document.getElementById("title-screen");
    if (!el) return;
    el.classList.remove("is-visible");
    el.setAttribute("aria-hidden", "true");
  }

  startTitleAmbience() {
    const { width, height } = this.scale;
    this.titleParticleTimer = this.time.addEvent({
      delay: 70,
      loop: true,
      callback: () => {
        const px = width / 2 + Phaser.Math.Between(-width * 0.38, width * 0.38);
        const py = height * 0.42 + Phaser.Math.Between(-90, 90);
        const p = this.add
          .image(px, py, "particle_gold")
          .setDepth(5)
          .setScale(Phaser.Math.FloatBetween(0.12, 0.3))
          .setAlpha(Phaser.Math.FloatBetween(0.5, 1))
          .setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({
          targets: p,
          y: py - Phaser.Math.Between(30, 90),
          x: px + Phaser.Math.Between(-25, 25),
          alpha: 0,
          scale: 0,
          duration: Phaser.Math.Between(1400, 3200),
          ease: "Sine.easeOut",
          onComplete: () => {
            if (p.active) p.destroy();
          },
        });
      },
    });
  }

  bindTitleContinue() {
    this.unbindTitleContinue();
    this._titleContinueBound = true;

    this._onTitleContinueKey = (ev) => {
      if (ev.key === "Escape" || ev.repeat) return;
      this.onContinue();
    };
    this._onTitleContinuePtr = () => this.onContinue();
    this.input.keyboard.on("keydown", this._onTitleContinueKey);
    this.input.on("pointerdown", this._onTitleContinuePtr);
  }

  unbindTitleContinue() {
    if (!this._titleContinueBound) return;
    if (this._onTitleContinueKey) {
      this.input.keyboard.off("keydown", this._onTitleContinueKey);
      this._onTitleContinueKey = null;
    }
    if (this._onTitleContinuePtr) {
      this.input.off("pointerdown", this._onTitleContinuePtr);
      this._onTitleContinuePtr = null;
    }
    this._titleContinueBound = false;
  }

  /* ───────── ESCENA 4 — Título ───────── */
  scene4Title(readyNow = false) {
    this.clearIntroTimers();
    this.clearNarrative();
    this.flashOverlay.setAlpha(0);
    this.sceneIndex = 4;
    this.skipEnabled = false;

    this.children.list
      .filter((c) => c.depth >= 30 && c.depth < 80)
      .forEach((c) => c.destroy());

    this.tweens.killTweensOf(this.vignette);
    this.tweens.killTweensOf(this.darkOverlay);
    this.parallaxLayers?.forEach((l) => {
      if (l.sprite?.active) {
        this.tweens.killTweensOf(l.sprite);
        l.sprite.setAlpha(0);
      }
    });

    if (readyNow) {
      this.vignette.setAlpha(0);
      this.darkOverlay.setAlpha(1);
      this.cameras.main.setBackgroundColor("#050408");
      ParallaxBackground.setAlpha(this, 0);
      this.showTitleScreen();
      this.startTitleAmbience();
      this.canSkip = true;
      this.introFinished = true;
      this.bindTitleContinue();
      return;
    }

    this.canSkip = false;
    this.introFinished = false;

    const bgFade = this.parallaxLayers
      .map((l) => l.sprite)
      .filter((s) => s && s.active);
    if (bgFade.length) {
      this.tweens.add({
        targets: bgFade,
        alpha: 0,
        duration: 1400,
      });
    }

    this.tweens.add({
      targets: this.vignette,
      alpha: 0,
      duration: 1400,
    });

    this.tweens.add({
      targets: this.darkOverlay,
      alpha: 1,
      duration: 1400,
      onComplete: () => {
        this.cameras.main.setBackgroundColor("#050408");
        this.showTitleScreen();
        this.startTitleAmbience();
      },
    });

    this.scheduleIntro(2600, () => {
      this.canSkip = true;
      this.introFinished = true;
    });

    this.bindTitleContinue();
  }

  returnToGameHub() {
    if (this._returningToHub) return;
    this._returningToHub = true;
    this.canSkip = false;
    this.introFinished = false;
    this.unbindTitleContinue();
    this.hideTitleScreen();
    this.clearIntroTimers();
    this.clearNarrative();
    this.stopMagicParticles();
    this.time.timeScale = 1;
    if (this.hitStopTimer) this.hitStopTimer.remove();
    this.cameras.main.fadeOut(700, 0, 0, 0);
    this.time.delayedCall(700, () => {
      this._returningToHub = false;
      this.scene.start("GameHubScene");
    });
  }

  onContinue() {
    if (!this.canSkip) return;
    this.returnToGameHub();
  }

  startIntro() {
    this.scene1Castle();
  }

  shutdown() {
    this.clearIntroTimers();
    this.stopMagicParticles();
    this.hideTitleScreen();
    this.unbindTitleContinue();
    this.time.removeAllEvents();
    this.time.timeScale = 1;
    if (this.hitStopTimer) this.hitStopTimer.remove();
    this._returningToHub = false;
    ParallaxBackground.stop(this);
    if (this._onEscKey) this.input.keyboard.off("keydown-ESC", this._onEscKey);
  }
}
