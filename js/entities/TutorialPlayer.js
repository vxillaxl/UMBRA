/**
 * Kael en el tutorial — movimiento, espada (clic corto), bastón (mantén clic), especial (K).
 */
class TutorialPlayer {
  constructor(scene, x) {
    this.scene = scene;
    this.groundY = 0;
    this.facing = 1;
    this.vy = 0;
    this.onGround = true;
    this.onPlatform = false;
    this.standingPlatform = null;
    this.coyoteMs = 0;
    this.isAttacking = false;
    this.isUsingSpecial = false;
    this.hasJumped = false;
    this.hasAttacked = false;
    this.hasUsedRanged = false;
    this.hasUsedSpecial = false;
    this.moveAxis = 0;
    this._wasInAir = false;
    this.specialCooldown = 0;
    this.gravity = 1100;
    this.moveSpeed = 300;
    this.runSpeed = 420;
    this.bodyScale = scene.KAEL_BODY_SCALE ?? KaelVisuals.BODY_SCALE;
    this.feetInset = scene.KAEL_FEET_INSET ?? KaelVisuals.FEET_INSET;

    const tex = scene.textures.exists("kael_idle_0") ? "kael_idle_0" : "kael_placeholder";

    this.sprite = scene.add
      .sprite(x, scene.feetLineY ?? 500, tex)
      .setOrigin(0.5, 1)
      .setDepth(50);

    this.applyBodyScale();
    this.alignFeet();
    this.playIdle();

    const kb = scene.input.keyboard;
    this.keys = kb.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      up: Phaser.Input.Keyboard.KeyCodes.UP,
      a: Phaser.Input.Keyboard.KeyCodes.A,
      d: Phaser.Input.Keyboard.KeyCodes.D,
      w: Phaser.Input.Keyboard.KeyCodes.W,
      jump: Phaser.Input.Keyboard.KeyCodes.SPACE,
      shift: Phaser.Input.Keyboard.KeyCodes.SHIFT,
      interact: Phaser.Input.Keyboard.KeyCodes.E,
    });
  }

  get x() {
    return this.sprite.x;
  }

  get y() {
    return this.sprite.y;
  }

  get floorAnchorY() {
    return KaelVisuals.getStandY(this.sprite, KaelVisuals.getGroundSurfaceY(this.scene));
  }

  getStandYOn(surfaceY) {
    const ref = this.sprite;
    return KaelVisuals.getStandY(ref, surfaceY);
  }

  applyBodyScale() {
    this.sprite.setScale(this.bodyScale);
  }

  alignFeet() {
    this.sprite.setOrigin(0.5, 1);
    if (this.onPlatform && this.standingPlatform) {
      const surf = this.standingPlatform.surfaceY ?? this.standingPlatform.top;
      this.sprite.y = this.getStandYOn(surf);
      return;
    }
    this.groundY = this.floorAnchorY;
    this.sprite.y = this.groundY;
  }

  lockToFloor() {
    this.alignFeet();
  }

  playIdle() {
    if (this.isAttacking || this.isUsingSpecial) return;
    if (this.scene.anims.exists("kael_idle")) {
      this.sprite.play("kael_idle", true);
    } else if (this.scene.textures.exists("kael_idle_0")) {
      this.sprite.setTexture("kael_idle_0");
    }
    this.applyBodyScale();
    if (!this.onPlatform) this.alignFeet();
  }

  playWalk(speed) {
    if (this.isAttacking || this.isUsingSpecial) return;
    const useRun = speed > 320 && this.scene.anims.exists("kael_run");
    const key = useRun ? "kael_run" : "kael_walk";
    if (this.scene.anims.exists(key)) {
      if (this.sprite.anims.currentAnim?.key !== key) {
        this.sprite.play(key, true);
      }
    } else {
      this.playIdle();
    }
    this.applyBodyScale();
  }

  playJump() {
    if (this.scene.anims.exists("kael_jump")) {
      this.sprite.play("kael_jump", true);
    } else if (this.scene.textures.exists("kael_jump_0")) {
      this.sprite.setTexture("kael_jump_0");
    }
    this.applyBodyScale();
  }

  update(time, delta) {
    if (!this.sprite.active || this.scene.introPlaying) return;

    const dt = delta / 1000;
    const minX = 40;
    const maxX = (this.scene.WORLD_WIDTH ?? 5200) - 40;
    const floorY = this.floorAnchorY;
    const prevFeetY = this.sprite.y;

    if (this.onGround) {
      this.coyoteMs = 130;
    } else {
      this.coyoteMs = Math.max(0, this.coyoteMs - delta);
    }

    if (this.specialCooldown > 0) {
      this.specialCooldown -= delta;
    }

    const channelingStaff = this.scene.rangedFireHeld === true;

    if ((this.isAttacking || this.isUsingSpecial) && !channelingStaff) {
      if (!this.sprite.anims.isPlaying) {
        this.isAttacking = false;
        this.isUsingSpecial = false;
        this.playIdle();
      }
      return;
    }

    if (channelingStaff && (this.isAttacking || this.isUsingSpecial)) {
      this.isAttacking = false;
      this.isUsingSpecial = false;
    }

    const jumpPressed =
      Phaser.Input.Keyboard.JustDown(this.keys.jump) ||
      Phaser.Input.Keyboard.JustDown(this.keys.up) ||
      Phaser.Input.Keyboard.JustDown(this.keys.w);

    if (jumpPressed && (this.onGround || this.coyoteMs > 0)) {
      this.vy = -700;
      this.onGround = false;
      this.hasJumped = true;
      this.coyoteMs = 0;
      this.playJump();
      GameAudio?.jump?.();
    }

    if (!this.onGround) {
      this.vy += this.gravity * dt;
      if (this.vy > 780) this.vy = 780;
      this.sprite.y += this.vy * dt;
    }

    const plat = this._resolvePlatform(prevFeetY);
    this.onPlatform = plat != null;
    this.standingPlatform = plat;

    const onSolid = CampaignRouteHelper.isOnSolidGround(this.scene, this.sprite.x);

    if (this.onPlatform) {
      const surf = plat.surfaceY ?? plat.top;
      this.sprite.y = this.getStandYOn(surf);
      this.vy = 0;
      this.onGround = true;
      if (this.sprite.anims.currentAnim?.key === "kael_jump") {
        this.playIdle();
      }
    } else if (this.sprite.y >= floorY - 2) {
      if (onSolid) {
        this.sprite.y = floorY;
        this.vy = 0;
        this.onGround = true;
        if (this.sprite.anims.currentAnim?.key === "kael_jump") {
          this.playIdle();
        }
      } else {
        this.onGround = false;
      }
    } else {
      this.onGround = false;
    }

    this.moveAxis = 0;
    if (this.keys.left.isDown || this.keys.a.isDown) {
      this.moveAxis = -1;
      this.facing = -1;
    } else if (this.keys.right.isDown || this.keys.d.isDown) {
      this.moveAxis = 1;
      this.facing = 1;
    }

    const speed = this.keys.shift.isDown ? this.runSpeed : this.moveSpeed;
    this.sprite.x += this.moveAxis * speed * dt;
    this.sprite.setFlipX(this.facing < 0);
    if (this.sprite.x < minX) this.sprite.x = minX;
    if (this.sprite.x > maxX) this.sprite.x = maxX;

    const platAfterMove = this._resolvePlatform(this.sprite.y);
    if (platAfterMove) {
      this.onPlatform = true;
      this.standingPlatform = platAfterMove;
      this.sprite.y = this.getStandYOn(platAfterMove.surfaceY ?? platAfterMove.top);
      this.vy = 0;
      this.onGround = true;
    } else if (this.onPlatform && this.standingPlatform) {
      const sp = this.standingPlatform;
      const stillOn =
        this.sprite.x >= sp.left &&
        this.sprite.x <= sp.right &&
        Math.abs(this.sprite.y - this.getStandYOn(sp.surfaceY ?? sp.top)) <= 30;
      if (!stillOn) {
        this.onPlatform = false;
        this.standingPlatform = null;
        this.onGround = false;
        this.vy = 70;
      }
    }

    if (this.onGround && this._wasInAir) GameAudio?.land?.();
    this._wasInAir = !this.onGround && !this.onPlatform;

    if (!this.onGround && !this.onPlatform && this.sprite.y > floorY + 200) {
      this.scene.takePlayerDamage?.(12);
      const safe = this.scene.lastSafeX ?? this.scene.spawnX ?? 380;
      this.respawn(safe);
    }

    if (this.onGround) {
      const solid = CampaignRouteHelper.isOnSolidGround(this.scene, this.sprite.x);
      if (!this.onPlatform && solid) this.lockToFloor();
      if (this.moveAxis !== 0) {
        this.playWalk(speed);
      } else {
        this.playIdle();
      }
    }

    if (this.onGround || this.onPlatform) {
      this.scene.lastSafeX = this.sprite.x;
    }
  }

  _resolvePlatform(prevFeetY) {
    const plats = this.scene.platforms;
    if (!plats?.length) return null;

    const px = this.sprite.x;
    const feet = this.sprite.y;
    const prev = prevFeetY ?? feet;

    if (this.standingPlatform) {
      const p = this.standingPlatform;
      const surface = p.surfaceY ?? p.top;
      const stand = this.getStandYOn(surface);
      if (px >= p.left && px <= p.right && Math.abs(feet - stand) <= 32) {
        return p;
      }
    }

    for (const p of plats) {
      const surface = p.surfaceY ?? p.top;
      if (px < p.left || px > p.right) continue;

      const stand = this.getStandYOn(surface);

      if (this.vy < -80 && feet < stand - 24) continue;

      if (Math.abs(feet - stand) <= 28) return p;

      if (this.vy >= 0 && prev <= stand + 12 && feet >= stand - 8) return p;

      if (this.vy >= 0 && feet >= stand - 10 && feet <= stand + 72) return p;
    }
    return null;
  }

  syncFacingFromInput() {
    if (this.keys.left.isDown || this.keys.a.isDown) {
      this.facing = -1;
      this.sprite.setFlipX(true);
    } else if (this.keys.right.isDown || this.keys.d.isDown) {
      this.facing = 1;
      this.sprite.setFlipX(false);
    }
  }

  aimFromWorld(worldX, worldY) {
    this.aimWorldX = worldX;
    this.aimWorldY = worldY;
    this.facing = worldX >= this.sprite.x ? 1 : -1;
    this.sprite.setFlipX(this.facing < 0);
  }

  faceNearestFoe() {
    const fromCampaign = this.scene.getFoeSprites?.() ?? [];
    const fromDummies =
      this.scene.dummies
        ?.map((d) => d.sprite)
        .filter((s) => s?.active && !s.getData("defeated")) ?? [];
    const foes = fromCampaign.length ? fromCampaign : fromDummies;
    if (!foes?.length) {
      this.syncFacingFromInput();
      return;
    }

    let nearest = foes[0];
    let best = Math.abs(nearest.x - this.sprite.x);
    foes.forEach((f) => {
      const d = Math.abs(f.x - this.sprite.x);
      if (d < best) {
        best = d;
        nearest = f;
      }
    });
    this.facing = nearest.x >= this.sprite.x ? 1 : -1;
    this.sprite.setFlipX(this.facing < 0);
  }

  tryAttack() {
    if (
      this.isAttacking ||
      this.isUsingSpecial ||
      this.scene.introPlaying ||
      this.scene.rangedFireHeld
    ) {
      return;
    }
    if (this.aimWorldX != null) {
      this.facing = this.aimWorldX >= this.sprite.x ? 1 : -1;
      this.sprite.setFlipX(this.facing < 0);
    } else {
      this.faceNearestFoe();
    }
    this.isAttacking = true;
    this.hasAttacked = true;
    this.scene.onPlayerAttackStart?.();

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      this.isAttacking = false;
      this.playIdle();
      this.scene.onPlayerAttackEnd?.();
    };

    const slash = KaelCombat.getMeleeSlashPoint(this);
    this.facing = slash.forward;
    GameAudio?.swordSlashHeavy?.();
    this.scene.playAttackSlash?.(slash.x, slash.y, slash.forward);

    this.sprite.setFlipX(this.facing < 0);
    if (this.scene.anims.exists("kael_attack")) {
      this.sprite.play("kael_attack");
      this.sprite.once("animationcomplete", finish);
      this.scene.time.delayedCall(750, finish);
    } else {
      finish();
    }
  }

  trySpecial() {
    if (this.isAttacking || this.isUsingSpecial || this.scene.introPlaying) return;
    if (this.specialCooldown > 0) return;
    this.faceNearestFoe();
    this.isUsingSpecial = true;
    this.hasUsedSpecial = true;
    this.specialCooldown = 1200;
    this.scene.onPlayerAttackStart?.();

    const slash = KaelCombat.getMeleeSlashPoint(this);
    this.facing = slash.forward;
    GameAudio?.spellCast?.();
    if (this.scene.playSpecialVfx) {
      this.scene.playSpecialVfx(slash.x, slash.y, slash.forward);
    } else {
      CombatVfx?.specialBurst?.(this.scene, fxX, fxY, this.facing);
    }

    const finish = () => {
      this.isUsingSpecial = false;
      this.playIdle();
      this.scene.onPlayerAttackEnd?.();
    };

    if (this.scene.anims.exists("kael_attack")) {
      this.sprite.play("kael_attack");
    }
    this.scene.time.delayedCall(500, finish);
  }

  respawn(x) {
    this.sprite.x = x;
    this.vy = 0;
    this.onGround = true;
    this.isAttacking = false;
    this.isUsingSpecial = false;
    this.playIdle();
  }
}
