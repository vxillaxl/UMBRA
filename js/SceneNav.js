/**
 * Cambios de escena desde la UI (game.scene.start no detiene otras escenas).
 */
const SceneNav = {
  ALL: [
    "MainMenuScene",
    "CinematicIntro",
    "GameHubScene",
    "GameScene",
    "TutorialLevelScene",
    "LevelBridgeScene",
    "Level1Scene",
  ],

  stopExcept(game, keepKey) {
    this.ALL.forEach((key) => {
      if (key === keepKey) return;
      if (game.scene.isActive(key)) game.scene.stop(key);
    });
  },

  go(game, sceneKey, data) {
    this.stopExcept(game, sceneKey);
    game.scene.start(sceneKey, data);
  },
};
