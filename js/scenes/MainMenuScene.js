class MainMenuScene extends Phaser.Scene {
  constructor() {
    super({ key: "MainMenuScene" });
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
    ParallaxBackground.install(this);
    ParallaxBackground.setAlpha(this, 0);
    ParallaxBackground.reveal(this, 2400);

    this.add
      .rectangle(width / 2, height / 2, width, height, 0x000000, 0.52)
      .setDepth(10);

    this.add
      .rectangle(width / 2, height / 2, width, height, 0x1a0808, 0.12)
      .setDepth(11)
      .setBlendMode(Phaser.BlendModes.MULTIPLY);

    this.startMenuParticles();
    this.setupMenuInput();

    GameHubUI.hide();

    let bootLevel = null;
    try {
      const urlBoot = new URLSearchParams(window.location.search).get("boot");
      bootLevel = urlBoot || sessionStorage.getItem("umbra_boot_level");
      if (bootLevel) sessionStorage.removeItem("umbra_boot_level");
    } catch (e) {
      /* ignore */
    }

    if (bootLevel) {
      const lid = parseInt(bootLevel, 10) || 1;
      MenuUI.hide();
      try {
        window.history.replaceState({}, "", window.location.pathname || "index.html");
      } catch (e) {
        /* ignore */
      }
      SceneNav.go(this.game, "Level1Scene", { levelId: lid });
      return;
    }

    MenuUI.init(this.game);
    MenuUI.show();

    document.getElementById("title-screen")?.classList.remove("is-visible");
  }

  startMenuParticles() {
    const { width, height } = this.scale;
    this.particleTimer = this.time.addEvent({
      delay: 85,
      loop: true,
      callback: () => {
        const px = width / 2 + Phaser.Math.Between(-width * 0.4, width * 0.4);
        const py = height * 0.38 + Phaser.Math.Between(-100, 100);
        const p = this.add
          .image(px, py, "particle_gold")
          .setDepth(12)
          .setScale(Phaser.Math.FloatBetween(0.1, 0.28))
          .setAlpha(Phaser.Math.FloatBetween(0.4, 0.9))
          .setBlendMode(Phaser.BlendModes.ADD);

        this.tweens.add({
          targets: p,
          y: py - Phaser.Math.Between(40, 110),
          alpha: 0,
          scale: 0,
          duration: Phaser.Math.Between(1600, 3400),
          ease: "Sine.easeOut",
          onComplete: () => {
            if (p.active) p.destroy();
          },
        });
      },
    });
  }

  setupMenuInput() {
    this._onMenuEnter = () => {
      if (!MenuUI.menu?.classList.contains("is-visible")) return;
      if (MenuUI.panel?.classList.contains("is-open")) return;
      MenuUI.startIntro();
    };
    this._onMenuSpace = () => {
      if (!MenuUI.menu?.classList.contains("is-visible")) return;
      if (MenuUI.panel?.classList.contains("is-open")) return;
      MenuUI.startIntro();
    };
    this.input.keyboard.on("keydown-ENTER", this._onMenuEnter);
    this.input.keyboard.on("keydown-SPACE", this._onMenuSpace);
  }

  shutdown() {
    this.time?.removeAllEvents();
    if (this.particleTimer) {
      this.particleTimer.remove();
      this.particleTimer = null;
    }
    ParallaxBackground.stop(this);
    if (this._onMenuEnter) this.input.keyboard.off("keydown-ENTER", this._onMenuEnter);
    if (this._onMenuSpace) this.input.keyboard.off("keydown-SPACE", this._onMenuSpace);
    MenuUI.hide();
  }
}
