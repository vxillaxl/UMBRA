/**
 * Escala y barras de vida — sprites con mucho margen vacío.
 */
const EnemyVisuals = {
  capDisplayHeight(sprite, maxHeight) {
    const h = sprite.displayHeight;
    if (h > maxHeight && h > 0) {
      sprite.setScale(sprite.scaleX * (maxHeight / h));
    }
  },

  ensureMinHeight(sprite, minHeight) {
    const h = sprite.displayHeight;
    if (h > 0 && h < minHeight) {
      sprite.setScale(sprite.scaleX * (minHeight / h));
    }
  },

  getHeadY(sprite, maxAboveFeet = 130) {
    return sprite.y - Math.min(sprite.displayHeight * 0.42, maxAboveFeet);
  },

  /** Barra bajo los pies — siempre visible en pantalla */
  getBarY(sprite, isMainBoss = false) {
    return sprite.y + (isMainBoss ? 20 : 14);
  },

  /** Misma línea de pies que Kael (alineación visual). */
  getStandY(sprite, surfaceY) {
    return KaelVisuals.getStandY(sprite, surfaceY);
  },

  getGroundStandY(sprite, scene) {
    return KaelVisuals.getStandY(sprite, KaelVisuals.getGroundSurfaceY(scene));
  },

  /** `placementY` del mapa → superficie (suelo o cima de plataforma). */
  resolveSurfaceY(scene, placementY) {
    const foot = scene.feetLineY ?? 500;
    if (placementY == null || placementY >= foot - 12) {
      return KaelVisuals.getGroundSurfaceY(scene);
    }
    return placementY;
  },
};
