/**
 * Puente narrativo: tutorial → castillo.
 */
class LevelBridgeScene extends Phaser.Scene {
  constructor() {
    super({ key: "LevelBridgeScene" });
  }

  init() {
    this.finished = false;
  }

  preload() {
    LevelAssets.preload(this, 1);
  }

  create() {
    const { width, height } = this.scale;
    this.levelId = 1;

    MenuUI.hide();
    GameHubUI.hide();
    CampaignHud.hide();

    this.cameras.main.setBackgroundColor("#0d0a12");
    LevelAssets.register(this);

    if (this.textures.exists("forest_bg")) {
      const tex = this.textures.get("forest_bg").getSourceImage();
      const scale = height / tex.height;
      const bg = this.add.image(width / 2, height / 2, "forest_bg").setOrigin(0.5, 0.5);
      bg.setScale(scale);
      bg.setDepth(0);
    }

    StoryOverlay.showSequence(
      [
        {
          chapter: "Crónicas de Valdris",
          title: "Solo queda Kael",
          body:
            "Los guardianes cayeron bajo Umbra. La iniciación terminó: el bosque encantado te espera, y en su corazón un portal que no deja de escupir magos.",
        },
        {
          chapter: "Misión",
          title: "El portal del bosque",
          body:
            "Destruye la oleada desde el portal gigante. Cuando caigan, las Hadas surgirán. Recupera el fragmento de cristal y abre tu camino.",
        },
      ],
      () => this.enterCastle()
    );
  }

  enterCastle() {
    if (this.finished) return;
    this.finished = true;
    try {
      localStorage.setItem("umbra_bridge_seen", "1");
    } catch (e) {
      /* ignore */
    }
    this.cameras.main.fadeOut(600, 0, 0, 0);
    this.time.delayedCall(600, () => {
      this.scene.start("Level1Scene", { levelId: 1 });
    });
  }

  shutdown() {
    StoryOverlay.hide();
    this.time.removeAllEvents();
  }
}
