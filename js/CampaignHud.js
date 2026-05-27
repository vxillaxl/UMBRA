/**
 * HUD de campaña — vida, zona, enemigos.
 */
const CampaignHud = {
  root: null,

  init() {
    if (this.root) return;
    const el = document.createElement("div");
    el.id = "campaign-hud";
    el.innerHTML = `
      <div class="campaign-hud__panel">
        <div class="campaign-hud__hp-wrap">
          <span class="campaign-hud__hp-label">KAEL</span>
          <div class="campaign-hud__hp-bar"><div class="campaign-hud__hp-fill" id="campaign-hp-fill"></div></div>
        </div>
        <p class="campaign-hud__zone" id="campaign-zone-title"></p>
        <p class="campaign-hud__stats" id="campaign-stats"></p>
        <p class="campaign-hud__keys">Clic corto — espada · mantén clic + mira — bastón · K — especial</p>
      </div>
    `;
    document.body.appendChild(el);
    this.root = el;
    this.hpFill = document.getElementById("campaign-hp-fill");
    this.zoneTitle = document.getElementById("campaign-zone-title");
    this.stats = document.getElementById("campaign-stats");
  },

  show() {
    this.init();
    this.root.classList.add("is-active");
  },

  hide() {
    this.root?.classList.remove("is-active");
  },

  setHp(current, max) {
    if (!this.hpFill) return;
    const pct = Math.max(0, Math.min(100, (current / max) * 100));
    this.hpFill.style.width = `${pct}%`;
    this.hpFill.classList.toggle("is-low", pct < 30);
  },

  setZone(title, subtitle) {
    if (this.zoneTitle) {
      this.zoneTitle.innerHTML = `<strong>${title}</strong>${subtitle ? `<span>${subtitle}</span>` : ""}`;
    }
  },

  setStats(text) {
    if (this.stats) this.stats.textContent = text;
  },
};
