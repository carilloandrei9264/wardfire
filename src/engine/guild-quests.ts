import type { GuildDispatch } from "./guild";
import type { GuildRegion } from "./regions";

export type QuestTier = "Standard" | "Notable" | "Elite" | "Legendary";

export interface GuildQuestDefinition {
  id: string;
  title: string;
  region: GuildRegion;
  type: GuildDispatch["type"];
  tier: QuestTier;
  minimumRank: number;
  minimumAverageLevel: number;
  duration: number;
  minimumUnits: number;
  maximumUnits: number;
  preferredSubclass?: string;
  requiredSubclass?: string;
  goldMultiplier: number;
  bonusMaterials?: Record<string, number>;
  bonusCurios?: number;
  bonusBlueprints?: Record<string, number>;
  bonusFavors?: number;
  targetTags?: string[];
}

export interface GuildQuestOffer {
  instanceId: string;
  definitionId: string;
  expiresIn: number;
  acceptedDispatchId?: string;
}

const QUEST_BOARD_SIZES = [0, 5, 6, 7, 8, 9];

export const GUILD_QUESTS: readonly GuildQuestDefinition[] = [
  { id: "forest-herbalist-request", title: "Herbalist's Request", region: "whispering-forest", type: "foraging", tier: "Standard", minimumRank: 1, minimumAverageLevel: 1, duration: 2, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "herbalist", goldMultiplier: 1, bonusMaterials: { field_herb: 2, spore_cap: 2 } },
  { id: "forest-ore-contract", title: "Ore Contract", region: "whispering-forest", type: "mining", tier: "Standard", minimumRank: 1, minimumAverageLevel: 1, duration: 2, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "miner", goldMultiplier: 1, bonusMaterials: { iron_ore: 2, copper_ore: 2 } },
  { id: "forest-trail-survey", title: "Path Survey", region: "whispering-forest", type: "recon", tier: "Standard", minimumRank: 1, minimumAverageLevel: 1, duration: 1, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "scout", goldMultiplier: 1 },
  { id: "forest-festival-tour", title: "Festival Tour", region: "whispering-forest", type: "performance", tier: "Standard", minimumRank: 1, minimumAverageLevel: 1, duration: 1, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "entertainer", goldMultiplier: 1 },
  { id: "forest-drill-camp", title: "Drill Camp", region: "whispering-forest", type: "training", tier: "Standard", minimumRank: 1, minimumAverageLevel: 1, duration: 1, minimumUnits: 1, maximumUnits: 3, goldMultiplier: 1 },
  { id: "forest-pelts-winter", title: "Pelts for the Winter", region: "whispering-forest", type: "hunting", tier: "Notable", minimumRank: 2, minimumAverageLevel: 3, duration: 2, minimumUnits: 1, maximumUnits: 3, preferredSubclass: "hunter", goldMultiplier: 1.25, bonusMaterials: { wolf_pelt: 2 } },
  { id: "forest-heart-grove", title: "Heart of the Grove", region: "whispering-forest", type: "foraging", tier: "Elite", minimumRank: 3, minimumAverageLevel: 5, duration: 3, minimumUnits: 1, maximumUnits: 3, preferredSubclass: "herbalist", goldMultiplier: 1.5, bonusMaterials: { elder_leaf: 1 } },
  { id: "forest-old-secret", title: "The Old Grove's Secret", region: "whispering-forest", type: "foraging", tier: "Legendary", minimumRank: 4, minimumAverageLevel: 7, duration: 4, minimumUnits: 2, maximumUnits: 3, preferredSubclass: "scout", goldMultiplier: 2, bonusMaterials: { spiritwood: 1 }, bonusBlueprints: { rare_blueprint: 1 } },
  { id: "sunken-fish-harbor", title: "Fish for the Harbor", region: "sunken-dungeon", type: "fishing", tier: "Standard", minimumRank: 1, minimumAverageLevel: 8, duration: 2, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "fisher", goldMultiplier: 1, bonusMaterials: { fresh_fish: 2, salt: 2 } },
  { id: "sunken-harbor-caravan", title: "Harbor Caravan", region: "sunken-dungeon", type: "trade", tier: "Standard", minimumRank: 1, minimumAverageLevel: 8, duration: 2, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "merchant", goldMultiplier: 1 },
  { id: "sunken-path-survey", title: "Tidewatch Path Survey", region: "sunken-dungeon", type: "recon", tier: "Standard", minimumRank: 1, minimumAverageLevel: 8, duration: 1, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "scout", goldMultiplier: 1 },
  { id: "sunken-field-notes", title: "Harbor Field Notes", region: "sunken-dungeon", type: "research", tier: "Standard", minimumRank: 1, minimumAverageLevel: 8, duration: 2, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "scholar", goldMultiplier: 1, targetTags: ["AQUATIC"] },
  { id: "sunken-festival", title: "Tidewatch Festival", region: "sunken-dungeon", type: "performance", tier: "Standard", minimumRank: 1, minimumAverageLevel: 8, duration: 1, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "entertainer", goldMultiplier: 1 },
  { id: "sunken-pearl-divers", title: "Pearl Divers", region: "sunken-dungeon", type: "fishing", tier: "Notable", minimumRank: 2, minimumAverageLevel: 10, duration: 3, minimumUnits: 1, maximumUnits: 3, preferredSubclass: "fisher", goldMultiplier: 1.25, bonusMaterials: { pearl: 2 } },
  { id: "sunken-drowned-archive", title: "The Drowned Archive", region: "sunken-dungeon", type: "research", tier: "Elite", minimumRank: 3, minimumAverageLevel: 12, duration: 3, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "scholar", goldMultiplier: 1.5, bonusMaterials: { arcane_ink: 2 }, targetTags: ["UNDEAD", "CONSTRUCT"] },
  { id: "sunken-treasure-deep", title: "Treasure of the Deep", region: "sunken-dungeon", type: "fishing", tier: "Legendary", minimumRank: 4, minimumAverageLevel: 14, duration: 4, minimumUnits: 2, maximumUnits: 3, preferredSubclass: "fisher", goldMultiplier: 2, bonusMaterials: { black_pearl: 1 }, bonusCurios: 2 },
  { id: "ember-coal-run", title: "Coal Run", region: "ember-caverns", type: "mining", tier: "Standard", minimumRank: 1, minimumAverageLevel: 14, duration: 2, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "miner", goldMultiplier: 1, bonusMaterials: { coal: 2, sulfur: 2 } },
  { id: "ember-hunt-contract", title: "Cinder Hunt Contract", region: "ember-caverns", type: "hunting", tier: "Standard", minimumRank: 1, minimumAverageLevel: 14, duration: 2, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "hunter", goldMultiplier: 1, bonusMaterials: { rawhide: 2, beast_bone: 2 } },
  { id: "ember-forage-order", title: "Ashen Forage Order", region: "ember-caverns", type: "foraging", tier: "Standard", minimumRank: 1, minimumAverageLevel: 14, duration: 2, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "herbalist", goldMultiplier: 1, bonusMaterials: { fireroot: 2, aloe: 2 } },
  { id: "ember-drill-camp", title: "Cavern Drill Camp", region: "ember-caverns", type: "training", tier: "Standard", minimumRank: 1, minimumAverageLevel: 14, duration: 1, minimumUnits: 1, maximumUnits: 3, goldMultiplier: 1 },
  { id: "ember-high-stakes", title: "High-Stakes Table", region: "ember-caverns", type: "gambling", tier: "Standard", minimumRank: 1, minimumAverageLevel: 14, duration: 2, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "gambler", goldMultiplier: 1 },
  { id: "ember-ruby-vein", title: "Ruby Vein", region: "ember-caverns", type: "mining", tier: "Notable", minimumRank: 2, minimumAverageLevel: 16, duration: 3, minimumUnits: 1, maximumUnits: 3, preferredSubclass: "miner", goldMultiplier: 1.25, bonusMaterials: { ruby: 2 } },
  { id: "ember-dragonbone-salvage", title: "Dragonbone Salvage", region: "ember-caverns", type: "hunting", tier: "Elite", minimumRank: 3, minimumAverageLevel: 18, duration: 3, minimumUnits: 1, maximumUnits: 3, preferredSubclass: "hunter", goldMultiplier: 1.5, bonusMaterials: { dragon_scale: 1 } },
  { id: "ember-wyrms-hoard", title: "Wyrm's Hoard", region: "ember-caverns", type: "mining", tier: "Legendary", minimumRank: 4, minimumAverageLevel: 20, duration: 4, minimumUnits: 2, maximumUnits: 3, preferredSubclass: "miner", goldMultiplier: 2, bonusMaterials: { adamantite_ore: 2 }, bonusBlueprints: { rare_blueprint: 1 } },
  { id: "citadel-relic-tax", title: "Relic Tax", region: "fallen-citadel", type: "trade", tier: "Standard", minimumRank: 1, minimumAverageLevel: 20, duration: 2, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "merchant", goldMultiplier: 1 },
  { id: "citadel-chapel-survey", title: "Chapel Path Survey", region: "fallen-citadel", type: "recon", tier: "Standard", minimumRank: 1, minimumAverageLevel: 20, duration: 1, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "scout", goldMultiplier: 1 },
  { id: "citadel-training-drill", title: "Dawnrest Drill Camp", region: "fallen-citadel", type: "training", tier: "Standard", minimumRank: 1, minimumAverageLevel: 20, duration: 1, minimumUnits: 1, maximumUnits: 3, goldMultiplier: 1 },
  { id: "citadel-gambling-den", title: "Hollow Stakes", region: "fallen-citadel", type: "gambling", tier: "Standard", minimumRank: 1, minimumAverageLevel: 20, duration: 2, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "gambler", goldMultiplier: 1 },
  { id: "citadel-chapel-performance", title: "Chapel Choir", region: "fallen-citadel", type: "performance", tier: "Standard", minimumRank: 1, minimumAverageLevel: 20, duration: 1, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "entertainer", goldMultiplier: 1 },
  { id: "citadel-pilgrims-gift", title: "Pilgrim's Gift", region: "fallen-citadel", type: "diplomacy", tier: "Notable", minimumRank: 2, minimumAverageLevel: 22, duration: 3, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "diplomat", requiredSubclass: "diplomat", goldMultiplier: 1.25, bonusMaterials: { sacred_ash: 2 }, bonusFavors: 1 },
  { id: "citadel-tomb-appraisal", title: "Tomb Appraisal", region: "fallen-citadel", type: "appraisal", tier: "Elite", minimumRank: 3, minimumAverageLevel: 24, duration: 2, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "appraiser", requiredSubclass: "appraiser", goldMultiplier: 1.5, bonusCurios: 3, bonusMaterials: { moonstone: 1 } },
  { id: "citadel-hollow-treasury", title: "The Hollow Treasury", region: "fallen-citadel", type: "appraisal", tier: "Legendary", minimumRank: 4, minimumAverageLevel: 25, duration: 2, minimumUnits: 1, maximumUnits: 2, preferredSubclass: "appraiser", requiredSubclass: "appraiser", goldMultiplier: 2, bonusMaterials: { starstone: 1 }, bonusBlueprints: { rare_blueprint: 1 } },
];

