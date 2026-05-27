/**
 * Paletas por elemento — hadas (fuego/hielo/arcano) y Kael (guardián).
 */
const ElementThemes = {
  kael: {
    id: "kael",
    name: "Guardián",
    boltTint: 0xff5533,
    boltKey: "kael_bolt",
    particleTint: 0xffaa55,
    flashColor: 0xff4422,
    slashStroke: 0xff6644,
    slashFill: 0xffcc88,
  },

  fire: {
    id: "fire",
    name: "Fuego",
    boltTint: 0xff7722,
    boltKey: "fairy_bolt",
    particleTint: 0xff9933,
    flashColor: 0xff5500,
    castMagic: "fx_explosion",
    hitMagic: "fx_blow",
    muzzleMagic: "fx_spell",
  },

  ice: {
    id: "ice",
    name: "Hielo",
    boltTint: 0x55ccff,
    boltKey: "fairy_bolt",
    particleTint: 0x88ddff,
    flashColor: 0x3399ff,
    castMagic: "fx_spell",
    hitMagic: "fx_blow",
    muzzleMagic: "fx_spell",
  },

  arcane: {
    id: "arcane",
    name: "Arcano",
    boltTint: 0xbb66ff,
    boltKey: "fairy_bolt",
    particleTint: 0xdd88ff,
    flashColor: 0xaa44ff,
    castMagic: "fx_poison",
    hitMagic: "fx_explosion",
    muzzleMagic: "fx_spell",
  },

  getFairy(enemyId) {
    const map = {
      fairy1: this.fire,
      fairy2: this.ice,
      fairy3: this.arcane,
      elf1: this.fire,
      elf2: this.ice,
      elf3: this.arcane,
      warrior1: this.fire,
      warrior2: this.ice,
      warrior3: this.arcane,
      grim1: this.fire,
      grim2: this.ice,
      grim3: this.arcane,
      troll1: this.fire,
      troll2: this.ice,
      troll3: this.arcane,
      wraith1: this.fire,
      wraith2: this.ice,
      wraith3: this.arcane,
      minotaur1: this.fire,
      umbra: this.arcane,
      minotaur3: this.ice,
    };
    return map[enemyId] ?? this.arcane;
  },

  getBoss(enemyId) {
    return this.getFairy(enemyId);
  },
};
