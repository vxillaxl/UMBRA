/**
 * Alineación — enemigos a la misma altura que Kael (sprite.y del jugador).
 */
const CharacterAlignment = {
  /** Negativo = subir en pantalla (restar a Y). */
  KIND_LIFT: {
    wizard: -158,
    warrior: -162,
    grim: -152,
    elf: -148,
    troll: -145,
    fairy: -140,
  },

  groundFeetY(scene) {
    if (scene.sharedGroundFeetY != null) return scene.sharedGroundFeetY;
    const p = scene.player?.sprite;
    return p?.active ? p.y : null;
  },

  kindLift(entity) {
    const k = entity?.def?.kind;
    return this.KIND_LIFT[k] ?? -150;
  },

  apply(entity, scene, surfaceY) {
    if (!entity?.sprite) return;
    entity.sprite.setOrigin(0.5, 1);

    const surf = surfaceY ?? KaelVisuals.getGroundSurfaceY(scene);
    const py = this.groundFeetY(scene);
    const lift = this.kindLift(entity);

    if (KaelVisuals.isGroundSurface(scene, surf)) {
      if (py != null) {
        entity.sprite.y = py + lift;
        return;
      }
    }

    const ref = scene.player?.sprite;
    if (ref?.active) {
      entity.sprite.y = KaelVisuals.getStandY(ref, surf) + lift;
    }
  },

  syncAll(scene) {
    const ground = KaelVisuals.getGroundSurfaceY(scene);
    const py = this.groundFeetY(scene);
    if (py == null) return;

    scene.enemies?.forEach((e) => {
      if (!e.sprite?.active || e.defeated) return;

      if (e.platformSniper) {
        e.sprite.x = e.homeX ?? e.sprite.x;
        e.sprite.y = e.homeY ?? e.sprite.y;
        e.syncLabel?.();
        return;
      }

      if (e.trioBossPart && e.bossHomeY != null) {
        e.sprite.y = e.bossHomeY;
        e.syncLabel?.();
        return;
      }

      if (e.hoverBase != null) {
        const surf = e.surfaceY ?? ground;
        const ref = scene.player.sprite;
        const standY = KaelVisuals.getStandY(ref, surf) + this.kindLift(e);
        e.sprite.y = e.hoverBase = standY - 65;
        if (e.shadow?.active) {
          e.shadow.x = e.sprite.x;
          e.shadow.y = standY + 4;
        }
        e.syncLabel?.();
        return;
      }

      if (KaelVisuals.isGroundSurface(scene, e.surfaceY ?? ground)) {
        e.sprite.y = py + this.kindLift(e);
      } else {
        this.apply(e, scene, e.surfaceY);
      }
      e.homeY = e.sprite.y;
      e.syncLabel?.();
    });
  },
};
