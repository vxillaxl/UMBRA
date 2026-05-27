/**
 * Nivel 1 — Recorrido por el bosque, magos en el camino, jefe hadas en el portal.
 */
class Level1Scene extends Phaser.Scene {
  constructor() {
    super({ key: "Level1Scene" });
    this.WORLD_WIDTH = 9600;
    this.KAEL_BODY_SCALE = KaelVisuals.BODY_SCALE;
    this.KAEL_FEET_INSET = KaelVisuals.FEET_INSET;
    this.spawnX = 380;
    this.hordePortalX = 8000;
    this.lastSafeX = 380;
    this.levelId = 1;
  }

  init(data) {
    let bootLevel = null;
    try {
      bootLevel = sessionStorage.getItem("umbra_boot_level");
      if (bootLevel) sessionStorage.removeItem("umbra_boot_level");
    } catch (e) {
      /* ignore */
    }
    this.levelId = data?.levelId ?? data?.level ?? (bootLevel ? parseInt(bootLevel, 10) : 1) ?? 1;
    this.campaignCfg = CampaignLevels.get(this.levelId);
    this.campaignRoute = CampaignLevels.getRoute(this.levelId);

    this.paused = false;
    this.completed = false;
    this.gameOver = false;
    this.introPlaying = true;
    this.currentZone = 1;
    this.playerHp = 120;
    this.playerMaxHp = 120;
    this.playerInvuln = 0;
    this.enemies = [];
    this.platforms = [];
    this.lastClickTime = 0;
    this.pointerDownAt = 0;
    this.rangedCooldown = 0;
    this.feetLineY = undefined;
    this.crystalCollected = false;
    this.crystalSprite = null;
    this.fairyPhaseStarted = false;
    this.fairyPhaseDone = false;
    this.fairyCinematic = false;
    this.fairyTrioActive = false;
    this.fairyTrioSpawned = false;
    this.portalBossTriggered = false;
    this.player = null;
    this._onKeyJ = null;
    this._onKeyK = null;
    this._onKeyLDown = null;
    this._onKeyLUp = null;
    this._onPointerDown = null;
    this._onPointerUp = null;
    this._onFocusCanvas = null;
    this._onKeyE = null;
    this.crystalPickupHint = null;
    this.crystalX = 0;
    this.crystalGroundY = 0;
    this.portalEnterHint = null;
    CampaignHorde.init(this);
  }

  /** Punto en el suelo del camino, antes del portal (no encima de él). */
  getCrystalDropPoint() {
    const seg = this.bgSegmentW ?? 1200;
    const x = this.hordePortalX - Math.round(seg * 0.38);
    const nudge = this.campaignCfg?.crystalFeetNudge ?? -110;
    const baseY = this.feetLineY ?? this.getGroundFeetY();
    return { x, y: baseY + nudge };
  }

  getGroundFeetY() {
    if (this.player?.sprite?.active) return this.player.sprite.y;
    return KaelVisuals.getStandY(this.player.sprite, KaelVisuals.getGroundSurfaceY(this));
  }

  /** Partículas de suelo alineadas con los pies de Kael. */
  syncFootAlignedEffects() {
    const y = this.getGroundFeetY();
    if (this.ambientDust?.setPosition) this.ambientDust.setPosition(0, y);
    if (this.hordePortalParticles?.setPosition && this.hordePortalX != null) {
      this.hordePortalParticles.setPosition(this.hordePortalX, y - 28);
    }
  }

  isPlayerNearPoint(wx, wy, radiusX = 140, radiusY = 110) {
    const px = this.player.sprite.x;
    const py = this.player.sprite.y;
    return Math.abs(px - wx) <= radiusX && Math.abs(py - wy) <= radiusY;
  }

  isInteractPressed() {
    if (Phaser.Input.Keyboard.JustDown(this.interactKey)) return true;
    if (this.player?.keys?.interact && Phaser.Input.Keyboard.JustDown(this.player.keys.interact)) {
      return true;
    }
    return false;
  }

