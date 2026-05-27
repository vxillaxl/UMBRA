/**
 * Efectos de EFECTOS MAGICOS (humo, explosión, hechizo).
 */
const MagicVfxLoader = {
  packs: [
    { key: "fx_spell", folder: "assets/effects/magic/smoke_spell", count: 10, rate: 14 },
    { key: "fx_explosion", folder: "assets/effects/magic/smoke_explosion", count: 16, rate: 16 },
    { key: "fx_poison", folder: "assets/effects/magic/poison_smoke", count: 12, rate: 12 },
    { key: "fx_blow", folder: "assets/effects/magic/smoke_blow", count: 12, rate: 14 },
  ],

  preload(scene) {
    if (scene.textures.exists("fx_spell_1")) return;
    this.packs.forEach((pack) => {
      for (let i = 1; i <= pack.count; i++) {
        const num = String(i).padStart(2, "0");
        scene.load.image(`${pack.key}_${i}`, `${pack.folder}/${num}.png`);
      }
    });
  },

  register(scene) {
    this.packs.forEach((pack) => {
      const animKey = `${pack.key}_anim`;
      if (scene.anims.exists(animKey)) return;
      const frames = [];
      for (let i = 1; i <= pack.count; i++) {
        if (scene.textures.exists(`${pack.key}_${i}`)) {
          frames.push({ key: `${pack.key}_${i}` });
        }
      }
      if (frames.length) {
        scene.anims.create({ key: animKey, frames, frameRate: pack.rate, repeat: 0 });
      }
    });
  },

  play(scene, x, y, animKey, scale = 1, flipX = false) {
    const anim = scene.anims.get(animKey);
    if (!anim?.frames?.length) return null;
    const frameKey = anim.frames[0].textureKey || anim.frames[0].key;
    if (!scene.textures.exists(frameKey)) return null;
    const fx = scene.add.sprite(x, y, frameKey).setDepth(56).setScale(scale);
    if (flipX) fx.setFlipX(true);
    fx.setBlendMode(Phaser.BlendModes.ADD);
    fx.play(animKey);
    fx.once("animationcomplete", () => fx.destroy());
    return fx;
  },
};
