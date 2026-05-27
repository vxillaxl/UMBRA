/**
 * Escala y pies de Kael (Knight_03) — calibrado al margen del sprite.
 */
const KaelVisuals = {
  BODY_SCALE: 0.58,
  /** Fracción de altura bajo el origen (pies del bbox → suelo visible). */
  FEET_INSET: 0.30,
  /** Ajuste fino en píxeles (positivo = baja, negativo = sube). */
  FOOT_NUDGE_Y: 10,

  getStandY(sprite, surfaceY) {
    return surfaceY + sprite.displayHeight * this.FEET_INSET + this.FOOT_NUDGE_Y;
  },

  getGroundSurfaceY(scene) {
    return (scene.feetLineY ?? 500) - 2;
  },

  /** Línea de suelo visible (franja clara bajo Kael) — marcadores de esquiva y loot. */
  getPlayFloorY(scene) {
    return (scene.feetLineY ?? 500) + 4;
  },

  isGroundSurface(scene, surfaceY) {
    return Math.abs(surfaceY - this.getGroundSurfaceY(scene)) < 8;
  },

  /** Pies alineados con Kael — en suelo copia exacta de player.y. */
  getAlignFeetY(scene, surfaceY) {
    const player = scene.player?.sprite;
    const ground = this.getGroundSurfaceY(scene);

    if (player?.active && this.isGroundSurface(scene, surfaceY)) {
      return player.y;
    }
    if (player?.active) {
      return this.getStandY(player, surfaceY);
    }
    if (scene.sharedGroundFeetY != null && this.isGroundSurface(scene, surfaceY)) {
      return scene.sharedGroundFeetY;
    }
    const h = 200 * (scene.KAEL_BODY_SCALE ?? this.BODY_SCALE);
    return this.getStandY({ displayHeight: h }, surfaceY);
  },
};
