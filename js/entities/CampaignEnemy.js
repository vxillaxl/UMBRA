/**
 * Enemigo de campaña — persigue a Kael; hadas atacan a distancia con varita.
 */
class CampaignEnemy {
  constructor(scene, config) {
    this.scene = scene;
    this.enemyId = config.enemyId;
    this.def = EnemyRegistry.getDef(config.enemyId);
    this.maxHp = config.hp ?? (this.def?.kind === "fairy" ? 4 : 3);
    this.hp = this.maxHp;
    this.damage = config.damage ?? (this.def?.kind === "fairy" ? 22 : 16);
    this.attackRange = config.attackRange ?? 95;
    this.moveSpeed = config.moveSpeed ?? (this.def?.kind === "fairy" ? 150 : 120);
    this.zoneId = config.zoneId ?? 1;
    this.wave = config.wave ?? "wizard";
    this.alwaysChase = config.alwaysChase !== false;
    this.dormant = config.dormant ?? false;
    this.aggroRange = config.aggroRange ?? 380;
    this.homeX = config.x;
    this.spawnY = config.spawnY ?? null;
    this.awakened = !this.dormant;
    this.attackMode =
      config.attackMode ??
      (this.def?.kind === "fairy" || this.def?.kind === "elf" ? "ranged" : "melee");
    this.rangedMin = config.rangedMin ?? 140;
    this.rangedMax = config.rangedMax ?? 520;
    this.rangedIdeal = config.rangedIdeal ?? 380;
    this.projectileDamage = config.projectileDamage ?? this.damage;
    this.projectileSpeed = config.projectileSpeed ?? 340;
    this.spellCooldownMs = config.spellCooldownMs ?? 1200;
    this.platformSniper = config.platformSniper === true;
    this.feetInset = config.feetInset ?? this.def?.feetInset ?? 0.08;
    this.scale = config.scale ?? this.def?.scale ?? 0.5;

    this.state = "chase";
    this.facing = -1;
    this.attackCooldown = 400;
    this.stunnedMs = 0;
    this.defeated = false;
    this.hitThisSwing = false;
    this.isBossFairy = config.isBossFairy ?? false;
    this.isMainBoss = config.isMainBoss ?? false;
    this.fairyBossPart = config.fairyBossPart ?? false;
    this.trioBossPart = config.trioBossPart ?? config.fairyBossPart ?? false;
    this.elementTheme =
      config.elementTheme ??
      (this.def?.element ? ElementThemes[this.def.element] : null) ??
      (this.def?.kind === "fairy" || this.def?.kind === "elf" || this.def?.kind === "troll"
        ? ElementThemes.getBoss(this.enemyId)
        : null);

    const idleKey = `${this.enemyId}_idle_0`;
    const tex = scene.textures.exists(idleKey) ? idleKey : "kael_placeholder";

    this.sprite = scene.add
      .sprite(config.x, scene.feetLineY, tex)
      .setDepth(36)
      .setData("enemyId", this.enemyId)
      .setData("defeated", false)
      .setData("hp", this.hp)
      .setData("zoneId", this.zoneId);

    this.sprite.setScale(this.scale);
    this.applyVisualScale();
    const surfaceY =
      config.surfaceY ??
      (config.spawnY != null
        ? EnemyVisuals.resolveSurfaceY(scene, config.spawnY)
        : KaelVisuals.getGroundSurfaceY(scene));
    this.surfaceY = surfaceY;
    this.placeFeet(surfaceY);
    this.homeY = this.sprite.y;
    if (this.dormant) this.sprite.setAlpha(0.9);
    this.playIdle();

    if (this.trioBossPart) this.label = null;
    else this.label = scene.add
      .text(config.x, this.sprite.y - this.sprite.displayHeight - 14, this.def?.label ?? "", {
        fontFamily: '"Cinzel", serif',
        fontSize: "11px",
        color:
          this.elementTheme?.id === "fire"
            ? "#ffaa66"
            : this.elementTheme?.id === "ice"
              ? "#88ccff"
              : this.elementTheme?.id === "arcane"
                ? "#cc88ff"
                : "#a8c8ff",
      })
      .setOrigin(0.5)
      .setDepth(37);

    if (this.isBossFairy && !this.fairyBossPart) {
      this.createBossHpBar(scene);
    }
  }

