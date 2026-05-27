/**
 * Posiciones de combate — bastón en mano (sprite con mucho margen vacío).
 */
const KaelCombat = {
  STAFF_OFFSET_X: 32,
  /** Mano con bastón — más bajo, cerca del palo visible */
  STAFF_HEIGHT_FROM_FEET: 0.38,
  MELEE_REACH: 220,
  MELEE_DEPTH: 220,

  getFacing(player) {
    return player.sprite.flipX ? -1 : 1;
  },

  getStaffMuzzle(player) {
    const s = player.sprite;
    const sign = s.flipX ? -1 : 1;
    const h = s.displayHeight;
    return {
      x: s.x + sign * this.STAFF_OFFSET_X,
      y: s.y - h * this.STAFF_HEIGHT_FROM_FEET,
      forward: sign,
    };
  },

  getMeleeSlashPoint(player) {
    const m = this.getStaffMuzzle(player);
    return {
      x: m.x + m.forward * 18,
      y: m.y,
      forward: m.forward,
    };
  },

  getPointerWorld(scene, pointer) {
    const cam = scene.cameras.main;
    const p = pointer ?? scene.input.activePointer;
    return { x: cam.scrollX + p.x, y: cam.scrollY + p.y };
  },

  getBodyCenter(player) {
    const s = player.sprite;
    return { x: s.x, y: s.y - s.displayHeight * 0.58 };
  },

  getEnemyCenter(enemy) {
    const s = enemy.sprite;
    return { x: s.x, y: s.y - s.displayHeight * 0.5 };
  },

  getWandTip(enemy) {
    const s = enemy.sprite;
    const forward = enemy.facing >= 0 ? 1 : -1;
    return {
      x: s.x + forward * 50,
      y: s.y - s.displayHeight * 0.55,
      forward,
    };
  },

  isInMeleeArc(player, enemySprite, reach = this.MELEE_REACH) {
    if (!enemySprite?.active || enemySprite.getData("defeated")) return false;

    const forward = this.getFacing(player);
    const px = player.sprite.x;
    const ex = enemySprite.x;
    const dx = ex - px;
    const py = player.sprite.y - player.sprite.displayHeight * 0.55;
    const ey = enemySprite.y - enemySprite.displayHeight * 0.5;

    if (forward > 0 && dx < -50) return false;
    if (forward < 0 && dx > 50) return false;

    return Math.abs(dx) <= reach && Math.abs(ey - py) <= this.MELEE_DEPTH;
  },

  bulletHitsEnemy(x1, y1, x2, y2, enemy, radius = 88) {
    if (enemy.defeated) return false;
    const c = this.getEnemyCenter(enemy);
    const r2 = radius * radius;

    const distPoint = (px, py) => {
      const dx = c.x - px;
      const dy = c.y - py;
      return dx * dx + dy * dy;
    };

    if (distPoint(x2, y2) <= r2) return true;

    const steps = Math.max(3, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 28));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      if (distPoint(px, py) <= r2) return true;
    }
    return false;
  },
};
