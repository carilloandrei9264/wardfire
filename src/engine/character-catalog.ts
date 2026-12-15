export const PLAYER_RACES = [
  { id: "human", name: "Human" },
  { id: "elf", name: "Elf" },
  { id: "dwarf", name: "Dwarf" },
  { id: "beastkin", name: "Beastkin" },
] as const;

export const PLAYER_CLASSES = [
  { id: "warrior", name: "Warrior" },
  { id: "axeman", name: "Axeman" },
  { id: "swordsman", name: "Swordsman" },
  { id: "lancer", name: "Lancer" },
  { id: "monk", name: "Monk" },
  { id: "thief", name: "Thief" },
  { id: "archer", name: "Archer" },
  { id: "bard", name: "Bard" },
  { id: "fire_mage", name: "Fire Mage" },
  { id: "water_mage", name: "Water Mage" },
  { id: "earth_mage", name: "Earth Mage" },
  { id: "wind_mage", name: "Wind Mage" },
  { id: "lightning_mage", name: "Lightning Mage" },
  { id: "verdant_mage", name: "Verdant Mage" },
  { id: "ice_mage", name: "Ice Mage" },
  { id: "priest", name: "Priest" },
  { id: "shaman", name: "Shaman" },
] as const;

export const GUILD_SUBCLASSES = [
  "Blacksmith",
  "Carpenter",
  "Tailor",
  "Jeweler",
  "Enchanter",
  "Alchemist",
  "Herbalist",
  "Brewer",
  "Chef",
  "Farmer",
  "Maid / Butler",
  "Miner",
  "Fisher",
  "Hunter",
  "Scout",
  "Scribe",
  "Scholar",
  "Appraiser",
  "Merchant",
  "Gambler",
  "Entertainer",
  "Diplomat",
  "Tactician",
  "Caretaker",
] as const;

export const PERSONALITY_TRAITS = [
  "Steadfast",
  "Hot-Blooded",
  "Calculating",
  "Guardian Spirit",
  "Lone Wolf",
  "Pack Hunter",
  "Iron Will",
  "Quick Study",
] as const;

export const BACKGROUND_TRAITS = [
  "Hard Worker",
  "Silver Tongue",
  "Lucky",
  "Thrifty",
  "Gourmand",
  "Tireless",
  "Gentle Hands",
  "Bargain Hunter",
  "Well-Read",
] as const;

export type PlayerRaceId = (typeof PLAYER_RACES)[number]["id"];
export type PlayerClassId = (typeof PLAYER_CLASSES)[number]["id"];
export type GuildSubclass = (typeof GUILD_SUBCLASSES)[number];
export type PersonalityTrait = (typeof PERSONALITY_TRAITS)[number];
export type BackgroundTrait = (typeof BACKGROUND_TRAITS)[number];