  applyVisualScale() {
    if (this.trioBossPart) {
      const tall = this.def?.kind === "troll";
      const groundBoss = this.scene.campaignCfg?.boss?.flying === false;
      const l4 = (this.scene.levelId ?? 0) === 4;
      if (groundBoss && l4) {
        EnemyVisuals.ensureMinHeight(this.sprite, this.isMainBoss ? 300 : 250);
        EnemyVisuals.capDisplayHeight(this.sprite, this.isMainBoss ? 380 : 320);
      } else if (groundBoss) {
        EnemyVisuals.ensureMinHeight(
          this.sprite,
          this.isMainBoss ? (tall ? 560 : 540) : tall ? 500 : 480
        );
        EnemyVisuals.capDisplayHeight(
          this.sprite,
          this.isMainBoss ? (tall ? 680 : 660) : tall ? 620 : 600
        );
      } else {
        EnemyVisuals.ensureMinHeight(this.sprite, this.isMainBoss ? (tall ? 480 : 440) : tall ? 400 : 360);
        EnemyVisuals.capDisplayHeight(this.sprite, this.isMainBoss ? (tall ? 560 : 520) : tall ? 480 : 460);
      }
    } else if (
      this.def?.kind === "fairy" ||
      this.def?.kind === "elf" ||
      this.enemyId?.startsWith?.("wraith")
    ) {
      const wraithBoss = this.enemyId?.startsWith?.("wraith") && this.trioBossPart;
      EnemyVisuals.ensureMinHeight(this.sprite, wraithBoss ? 420 : 200);
      EnemyVisuals.capDisplayHeight(this.sprite, wraithBoss ? (this.isMainBoss ? 520 : 460) : this.isMainBoss ? 260 : 200);
    } else if (this.def?.kind === "troll") {
      EnemyVisuals.capDisplayHeight(this.sprite, this.isMainBoss ? 320 : 260);
    } else if (this.def?.kind === "warrior") {
      EnemyVisuals.ensureMinHeight(this.sprite, 230);
      EnemyVisuals.capDisplayHeight(this.sprite, 300);
    } else if (this.def?.kind === "grim") {
      EnemyVisuals.ensureMinHeight(this.sprite, 210);
      EnemyVisuals.capDisplayHeight(this.sprite, 260);
    } else if (this.wave === "wizard") {
      EnemyVisuals.ensureMinHeight(this.sprite, 220);
      EnemyVisuals.capDisplayHeight(this.sprite, 260);
    }
  }

