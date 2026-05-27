/**
 * Nivel 0 — Academia de Guardianes (tutorial profesional, Valdris).
 */
class TutorialLevelScene extends Phaser.Scene {
  constructor() {
    super({ key: "TutorialLevelScene" });
    this.WORLD_WIDTH = 5200;
    this.KAEL_BODY_SCALE = KaelVisuals.BODY_SCALE;
    this.DUMMY_BODY_SCALE = 0.5;
    /** Fracción del alto del sprite desde el borde inferior hasta los pies visibles. */
    this.KAEL_FEET_INSET = KaelVisuals.FEET_INSET;
    this.DUMMY_FEET_INSET = 0.02;
    this.spawnX = 280;
    this.spectersDefeated = 0;
    this.currentStep = 0;
    this.paused = false;
    this.completed = false;
    this.introPlaying = true;
    this.dummyHit = false;
    this.dummyHits = 0;
  }

  /** Phaser reutiliza la escena: reiniciar estado cada vez que entras al tutorial. */
  init() {
    this.currentStep = 0;
    this.paused = false;
    this.completed = false;
    this.introPlaying = true;
    this.spectersDefeated = 0;
    this.dummyHit = false;
    this.dummyHits = 0;
    this.feetLineY = undefined;
    this.groundTopY = undefined;
    this.player = null;
    this.dummies = null;
    this.dummy = null;
    this.enemies = [];
  }

