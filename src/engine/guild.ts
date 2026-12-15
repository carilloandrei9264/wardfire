import { GUILD_REGIONS, isGuildRegion, type GuildRegion } from "./regions";
import {
  advanceGuildQuestBoard,
  createGuildQuestBoard,
  getGuildQuestBoardSize,
  getGuildQuestById,
  type GuildQuestOffer,
} from "./guild-quests";
import {
  getRecruitById,
  isRecruitCampaignNodeId,
  getRecruitsUnlockedByClearedNodes,
} from "./recruits";
import {
  BACKGROUND_TRAITS,
  GUILD_SUBCLASSES,
  PERSONALITY_TRAITS,
  PLAYER_CLASSES,
  PLAYER_RACES,
  type BackgroundTrait,
  type PersonalityTrait,
} from "./character-catalog";
import {
  getPromotionOptions,
  PROMOTION_LEVEL,
  validateUnitPromotion,
  type PromotionElement,
  type PromotionPath,
  type UnitPromotion,
} from "./promotions";
import {
  FULL_CAMPAIGN_NODES,
  SIDE_MISSION_NODES,
  chooseCampaignRoute,
  type CampaignRouteChoices,
  type CampaignRouteChoice,
} from "./campaign";
import {
  canTravelToWorldLocation,
  getWorldLocation,
  isCityLocationId,
  isWorldLocationId,
  type CityLocationId,
  type WorldLocationId,
} from "./world-map";

export { GUILD_REGIONS, isGuildRegion } from "./regions";
export type { GuildRegion } from "./regions";

export interface GuildUnit {
  id: string;
  name: string;
  race: "human" | "elf" | "dwarf" | "beastkin";
  classId: string;
  className: string;
  promotion?: UnitPromotion;
  level: number;
  experience: number;
  masteryPoints: number;
  subclass: string;
  personalityTrait?: PersonalityTrait;
  backgroundTrait?: BackgroundTrait;
  charisma?: number;
  state: "idle" | "deployed" | "on-dispatch" | "wounded";
  equipment: string[];
}

function getDispatchAmbushChance(
  dispatch: GuildDispatch,
  roster: GuildUnit[],
): number {
  let chance = GUILD_REGIONS[dispatch.region].ambushChance + 0.05 * (dispatch.duration - 1);
  const dispatchedUnits = dispatch.unitIds
    .map((id) => roster.find((unit) => unit.id === id))
    .filter((unit): unit is GuildUnit => unit !== undefined);
  if (dispatchedUnits.some((unit) => unit.subclass.toLowerCase() === "scout")) {
    chance -= 0.1;
  }
  if (
    dispatch.type === "hunting" &&
    dispatchedUnits.some((unit) => unit.subclass.toLowerCase() === "hunter")
  ) {
    chance -= 0.05;
  }
  return Math.max(0, chance);
}

export interface GuildDispatch {
  id: string;
  name: string;
  type:
    | "mining"
    | "hunting"
    | "foraging"
    | "fishing"
    | "training"
    | "trade"
    | "performance"
    | "gambling"
    | "diplomacy"
    | "recon"
    | "research"
    | "appraisal";
  unitIds: string[];
  region: GuildRegion;
  duration: number;
  battlesRemaining: number;
  reward: string;
  targetTags?: string[];
  questId?: string;
}

export const CODEX_TAGS = [
  "BEAST",
  "INSECT",
  "SLIME",
  "PLANT",
  "HUMANOID",
  "CONSTRUCT",
  "UNDEAD",
  "DEMON",
  "HOLY",
  "AQUATIC",
  "FIRE",
  "DRAGON",
  "ELEMENTAL",
] as const;

export interface GuildState {
  schemaVersion: 1 | 2 | 3;
  guildName: string;
  leaderId?: string;
  gold: number;
  reputation: number;
  roster: GuildUnit[];
  squadIds: string[];
  campSupportIds: string[];
  currentLocationId: WorldLocationId;
  cityOffers: Partial<Record<CityLocationId, CityServiceOffer>>;
  inventory: Record<string, number>;
  carriedSupplies: Record<string, number>;
  materials: Record<string, number>;
  limitedShopStock: Record<string, number>;
  limitedConsumableStock: Record<string, number>;
  ownedEquipment: string[];
  dispatches: GuildDispatch[];
  dispatchLog: string[];
  settlementFavors: Record<GuildRegion, number>;
  settlementBonusStockUsed: Record<GuildRegion, boolean>;
  settlementDealUsed: Record<GuildRegion, boolean>;
  morale: number;
  reconBattles: Record<GuildRegion, number>;
  codexTags: string[];
  questBoard: GuildQuestOffer[];
  questBoardRegion: GuildRegion;
  questRotation: number;
  clearedCampaignNodeIds: string[];
  campaignRouteChoices: CampaignRouteChoices;
  recruitedUnitIds: string[];
  clearedRegions: GuildRegion[];
  defeatedMiniBossIds: string[];
  defeatedBossIds: string[];
  completedBattles: number;
  lastWoundedRecoveryBattle: number;
  appliedBattleIds: string[];
}

export interface CityServiceOffer {
  battleCycle: number;
  event?: "festival" | "merchant";
  eventClaimed: boolean;
  merchantItemId?: "potion" | (typeof LIMITED_CONSUMABLE_SHOP_STOCK)[number]["id"];
  recruitCandidate?: GuildUnit;
  recruitHired: boolean;
}

export interface GuildBattleRewards {
  victory?: boolean;
  gold?: number;
  defeatedMiniBossIds?: string[];
  defeatedBossIds?: string[];
  drops?: string[];
  inventory?: Record<string, number>;
  carriedSupplies?: Record<string, number>;
  playerProgress?: { id: string; level: number; experience: number }[];
  woundedUnitIds?: string[];
  region?: GuildRegion;
  defeat?: boolean;
  eligibleCurioDrop?: boolean;
  reconUsedRegion?: GuildRegion;
  clearedCampaignNodeId?: string;
}

export interface GuildPlayerProgress {
  id: string;
  level: number;
  experience: number;
}

export interface EquipmentDefinition {
  id: string;
  name: string;
  rarity?: "common" | "rare";
  slot: "weapon" | "armor" | "helmet" | "shield" | "accessory";
  classIds: string[];
  attackBonus: number;
  defenseBonus: number;
  magicBonus: number;
  faithPowerBonus?: number;
  magicResistanceBonus?: number;
  accuracyBonus?: number;
  critRateBonus?: number;
  evasionBonus?: number;
  passiveId?: EquipmentPassiveId;
  price: number;
  shopAvailable?: boolean;
}

export type EquipmentPassiveId =
  | "ironclad-edge"
  | "momentum-edge"
  | "blade-tempo"
  | "reach-advantage"
  | "flowing-ki"
  | "flank-bonus"
  | "hawkeye"
  | "resonant-pulse"
  | "kindling"
  | "tidal-flow"
  | "terra-firmness"
  | "zephyr"
  | "conductive"
  | "overgrowth"
  | "frostbite"
  | "grace-of-light"
  | "dread-aura"
  | "bulwark-armor"
  | "brace"
  | "parry"
  | "warding-light";

export const EQUIPMENT_PASSIVE_DESCRIPTIONS: Record<EquipmentPassiveId, string> = {
  "ironclad-edge": "Basic attacks deal +10% damage while adjacent to 2+ enemies.",
  "momentum-edge": "Defeating an enemy restores 8 STM.",
  "blade-tempo": "After landing a hit, gain +5% Crit Rate next turn.",
  "reach-advantage": "Deal +10% damage to targets at least 2 tiles away.",
  "flowing-ki": "Basic attacks restore 4 STM.",
  "flank-bonus": "Deal +10% damage when attacking from a flank or rear.",
  hawkeye: "Gain +8 Accuracy against targets at least 2 tiles away.",
  "resonant-pulse": "Adjacent allies recover 3 STM at turn start.",
  kindling: "Fire skills gain +10% Burn chance.",
  "tidal-flow": "Water skills gain +10% Wet chance.",
  "terra-firmness": "Gain +20% resistance to Stun.",
  zephyr: "Gain +8% Evasion against ranged attacks.",
  conductive: "Lightning skills deal +10% damage to Wet targets.",
  overgrowth: "Verdant Regen lasts 1 additional turn.",
  frostbite: "Ice skills gain +10% Chill chance.",
  "grace-of-light": "Healing skills gain +10% potency.",
  "dread-aura": "Adjacent enemies suffer -5% Accuracy.",
  "bulwark-armor": "Take 5% less physical damage while adjacent to 2+ enemies.",
  brace: "Guarding grants an additional +15% Defense.",
  parry: "Gain +8% Evasion against adjacent attackers.",
  "warding-light": "Gain +20% status resistance.",
};