  createBossHpBar(scene) {
    this.hpBarW = this.isMainBoss ? 180 : 130;
    this.hpBarH = this.isMainBoss ? 16 : 12;
    const fillColor = this.elementTheme?.boltTint ?? 0xe8b8ff;

    this.hpBarBg = scene.add
      .rectangle(0, 0, this.hpBarW, this.hpBarH, 0x000000, 0.92)
      .setDepth(200)
      .setStrokeStyle(2, 0xffd87a, 1);

    this.hpBarFill = scene.add
      .rectangle(0, 0, this.hpBarW - 4, this.hpBarH - 4, fillColor, 1)
      .setDepth(201)
      .setOrigin(0, 0.5);

    this.hpBarText = scene.add
      .text(0, 0, "", {
        fontFamily: '"Cinzel", serif',
        fontSize: this.isMainBoss ? "12px" : "10px",
        color: "#ffffff",
        stroke: "#000000",
        strokeThickness: 4,
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setDepth(202);

    this.syncBossHpBar();
  }

  syncBossHpBar() {
    if (!this.hpBarBg?.active || this.defeated) {
      this.hpBarBg?.setVisible(false);
      this.hpBarFill?.setVisible(false);
      this.hpBarText?.setVisible(false);
      return;
    }

    const x = this.sprite.x;
    const barY = EnemyVisuals.getBarY(this.sprite, this.isMainBoss);
    const pct = Math.max(0, Math.min(1, this.hp / this.maxHp));
    const fillW = Math.max(4, (this.hpBarW - 4) * pct);

    this.hpBarBg.setVisible(true).setPosition(x, barY);
    this.hpBarFill
      .setVisible(true)
      .setPosition(x - this.hpBarW / 2 + 2, barY)
      .setSize(fillW, this.hpBarH - 4);
    this.hpBarText
      .setVisible(true)
      .setPosition(x, barY)
      .setText(`${Math.ceil(this.hp)} / ${this.maxHp}`);
  }

  get x() {
    return this.sprite.x;
  }

  placeFeet(surfaceY) {
    CharacterAlignment.apply(this, this.scene, surfaceY);
  }

  playIdle() {
    const key = EnemyLoader.idleKey(this.enemyId);
    if (this.scene.anims.exists(key)) this.sprite.play(key, true);
  }

  playWalk() {
    const key = EnemyLoader.walkKey(this.enemyId);
    if (this.scene.anims.exists(key)) this.sprite.play(key, true);
    else this.playIdle();
  }

  playAttack(onCast) {
    const key = EnemyLoader.attackKey(this.enemyId);
    this.state = "attack";
    if (this.scene.anims.exists(key)) {
      this.sprite.off("animationcomplete");
      this.sprite.play(key);
      const finish = () => {
        if (this.defeated) return;
        this.state = this.platformSniper ? "idle" : "chase";
        this.attackCooldown =
          this.attackMode === "ranged" || this.attackMode === "platform"
            ? this.spellCooldownMs
            : 900;
        if (!this.defeated) this.playIdle();
      };
      this.sprite.once("animationcomplete", finish);
      this.scene.time.delayedCall(450, finish);
      this.scene.time.delayedCall(
        this.attackMode === "ranged" || this.attackMode === "platform" ? 350 : 280,
        () => {
          GameAudio?.forEnemy?.(this)?.();
          onCast?.();
        }
      );
    } else {
      this.scene.time.delayedCall(220, () => {
        onCast?.();
        this.state = this.platformSniper ? "idle" : "chase";
        this.attackCooldown =
          this.attackMode === "ranged" || this.attackMode === "platform"
            ? this.spellCooldownMs
            : 850;
      });
    }
  }

  playHurt() {
    this.sprite.setTint(0xffcccc);
    this.scene.time.delayedCall(70, () => {
      if (!this.defeated) this.sprite.clearTint();
    });
  }

  playDie() {
    this.defeated = true;
    this.sprite.setData("defeated", true);
    this.state = "dead";
    const key = EnemyLoader.dieKey(this.enemyId);
    if (this.scene.anims.exists(key)) {
      this.sprite.play(key);
    } else {
      this.sprite.setAlpha(0.35);
      this.sprite.setTint(0x556677);
    }
    this.label?.setAlpha(0.25);
    this.hpBarBg?.setVisible(false);
    this.hpBarFill?.setVisible(false);
    this.hpBarText?.setVisible(false);
  }

  distanceToPlayer() {
    const px = this.scene.player?.sprite?.x ?? 0;
    return Math.abs(px - this.sprite.x);
  }

  syncLabel() {
    if (this.label?.active) {
      this.label.x = this.sprite.x;
      this.label.y = this.sprite.y - this.sprite.displayHeight - 14;
    }
    if (this.isBossFairy && !this.defeated) this.syncBossHpBar();
  }

  tryRangedAttack() {
    this.playAttack(() => {
      if (this.defeated) return;
      EnemyProjectiles.spawnFairyBolt(
        this.scene,
        this,
        this.projectileDamage,
        this.projectileSpeed
      );
    });
  }

  tryPlatformSpell() {
    if (typeof GruntCombat !== "undefined" && GruntCombat.tryPlatformAttack(this)) return;
    this.playAttack(() => {
      if (this.defeated) return;
      EnemyProjectiles.spawnWizardSpell(
        this.scene,
        this,
        this.projectileDamage,
        this.projectileSpeed
      );
    });
  }

  updatePlatformSniper(delta) {
    this.sprite.x = this.homeX;
    this.sprite.y = this.homeY;

    const player = this.scene.player?.sprite;
    if (!player?.active) {
      this.playIdle();
      this.syncLabel();
      return;
    }

    if (this.dormant && !this.tryWakeUp()) {
      this.playIdle();
      this.syncLabel();
      return;
    }

    const px = player.x;
    this.facing = px >= this.sprite.x ? 1 : -1;
    this.sprite.setFlipX(this.facing < 0);

    if (this.state === "attack") {
      this.syncLabel();
      return;
    }

    const dist = Math.abs(px - this.sprite.x);
    this.playIdle();

    if (
      dist <= this.attackRange &&
      this.attackCooldown <= 0 &&
      (this.scene.homingBolts?.length ?? 0) < 10
    ) {
      this.tryPlatformSpell();
    }

    this.syncLabel();
  }

  updateRanged(delta) {
    const player = this.scene.player?.sprite;
    if (!player?.active) return;

    const px = player.x;
    const dist = Math.abs(px - this.sprite.x);
    this.facing = px >= this.sprite.x ? 1 : -1;
    this.sprite.setFlipX(this.facing < 0);

    if (this.state === "attack") {
      this.syncLabel();
      return;
    }

    const dt = delta / 1000;

    if (dist < this.rangedMin) {
      this.sprite.x -= this.facing * this.moveSpeed * dt * 0.85;
      this.playWalk();
    } else if (dist > this.rangedMax) {
      this.sprite.x += this.facing * this.moveSpeed * dt;
      this.playWalk();
    } else if (dist > this.rangedIdeal + 40) {
      this.sprite.x += this.facing * this.moveSpeed * dt * 0.6;
      this.playWalk();
    } else if (dist < this.rangedIdeal - 40) {
      this.sprite.x -= this.facing * this.moveSpeed * dt * 0.5;
      this.playWalk();
    } else {
      this.playIdle();
    }

    if (
      dist <= this.rangedMax &&
      dist >= this.rangedMin &&
      this.attackCooldown <= 0 &&
      (this.scene.homingBolts?.length ?? 0) < 10
    ) {
      this.tryRangedAttack();
    }

    this.syncLabel();
  }

  tryWakeUp() {
    if (!this.dormant || this.awakened || this.defeated) return false;
    if (this.distanceToPlayer() > this.aggroRange) return false;
    this.dormant = false;
    this.awakened = true;
    this.alwaysChase = true;
    this.sprite.setAlpha(1);
    return true;
  }

  updateMelee(delta) {
    const player = this.scene.player?.sprite;
    if (!player?.active) return;

    if (this.dormant && !this.tryWakeUp()) {
      this.playIdle();
      this.syncLabel();
      return;
    }

    const px = player.x;
    const dist = Math.abs(px - this.sprite.x);

    if (this.state === "attack") {
      this.syncLabel();
      return;
    }

    if (dist <= this.attackRange && this.attackCooldown <= 0) {
      this.facing = px >= this.sprite.x ? 1 : -1;
      this.sprite.setFlipX(this.facing < 0);
      this.playAttack(() => {
        if (this.defeated) return;
        if (this.distanceToPlayer() <= this.attackRange + 35) {
          this.scene.takePlayerDamage?.(this.damage);
        }
      });
      this.syncLabel();
      return;
    }

    this.state = "chase";
    this.facing = px >= this.sprite.x ? 1 : -1;
    this.sprite.setFlipX(this.facing < 0);
    const dt = delta / 1000;
    if (dist > 28) {
      this.sprite.x += this.facing * this.moveSpeed * dt;
    }
    this.playWalk();
    this.syncLabel();
  }

  update(time, delta) {
    if (this.defeated || !this.sprite.active) return;

    if (
      !this.platformSniper &&
      this.dormant &&
      KaelVisuals.isGroundSurface(this.scene, this.surfaceY ?? KaelVisuals.getGroundSurfaceY(this.scene))
    ) {
      CharacterAlignment.apply(this, this.scene, this.surfaceY);
    }

    if (this.trioBossPart) {
      this.syncLabel();
      return;
    }
    const gruntWave = CampaignHorde.gruntWave(this.scene);
    if (this.scene.fairyPhaseStarted && (this.wave === gruntWave || this.wave === "wizard" || this.wave === "shadow")) return;
    if (!this.scene.fairyPhaseStarted && this.wave === "boss") return;

    if (this.stunnedMs > 0) {
      this.stunnedMs -= delta;
      this.syncLabel();
      return;
    }
    if (this.attackCooldown > 0) {
      this.attackCooldown -= delta;
    }

    if (this.attackMode === "platform") {
      this.updatePlatformSniper(delta);
      return;
    }
    if (this.attackMode === "warrior") {
      this.updateWarrior(delta);
      return;
    }
    if (this.attackMode === "grim") {
      this.updateGrim(delta);
      return;
    }
    if (this.attackMode === "ranged") {
      this.updateRanged(delta);
      return;
    }
    this.updateMelee(delta);
  }

  updateWarrior(delta) {
    const player = this.scene.player?.sprite;
    if (!player?.active) return;

    if (this.dormant && !this.tryWakeUp()) {
      this.playIdle();
      this.syncLabel();
      return;
    }

    const px = player.x;
    const dist = Math.abs(px - this.sprite.x);
    this.facing = px >= this.sprite.x ? 1 : -1;
    this.sprite.setFlipX(this.facing < 0);

    if (this.state === "attack") {
      this.syncLabel();
      return;
    }

    if (dist <= this.attackRange && this.attackCooldown <= 0) {
      if (GruntCombat.tryAttack(this)) {
        this.syncLabel();
        return;
      }
    }

    const dt = delta / 1000;
    if (dist > 36) {
      this.sprite.x += this.facing * this.moveSpeed * dt;
      this.playWalk();
    } else {
      this.playIdle();
    }
    this.syncLabel();
  }

  updateGrim(delta) {
    const player = this.scene.player?.sprite;
    if (!player?.active) return;

    if (this.dormant && !this.tryWakeUp()) {
      this.playIdle();
      this.syncLabel();
      return;
    }

    const px = player.x;
    const dist = Math.abs(px - this.sprite.x);
    this.facing = px >= this.sprite.x ? 1 : -1;
    this.sprite.setFlipX(this.facing < 0);

    if (this.state === "attack") {
      this.syncLabel();
      return;
    }

    const dt = delta / 1000;
    if (dist < this.rangedMin) {
      this.sprite.x -= this.facing * this.moveSpeed * dt * 0.7;
      this.playWalk();
    } else if (dist > this.rangedMax) {
      this.sprite.x += this.facing * this.moveSpeed * dt;
      this.playWalk();
    } else if (dist > this.rangedIdeal + 30) {
      this.sprite.x += this.facing * this.moveSpeed * dt * 0.5;
      this.playWalk();
    } else {
      this.playIdle();
    }

    if (dist <= this.rangedMax && dist >= this.rangedMin * 0.6 && this.attackCooldown <= 0) {
      GruntCombat.tryAttack(this);
    }

    this.syncLabel();
  }

  takeHit(amount = 1) {
    if (this.defeated) return false;

    if (this.trioBossPart) {
      return TrioBossController.damage(this.scene, amount);
    }

    this.hp -= amount;
    this.sprite.setData("hp", this.hp);
    if (this.isBossFairy) this.syncBossHpBar();

    CombatVfx.hitFlash(this.scene, this.sprite.x, this.sprite.y - this.sprite.displayHeight * 0.5);

    if (this.hp <= 0) {
      this.playDie();
      this.scene.onEnemyDefeated?.(this);
      CombatVfx.death(this.scene, this.sprite.x, this.sprite.y - 40);
      return true;
    }

    GameAudio?.enemyHit?.();
    this.playHurt();
    return false;
  }

  destroy() {
    this.label?.destroy();
    this.hpBarBg?.destroy();
    this.hpBarFill?.destroy();
    this.hpBarText?.destroy();
    this.sprite?.destroy();
  }
}
