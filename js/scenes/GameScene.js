/**
 * Escena de juego (placeholder hasta implementar niveles).
 */
class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: "GameScene" });
  }

  init(data) {
    this.levelId = data?.level ?? 1;
    this._escHandler = null;
  }

  preload() {
    AssetLoader.preloadIntroAssets(this);
  }

  create() {
    const { width, height } = this.scale;

    this.cameras.main.setBackgroundColor("#0a0c14");
    ParallaxBackground.install(this);
    ParallaxBackground.reveal(this, 800);

    this.add
      .rectangle(width / 2, height / 2, width, height, 0x000000, 0.55)
      .setDepth(20);

    const levelNames = {
      1: "El Castillo de Valdris",
      2: "Las Catacumbas",
      3: "Trono de Umbra",
    };

    this.add
      .text(width / 2, height * 0.38, `NIVEL ${this.levelId}`, {
        fontFamily: '"Cinzel Decorative", serif',
        fontSize: "42px",
        color: "#d4af37",
      })
      .setOrigin(0.5)
      .setDepth(30);

    this.add
      .text(width / 2, height * 0.48, levelNames[this.levelId] || "Aventura", {
        fontFamily: '"Cinzel", serif',
        fontSize: "22px",
        color: "#f5e6c8",
      })
      .setOrigin(0.5)
      .setDepth(30);

    this.add
      .text(
        width / 2,
        height * 0.58,
        "Este nivel llegará pronto.\nKael continuará su camino por Valdris.\n\nESC — Volver al campamento",
        {
          fontFamily: '"Cinzel", serif',
          fontSize: "18px",
          color: "#a8a090",
          align: "center",
          lineSpacing: 10,
        }
      )
      .setOrigin(0.5)
      .setDepth(30);

    GameHubUI.hide();
    MenuUI.hide();

    this._escHandler = () => {
      this.cameras.main.fadeOut(400, 0, 0, 0);
      this.time.delayedCall(400, () => this.scene.start("GameHubScene"));
    };
    this.input.keyboard.on("keydown-ESC", this._escHandler);
  }

  shutdown() {
    this.time.removeAllEvents();
    if (this._escHandler) this.input.keyboard.off("keydown-ESC", this._escHandler);
    ParallaxBackground.stop(this);
  }
}
