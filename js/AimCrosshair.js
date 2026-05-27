/**
 * Mira / retícula de puntería para el bastón (sigue el cursor).
 */
const AimCrosshair = {
  init(scene) {
    scene.aimReticle = scene.add.graphics().setScrollFactor(0).setDepth(320);
    scene.aimDot = scene.add
      .circle(0, 0, 3, 0xff5533, 1)
      .setScrollFactor(0)
      .setDepth(321)
      .setStrokeStyle(1, 0xffdd88, 1);
  },

  update(scene) {
    if (!scene.aimReticle?.active) return;
    if (scene.introPlaying || scene.fairyCinematic || scene.paused || scene.gameOver) {
      scene.aimReticle.setVisible(false);
      scene.aimDot?.setVisible(false);
      return;
    }

    const p = scene.input.activePointer;
    const x = p.x;
    const y = p.y;
    const g = scene.aimReticle;
    const charging = scene.pointerDownAt > 0 && scene.time.now - scene.pointerDownAt > 120;

    g.clear();
    g.setVisible(true);
    scene.aimDot.setVisible(true);
    scene.aimDot.setPosition(x, y);

    const col = charging ? 0xff4422 : 0xffaa66;
    const alpha = charging ? 1 : 0.75;
    g.lineStyle(2, col, alpha);
    g.strokeCircle(x, y, charging ? 18 : 14);
    g.lineStyle(2, col, alpha * 0.9);
    g.lineBetween(x - 22, y, x - 8, y);
    g.lineBetween(x + 8, y, x + 22, y);
    g.lineBetween(x, y - 22, x, y - 8);
    g.lineBetween(x, y + 8, x, y + 22);

    if (charging) {
      g.lineStyle(1, 0xffdd88, 0.5);
      g.strokeCircle(x, y, 26);
    }
  },

  destroy(scene) {
    scene.aimReticle?.destroy();
    scene.aimDot?.destroy();
  },
};
