/**
 * Menú de juego — tras la intro. Tutorial, niveles, historia.
 */
const GameHubUI = {
  game: null,
  bound: false,

  init(game) {
    this.game = game;
    GameAudio?.attachGame?.(game);
    if (this.bound) return;
    this.bound = true;

    this.hub = document.getElementById("game-hub");
    this.panel = document.getElementById("game-panel");
    this.panelTitle = document.getElementById("game-panel-title");
    this.panelBody = document.getElementById("game-panel-body");
    this.panelClose = document.getElementById("game-panel-close");

    this.hub?.querySelectorAll("[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => this.onAction(btn.dataset.action));
    });

    this.panelClose?.addEventListener("click", () => this.hidePanel());
    this.panel?.addEventListener("click", (e) => {
      if (e.target === this.panel) this.hidePanel();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (this.panel?.classList.contains("is-open")) this.hidePanel();
    });
  },

  show() {
    MenuUI.hide();
    this.hub?.classList.add("is-visible");
    this.hub?.setAttribute("aria-hidden", "false");
    this.hidePanel();
  },

  hide() {
    this.hub?.classList.remove("is-visible");
    this.hub?.setAttribute("aria-hidden", "true");
    this.hidePanel();
    if (document.activeElement?.blur) {
      document.activeElement.blur();
    }
  },

  onAction(action) {
    GameAudio?.menuClick?.();
    switch (action) {
      case "play":
        this.startGame(0);
        break;
      case "levels":
        this.openPanel("Seleccionar nivel", this.levelsHtml());
        break;
      case "intro":
        this.watchIntro();
        break;
      case "launcher":
        this.goLauncher();
        break;
      case "options":
        this.openOptions();
        break;
      default:
        break;
    }
  },

  startGame(levelId = 0) {
    if (!this.game) return;
    const level = LevelRegistry.get(levelId);
    if (!level) return;

    GameAudio?.menuConfirm?.();
    this.hide();

    if (levelId === 1) {
      let bridgeSeen = false;
      try {
        bridgeSeen = localStorage.getItem("umbra_bridge_seen") === "1";
      } catch (e) {
        /* ignore */
      }
      SceneNav.go(this.game, bridgeSeen ? "Level1Scene" : "LevelBridgeScene", {
        levelId: 1,
      });
      return;
    }

    if (levelId === 2 || levelId === 3 || levelId === 4) {
      SceneNav.go(this.game, "Level1Scene", { levelId });
      return;
    }

    SceneNav.go(this.game, level.scene, { levelId });
  },

  watchIntro() {
    if (!this.game) return;
    this.hide();
    SceneNav.go(this.game, "CinematicIntro", { autoStart: true });
  },

  goLauncher() {
    if (!this.game) return;
    GameAudio?.stopMusic?.();
    this.hide();
    SceneNav.go(this.game, "MainMenuScene");
  },

  openOptions() {
    GameAudio.showSettingsPanel("Opciones de audio");
    this.panelClose?.focus();
  },

  openPanel(title, html) {
    if (!this.panel) return;
    this.panelTitle.textContent = title;
    this.panelBody.innerHTML = html;
    this.panel.removeAttribute("inert");
    this.panel.classList.add("is-open");
    this.panel.setAttribute("aria-hidden", "false");

    this.panelBody.querySelectorAll("[data-level]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const level = parseInt(btn.dataset.level, 10);
        if (!btn.disabled && !btn.classList.contains("is-locked")) {
          this.hidePanel();
          this.startGame(level);
        }
      });
    });
  },

  hidePanel() {
    document.getElementById("game-panel-close")?.blur();
    if (document.activeElement?.closest?.("#game-panel")) {
      document.activeElement.blur();
    }
    this.panel?.classList.remove("is-open");
    this.panel?.setAttribute("aria-hidden", "true");
    this.panel?.setAttribute("inert", "");
  },

  levelsHtml() {
    const levels = LevelRegistry.listForMenu();

    const items = levels
      .map((lv) => {
        const label = lv.id === 0 ? "Tutorial" : `Nivel ${lv.id}`;
        return `
      <button type="button" class="game-panel__level ${lv.available ? "" : "is-locked"}"
        data-level="${lv.id}" ${lv.available ? "" : "disabled"}>
        <span class="game-panel__level-num">${label}</span>
        <span class="game-panel__level-name">${lv.name}</span>
        <span class="game-panel__level-sub">${lv.subtitle}</span>
        ${lv.available ? "" : '<span class="game-panel__lock">Próximamente</span>'}
      </button>
    `;
      })
      .join("");

    return `
      <p class="game-panel__lead">Elige tu destino en Valdris:</p>
      <div class="game-panel__levels">${items}</div>
      <p class="menu-panel__note">Los niveles se desbloquean al avanzar en la campaña.</p>
    `;
  },
};
