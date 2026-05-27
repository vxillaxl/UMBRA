/**
 * Mago volador — en plataformas lanza hechizos; puede estar dormido hasta que te acerques.
 */
class FlyingWizard {
  constructor(scene, config) {
    this.scene = scene;
    this.enemyId = config.enemyId ?? Phaser.Math.RND.pick(["wizard1", "wizard2", "wizard3"]);
    this.def = EnemyRegistry.getDef(this.enemyId);
    this.maxHp = config.hp ?? 16;
    this.hp = this.maxHp;
    this.damage = config.damage ?? 10;
    this.wave = "wizard";
    this.isFlying = true;
    this.defeated = false;
    this.attackCooldown = Phaser.Math.Between(400, 1200);
    this.hoverPhase = Math.random() * Math.PI * 2;
    this.facing = -1;
    this.scale = config.scale ?? 0.82;
    this.dormant = config.dormant ?? false;
    this.aggroRange = config.aggroRange ?? 560;
    this.awakened = !this.dormant;
    this.homeX = config.x;
    this.hitThisSwing = false;

    const surfaceY = EnemyVisuals.resolveSurfaceY(scene, config.platformTop ?? scene.feetLineY);
    this.surfaceY = surfaceY;

    const idleKey = `${this.enemyId}_idle_0`;
    const tex = scene.textures.exists(idleKey) ? idleKey : "kael_placeholder";

    this.sprite = scene.add
      .sprite(config.x, scene.feetLineY, tex)
      .setOrigin(0.5, 1)
      .setDepth(40)
      .setData("enemyId", this.enemyId)
      .setData("defeated", false)
      .setData("flying", true);

    this.sprite.setScale(this.scale);
    EnemyVisuals.ensureMinHeight(this.sprite, 160);
    EnemyVisuals.capDisplayHeight(this.sprite, 200);

    const ref = scene.player?.sprite;
    const standY =
      ref?.active
        ? KaelVisuals.getStandY(ref, surfaceY) + CharacterAlignment.kindLift(this)
        : scene.feetLineY;

    this.hoverBase = config.hoverY ?? standY - 68;
    this.sprite.y = this.hoverBase;

    this.shadow = scene.add
      .ellipse(config.x, standY + 4, 44, 12, 0x000000, 0.35)
      .setDepth(8);

    if (this.dormant) this.sprite.setAlpha(0.9);
    this.playIdle();
  }

  get x() {
    return this.sprite.x;
  }

  get y() {
    return this.sprite.y;
  }

  playIdle() {
    const key = EnemyLoader.idleKey(this.enemyId);
    if (this.scene.anims.exists(key)) this.sprite.play(key, true);
  }

  update(time, delta) {
    if (this.defeated || !this.sprite.active) return;

    const player = this.scene.player?.sprite;
    if (!player?.active) return;

    this.hoverPhase += delta * 0.004;
    this.sprite.y = this.hoverBase + Math.sin(this.hoverPhase) * 10;

    if (this.shadow?.active) {
      this.shadow.x = this.sprite.x;
      const ref = this.scene.player.sprite;
      const standY = KaelVisuals.getStandY(ref, this.surfaceY) + CharacterAlignment.kindLift(this);
      this.shadow.y = standY + 4;
    }

    if (this.dormant && !this.tryWakeUp()) return;

    this.facing = player.x >= this.sprite.x ? 1 : -1;
    this.sprite.setFlipX(this.facing < 0);

    if (this.attackCooldown > 0) {
      this.attackCooldown -= delta;
      return;
    }

    const dist = Math.abs(player.x - this.sprite.x);
    if (dist <= this.aggroRange) {
      this.attackCooldown = 1400;
      this.castBolt();
    }
  }

  tryWakeUp() {
    if (!this.dormant || this.awakened) return true;
    const dist = Math.abs((this.scene.player?.sprite?.x ?? 0) - this.sprite.x);
    if (dist > this.aggroRange) return false;
    this.dormant = false;
    this.awakened = true;
    this.sprite.setAlpha(1);
    return true;
  }

  castBolt() {
    GameAudio?.wizardCast?.();
    EnemyProjectiles.spawnFairyBolt(this.scene, this, this.damage, 320);
  }

  takeHit(amount = 1) {
    if (this.defeated) return false;
    this.hp -= amount;
    GameAudio?.enemyHit?.();
    CombatVfx.hitFlash(this.scene, this.sprite.x, this.sprite.y - this.sprite.displayHeight * 0.5);
    if (this.hp <= 0) {
      this.defeated = true;
      this.sprite.setData("defeated", true);
      this.sprite.setAlpha(0.35);
      this.shadow?.destroy();
      this.scene.onEnemyDefeated?.(this);
      CombatVfx.death(this.scene, this.sprite.x, this.sprite.y - 40);
      return true;
    }
    return false;
  }

  destroy() {
    this.sprite?.destroy();
    this.shadow?.destroy();
  }
}