export const EQUIPMENT: EquipmentDefinition[] = [
  { id: "iron_sword", name: "Iron Sword", slot: "weapon", classIds: ["warrior", "swordsman", "lancer"], attackBonus: 4, defenseBonus: 0, magicBonus: 0, price: 200 },
  { id: "oak_bow", name: "Oak Bow", slot: "weapon", classIds: ["archer", "hunter"], attackBonus: 3, defenseBonus: 0, magicBonus: 0, price: 200 },
  { id: "prayer_book", name: "Prayer Book", slot: "weapon", classIds: ["priest"], attackBonus: 0, defenseBonus: 0, magicBonus: 0, faithPowerBonus: 4, price: 200 },
  { id: "grimoire_of_shadows", name: "Grimoire of Shadows", slot: "weapon", classIds: ["shaman"], attackBonus: 0, defenseBonus: 0, magicBonus: 0, faithPowerBonus: 4, price: 200 },
  { id: "ember_staff", name: "Ember Staff", rarity: "rare", slot: "weapon", classIds: ["fire_mage"], attackBonus: 0, defenseBonus: 0, magicBonus: 10, price: 900, shopAvailable: false, passiveId: "kindling" },
  { id: "iron_plate", name: "Iron Plate", slot: "armor", classIds: ["warrior"], attackBonus: 0, defenseBonus: 10, magicBonus: 0, price: 295 },
  { id: "chain_mail", name: "Chain Mail", slot: "armor", classIds: ["axeman", "swordsman", "lancer", "archer"], attackBonus: 0, defenseBonus: 7, magicBonus: 0, magicResistanceBonus: 2, price: 295 },
  { id: "leather_armor", name: "Leather Armor", slot: "armor", classIds: ["monk", "thief", "archer", "bard"], attackBonus: 0, defenseBonus: 5, magicBonus: 0, magicResistanceBonus: 3, price: 295 },
  { id: "apprentice_robe", name: "Apprentice Robe", slot: "armor", classIds: ["fire_mage", "water_mage", "earth_mage", "wind_mage", "lightning_mage", "ice_mage", "priest", "shaman"], attackBonus: 0, defenseBonus: 3, magicBonus: 0, magicResistanceBonus: 8, price: 295 },
  { id: "iron_helm", name: "Iron Helm", slot: "helmet", classIds: ["warrior", "axeman"], attackBonus: 0, defenseBonus: 4, magicBonus: 0, price: 100 },
  { id: "steel_cap", name: "Steel Cap", slot: "helmet", classIds: ["axeman", "swordsman", "lancer", "archer"], attackBonus: 0, defenseBonus: 3, magicBonus: 0, magicResistanceBonus: 1, price: 100 },
  { id: "leather_hood", name: "Leather Hood", slot: "helmet", classIds: ["monk", "thief", "archer", "bard"], attackBonus: 0, defenseBonus: 2, magicBonus: 0, magicResistanceBonus: 1, price: 100 },
  { id: "cloth_circlet", name: "Cloth Circlet", slot: "helmet", classIds: ["fire_mage", "water_mage", "earth_mage", "wind_mage", "lightning_mage", "ice_mage", "priest", "shaman"], attackBonus: 0, defenseBonus: 1, magicBonus: 0, magicResistanceBonus: 3, price: 100 },
  { id: "iron_tower_shield", name: "Iron Tower Shield", slot: "shield", classIds: ["warrior"], attackBonus: 0, defenseBonus: 6, magicBonus: 0, price: 200 },
  { id: "round_buckler", name: "Round Buckler", slot: "shield", classIds: ["warrior", "axeman", "swordsman"], attackBonus: 0, defenseBonus: 4, magicBonus: 0, magicResistanceBonus: 1, price: 200 },
  { id: "prayer_buckler", name: "Prayer Buckler", slot: "shield", classIds: ["warrior", "axeman", "swordsman"], attackBonus: 0, defenseBonus: 2, magicBonus: 0, magicResistanceBonus: 4, price: 200 },
  { id: "copper_pendant", name: "Copper Pendant", slot: "accessory", classIds: ["*"], attackBonus: 0, defenseBonus: 3, magicBonus: 0, magicResistanceBonus: 3, price: 100 },
  { id: "iron_ring", name: "Iron Ring", slot: "accessory", classIds: ["*"], attackBonus: 0, defenseBonus: 0, magicBonus: 0, critRateBonus: 3, price: 100 },
  { id: "leather_gloves", name: "Leather Gloves", slot: "accessory", classIds: ["*"], attackBonus: 0, defenseBonus: 0, magicBonus: 0, accuracyBonus: 4, price: 150 },
  { id: "traveler_boots", name: "Traveler's Boots", slot: "accessory", classIds: ["*"], attackBonus: 0, defenseBonus: 0, magicBonus: 0, evasionBonus: 3, price: 150 },
  { id: "knights_claymore", name: "Knight's Claymore", rarity: "rare", slot: "weapon", classIds: ["warrior"], attackBonus: 9, defenseBonus: 0, magicBonus: 0, price: 900, shopAvailable: false, passiveId: "ironclad-edge" },
  { id: "bloodaxe", name: "Bloodaxe", rarity: "rare", slot: "weapon", classIds: ["axeman"], attackBonus: 9, defenseBonus: 0, magicBonus: 0, price: 900, shopAvailable: false, passiveId: "momentum-edge" },
  { id: "tempo_blade", name: "Tempo Blade", rarity: "rare", slot: "weapon", classIds: ["swordsman"], attackBonus: 8, defenseBonus: 0, magicBonus: 0, price: 900, shopAvailable: false, passiveId: "blade-tempo" },
  { id: "piercing_lance", name: "Piercing Lance", rarity: "rare", slot: "weapon", classIds: ["lancer"], attackBonus: 8, defenseBonus: 0, magicBonus: 0, price: 900, shopAvailable: false, passiveId: "reach-advantage" },
  { id: "ki_gauntlets", name: "Ki Gauntlets", rarity: "rare", slot: "weapon", classIds: ["monk"], attackBonus: 7, defenseBonus: 0, magicBonus: 0, price: 900, shopAvailable: false, passiveId: "flowing-ki" },
  { id: "shadow_dagger", name: "Shadow Dagger", rarity: "rare", slot: "weapon", classIds: ["thief"], attackBonus: 6, defenseBonus: 0, magicBonus: 0, price: 900, shopAvailable: false, passiveId: "flank-bonus" },
  { id: "longshot_bow", name: "Longshot Bow", rarity: "rare", slot: "weapon", classIds: ["archer"], attackBonus: 8, defenseBonus: 0, magicBonus: 0, price: 900, shopAvailable: false, passiveId: "hawkeye" },
  { id: "resonant_harp", name: "Resonant Harp", rarity: "rare", slot: "weapon", classIds: ["bard"], attackBonus: 0, defenseBonus: 0, magicBonus: 7, price: 900, shopAvailable: false, passiveId: "resonant-pulse" },
  { id: "tide_staff", name: "Tide Staff", rarity: "rare", slot: "weapon", classIds: ["water_mage"], attackBonus: 0, defenseBonus: 0, magicBonus: 10, price: 900, shopAvailable: false, passiveId: "tidal-flow" },
  { id: "stone_staff", name: "Stone Staff", rarity: "rare", slot: "weapon", classIds: ["earth_mage"], attackBonus: 0, defenseBonus: 0, magicBonus: 10, price: 900, shopAvailable: false, passiveId: "terra-firmness" },
  { id: "zephyr_staff", name: "Zephyr Staff", rarity: "rare", slot: "weapon", classIds: ["wind_mage"], attackBonus: 0, defenseBonus: 0, magicBonus: 10, price: 900, shopAvailable: false, passiveId: "zephyr" },
  { id: "storm_staff", name: "Storm Staff", rarity: "rare", slot: "weapon", classIds: ["lightning_mage"], attackBonus: 0, defenseBonus: 0, magicBonus: 10, price: 900, shopAvailable: false, passiveId: "conductive" },
  { id: "verdant_staff", name: "Verdant Staff", rarity: "rare", slot: "weapon", classIds: ["verdant_mage"], attackBonus: 0, defenseBonus: 0, magicBonus: 10, price: 900, shopAvailable: false, passiveId: "overgrowth" },
  { id: "frost_staff", name: "Frost Staff", rarity: "rare", slot: "weapon", classIds: ["ice_mage"], attackBonus: 0, defenseBonus: 0, magicBonus: 10, price: 900, shopAvailable: false, passiveId: "frostbite" },
  { id: "blessed_tome", name: "Blessed Tome", rarity: "rare", slot: "weapon", classIds: ["priest"], attackBonus: 0, defenseBonus: 0, magicBonus: 0, faithPowerBonus: 7, price: 900, shopAvailable: false, passiveId: "grace-of-light" },
  { id: "cursed_codex", name: "Cursed Codex", rarity: "rare", slot: "weapon", classIds: ["shaman"], attackBonus: 0, defenseBonus: 0, magicBonus: 0, faithPowerBonus: 7, price: 900, shopAvailable: false, passiveId: "dread-aura" },
  { id: "fortress_plate", name: "Fortress Plate", rarity: "rare", slot: "armor", classIds: ["warrior"], attackBonus: 0, defenseBonus: 16, magicBonus: 0, magicResistanceBonus: 2, price: 900, shopAvailable: false, passiveId: "bulwark-armor" },
  { id: "scouts_mail", name: "Scout's Mail", rarity: "rare", slot: "armor", classIds: ["axeman", "swordsman", "lancer", "archer"], attackBonus: 0, defenseBonus: 11, magicBonus: 0, magicResistanceBonus: 4, price: 900, shopAvailable: false },
  { id: "shadow_leather", name: "Shadow Leather", rarity: "rare", slot: "armor", classIds: ["monk", "thief", "archer", "bard"], attackBonus: 0, defenseBonus: 8, magicBonus: 0, magicResistanceBonus: 5, evasionBonus: 5, price: 900, shopAvailable: false },
  { id: "scholars_robe", name: "Scholar's Robe", rarity: "rare", slot: "armor", classIds: ["fire_mage", "water_mage", "earth_mage", "wind_mage", "lightning_mage", "ice_mage", "priest", "shaman"], attackBonus: 0, defenseBonus: 5, magicBonus: 0, magicResistanceBonus: 13, price: 900, shopAvailable: false },
  { id: "bulwark_shield", name: "Bulwark Shield", rarity: "rare", slot: "shield", classIds: ["warrior"], attackBonus: 0, defenseBonus: 10, magicBonus: 0, magicResistanceBonus: 1, price: 900, shopAvailable: false, passiveId: "brace" },
  { id: "duelists_kite", name: "Duelist's Kite", rarity: "rare", slot: "shield", classIds: ["warrior"], attackBonus: 0, defenseBonus: 6, magicBonus: 0, magicResistanceBonus: 2, price: 900, shopAvailable: false, passiveId: "parry" },
  { id: "sanctified_ward", name: "Sanctified Ward", rarity: "rare", slot: "shield", classIds: ["warrior", "axeman", "swordsman"], attackBonus: 0, defenseBonus: 3, magicBonus: 0, magicResistanceBonus: 7, price: 900, shopAvailable: false, passiveId: "warding-light" },
  { id: "ring_of_focus", name: "Ring of Focus", rarity: "rare", slot: "accessory", classIds: ["*"], attackBonus: 0, defenseBonus: 0, magicBonus: 0, accuracyBonus: 5, price: 450, shopAvailable: false },
  { id: "amulet_of_warding", name: "Amulet of Warding", rarity: "rare", slot: "accessory", classIds: ["*"], attackBonus: 0, defenseBonus: 0, magicBonus: 0, magicResistanceBonus: 8, price: 450, shopAvailable: false },
];

export interface GuildEquipmentRecipe {
  equipmentId: string;
  materials: Record<string, number>;
  goldFee: number;
  crafterSubclasses: string[];
  blueprints?: Record<string, number>;
}

