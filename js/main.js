const INTRO_WIDTH = 1280;
const INTRO_HEIGHT = 720;

const config = {
  type: Phaser.AUTO,
  parent: "game-container",
  width: INTRO_WIDTH,
  height: INTRO_HEIGHT,
  backgroundColor: "#000000",
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  // Desactivamos el audio interno de Phaser; usamos GameAudio propio.
  audio: {
    noAudio: true,
  },
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 1100 },
      debug: false,
    },
  },
  scene: [
    MainMenuScene,
    CinematicIntro,
    GameHubScene,
    GameScene,
    TutorialLevelScene,
    LevelBridgeScene,
    Level1Scene,
  ],
  render: {
    pixelArt: true,
    antialias: false,
  },
};

const game = new Phaser.Game(config);
if (typeof GameAudio !== "undefined") GameAudio.attachGame(game);
try {
  const boot = new URLSearchParams(window.location.search).get("boot");
  if (boot) sessionStorage.setItem("umbra_boot_level", boot);
} catch (e) {
  /* ignore */
}
