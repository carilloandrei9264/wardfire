export const PROMOTION_LEVEL = 15;

export const PROMOTION_ELEMENTS = [
  "fire",
  "water",
  "earth",
  "wind",
  "lightning",
  "verdant",
  "ice",
] as const;

export type PromotionElement = (typeof PROMOTION_ELEMENTS)[number];
export type PromotionPath = "specialist" | "elemental" | "light" | "dark" | "dual";

export interface PromotionOption {
  path: PromotionPath;
  promotedClassName: string;
  requiresElement: boolean;
}

export interface UnitPromotion {
  path: PromotionPath;
  promotedClassName: string;
  element?: PromotionElement;
}

export interface PromotionSkillKit {
  shared: readonly string[];
  signature: readonly string[];
  technique: readonly string[];
}

const promotionSkillKits: Record<string, readonly string[]> = {
  Knight: ["Warlord's Roar", "Colossus Smash", "Indomitable"],
  Berserker: ["Blood Rage", "Savage Whirl", "Undying Rage"],
  "Sword Saint": ["Blade Trance", "Flash Draw", "Cloudcutter"],
  Dragoon: ["Armor Rend", "Gale Sweep", "Guardian Wall"],
  Grandmaster: ["Inner Awakening", "Shockwave Palm", "Nirvana"],
  Rogue: ["Mug", "Shadow Execution", "Phantom Veil"],
  Sniper: ["Death Mark", "Rail Arrow", "Judgment Rain"],
  Virtuoso: ["Sovereign Anthem", "Requiem of Ruin", "Aria of Renewal"],
  Sage: ["Salvation", "Divine Mirror", "Judgment Light"],
  Necromancer: ["Abyssal Curse", "Soul Harvest", "Army of the Dead"],
  Pyromancer: ["Solar Flare", "Chain Combustion", "Inferno Cataclysm"],
  Hydromancer: ["Abyssal Jet", "Tidal Prison", "Tidal Wave"],
  Geomancer: ["Meteorite", "Tectonic Shift", "Worldbreaker"],
  Aeromancer: ["Gale Piercer", "Hurricane", "Heaven's Wrath"],
  Stormcaller: ["Thunderlord's Strike", "Storm Surge", "Storm Surge"],
  Druid: ["Wrath of the Wild", "Entwining Grove", "World Tree's Blessing"],
  Cryomancer: ["Glacial Lance", "Absolute Zero", "Eternal Winter"],
  Paladin: ["Aegis Oath", "Vow of Sanctuary"],
  "Rune Knight": ["Runic Guard", "Rune Bulwark"],
  "Rune Reaver": ["Elemental Cleave", "Runic Rampage"],
  Spellblade: ["Arcane Edge", "Elemental Flurry"],
  Valkyrie: ["Stormlance", "Skyward Judgment"],
  Mystic: ["Elemental Palm", "Heptad Barrage"],
  Nightblade: ["Umbral Edge", "Shadowflare Assassination"],
  "Arcane Archer": ["Elemental Arrow", "Prismatic Volley"],
  Spellchanter: ["Elemental Verse", "Symphony of Elements"],
  Cantor: ["Hymn of Mending", "Choir of Dawn"],
  Dirgesinger: ["Dirge of Dread", "Funeral March"],
  Crusader: ["Zealous Cleave", "Crusade"],
  Justicar: ["Justice Edge", "Verdict"],
  Templar: ["Lance of Faith", "Sacred Charge"],
  Ascetic: ["Radiant Palm", "Enlightened Flow"],
  Inquisitor: ["Binding Strike", "Trial by Light"],
  Arbiter: ["Judgment Shot", "Radiant Rain"],
  "Death Knight": ["Soul Rend", "Dread Presence"],
  Doomreaver: ["Blood Chop", "Harvest of Doom"],
  Dreadblade: ["Hexed Edge", "Thousand Cuts"],
  Reaper: ["Reaping Hook", "Grim Harvest"],
  Asura: ["Wrathful Palm", "Asura's Wrath"],
  Assassin: ["Shadow Kill", "Death's Mark"],
  "Hex Marksman": ["Hexing Arrow", "Curse Barrage"],
  Archmage: ["Twin Surge", "Elemental Convergence"],
  Theurge: ["Elemental Bolt", "Elemental Ward"],
  Warlock: ["Elemental Bolt", "Elemental Ward"],
};

export function getPromotionSkillKit(promotedClassName: string): PromotionSkillKit | undefined {
  const kit = promotionSkillKits[promotedClassName];
  if (!kit) return undefined;
  return {
    shared: [],
    signature: kit.slice(0, 1),
    technique: kit.slice(1),
  };
}

