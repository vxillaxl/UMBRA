/**
 * Textos cinemáticos — sin libro, estilo profesional.
 */
const StoryOverlay = {
  overlay: null,

  init() {
    if (this.overlay) return;
    const el = document.createElement("div");
    el.id = "story-overlay";
    el.className = "story-overlay";
    el.innerHTML = `
      <div class="story-overlay__vignette"></div>
      <div class="story-overlay__letterbox story-overlay__letterbox--top"></div>
      <div class="story-overlay__letterbox story-overlay__letterbox--bottom"></div>
      <div class="story-overlay__content">
        <p class="story-overlay__chapter" id="story-overlay-chapter"></p>
        <h2 class="story-overlay__title" id="story-overlay-title"></h2>
        <p class="story-overlay__body" id="story-overlay-body"></p>
      </div>
      <p class="story-overlay__prompt">Espacio o Clic — continuar · ESC — omitir</p>
    `;
    document.body.appendChild(el);
    this.overlay = el;
    this.chapterEl = document.getElementById("story-overlay-chapter");
    this.titleEl = document.getElementById("story-overlay-title");
    this.bodyEl = document.getElementById("story-overlay-body");
  },

  showPage({ chapter = "", title, body }, onDone) {
    this.init();
    this.chapterEl.textContent = chapter;
    this.titleEl.textContent = title;
    this.bodyEl.textContent = body;
    this.overlay.classList.remove("is-out");
    this.overlay.classList.add("is-active");
    GameAudio?.sceneSting?.();

    const done = () => {
      this.overlay.classList.add("is-out");
      this.timeOut = setTimeout(() => {
        this.hide();
        onDone?.();
      }, 350);
    };

    const advance = (e) => {
      if (e?.key && ![" ", "Enter", "Escape"].includes(e.key)) return;
      document.removeEventListener("keydown", advance);
      this.overlay.removeEventListener("click", advance);
      done();
    };

    document.addEventListener("keydown", advance);
    this.overlay.addEventListener("click", advance);
  },

  showSequence(pages, onComplete) {
    let i = 0;
    const next = () => {
      if (i >= pages.length) {
        onComplete?.();
        return;
      }
      this.showPage(pages[i++], next);
    };
    next();
  },

  hide() {
    this.overlay?.classList.remove("is-active", "is-out");
  },
};