export const EQUIPMENT_RECIPES: readonly GuildEquipmentRecipe[] = [
  { equipmentId: "iron_plate", materials: { iron_ore: 6, rawhide: 3, coal: 1 }, goldFee: 150, crafterSubclasses: ["blacksmith"] },
  { equipmentId: "chain_mail", materials: { iron_ore: 6, rawhide: 3, coal: 1 }, goldFee: 150, crafterSubclasses: ["blacksmith"] },
  { equipmentId: "leather_armor", materials: { cotton_fiber: 6, rawhide: 3 }, goldFee: 150, crafterSubclasses: ["tailor"] },
  { equipmentId: "apprentice_robe", materials: { cotton_fiber: 6, quartz: 3 }, goldFee: 150, crafterSubclasses: ["tailor"] },
  { equipmentId: "iron_helm", materials: { iron_ore: 2, rawhide: 1, coal: 1 }, goldFee: 50, crafterSubclasses: ["blacksmith"] },
  { equipmentId: "steel_cap", materials: { iron_ore: 2, rawhide: 1, coal: 1 }, goldFee: 50, crafterSubclasses: ["blacksmith"] },
  { equipmentId: "leather_hood", materials: { cotton_fiber: 2, rawhide: 1 }, goldFee: 50, crafterSubclasses: ["tailor"] },
  { equipmentId: "cloth_circlet", materials: { cotton_fiber: 2, quartz: 1 }, goldFee: 50, crafterSubclasses: ["tailor"] },
  { equipmentId: "iron_tower_shield", materials: { iron_ore: 4, rawhide: 2, coal: 1 }, goldFee: 100, crafterSubclasses: ["blacksmith"] },
  { equipmentId: "round_buckler", materials: { oak_timber: 4, rawhide: 2 }, goldFee: 100, crafterSubclasses: ["carpenter"] },
  { equipmentId: "prayer_buckler", materials: { oak_timber: 4, rawhide: 2 }, goldFee: 100, crafterSubclasses: ["carpenter"] },
  { equipmentId: "prayer_book", materials: { parchment: 4, ink: 2 }, goldFee: 100, crafterSubclasses: ["scribe"] },
  { equipmentId: "grimoire_of_shadows", materials: { parchment: 4, ink: 2 }, goldFee: 100, crafterSubclasses: ["scribe"] },
  { equipmentId: "copper_pendant", materials: { copper_ore: 2, garnet: 1 }, goldFee: 50, crafterSubclasses: ["jeweler"] },
  { equipmentId: "iron_ring", materials: { copper_ore: 2, garnet: 1 }, goldFee: 50, crafterSubclasses: ["jeweler"] },
  { equipmentId: "leather_gloves", materials: { rawhide: 3, cotton_fiber: 2 }, goldFee: 75, crafterSubclasses: ["tailor"] },
  { equipmentId: "traveler_boots", materials: { rawhide: 3, cotton_fiber: 2 }, goldFee: 75, crafterSubclasses: ["tailor"] },
  { equipmentId: "knights_claymore", materials: { iron_ore: 2, mythril_ore: 3, thick_hide: 2, coal: 2, ogre_tusk: 1 }, goldFee: 450, crafterSubclasses: ["blacksmith"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "bloodaxe", materials: { iron_ore: 2, mythril_ore: 3, thick_hide: 2, coal: 2, ruby: 1 }, goldFee: 450, crafterSubclasses: ["blacksmith"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "tempo_blade", materials: { iron_ore: 2, mythril_ore: 3, thick_hide: 2, coal: 2, harpy_feather: 1 }, goldFee: 450, crafterSubclasses: ["blacksmith"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "piercing_lance", materials: { oak_timber: 2, yew_wood: 3, thick_hide: 2, stag_antler: 1 }, goldFee: 450, crafterSubclasses: ["carpenter"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "ki_gauntlets", materials: { iron_ore: 2, mythril_ore: 3, thick_hide: 2, coal: 2, giant_sinew: 1 }, goldFee: 450, crafterSubclasses: ["blacksmith"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "shadow_dagger", materials: { iron_ore: 2, mythril_ore: 3, thick_hide: 2, coal: 2, bat_wing: 1 }, goldFee: 450, crafterSubclasses: ["blacksmith"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "longshot_bow", materials: { oak_timber: 2, yew_wood: 3, giant_sinew: 2, stag_antler: 1 }, goldFee: 450, crafterSubclasses: ["carpenter"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "ember_staff", materials: { oak_timber: 2, yew_wood: 3, mana_crystal: 2, flame_essence: 1 }, goldFee: 450, crafterSubclasses: ["carpenter"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "resonant_harp", materials: { oak_timber: 2, yew_wood: 3, giant_sinew: 2, siren_scale: 1 }, goldFee: 450, crafterSubclasses: ["carpenter"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "tide_staff", materials: { oak_timber: 2, yew_wood: 3, mana_crystal: 2, tide_essence: 1 }, goldFee: 450, crafterSubclasses: ["carpenter"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "stone_staff", materials: { oak_timber: 2, yew_wood: 3, mana_crystal: 2, stone_essence: 1 }, goldFee: 450, crafterSubclasses: ["carpenter"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "zephyr_staff", materials: { oak_timber: 2, yew_wood: 3, mana_crystal: 2, gale_essence: 1 }, goldFee: 450, crafterSubclasses: ["carpenter"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "storm_staff", materials: { oak_timber: 2, yew_wood: 3, mana_crystal: 2, spark_essence: 1 }, goldFee: 450, crafterSubclasses: ["carpenter"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "verdant_staff", materials: { oak_timber: 2, yew_wood: 3, mana_crystal: 2, bloom_essence: 1 }, goldFee: 450, crafterSubclasses: ["carpenter"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "frost_staff", materials: { oak_timber: 2, yew_wood: 3, mana_crystal: 2, frost_essence: 1 }, goldFee: 450, crafterSubclasses: ["carpenter"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "blessed_tome", materials: { parchment: 2, vellum: 3, arcane_ink: 2, sacred_ash: 1 }, goldFee: 450, crafterSubclasses: ["scribe"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "cursed_codex", materials: { parchment: 2, vellum: 3, arcane_ink: 2, grave_dust: 1 }, goldFee: 450, crafterSubclasses: ["scribe"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "fortress_plate", materials: { iron_ore: 3, mythril_ore: 5, thick_hide: 3, coal: 2, stone_heart: 1 }, goldFee: 450, crafterSubclasses: ["blacksmith"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "scouts_mail", materials: { iron_ore: 3, mythril_ore: 5, thick_hide: 3, coal: 2, wolf_pelt: 1 }, goldFee: 450, crafterSubclasses: ["blacksmith"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "shadow_leather", materials: { cotton_fiber: 3, spider_silk: 5, thick_hide: 3, bat_wing: 1 }, goldFee: 450, crafterSubclasses: ["tailor"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "scholars_robe", materials: { cotton_fiber: 3, spider_silk: 5, mana_crystal: 3, arcane_ink: 1 }, goldFee: 450, crafterSubclasses: ["tailor"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "bulwark_shield", materials: { iron_ore: 2, mythril_ore: 3, thick_hide: 2, coal: 2, stone_heart: 1 }, goldFee: 450, crafterSubclasses: ["blacksmith"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "duelists_kite", materials: { oak_timber: 2, yew_wood: 3, thick_hide: 2, harpy_feather: 1 }, goldFee: 450, crafterSubclasses: ["carpenter"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "sanctified_ward", materials: { oak_timber: 2, yew_wood: 3, thick_hide: 2, sacred_ash: 1 }, goldFee: 450, crafterSubclasses: ["carpenter"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "ring_of_focus", materials: { copper_ore: 1, silver_ore: 1, amethyst: 1 }, goldFee: 225, crafterSubclasses: ["jeweler"], blueprints: { rare_blueprint: 1 } },
  { equipmentId: "amulet_of_warding", materials: { copper_ore: 1, silver_ore: 1, sapphire: 1 }, goldFee: 225, crafterSubclasses: ["jeweler"], blueprints: { rare_blueprint: 1 } },
];

export const MATERIAL_SHOP_STOCK = [
  { id: "clean_water", name: "Clean Water", price: 5 },
  { id: "salt", name: "Salt", price: 5 },
  { id: "glass_flask", name: "Glass Flask", price: 10 },
  { id: "iron_ore", name: "Iron Ore", price: 10 },
  { id: "copper_ore", name: "Copper Ore", price: 10 },
  { id: "coal", name: "Coal", price: 10 },
  { id: "parchment", name: "Parchment", price: 10 },
  { id: "ink", name: "Ink", price: 10 },
  { id: "quartz", name: "Quartz", price: 15 },
  { id: "mana_crystal_dust", name: "Mana Crystal Dust", price: 15 },
  { id: "ember_shard", name: "Ember Shard", price: 15 },
  { id: "frost_shard", name: "Frost Shard", price: 15 },
  { id: "spark_shard", name: "Spark Shard", price: 15 },
] as const;

export const LIMITED_MATERIAL_SHOP_STOCK = [
  { id: "spice", name: "Spice", price: 60, stockPerVisit: 2 },
  { id: "vellum", name: "Vellum", price: 60, stockPerVisit: 2 },
  { id: "arcane_ink", name: "Arcane Ink", price: 60, stockPerVisit: 2 },
] as const;

export const LIMITED_CONSUMABLE_SHOP_STOCK = [
  { id: "phoenix_down", name: "Phoenix Down", price: 450, stockPerVisit: 2 },
  { id: "hi_potion", name: "Hi-Potion", price: 135, stockPerVisit: 2 },
  { id: "hi_ether", name: "Hi-Ether", price: 100, stockPerVisit: 2 },
  { id: "remedy", name: "Remedy", price: 130, stockPerVisit: 2 },
  { id: "calming_incense", name: "Calming Incense", price: 110, stockPerVisit: 2 },
] as const;

const SETTLEMENT_DEAL_ITEM_IDS: Record<
  GuildRegion,
  (typeof LIMITED_CONSUMABLE_SHOP_STOCK)[number]["id"]
> = {
  "whispering-forest": "hi_potion",
  "sunken-dungeon": "phoenix_down",
  "ember-caverns": "remedy",
  "fallen-citadel": "calming_incense",
};

export interface GuildConsumableRecipe {
  itemId: "hi_potion" | "hi_ether" | "remedy" | "calming_incense";
  materials: Record<string, number>;
  goldFee: number;
  crafterSubclasses: string[];
}

export const CONSUMABLE_RECIPES: readonly GuildConsumableRecipe[] = [
  {
    itemId: "hi_potion",
    materials: { moonpetal: 2, field_herb: 2, clean_water: 1, glass_flask: 1 },
    goldFee: 20,
    crafterSubclasses: ["alchemist"],
  },
  {
    itemId: "hi_ether",
    materials: { mana_crystal: 1, mana_crystal_dust: 2, clean_water: 1, glass_flask: 1 },
    goldFee: 20,
    crafterSubclasses: ["alchemist"],
  },
  {
    itemId: "remedy",
    materials: { moonpetal: 2, bitterroot: 1, eyebright: 1, glass_flask: 1 },
    goldFee: 20,
    crafterSubclasses: ["herbalist"],
  },
  {
    itemId: "calming_incense",
    materials: { calm_lavender: 2, pungent_root: 1 },
    goldFee: 20,
    crafterSubclasses: ["herbalist"],
  },
];

type GatheringType = "mining" | "hunting" | "foraging" | "fishing";
type MaterialTier = 1 | 2 | 3;
type TierPools = Record<MaterialTier, readonly string[]>;

const GATHERING_DISPATCHES: Record<GatheringType, { name: string; specialist: readonly string[] }> = {
  mining: { name: "Ore Prospect", specialist: ["miner"] },
  hunting: { name: "Hunt", specialist: ["hunter"] },
  foraging: { name: "Forage", specialist: ["herbalist", "scout"] },
  fishing: { name: "Fishing Trip", specialist: ["fisher"] },
} as const;

const REGIONAL_GATHERING_POOLS: Record<GuildRegion, Record<GatheringType, TierPools>> = {
  "whispering-forest": {
    mining: {
      1: ["iron_ore", "copper_ore", "quartz", "garnet", "mana_crystal_dust"],
      2: ["emerald", "mana_crystal"],
      3: [],
    },
    hunting: {
      1: ["rawhide", "raw_meat", "beast_fang", "beast_bone", "beast_sinew", "slime_gel"],
      2: ["thick_hide", "spider_silk", "wolf_pelt", "stag_antler", "harpy_feather", "giant_sinew"],
      3: ["griffon_feather"],
    },
    foraging: {
      1: ["field_herb", "oak_timber", "cotton_fiber", "linen", "bitterroot", "songbell", "pungent_root", "eyebright", "spore_cap", "honey"],
      2: ["yew_wood", "calm_lavender", "moonpetal", "ginseng_root", "rare_mushroom"],
      3: ["spiritwood", "elder_leaf", "golden_fruit"],
    },
    fishing: {
      1: ["fresh_fish", "salt", "fish_scale"],
      2: [],
      3: [],
    },
  },
  "sunken-dungeon": {
    mining: {
      1: ["iron_ore", "copper_ore", "quartz", "garnet", "mana_crystal_dust", "frost_shard", "spark_shard"],
      2: ["silver_ore", "mythril_ore", "mana_crystal", "amethyst", "sapphire", "stone_essence", "tide_essence", "frost_essence"],
      3: [],
    },
    hunting: {
      1: ["rawhide", "raw_meat", "beast_fang", "beast_bone", "beast_sinew", "slime_gel"],
      2: ["spider_silk", "bat_wing", "ogre_tusk", "spider_fang", "venom_sac", "grave_dust"],
      3: [],
    },
    foraging: {
      1: ["field_herb", "bitterroot", "pungent_root", "eyebright", "spore_cap"],
      2: ["rare_mushroom"],
      3: [],
    },
    fishing: {
      1: ["fresh_fish", "salt", "fish_scale"],
      2: ["driftwood", "pearl", "siren_scale", "tide_essence"],
      3: ["black_pearl"],
    },
  },
  "ember-caverns": {
    mining: {
      1: ["iron_ore", "copper_ore", "quartz", "garnet", "mana_crystal_dust", "coal", "sulfur", "ember_shard"],
      2: ["mythril_ore", "ruby", "mana_crystal", "flame_essence", "stone_essence"],
      3: ["adamantite_ore", "gold_ore", "diamond", "aether_shard"],
    },
    hunting: {
      1: ["rawhide", "raw_meat", "beast_fang", "beast_bone", "beast_sinew", "slime_gel"],
      2: ["thick_hide", "giant_sinew", "harpy_feather", "fine_meat"],
      3: ["dragonhide", "wyrm_sinew", "dragon_scale", "dragon_fang"],
    },
    foraging: {
      1: ["field_herb", "pungent_root", "eyebright", "aloe", "fireroot"],
      2: [],
      3: [],
    },
    fishing: {
      1: ["fresh_fish", "salt", "fish_scale"],
      2: [],
      3: [],
    },
  },
  "fallen-citadel": {
    mining: {
      1: ["iron_ore", "copper_ore", "quartz", "garnet", "mana_crystal_dust", "frost_shard", "spark_shard"],
      2: ["silver_ore", "moonstone", "mana_crystal", "spark_essence", "frost_essence"],
      3: ["adamantite_ore", "gold_ore", "diamond", "starstone", "aether_shard"],
    },
    hunting: {
      1: ["rawhide", "raw_meat", "beast_fang", "beast_bone", "beast_sinew", "slime_gel"],
      2: ["bat_wing", "grave_dust"],
      3: [],
    },
    foraging: {
      1: ["field_herb", "bitterroot", "pungent_root", "eyebright"],
      2: ["calm_lavender", "moonpetal", "night_orchid", "sacred_ash"],
      3: [],
    },
    fishing: {
      1: ["fresh_fish", "salt", "fish_scale"],
      2: [],
      3: [],
    },
  },
};

function getGatheringDispatch(type: GuildDispatch["type"]) {
  switch (type) {
    case "mining":
    case "hunting":
    case "foraging":
    case "fishing":
      return { type, ...GATHERING_DISPATCHES[type] };
    default:
      return undefined;
  }
}

function hasSubclass(
  dispatch: GuildDispatch,
  roster: GuildUnit[],
  subclass: string,
): boolean {
  return dispatch.unitIds.some((id) =>
    roster.find((unit) => unit.id === id)?.subclass.toLowerCase() === subclass,
  );
}

function getTierChances(
  dispatch: GuildDispatch,
  roster: GuildUnit[],
  clearedRegions: GuildRegion[],
  pools: TierPools,
): Record<MaterialTier, number> {
  const base = {
    1: { 1: 1, 2: 0, 3: 0 },
    2: { 1: 0.78, 2: 0.22, 3: 0 },
    3: { 1: 0.68, 2: 0.3, 3: 0.02 },
    4: { 1: 0.55, 2: 0.38, 3: 0.07 },
  }[dispatch.duration] ?? { 1: 0.55, 2: 0.38, 3: 0.07 };
  const tier3Allowed = dispatch.duration >= 3 &&
    clearedRegions.includes(dispatch.region) &&
    pools[3].length > 0;
  const tier2Allowed = dispatch.duration >= 2 && pools[2].length > 0;
  const chances: Record<MaterialTier, number> = { ...base };
  if (!tier3Allowed) {
    chances[2] += chances[3];
    chances[3] = 0;
  }

  const gathering = getGatheringDispatch(dispatch.type);
  if (!gathering) {
    throw new Error(`Dispatch "${dispatch.id}" does not gather materials.`);
  }
  const hasMatchingSpecialist = dispatch.unitIds.some((id) => {
    const unit = roster.find((candidate) => candidate.id === id);
    return unit && gathering.specialist.includes(unit.subclass.toLowerCase());
  });
  const moveChanceToTier2 = (amount: number): void => {
    chances[1] -= amount;
    chances[2] += amount;
  };
  if (hasMatchingSpecialist && tier2Allowed) {
    if (tier3Allowed) {
      moveChanceToTier2(0.1);
      chances[1] -= 0.02;
      chances[3] += 0.02;
    } else {
      moveChanceToTier2(0.12);
    }
  }
  if (
    dispatch.type === "mining" &&
    tier2Allowed &&
    hasSubclass(dispatch, roster, "miner")
  ) {
    moveChanceToTier2(0.05);
  }
  if (
    dispatch.type === "fishing" &&
    tier2Allowed &&
    hasSubclass(dispatch, roster, "fisher")
  ) {
    if (tier3Allowed) {
      chances[1] -= 0.05;
      chances[3] += 0.05;
    } else {
      moveChanceToTier2(0.05);
    }
  }
  if (!tier2Allowed) {
    chances[1] += chances[2];
    chances[2] = 0;
  }
  if (pools[3].length === 0) {
    chances[2] += chances[3];
    chances[3] = 0;
  }
  return chances;
}

function getGatheredMaterials(
  dispatch: GuildDispatch,
  amount: number,
  roster: GuildUnit[],
  clearedRegions: GuildRegion[],
  random: () => number,
): Record<string, number> {
  const gathering = getGatheringDispatch(dispatch.type);
  if (!gathering) {
    throw new Error(`Dispatch "${dispatch.id}" does not gather materials.`);
  }
  const pools = REGIONAL_GATHERING_POOLS[dispatch.region][gathering.type];
  const chances = getTierChances(dispatch, roster, clearedRegions, pools);
  const tierRolls: MaterialTier[] = Array.from({ length: amount }, () => {
    const roll = random();
    if (roll < chances[1]) return 1;
    if (roll < chances[1] + chances[2]) return 2;
    return 3;
  });
  if (dispatch.duration === 4 && pools[2].length > 0 && !tierRolls.includes(2)) {
    const replaceIndex = tierRolls.findIndex((tier) => tier === 1 || tier === 3);
    if (replaceIndex >= 0) tierRolls[replaceIndex] = 2;
  }

  const rewards: Record<string, number> = {};
  for (const tier of tierRolls) {
    const materialPool = pools[tier].length > 0
      ? pools[tier]
      : pools[tier === 3 ? 2 : 1];
    const index = Math.min(Math.floor(random() * materialPool.length), materialPool.length - 1);
    const material = materialPool[index];
    rewards[material] = (rewards[material] ?? 0) + 1;
  }
  return rewards;
}

function getGatheringYield(
  duration: number,
  unitIds: string[],
  roster: GuildUnit[],
  specialists: readonly string[],
): number {
  const baseYield = [0, 3, 7, 12, 16][duration] ?? 0;
  const matchingSpecialist = unitIds.some((id) => {
    const unit = roster.find((candidate) => candidate.id === id);
    return unit && specialists.some((specialist) => specialist === unit.subclass.toLowerCase());
  });
  return baseYield +
    Math.ceil(duration / 2) * (unitIds.length - 1) +
    (matchingSpecialist ? Math.ceil(duration / 2) : 0);
}

export function createGuildState(
  roster: GuildUnit[],
  options: { guildName?: string; leaderId?: string } = {},
): GuildState {
  const orderedSquad = options.leaderId
    ? [options.leaderId, ...roster.filter((unit) => unit.id !== options.leaderId).map((unit) => unit.id)]
    : roster.map((unit) => unit.id);
  return {
    schemaVersion: 3,
    guildName: options.guildName?.trim() || "Wayfarers",
    ...(options.leaderId ? { leaderId: options.leaderId } : {}),
    gold: 250,
    reputation: 0,
    roster: roster.map((unit) => ({ ...unit, state: "idle", equipment: [] })),
    squadIds: orderedSquad.slice(0, options.leaderId ? 5 : 4),
    campSupportIds: [],
    currentLocationId: "hollow-brook",
    cityOffers: {},
    inventory: {},
    carriedSupplies: { potion: 3, phoenix_down: 1 },
    materials: { iron_ore: 2, oak_timber: 2, field_herb: 2, clean_water: 2 },
    limitedShopStock: Object.fromEntries(
      LIMITED_MATERIAL_SHOP_STOCK.map((item) => [item.id, item.stockPerVisit]),
    ),
    limitedConsumableStock: Object.fromEntries(
      LIMITED_CONSUMABLE_SHOP_STOCK.map((item) => [item.id, item.stockPerVisit]),
    ),
    ownedEquipment: [],
    dispatches: [],
    dispatchLog: [],
    settlementFavors: {
      "whispering-forest": 0,
      "sunken-dungeon": 0,
      "ember-caverns": 0,
      "fallen-citadel": 0,
    },
    settlementBonusStockUsed: {
      "whispering-forest": false,
      "sunken-dungeon": false,
      "ember-caverns": false,
      "fallen-citadel": false,
    },
    settlementDealUsed: {
      "whispering-forest": false,
      "sunken-dungeon": false,
      "ember-caverns": false,
      "fallen-citadel": false,
    },
    morale: 50,
    reconBattles: {
      "whispering-forest": 0,
      "sunken-dungeon": 0,
      "ember-caverns": 0,
      "fallen-citadel": 0,
    },
    codexTags: [],
    questBoard: createGuildQuestBoard("whispering-forest", 1),
    questBoardRegion: "whispering-forest",
    questRotation: createGuildQuestBoard("whispering-forest", 1).length,
    clearedCampaignNodeIds: [],
    campaignRouteChoices: {},
    recruitedUnitIds: [],
    clearedRegions: [],
    defeatedMiniBossIds: [],
    defeatedBossIds: [],
    completedBattles: 0,
    lastWoundedRecoveryBattle: 0,
    appliedBattleIds: [],
  };
}

export const FIELD_CAMP_SUPPORT_SLOTS = 2;
export const GUILD_RECRUITMENT_FEE = 100;

const RECRUIT_FIRST_NAMES = [
  "Aren", "Bryn", "Corin", "Della", "Eris", "Fenn", "Galen", "Hale",
  "Ira", "Jory", "Kest", "Linn", "Maren", "Noll", "Oren", "Perrin",
] as const;
const RECRUIT_LAST_NAMES = [
  "Ashford", "Briar", "Cairn", "Dusk", "Emberly", "Fen", "Grey", "Harth",
  "Ives", "Keen", "Lark", "Morrow", "North", "Rowan", "Vale", "Wren",
] as const;

function createGeneratedName(
  existingNames: ReadonlySet<string>,
  random: () => number,
): string {
  for (let attempt = 0; attempt < 32; attempt += 1) {
    const firstName = RECRUIT_FIRST_NAMES[randomIndex(RECRUIT_FIRST_NAMES.length, random)];
    const lastName = RECRUIT_LAST_NAMES[randomIndex(RECRUIT_LAST_NAMES.length, random)];
    const name = `${firstName} ${lastName}`;
    if (!existingNames.has(name.toLocaleLowerCase())) return name;
  }
  const firstName = RECRUIT_FIRST_NAMES[randomIndex(RECRUIT_FIRST_NAMES.length, random)];
  const lastName = RECRUIT_LAST_NAMES[randomIndex(RECRUIT_LAST_NAMES.length, random)];
  return `${firstName} ${lastName} ${existingNames.size + 1}`;
}

function createGuildCandidate(
  cityId: CityLocationId,
  battleCycle: number,
  completedBattles: number,
  existingNames: ReadonlySet<string>,
  random: () => number,
): GuildUnit {
  const classOption = PLAYER_CLASSES[randomIndex(PLAYER_CLASSES.length, random)];
  const raceOption = PLAYER_RACES[randomIndex(PLAYER_RACES.length, random)];
  return {
    id: `candidate-${cityId}-${battleCycle}`,
    name: createGeneratedName(existingNames, random),
    race: raceOption.id,
    classId: classOption.id,
    className: classOption.name,
    level: Math.min(25, Math.max(1, completedBattles + 1)),
    experience: 0,
    masteryPoints: 0,
    subclass: GUILD_SUBCLASSES[randomIndex(GUILD_SUBCLASSES.length, random)],
    personalityTrait: PERSONALITY_TRAITS[randomIndex(PERSONALITY_TRAITS.length, random)],
    backgroundTrait: BACKGROUND_TRAITS[randomIndex(BACKGROUND_TRAITS.length, random)],
    state: "idle",
    equipment: [],
  };
}

export function prepareCityServices(
  state: GuildState,
  cityId: CityLocationId,
  random: () => number = Math.random,
): GuildState {
  if (!isCityLocationId(cityId)) {
    throw new Error(`"${cityId}" is not a city.`);
  }
  const existing = state.cityOffers[cityId];
  if (existing?.battleCycle === state.completedBattles) return state;

  let event: CityServiceOffer["event"];
  let merchantItemId: CityServiceOffer["merchantItemId"];
  if (randomValue(random) < 0.2) {
    event = randomValue(random) < 0.5 ? "festival" : "merchant";
    if (event === "merchant") {
      const merchantItems = cityId === "hollow-brook"
        ? ["potion"] as const
        : ["phoenix_down", "hi_potion", "hi_ether", "remedy", "calming_incense"] as const;
      merchantItemId = merchantItems[randomIndex(merchantItems.length, random)];
    }
  }
  const recruitCandidate = state.roster.length < 25 && randomValue(random) < 0.1
    ? createGuildCandidate(
        cityId,
        state.completedBattles,
        state.completedBattles,
        new Set(state.roster.map((unit) => unit.name.toLocaleLowerCase())),
        random,
      )
    : undefined;
  return {
    ...state,
    cityOffers: {
      ...state.cityOffers,
      [cityId]: {
        battleCycle: state.completedBattles,
        ...(event ? { event } : {}),
        eventClaimed: false,
        ...(merchantItemId ? { merchantItemId } : {}),
        ...(recruitCandidate ? { recruitCandidate } : {}),
        recruitHired: false,
      },
    },
  };
}

export function claimCityFestival(state: GuildState, cityId: CityLocationId): GuildState {
  const offer = state.cityOffers[cityId];
  if (
    !offer ||
    offer.battleCycle !== state.completedBattles ||
    offer.event !== "festival" ||
    offer.eventClaimed
  ) {
    return state;
  }
  return {
    ...state,
    morale: adjustMorale(state.morale, 5),
    cityOffers: {
      ...state.cityOffers,
      [cityId]: { ...offer, eventClaimed: true },
    },
  };
}

export function buyCityMerchantOffer(
  state: GuildState,
  cityId: CityLocationId,
): GuildState {
  const offer = state.cityOffers[cityId];
  if (
    !offer ||
    offer.battleCycle !== state.completedBattles ||
    offer.event !== "merchant" ||
    offer.eventClaimed ||
    !offer.merchantItemId
  ) {
    return state;
  }
  const item = offer.merchantItemId === "potion"
    ? { id: "potion" as const, price: 45 }
    : LIMITED_CONSUMABLE_SHOP_STOCK.find((candidate) =>
      candidate.id === offer.merchantItemId,
    );
  if (!item) return state;
  const price = getGuildShopPrice(
    state,
    getWorldLocation(cityId).region,
    item.price,
    20,
  );
  if (state.gold < price) return state;
  return {
    ...state,
    gold: state.gold - price,
    inventory: {
      ...state.inventory,
      [item.id]: (state.inventory[item.id] ?? 0) + 1,
    },
    cityOffers: {
      ...state.cityOffers,
      [cityId]: { ...offer, eventClaimed: true },
    },
  };
}

export function hireCityRecruitCandidate(
  state: GuildState,
  cityId: CityLocationId,
): GuildState {
  const offer = state.cityOffers[cityId];
  const candidate = offer?.recruitCandidate;
  if (
    !offer ||
    offer.battleCycle !== state.completedBattles ||
    offer.recruitHired ||
    !candidate ||
    state.roster.length >= 25 ||
    state.gold < GUILD_RECRUITMENT_FEE
  ) {
    return state;
  }
  return {
    ...state,
    gold: state.gold - GUILD_RECRUITMENT_FEE,
    roster: [...state.roster, { ...candidate }],
    cityOffers: {
      ...state.cityOffers,
      [cityId]: { ...offer, recruitHired: true },
    },
  };
}

export function transferGuildSupply(
  state: GuildState,
  itemId: string,
  count: number,
  direction: "to-party" | "to-storage",
): GuildState {
  const isSupply = itemId === "potion" ||
    LIMITED_CONSUMABLE_SHOP_STOCK.some((item) => item.id === itemId);
  if (!isSupply || !Number.isInteger(count) || count <= 0) return state;
  const source = direction === "to-party" ? state.inventory : state.carriedSupplies;
  if ((source[itemId] ?? 0) < count) return state;
  const destination = direction === "to-party" ? state.carriedSupplies : state.inventory;
  return {
    ...state,
    [direction === "to-party" ? "inventory" : "carriedSupplies"]: {
      ...source,
      [itemId]: (source[itemId] ?? 0) - count,
    },
    [direction === "to-party" ? "carriedSupplies" : "inventory"]: {
      ...destination,
      [itemId]: (destination[itemId] ?? 0) + count,
    },
  };
}

export function travelGuildToLocation(
  state: GuildState,
  destinationId: WorldLocationId,
): GuildState {
  if (
    !isWorldLocationId(destinationId) ||
    !canTravelToWorldLocation(
      state.currentLocationId,
      destinationId,
      state.clearedCampaignNodeIds,
    )
  ) {
    return state;
  }
  return {
    ...state,
    currentLocationId: destinationId,
  };
}

export function setGuildCampSupportMember(
  state: GuildState,
  unitId: string,
): GuildState {
  const unit = state.roster.find((candidate) => candidate.id === unitId);
  if (!unit || unit.state !== "idle" || state.squadIds.includes(unitId)) return state;
  const selected = state.campSupportIds.includes(unitId);
  if (selected) {
    return {
      ...state,
      campSupportIds: state.campSupportIds.filter((id) => id !== unitId),
    };
  }
  if (state.campSupportIds.length >= FIELD_CAMP_SUPPORT_SLOTS) return state;
  return { ...state, campSupportIds: [...state.campSupportIds, unitId] };
}

export function removeGuildMember(state: GuildState, unitId: string): GuildState {
  const member = state.roster.find((unit) => unit.id === unitId);
  if (!member || member.state === "on-dispatch" || unitId === state.leaderId) return state;
  const squadIds = state.squadIds.filter((id) => id !== unitId);
  if (squadIds.length === 0) return state;
  return {
    ...state,
    roster: state.roster.filter((unit) => unit.id !== unitId),
    squadIds,
    campSupportIds: state.campSupportIds.filter((id) => id !== unitId),
  };
}

export function getGuildRank(reputation: number): { rank: number; squadSize: number; dispatchSlots: number } {
  if (reputation >= 2100) return { rank: 5, squadSize: 9, dispatchSlots: 5 };
  if (reputation >= 1400) return { rank: 4, squadSize: 8, dispatchSlots: 5 };
  if (reputation >= 800) return { rank: 3, squadSize: 7, dispatchSlots: 4 };
  if (reputation >= 300) return { rank: 2, squadSize: 6, dispatchSlots: 3 };
  return { rank: 1, squadSize: 5, dispatchSlots: 2 };
}

export function getGuildSettlementStanding(favors: number): number {
  if (favors >= 6) return 3;
  if (favors >= 3) return 2;
  if (favors >= 1) return 1;
  return 0;
}

export function getGuildShopDiscountPercent(
  state: GuildState,
  region: GuildRegion,
  additionalDiscountPercent = 0,
): number {
  const standing = getGuildSettlementStanding(state.settlementFavors[region]);
  const standingDiscount = standing >= 3 ? 10 : standing >= 1 ? 5 : 0;
  return Math.min(25, standingDiscount + additionalDiscountPercent);
}

export function getGuildShopPrice(
  state: GuildState,
  region: GuildRegion,
  basePrice: number,
  additionalDiscountPercent = 0,
): number {
  return Math.max(
    1,
    Math.floor(basePrice * (1 - getGuildShopDiscountPercent(
      state,
      region,
      additionalDiscountPercent,
    ) / 100)),
  );
}

export function hasGuildSettlementBonusStock(
  state: GuildState,
  region: GuildRegion,
): boolean {
  return getGuildSettlementStanding(state.settlementFavors[region]) >= 2 &&
    !state.settlementBonusStockUsed[region];
}

export function getGuildSettlementDeal(
  state: GuildState,
  region: GuildRegion,
): { itemId: (typeof LIMITED_CONSUMABLE_SHOP_STOCK)[number]["id"]; name: string; price: number } | undefined {
  if (
    getGuildSettlementStanding(state.settlementFavors[region]) < 2 ||
    state.settlementDealUsed[region]
  ) {
    return undefined;
  }
  const itemId = SETTLEMENT_DEAL_ITEM_IDS[region];
  const item = LIMITED_CONSUMABLE_SHOP_STOCK.find((candidate) => candidate.id === itemId);
  if (!item) throw new Error(`No settlement deal item exists for "${itemId}".`);
  return {
    itemId,
    name: item.name,
    price: getGuildShopPrice(state, region, item.price, 20),
  };
}

function getQuestUnlockRank(state: GuildState, region: GuildRegion): number {
  const rank = getGuildRank(state.reputation).rank;
  const standingBonus =
    getGuildSettlementStanding(state.settlementFavors[region]) >= 3 ? 1 : 0;
  return Math.min(5, rank + standingBonus);
}

function canUseLimitedStockBonus(
  state: GuildState,
  region: GuildRegion,
  stock: number,
): boolean {
  return Number.isInteger(stock) &&
    (stock > 0 || hasGuildSettlementBonusStock(state, region));
}

export function isGuildRareConsumableShopOpen(region: GuildRegion): boolean {
  return region !== "whispering-forest";
}

export function chooseGuildCampaignRoute(
  state: GuildState,
  splitId: "ember-caverns" | "fallen-citadel",
  routeId: CampaignRouteChoice,
): GuildState {
  return {
    ...state,
    campaignRouteChoices: chooseCampaignRoute(
      state.campaignRouteChoices ?? {},
      splitId,
      routeId,
    ),
  };
}

export function awardRecruitsForClearedNode(
  state: GuildState,
  clearedNodeId: string,
  random: () => number = Math.random,
): GuildState {
  const isCampaignEncounter = FULL_CAMPAIGN_NODES.some((node) => node.id === clearedNodeId) ||
    SIDE_MISSION_NODES.some((node) => node.id === clearedNodeId);
  if (!isCampaignEncounter) return state;
  const alreadyCleared = state.clearedCampaignNodeIds.includes(clearedNodeId);
  const clearedCampaignNodeIds = alreadyCleared
    ? state.clearedCampaignNodeIds
    : [...state.clearedCampaignNodeIds, clearedNodeId];
  if (!isRecruitCampaignNodeId(clearedNodeId)) {
    return alreadyCleared ? state : { ...state, clearedCampaignNodeIds };
  }
  if (alreadyCleared) return state;
  const availableRecruits = getRecruitsUnlockedByClearedNodes(new Set([clearedNodeId]));
  const recruitedUnitIds = [...state.recruitedUnitIds];
  const roster = [...state.roster];
  for (const recruit of availableRecruits) {
    if (recruitedUnitIds.includes(recruit.id)) continue;
    if (recruit.routeExclusivity) {
      const routeFamily = recruit.routeExclusivity === "hidden-trail" ||
          recruit.routeExclusivity === "main-pass"
        ? "chapter-20"
        : "chapter-28";
      const conflictingRouteAlreadyChosen = recruitedUnitIds.some((id) => {
        const existing = getRecruitById(id);
        if (!existing?.routeExclusivity) return false;
        const existingFamily = existing.routeExclusivity === "hidden-trail" ||
            existing.routeExclusivity === "main-pass"
          ? "chapter-20"
          : "chapter-28";
        return routeFamily === existingFamily &&
          existing.routeExclusivity !== recruit.routeExclusivity;
      });
      if (conflictingRouteAlreadyChosen) continue;
    }
    recruitedUnitIds.push(recruit.id);
    if (roster.some((unit) => unit.id === recruit.id) || roster.length >= 25) continue;
    const classOption = PLAYER_CLASSES[randomIndex(PLAYER_CLASSES.length, random)];
    const raceOption = PLAYER_RACES[randomIndex(PLAYER_RACES.length, random)];
    roster.push({
      id: `guild-recruit-${recruit.id}`,
      name: createGeneratedName(
        new Set(roster.map((unit) => unit.name.toLocaleLowerCase())),
        random,
      ),
      race: raceOption.id,
      classId: classOption.id,
      className: classOption.name,
      level: recruit.level,
      experience: 0,
      masteryPoints: 0,
      subclass: GUILD_SUBCLASSES[randomIndex(GUILD_SUBCLASSES.length, random)],
      personalityTrait: PERSONALITY_TRAITS[randomIndex(PERSONALITY_TRAITS.length, random)],
      backgroundTrait: BACKGROUND_TRAITS[randomIndex(BACKGROUND_TRAITS.length, random)],
      state: "idle",
      equipment: [],
    });
  }
  return {
    ...state,
    clearedCampaignNodeIds,
    recruitedUnitIds,
    roster,
  };
}

export function setGuildQuestRegion(state: GuildState, region: GuildRegion): GuildState {
  if (!isGuildRegion(region) || region === state.questBoardRegion) return state;
  const acceptedOffers = state.questBoard.filter((offer) => offer.acceptedDispatchId);
  const rank = getGuildRank(state.reputation).rank;
  const unlockRank = getQuestUnlockRank(state, region);
  const openSlots = Math.max(0, getGuildQuestBoardSize(rank) - acceptedOffers.length);
  const nextOffers = createGuildQuestBoard(region, rank, state.questRotation, unlockRank)
    .slice(0, openSlots);
  return {
    ...state,
    questBoardRegion: region,
    questBoard: [...acceptedOffers, ...nextOffers],
    questRotation: state.questRotation + nextOffers.length,
  };
}

export function getGuildPlayerProgressForBattle(
  state: GuildState,
  activePlayers: readonly GuildPlayerProgress[],
  experiencePerUnit: number,
): GuildPlayerProgress[] {
  if (!Number.isFinite(experiencePerUnit) || experiencePerUnit < 0) {
    throw new Error("Battle experience per unit must be a non-negative number.");
  }
  const activeById = new Map(activePlayers.map((player) => [player.id, player]));
  return state.roster.map((unit) => {
    const active = activeById.get(unit.id);
    const trainingDispatch = state.dispatches.find((dispatch) =>
      dispatch.type === "training" && dispatch.unitIds.includes(unit.id),
    );
    const hasScholar = trainingDispatch?.unitIds.some((id) =>
      state.roster.find((candidate) => candidate.id === id)?.subclass.toLowerCase() === "scholar",
    ) ?? false;
    const experienceRate = trainingDispatch ? (hasScholar ? 1.2 : 1) : 0.5;
    let level = active?.level ?? unit.level;
    let experience = active?.experience ??
      unit.experience + Math.floor(experiencePerUnit * experienceRate);
    while (level < 25 && experience >= 100 + 10 * level) {
      experience -= 100 + 10 * level;
      level += 1;
    }
    return { id: unit.id, level, experience };
  });
}

export function canEquipGuildEquipment(
  unit: Pick<GuildUnit, "classId">,
  equipment: EquipmentDefinition,
): boolean {
  return equipment.classIds.includes("*") || equipment.classIds.includes(unit.classId);
}

export function promoteGuildUnit(
  state: GuildState,
  unitId: string,
  path: PromotionPath,
  element?: PromotionElement,
): GuildState {
  const unit = state.roster.find((candidate) => candidate.id === unitId);
  if (!unit) {
    throw new Error(`Cannot promote unknown guild unit "${unitId}".`);
  }
  if (unit.level < PROMOTION_LEVEL) {
    throw new Error(`${unit.name} must reach level ${PROMOTION_LEVEL} before promotion.`);
  }
  if (unit.promotion) {
    throw new Error(`${unit.name} has already chosen a promotion path.`);
  }
  if (unit.state === "on-dispatch") {
    throw new Error(`${unit.name} cannot promote while on dispatch.`);
  }
  const option = getPromotionOptions(unit.classId).find(
    (candidate) => candidate.path === path,
  );
  if (!option) {
    throw new Error(`Path "${path}" is not available to ${unit.className}.`);
  }
  const promotion: UnitPromotion = {
    path: option.path,
    promotedClassName: option.promotedClassName,
    ...(option.requiresElement && element ? { element } : {}),
  };
  validateUnitPromotion(unit.classId, promotion);
  return {
    ...state,
    roster: state.roster.map((candidate) =>
      candidate.id === unitId
        ? { ...candidate, className: option.promotedClassName, promotion }
        : candidate,
    ),
  };
}

export function setSquadMember(state: GuildState, unitId: string): GuildState {
  const unit = state.roster.find((candidate) => candidate.id === unitId);
  if (
    !unit ||
    unit.state === "on-dispatch" ||
    state.campSupportIds.includes(unitId)
  ) return state;
  const maxSize = getGuildRank(state.reputation).squadSize;
  const selected = state.squadIds.includes(unitId);
  if (!selected && unit.state === "wounded") return state;
  if (selected && (state.squadIds.length === 1 || unitId === state.leaderId)) return state;
  const squadIds = selected
    ? state.squadIds.filter((id) => id !== unitId)
    : state.squadIds.length < maxSize
      ? [...state.squadIds, unitId]
      : state.squadIds;
  return { ...state, squadIds };
}

export function recoverWoundedGuildUnit(state: GuildState, unitId: string): GuildState {
  const canRecover = state.completedBattles > state.lastWoundedRecoveryBattle;
  const hasCaregiver = state.roster.some((unit) =>
    unit.state !== "on-dispatch" &&
    ["maid", "butler"].includes(unit.subclass.toLowerCase()),
  );
  const target = state.roster.find((unit) => unit.id === unitId);
  if (!canRecover || !hasCaregiver || !target || target.state !== "wounded") return state;

  return {
    ...state,
    lastWoundedRecoveryBattle: state.completedBattles,
    roster: state.roster.map((unit) =>
      unit.id === unitId ? { ...unit, state: "idle" } : unit,
    ),
  };
}

export function equipGuildItem(state: GuildState, unitId: string, equipmentId: string): GuildState {
  const equipment = EQUIPMENT.find((item) => item.id === equipmentId);
  if (!equipment || !state.ownedEquipment.includes(equipmentId)) return state;
  const roster = state.roster.map((unit) => {
    if (unit.id !== unitId || !canEquipGuildEquipment(unit, equipment) || unit.state === "on-dispatch") {
      return unit;
    }
    if (equipment.slot === "accessory") {
      const accessoryCount = unit.equipment.filter((id) =>
        EQUIPMENT.find((item) => item.id === id)?.slot === "accessory",
      ).length;
      if (unit.equipment.includes(equipmentId) || accessoryCount >= 3) return unit;
      return { ...unit, equipment: [...unit.equipment, equipmentId] };
    }
    return {
      ...unit,
      equipment: [...unit.equipment.filter((id) => {
        const oldItem = EQUIPMENT.find((candidate) => candidate.id === id);
        return oldItem?.slot !== equipment.slot;
      }), equipmentId],
    };
  });
  return { ...state, roster };
}

export function buyGuildEquipment(
  state: GuildState,
  equipmentId: string,
  region: GuildRegion = "whispering-forest",
): GuildState {
  const equipment = EQUIPMENT.find((item) => item.id === equipmentId);
  const price = equipment ? getGuildShopPrice(state, region, equipment.price) : 0;
  if (
    !equipment ||
    equipment.shopAvailable === false ||
    state.ownedEquipment.includes(equipmentId) ||
    state.gold < price
  ) {
    return state;
  }
  return {
    ...state,
    gold: state.gold - price,
    ownedEquipment: [...state.ownedEquipment, equipmentId],
  };
}

export function craftGuildEquipment(state: GuildState, equipmentId: string): GuildState {
  const recipe = EQUIPMENT_RECIPES.find((candidate) => candidate.equipmentId === equipmentId);
  if (
    !recipe ||
    !EQUIPMENT.some((item) => item.id === equipmentId) ||
    state.ownedEquipment.includes(equipmentId) ||
    state.gold < recipe.goldFee ||
    !state.roster.some((unit) =>
      unit.state !== "on-dispatch" &&
      recipe.crafterSubclasses.includes(unit.subclass.toLowerCase()),
    ) ||
    Object.entries(recipe.materials).some(([materialId, count]) =>
      (state.materials[materialId] ?? 0) < count,
    ) ||
    Object.entries(recipe.blueprints ?? {}).some(([blueprintId, count]) =>
      (state.inventory[blueprintId] ?? 0) < count,
    )
  ) {
    return state;
  }
  const materials = { ...state.materials };
  for (const [materialId, count] of Object.entries(recipe.materials)) {
    materials[materialId] = (materials[materialId] ?? 0) - count;
  }
  const inventory = { ...state.inventory };
  for (const [blueprintId, count] of Object.entries(recipe.blueprints ?? {})) {
    inventory[blueprintId] = (inventory[blueprintId] ?? 0) - count;
  }
  return {
    ...state,
    gold: state.gold - recipe.goldFee,
    materials,
    inventory,
    ownedEquipment: [...state.ownedEquipment, equipmentId],
  };
}

export function buyGuildItem(
  state: GuildState,
  itemId: "potion" | (typeof LIMITED_CONSUMABLE_SHOP_STOCK)[number]["id"],
  region: GuildRegion = "whispering-forest",
): GuildState {
  if (itemId === "potion") {
    const price = getGuildShopPrice(state, region, 45);
    if (state.gold < price) return state;
    return {
      ...state,
      gold: state.gold - price,
      inventory: { ...state.inventory, potion: (state.inventory.potion ?? 0) + 1 },
    };
  }
  const shopItem = LIMITED_CONSUMABLE_SHOP_STOCK.find((item) => item.id === itemId);
  if (!shopItem) return state;
  const stock = state.limitedConsumableStock[itemId];
  if (
    !isGuildRareConsumableShopOpen(region) ||
    !canUseLimitedStockBonus(state, region, stock) ||
    state.gold < getGuildShopPrice(state, region, shopItem.price)
  ) {
    return state;
  }
  const price = getGuildShopPrice(state, region, shopItem.price);
  return {
    ...state,
    gold: state.gold - price,
    inventory: { ...state.inventory, [itemId]: (state.inventory[itemId] ?? 0) + 1 },
    limitedConsumableStock: {
      ...state.limitedConsumableStock,
      [itemId]: Math.max(0, stock - 1),
    },
    settlementBonusStockUsed: stock > 0
      ? state.settlementBonusStockUsed
      : { ...state.settlementBonusStockUsed, [region]: true },
  };
}

export function buyGuildSettlementDeal(
  state: GuildState,
  region: GuildRegion,
): GuildState {
  const deal = getGuildSettlementDeal(state, region);
  if (!deal || state.gold < deal.price) return state;
  return {
    ...state,
    gold: state.gold - deal.price,
    inventory: {
      ...state.inventory,
      [deal.itemId]: (state.inventory[deal.itemId] ?? 0) + 1,
    },
    settlementDealUsed: { ...state.settlementDealUsed, [region]: true },
  };
}

export function buyGuildMaterial(
  state: GuildState,
  materialId: string,
  region: GuildRegion = "whispering-forest",
): GuildState {
  const material = MATERIAL_SHOP_STOCK.find((item) => item.id === materialId)
    ?? LIMITED_MATERIAL_SHOP_STOCK.find((item) => item.id === materialId);
  const price = material ? getGuildShopPrice(state, region, material.price) : 0;
  if (!material || state.gold < price) return state;
  const remainingLimitedStock = state.limitedShopStock[material.id];
  if (
    "stockPerVisit" in material &&
    !canUseLimitedStockBonus(state, region, remainingLimitedStock)
  ) {
    return state;
  }
  return {
    ...state,
    gold: state.gold - price,
    materials: {
      ...state.materials,
      [material.id]: (state.materials[material.id] ?? 0) + 1,
    },
    ...("stockPerVisit" in material
      ? {
          limitedShopStock: {
            ...state.limitedShopStock,
            [material.id]: Math.max(0, remainingLimitedStock - 1),
          },
          settlementBonusStockUsed: remainingLimitedStock > 0
            ? state.settlementBonusStockUsed
            : { ...state.settlementBonusStockUsed, [region]: true },
        }
      : {}),
  };
}

const NON_GATHERED_MATERIAL_TIERS: Record<string, MaterialTier> = {
  arcane_ink: 2,
  bloom_essence: 2,
  gale_essence: 2,
  spice: 2,
  vellum: 2,
  verdant_core: 3,
};
const MATERIAL_SELL_VALUES: Record<MaterialTier, number> = { 1: 3, 2: 12, 3: 60 };

export function getGuildMaterialSellPrice(materialId: string): number | undefined {
  let tier = NON_GATHERED_MATERIAL_TIERS[materialId];
  if (tier === undefined) {
    if (MATERIAL_SHOP_STOCK.some((item) => item.id === materialId)) {
      tier = 1;
    } else {
      for (const regionPools of Object.values(REGIONAL_GATHERING_POOLS)) {
        for (const dispatchPools of Object.values(regionPools)) {
          const foundTier = ([1, 2, 3] as const).find((candidateTier) =>
            dispatchPools[candidateTier].includes(materialId),
          );
          if (foundTier !== undefined) {
            tier = foundTier;
            break;
          }
        }
        if (tier !== undefined) break;
      }
    }
  }
  if (tier === undefined) return undefined;
  return MATERIAL_SELL_VALUES[tier];
}

export function sellGuildMaterial(state: GuildState, materialId: string, count = 1): GuildState {
  const available = state.materials[materialId] ?? 0;
  const unitPrice = getGuildMaterialSellPrice(materialId);
  if (unitPrice === undefined || !Number.isInteger(count) || count < 1 || available < count) {
    return state;
  }
  return {
    ...state,
    gold: state.gold + count * unitPrice,
    materials: { ...state.materials, [materialId]: available - count },
  };
}

export function craftGuildPotion(state: GuildState): GuildState {
  const herb = state.materials.field_herb ?? 0;
  const water = state.materials.clean_water ?? 0;
  if (state.gold < 5 || herb < 1 || water < 1) return state;
  return {
    ...state,
    gold: state.gold - 5,
    materials: { ...state.materials, field_herb: herb - 1, clean_water: water - 1 },
    inventory: { ...state.inventory, potion: (state.inventory.potion ?? 0) + 1 },
  };
}

export function craftGuildConsumable(
  state: GuildState,
  itemId: GuildConsumableRecipe["itemId"],
): GuildState {
  const recipe = CONSUMABLE_RECIPES.find((candidate) => candidate.itemId === itemId);
  if (
    !recipe ||
    state.gold < recipe.goldFee ||
    !state.roster.some((unit) =>
      unit.state !== "on-dispatch" &&
      recipe.crafterSubclasses.includes(unit.subclass.toLowerCase()),
    ) ||
    Object.entries(recipe.materials).some(([materialId, count]) =>
      (state.materials[materialId] ?? 0) < count,
    )
  ) {
    return state;
  }
  const materials = { ...state.materials };
  for (const [materialId, count] of Object.entries(recipe.materials)) {
    materials[materialId] = (materials[materialId] ?? 0) - count;
  }
  return {
    ...state,
    gold: state.gold - recipe.goldFee,
    materials,
    inventory: { ...state.inventory, [itemId]: (state.inventory[itemId] ?? 0) + 1 },
  };
}

export function startGuildDispatch(
  state: GuildState,
  unitIds: string[],
  type: GuildDispatch["type"],
  duration = type === "training" ? 1 : type === "diplomacy" ? 3 : 2,
  region: GuildRegion = "whispering-forest",
  targetTags: string[] = [],
): GuildState {
  const rank = getGuildRank(state.reputation);
  const maximumDuration = rank.rank >= 3 ? 4 : rank.rank === 2 ? 3 : 2;
  const scholarCount = unitIds.filter((id) =>
    state.roster.find((unit) => unit.id === id)?.subclass.toLowerCase() === "scholar",
  ).length;
  const requiredResearchTags = duration === 3 ? 2 : 1;
  if (
    state.dispatches.length >= rank.dispatchSlots ||
    !isGuildRegion(region) ||
    unitIds.length < 1 ||
    unitIds.length > 3 ||
    new Set(unitIds).size !== unitIds.length ||
    !Number.isInteger(duration) ||
    duration < 1 ||
    duration > maximumDuration ||
    (type === "training" && duration !== 1) ||
    (type === "trade" && duration !== 2) ||
    (type === "performance" && duration > 2) ||
    (type === "gambling" && (duration < 2 || duration > 3)) ||
    (type === "diplomacy" && (
      rank.rank < 2 ||
      duration !== 3 ||
      !unitIds.some((id) =>
        state.roster.find((unit) => unit.id === id)?.subclass.toLowerCase() === "diplomat",
      )
    )) ||
    (type === "recon" && duration > 2) ||
    (type === "research" && (
      duration < 2 ||
      duration > 3 ||
      targetTags.length !== requiredResearchTags + Number(scholarCount > 0) ||
      new Set(targetTags).size !== targetTags.length ||
      targetTags.some((tag) => !(CODEX_TAGS as readonly string[]).includes(tag))
    )) ||
    (type !== "research" && targetTags.length > 0) ||
    (type === "appraisal" && (
      duration !== 2 ||
      !unitIds.some((id) =>
        state.roster.find((unit) => unit.id === id)?.subclass.toLowerCase() === "appraiser",
      )
    ))
  ) {
    return state;
  }
  if (unitIds.some((id) => {
    const unit = state.roster.find((candidate) => candidate.id === id);
    return !unit ||
      unit.state !== "idle" ||
      state.squadIds.includes(id) ||
      state.campSupportIds.includes(id);
  })) {
    return state;
  }
  const gathering = getGatheringDispatch(type);
  const name = gathering
    ? `${["Quick", "Standard", "Long", "Expedition"][duration - 1]} ${gathering.name}`
    : type === "training" ? "Combat Training"
      : type === "trade" ? "Forest Caravan"
        : type === "performance" ? "Traveling Performance"
          : type === "gambling" ? "Gambling Den"
            : type === "diplomacy" ? `${GUILD_REGIONS[region].name} Diplomacy`
              : type === "recon" ? `${GUILD_REGIONS[region].name} Recon`
                : type === "research" ? "Field Research"
                  : "Curio Appraisal";
  const gatheringYield = gathering
    ? getGatheringYield(duration, unitIds, state.roster, gathering.specialist)
    : 0;
  const reward = gathering
    ? `${gatheringYield} regional materials`
    : type === "training" ? "+1 mastery point"
      : type === "trade" ? "gold"
        : type === "performance" ? "gold and +10 morale"
          : type === "gambling" ? "random gold"
            : type === "diplomacy" ? "1 settlement Favor"
              : type === "recon" ? `${duration} revealed battle${duration === 1 ? "" : "s"}`
                : type === "research" ? `${targetTags.length} Codex entr${targetTags.length === 1 ? "y" : "ies"}`
                  : "open Curios";
  const dispatch: GuildDispatch = {
    id: `dispatch-${state.completedBattles}-${state.dispatches.length}`,
    name,
    type,
    unitIds,
    region,
    duration,
    battlesRemaining: duration,
    reward,
    ...(type === "research" ? { targetTags: [...targetTags] } : {}),
  };
  return {
    ...state,
    dispatches: [...state.dispatches, dispatch],
    roster: state.roster.map((unit) =>
      unitIds.includes(unit.id) ? { ...unit, state: "on-dispatch" } : unit,
    ),
  };
}

export function acceptGuildQuest(
  state: GuildState,
  offerId: string,
  unitIds: string[],
): GuildState {
  const offer = state.questBoard.find((candidate) => candidate.instanceId === offerId);
  const quest = offer ? getGuildQuestById(offer.definitionId) : undefined;
  const rank = getGuildRank(state.reputation);
  if (
    !offer ||
    !quest ||
    offer.acceptedDispatchId ||
    offer.expiresIn <= 0 ||
    quest.region !== state.questBoardRegion ||
    rank.rank < quest.minimumRank ||
    unitIds.length < quest.minimumUnits ||
    unitIds.length > quest.maximumUnits
  ) {
    return state;
  }
  const selectedUnits = unitIds.map((id) =>
    state.roster.find((unit) => unit.id === id),
  );
  if (selectedUnits.some((unit) => !unit || unit.state !== "idle" || state.squadIds.includes(unit.id))) {
    return state;
  }
  const averageLevel =
    selectedUnits.reduce((total, unit) => total + (unit?.level ?? 0), 0) / selectedUnits.length;
  if (
    averageLevel < quest.minimumAverageLevel ||
    (quest.requiredSubclass && !selectedUnits.some((unit) =>
      unit?.subclass.toLowerCase() === quest.requiredSubclass,
    ))
  ) {
    return state;
  }
  const targetTags = [...(quest.targetTags ?? [])];
  if (quest.type === "research") {
    const scholarPresent = selectedUnits.some((unit) =>
      unit?.subclass.toLowerCase() === "scholar",
    );
    const minimumTags = (quest.duration === 3 ? 2 : 1) + Number(scholarPresent);
    for (const tag of CODEX_TAGS) {
      if (targetTags.length >= minimumTags) break;
      if (!targetTags.includes(tag)) targetTags.push(tag);
    }
  }
  const dispatched = startGuildDispatch(
    state,
    unitIds,
    quest.type,
    quest.duration,
    quest.region,
    targetTags,
  );
  if (dispatched === state) return state;
  const activeDispatch = dispatched.dispatches[dispatched.dispatches.length - 1];
  if (!activeDispatch) return state;
  return {
    ...dispatched,
    dispatches: dispatched.dispatches.map((dispatch) =>
      dispatch.id === activeDispatch.id
        ? { ...dispatch, name: quest.title, questId: offer.instanceId }
        : dispatch,
    ),
    questBoard: dispatched.questBoard.map((candidate) =>
      candidate.instanceId === offer.instanceId
        ? { ...candidate, acceptedDispatchId: activeDispatch.id }
        : candidate,
    ),
  };
}

const REGION_BATTLE_GOLD: Record<GuildRegion, number> = {
  "whispering-forest": 250,
  "sunken-dungeon": 450,
  "ember-caverns": 700,
  "fallen-citadel": 1000,
};

function randomValue(random: () => number): number {
  const roll = random();
  if (!Number.isFinite(roll) || roll < 0 || roll >= 1) {
    throw new Error("Random source must return a value in the range [0, 1).");
  }
  return roll;
}

function randomIndex(length: number, random: () => number): number {
  return Math.floor(randomValue(random) * length);
}

function getCurioMaterials(region: GuildRegion, tier: 2 | 3): string[] {
  return [...new Set(
    Object.values(REGIONAL_GATHERING_POOLS[region])
      .flatMap((pool) => pool[tier]),
  )];
}

function openOneCurio(
  state: Pick<GuildState, "gold" | "materials" | "inventory">,
  region: GuildRegion,
  appraiser: boolean,
  random: () => number,
): Pick<GuildState, "gold" | "materials" | "inventory"> {
  const roll = random();
  const fakeChance = appraiser ? 0.05 : 0.30;
  const t2Chance = appraiser ? 0.35 : 0.35;
  const t3Chance = appraiser ? 0.35 : 0.20;
  const rareBlueprintChance = appraiser ? 0.15 : 0.10;
  let gold = state.gold;
  const materials = { ...state.materials };
  const inventory = { ...state.inventory };
  if (roll < fakeChance) {
    gold += 15;
  } else if (roll < fakeChance + t2Chance) {
    const pool = getCurioMaterials(region, 2);
    for (let index = 0; index < 3; index += 1) {
      const materialId = pool[randomIndex(pool.length, random)];
      if (materialId) materials[materialId] = (materials[materialId] ?? 0) + 1;
    }
  } else if (roll < fakeChance + t2Chance + t3Chance) {
    const pool = getCurioMaterials(region, 3);
    const materialId = pool[randomIndex(pool.length, random)];
    if (materialId) materials[materialId] = (materials[materialId] ?? 0) + 1;
  } else if (roll < fakeChance + t2Chance + t3Chance + rareBlueprintChance) {
    inventory.rare_blueprint = (inventory.rare_blueprint ?? 0) + 1;
  } else {
    inventory.epic_blueprint = (inventory.epic_blueprint ?? 0) + 1;
  }
  return { gold, materials, inventory };
}

export function sellGuildCurios(state: GuildState, count = 1): GuildState {
  const available = state.inventory.curio ?? 0;
  if (!Number.isInteger(count) || count < 1 || available < count) return state;
  return {
    ...state,
    gold: state.gold + count * 100,
    inventory: { ...state.inventory, curio: available - count },
  };
}

export function openGuildCurios(
  state: GuildState,
  count = 1,
  region: GuildRegion = "whispering-forest",
  random: () => number = Math.random,
): GuildState {
  const available = state.inventory.curio ?? 0;
  if (
    !isGuildRegion(region) ||
    !Number.isInteger(count) ||
    count < 1 ||
    available < count
  ) {
    return state;
  }
  let result: Pick<GuildState, "gold" | "materials" | "inventory"> = {
    gold: state.gold,
    materials: { ...state.materials },
    inventory: { ...state.inventory, curio: available - count },
  };
  for (let index = 0; index < count; index += 1) {
    result = openOneCurio(result, region, false, random);
  }
  return { ...state, ...result };
}

function getGoldDispatchReward(
  dispatch: GuildDispatch,
  roster: GuildUnit[],
  multiplier: number,
): number {
  const extraUnitMultiplier = 1 + 0.1 * (dispatch.unitIds.length - 1);
  const highestCharisma = Math.max(
    0,
    ...dispatch.unitIds.map((id) =>
      roster.find((unit) => unit.id === id)?.charisma ?? 0,
    ),
  );
  const charismaMultiplier = 1 + Math.floor(highestCharisma / 5) * 0.01;
  return Math.round(
    REGION_BATTLE_GOLD[dispatch.region] *
      0.5 *
      dispatch.duration *
      extraUnitMultiplier *
      multiplier *
      charismaMultiplier,
  );
}

function adjustMorale(morale: number, amount: number): number {
  return Math.max(0, Math.min(100, morale + amount));
}

export function completeGuildBattle(
  state: GuildState,
  battleId: string,
  rewards?: GuildBattleRewards,
  random: () => number = Math.random,
): GuildState {
  if (state.appliedBattleIds?.includes(battleId)) return state;

  let baseState = state;
  if (rewards?.victory && rewards.clearedCampaignNodeId) {
    baseState = awardRecruitsForClearedNode(state, rewards.clearedCampaignNodeId);
  }
  let gold = state.gold + (rewards?.victory ? rewards.gold ?? 0 : 0);
  let reputation = state.reputation + (rewards?.victory ? 10 : 0);
  let morale = adjustMorale(
    state.morale,
    rewards?.victory ? 5 : rewards?.defeat ? -10 : 0,
  );
  const defeatedMiniBossIds = [...(state.defeatedMiniBossIds ?? [])];
  const defeatedBossIds = [...(state.defeatedBossIds ?? [])];
  const reconBattles = { ...state.reconBattles };
  for (const id of rewards?.victory ? rewards.defeatedMiniBossIds ?? [] : []) {
    if (defeatedMiniBossIds.includes(id)) continue;
    defeatedMiniBossIds.push(id);
    reputation += 40;
  }
  let newBossDefeated = false;
  for (const id of rewards?.victory ? rewards.defeatedBossIds ?? [] : []) {
    if (defeatedBossIds.includes(id)) continue;
    defeatedBossIds.push(id);
    reputation += 150;
    newBossDefeated = true;
  }
  if (rewards?.victory && newBossDefeated) morale = adjustMorale(morale, 5);
  if (rewards?.reconUsedRegion && reconBattles[rewards.reconUsedRegion] > 0) {
    reconBattles[rewards.reconUsedRegion] -= 1;
  }
  const dispatches = state.dispatches
    .map((dispatch) => ({ ...dispatch, battlesRemaining: dispatch.battlesRemaining - 1 }))
    .filter((dispatch) => dispatch.battlesRemaining > 0);
  const returnedIds = new Set(state.dispatches
    .filter((dispatch) => dispatch.battlesRemaining === 1)
    .flatMap((dispatch) => dispatch.unitIds));
  const trainedIds = new Set(state.dispatches
    .filter((dispatch) => dispatch.type === "training" && dispatch.battlesRemaining === 1)
    .flatMap((dispatch) => dispatch.unitIds));
  let materials = { ...state.materials };
  let inventory = rewards?.inventory ? { ...rewards.inventory } : { ...state.inventory };
  const carriedSupplies = rewards?.carriedSupplies
    ? { ...rewards.carriedSupplies }
    : { ...state.carriedSupplies };
  const settlementFavors = { ...state.settlementFavors };
  const codexTags = [...state.codexTags];
  let dispatchLog = [...(state.dispatchLog ?? [])];
  const clearedRegions = [...(state.clearedRegions ?? [])];
  if (
    rewards?.victory &&
    newBossDefeated &&
    rewards.region &&
    !clearedRegions.includes(rewards.region)
  ) {
    clearedRegions.push(rewards.region);
  }
  for (const dispatch of state.dispatches.filter((candidate) => candidate.battlesRemaining === 1)) {
    const questOffer = dispatch.questId
      ? state.questBoard.find((offer) => offer.instanceId === dispatch.questId)
      : undefined;
    const quest = questOffer ? getGuildQuestById(questOffer.definitionId) : undefined;
    const questGoldMultiplier = quest?.goldMultiplier ?? 1;
    if (dispatch.type === "diplomacy") {
      settlementFavors[dispatch.region] += 1;
      dispatchLog.unshift(
        `${dispatch.name} completed: the settlement granted 1 Favor.`,
      );
    } else if (dispatch.type === "trade") {
      const merchantOnDispatch = dispatch.unitIds.some((id) =>
        state.roster.find((unit) => unit.id === id)?.subclass.toLowerCase() === "merchant",
      );
      const merchantMultiplier = merchantOnDispatch ? 1.25 : 1;
      const earnedGold = getGoldDispatchReward(
        dispatch,
        state.roster,
        merchantMultiplier * questGoldMultiplier,
      );
      gold += earnedGold;
      dispatchLog.unshift(`${dispatch.name} returned with ${earnedGold} gold.`);
    } else if (dispatch.type === "performance") {
      const earnedGold = getGoldDispatchReward(
        dispatch,
        state.roster,
        0.8 * questGoldMultiplier,
      );
      gold += earnedGold;
      morale = adjustMorale(morale, 10);
      dispatchLog.unshift(`${dispatch.name} returned with ${earnedGold} gold and raised morale by 10.`);
    } else if (dispatch.type === "gambling") {
      const hasGambler = hasSubclass(dispatch, state.roster, "gambler");
      const roll = random();
      const bustChance = hasGambler ? 0.3 : 0.4;
      const winChance = hasGambler ? 0.22 : 0.15;
      const outcome = roll < bustChance
        ? { name: "busted", multiplier: 0.25 }
        : roll < bustChance + 0.4
          ? { name: "broke even", multiplier: 1 }
          : roll < bustChance + 0.4 + winChance
            ? { name: "won", multiplier: 2.5 }
            : { name: "hit the jackpot", multiplier: 5 };
      const earnedGold = getGoldDispatchReward(
        dispatch,
        state.roster,
        outcome.multiplier * questGoldMultiplier,
      );
      gold += earnedGold;
      dispatchLog.unshift(`${dispatch.name} ${outcome.name} and returned with ${earnedGold} gold.`);
    } else if (dispatch.type === "recon") {
      reconBattles[dispatch.region] += dispatch.duration;
      dispatchLog.unshift(
        `${dispatch.name} mapped the next ${dispatch.duration} battle${dispatch.duration === 1 ? "" : "s"}.`,
      );
    } else if (dispatch.type === "research") {
      const newTags = (dispatch.targetTags ?? []).filter((tag) => !codexTags.includes(tag));
      codexTags.push(...newTags);
      dispatchLog.unshift(
        `${dispatch.name} unlocked ${newTags.length ? newTags.join(", ") : "no new"} Codex entr${newTags.length === 1 ? "y" : "ies"}.`,
      );
    } else if (dispatch.type === "appraisal") {
      const appraiserCount = dispatch.unitIds.filter((id) =>
        state.roster.find((unit) => unit.id === id)?.subclass.toLowerCase() === "appraiser",
      ).length;
      const curiosToOpen = Math.min(inventory.curio ?? 0, appraiserCount * 3);
      inventory.curio = (inventory.curio ?? 0) - curiosToOpen;
      let opened = { gold, materials, inventory };
      for (let index = 0; index < curiosToOpen; index += 1) {
        opened = {
          ...opened,
          ...openOneCurio(opened, dispatch.region, true, random),
        };
      }
      gold = opened.gold;
      materials = opened.materials;
      inventory = opened.inventory;
      dispatchLog.unshift(
        `${dispatch.name} opened ${curiosToOpen} Curio${curiosToOpen === 1 ? "" : "s"}.`,
      );
    } else if (dispatch.type === "training") {
      const trainees = dispatch.unitIds
        .map((id) => state.roster.find((unit) => unit.id === id)?.name)
        .filter((name): name is string => name !== undefined)
        .join(", ");
      dispatchLog.unshift(`${dispatch.name} completed: ${trainees} earned 1 mastery point.`);
    } else {
      const gathering = getGatheringDispatch(dispatch.type);
      if (!gathering) continue;
      const baseAmount = getGatheringYield(
        dispatch.duration,
        dispatch.unitIds,
        state.roster,
        gathering.specialist,
      );
      const ambushed = random() < getDispatchAmbushChance(dispatch, state.roster);
      const amount = ambushed ? Math.floor(baseAmount / 2) : baseAmount;
      const gatheredMaterials = getGatheredMaterials(
        dispatch,
        amount,
        state.roster,
        state.clearedRegions ?? [],
        random,
      );
      for (const [materialId, count] of Object.entries(gatheredMaterials)) {
        materials[materialId] = (materials[materialId] ?? 0) + count;
      }
      if (random() < 0.05) inventory.curio = (inventory.curio ?? 0) + 1;
      const rewardSummary = Object.entries(gatheredMaterials)
        .map(([materialId, count]) => `${count} ${materialId.replaceAll("_", " ")}`)
        .join(", ") || "no materials";
      dispatchLog.unshift(
        `${dispatch.name} ${ambushed ? "was ambushed and returned with" : "returned with"} ${rewardSummary}.`,
      );
    }
    if (quest) {
      const hasPreferredSubclass = quest.preferredSubclass
        ? dispatch.unitIds.some((id) =>
          state.roster.find((unit) => unit.id === id)?.subclass.toLowerCase() ===
            quest.preferredSubclass,
        )
        : false;
      const rewardMultiplier = hasPreferredSubclass ? 1.25 : 1;
      const reputationPerBattle: Record<string, number> = {
        Standard: 15,
        Notable: 25,
        Elite: 40,
        Legendary: 60,
      };
      reputation += reputationPerBattle[quest.tier] * quest.duration;
      for (const [materialId, count] of Object.entries(quest.bonusMaterials ?? {})) {
        materials[materialId] = (materials[materialId] ?? 0) +
          Math.ceil(count * rewardMultiplier);
      }
      if (quest.bonusCurios) {
        inventory.curio = (inventory.curio ?? 0) +
          Math.ceil(quest.bonusCurios * rewardMultiplier);
      }
      for (const [blueprintId, count] of Object.entries(quest.bonusBlueprints ?? {})) {
        inventory[blueprintId] = (inventory[blueprintId] ?? 0) +
          Math.ceil(count * rewardMultiplier);
      }
      if (quest.bonusFavors) {
        settlementFavors[dispatch.region] +=
          Math.ceil(quest.bonusFavors * rewardMultiplier);
      }
      dispatchLog.unshift(`${quest.title} completed: +${reputationPerBattle[quest.tier] * quest.duration} Reputation.`);
    }
  }
  if (rewards?.victory && rewards.eligibleCurioDrop && random() < 0.05) {
    inventory.curio = (inventory.curio ?? 0) + 1;
  }
  morale = morale > 50
    ? Math.max(50, morale - 3)
    : morale < 50
      ? Math.min(50, morale + 3)
      : morale;
  const completedQuestIds = new Set(state.dispatches
    .filter((dispatch) => dispatch.battlesRemaining === 1 && dispatch.questId)
    .map((dispatch) => dispatch.questId as string));
  const refreshedQuestBoard = advanceGuildQuestBoard(
    state.questBoard.filter((offer) => !completedQuestIds.has(offer.instanceId)),
    state.questBoardRegion,
    getGuildRank(reputation).rank,
    state.completedBattles + 1,
    state.questRotation,
    getQuestUnlockRank(
      { ...state, reputation, settlementFavors },
      state.questBoardRegion,
    ),
  );
  dispatchLog = dispatchLog.slice(0, 5);
  for (const drop of rewards?.victory ? rewards.drops ?? [] : []) {
    const materialId = drop.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
    materials = { ...materials, [materialId]: (materials[materialId] ?? 0) + 1 };
  }
  const progressByUnit = new Map(
    (rewards?.victory ? rewards.playerProgress ?? [] : []).map((progress) => [progress.id, progress]),
  );
  const woundedIds = new Set(rewards?.woundedUnitIds ?? []);
  return {
    ...baseState,
    gold,
    reputation,
    materials,
    limitedShopStock: Object.fromEntries(
      LIMITED_MATERIAL_SHOP_STOCK.map((item) => [item.id, item.stockPerVisit]),
    ),
    limitedConsumableStock: Object.fromEntries(
      LIMITED_CONSUMABLE_SHOP_STOCK.map((item) => [item.id, item.stockPerVisit]),
    ),
    dispatchLog,
    settlementFavors,
    settlementBonusStockUsed: {
      "whispering-forest": false,
      "sunken-dungeon": false,
      "ember-caverns": false,
      "fallen-citadel": false,
    },
    settlementDealUsed: {
      "whispering-forest": false,
      "sunken-dungeon": false,
      "ember-caverns": false,
      "fallen-citadel": false,
    },
    clearedRegions,
    defeatedMiniBossIds,
    defeatedBossIds,
    inventory,
    carriedSupplies,
    morale,
    reconBattles,
    codexTags,
    questBoard: refreshedQuestBoard.offers,
    questRotation: refreshedQuestBoard.rotation,
    completedBattles: state.completedBattles + 1,
    appliedBattleIds: [...(state.appliedBattleIds ?? []), battleId],
    dispatches,
    roster: baseState.roster.map((unit) => {
      const progress = progressByUnit.get(unit.id);
      return {
        ...unit,
        ...(progress ? { level: progress.level, experience: progress.experience } : {}),
        ...(trainedIds.has(unit.id) ? { masteryPoints: unit.masteryPoints + 1 } : {}),
        ...(woundedIds.has(unit.id)
          ? { state: "wounded" as const }
          : unit.state === "wounded" || returnedIds.has(unit.id)
            ? { state: "idle" as const }
            : {}),
      };
    }),
  };
}
