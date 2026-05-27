/**
 * HUD HTML del tutorial — marco profesional y progreso.
 */
const TutorialHud = {
  root: null,
  intro: null,
  titleEl: null,
  hintEl: null,
  stepEl: null,
  keysEl: null,
  gems: [],

  init() {
    if (this.root) return;

    const hud = document.createElement("div");
    hud.id = "tutorial-hud";
    hud.innerHTML = `
      <div class="tutorial-hud__frame">
        <span class="tutorial-hud__badge">ACADEMIA DE GUARDIANES — VALDRIS</span>
        <h2 class="tutorial-hud__title" id="tutorial-hud-title"></h2>
        <p class="tutorial-hud__hint" id="tutorial-hud-hint"></p>
        <div class="tutorial-hud__keys" id="tutorial-hud-keys"></div>
        <div class="tutorial-hud__progress" id="tutorial-hud-gems"></div>
        <p class="tutorial-hud__step" id="tutorial-hud-step"></p>
      </div>
    `;

    const intro = document.createElement("div");
    intro.id = "tutorial-intro";
    intro.innerHTML = `<p class="tutorial-intro__text" id="tutorial-intro-text"></p>`;

    document.body.appendChild(hud);
    document.body.appendChild(intro);

    this.root = hud;
    this.intro = intro;
    this.titleEl = document.getElementById("tutorial-hud-title");
    this.hintEl = document.getElementById("tutorial-hud-hint");
    this.stepEl = document.getElementById("tutorial-hud-step");
    this.keysEl = document.getElementById("tutorial-hud-keys");
    const gemsWrap = document.getElementById("tutorial-hud-gems");
    for (let i = 0; i < 6; i++) {
      const g = document.createElement("span");
      g.className = "tutorial-hud__gem";
      gemsWrap.appendChild(g);
      this.gems.push(g);
    }
    this.introText = document.getElementById("tutorial-intro-text");
  },

  show() {
    this.init();
    this.root?.classList.add("is-active");
  },

  hide() {
    this.root?.classList.remove("is-active");
    this.hideIntro();
  },

  setStep(step, index, total) {
    this.titleEl.textContent = step.title;
    this.hintEl.textContent = step.hint;
    this.stepEl.textContent = `Paso ${index + 1} de ${total}`;
    this.keysEl.innerHTML = (step.keys || [])
      .map((k) => {
        const cls =
          k.toLowerCase().includes("clic") ? "tutorial-hud__key tutorial-hud__key--mouse" : "tutorial-hud__key";
        return `<span class="${cls}">${k}</span>`;
      })
      .join("");
    this.gems.forEach((g, i) => {
      g.classList.toggle("is-done", i < index);
      g.classList.toggle("is-current", i === index);
    });
  },

  markGemDone(index) {
    if (this.gems[index]) this.gems[index].classList.add("is-done");
  },

  showIntro(lines, onDone) {
    this.init();
    this.hideIntro();

    const text = lines.map((l, i) =>
      i === lines.length - 1 && lines.length > 1
        ? `<span class="tutorial-intro__sub">${l}</span>`
        : l
    ).join("<br><br>");
    this.introText.innerHTML = text;
    this.intro.classList.add("is-active");

    this._introDone = onDone;
    this._introTimer = setTimeout(() => this.hideIntro(), 4200);
    this._introKey = (e) => {
      if (this._introTimer) clearTimeout(this._introTimer);
      this.hideIntro();
    };
    document.addEventListener("keydown", this._introKey, { once: true });
  },

  hideIntro() {
    if (this._introTimer) {
      clearTimeout(this._introTimer);
      this._introTimer = null;
    }
    if (this._introKey) {
      document.removeEventListener("keydown", this._introKey);
      this._introKey = null;
    }
    this.intro?.classList.remove("is-active");
    if (this._introDone) {
      const fn = this._introDone;
      this._introDone = null;
      fn();
    }
  },
};
