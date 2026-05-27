/**
 * Kael — control del jugador (plataformas + combate básico).
 */
class PlayerKael {
  constructor(scene, x, y, options = {}) {
    this.scene = scene;
    this.manualFloor = options.manualFloor === true;
    this.floorY = options.floorY ?? y;
    this.gravity = options.gravity ?? 1100;

    this.facing = 1;
    this.onGround = true;
    this.coyoteMs = 0;
    this.isAttacking = false;
    this.isUsingSpecial = false;
    this.hasJumped = false;
    this.hasAttacked = false;
    this.hasUsedSpecial = false;
    this.moveAxis = 0;
    this.specialCooldown = 0;
    this.airAnimLocked = false;

    const startY = this.manualFloor ? this.floorY : y;

    this.sprite = scene.physics.add
      .sprite(x, startY, "kael_idle_0")
      .setScale(1)
      .setOrigin(0.5, this.manualFloor ? 1 : 0.58)
      .setDepth(40)
      .setDragX(900)
      .setMaxVelocity(320, 900);

    const body = this.sprite.body;
    if (body) {
      body.setSize(42, 58, true);
      body.setOffset(14, this.manualFloor ? 4 : 8);
      body.setCollideWorldBounds(true, true, true, false);

      if (this.manualFloor) {
        body.setAllowGravity(false);
        body.setGravityY(0);
        body.setVelocity(0, 0);
      }
    }

    this.playIdle();

    this.attackHitbox = scene.add
      .rectangle(0, 0, 52, 40, 0xffffff, 0)
      .setDepth(41);
    scene.physics.add.existing(this.attackHitbox, false);
    this.attackHitbox.body.setAllowGravity(false);
    this.attackHitbox.setActive(false).setVisible(false);

    this.keys = scene.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      up: Phaser.Input.Keyboard.KeyCodes.UP,
      down: Phaser.Input.Keyboard.KeyCodes.DOWN,
      a: Phaser.Input.Keyboard.KeyCodes.A,
      d: Phaser.Input.Keyboard.KeyCodes.D,
      w: Phaser.Input.Keyboard.KeyCodes.W,
      s: Phaser.Input.Keyboard.KeyCodes.S,
      jump: Phaser.Input.Keyboard.KeyCodes.SPACE,
      attack: Phaser.Input.Keyboard.KeyCodes.J,
      special: Phaser.Input.Keyboard.KeyCodes.K,
    });
  }

  get x() {
    return this.sprite.x;
  }

  get y() {
    return this.sprite.y;
  }

  playIdle() {
    if (this.scene.anims.exists("kael_idle")) {
      this.sprite.play("kael_idle", true);
    } else {
      this.sprite.setTexture("kael_idle_0");
    }
    this.airAnimLocked = false;
  }

  playJump() {
    if (this.scene.anims.exists("kael_jump")) {
      this.sprite.play("kael_jump", true);
    } else {
      this.sprite.setTexture("kael_jump_0");
    }
    this.airAnimLocked = true;
  }

  applyManualFloor(delta) {
    const body = this.sprite.body;
    const floor = this.floorY;

    if (this.sprite.y < floor - 1 || body.velocity.y < -10) {
      this.onGround = false;
      body.velocity.y += this.gravity * (delta / 1000);
      if (body.velocity.y > 720) body.velocity.y = 720;
    }

    if (this.sprite.y >= floor - 2 && body.velocity.y >= 0) {
      this.sprite.y = floor;
      body.setVelocityY(0);
      this.onGround = true;
      this.coyoteMs = 130;
      this.airAnimLocked = false;
    }
  }

  update(time, delta) {
    if (!this.sprite.active) return;

    const body = this.sprite.body;

    if (this.manualFloor) {
      this.applyManualFloor(delta);
    } else {
      this.onGround = body.blocked.down || body.touching.down;
      if (this.onGround) {
        this.coyoteMs = 130;
        this.airAnimLocked = false;
      } else {
        this.coyoteMs = Math.max(0, this.coyoteMs - delta);
      }
    }

    if (this.onGround) {
      this.coyoteMs = 130;
    } else if (!this.manualFloor) {
      this.coyoteMs = Math.max(0, this.coyoteMs - delta);
    }

    if (this.specialCooldown > 0) {
      this.specialCooldown -= delta;
    }

    if (this.isAttacking || this.isUsingSpecial) {
      body.setVelocityX(0);
      this.syncHitbox();
      return;
    }

    const jumpPressed =
      Phaser.Input.Keyboard.JustDown(this.keys.jump) ||
      Phaser.Input.Keyboard.JustDown(this.keys.up) ||
      Phaser.Input.Keyboard.JustDown(this.keys.w);

    if (jumpPressed && (this.onGround || this.coyoteMs > 0)) {
      body.setVelocityY(-500);
      this.hasJumped = true;
      this.coyoteMs = 0;
      this.onGround = false;
      this.playJump();
    }

    this.moveAxis = 0;
    if (this.keys.left.isDown || this.keys.a.isDown) {
      this.moveAxis = -1;
      this.facing = -1;
    } else if (this.keys.right.isDown || this.keys.d.isDown) {
      this.moveAxis = 1;
      this.facing = 1;
    }

    body.setVelocityX(this.moveAxis * 260);
    this.sprite.setFlipX(this.facing < 0);

    const minX = 40;
    const maxX = (this.scene.WORLD_WIDTH ?? 3200) - 40;
    if (this.sprite.x < minX) {
      this.sprite.x = minX;
      body.setVelocityX(0);
    } else if (this.sprite.x > maxX) {
      this.sprite.x = maxX;
      body.setVelocityX(0);
    }

    this.updateAirAnim(body);

    if (Phaser.Input.Keyboard.JustDown(this.keys.attack)) {
      this.tryAttack();
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.special) && this.specialCooldown <= 0) {
      this.trySpecial();
    }

    this.syncHitbox();
  }

  updateAirAnim(body) {
    if (this.isAttacking || this.isUsingSpecial) return;

    if (this.onGround && body.velocity.y >= -20) {
      if (this.sprite.anims.currentAnim?.key !== "kael_idle") {
        this.playIdle();
      }
      return;
    }

    if (!this.onGround) {
      if (body.velocity.y < -30) {
        if (this.sprite.anims.currentAnim?.key !== "kael_jump") {
          this.playJump();
        }
      } else if (body.velocity.y > 40 && !this.airAnimLocked) {
        if (this.scene.textures.exists("kael_jump_5")) {
          this.sprite.setTexture("kael_jump_5");
        }
        this.sprite.anims.stop();
        this.airAnimLocked = true;
      }
    }
  }

  tryAttack() {
    if (this.isAttacking || this.isUsingSpecial) return;
    this.isAttacking = true;
    this.sprite.play("kael_attack");
    this.hasAttacked = true;
    this.attackHitbox.setActive(true);

    this.sprite.once("animationcomplete", () => {
      this.isAttacking = false;
      this.attackHitbox.setActive(false);
      this.playIdle();
    });
  }

  trySpecial() {
    if (this.isAttacking || this.isUsingSpecial) return;
    this.isUsingSpecial = true;
    this.hasUsedSpecial = true;
    this.specialCooldown = 2200;
    this.sprite.play("kael_attack");

    const fxX = this.sprite.x + this.facing * 55;
    const fxY = this.sprite.y - this.sprite.displayHeight * 0.55;
    this.scene.playVfxAt?.(fxX, fxY, "priest_burst", 1.1);
    this.scene.playVfxAt?.(fxX, fxY, "lightning_hit", 0.85);

    this.scene.time.delayedCall(420, () => {
      this.isUsingSpecial = false;
      this.playIdle();
    });
  }

  syncHitbox() {
    if (!this.attackHitbox.active) return;
    const off = this.facing * 38;
    const h = this.sprite.displayHeight;
    this.attackHitbox.setPosition(
      this.sprite.x + off,
      this.sprite.y - h * 0.55
    );
  }

  respawn(x) {
    this.sprite.setPosition(x, this.floorY);
    this.sprite.body.setVelocity(0, 0);
    this.isAttacking = false;
    this.isUsingSpecial = false;
    this.onGround = true;
    this.coyoteMs = 130;
    this.airAnimLocked = false;
    this.playIdle();
  }
}
