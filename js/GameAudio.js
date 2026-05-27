/**
 * Audio — SOLO WAV locales.
 */
const GameAudio = {
  unlocked: false,
  settings: {
    muteMusic: false,
    muteSfx: false,
  },
  samples: {},
  music: {
    menu: null,
    level1: null,
    level2: null,
    level3: null,
    level4: null,
    _current: null,
    _kind: null,
  },
  _portalCooldownUntil: 0,
  game: null,
  _musicContext: null,

  CATALOG: {
    bolt: "shot_local",
  },

  init() {
    this.loadSettings();
  },

  loadSettings() {
    try {
      this.settings.muteMusic = localStorage.getItem("umbra_mute_music") === "1";
      this.settings.muteSfx = localStorage.getItem("umbra_mute_sfx") === "1";
    } catch (e) {
      /* ignore */
    }
  },

  saveSettings() {
    try {
      localStorage.setItem("umbra_mute_music", this.settings.muteMusic ? "1" : "0");
      localStorage.setItem("umbra_mute_sfx", this.settings.muteSfx ? "1" : "0");
    } catch (e) {
      /* ignore */
    }
  },

  isMusicMuted() {
    return !!this.settings.muteMusic;
  },

  isSfxMuted() {
    return !!this.settings.muteSfx;
  },

  setMuteMusic(muted) {
    this.settings.muteMusic = !!muted;
    this.saveSettings();
    this.music.menu && (this.music.menu.muted = this.settings.muteMusic);
    this.music.level1 && (this.music.level1.muted = this.settings.muteMusic);
    this.music.level2 && (this.music.level2.muted = this.settings.muteMusic);
    this.music.level3 && (this.music.level3.muted = this.settings.muteMusic);
    this.music.level4 && (this.music.level4.muted = this.settings.muteMusic);
    if (this.settings.muteMusic) {
      this.stopMusic();
      return;
    }
    this.unlock();
    this.resumeContextMusic(true);
  },

  setMuteSfx(muted) {
    this.settings.muteSfx = !!muted;
    this.saveSettings();
  },

  toggleMuteMusic() {
    this.setMuteMusic(!this.settings.muteMusic);
  },

  toggleMuteSfx() {
    this.setMuteSfx(!this.settings.muteSfx);
  },

  attachGame(game) {
    this.game = game ?? null;
  },

  resumeContextMusic(force = false) {
    if (!this._ready() || this.settings.muteMusic) return;

    const menu = document.getElementById("main-menu");
    if (menu?.classList.contains("is-visible")) {
      this.startMenuMusic(true);
      return;
    }

    const hub = document.getElementById("game-hub");
    if (hub?.classList.contains("is-visible")) {
      if (this.settings.muteMusic) this.stopMusic();
      return;
    }

    const scene = this.game?.scene?.getScene?.("Level1Scene");
    if (scene?.sys?.isActive?.() && scene.levelId) {
      this.startLevelMusic(scene.levelId, true);
      return;
    }

    if (this._musicContext?.kind === "menu") {
      this.startMenuMusic(true);
    } else if (this._musicContext?.kind === "level" && this._musicContext.levelId) {
      this.startLevelMusic(this._musicContext.levelId, true);
    } else if (force) {
      this.startMenuMusic(true);
    }
  },

  settingsPanelHtml() {
    const m = this.isMusicMuted();
    const s = this.isSfxMuted();
    return `
      <p class="menu-panel__lead">Audio del juego</p>
      <div class="menu-panel__audio-toggles">
        <button type="button" class="menu-audio-toggle" data-audio-toggle="music">
          Música de fondo: <strong>${m ? "APAGADA" : "ENCENDIDA"}</strong>
        </button>
        <button type="button" class="menu-audio-toggle" data-audio-toggle="sfx">
          Efectos de ataque: <strong>${s ? "APAGADOS" : "ENCENDIDOS"}</strong>
        </button>
      </div>
      <p class="menu-panel__note">La música de menú solo suena en el menú principal. Cada nivel usa su propia pista.</p>
    `;
  },

  bindSettingsPanel(container) {
    if (!container) return;
    container.querySelectorAll("[data-audio-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const kind = btn.dataset.audioToggle;
        if (kind === "music") this.toggleMuteMusic();
        else if (kind === "sfx") this.toggleMuteSfx();
        container.innerHTML = this.settingsPanelHtml();
        this.bindSettingsPanel(container);
        if (!this.settings.muteMusic) {
          this.unlock();
          this.resumeContextMusic(true);
        }
      });
    });
  },

  showSettingsPanel(title = "Opciones de audio") {
    const panel = document.getElementById("game-panel");
    const panelTitle = document.getElementById("game-panel-title");
    const panelBody = document.getElementById("game-panel-body");
    const panelClose = document.getElementById("game-panel-close");
    if (!panel || !panelBody) return;
    panelTitle.textContent = title;
    panelBody.innerHTML = this.settingsPanelHtml();
    this.bindSettingsPanel(panelBody);
    panel.removeAttribute("inert");
    panel.classList.add("is-open");
    panel.setAttribute("aria-hidden", "false");
    panelClose?.focus();
  },

  hideSettingsPanel() {
    const panel = document.getElementById("game-panel");
    const panelClose = document.getElementById("game-panel-close");
    if (!panel) return;
    panelClose?.blur();
    if (document.activeElement?.closest?.("#game-panel")) {
      document.activeElement.blur();
    }
    panel.classList.remove("is-open");
    panel.setAttribute("aria-hidden", "true");
    panel.setAttribute("inert", "");
    const scene = this.game?.scene?.getScene?.("Level1Scene");
    if (scene?.sys?.isActive?.() && scene.paused) {
      scene.game?.canvas?.focus?.();
    }
  },

  preload() {
    if (this._preloaded) return;
    this._preloaded = true;

    const menu = new Audio("assets/audio/music/menu.wav");
    menu.preload = "auto";
    menu.loop = true;
    menu.volume = 0.7;
    this.music.menu = menu;

    const l1 = new Audio("assets/audio/music/level1.wav");
    l1.preload = "auto";
    l1.loop = true;
    l1.volume = 0.6;
    this.music.level1 = l1;

    const l2 = new Audio("assets/audio/music/level2.wav");
    l2.preload = "auto";
    l2.loop = true;
    l2.volume = 0.6;
    this.music.level2 = l2;

    const l3 = new Audio("assets/audio/music/level3.mp3");
    l3.preload = "auto";
    l3.loop = true;
    l3.volume = 0.6;
    this.music.level3 = l3;

    const l4 = new Audio("assets/audio/music/level4.wav");
    l4.preload = "auto";
    l4.loop = true;
    l4.volume = 0.6;
    this.music.level4 = l4;

    const portal = new Audio("assets/audio/sfx/portal.wav");
    portal.preload = "auto";
    portal.volume = 0.85;
    this.samples.portal_local = portal;

    const shot = new Audio("assets/audio/sfx/disparos.wav");
    shot.preload = "auto";
    shot.volume = 0.95;
    this.samples.shot_local = shot;

    const sword = new Audio("assets/audio/sfx/sword.wav");
    sword.preload = "auto";
    sword.volume = 0.95;
    this.samples.sword_local = sword;

    const enemyShot = new Audio("assets/audio/sfx/enemy_shot.wav");
    enemyShot.preload = "auto";
    enemyShot.volume = 0.9;
    this.samples.enemy_shot_local = enemyShot;

    const bossMissile = new Audio("assets/audio/sfx/boss_missile.mp3");
    bossMissile.preload = "auto";
    bossMissile.volume = 0.88;
    this.samples.boss_missile_local = bossMissile;

    const trollLand = new Audio("assets/audio/sfx/troll_land.wav");
    trollLand.preload = "auto";
    trollLand.volume = 0.95;
    this.samples.troll_land_local = trollLand;

    const explosionEnemy = new Audio("assets/audio/sfx/explosion_enemy.wav");
    explosionEnemy.preload = "auto";
    explosionEnemy.volume = 0.92;
    this.samples.explosion_enemy_local = explosionEnemy;
  },

  async resume() {},

  async unlock() {
    this.init();
    this.preload();
    this.unlocked = true;
    document.getElementById("audio-unlock")?.classList.add("is-hidden");
    return true;
  },

  _ready() {
    this.init();
    if (!this.unlocked) return false;
    return true;
  },

  _pick(logical) {
    const cdnKey = this.CATALOG[logical];
    if (!cdnKey) return null;
    if (this.samples[cdnKey]) return { audio: this.samples[cdnKey], key: cdnKey };
    return null;
  },

  _playRaw(key, vol = 0.92) {
    if (!this._ready() || this.settings.muteSfx) return false;
    const a = this.samples[key];
    if (!a) return false;
    try {
      const c = a.cloneNode();
      c.volume = Math.min(1, vol);
      c.currentTime = 0;
      c.play().catch(() => {});
      return true;
    } catch (e) {
      return false;
    }
  },

  _playSample(logical, vol = 0.92) {
    if (!this._ready()) return false;
    const pick = this._pick(logical);
    if (!pick?.audio) return false;
    try {
      const c = pick.audio.cloneNode();
      c.volume = Math.min(1, vol);
      c.currentTime = 0;
      c.play().catch(() => {});
      return true;
    } catch (e) {
      return false;
    }
  },

  _playMusicCurrent() {
    if (!this.music._current) return;
    this.music._current.muted = !!this.settings.muteMusic;
    if (this.music._current.muted) return;
    try {
      this.music._current.currentTime = 0;
      const p = this.music._current.play();
      if (p?.catch) {
        p.catch(() => {
          try {
            this.music._current.load?.();
            this.music._current.play().catch(() => {});
          } catch (e2) {
            /* ignore */
          }
        });
      }
    } catch (e) {
      /* ignore */
    }
  },

  stopMusic() {
    const cur = this.music._current;
    if (cur) {
      try {
        cur.pause();
        cur.currentTime = 0;
      } catch (e) {
        /* ignore */
      }
    }
    this.music._current = null;
    this.music._kind = null;
  },

  startMenuMusic(force = false) {
    if (!this._ready()) return;
    if (this.settings.muteMusic) {
      this.stopMusic();
      return;
    }
    if (!force && this.music._kind === "menu" && this.music._current && !this.music._current.paused) {
      return;
    }
    this.stopMusic();
    this._musicContext = { kind: "menu" };
    this.music._current = this.music.menu;
    this.music._kind = "menu";
    this._playMusicCurrent();
  },

  startLevelMusic(levelId, force = false) {
    if (!this._ready()) return;
    if (this.settings.muteMusic) {
      this.stopMusic();
      return;
    }
    const lid = Number(levelId || 0);
    let track = null;
    let kind = null;
    if (lid === 1) {
      track = this.music.level1;
      kind = "level1";
    } else if (lid === 2) {
      track = this.music.level2;
      kind = "level2";
    } else if (lid === 3) {
      track = this.music.level3;
      kind = "level3";
    } else if (lid === 4) {
      track = this.music.level4;
      kind = "level4";
    } else {
      this.stopMusic();
      return;
    }
    if (!force && this.music._kind === kind && this.music._current && !this.music._current.paused) {
      return;
    }
    this.stopMusic();
    this._musicContext = { kind: "level", levelId: lid };
    this.music._current = track;
    this.music._kind = kind;
    this._playMusicCurrent();
  },

  startIntroMusic() {
    this.stopMusic();
  },

  startEpicMusic() {
    this.stopMusic();
  },

  startDarkBossMusic() {},

  titleReveal() {},
  titleEpic() {
    this.titleReveal();
  },
  narrativeWhisper() {},
  sceneSting() {},
  introSting() {
    this.sceneSting();
  },
  menuClick() {},
  menuConfirm() {},
  bossIntro() {
    this.bossEntrance(1);
  },
  bossEntrance() {},
  umbraEntrance() {},

  portalNear() {
    if (!this._ready()) return;
    const now = performance.now ? performance.now() : Date.now();
    if (now < this._portalCooldownUntil) return;
    this._portalCooldownUntil = now + 2200;
    this._playRaw("portal_local", 0.9);
  },

  enemySpawn() {
    this._playRaw("explosion_enemy_local", 0.92);
  },
  jump() {},
  land() {},

  swordSlashLight() {
    this._playRaw("sword_local", 0.95);
  },

  swordSlashHeavy() {
    this._playRaw("sword_local", 1);
  },

  swordSwing() {
    this.swordSlashLight();
  },

  attackSwing() {
    this.swordSwing();
  },

  boltShot() {
    this._playRaw("shot_local", 0.95);
  },

  spellCast() {},
  playerHit() {},
  enemyHit() {},

  crystalPickup() {},
  crystalComplete() {},
  victory() {},

  fairyCast() {
    this._playRaw("enemy_shot_local", 0.9);
  },

  elfShot() {
    this._playRaw("enemy_shot_local", 0.9);
  },

  bossMissile() {
    this._playRaw("boss_missile_local", 0.88);
  },

  trollLand() {
    this._playRaw("troll_land_local", 0.95);
  },

  trollSlam() {},

  warriorDash() {
    this._playRaw("sword_local", 0.95);
  },

  grimCast() {
    this._playRaw("enemy_shot_local", 0.9);
  },

  wizardCast() {
    this._playRaw("enemy_shot_local", 0.9);
  },

  forEnemy(enemy) {
    const k = enemy?.def?.kind;
    const ranged = enemy?.attackMode === "ranged" || enemy?.attackMode === "platform";
    if (k === "fairy") return () => this.fairyCast();
    if (k === "elf") return () => this.elfShot();
    if (k === "troll" || enemy?.enemyId === "umbra" || enemy?.enemyId?.startsWith?.("minotaur")) {
      return () => this.trollSlam();
    }
    if (k === "warrior") return () => (ranged ? this._playRaw("enemy_shot_local", 0.9) : this.warriorDash());
    if (k === "grim") return () => this.grimCast();
    return () => this.wizardCast();
  },
};

function setupGameAudioUnlock() {
  GameAudio.init();
  GameAudio.loadSettings();
  GameAudio.preload();
  const unlock = () => GameAudio.unlock();
  document.getElementById("audio-unlock-btn")?.addEventListener("click", (e) => {
    e.preventDefault();
    unlock();
  });
  const once = () => {
    if (!GameAudio.unlocked) unlock();
  };
  document.addEventListener("pointerdown", once, { passive: true });
  document.addEventListener("keydown", once, { passive: true });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupGameAudioUnlock);
} else {
  setupGameAudioUnlock();
}