const questsById = new Map(GUILD_QUESTS.map((quest) => [quest.id, quest]));

export function getGuildQuestById(id: string): GuildQuestDefinition | undefined {
  return questsById.get(id);
}

export function getGuildQuestBoardSize(rank: number): number {
  return QUEST_BOARD_SIZES[rank] ?? 0;
}

export function createGuildQuestBoard(
  region: GuildRegion,
  rank: number,
  rotation = 0,
  unlockRank = rank,
): GuildQuestOffer[] {
  const quests = GUILD_QUESTS.filter((quest) =>
    quest.region === region && quest.minimumRank <= unlockRank,
  );
  const size = Math.min(getGuildQuestBoardSize(rank), quests.length);
  if (size === 0) return [];
  return Array.from({ length: size }, (_, index) => {
    const quest = quests[(rotation + index) % quests.length]!;
    return {
      instanceId: `${quest.id}-${rotation + index}`,
      definitionId: quest.id,
      expiresIn: 6,
    };
  });
}

export function advanceGuildQuestBoard(
  offers: readonly GuildQuestOffer[],
  region: GuildRegion,
  rank: number,
  completedBattles: number,
  rotation: number,
  unlockRank = rank,
): { offers: GuildQuestOffer[]; rotation: number } {
  let nextRotation = rotation;
  let available = offers
    .map((offer) => offer.acceptedDispatchId
      ? offer
      : { ...offer, expiresIn: offer.expiresIn - 1 })
    .filter((offer) => offer.acceptedDispatchId || offer.expiresIn > 0);
  if (completedBattles % 2 === 0) {
    let replaced = 0;
    available = available.filter((offer) => {
      if (offer.acceptedDispatchId || replaced >= 2) return true;
      replaced += 1;
      return false;
    });
  }
  const targetSize = Math.min(
    getGuildQuestBoardSize(rank),
    GUILD_QUESTS.filter((quest) =>
      quest.region === region && quest.minimumRank <= unlockRank,
    ).length,
  );
  while (available.length < targetSize) {
    const candidates = GUILD_QUESTS.filter((quest) =>
      quest.region === region && quest.minimumRank <= unlockRank,
    );
    if (candidates.length === 0) break;
    const quest = candidates[nextRotation % candidates.length]!;
    available.push({
      instanceId: `${quest.id}-${nextRotation}`,
      definitionId: quest.id,
      expiresIn: 6,
    });
    nextRotation += 1;
  }
  return { offers: available, rotation: nextRotation };
}
