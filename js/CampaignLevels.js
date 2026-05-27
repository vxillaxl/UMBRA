/**
 * Configuración por nivel de campaña (escena, ruta, jefe, fondo).
 */
const CampaignLevels = {
  defs: {
    1: {
      crystalFeetNudge: -110,
      doneKey: "umbra_level1_done",
      bgKey: "forest_bg",
      bgPath: "assets/levels/level1/forest_bg.png",
      intro: {
        chapter: "Nivel I",
        title: "Bosque de las Hadas",
        body:
          "Avanza por el bosque: salta huecos y plataformas, elimina magos que reaccionan si te acercas y llega al portal. Allí te esperan las Hadas.",
      },
      startBanner: "¡ADELANTE, KAEL!",
      zoneTitle: "Bosque de las Hadas",
      zoneSubtitle: "Avanza hacia el portal · los magos atacan si te acercas",
      portalLabel: "PORTAL DE UMBRA",
      completeTitle: "¡BOSQUE LIBERADO!",
      completeBody: "Fragmento de cristal asegurado.\nLas catacumbas te esperan...",
      gruntWave: "wizard",
      boss: {
        maxHp: 300,
        flying: true,
        flySpawnCenter: 52,
        flySpawnSide: 40,
        flyClampHigh: 175,
        flyClampLow: 12,
        barColor: 0xcc66ff,
        barLabel: "Trío de hadas",
        hudTitle: "Jefe final — Trío de Hadas",
        hudSubtitle: "Misiles elementales y zonas rojas · esquiva y contraataca",
        spawnBanner: "¡COMBATE FINAL — TRÍO DE HADAS!",
        defeatedBanner: "¡LAS HADAS HAN CAÍDO!",
        dizzyBanner: "¡LAS HADAS SE MAREAN!",
        phase2Banner: "¡FASE II — FURIA ELEMENTAL!",
        phase3Banner: "¡FASE III — ÚLTIMO ALIENTO!",
        endBanner: "¡A POR ELLAS!",
        layout: [
          { id: "fairy1", x: -150, scale: 1.2, center: false, chaseOffsetX: -95, chaseOffsetY: -62, moveSpeed: 130, flySpeed: 105 },
          { id: "fairy3", x: 0, scale: 1.5, center: true, chaseOffsetX: 30, chaseOffsetY: -88, moveSpeed: 118, flySpeed: 98 },
          { id: "fairy2", x: 150, scale: 1.2, center: false, chaseOffsetX: 95, chaseOffsetY: -58, moveSpeed: 130, flySpeed: 105 },
        ],
        attacks: {
          phase1: ["attackFairyMissile", "attackDangerZone", "attackBoltFan", "attackFairyMeteor"],
          phase2: ["attackFairyMissileStorm", "attackFairyMeteor", "attackDangerSweep", "attackBoltRain"],
          phase3: ["attackFairyMissileStorm", "attackFairyMeteor", "attackBoltRain", "attackDangerZone"],
        },
        introLines: [
          { speaker: "Hada de fuego", text: "El portal arde, hermanas. Este guardián no cruzará.", color: "#ffaa66" },
          { speaker: "Hada de hielo", text: "Su sangre helará antes de tocar el cristal de Umbra.", color: "#88ccff" },
          { speaker: "Hada arcana", text: "Kael de Valdris… inclínate. El bosque es nuestro trono.", color: "#cc88ff" },
        ],
      },
    },
    2: {
      crystalFeetNudge: -110,
      doneKey: "umbra_level2_done",
      bgKey: "catacomb_bg",
      bgPath: "assets/levels/level2/catacomb_bg.png",
      intro: {
        chapter: "Nivel II",
        title: "Las Catacumbas",
        body:
          "Túneles bajo Valdris. Guerreras oscuras patrullan las galerías. Al fondo, el trío de elfos custodia el portal interior.",
      },
      startBanner: "¡LAS CATACUMBAS TE TRAGAN!",
      zoneTitle: "Catacumbas de Valdris",
      zoneSubtitle: "Elimina guerreras en el camino · jefe: trío de elfos",
      portalLabel: "PORTAL INTERIOR",
      completeTitle: "¡CATACUMBAS DESPEJADAS!",
      completeBody: "Otro fragmento asegurado.\nLa cripta real aguarda...",
      gruntWave: "warrior",
      boss: {
        maxHp: 340,
        flying: false,
        groundFeetNudge: -24,
        barColor: 0x66cc88,
        barLabel: "Trío de elfos",
        hudTitle: "Jefe final — Trío de Elfos",
        hudSubtitle: "Lluvia de flechas y trampas del bosque · no te quedes quieto",
        spawnBanner: "¡COMBATE FINAL — TRÍO DE ELFOS!",
        defeatedBanner: "¡LOS ELFOS HAN CAÍDO!",
        dizzyBanner: "¡LOS ELFOS TAMBALEAN!",
        phase2Banner: "¡FASE II — LLUVIA DE FLECHAS!",
        phase3Banner: "¡FASE III — SIN PIEDAD!",
        endBanner: "¡ACABA CON ELLOS!",
        layout: [
          { id: "elf1", x: -130, scale: 1.38, center: false, chaseOffsetX: -110, chaseOffsetY: 0, moveSpeed: 150, flySpeed: 0 },
          { id: "elf3", x: 0, scale: 1.72, center: true, chaseOffsetX: 35, chaseOffsetY: 0, moveSpeed: 130, flySpeed: 0 },
          { id: "elf2", x: 130, scale: 1.38, center: false, chaseOffsetX: 110, chaseOffsetY: 0, moveSpeed: 150, flySpeed: 0 },
        ],
        attacks: {
          phase1: ["attackElfArrowFan", "attackElfTrapLine", "attackDangerZone", "attackElfBarrage"],
          phase2: ["attackElfBarrage", "attackElfRain", "attackDangerSweep", "attackElfPinwheel", "attackElfSpiritVolley"],
          phase3: ["attackElfBarrage", "attackElfRain", "attackElfSpiritVolley", "attackElfPinwheel", "attackDangerSweep"],
        },
        introLines: [
          { speaker: "Elfo del bosque", text: "Las catacumbas no perdonan intrusos, guardián.", color: "#88ffaa" },
          { speaker: "Elfa arquera", text: "Nuestras flechas hallarán tu corazón antes del portal.", color: "#a8ffcc" },
          { speaker: "Elfo anciano", text: "Valdris cayó… Umbra no te dejará pasar.", color: "#66dd99" },
        ],
      },
    },
    3: {
      crystalFeetNudge: -110,
      trollFeetNudge: -118,
      doneKey: "umbra_level3_done",
      bgKey: "cripta_bg",
      bgPath: "assets/levels/level3/cripta_bg.png",
      bgTint: 0x2a1838,
      intro: {
        chapter: "Nivel III",
        title: "Cripta de los Reyes",
        body:
          "La cripta huele a muerte antigua. Segadores acechan en la penumbra. Tres trolls guardianes bloquean el altar del cristal.",
      },
      startBanner: "¡LA CRIPTA DESPIERTA!",
      zoneTitle: "Cripta de los Reyes",
      zoneSubtitle: "Segadores en el camino · jefe: trío de trolls",
      portalLabel: "ALTAR DEL CRISTAL",
      completeTitle: "¡CRIPTA DESPEJADA!",
      completeBody: "Tercer fragmento asegurado.\nEl trono de Umbra aguarda...",
      gruntWave: "grim",
      boss: {
        maxHp: 380,
        flying: false,
        groundFeetNudge: -118,
        barColor: 0x88aa66,
        barLabel: "Trío de trolls",
        hudTitle: "Jefe final — Trío de Trolls",
        hudSubtitle: "Saltos aplastantes y armas arrojadizas · esquiva el suelo rojo",
        spawnBanner: "¡COMBATE FINAL — TRÍO DE TROLLS!",
        defeatedBanner: "¡LOS TROLLS HAN CAÍDO!",
        dizzyBanner: "¡LOS TROLLS SE DESMORONAN!",
        phase2Banner: "¡FASE II — FURIA BESTIAL!",
        phase3Banner: "¡FASE III — TIERRA ROTA!",
        endBanner: "¡POR VALDRIS!",
        layout: [
          { id: "troll1", x: -150, scale: 1.32, center: false, chaseOffsetX: -90, chaseOffsetY: 0, moveSpeed: 95, flySpeed: 0 },
          { id: "troll3", x: 0, scale: 1.62, center: true, chaseOffsetX: 0, chaseOffsetY: 0, moveSpeed: 85, flySpeed: 0 },
          { id: "troll2", x: 150, scale: 1.32, center: false, chaseOffsetX: 90, chaseOffsetY: 0, moveSpeed: 95, flySpeed: 0 },
        ],
        attacks: {
          phase1: ["attackTrollCoordinatedLeap", "attackTrollMissileVolley", "attackGroundSlam", "attackTrollLeap"],
          phase2: ["attackTrollCoordinatedLeap", "attackTrollRampage", "attackTrollMissileVolley", "attackGroundSlam"],
          phase3: ["attackTrollCoordinatedLeap", "attackTrollRampage", "attackTrollMissileVolley", "attackGroundSlam", "attackTrollLeap"],
        },
        introLines: [
          { speaker: "Troll de piedra", text: "Grr… otro mortal en la cripta.", color: "#aabb88" },
          { speaker: "Troll del pantano", text: "El cristal es nuestro. Te aplastaremos.", color: "#99aa77" },
          { speaker: "Troll anciano", text: "Umbra despierta… y tú no saldrás.", color: "#778855" },
        ],
      },
    },
    4: {
      crystalFeetNudge: -110,
      trollFeetNudge: -118,
      doneKey: "umbra_level4_done",
      campaignDoneKey: "umbra_campaign_done",
      bgKey: "throne_bg",
      bgPath: "assets/levels/level4/throne_bg.png",
      bgTint: 0x330018,
      intro: {
        chapter: "Nivel IV",
        title: "Trono de Umbra",
        body:
          "Los tres fragmentos brillan en tu mano. Ante el trono vacío de Umbra, sus espectros y las sombras de toda Valdris — hadas, elfos, trolls y segadores — se alzan una última vez.",
      },
      startBanner: "¡EL TRONO DE UMBRA!",
      zoneTitle: "Trono de Umbra",
      zoneSubtitle: "Horda final · enfrenta a Umbra y sus guardianes",
      portalLabel: "TRONO DE UMBRA",
      completeTitle: "¡VALDRIS LIBERADO!",
      completeBody:
        "Umbra ha caído. El cristal está completo.\nKael, el último guardián, ha vencido.",
      victoryTitle: "¡UMBRA HA CAÍDO!",
      victoryBody:
        "Has reunido el cristal y liberado Valdris.\nLa campaña ha terminado.",
      gruntWave: "shadow",
      boss: {
        introStyle: "umbra",
        maxHp: 460,
        flying: false,
        groundFeetNudge: -118,
        umbraFeetNudge: -176,
        barColor: 0xcc2244,
        barLabel: "Umbra y guardianes",
        hudTitle: "Jefe final — UMBRA",
        hudSubtitle: "Los minotauros cargan · Umbra aplasta el trono",
        spawnBanner: "¡UMBRA DESPIERTA!",
        defeatedBanner: "¡UMBRA HA CAÍDO!",
        dizzyBanner: "¡LOS MINOTAUROS TAMBALEAN!",
        phase2Banner: "¡FASE II — FURIA DEL TRONO!",
        phase3Banner: "¡FASE III — ÚLTIMO JUICIO!",
        endBanner: "¡POR VALDRIS!",
        layout: [
          { id: "minotaur1", x: -118, scale: 1.12, center: false, chaseOffsetX: -95, chaseOffsetY: 0, moveSpeed: 108, flySpeed: 0 },
          { id: "umbra", x: 0, scale: 1.28, center: true, chaseOffsetX: 28, chaseOffsetY: 0, moveSpeed: 92, flySpeed: 0 },
          { id: "minotaur3", x: 118, scale: 1.08, center: false, chaseOffsetX: 95, chaseOffsetY: 0, moveSpeed: 108, flySpeed: 0 },
        ],
        attacks: {
          phase1: ["attackTrollCoordinatedLeap", "attackTrollMissileVolley", "attackGroundSlam", "attackElfArrowFan"],
          phase2: ["attackTrollRampage", "attackTrollMissileVolley", "attackElfRain", "attackDangerSweep"],
          phase3: ["attackTrollCoordinatedLeap", "attackTrollRampage", "attackElfSpiritVolley", "attackGroundSlam", "attackBoltRain"],
        },
        introLines: [
          { speaker: "Umbra", text: "Kael… has llegado al trono. Demasiado tarde para huir.", color: "#ff4466" },
          { speaker: "Umbra", text: "Guardianes: aplastad al último defensor de Valdris.", color: "#ff6688" },
          { speaker: "Umbra", text: "El cristal será mío. ¡Ahora!", color: "#ff2244" },
        ],
      },
    },
  },

  get(levelId) {
    return this.defs[levelId] ?? this.defs[1];
  },

  getRoute(levelId) {
    if (levelId === 2) return Level2Route;
    if (levelId === 3) return Level3Route;
    if (levelId === 4) return Level4Route;
    return Level1Route;
  },
};