const promotionOptions: Record<string, readonly PromotionOption[]> = {
  warrior: [
    { path: "specialist", promotedClassName: "Knight", requiresElement: false },
    { path: "elemental", promotedClassName: "Rune Knight", requiresElement: true },
    { path: "light", promotedClassName: "Paladin", requiresElement: false },
    { path: "dark", promotedClassName: "Death Knight", requiresElement: false },
  ],
  axeman: [
    { path: "specialist", promotedClassName: "Berserker", requiresElement: false },
    { path: "elemental", promotedClassName: "Rune Reaver", requiresElement: true },
    { path: "light", promotedClassName: "Crusader", requiresElement: false },
    { path: "dark", promotedClassName: "Doomreaver", requiresElement: false },
  ],
  swordsman: [
    { path: "specialist", promotedClassName: "Sword Saint", requiresElement: false },
    { path: "elemental", promotedClassName: "Spellblade", requiresElement: true },
    { path: "light", promotedClassName: "Justicar", requiresElement: false },
    { path: "dark", promotedClassName: "Dreadblade", requiresElement: false },
  ],
  lancer: [
    { path: "specialist", promotedClassName: "Dragoon", requiresElement: false },
    { path: "elemental", promotedClassName: "Valkyrie", requiresElement: true },
    { path: "light", promotedClassName: "Templar", requiresElement: false },
    { path: "dark", promotedClassName: "Reaper", requiresElement: false },
  ],
  monk: [
    { path: "specialist", promotedClassName: "Grandmaster", requiresElement: false },
    { path: "elemental", promotedClassName: "Mystic", requiresElement: true },
    { path: "light", promotedClassName: "Ascetic", requiresElement: false },
    { path: "dark", promotedClassName: "Asura", requiresElement: false },
  ],
  thief: [
    { path: "specialist", promotedClassName: "Rogue", requiresElement: false },
    { path: "elemental", promotedClassName: "Nightblade", requiresElement: true },
    { path: "light", promotedClassName: "Inquisitor", requiresElement: false },
    { path: "dark", promotedClassName: "Assassin", requiresElement: false },
  ],
  archer: [
    { path: "specialist", promotedClassName: "Sniper", requiresElement: false },
    { path: "elemental", promotedClassName: "Arcane Archer", requiresElement: true },
    { path: "light", promotedClassName: "Arbiter", requiresElement: false },
    { path: "dark", promotedClassName: "Hex Marksman", requiresElement: false },
  ],
  bard: [
    { path: "specialist", promotedClassName: "Virtuoso", requiresElement: false },
    { path: "elemental", promotedClassName: "Spellchanter", requiresElement: true },
    { path: "light", promotedClassName: "Cantor", requiresElement: false },
    { path: "dark", promotedClassName: "Dirgesinger", requiresElement: false },
  ],
  fire_mage: [
    { path: "specialist", promotedClassName: "Pyromancer", requiresElement: false },
    { path: "dual", promotedClassName: "Archmage", requiresElement: true },
  ],
  water_mage: [
    { path: "specialist", promotedClassName: "Hydromancer", requiresElement: false },
    { path: "dual", promotedClassName: "Archmage", requiresElement: true },
  ],
  earth_mage: [
    { path: "specialist", promotedClassName: "Geomancer", requiresElement: false },
    { path: "dual", promotedClassName: "Archmage", requiresElement: true },
  ],
  wind_mage: [
    { path: "specialist", promotedClassName: "Aeromancer", requiresElement: false },
    { path: "dual", promotedClassName: "Archmage", requiresElement: true },
  ],
  lightning_mage: [
    { path: "specialist", promotedClassName: "Stormcaller", requiresElement: false },
    { path: "dual", promotedClassName: "Archmage", requiresElement: true },
  ],
  verdant_mage: [
    { path: "specialist", promotedClassName: "Druid", requiresElement: false },
    { path: "dual", promotedClassName: "Archmage", requiresElement: true },
  ],
  ice_mage: [
    { path: "specialist", promotedClassName: "Cryomancer", requiresElement: false },
    { path: "dual", promotedClassName: "Archmage", requiresElement: true },
  ],
  priest: [
    { path: "specialist", promotedClassName: "Sage", requiresElement: false },
    { path: "elemental", promotedClassName: "Theurge", requiresElement: true },
  ],
  shaman: [
    { path: "specialist", promotedClassName: "Necromancer", requiresElement: false },
    { path: "elemental", promotedClassName: "Warlock", requiresElement: true },
  ],
};

export function getPromotionOptions(classId: string): readonly PromotionOption[] {
  const options = promotionOptions[classId];
  if (!options) {
    throw new Error(`No promotion paths are defined for base class "${classId}".`);
  }
  return options;
}

export function isPromotionPath(value: unknown): value is PromotionPath {
  return value === "specialist" ||
    value === "elemental" ||
    value === "light" ||
    value === "dark" ||
    value === "dual";
}

export function isPromotionElement(value: unknown): value is PromotionElement {
  return typeof value === "string" &&
    (PROMOTION_ELEMENTS as readonly string[]).includes(value);
}

export function validateUnitPromotion(
  classId: string,
  promotion: UnitPromotion,
): void {
  const option = getPromotionOptions(classId).find(
    (candidate) => candidate.path === promotion.path,
  );
  if (!option || option.promotedClassName !== promotion.promotedClassName) {
    throw new Error(`Promotion does not match the available path for "${classId}".`);
  }
  if (option.requiresElement !== (promotion.element !== undefined)) {
    throw new Error(`Promotion path "${promotion.path}" has invalid elemental data.`);
  }
  if (promotion.element !== undefined && !isPromotionElement(promotion.element)) {
    throw new Error(`Unsupported promotion element "${String(promotion.element)}".`);
  }
}
