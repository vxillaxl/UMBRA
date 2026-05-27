/**
 * Recogibles del nivel 1 — recompensa entre oleadas y en el mapa.
 */
const Level1Pickups = {
  spawnHealRune(scene, x, footY) {
    const y = footY - 8;
    const glow = scene.add
      .circle(x, y - 20, 22, 0x66ffaa, 0.35)
      .setDepth(18)
      .setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({
      targets: glow,
      scale: { from: 0.9, to: 1.2 },
      alpha: { from: 0.3, to: 0.6 },
      duration: 700,
      yoyo: true,
      repeat: -1,
    });

    const rune = scene.add
      .text(x, y - 24, "✦", {
        fontSize: "32px",
        color: "#88ffcc",
      })
      .setOrigin(0.5)
      .setDepth(19);

    const pickup = { type: "heal", x, y, glow, sprite: rune, amount: 28 };
    scene.levelPickups = scene.levelPickups ?? [];
    scene.levelPickups.push(pickup);
    return pickup;
  },

  spawnPowerRune(scene, x, footY) {
    const y = footY - 8;
    const glow = scene.add
      .circle(x, y - 20, 22, 0xffaa44, 0.4)
      .setDepth(18)
      .setBlendMode(Phaser.BlendModes.ADD);
    scene.tweens.add({
      targets: glow,
      y: y - 28,
      duration: 900,
      yoyo: true,
      repeat: -1,
    });

    const rune = scene.add
      .text(x, y - 24, "⚡", { fontSize: "30px", color: "#ffdd88" })
      .setOrigin(0.5)
      .setDepth(19);

    const pickup = { type: "power", x, y, glow, sprite: rune, durationMs: 12000 };
    scene.levelPickups = scene.levelPickups ?? [];
    scene.levelPickups.push(pickup);
    return pickup;
  },

  tryCollect(scene, player) {
    if (!scene.levelPickups?.length || !player?.sprite) return;
    const px = player.sprite.x;
    const py = player.sprite.y;

    scene.levelPickups = scene.levelPickups.filter((p) => {
      if (Math.abs(px - p.x) > 55 || Math.abs(py - p.y) > 70) return true;

      if (p.type === "heal") {
        scene.playerHp = Math.min(scene.playerMaxHp, scene.playerHp + p.amount);
        CampaignHud.setHp(scene.playerHp, scene.playerMaxHp);
        scene.showBanner(`+${p.amount} VIDA`, 0x88ffcc);
      } else if (p.type === "power") {
        scene.damageBuffUntil = scene.time.now + p.durationMs;
        scene.showBanner("¡BASTÓN POTENCIADO!", 0xffdd88);
      }

      p.glow?.destroy();
      p.sprite?.destroy();
      CombatVfx.sparkBurst(scene, p.x, p.y - 20, 6, 0xffdd88);
      return false;
    });
  },

  clear(scene) {
    scene.levelPickups?.forEach((p) => {
      p.glow?.destroy();
      p.sprite?.destroy();
    });
    scene.levelPickups = [];
  },
};
