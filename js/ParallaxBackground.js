/**
 * Fondo en capas reutilizable (menú e intro).
 */
const ParallaxBackground = {
  install(scene) {
    scene.parallaxLayers = [];
    scene.parallaxTweens = [];

    const { width, height } = scene.scale;
    scene.bgRoot = scene.add.container(width / 2, height).setDepth(0);

    const layerDefs = [
      { key: "bg_sky", drift: 10, duration: 26000, yDrift: 3 },
      { key: "bg_plan1", drift: 18, duration: 21000, yDrift: 5 },
      { key: "bg_plan2", drift: 30, duration: 17000, yDrift: 7 },
      { key: "bg_plan3", drift: 48, duration: 13000, yDrift: 10 },
    ];

    layerDefs.forEach((def, index) => {
      const layer = scene.add.image(0, 0, def.key).setOrigin(0.5, 1);
      ParallaxBackground.fitLayerToScreen(scene, layer);
      layer.setDepth(index);
      scene.bgRoot.add(layer);
      scene.parallaxLayers.push({ sprite: layer, def });
    });

    ParallaxBackground.startMotion(scene);
  },

  fitLayerToScreen(scene, image) {
    const { width, height } = scene.scale;
    if (!image.texture || image.texture.key === "__MISSING") return;
    const tex = image.texture.getSourceImage();
    if (!tex || !tex.width) return;
    const scale = Math.max(width / tex.width, height / tex.height);
    image.setScale(scale);
  },

  startMotion(scene) {
    ParallaxBackground.stop(scene);

    scene.parallaxLayers.forEach(({ sprite, def }) => {
      const driftX = scene.tweens.add({
        targets: sprite,
        x: { from: -def.drift, to: def.drift },
        duration: def.duration,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
      scene.parallaxTweens.push(driftX);

      if (def.yDrift) {
        const driftY = scene.tweens.add({
          targets: sprite,
          y: { from: 0, to: -def.yDrift },
          duration: def.duration * 0.85,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
        scene.parallaxTweens.push(driftY);
      }
    });

    const slowPan = scene.tweens.add({
      targets: scene.bgRoot,
      x: { from: scene.scale.width / 2 - 18, to: scene.scale.width / 2 + 18 },
      duration: 32000,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
    scene.parallaxTweens.push(slowPan);
  },

  stop(scene) {
    if (!scene.parallaxTweens) return;
    scene.parallaxTweens.forEach((t) => t && t.stop());
    scene.parallaxTweens = [];
  },

  setAlpha(scene, alpha) {
    scene.parallaxLayers.forEach(({ sprite }) => sprite.setAlpha(alpha));
  },

  reveal(scene, duration = 2200, delay = 0) {
    const sprites = scene.parallaxLayers.map((l) => l.sprite).filter((s) => s?.active);
    if (!sprites.length) return;
    scene.tweens.add({
      targets: sprites,
      alpha: 1,
      duration,
      delay,
      ease: "Sine.easeInOut",
    });
  },

  fadeOut(scene, duration = 1200) {
    const sprites = scene.parallaxLayers.map((l) => l.sprite).filter((s) => s?.active);
    if (!sprites.length) return;
    scene.tweens.add({
      targets: sprites,
      alpha: 0,
      duration,
      ease: "Sine.easeIn",
    });
  },
};
