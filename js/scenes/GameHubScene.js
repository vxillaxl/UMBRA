class GameHubScene extends Phaser.Scene {
  constructor() {
    super({ key: "GameHubScene" });
    this.particleTimer = null;
  }

  preload() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xffd700, 1);
    g.fillCircle(6, 6, 6);
    g.generateTexture("particle_gold", 12, 12);
    AssetLoader.preloadIntroAssets(this);
  }

  create() {
    const { width, height } = this.scale;

    this.cameras.main.setBackgroundColor("#050408");
    this.cameras.main.fadeIn(500, 0, 0, 0);
    ParallaxBackground.install(this);
    ParallaxBackground.setAlpha(this, 0);
    ParallaxBackground.reveal(this, 1800);

    this.add
      .rectangle(width / 2, height / 2, width, height, 0x000000, 0.48)
      .setDepth(10);

    this.startHubParticles();
    this.setupHubInput();

    document.getElementById("title-screen")?.classList.remove("is-visible");
    GameHubUI.init(this.game);
    GameHubUI.show();
  }

  startHubParticles() {
    const { width, height } = this.scale;
    this.particleTimer = this.time.addEvent({
      delay: 90,
      loop: true,
      callback: () => {
        const px = width / 2 + Phaser.Math.Between(-width * 0.38, width * 0.38);
        const py = height * 0.4 + Phaser.Math.Between(-90, 90);
        const p = this.add
          .image(px, py, "particle_gold")
          .setDepth(12)
          .setScale(Phaser.Math.FloatBetween(0.1, 0.26))
          .setAlpha(Phaser.Math.FloatBetween(0.45, 0.85))
          .setBlendMode(Phaser.BlendModes.ADD);

        this.tweens.add({
          targets: p,
          y: py - Phaser.Math.Between(35, 100),
          alpha: 0,
          scale: 0,
          duration: Phaser.Math.Between(1500, 3200),
          ease: "Sine.easeOut",
          onComplete: () => {
            if (p.active) p.destroy();
          },
        });
      },
    });
  }

  setupHubInput() {
    this._onHubEnter = () => {
      if (!GameHubUI.hub?.classList.contains("is-visible")) return;
      if (GameHubUI.panel?.classList.contains("is-open")) return;
      GameHubUI.startGame(0);
    };
    this._onHubSpace = () => {
      if (!GameHubUI.hub?.classList.contains("is-visible")) return;
      if (GameHubUI.panel?.classList.contains("is-open")) return;
      GameHubUI.startGame(0);
    };
    this.input.keyboard.on("keydown-ENTER", this._onHubEnter);
    this.input.keyboard.on("keydown-SPACE", this._onHubSpace);
  }

  shutdown() {
    this.time?.removeAllEvents();
    if (this.particleTimer) {
      this.particleTimer.remove();
      this.particleTimer = null;
    }
    ParallaxBackground.stop(this);
    GameHubUI.hide();
    if (this._onHubEnter) this.input.keyboard.off("keydown-ENTER", this._onHubEnter);
    if (this._onHubSpace) this.input.keyboard.off("keydown-SPACE", this._onHubSpace);
  }
}