  preload() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xffffff, 1);
    g.fillCircle(4, 4, 4);
    g.generateTexture("particle_dot", 8, 8);
    g.fillStyle(0xffd87a, 1);
    g.fillCircle(3, 3, 3);
    g.generateTexture("particle_gold", 6, 6);

    g.clear();
    g.fillStyle(0x6b5348, 1);
    g.fillRect(0, 0, 128, 64);
    g.lineStyle(3, 0x9a8068, 1);
    g.strokeRect(0, 0, 128, 64);
    g.generateTexture("tutorial_ground", 128, 64);

    TutorialAssets.preload(this);
  }

  create() {
    const { width, height } = this.scale;

    GameHubUI.hide();
    MenuUI.hide();
    TutorialHud.init();
    this.focusGameCanvas();

    this.cameras.main.setBackgroundColor("#120a18");
    this.physics.world.setBounds(0, 0, this.WORLD_WIDTH, height);

    TutorialAssets.register(this);
    this.buildArena();
    if (!this.feetLineY) this.feetLineY = Math.round(height * 0.73);
    this.groundTopY = this.feetLineY;
    this.buildZones();
    this.buildTrainingDummies();
    this.buildExitGate();
    this.createCombatHud();

    this.player = new TutorialPlayer(this, this.spawnX);
    this.player.alignFeet();
    this.dummyHit = false;
    this.enemies = [];

    PlayerRanged.init(this);
    AimCrosshair.init(this);

    this.cameras.main.setBounds(0, 0, this.WORLD_WIDTH, height);
    this.cameras.main.startFollow(this.player.sprite, true, 0.1, 0);
    this.cameras.main.setFollowOffset(-width * 0.14, -70);

    this.setupTutorialSteps();
    this.bindCombatKeys();
    this.bindMouseCombat();
    this._onFocusCanvas = () => this.focusGameCanvas();
    this.input.on("pointerdown", this._onFocusCanvas);
    this.input.keyboard.on("keydown-ESC", this.onPause, this);

    this.playOpeningSequence();
  }

  /* ─── Construcción del nivel ─── */

  buildArena() {
    const { width, height } = this.scale;

    if (this.textures.exists("bg_sky")) {
      const sky = this.add
        .image(this.WORLD_WIDTH / 2, height, "bg_sky")
        .setOrigin(0.5, 1)
        .setDepth(0)
        .setScrollFactor(0.05);
      ParallaxBackground.fitLayerToScreen(this, sky);
      sky.setScale(sky.scaleX * 1.05);
      sky.setAlpha(0.55);
    }

    if (this.textures.exists("tut_bg_back")) {
      const back = this.add
        .image(this.WORLD_WIDTH / 2, height, "tut_bg_back")
        .setOrigin(0.5, 1)
        .setDepth(1)
        .setScrollFactor(0.12)
        .setAlpha(0.45);
      const tex = back.texture.getSourceImage();
      if (tex?.width) {
        back.setScale(Math.max(width / tex.width, height / tex.height));
      }
    }

    this.buildCarpetHallway(height);

    const groundY = this.groundTopY;

    if (this.textures.exists("tut_dragon")) {
      this.add
        .image(4200, groundY - 140, "tut_dragon")
        .setOrigin(0.5, 1)
        .setDepth(4)
        .setScrollFactor(0.45)
        .setAlpha(0.3)
        .setScale(0.5);
    }

    this.buildTorches();
    this.buildVignette();
  }

  /**
   * Pasillo con alfombra roja — tira el arte a altura de pantalla (sin zoom raro).
   */
  buildCarpetHallway(height) {
    if (!this.textures.exists("tut_floor")) {
      this.groundTopY = height - 72;
      this.buildFloorStrip(this.groundTopY);
      return;
    }

    const tex = this.textures.get("tut_floor").getSourceImage();
    const scale = height / (tex?.height || 1080);
    const segW = (tex?.width || 1920) * scale;
    const segments = Math.ceil(this.WORLD_WIDTH / segW) + 2;

    for (let i = 0; i < segments; i++) {
      this.add
        .image(i * segW + segW / 2, height, "tut_floor")
        .setOrigin(0.5, 1)
        .setScale(scale)
        .setDepth(6)
        .setScrollFactor(1);
    }

    // Línea de combate: pasillo gris / alfombra (~73% del alto de pantalla)
    this.feetLineY = Math.round(height * 0.73);
    this.groundTopY = this.feetLineY;
  }

  /** Coloca los pies visibles del sprite sobre feetLineY. */
  placeFeet(sprite, feetInset) {
    sprite.setOrigin(0.5, 1);
    sprite.setData("feetInset", feetInset);
    sprite.y = KaelVisuals.getStandY(sprite, KaelVisuals.getGroundSurfaceY(this));
    return sprite.y;
  }

  getSpriteFeetY(sprite, feetInset) {
    const inset = feetInset ?? sprite.getData("feetInset") ?? this.DUMMY_FEET_INSET;
    return KaelVisuals.getStandY(sprite, KaelVisuals.getGroundSurfaceY(this));
  }

  /** Suelo marrón de respaldo si falta tut_floor. */
  buildFloorStrip(groundY) {
    const tileW = 128;
    const tileH = 64;
    const centerY = groundY + tileH / 2;
    const cols = Math.ceil(this.WORLD_WIDTH / tileW) + 3;

    for (let i = 0; i < cols; i++) {
      const x = i * tileW + tileW / 2;
      if (this.textures.exists("tutorial_ground")) {
        this.add.image(x, centerY, "tutorial_ground").setDepth(10).setOrigin(0.5, 0.5);
      } else {
        const g = this.add.graphics();
        g.fillStyle(0x5a4638, 1);
        g.fillRect(0, 0, tileW, tileH);
        g.lineStyle(2, 0x8a7058, 0.6);
        g.strokeRect(0, 0, tileW, tileH);
        g.generateTexture(`floor_tile_${i}`, tileW, tileH);
        g.destroy();
        this.add
          .image(x, centerY, `floor_tile_${i}`)
          .setDepth(10)
          .setOrigin(0.5, 0.5);
      }
    }

    this.add
      .rectangle(this.WORLD_WIDTH / 2, groundY - 2, this.WORLD_WIDTH, 3, 0xd4b898, 0.5)
      .setDepth(11);
  }

  buildTorches() {
    const positions = [400, 1200, 2100, 3400, 4600];
    positions.forEach((x) => {
      const torch = this.add
        .circle(x, this.groundTopY - 120, 6, 0xffa040, 0.9)
        .setDepth(12);
      this.tweens.add({
        targets: torch,
        alpha: { from: 0.5, to: 1 },
        scale: { from: 0.9, to: 1.15 },
        duration: 600 + Math.random() * 400,
        yoyo: true,
        repeat: -1,
      });
      if (this.textures.exists("particle_gold")) {
        const particles = this.add.particles(x, this.groundTopY - 125, "particle_gold", {
          speed: { min: 8, max: 22 },
          angle: { min: 250, max: 290 },
          scale: { start: 0.5, end: 0 },
          lifespan: 800,
          frequency: 180,
          quantity: 1,
          blendMode: "ADD",
        });
        particles.setDepth(13);
      }
    });
  }

  buildVignette() {
    const { width, height } = this.scale;
    this.add
      .rectangle(width / 2, height / 2, width, height, 0x000000, 0)
      .setScrollFactor(0)
      .setDepth(199)
      .setBlendMode(Phaser.BlendModes.MULTIPLY);
  }

  buildZones() {
    const y = this.groundTopY - 8;
    this.zoneMarkers = [];

    const zones = [
      { x: 520, label: "Zona de marcha", step: 0, w: 200 },
      { x: 1350, label: "Zona de salto", step: 1, w: 220 },
      { x: 2150, label: "Espada — clic corto", step: 2, w: 280 },
      { x: 2950, label: "Bastón — mantén clic", step: 3, w: 260 },
      { x: 3450, label: "Especial — tecla K", step: 4, w: 240 },
      { x: 4200, label: "Puerta de salida", step: 5, w: 260 },
    ];

    zones.forEach((z) => {
      const banner = this.add
        .container(z.x, y - 200)
        .setDepth(8);

      const bg = this.add
        .rectangle(0, 0, z.w, 36, 0x1a1028, 0.82)
        .setStrokeStyle(2, 0xd4af37, 0.5);
      const txt = this.add
        .text(0, 0, z.label, {
          fontFamily: '"Cinzel", serif',
          fontSize: "14px",
          color: "#d4af37",
        })
        .setOrigin(0.5);
      banner.add([bg, txt]);

      const arrow = this.add
        .triangle(z.x, y - 55, 0, 14, 12, -10, -12, -10, 0xffd87a, 0.7)
        .setDepth(9);
      this.tweens.add({
        targets: arrow,
        y: y - 48,
        duration: 700,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });

      this.zoneMarkers.push({ container: banner, arrow, step: z.step, x: z.x });
    });

    this.combatRing = this.add
      .ellipse(2480, this.feetLineY + 8, 720, 55, 0xd4af37, 0)
      .setStrokeStyle(3, 0xd4af37, 0.45)
      .setDepth(7);
    this.tweens.add({
      targets: this.combatRing,
      alpha: { from: 0.25, to: 0.65 },
      scaleX: { from: 0.95, to: 1.05 },
      duration: 1200,
      yoyo: true,
      repeat: -1,
    });
  }

  buildTrainingDummies() {
    const positions = [
      { x: 2050 },
      { x: 2480 },
      { x: 2910 },
    ];
    const roster = EnemyRegistry.getRoster(0);

    this.dummies = [];
    this.dummy = null;

    positions.forEach((pos, i) => {
      const def = roster[i];
      if (!def) return;

      const enemyId = def.id;
      const idleKey = `${enemyId}_idle_0`;
      const tex = this.textures.exists(idleKey) ? idleKey : "kael_placeholder";
      const feetInset = def.feetInset ?? this.DUMMY_FEET_INSET;
      const scale = def.scale ?? this.DUMMY_BODY_SCALE;

      const pedestal = this.add
        .rectangle(pos.x, this.feetLineY + 2, 100, 18, 0x2a2038, 0.85)
        .setDepth(28)
        .setStrokeStyle(2, 0xd4af37, 0.35);

      const ring = this.add
        .circle(pos.x, this.feetLineY + 4, 42, 0xd4af37, 0)
        .setDepth(27)
        .setStrokeStyle(2, 0xd4af37, 0.3);

      this.tweens.add({
        targets: ring,
        scale: { from: 0.95, to: 1.08 },
        alpha: { from: 0.2, to: 0.5 },
        duration: 900 + i * 120,
        yoyo: true,
        repeat: -1,
      });

      const spr = this.add
        .sprite(pos.x, this.feetLineY, tex)
        .setFlipX(true)
        .setDepth(35)
        .setData("enemyId", enemyId)
        .setData("hp", 1)
        .setData("idx", i)
        .setData("defeated", false);

      spr.setScale(scale);
      this.placeFeet(spr, feetInset);

      const animIdle = EnemyLoader.idleKey(enemyId);
      if (this.anims.exists(animIdle)) {
        spr.play(animIdle);
      }

      this.add
        .text(pos.x, spr.y - spr.displayHeight - 18, def.label, {
          fontFamily: '"Cinzel", serif',
          fontSize: "11px",
          color: "#9ab0d0",
        })
        .setOrigin(0.5)
        .setDepth(36);

      this.dummies.push({ sprite: spr, pedestal, ring, x: pos.x, def });
    });

    this.dummy = this.dummies[0]?.sprite ?? null;
  }

  createCombatHud() {
    const { width, height } = this.scale;
    this.combatScoreText = this.add
      .text(width - 24, 24, "Enemigos: 0 / 3", {
        fontFamily: '"Cinzel", serif',
        fontSize: "14px",
        color: "#d4af37",
        stroke: "#000",
        strokeThickness: 3,
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(202);

    this.combatKeysText = this.add
      .text(width / 2, height - 22, "Clic corto — espada · Mantén clic + mira — bastón · K — especial", {
        fontFamily: '"Cinzel", serif',
        fontSize: "12px",
        color: "#c9a84c",
        stroke: "#000",
        strokeThickness: 3,
        align: "center",
      })
      .setOrigin(0.5, 1)
      .setScrollFactor(0)
      .setDepth(202)
      .setAlpha(0.88);
  }

  updateCombatHud() {
    if (!this.combatScoreText) return;
    const alive = this.dummies?.filter((d) => !d.sprite.getData("defeated")).length ?? 0;
    this.combatScoreText.setText(`Enemigos: ${this.spectersDefeated} / 3 · Activos: ${alive}`);
  }

  buildExitGate() {
    const ex = 4550;
    const footY = this.feetLineY;
    const portalY = footY - 8;
    const portalScale = 5.2;

    const portalKey = this.textures.exists("portal_f1") ? "portal_f1" : "particle_gold";
    this.exitPortalSprite = this.add
      .sprite(ex, portalY, portalKey)
      .setOrigin(0.5, 1)
      .setDepth(24)
      .setScale(portalScale)
      .setAlpha(0.55)
      .setBlendMode(Phaser.BlendModes.ADD);

    if (this.anims.exists("portal_loop")) {
      this.exitPortalSprite.play("portal_loop");
    }

    this.tweens.add({
      targets: this.exitPortalSprite,
      scale: { from: portalScale * 0.94, to: portalScale * 1.1 },
      alpha: { from: 0.75, to: 1 },
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    const portalTop = portalY - this.exitPortalSprite.displayHeight;

    if (this.textures.exists("particle_gold")) {
      this.exitPortalParticles = this.add.particles(ex, portalTop + 30, "particle_gold", {
        speed: { min: 12, max: 35 },
        angle: { min: 220, max: 320 },
        scale: { start: 1, end: 0 },
        lifespan: 900,
        frequency: 90,
        quantity: 2,
        blendMode: "ADD",
      });
      this.exitPortalParticles.setDepth(23);
    }

    this.exitPortalLabel = this.add
      .text(ex, portalTop - 40, "PORTAL DE SALIDA", {
        fontFamily: '"Cinzel Decorative", serif',
        fontSize: "22px",
        color: "#ffd87a",
        stroke: "#1a0a20",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(25)
      .setAlpha(0.55);

    this.add
      .text(ex, portalTop - 68, "Cruza para graduarte", {
        fontFamily: '"Cinzel", serif',
        fontSize: "14px",
        color: "#c9a84c",
      })
      .setOrigin(0.5)
      .setDepth(25)
      .setAlpha(0.85);

    this.exitRect = new Phaser.Geom.Rectangle(ex - 220, footY - 420, 440, 450);
  }

  /* ─── Tutorial / HUD ─── */

  setupTutorialSteps() {
    this.steps = [
      {
        title: "Marcha del guardián",
        hint: "Camina por la alfombra con ← → (Shift para correr) hasta la marca dorada.",
        keys: ["←", "→", "Shift"],
        check: () => this.player.x > this.spawnX + 320,
      },
      {
        title: "Salto evasivo",
        hint: "Salta con ESPACIO para esquivar golpes. Practica en la zona marcada.",
        keys: ["Espacio", "↑", "W"],
        check: () => this.player.hasJumped,
      },
      {
        title: "Golpe de espada",
        hint: "Acércate a un segador y haz CLIC CORTO (suelta rápido) para la espada. Derrota al menos uno.",
        keys: ["Clic corto"],
        check: () => this.player.hasAttacked && this.spectersDefeated >= 1,
      },
      {
        title: "Rayos del bastón",
        hint: "MANTÉN el clic, apunta con el ratón y dispara rayos dorados. Derrota otro segador.",
        keys: ["Mantén clic", "Mira"],
        check: () => this.player.hasUsedRanged && this.spectersDefeated >= 2,
      },
      {
        title: "Poder sagrado",
        hint: "Pulsa K para lanzar tu poder sagrado de cerca (también sirve J para espada).",
        keys: ["K"],
        check: () => this.player.hasUsedSpecial,
      },
      {
        title: "Graduación",
        hint: "Cruza el patio hasta el portal dorado para completar tu iniciación.",
        keys: ["←", "→"],
        check: () => this.player.x > 4400,
      },
    ];
  }

  playOpeningSequence() {
    this.introPlaying = true;
    this.player.sprite.setAlpha(0);

    this.cameras.main.fadeIn(900, 0, 0, 0);

    TutorialHud.showIntro(
      [
        "ACADEMIA DE GUARDIANES",
        "Campo de entrenamiento — Valdris",
        "Demuestra que estás listo: espada, bastón y poder sagrado",
      ],
      () => {
        this.introPlaying = false;
        TutorialHud.show();
        this.showStep(0);
        this.tweens.add({
          targets: this.player.sprite,
          alpha: 1,
          duration: 600,
        });
        this.focusGameCanvas();
        this.player.alignFeet();
        this.dummies?.forEach((d) => {
          const def = d.def ?? EnemyRegistry.getDef(d.sprite.getData("enemyId"));
          if (def) {
            d.sprite.setScale(def.scale ?? this.DUMMY_BODY_SCALE);
            this.placeFeet(d.sprite, def.feetInset ?? this.DUMMY_FEET_INSET);
          }
        });
      }
    );
  }

  showStep(index) {
    if (index >= this.steps.length) return;
    this.currentStep = index;
    const step = this.steps[index];
    TutorialHud.setStep(step, index, this.steps.length);
    this.highlightZone(index);
    this.flashObjective();
  }

  highlightZone(stepIndex) {
    this.zoneMarkers?.forEach((m) => {
      const active = m.step === stepIndex;
      m.container.setAlpha(active ? 1 : 0.35);
      m.arrow.setAlpha(active ? 0.9 : 0.2);
    });
  }

  advanceStep() {
    TutorialHud.markGemDone(this.currentStep);
    const next = this.currentStep + 1;
    if (next < this.steps.length) {
      this.showStep(next);
      this.celebrateStep();
    }
  }

  celebrateStep() {
    const { width, height } = this.scale;
    const flash = this.add
      .rectangle(width / 2, height / 2, width, height, 0xffd87a, 0.12)
      .setScrollFactor(0)
      .setDepth(250)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 400,
      onComplete: () => flash.destroy(),
    });
    this.cameras.main.flash(200, 255, 216, 122);
  }

  flashObjective() {
    this.cameras.main.flash(100, 255, 216, 122);
  }

  /* ─── Input ─── */

  bindMouseCombat() {
    this._onPointerDown = (pointer) => {
      if (this.paused || this.completed || this.introPlaying) return;
      this.focusGameCanvas();
      this.combatPointerUsedRanged = false;
      this.pointerDownAt = this.time.now;
      const world = KaelCombat.getPointerWorld(this, pointer);
      this.player?.aimFromWorld(world.x, world.y);
    };

    this._onPointerUp = () => {
      if (!this.pointerDownAt) return;
      const held = this.time.now - this.pointerDownAt;
      const usedRanged = this.combatPointerUsedRanged;
      PlayerRanged.setHeld(this, false);
      if (held < PlayerRanged.holdThresholdMs && !usedRanged) {
        this.player?.tryAttack();
      }
      this.pointerDownAt = 0;
      this.combatPointerUsedRanged = false;
    };

    this.input.on("pointerdown", this._onPointerDown);
    this.input.on("pointerup", this._onPointerUp);
    this.input.on("pointerupoutside", this._onPointerUp);
  }

  bindCombatKeys() {
    const kb = this.input.keyboard;
    kb.addCapture([
      Phaser.Input.Keyboard.KeyCodes.SPACE,
      Phaser.Input.Keyboard.KeyCodes.LEFT,
      Phaser.Input.Keyboard.KeyCodes.RIGHT,
      Phaser.Input.Keyboard.KeyCodes.A,
      Phaser.Input.Keyboard.KeyCodes.D,
    ]);

    this._onKeyJ = (ev) => {
      if (ev.repeat || this.paused || this.completed || this.introPlaying) return;
      this.player?.tryAttack();
    };
    this._onKeyK = (ev) => {
      if (ev.repeat || this.paused || this.completed || this.introPlaying) return;
      this.player?.trySpecial();
    };
    this._onKeyLDown = () => {
      if (this.paused || this.completed || this.introPlaying) return;
      this.combatPointerUsedRanged = false;
      this.pointerDownAt = this.time.now;
      const world = KaelCombat.getPointerWorld(this);
      this.player?.aimFromWorld(world.x, world.y);
    };
    this._onKeyLUp = () => {
      if (!this.pointerDownAt) return;
      const held = this.time.now - this.pointerDownAt;
      const usedRanged = this.combatPointerUsedRanged;
      PlayerRanged.setHeld(this, false);
      if (held < PlayerRanged.holdThresholdMs && !usedRanged) this.player?.tryAttack();
      this.pointerDownAt = 0;
      this.combatPointerUsedRanged = false;
    };
    kb.on("keydown-J", this._onKeyJ);
    kb.on("keydown-K", this._onKeyK);
    kb.on("keydown-L", this._onKeyLDown);
    kb.on("keyup-L", this._onKeyLUp);
  }

  playSpecialVfx(x, y, facing) {
    CombatVfx.specialBurst(this, x, y, facing);
  }

  applyTutorialRangedHit(d) {
    if (!d?.sprite?.active || d.sprite.getData("defeated")) return;
    this.applyDamageToDummy(d, d.sprite);
  }

  focusGameCanvas() {
    if (document.activeElement?.blur) document.activeElement.blur();
    const canvas = this.game.canvas;
    if (canvas) {
      canvas.setAttribute("tabindex", "1");
      canvas.focus();
    }
    if (this.input?.keyboard) this.input.keyboard.enabled = true;
  }

  /* ─── Combate ─── */

  onPlayerAttackEnd() {
    this.checkDummyHit();
    this.clearHitThisSwing();
  }

  onPlayerAttackStart() {
    this.clearHitThisSwing();
    this.time.delayedCall(120, () => this.checkDummyHit());
    this.time.delayedCall(280, () => this.checkDummyHit());
    this.time.delayedCall(420, () => this.checkDummyHit());
  }

  playAttackSlash(x, y, facing) {
    const dir = (facing ?? this.player.facing) >= 0 ? 1 : -1;
    const slash = this.add
      .ellipse(x, y, 90, 22, 0xffe8a0, 0.85)
      .setDepth(55)
      .setAngle(dir > 0 ? -8 : 8)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({
      targets: slash,
      alpha: 0,
      scaleX: 1.8,
      scaleY: 0.4,
      duration: 200,
      onComplete: () => slash.destroy(),
    });
  }

  isNearTarget(target) {
    const reach = 300;
    return Math.abs(this.player.sprite.x - target.x) < reach;
  }

  applyDamageToDummy(d, spr) {
    if (spr.getData("defeated")) return;

    this.dummyHit = true;
    this.dummyHits += 1;

    const enemyId = spr.getData("enemyId");
    const hp = spr.getData("hp") - 1;
    spr.setData("hp", hp);

    this.cameras.main.shake(100, 0.007);
    this.playVfxAt(spr.x, spr.y - spr.displayHeight * 0.45, "explosion_big", 0.5);
    this.showHitText(spr.x, spr.y - 50, hp <= 0 ? "¡Derrotado!" : "¡Golpe!");

    this.tweens.add({
      targets: spr,
      x: spr.x + (this.player.facing > 0 ? 14 : -14),
      duration: 90,
      yoyo: true,
    });

    if (hp <= 0) {
      spr.setData("defeated", true);
      this.spectersDefeated += 1;
      this.updateCombatHud();
      const dieAnim = EnemyLoader.dieKey(enemyId);
      if (this.anims.exists(dieAnim)) {
        spr.play(dieAnim);
      } else {
        spr.setAlpha(0.4);
        spr.setTint(0x6688aa);
      }
      this.tweens.add({
        targets: [d.pedestal, d.ring],
        alpha: 0.2,
        duration: 400,
      });
    } else {
      const hurtAnim = EnemyLoader.hurtKey(enemyId);
      if (this.anims.exists(hurtAnim)) {
        spr.play(hurtAnim);
        spr.once("animationcomplete", () => {
          if (!spr.getData("defeated") && this.anims.exists(EnemyLoader.idleKey(enemyId))) {
            spr.play(EnemyLoader.idleKey(enemyId));
          }
        });
      }
      spr.setTint(0xffffff);
      this.time.delayedCall(120, () => {
        if (!spr.getData("defeated")) spr.clearTint();
      });
    }
  }

  checkDummyHit() {
    if (!this.player.isAttacking && !this.player.isUsingSpecial) return;
    if (!this.dummies?.length) return;

    this.dummies.forEach((d) => {
      const spr = d.sprite;
      if (!spr.active || spr.getData("defeated")) return;
      if (!this.isNearTarget(spr)) return;
      if (spr.getData("hitThisSwing")) return;

      spr.setData("hitThisSwing", true);
      this.applyDamageToDummy(d, spr);
    });
  }

  clearHitThisSwing() {
    this.dummies?.forEach((d) => d.sprite?.setData("hitThisSwing", false));
  }

  showHitText(x, y, msg) {
    const t = this.add
      .text(x, y, msg, {
        fontFamily: '"Cinzel Decorative", serif',
        fontSize: "18px",
        color: "#ffd87a",
        stroke: "#000",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(80);
    this.tweens.add({
      targets: t,
      y: y - 48,
      alpha: 0,
      duration: 700,
      onComplete: () => t.destroy(),
    });
  }

  /* ─── Loop ─── */

  update(time, delta) {
    if (this.paused || this.completed || this.introPlaying) return;

    this.player.update(time, delta);
    AimCrosshair.update(this);
    PlayerRanged.update(this, time);

    if (this.player.isAttacking || this.player.isUsingSpecial) {
      this.checkDummyHit();
    }

    const floorY =
      this.feetLineY + this.player.sprite.displayHeight * this.KAEL_FEET_INSET;
    if (this.player.sprite.y > floorY + 120) {
      this.player.respawn(this.getCheckpointX());
    }

    this.checkTutorialProgress();
    this.checkExitPortal();
    this.updateCombatHud();

    if (this.currentStep >= 5) {
      this.exitPortalSprite?.setAlpha(1);
      this.exitPortalLabel?.setAlpha(1);
    }
  }

  checkTutorialProgress() {
    const step = this.steps[this.currentStep];
    if (!step?.check()) return;
    this.advanceStep();
  }

  checkExitPortal() {
    if (this.currentStep < 5 || this.completed) return;
    const p = this.player.sprite;
    const nearPortal = Math.abs(p.x - 4550) < 220;
    const onFloor = Math.abs(p.y - this.floorAnchorY) < 80;
    if (nearPortal && onFloor) {
      this.completeTutorial();
    } else if (Phaser.Geom.Rectangle.Contains(this.exitRect, p.x, p.y - 50)) {
      this.completeTutorial();
    }
  }

  get floorAnchorY() {
    return this.player?.floorAnchorY ?? this.feetLineY;
  }

  getCheckpointX() {
    if (this.currentStep >= 3) return 3100;
    if (this.currentStep >= 2) return 2000;
    if (this.currentStep >= 1) return 1200;
    return this.spawnX;
  }

  completeTutorial() {
    if (this.completed) return;
    this.completed = true;

    const { width, height } = this.scale;

    this.playVfxAt(this.player.sprite.x, this.player.sprite.y - 80, "explosion_big", 1);
    this.cameras.main.flash(400, 255, 216, 122);

    const overlay = this.add
      .rectangle(width / 2, height / 2, width, height, 0x000000, 0.82)
      .setScrollFactor(0)
      .setDepth(300);

    const msg = this.add
      .text(
        width / 2,
        height / 2 - 20,
        "¡INICIACIÓN COMPLETA!\n\nGuardián certificado en Valdris.\nEl castillo de Umbra te espera.",
        {
          fontFamily: '"Cinzel Decorative", serif',
          fontSize: "26px",
          color: "#ffd87a",
          align: "center",
          lineSpacing: 14,
        }
      )
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(301);

    const sub = this.add
      .text(width / 2, height / 2 + 95, "Nivel 1 desbloqueado", {
        fontFamily: '"Cinzel", serif',
        fontSize: "16px",
        color: "#c9a84c",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(301);

    try {
      localStorage.setItem("umbra_tutorial_done", "1");
    } catch (e) {
      /* ignore */
    }

    TutorialHud.hide();

    this.time.delayedCall(4500, () => {
      overlay.destroy();
      msg.destroy();
      sub.destroy();
      this.cameras.main.fadeOut(600, 0, 0, 0);
      this.time.delayedCall(600, () => this.scene.start("LevelBridgeScene"));
    });
  }

  onPause() {
    if (this.completed) return;
    if (this.paused) {
      this.closePauseMenu();
      return;
    }
    this.paused = true;
    const { width, height } = this.scale;
    this.pauseOverlay = this.add
      .rectangle(width / 2, height / 2, width, height, 0x000000, 0.78)
      .setScrollFactor(0)
      .setDepth(250);
    this.pauseText = this.add
      .text(
        width / 2,
        height / 2,
        "PAUSA\n\nESC — Continuar\nM — Menú de juego",
        {
          fontFamily: '"Cinzel", serif',
          fontSize: "20px",
          color: "#f5e6c8",
          align: "center",
          lineSpacing: 10,
        }
      )
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(251);
    this.input.keyboard.once("keydown-M", this.exitToHub, this);
  }

  closePauseMenu() {
    this.paused = false;
    this.pauseOverlay?.destroy();
    this.pauseText?.destroy();
    this.pauseOverlay = null;
    this.pauseText = null;
    this.input.keyboard.off("keydown-M", this.exitToHub, this);
    this.focusGameCanvas();
  }

  exitToHub() {
    this.closePauseMenu();
    TutorialHud.hide();
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.time.delayedCall(400, () => this.scene.start("GameHubScene"));
  }

  playVfxAt(x, y, animKey, scale = 0.9) {
    const anim = this.anims.get(animKey);
    if (!anim?.frames?.length) return null;
    const frameKey = anim.frames[0].key;
    const fx = this.add.sprite(x, y, frameKey).setDepth(60).setScale(scale);
    fx.setBlendMode(Phaser.BlendModes.ADD);
    fx.play(animKey);
    fx.once("animationcomplete", () => fx.destroy());
    return fx;
  }

  shutdown() {
    this.time.removeAllEvents();
    TutorialHud.hideIntro();

    const kb = this.input.keyboard;
    kb.removeCapture([
      Phaser.Input.Keyboard.KeyCodes.SPACE,
      Phaser.Input.Keyboard.KeyCodes.LEFT,
      Phaser.Input.Keyboard.KeyCodes.RIGHT,
      Phaser.Input.Keyboard.KeyCodes.A,
      Phaser.Input.Keyboard.KeyCodes.D,
    ]);
    kb.off("keydown-ESC", this.onPause, this);
    if (this._onKeyJ) kb.off("keydown-J", this._onKeyJ);
    if (this._onKeyK) kb.off("keydown-K", this._onKeyK);
    if (this._onKeyLDown) kb.off("keydown-L", this._onKeyLDown);
    if (this._onKeyLUp) kb.off("keyup-L", this._onKeyLUp);
    if (this._onPointerDown) this.input.off("pointerdown", this._onPointerDown);
    if (this._onPointerUp) {
      this.input.off("pointerup", this._onPointerUp);
      this.input.off("pointerupoutside", this._onPointerUp);
    }
    if (this._onFocusCanvas) this.input.off("pointerdown", this._onFocusCanvas);
    PlayerRanged.setHeld(this, false);
    AimCrosshair.destroy(this);
    TutorialHud.hide();
  }
}
