/**
 * Jefe trío compartido (hadas, elfos, trolls) — vida unificada y ataques.
 */
const TrioBossController = {
  HITS_TO_DIZZY: 30,
  DIZZY_MS: 4200,
  ATTACK_INTERVAL_MS: 2600,

  cfg(scene) {
    return scene.campaignCfg?.boss ?? CampaignLevels.get(scene.levelId ?? 1).boss;
  },

  isGroundBoss(scene) {
    return this.cfg(scene).flying === false;
  },

  /** Altura inicial de jefes voladores (hadas). Valores menores = más bajas. */
  flyBossSpawnY(scene, slot) {
    const cfg = this.cfg(scene);
    const footY = scene.feetLineY ?? 500;
    const off = slot.center
      ? (cfg.flySpawnCenter ?? 55)
      : (cfg.flySpawnSide ?? 42);
    return footY - off;
  },

  /** Base de pies en suelo (fija al spawn; no sigue saltos de Kael). */
  bossFeetBaseY(scene) {
    if (scene.bossGroundFeetY != null) return scene.bossGroundFeetY;
    return scene.sharedGroundFeetY ?? scene.feetLineY ?? KaelVisuals.getPlayFloorY(scene);
  },

  /** Nudge por tipo: trolls/minotauros -23, elfos -21. */
  groundFeetNudgeFor(scene, part) {
    const cfg = this.cfg(scene);
    const id = part?.enemyId ?? "";
    const kind = part?.def?.kind;
    if (id === "umbra") {
      return cfg.umbraFeetNudge ?? cfg.trollFeetNudge ?? -23;
    }
    if (kind === "troll" || id.startsWith("troll") || id.startsWith("minotaur") || id === "umbra") {
      return cfg.trollFeetNudge ?? -23;
    }
    return cfg.groundFeetNudge ?? -21;
  },

  groundBossFeetY(scene, part) {
    const nudge = part ? this.groundFeetNudgeFor(scene, part) : this.cfg(scene).groundFeetNudge ?? -21;
    return this.bossFeetBaseY(scene) + nudge;
  },

  alignGroundBossFeet(scene) {
    if (this.cfg(scene).flying !== false) return;
    const b = scene.trioBoss ?? scene.fairyBoss;
    b?.parts?.forEach((p) => {
      if (p.defeated || !p.sprite?.active || p._leapBusy) return;
      const fy = this.groundBossFeetY(scene, p);
      p.bossHomeY = fy;
      p.sprite.y = fy;
      p.syncLabel?.();
    });
  },

  lockBossGroundFeet(scene) {
    if (this.cfg(scene).flying !== false) return;
    scene.bossGroundFeetY = scene.sharedGroundFeetY ?? scene.feetLineY;
    this.alignGroundBossFeet(scene);
  },

  previewMinHeight(slot, groundBoss, scene) {
    const l4 = (scene?.levelId ?? 0) === 4;
    if (!groundBoss) return slot.center ? 420 : 360;
    if (l4) return slot.center ? 300 : 250;
    return slot.center ? 540 : 480;
  },

  previewMaxHeight(slot, groundBoss, scene) {
    const l4 = (scene?.levelId ?? 0) === 4;
    if (!groundBoss) return slot.center ? 500 : 440;
    if (l4) return slot.center ? 380 : 320;
    return slot.center ? 640 : 580;
  },

  playerFeetY(scene) {
    const p = scene.player?.sprite;
    return p?.active ? p.y : KaelVisuals.getPlayFloorY(scene);
  },

  hazardFloorY(scene) {
    return KaelVisuals.getPlayFloorY(scene);
  },

  hazardDepth() {
    return 48;
  },

  registerHazardGfx(scene, ...objects) {
    scene._hazardGfx = scene._hazardGfx ?? [];
    objects.forEach((o) => {
      if (o) scene._hazardGfx.push(o);
    });
  },

  clearHazardGfx(scene) {
    scene._hazardGfx?.forEach((o) => {
      if (o?.scene) scene.tweens.killTweensOf(o);
      o?.destroy?.();
    });
    scene._hazardGfx = [];
  },

  destroyHazardSet(scene, objects, extraTweens = []) {
    extraTweens.forEach((t) => {
      if (t?.isPlaying?.()) t.stop();
      t?.remove?.();
    });
    objects.forEach((o) => {
      if (!o) return;
      if (o.scene) scene.tweens.killTweensOf(o);
      o.destroy?.();
    });
    if (scene._hazardGfx) {
      scene._hazardGfx = scene._hazardGfx.filter((o) => o?.active);
    }
  },

  spawn(scene) {
    const bossCfg = this.cfg(scene);
    const portalX = scene.hordePortalX;
    const footY = scene.feetLineY;
    const maxHp = bossCfg.maxHp ?? 300;

    scene.trioBoss = scene.fairyBoss = {
      hp: maxHp,
      maxHp,
      hitsInPhase: 0,
      dizzyUntil: 0,
      nextAttackAt: scene.time.now + 1800,
      attackIndex: 0,
      phase2: false,
      phase3: false,
      parts: [],
    };

    const layout = bossCfg.layout ?? [];

    layout.forEach((slot, i) => {
      const e = new CampaignEnemy(scene, {
        enemyId: slot.id,
        x: portalX + (slot.x ?? 0),
        zoneId: 2,
        wave: "boss",
        scale: slot.scale ?? 1.2,
        moveSpeed: slot.moveSpeed ?? 140,
        attackMode: "bossPart",
        trioBossPart: true,
        fairyBossPart: true,
        isMainBoss: slot.center ?? false,
        projectileDamage: slot.center ? 9 : 7,
        projectileSpeed: slot.center ? 220 : 200,
      });
      const fly = bossCfg.flying !== false;
      const surfaceY = KaelVisuals.getGroundSurfaceY(scene);
      e.sprite.setOrigin(0.5, 1);
      e.bossHomeX = portalX + (slot.x ?? 0);
      e.bossHomeY = fly ? this.flyBossSpawnY(scene, slot) : this.groundBossFeetY(scene, e);
      e.floatPhase = i * 2.1;
      e.chaseOffsetX = slot.chaseOffsetX ?? 0;
      e.chaseOffsetY = fly ? (slot.chaseOffsetY ?? -120) : 0;
      e.flySpeed = fly ? (slot.flySpeed ?? 110) : 0;
      e.sprite.setAlpha(0);
      e.sprite.y = e.bossHomeY;
      e.sprite.setFlipX(true);
      scene.enemies.push(e);
      scene.trioBoss.parts.push(e);

      scene.tweens.add({
        targets: e.sprite,
        alpha: 1,
        duration: 450,
        delay: i * 200,
        ease: "Cubic.easeOut",
      });
    });

    this.createBossBar(scene, bossCfg);
    this.syncBar(scene);
    if (this.isGroundBoss(scene)) this.lockBossGroundFeet(scene);
    CampaignHud.setZone(bossCfg.hudTitle ?? "Jefe final", bossCfg.hudSubtitle ?? "Esquiva y dispara sin parar");
    CampaignHud.setStats(`Vida del trío: ${scene.trioBoss.hp} / ${scene.trioBoss.maxHp}`);
  },

  createBossBar(scene, bossCfg) {
    const { width, height } = scene.scale;
    const y = height - 56;
    const color = bossCfg.barColor ?? 0xcc66ff;
    scene.fairyBossBarBg = scene.add
      .rectangle(width / 2, y, 340, 22, 0x000000, 0.9)
      .setDepth(210)
      .setScrollFactor(0)
      .setStrokeStyle(3, 0xffd87a, 1);
    scene.fairyBossBarFill = scene.add
      .rectangle(width / 2 - 167, y, 334, 16, color, 1)
      .setDepth(211)
      .setOrigin(0, 0.5)
      .setScrollFactor(0);
    scene.fairyBossBarText = scene.add
      .text(width / 2, y, "", {
        fontFamily: '"Cinzel", serif',
        fontSize: "13px",
        color: "#fff",
        stroke: "#000",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(212)
      .setScrollFactor(0);
  },

  syncBar(scene) {
    const b = scene.trioBoss ?? scene.fairyBoss;
    const bossCfg = this.cfg(scene);
    if (!b || !scene.fairyBossBarFill) return;
    const pct = Math.max(0, b.hp / b.maxHp);
    scene.fairyBossBarFill.setSize(Math.max(4, 334 * pct), 16);
    const dizzy = scene.time.now < b.dizzyUntil;
    const label = bossCfg.barLabel ?? "Trío";
    scene.fairyBossBarText.setText(
      dizzy ? `¡ATURDIDOS! — ${Math.ceil(b.hp)} / ${b.maxHp}` : `${label} — ${Math.ceil(b.hp)} / ${b.maxHp}`
    );
    scene.fairyBossBarFill.setFillStyle(dizzy ? 0x88ffaa : bossCfg.barColor ?? 0xcc66ff);
  },

  damage(scene, amount = 1) {
    const b = scene.trioBoss ?? scene.fairyBoss;
    if (!b || b.hp <= 0) return false;

    b.hp -= amount;
    b.hitsInPhase += 1;

    b.parts.forEach((p) => {
      if (p.defeated) return;
      p.sprite.setTint(0xffaaaa);
      scene.time.delayedCall(80, () => p.sprite?.clearTint?.());
    });

    const pct = b.hp / b.maxHp;
    const bossCfg = this.cfg(scene);
    if (!b.phase2 && pct <= 0.66) {
      b.phase2 = true;
      scene.showBanner(bossCfg.phase2Banner ?? "¡FASE II!", 0xff8866);
      b.nextAttackAt = scene.time.now + 800;
    }
    if (!b.phase3 && pct <= 0.33) {
      b.phase3 = true;
      scene.showBanner(bossCfg.phase3Banner ?? "¡FASE III!", 0xff44aa);
      b.nextAttackAt = scene.time.now + 500;
    }

    if (b.hitsInPhase >= this.HITS_TO_DIZZY && scene.time.now >= b.dizzyUntil) {
      b.hitsInPhase = 0;
      b.dizzyUntil = scene.time.now + this.DIZZY_MS;
      scene.showBanner(this.cfg(scene).dizzyBanner ?? "¡EL TRÍO SE MAREA!", 0xa8f0ff);
      b.parts.forEach((p) => {
        p.stunnedMs = this.DIZZY_MS;
        p.playIdle();
      });
    }

    this.syncBar(scene);
    CampaignHud.setStats(`Trío: ${Math.ceil(b.hp)} / ${b.maxHp} HP`);

    if (b.hp <= 0) {
      this.defeat(scene);
      return true;
    }
    return false;
  },

  defeat(scene) {
    this.clearHazardGfx(scene);
    const b = scene.trioBoss ?? scene.fairyBoss;
    b.parts.forEach((p) => {
      if (!p.defeated) {
        p.defeated = true;
        p.playDie();
      }
    });
    scene.fairyBossBarText?.setText("¡DERROTADOS!");
    scene.time.delayedCall(1200, () => {
      scene.fairyBossBarBg?.destroy();
      scene.fairyBossBarFill?.destroy();
      scene.fairyBossBarText?.destroy();
      CampaignHorde.onBossDefeated(scene);
    });
  },

  update(scene, time, delta) {
    const b = scene.trioBoss ?? scene.fairyBoss;
    if (!b || b.hp <= 0) return;

    this.updateMovement(scene, time, delta);

    if (time >= b.dizzyUntil && time >= b.nextAttackAt) {
      this.pickAndRunAttack(scene);
      let interval = this.ATTACK_INTERVAL_MS;
      if (b.phase3) interval = 1900;
      else if (b.phase2) interval = 2200;
      b.nextAttackAt = time + interval;
    }

    this.syncBar(scene);
  },

  updateMovement(scene, time, delta) {
    const b = scene.trioBoss ?? scene.fairyBoss;
    const player = scene.player?.sprite;
    if (!player?.active) return;

    const dizzy = time < b.dizzyUntil;
    const dt = Math.min(delta / 1000, 0.05);
    const footY = scene.feetLineY;
    const px = player.x;
    const py = player.y;
    const phaseMul = b.phase3 ? 1.4 : b.phase2 ? 1.2 : 1;
    const minX = scene.spawnX + 100;
    const maxX = scene.hordePortalX + 100;
    const fly = this.cfg(scene).flying !== false;

    b.parts.forEach((p) => {
      if (p.defeated || !p.sprite?.active) return;

      p.facing = px >= p.sprite.x ? 1 : -1;
      p.sprite.setFlipX(p.facing < 0);

      const offX = p.chaseOffsetX ?? 0;
      const offY = p.chaseOffsetY ?? -120;
      let targetX;
      let targetY;

      if (dizzy) {
        targetX = p.bossHomeX;
        targetY = p.bossHomeY - (fly ? 70 : 0);
      } else if (!fly) {
        const distToPlayer = Math.abs(p.sprite.x - px);
        const close = distToPlayer < 280;
        const pull = dizzy ? 0 : close ? 0.38 : 0.78;
        targetX = px + (p.chaseOffsetX ?? 0) * pull;
        targetY = p.bossHomeY ?? this.groundBossFeetY(scene, p);
      } else if (p.state === "attack") {
        targetX = px + offX * 0.45;
        targetY = py + offY * 0.55;
      } else {
        const distToPlayer = Math.hypot(p.sprite.x - px, p.sprite.y - py);
        const close = distToPlayer < 260;
        const pull = close ? 0.28 : 0.62;
        targetX = px + offX * pull;
        targetY = py + offY * pull * 0.75;
      }

      targetX = Phaser.Math.Clamp(targetX, minX, maxX);
      if (fly) {
        const cfg = this.cfg(scene);
        const flyHigh = cfg.flyClampHigh ?? 185;
        const flyLow = cfg.flyClampLow ?? 14;
        targetY = Phaser.Math.Clamp(targetY, footY - flyHigh, footY - flyLow);
        targetY += Math.sin(time * 0.0055 + (p.floatPhase ?? 0)) * (dizzy ? 5 : 14);
      } else {
        targetY = p.bossHomeY ?? this.groundBossFeetY(scene, p);
      }

      const speedX = (dizzy ? 40 : p.moveSpeed ?? 130) * phaseMul;
      const speedY = (dizzy ? 35 : p.flySpeed ?? 110) * phaseMul;
      const maxStepX = speedX * dt;
      const maxStepY = speedY * dt;

      const dx = targetX - p.sprite.x;
      const dy = targetY - p.sprite.y;
      const dist = Math.hypot(dx, dy);
      const moving = dist > 6;

      if (moving) {
        const nx = dx / dist;
        const ny = dy / dist;
        p.sprite.x += nx * Math.min(Math.abs(dx), maxStepX);
        if (fly) p.sprite.y += ny * Math.min(Math.abs(dy), maxStepY);
        else p.sprite.y = targetY;
        if (p.state !== "attack") p.playWalk();
      } else if (p.state !== "attack") {
        p.playIdle();
      }

      p.syncLabel?.();
    });

  },

  pickAndRunAttack(scene) {
    const b = scene.trioBoss ?? scene.fairyBoss;
    const bossCfg = this.cfg(scene);
    const pools = bossCfg.attacks ?? {};
    let pool = pools.phase1;
    if (b.phase3 && pools.phase3?.length) pool = pools.phase3;
    else if (b.phase2 && pools.phase2?.length) pool = pools.phase2;
    if (!pool?.length) {
      pool = [
        "attackBoltSingle",
        "attackBoltVolley",
        "attackBoltFan",
        "attackDangerZone",
        "attackDangerSweep",
        "attackBoltRain",
      ];
    }
    const id = pool[b.attackIndex % pool.length];
    b.attackIndex += 1;
    if (typeof this[id] === "function") this[id](scene);
    const fly = bossCfg.flying !== false;
    if (fly && b.phase3 && Math.random() < 0.42) {
      scene.time.delayedCall(480, () => {
        const bb = scene.trioBoss ?? scene.fairyBoss;
        if (bb?.hp > 0) this.attackFairyMissile?.(scene) ?? this.attackBoltSingle(scene);
      });
    }
  },

  livingParts(scene) {
    const b = scene.trioBoss ?? scene.fairyBoss;
    return b?.parts?.filter((p) => !p.defeated) ?? [];
  },

  castFromPart(part, onCast) {
    if (!part || part.defeated || !part.sprite?.active) return;
    const key = EnemyLoader.attackKey(part.enemyId);
    part.state = "attack";
    if (part.scene.anims.exists(key)) {
      part.sprite.play(key);
    }
    part.scene.time.delayedCall(400, () => {
      if (part.scene.fairyTrioActive || part.scene.trioBoss) {
        GameAudio?.bossMissile?.();
      }
      onCast?.();
      if (!part.defeated) {
        part.state = "chase";
        part.playIdle();
      }
    });
  },

  attackBoltSingle(scene) {
    const parts = this.livingParts(scene);
    const p = Phaser.Utils.Array.GetRandom(parts);
    this.castFromPart(p, () => {
      EnemyProjectiles.spawnTelegraphedBolt(
        scene,
        p,
        p.projectileDamage ?? 8,
        p.projectileSpeed ?? 215
      );
    });
  },

  attackFairyMissile(scene) {
    const parts = this.livingParts(scene);
    const p = Phaser.Utils.Array.GetRandom(parts);
    const b = scene.trioBoss ?? scene.fairyBoss;
    const homing = b?.phase3 === true;
    this.castFromPart(p, () => {
      EnemyProjectiles.spawnTelegraphedBolt(
        scene,
        p,
        (p.projectileDamage ?? 8) + (homing ? 1 : 0),
        (p.projectileSpeed ?? 215) - (homing ? 15 : 0),
        { epic: true, homing, homingStrength: 0.32 }
      );
    });
  },

  attackFairyMissileStorm(scene) {
    const parts = this.livingParts(scene);
    scene.showBanner?.("¡TORMENTA DE MISILES!", 0xff66cc);
    parts.forEach((p, i) => {
      scene.time.delayedCall(i * 340, () => {
        if (p.defeated) return;
        this.castFromPart(p, () => {
          EnemyProjectiles.spawnTelegraphedBolt(scene, p, (p.projectileDamage ?? 8) + 2, 200, {
            epic: true,
            homing: true,
            homingStrength: 0.38,
          });
        });
      });
    });
  },

  attackFairyMeteor(scene) {
    const player = scene.player?.sprite;
    if (!player?.active) return;
    const p = this.livingParts(scene).find((x) => x.isMainBoss) ?? this.livingParts(scene)[0];
    this.castFromPart(p, () => {
      const theme = p?.elementTheme ?? ElementThemes.arcane;
      EnemyProjectiles.spawnSkyMeteor(scene, player.x, (p?.projectileDamage ?? 8) + 4, theme, {
        epic: true,
        groundY: this.hazardFloorY(scene),
      });
    });
  },

  attackBoltVolley(scene) {
    const parts = this.livingParts(scene);
    parts.forEach((p, i) => {
      scene.time.delayedCall(i * 280, () => {
        if (p.defeated) return;
        this.castFromPart(p, () => {
          EnemyProjectiles.spawnTelegraphedBolt(scene, p, p.projectileDamage ?? 7, p.projectileSpeed ?? 205);
        });
      });
    });
  },

  attackBoltFan(scene) {
    const center = this.livingParts(scene).find((p) => p.isMainBoss) ?? this.livingParts(scene)[0];
    if (!center) return;
    this.castFromPart(center, () => {
      const player = scene.player?.sprite;
      if (!player) return;
      const wand = KaelCombat.getWandTip(center);
      const theme = center.elementTheme ?? ElementThemes.arcane;
      const base = Math.atan2(player.y - wand.y, player.x - wand.x);
      [-0.4, -0.15, 0.15, 0.4].forEach((off, i) => {
        scene.time.delayedCall(i * 90, () => {
          EnemyProjectiles.spawnDirectedBolt(
            scene,
            wand.x,
            wand.y,
            theme,
            base + off,
            center.projectileDamage ?? 8,
            215,
            { scale: 1.35, hitRadius: 36 }
          );
        });
      });
      CombatVfx.sparkBurst(scene, wand.x, wand.y, 8, theme.particleTint);
    });
  },

  attackBoltRain(scene) {
    const parts = this.livingParts(scene);
    const p = parts.find((x) => x.isMainBoss) ?? parts[0];
    if (!p) return;
    this.castFromPart(p, () => {
      const player = scene.player?.sprite;
      if (!player) return;
      const theme = p.elementTheme ?? ElementThemes.arcane;
      for (let i = 0; i < 5; i++) {
        scene.time.delayedCall(i * 160, () => {
          const x = player.x + Phaser.Math.Between(-160, 160);
          const y = scene.feetLineY - Phaser.Math.Between(80, 200);
          EnemyProjectiles.spawnDirectedBolt(
            scene,
            x,
            y,
            theme,
            Math.atan2(player.y - y, player.x - x),
            7,
            200
          );
        });
      }
    });
  },

  attackDangerZone(scene) {
    this.spawnDangerZone(scene);
  },

  attackDangerSweep(scene) {
    const player = scene.player?.sprite;
    if (!player?.active) return;

    const parts = this.livingParts(scene);
    parts[0]?.playAttack?.();

    const floorY = this.hazardFloorY(scene);
    const zoneW = 200;
    let zoneX = player.x - 240;
    const endX = player.x + 240;
    const depth = this.hazardDepth();

    const warn = scene.add
      .rectangle(zoneX, floorY, zoneW, 52, 0xff2200, 0.58)
      .setDepth(depth)
      .setStrokeStyle(4, 0xffaa44, 1);

    const ring = scene.add
      .ellipse(zoneX, floorY, zoneW * 0.92, 46, 0xff4400, 0)
      .setDepth(depth - 1)
      .setStrokeStyle(3, 0xff6644, 0.9);

    this.registerHazardGfx(scene, warn, ring);

    const moveTween = scene.tweens.add({
      targets: [warn, ring],
      x: endX,
      duration: 1300,
      ease: "Sine.easeInOut",
      onUpdate: () => {
        if (warn?.active) zoneX = warn.x;
        else if (ring?.active) zoneX = ring.x;
      },
    });

    scene.time.delayedCall(1320, () => {
      const px = player.x;
      const py = player.y;
      if (Math.abs(px - zoneX) < zoneW / 2 + 45 && Math.abs(py - floorY) < 70) {
        scene.takePlayerDamage?.(12);
        scene.cameras.main.shake(90, 0.01);
        CombatVfx.sparkBurst(scene, zoneX, floorY - 20, 8, 0xff4422);
      }
      this.destroyHazardSet(scene, [warn, ring], [moveTween]);
    });
  },

  spawnDangerZone(scene, opts = {}) {
    const b = scene.trioBoss ?? scene.fairyBoss;
    if (scene.time.now < b.dizzyUntil) return;

    const player = scene.player?.sprite;
    if (!player?.active) return;

    const parts = this.livingParts(scene);
    const attacker = parts.length ? Phaser.Utils.Array.GetRandom(parts) : null;
    attacker?.playAttack?.();

    const floorY = opts.floorY ?? this.hazardFloorY(scene);
    const zoneW = opts.width ?? Phaser.Math.Between(160, 240);
    const zoneX = Phaser.Math.Clamp(
      opts.x ?? player.x + Phaser.Math.Between(-80, 80),
      scene.spawnX + 80,
      scene.hordePortalX + 80
    );
    const depth = this.hazardDepth();
    const delay = opts.delayMs ?? 1100;
    const dmg = opts.damage ?? 14;
    const gfx = [];

    const warn = scene.add
      .ellipse(zoneX, floorY, zoneW, 54, 0xff2200, 0.62)
      .setDepth(depth)
      .setStrokeStyle(4, 0xffcc44, 1);
    gfx.push(warn);

    const inner = scene.add
      .ellipse(zoneX, floorY, zoneW * 0.52, 30, 0xff4400, 0.4)
      .setDepth(depth + 1)
      .setBlendMode(Phaser.BlendModes.ADD);
    gfx.push(inner);

    const warnLabel = scene.add
      .text(zoneX, floorY - 42, opts.label ?? "¡ESQUIVA!", {
        fontFamily: '"Cinzel", serif',
        fontSize: opts.labelSize ?? "17px",
        color: "#ffaa66",
        stroke: "#000",
        strokeThickness: 6,
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setDepth(depth + 2);
    gfx.push(warnLabel);

    this.registerHazardGfx(scene, ...gfx);

    const pulseTween = scene.tweens.add({
      targets: [warn, inner],
      scaleX: { from: 0.55, to: 1.1 },
      scaleY: { from: 0.55, to: 1.1 },
      alpha: { from: 0.35, to: 0.92 },
      duration: 280,
      yoyo: true,
      repeat: 4,
    });

    const finish = () => {
      this.destroyHazardSet(scene, gfx, [pulseTween]);
    };

    scene.time.delayedCall(delay, () => {
      const px = player.x;
      const py = player.y;
      if (Math.abs(px - zoneX) < zoneW / 2 + 40 && Math.abs(py - floorY) < 72) {
        scene.takePlayerDamage?.(dmg);
        scene.cameras.main.shake(120, 0.012);
        CombatVfx.sparkBurst(scene, zoneX, floorY - 18, 10, 0xff5533);
        CombatVfx.playAnim(scene, zoneX, floorY - 28, "explosion_big", 0.7, false, 0xff4422);
      }
      if (warn.active) {
        warn.setFillStyle(0xff0000, 0.9);
        inner.setFillStyle(0xff2200, 0.75);
      }
      scene.time.delayedCall(220, finish);
    });

    scene.time.delayedCall(delay + 600, finish);
  },

  attackArrowBarrage(scene) {
    this.attackElfBarrage(scene);
  },

  attackElfArrowFan(scene) {
    const parts = this.livingParts(scene);
    scene.showBanner?.("¡FLECHAS!", 0x88ffaa);
    parts.forEach((p, i) => {
      scene.time.delayedCall(i * 200, () => {
        if (p.defeated) return;
        this.castFromPart(p, () => {
          [-0.22, 0, 0.22].forEach((spread, j) => {
            scene.time.delayedCall(j * 70, () => {
              EnemyProjectiles.spawnArrowBolt(
                scene,
                p,
                (p.projectileDamage ?? 7) + 1,
                295,
                spread
              );
            });
          });
        });
      });
    });
  },

  attackElfBarrage(scene) {
    const parts = this.livingParts(scene);
    parts.forEach((p, i) => {
      scene.time.delayedCall(i * 160, () => {
        if (p.defeated) return;
        this.castFromPart(p, () => {
          EnemyProjectiles.spawnArrowBolt(scene, p, (p.projectileDamage ?? 7) + 2, 310, 0);
        });
      });
    });
  },

  attackElfRain(scene) {
    const player = scene.player?.sprite;
    if (!player?.active) return;
    const parts = this.livingParts(scene);
    scene.showBanner?.("¡LLUVIA DE FLECHAS!", 0xa8ffcc);
    for (let i = 0; i < 5; i++) {
      scene.time.delayedCall(i * 220, () => {
        const x = player.x + Phaser.Math.Between(-200, 200);
        const floorY = this.hazardFloorY(scene);
        const warn = scene.add
          .circle(x, floorY, 40, 0x44ff88, 0.48)
          .setDepth(this.hazardDepth())
          .setStrokeStyle(3, 0xaaffcc, 1);
        this.registerHazardGfx(scene, warn);
        const tw = scene.tweens.add({
          targets: warn,
          scale: { from: 0.5, to: 1.2 },
          alpha: { from: 0.3, to: 0.85 },
          duration: 260,
          yoyo: true,
          repeat: 2,
        });
        scene.time.delayedCall(700, () => {
          this.destroyHazardSet(scene, [warn], [tw]);
          const fromY = floorY - 380;
          const theme = ElementThemes.ice;
          const angle = Math.PI / 2 + Phaser.Math.FloatBetween(-0.15, 0.15);
          EnemyProjectiles.spawnDirectedBolt(scene, x, fromY, theme, angle, 9, 340, {
            scale: 1.4,
            hitRadius: 34,
          });
          if (Math.abs(player.x - x) < 48 && Math.abs(player.y - floorY) < 68) {
            scene.takePlayerDamage?.(8);
          }
        });
      });
    }
    parts[0]?.playAttack?.();
  },

  attackElfTrapLine(scene) {
    const player = scene.player?.sprite;
    if (!player?.active) return;
    const baseX = Phaser.Math.Clamp(player.x, scene.spawnX + 120, scene.hordePortalX - 80);
    [-140, 0, 140].forEach((off, i) => {
      scene.time.delayedCall(i * 380, () => {
        this.spawnDangerZone(scene, {
          x: baseX + off,
          width: 150,
          label: "¡TRAMPA!",
          delayMs: 950,
          damage: 12,
        });
      });
    });
  },

  attackElfPinwheel(scene) {
    const center = this.livingParts(scene).find((p) => p.isMainBoss) ?? this.livingParts(scene)[0];
    if (!center) return;
    this.castFromPart(center, () => {
      const muzzle = KaelCombat.getWandTip(center);
      const theme = center.elementTheme ?? ElementThemes.arcane;
      for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 * i) / 8;
        scene.time.delayedCall(i * 55, () => {
          EnemyProjectiles.spawnDirectedBolt(scene, muzzle.x, muzzle.y, theme, angle, 8, 240, {
            scale: 1.25,
            hitRadius: 32,
          });
        });
      }
      CombatVfx.sparkBurst(scene, muzzle.x, muzzle.y, 12, theme.particleTint);
    });
  },

  attackElfSpiritVolley(scene) {
    const player = scene.player?.sprite;
    if (!player?.active) return;
    scene.showBanner?.("¡ESPÍRITUS DEL BOSQUE!", 0x66dd99);
    for (let i = 0; i < 4; i++) {
      scene.time.delayedCall(i * 500, () => {
        this.spawnDangerZone(scene, {
          x: player.x + Phaser.Math.Between(-100, 100),
          width: Phaser.Math.Between(170, 220),
          label: "¡CORRE!",
          delayMs: 1000,
          damage: 15,
        });
      });
    }
  },

  _clampLeapX(scene, x) {
    return Phaser.Math.Clamp(x, scene.spawnX + 100, scene.hordePortalX - 70);
  },

  /** Tras el salto el troll queda donde cayó (no vuelve al punto de spawn). */
  _anchorTrollAt(part, landX, landY) {
    if (!part?.sprite?.active) return;
    part.sprite.setPosition(landX, landY);
    part.bossHomeX = landX;
    part.bossHomeY = landY;
    part._leapBusy = false;
    part.playIdle?.();
    part.syncLabel?.();
  },

  _makeLeapTelegraph(scene, landX, floorY, radius, labelText) {
    const depth = this.hazardDepth();
    const gfx = [];
    const warn = scene.add
      .ellipse(landX, floorY, radius * 1.7, radius * 0.88, 0xff2200, 0.65)
      .setDepth(depth)
      .setStrokeStyle(5, 0xff6622, 1);
    gfx.push(warn);

    const jumpLabel = scene.add
      .text(landX, floorY - 48, labelText ?? "¡SALTA!", {
        fontFamily: '"Cinzel Decorative", serif',
        fontSize: "20px",
        color: "#ff5533",
        stroke: "#000",
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(depth + 2);
    gfx.push(jumpLabel);

    const pulseTween = scene.tweens.add({
      targets: warn,
      scaleX: { from: 0.45, to: 1.15 },
      scaleY: { from: 0.45, to: 1.15 },
      alpha: { from: 0.4, to: 0.95 },
      duration: 320,
      yoyo: true,
      repeat: 3,
    });

    this.registerHazardGfx(scene, ...gfx);
    return { gfx, pulseTween, warn };
  },

  _executeTrollJump(scene, part, landX, landY, radius = 100) {
    if (!part?.sprite?.active || part.defeated) return;

    part._leapBusy = true;
    part.playAttack?.();
    const startY = part.sprite.y;
    const peakY = startY - 200;

    scene.tweens.add({
      targets: part.sprite,
      y: peakY,
      duration: 320,
      ease: "Quad.easeOut",
      onComplete: () => {
        if (!part.sprite?.active || part.defeated) {
          part._leapBusy = false;
          return;
        }
        scene.tweens.add({
          targets: part.sprite,
          x: landX,
          y: landY,
          duration: 400,
          ease: "Quad.easeIn",
          onComplete: () => {
            this._anchorTrollAt(part, landX, landY);
            GameAudio?.trollLand?.();
            CombatVfx.portalBurst(scene, landX, landY - 18);
            CombatVfx.playAnim(scene, landX, landY - 28, "explosion_big", 1, false, 0x886644);
            scene.cameras.main.shake(200, 0.016);
            const pl = scene.player?.sprite;
            if (
              pl?.active &&
              Math.abs(pl.x - landX) < radius + 25 &&
              Math.abs(pl.y - landY) < 75
            ) {
              scene.takePlayerDamage?.(18);
            }
          },
        });
      },
    });
  },

  /** Un solo troll salta hacia Kael. */
  attackTrollLeap(scene) {
    const player = scene.player?.sprite;
    if (!player?.active) return;
    const attacker = Phaser.Utils.Array.GetRandom(this.livingParts(scene));
    if (!attacker?.sprite?.active || attacker._leapBusy) return;

    const feetY = this.groundBossFeetY(scene, attacker);
    const landX = this._clampLeapX(scene, player.x + Phaser.Math.Between(-80, 80));
    const radius = 100;
    const { gfx, pulseTween } = this._makeLeapTelegraph(scene, landX, feetY, radius);

    const cleanup = () => this.destroyHazardSet(scene, gfx, [pulseTween]);

    scene.time.delayedCall(1000, () => {
      cleanup();
      if (!attacker.sprite?.active || attacker.defeated) return;
      this._executeTrollJump(scene, attacker, landX, feetY, radius);
    });
    scene.time.delayedCall(2200, cleanup);
  },

  /** Los 3 trolls saltan a la vez hacia lados distintos alrededor de Kael. */
  attackTrollCoordinatedLeap(scene) {
    const player = scene.player?.sprite;
    if (!player?.active) return;

    const parts = this.livingParts(scene).filter((p) => !p._leapBusy);
    if (!parts.length) return;

    scene.showBanner?.("¡TRES SALTOS!", 0xff8844);
    const px = player.x;
    const offsets = [-220, 0, 220];
    const radius = 95;
    const leaps = parts.slice(0, 3).map((part, i) => ({
      part,
      landX: this._clampLeapX(scene, px + (offsets[i] ?? offsets[0])),
      landY: this.groundBossFeetY(scene, part),
    }));

    const allGfx = [];
    const allTweens = [];

    leaps.forEach(({ landX, landY }, idx) => {
      const { gfx, pulseTween } = this._makeLeapTelegraph(
        scene,
        landX,
        landY,
        radius,
        idx === 1 ? "¡SALTA!" : ""
      );
      allGfx.push(...gfx);
      allTweens.push(pulseTween);
    });

    const cleanup = () => this.destroyHazardSet(scene, allGfx, allTweens);

    scene.time.delayedCall(1050, () => {
      cleanup();
      leaps.forEach(({ part, landX, landY }) => {
        if (part.defeated || !part.sprite?.active) return;
        this._executeTrollJump(scene, part, landX, landY, radius);
      });
    });
    scene.time.delayedCall(2400, cleanup);
  },

  attackTrollTripleLeap(scene) {
    this.attackTrollCoordinatedLeap(scene);
  },

  /** Los tres lanzan rocas / armas hacia Kael (ataque a distancia). */
  attackTrollMissileVolley(scene) {
    const parts = this.livingParts(scene);
    if (!parts.length) return;
    scene.showBanner?.("¡PROYECTILES TROLL!", 0xccaa88);
    parts.forEach((p, i) => {
      scene.time.delayedCall(i * 140, () => {
        if (p.defeated) return;
        this.attackTrollAxeThrow(scene, p);
      });
    });
  },

  attackTrollRampage(scene) {
    const player = scene.player?.sprite;
    if (!player?.active) return;
    scene.showBanner?.("¡FURIA TROLL!", 0xaa8866);
    this.livingParts(scene).forEach((p, i) => {
      scene.time.delayedCall(i * 400, () => {
        if (p.defeated) return;
        this.spawnDangerZone(scene, {
          x: player.x + Phaser.Math.Between(-180, 180),
          width: 200,
          label: "¡APARTA!",
          delayMs: 850,
          damage: 14,
        });
      });
    });
    scene.time.delayedCall(500, () => this.attackTrollMissileVolley(scene));
  },

  attackTrollAxeThrow(scene, forcedPart = null) {
    const parts = this.livingParts(scene);
    const p = forcedPart ?? Phaser.Utils.Array.GetRandom(parts);
    if (!p?.sprite?.active) return;
    const player = scene.player?.sprite;
    if (!player?.active) return;

    this.castFromPart(p, () => {
      const muzzle = KaelCombat.getWandTip(p);
      const theme = p.elementTheme ?? ElementThemes.fire;
      const target = KaelCombat.getBodyCenter(scene.player);
      const angle = Math.atan2(target.y - muzzle.y, target.x - muzzle.x);

      const rock = scene.add
        .ellipse(muzzle.x, muzzle.y, 44, 36, 0x665544, 1)
        .setDepth(56)
        .setStrokeStyle(3, 0x998866, 1)
        .setRotation(angle);

      scene.tweens.add({
        targets: rock,
        x: target.x,
        y: target.y,
        duration: 480,
        ease: "Quad.easeIn",
        onComplete: () => {
          CombatVfx.portalBurst(scene, target.x, target.y, 0.6);
          CombatVfx.sparkBurst(scene, target.x, target.y, 6, 0xaa8866);
          if (Phaser.Math.Distance.Between(target.x, target.y, player.x, player.y) < 55) {
            scene.takePlayerDamage?.(11);
          }
          rock.destroy();
        },
      });
    });
  },

  attackGroundSlam(scene) {
    const player = scene.player?.sprite;
    if (!player?.active) return;
    const parts = this.livingParts(scene);
    const attacker = parts.find((p) => p.isMainBoss) ?? parts[0];
    if (!attacker) return;

    this.castFromPart(attacker, () => {
      const zoneX = Phaser.Math.Clamp(player.x, scene.spawnX + 80, scene.hordePortalX + 80);
      this.spawnDangerZone(scene, {
        x: zoneX,
        width: 210,
        label: "¡GOLPE!",
        labelSize: "18px",
        delayMs: 950,
        damage: 16,
      });
    });
  },

  attackMeleeLunge(scene) {
    const player = scene.player?.sprite;
    if (!player?.active) return;
    const attacker = this.livingParts(scene).find((p) => p.isMainBoss) ?? this.livingParts(scene)[0];
    if (!attacker) return;

    const floorY = this.hazardFloorY(scene);
    const startX = attacker.sprite.x;
    const endX = Phaser.Math.Clamp(player.x, scene.spawnX + 60, scene.hordePortalX + 60);
    const dir = endX >= startX ? 1 : -1;
    const zoneW = 140;

    attacker.playAttack?.();
    const warn = scene.add
      .rectangle(startX, floorY, zoneW, 50, 0xff4400, 0.58)
      .setDepth(this.hazardDepth())
      .setOrigin(dir > 0 ? 0 : 1, 0.5)
      .setStrokeStyle(4, 0xffaa44, 1);
    this.registerHazardGfx(scene, warn);

    const moveTween = scene.tweens.add({
      targets: warn,
      x: endX,
      duration: 1100,
      ease: "Quad.easeIn",
    });

    scene.time.delayedCall(1120, () => {
      const cx = endX + (dir > 0 ? zoneW / 2 : -zoneW / 2);
      if (Math.abs(player.x - cx) < zoneW / 2 + 32 && Math.abs(player.y - floorY) < 68) {
        scene.takePlayerDamage?.(13);
        scene.cameras.main.shake(80, 0.008);
      }
      this.destroyHazardSet(scene, [warn], [moveTween]);
    });
  },

  destroy(scene) {
    scene.fairyBossBarBg?.destroy();
    scene.fairyBossBarFill?.destroy();
    scene.fairyBossBarText?.destroy();
    scene.trioBoss = null;
    scene.fairyBoss = null;
  },
};

/** Alias compatibilidad */
const FairyBossController = TrioBossController;
