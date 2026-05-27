/**
 * Mapa de niveles: tutorial + 4 niveles de campaña.
 */
const LevelRegistry = {
  0: {
    scene: "TutorialLevelScene",
    name: "Academia de Guardianes",
    subtitle: "Iniciación — Valdris",
    available: true,
  },
  1: {
    scene: "Level1Scene",
    name: "Bosque de las Hadas",
    subtitle: "Portal de Umbra en el bosque",
    available: false,
  },
  2: {
    scene: "Level1Scene",
    name: "Las Catacumbas",
    subtitle: "Túneles bajo Valdris",
    available: false,
  },
  3: {
    scene: "Level1Scene",
    name: "Cripta de los Reyes",
    subtitle: "Segadores y trolls del altar",
    available: false,
  },
  4: {
    scene: "Level1Scene",
    name: "Trono de Umbra",
    subtitle: "Trío de espectros — final",
    available: false,
  },

  get(id) {
    return LevelRegistry[id] ?? null;
  },

  listForMenu() {
    let tutorialDone = false;
    let level1Done = false;
    let level2Done = false;
    let level3Done = false;
    try {
      tutorialDone = localStorage.getItem("umbra_tutorial_done") === "1";
      level1Done = localStorage.getItem("umbra_level1_done") === "1";
      level2Done = localStorage.getItem("umbra_level2_done") === "1";
      level3Done = localStorage.getItem("umbra_level3_done") === "1";
    } catch (e) {
      /* ignore */
    }

    return [0, 1, 2, 3, 4].map((id) => {
      const base = LevelRegistry[id];
      let available = base.available;
      if (id === 0) available = true;
      if (id === 1) available = tutorialDone;
      if (id === 2) available = level1Done;
      if (id === 3) available = level2Done;
      if (id === 4) available = level3Done;
      return { id, ...base, available };
    });
  },
};
