/**
 * Menú principal HTML (inicio, créditos).
 */
const MenuUI = {
  game: null,
  bound: false,

  init(game) {
    this.game = game;
    GameAudio?.attachGame?.(game);
    if (this.bound) return;
    this.bound = true;

    this.menu = document.getElementById("main-menu");
    this.panel = document.getElementById("menu-panel");
    this.panelTitle = document.getElementById("menu-panel-title");
    this.panelBody = document.getElementById("menu-panel-body");
    this.panelClose = document.getElementById("menu-panel-close");

    this.menu?.querySelectorAll("[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => this.onAction(btn.dataset.action));
    });

    this.panelClose?.addEventListener("click", () => this.hidePanel());
    this.panel?.addEventListener("click", (e) => {
      if (e.target === this.panel) this.hidePanel();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.panel?.classList.contains("is-open")) {
        this.hidePanel();
      }
    });
  },

  show() {
    this.menu?.classList.add("is-visible");
    this.menu?.setAttribute("aria-hidden", "false");
    this.hidePanel();
    GameAudio.loadSettings?.();
    GameAudio.unlock().then(() => GameAudio.startMenuMusic(true));
  },

  hide() {
    this.menu?.classList.remove("is-visible");
    this.menu?.setAttribute("aria-hidden", "true");
    this.hidePanel();
    if (document.activeElement?.blur) {
      document.activeElement.blur();
    }
  },

  onAction(action) {
    GameAudio?.resume?.();
    GameAudio?.menuClick?.();
    switch (action) {
      case "start":
        GameAudio?.menuConfirm?.();
        this.startIntro();
        break;
      case "credits":
        this.openPanel("Créditos", this.creditsHtml());
        break;
      case "about":
        this.openPanel("Acerca de", this.aboutHtml());
        break;
      case "options":
        this.openOptions();
        break;
      default:
        break;
    }
  },

  startIntro() {
    if (!this.game) return;
    this.hide();
    GameHubUI.hide();
    SceneNav.go(this.game, "CinematicIntro", { autoStart: true });
  },

  openPanel(title, html) {
    if (!this.panel) return;
    this.panelTitle.textContent = title;
    this.panelBody.innerHTML = html;
    this.panel.removeAttribute("inert");
    this.panel.classList.add("is-open");
    this.panel.setAttribute("aria-hidden", "false");
  },

  openOptions() {
    this.openPanel("Opciones de audio", GameAudio.settingsPanelHtml());
    GameAudio.bindSettingsPanel(this.panelBody);
    this.panelClose?.focus();
  },

  hidePanel() {
    this.panelClose?.blur();
    if (document.activeElement?.closest?.("#menu-panel")) {
      document.activeElement.blur();
    }
    this.panel?.classList.remove("is-open");
    this.panel?.setAttribute("aria-hidden", "true");
    this.panel?.setAttribute("inert", "");
  },

  creditsHtml() {
    return `
      <ul class="menu-panel__credits">
        <li><strong>UMBRA: El Último Guardián</strong></li>
        <li>Historia y dirección creativa — Equipo Umbra</li>
        <li>Arte y animación — Craftpix / assets del proyecto</li>
        <li>Motor — Phaser 3</li>
      </ul>
      <p class="menu-panel__note">© Valdris · Todos los derechos reservados</p>
    `;
  },

  aboutHtml() {
    return `
      <p class="menu-panel__text">
        Aventura épica del guardián <strong>Kael</strong> frente a las sombras de
        <strong>Umbra</strong> en el reino de Valdris.
      </p>
      <p class="menu-panel__text">
        Completa el tutorial en la Academia de Guardianes y avanza por la campaña
        para restaurar la luz del reino.
      </p>
    `;
  },
};