  preload() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xffd87a, 1);
    g.fillCircle(4, 4, 4);
    g.generateTexture("particle_gold", 8, 8);
    g.clear();
    g.fillStyle(0xaa66ff, 1);
    g.fillCircle(5, 5, 5);
    g.generateTexture("particle_magic", 10, 10);
    g.clear();
    g.fillStyle(0xffffff, 1);
    g.fillCircle(8, 8, 8);
    g.generateTexture("kael_bolt", 16, 16);
    g.clear();
    g.fillStyle(0xffffff, 1);
    g.fillCircle(6, 6, 6);
    g.generateTexture("fairy_bolt", 12, 12);
    LevelAssets.preload(this, this.levelId ?? 1);
  }

  create() {
    const { width, height } = this.scale;

    this.prepareSceneExit();
    MenuUI.hide();
    GameHubUI.hide();
    CampaignHud.init();
    CampaignHud.hide();
    CampaignHud.setHp(this.playerHp, this.playerMaxHp);
    this.focusGameCanvas();

    this.cameras.main.setBackgroundColor("#0d0a12");
    this.cameras.main.setAlpha(1);
    this.cameras.main.resetFX();
    this.cameras.main.fadeIn(500, 0, 0, 0);
    LevelAssets.register(this);

    this.setupWorldMetrics();

    Level1WorldBuilder.build(this);
    this.physics.world.setBounds(0, 0, this.WORLD_WIDTH, height);

    Level1WorldBuilder.buildHordePortal(this);

    this.player = new TutorialPlayer(this, this.spawnX);
    this.player.alignFeet();
    this.sharedGroundFeetY = this.player.sprite.y;
    this.syncFootAlignedEffects();

    const route = this.campaignRoute ?? Level1Route;
    if (route.buildPlatforms) route.buildPlatforms(this);

    this.cameras.main.setBounds(0, 0, this.WORLD_WIDTH, height);
    this.cameras.main.startFollow(this.player.sprite, true, 0.08, 0);
    this.cameras.main.setFollowOffset(-width * 0.12, -60);

    this.buildExitPortal();
    PlayerRanged.init(this);
    EnemyProjectiles.init(this);
    AimCrosshair.init(this);
    this.bindCombatKeys();
    this.bindMouseCombat();
    this._onFocusCanvas = () => this.focusGameCanvas();
    this.input.on("pointerdown", this._onFocusCanvas);
    this.input.keyboard.on("keydown-ESC", this.onPause, this);

    // Música: solo nivel 1 y 2 (según tus WAV).
    GameAudio.unlock().then(() => GameAudio.startLevelMusic(this.levelId));
    this.playLevelIntro();
  }

  buildExitPortal() {
    const ex = this.spawnX + 180;
    const footY = this.feetLineY;
    const portalScale = 5.2;

    this.exitPortalSprite = this.add
      .sprite(ex, footY - 8, this.textures.exists("portal_f1") ? "portal_f1" : "particle_gold")
      .setOrigin(0.5, 1)
      .setDepth(24)
      .setScale(portalScale)
      .setAlpha(0.2)
      .setBlendMode(Phaser.BlendModes.ADD);

    if (this.anims.exists("portal_loop")) this.exitPortalSprite.play("portal_loop");

    this.exitPortalLabel = this.add
      .text(ex, footY - 400, "PORTAL DE VALDRIS", {
        fontFamily: '"Cinzel Decorative", serif',
        fontSize: "22px",
        color: "#ffd87a",
        stroke: "#1a0a20",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(25)
      .setAlpha(0.2);

    this.exitRect = new Phaser.Geom.Rectangle(ex - 220, footY - 420, 440, 450);
  }

  setupWorldMetrics() {
    const { height } = this.scale;
    const bgKey = CampaignWorldBuilder.resolveBgKey(this);
    const tex = this.textures.exists(bgKey) ? this.textures.get(bgKey).getSourceImage() : null;
    this.bgSegmentW = tex?.height ? (tex.width * height) / tex.height : 1200;
    this.campaignRoute.applyWorldSize(this);
    this.lastSafeX = this.spawnX;
  }

  playLevelIntro() {
    const cfg = this.campaignCfg ?? CampaignLevels.get(1);
    StoryOverlay.showPage(
      {
        chapter: cfg.intro.chapter,
        title: cfg.intro.title,
        body: `${cfg.intro.body} Clic corto — espada · Mantén clic + mira — bastón.`,
      },
      () => {
        this.introPlaying = false;
        GameAudio?.introSting?.();
        CampaignHud.show();
        CampaignHorde.start(this);
      }
    );
  }

  playSpecialVfx(x, y, facing) {
    CombatVfx.specialBurst(this, x, y, facing);
  }

  isZoneActive() {
    return true;
  }

  showBanner(text, color = "#ffd87a") {
    const { width } = this.scale;
    const t = this.add
      .text(width / 2, 90, text, {
        fontFamily: '"Cinzel Decorative", serif',
        fontSize: "22px",
        color,
        stroke: "#000",
        strokeThickness: 5,
        align: "center",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(250)
      .setAlpha(0);

    this.tweens.add({
      targets: t,
      alpha: 1,
      y: 100,
      duration: 350,
      ease: "Back.easeOut",
      onComplete: () => {
        this.tweens.add({
          targets: t,
          alpha: 0,
          y: 70,
          delay: 1600,
          duration: 500,
          onComplete: () => t.destroy(),
        });
      },
    });
  }

  playSpawnPortal(x, y, scale = 1.2) {
    const ring = this.add.circle(x, y, 8, 0x8844ff, 0).setDepth(40).setStrokeStyle(4, 0xcc88ff, 0.9);
    this.tweens.add({
      targets: ring,
      scale: 3.5 * scale,
      alpha: { from: 1, to: 0 },
      duration: 500,
      onComplete: () => ring.destroy(),
    });
    this.playVfxAt(x, y, "priest_burst", 0.9 * scale);
    this.playVfxAt(x, y - 20, "lightning_hit", 0.75 * scale);
    if (this.textures.exists("particle_magic")) {
      const burst = this.add.particles(x, y, "particle_magic", {
        speed: { min: 40, max: 120 },
        scale: { start: 0.8, end: 0 },
        lifespan: 600,
        quantity: 16,
        blendMode: "ADD",
      });
      burst.setDepth(41);
      this.time.delayedCall(600, () => burst.destroy());
    }
  }

  playDeathBurst(x, y) {
    this.playVfxAt(x, y, "explosion_big", 0.65);
    if (this.textures.exists("particle_gold")) {
      const p = this.add.particles(x, y, "particle_gold", {
        speed: { min: 30, max: 100 },
        scale: { start: 0.6, end: 0 },
        lifespan: 500,
        quantity: 10,
        blendMode: "ADD",
      });
      p.setDepth(50);
      this.time.delayedCall(500, () => p.destroy());
    }
  }

  getFoeSprites() {
    return this.enemies.filter((e) => !e.defeated).map((e) => e.sprite);
  }

  onEnemyDefeated(enemy) {
    const gruntWave = CampaignHorde.gruntWave(this);
    if (enemy.wave === gruntWave || enemy.wave === "wizard") {
      CampaignHorde.onGruntKilled(this);
    }
    this.updateStatsHud();
  }

  updateStatsHud() {
    if (!this.fairyPhaseStarted) {
      CampaignHorde.updateHud(this);
    } else if (!this.crystalCollected) {
      const b = this.trioBoss ?? this.fairyBoss;
      if (b?.hp > 0) return;
      CampaignHud.setStats("Recupera el fragmento del cristal");
    } else {
      CampaignHud.setStats("Camina al portal y pulsa E para continuar");
    }
  }

  spawnCrystalBeacon() {
    const drop = this.getCrystalDropPoint();
    this.crystalX = drop.x;
    this.crystalGroundY = drop.y;
    const x = this.crystalX;
    const y = this.crystalGroundY;

    this.crystalBeaconLight?.destroy();
    this.crystalBeaconLabel?.destroy();

    this.crystalBeaconLight = this.add
      .rectangle(x, y - 280, 70, 360, 0xa8f0ff, 0.12)
      .setDepth(42)
      .setBlendMode(Phaser.BlendModes.ADD);

    this.crystalBeaconCore = this.add
      .circle(x, y - 140, 28, 0xffffff, 0.35)
      .setDepth(43)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setStrokeStyle(3, 0xffd87a, 0.9);

    this.tweens.add({
      targets: [this.crystalBeaconLight, this.crystalBeaconCore],
      alpha: { from: 0.15, to: 0.45 },
      duration: 900,
      yoyo: true,
      repeat: -1,
    });

    this.crystalBeaconLabel = this.add
      .text(x, y - 300, "◆ FRAGMENTO DEL CRISTAL ◆\n(en el suelo, antes del portal)", {
        fontFamily: '"Cinzel Decorative", serif',
        fontSize: "18px",
        color: "#ffd87a",
        stroke: "#000",
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(44);

    if (this.textures.exists("particle_gold")) {
      this.crystalBeaconParticles = this.add.particles(x, y, "particle_gold", {
        speed: { min: 20, max: 55 },
        angle: { min: 240, max: 300 },
        scale: { start: 0.6, end: 0 },
        lifespan: 1400,
        frequency: 80,
        blendMode: "ADD",
        tint: [0xa8f0ff, 0xffd87a, 0xffffff],
      });
      this.crystalBeaconParticles.setDepth(41);
    }
  }

  dropCrystalFragment() {
    const drop = this.getCrystalDropPoint();
    this.crystalX = drop.x;
    this.crystalGroundY = drop.y;
    const x = this.crystalX;
    const groundY = this.crystalGroundY;

    this.cameras.main.flash(400, 180, 220, 255);
    this.cameras.main.shake(400, 0.02);
    this.showBanner("¡RECOGE EL FRAGMENTO DE LUZ!", 0xa8f0ff);

    this.crystalGroundMarker?.destroy();
    const floorY = groundY;
    this.crystalGroundMarker = this.add
      .ellipse(x, floorY, 120, 28, 0xffd87a, 0.28)
      .setDepth(44)
      .setStrokeStyle(2, 0xffffff, 0.7);

    const key = this.textures.exists("plat_shinies") ? "plat_shinies" : "particle_gold";
    this.crystalSprite = this.add
      .sprite(x, floorY - 300, key)
      .setOrigin(0.5, 1)
      .setDepth(46)
      .setScale(2.2);
    this.crystalSprite.setBlendMode(Phaser.BlendModes.ADD);

    this.tweens.add({
      targets: this.crystalSprite,
      y: floorY,
      duration: 900,
      ease: "Bounce.easeOut",
    });

    this.tweens.add({
      targets: this.crystalSprite,
      scale: { from: 2.2, to: 2.5 },
      duration: 700,
      yoyo: true,
      repeat: -1,
    });

    if (this.textures.exists("particle_gold")) {
      this.crystalAura = this.add.particles(x, groundY, "particle_gold", {
        speed: { min: 15, max: 50 },
        scale: { start: 0.65, end: 0 },
        lifespan: 1100,
        frequency: 45,
        blendMode: "ADD",
        tint: [0xa8f0ff, 0xffd87a],
      });
      this.crystalAura.setDepth(45);
    }

    this.showCrystalPickupHint();
  }

  showCrystalPickupHint() {
    this.crystalPickupHint?.destroy();
    const { width } = this.scale;
    this.crystalPickupHint = this.add
      .text(width / 2, 118, "Acércate al fragmento y pulsa  E  para recogerlo", {
        fontFamily: '"Cinzel", serif',
        fontSize: "15px",
        color: "#ffd87a",
        stroke: "#000",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(248);
  }

  collectCrystal() {
    if (this.crystalCollected || !this.crystalSprite?.active) return;

    const px = this.player.sprite.x;
    const py = this.player.sprite.y;

    this.crystalCollected = true;
    GameAudio?.crystalPickup?.();
    this.crystalPickupHint?.destroy();
    this.crystalPickupHint = null;

    this.playVfxAt(px, py - 50, "explosion_big", 1.2);
    this.playVfxAt(px, py - 50, "priest_burst", 1.3);
    this.cameras.main.flash(300, 255, 255, 200);

    this.crystalSprite.destroy();
    this.crystalGroundMarker?.destroy();
    this.crystalAura?.destroy();
    this.crystalBeaconLight?.destroy();
    this.crystalBeaconCore?.destroy();
    this.crystalBeaconLabel?.destroy();
    this.crystalBeaconParticles?.destroy();

    this.showBanner("¡CRISTAL DE VALDRIS EN TU PODER!", 0xffffff);
    this.activateHordePortalForNextLevel();
    this.updateStatsHud();
  }

  activateHordePortalForNextLevel() {
    const x = this.hordePortalX;
    const footY = this.feetLineY;
    const nextLevel = this.levelId === 1 ? 2 : this.levelId === 2 ? 3 : this.levelId === 3 ? 4 : null;

    this.hordePortalSprite?.setAlpha(1).clearTint();
    this.hordePortalRing?.setAlpha(1);
    let portalEnter = "SALIR AL CAMPAMENTO";
    if (this.levelId === 1) portalEnter = "ENTRAR — CATACUMBAS";
    else if (this.levelId === 2) portalEnter = "ENTRAR — CRIPTA";
    else if (this.levelId === 3) portalEnter = "ENTRAR — TRONO DE UMBRA";
    else if (this.levelId === 4) portalEnter = "FINALIZAR — VICTORIA";
    this.hordePortalLabel?.setText(portalEnter);
    this.hordePortalLabel?.setAlpha(1);

    this.tweens.add({
      targets: this.hordePortalSprite,
      scale: { from: this.hordePortalSprite.scaleX, to: this.hordePortalSprite.scaleX * 1.08 },
      duration: 700,
      yoyo: true,
      repeat: -1,
    });

    if (this.levelId >= 4) {
      CampaignHud.setStats("Recoge el fragmento y pulsa E en el portal para la victoria");
      this.showBanner("¡ÚLTIMO FRAGMENTO! Ve al portal del trono", 0xcc88ff);
      return;
    }

    CampaignHud.setStats("Ve al portal de Umbra y pulsa E para entrar");
    const portalMsg =
      this.levelId === 3
        ? "¡CRISTAL LISTO! Ve al portal — TRONO DE UMBRA"
        : "¡PORTAL ABIERTO! Ve al portal y pulsa E";
    this.showBanner(portalMsg, 0x88ffcc);
  }

  checkCrystalPickup() {
    if (this.crystalCollected || !this.crystalSprite?.active) return;

    const cx = this.crystalX;
    const cy = this.crystalGroundY;
    const near = this.isPlayerNearPoint(cx, cy, 170, 130);
    const veryClose = this.isPlayerNearPoint(cx, cy, 95, 90);

    if (near && this.crystalPickupHint) {
      this.crystalPickupHint.setText("Pulsa  E  para recoger el fragmento");
    } else if (this.crystalPickupHint) {
      this.crystalPickupHint.setText("Ve al fragmento en el suelo (antes del portal) · pulsa E");
    }

    if (near && (this.isInteractPressed() || veryClose)) {
      this.collectCrystal();
    }
  }

  isNearHordePortal() {
    const portalX = this.hordePortalX;
    const portalY = KaelVisuals.getStandY(this.player.sprite, KaelVisuals.getGroundSurfaceY(this));
    return this.isPlayerNearPoint(portalX, portalY, 200, 130);
  }

  updatePortalEnterHint() {
    if (!this.crystalCollected || this.completed) {
      this.portalEnterHint?.destroy();
      this.portalEnterHint = null;
      return;
    }
    if (!this.isNearHordePortal()) {
      this.portalEnterHint?.destroy();
      this.portalEnterHint = null;
      return;
    }
    // Sonido de portal solo cuando estás cerca (con cooldown interno).
    GameAudio?.portalNear?.();
    if (!this.portalEnterHint) {
      const { width } = this.scale;
      this.portalEnterHint = this.add
        .text(width / 2, 148, "Pulsa  E  para entrar al portal", {
          fontFamily: '"Cinzel", serif',
          fontSize: "16px",
          color: "#88ffcc",
          stroke: "#000",
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(248);
    }
  }

  takePlayerDamage(amount) {
    if (this.playerInvuln > 0 || this.gameOver || this.completed) return;
    GameAudio?.playerHit?.();
    this.playerHp = Math.max(0, this.playerHp - amount);
    this.playerInvuln = 700;
    CampaignHud.setHp(this.playerHp, this.playerMaxHp);
    this.cameras.main.shake(160, 0.018);
    this.cameras.main.flash(100, 200, 50, 50);
    this.player.sprite.setTint(0xff6666);
    this.time.delayedCall(160, () => this.player?.sprite?.clearTint?.());
    if (this.playerHp <= 0) this.triggerGameOver();
  }

  triggerGameOver() {
    if (this.gameOver) return;
    this.gameOver = true;
    const { width, height } = this.scale;
    this.add
      .text(width / 2, height / 2, "KAEL HA CAÍDO\n\nR — Reintentar\nESC — Campamento", {
        fontFamily: '"Cinzel Decorative", serif',
        fontSize: "24px",
        color: "#ff6666",
        align: "center",
        lineSpacing: 14,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(400);
    this.input.keyboard.once("keydown-R", () => this.scene.restart());
    this.input.keyboard.once("keydown-ESC", () => this.exitToHub());
  }

  isInMeleeArc(target) {
    return KaelCombat.isInMeleeArc(this.player, target);
  }

  onPlayerAttackStart() {
    this.enemies.forEach((e) => {
      e.hitThisSwing = false;
      e.meleeHitCooldownUntil = 0;
    });
  }

  onPlayerAttackEnd() {
    this.enemies.forEach((e) => (e.hitThisSwing = false));
  }

  checkCombatHits() {
    if (!this.player.isAttacking && !this.player.isUsingSpecial) return;
      const dmg = this.player.isUsingSpecial ? 2 : 1;
    const now = this.time.now;

    this.enemies.forEach((enemy) => {
      if (enemy.defeated) return;
      if (now < (enemy.meleeHitCooldownUntil ?? 0)) return;
      if (!KaelCombat.isInMeleeArc(this.player, enemy.sprite)) return;

      enemy.meleeHitCooldownUntil = now + 140;
      const killed = enemy.takeHit(dmg);
      const c = KaelCombat.getEnemyCenter(enemy);
      this.showHitText(c.x, c.y - 40, killed ? "¡CRÍTICO!" : "-" + dmg);
    });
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
    this.tweens.add({ targets: t, y: y - 50, alpha: 0, duration: 600, onComplete: () => t.destroy() });
  }

  playAttackSlash(x, y, facing = 1) {
    GameAudio?.swordSlashLight?.();
    CombatVfx.meleeSlash(this, x, y, facing);
  }

  playVfxAt(x, y, animKey, scale = 1) {
    const anim = this.anims.get(animKey);
    if (!anim?.frames?.length) return null;
    const frameKey = anim.frames[0].textureKey || anim.frames[0].key;
    if (!this.textures.exists(frameKey)) return null;
    const fx = this.add.sprite(x, y, frameKey).setDepth(55).setScale(scale);
    fx.setBlendMode(Phaser.BlendModes.ADD);
    fx.play(animKey);
    fx.once("animationcomplete", () => fx.destroy());
    return fx;
  }

  checkExitPortal() {
    if (!this.crystalCollected || this.completed) return;

    this.updatePortalEnterHint();

    if (this.isNearHordePortal() && this.isInteractPressed()) {
      this.goToNextLevel();
      return;
    }

    const px = this.player.sprite.x;
    const py = this.player.sprite.y;
    if (Phaser.Geom.Rectangle.Contains(this.exitRect, px, py)) {
      this.completeLevelToHub();
    }
  }

  goToNextLevel() {
    if (this.completed) return;
    this.completed = true;

    try {
      localStorage.setItem(this.campaignCfg?.doneKey ?? "umbra_level1_done", "1");
    } catch (e) {
      /* ignore */
    }

    CampaignHud.hide();

    if (this.levelId < 4) {
      const fromId = this.levelId;
      const nextId = fromId + 1;
      const nextCfg = CampaignLevels.get(nextId);
      this.showBanner(`¡Rumbo a ${nextCfg.intro.title}!`, 0x88ffcc);
      this.prepareSceneExit();
      LevelAssets.purgeRoster(this, fromId);
      this.cameras.main.fadeOut(900, 0, 0, 0);
      this.time.delayedCall(900, () => {
        CampaignHud.hide();
        StoryOverlay.hide();
        EnemyProjectiles.clear(this);
        if (fromId >= 2) {
          try {
            sessionStorage.setItem("umbra_boot_level", String(nextId));
          } catch (e) {
            /* ignore */
          }
          window.location.assign(`index.html?boot=${nextId}&v=51`);
          return;
        }
        this.scene.start("Level1Scene", { levelId: nextId });
      });
      return;
    }

    this.completed = false;
    this.showCampaignVictory();
  }

  showCampaignVictory() {
    if (this.completed) return;
    this.completed = true;
    const cfg = this.campaignCfg ?? CampaignLevels.get(4);
    const { width, height } = this.scale;

    try {
      localStorage.setItem(cfg.doneKey ?? "umbra_level4_done", "1");
      localStorage.setItem(cfg.campaignDoneKey ?? "umbra_campaign_done", "1");
    } catch (e) {
      /* ignore */
    }

    CampaignHud.hide();
    GameAudio?.stopMusic?.();

    CampaignVictoryFinale.play(this, () => {
      this.prepareSceneExit();
      this.cameras.main.fadeOut(700, 0, 0, 0);
      this.time.delayedCall(700, () => this.scene.start("GameHubScene"));
    });
  }

  /** Libera VFX/partículas antes de cambiar de escena (evita WebGL en blanco). */
  prepareSceneExit() {
    GameAudio?.stopMusic?.();
    this.tweens.killAll();
    this.cameras.main.resetFX();
    this.cameras.main.stopFollow();
    EnemyProjectiles.clear(this);
    TrioBossController.clearHazardGfx(this);
    TrioBossIntro.closeDialogue?.(this);
    TrioBossIntro.destroyPreviews?.(this);
    this.crystalAura?.destroy();
    this.crystalAura = null;
    this.crystalBeaconParticles?.destroy();
    this.crystalBeaconParticles = null;
    this.crystalBeaconLight?.destroy();
    this.crystalBeaconCore?.destroy();
    this.crystalBeaconLabel?.destroy();
    this.ambientDust?.destroy();
    this.ambientDust = null;
    this.hordePortalParticles?.destroy();
    this.hordePortalParticles = null;
    this.hordePortalSprite?.destroy();
    this.hordePortalRing?.destroy();
    this.hordePortalLabel?.destroy();
  }

  completeLevelToHub() {
    if (this.completed) return;
    this.completed = true;
    const { width, height } = this.scale;
    try {
      localStorage.setItem(this.campaignCfg?.doneKey ?? "umbra_level1_done", "1");
    } catch (e) {
      /* ignore */
    }
    CampaignHud.hide();
    this.playVfxAt(this.player.sprite.x, this.player.sprite.y - 60, "explosion_big", 1.4);
    this.cameras.main.flash(500, 255, 220, 150);

    const overlay = this.add
      .rectangle(width / 2, height / 2, width, height, 0x000000, 0.85)
      .setScrollFactor(0)
      .setDepth(300);
    this.add
      .text(
        width / 2,
        height / 2,
        `${this.campaignCfg?.completeTitle ?? "¡NIVEL COMPLETADO!"}\n\n${this.campaignCfg?.completeBody ?? "Fragmento asegurado."}`,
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

    this.time.delayedCall(4500, () => {
      overlay.destroy();
      this.prepareSceneExit();
      this.cameras.main.fadeOut(700, 0, 0, 0);
      this.time.delayedCall(700, () => this.scene.start("GameHubScene"));
    });
  }

  bindMouseCombat() {
    this._onPointerDown = (pointer) => {
      if (this.paused || this.completed || this.introPlaying || this.fairyCinematic || this.gameOver) return;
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
      if (ev.repeat || this.paused || this.completed || this.introPlaying || this.gameOver) return;
      this.player?.tryAttack();
    };
    this._onKeyK = (ev) => {
      if (ev.repeat || this.paused || this.completed || this.introPlaying || this.gameOver) return;
      this.player?.trySpecial();
    };
    this._onKeyLDown = () => {
      if (this.paused || this.completed || this.introPlaying || this.gameOver) return;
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
    this.interactKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this._onKeyE = (ev) => {
      if (ev.repeat || this.paused || this.completed || this.introPlaying || this.gameOver) return;
      this.focusGameCanvas();
      if (!this.crystalCollected && this.crystalSprite?.active) {
        if (this.isPlayerNearPoint(this.crystalX, this.crystalGroundY, 180, 140)) {
          this.collectCrystal();
        }
      } else if (this.crystalCollected && this.isNearHordePortal()) {
        this.goToNextLevel();
      }
    };
    kb.on("keydown-J", this._onKeyJ);
    kb.on("keydown-K", this._onKeyK);
    kb.on("keydown-E", this._onKeyE);
    kb.on("keydown-L", this._onKeyLDown);
    kb.on("keyup-L", this._onKeyLUp);
  }

  focusGameCanvas() {
    document.activeElement?.blur?.();
    this.game.canvas?.setAttribute("tabindex", "1");
    this.game.canvas?.focus();
    if (this.input?.keyboard) this.input.keyboard.enabled = true;
  }

  onPause() {
    if (this.gameOver) return;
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
        "PAUSA\n\nESC — Continuar\nO — Opciones de audio\nR — Reintentar\nM — Campamento",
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
    this._onPauseKeyO = () => {
      if (!this.paused) return;
      GameAudio.showSettingsPanel("Opciones de audio (pausa)");
    };
    this.input.keyboard.on("keydown-O", this._onPauseKeyO);
    this.input.keyboard.once("keydown-R", () => {
      this.closePauseMenu();
      this.scene.restart();
    });
    this.input.keyboard.once("keydown-M", this.exitToHub, this);
  }

  closePauseMenu() {
    this.paused = false;
    GameAudio.hideSettingsPanel();
    this.pauseOverlay?.destroy();
    this.pauseText?.destroy();
    if (this._onPauseKeyO) this.input.keyboard.off("keydown-O", this._onPauseKeyO);
    this.input.keyboard.off("keydown-M", this.exitToHub, this);
    this.focusGameCanvas();
  }

  exitToHub() {
    CampaignHud.hide();
    StoryOverlay.hide();
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.time.delayedCall(400, () => {
      this.prepareSceneExit();
      this.scene.start("GameHubScene");
    });
  }

  update(time, delta) {
    if (this.paused || this.completed || this.introPlaying) return;
    if (this.gameOver) return;

    AimCrosshair.update(this);

    if (this.fairyCinematic) return;

    if (this.playerInvuln > 0) this.playerInvuln -= delta;

    this.player.update(time, delta);

    if (this.player.onGround && !this.player.onPlatform) {
      this.sharedGroundFeetY = this.player.sprite.y;
    }

    PlayerRanged.update(this, time);
    EnemyProjectiles.update(this, delta);

    if (this.player.isAttacking || this.player.isUsingSpecial) this.checkCombatHits();

    this.enemies.forEach((e) => {
      if (e?.sprite?.active && !e.defeated) e.update(time, delta);
    });
    CampaignHorde.update(this, time);
    if (this.fairyTrioActive) TrioBossController.update(this, time, delta);

    Level1Pickups.tryCollect(this, this.player);

    if (this.crystalSprite?.active) this.checkCrystalPickup();
    if (this.crystalCollected) this.checkExitPortal();

    const floorY = this.player.floorAnchorY;
    if (this.player.sprite.y > floorY + 220) {
      this.takePlayerDamage(15);
      this.player.respawn(this.lastSafeX ?? this.spawnX);
    }
  }

  shutdown() {
    GameAudio?.stopMusic?.();
    this.time.removeAllEvents();
    this.time.timeScale = 1;
    StoryOverlay.hide();
    CampaignHud.hide();
    AimCrosshair.destroy(this);
    TrioBossIntro.closeDialogue(this);
    this.ambientDust?.destroy();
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
    if (this._onKeyE) kb.off("keydown-E", this._onKeyE);
    if (this._onKeyK) kb.off("keydown-K", this._onKeyK);
    if (this._onKeyLDown) kb.off("keydown-L", this._onKeyLDown);
    if (this._onKeyLUp) kb.off("keyup-L", this._onKeyLUp);
    PlayerRanged.setHeld(this, false);
    EnemyProjectiles.clear(this);
    TrioBossController.clearHazardGfx(this);
    TrioBossController.destroy(this);
    Level1Pickups.clear(this);
    this.crystalPickupHint?.destroy();
    this.portalEnterHint?.destroy();
    this.crystalGroundMarker?.destroy();
    this.crystalAura?.destroy();
    this.crystalBeaconParticles?.destroy();
    if (this._onPointerDown) this.input.off("pointerdown", this._onPointerDown);
    if (this._onPointerUp) {
      this.input.off("pointerup", this._onPointerUp);
      this.input.off("pointerupoutside", this._onPointerUp);
    }
    if (this._onFocusCanvas) this.input.off("pointerdown", this._onFocusCanvas);
    this.enemies.forEach((e) => e.destroy());
    LevelAssets.purgeRoster(this, this.levelId);
  }
}
