/**
 * Textos narrativos con arte del libro (LIBRO - DECORACION).
 */
const BookNarrative = {
  overlay: null,
  _timer: null,
  _keyHandler: null,

  init() {
    if (this.overlay) return;
    const el = document.createElement("div");
    el.id = "book-narrative";
    el.className = "book-narrative";
    el.innerHTML = `
      <div class="book-narrative__backdrop"></div>
      <div class="book-narrative__book">
        <img class="book-narrative__img" src="assets/ui/book/open.png" alt="" />
        <div class="book-narrative__text-wrap">
          <h2 class="book-narrative__title" id="book-narrative-title"></h2>
          <p class="book-narrative__body" id="book-narrative-body"></p>
          <p class="book-narrative__prompt">Clic o Espacio para continuar · ESC para omitir</p>
        </div>
      </div>
    `;
    document.body.appendChild(el);
    this.overlay = el;
    this.titleEl = document.getElementById("book-narrative-title");
    this.bodyEl = document.getElementById("book-narrative-body");
  },

  showPage(title, body, onDone) {
    this.init();
    this.hide();
    this.titleEl.textContent = title;
    this.bodyEl.textContent = body;
    this.overlay.classList.add("is-active");

    const done = () => {
      this.hide();
      onDone?.();
    };

    const advance = (e) => {
      if (e?.key && e.key !== " " && e.key !== "Enter" && e.key !== "Escape") return;
      if (e?.key === "Escape") {
        document.removeEventListener("keydown", advance);
        this.overlay?.removeEventListener("click", advance);
        done();
        return;
      }
      if (e?.type === "keydown" && e.key !== " " && e.key !== "Enter") return;
      document.removeEventListener("keydown", advance);
      this.overlay?.removeEventListener("click", advance);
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
      const p = pages[i++];
      this.showPage(p.title, p.body, next);
    };
    next();
  },

  hide() {
    this.overlay?.classList.remove("is-active");
  },
};
