/**
 * VFX controlados — legibles, sin tapar enemigos (rendimiento).
 */
const CombatVfx = {
  _canPlay(scene, key, ms = 90) {
    scene._vfxThrottle = scene._vfxThrottle ?? {};
    const t = scene.time.now;
    if (t - (scene._vfxThrottle[key] ?? 0) < ms) return false;
    scene._vfxThrottle[key] = t;
    return true;
  },

  playAnim(scene, x, y, animKey, scale = 1, flipX = false, tint = null) {
    const anim = scene.anims.get(animKey);
    if (!anim?.frames?.length) return null;
    const frameKey = anim.frames[0].textureKey || anim.frames[0].key;
    if (!scene.textures.exists(frameKey)) return null;
    const fx = scene.add.sprite(x, y, frameKey).setDepth(56).setScale(scale);
    fx.setBlendMode(Phaser.BlendModes.ADD);
    if (tint != null) fx.setTint(tint);
    if (flipX) fx.setFlipX(true);
    fx.play(animKey);
    fx.once("animationcomplete", () => {
      if (fx.active) fx.destroy();
    });
    return fx;
  },

  fairyCast(scene, x, y, theme, flipX = false) {
    if (!CombatVfx._canPlay(scene, "fcast", 200)) return;
    CombatVfx.sparkBurst(scene, x, y, 3, theme.particleTint);
  },

  fairyHit(scene, x, y, theme) {
    if (!CombatVfx._canPlay(scene, "fhit", 120)) return;
    CombatVfx.sparkBurst(scene, x, y, 5, theme.particleTint);
  },

  kaelMuzzleFlash() {},

  meleeSlash(scene, x, y, facing = 1) {
    const dir = facing >= 0 ? 1 : -1;
    const arc = scene.add
      .ellipse(x, y, 90, 22, 0xffcc88, 0.2)
      .setDepth(55)
      .setStrokeStyle(2, 0xff8844, 0.9)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAngle(dir > 0 ? -8 : 8);
    scene.tweens.add({
      targets: arc,
      alpha: 0,
      scaleX: Math.abs(1.8 * dir),
      duration: 160,
      onComplete: () => arc.destroy(),
    });
  },

  specialBurst(scene, x, y, facing = 1) {
    const dir = facing >= 0 ? 1 : -1;
    const t = ElementThemes.kael;
    CombatVfx.playAnim(scene, x, y, "explosion_big", 0.85, dir < 0, 0xff5533);
    CombatVfx.sparkBurst(scene, x, y, 8, t.particleTint);
    scene.cameras.main.shake(100, 0.01);
  },

  kaelBoltImpact(scene, x, y) {
    if (!CombatVfx._canPlay(scene, "boltHit", 60)) return;
    CombatVfx.sparkBurst(scene, x, y, 2, 0xffaa55);
  },

  hitFlash(scene, x, y) {
    if (!CombatVfx._canPlay(scene, "hit", 100)) return;
    CombatVfx.sparkBurst(scene, x, y, 2, 0xffaa66);
  },

  death(scene, x, y) {
    if (!CombatVfx._canPlay(scene, "death", 150)) return;
    CombatVfx.playAnim(scene, x, y, "explosion_big", 0.55, false, 0xff6644);
    CombatVfx.sparkBurst(scene, x, y, 5, 0xffaa66);
  },

  portalBurst(scene, x, y) {
    if (!CombatVfx._canPlay(scene, "portal", 400)) return;
    CombatVfx.sparkBurst(scene, x, y - 30, 6, 0x88ffcc);
  },

  sparkBurst(scene, x, y, count = 4, tint = 0xffaa55) {
    if (!scene.textures.exists("particle_gold")) return;
    const p = scene.add.particles(x, y, "particle_gold", {
      speed: { min: 30, max: 80 },
      scale: { start: 0.35, end: 0 },
      lifespan: 280,
      quantity: count,
      blendMode: "ADD",
      tint,
    });
    p.setDepth(57);
    scene.time.delayedCall(300, () => p.destroy());
  },
};
