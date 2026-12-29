import type { SliceBattleState } from "./slice-battle";
import {
  isGuildRegion,
  GUILD_REGIONS,
  CODEX_TAGS,
  getGuildRank,
  getGuildSettlementStanding,
  LIMITED_CONSUMABLE_SHOP_STOCK,
  LIMITED_MATERIAL_SHOP_STOCK,
  FIELD_CAMP_SUPPORT_SLOTS,
  type GuildRegion,
  type GuildState,
  type GuildUnit,
  type CityServiceOffer,
} from "./guild";
import {
  createGuildQuestBoard,
  getGuildQuestById,
  getGuildQuestBoardSize,
  type GuildQuestOffer,
} from "./guild-quests";
import {
  isRecruitId,
} from "./recruits";
import {
  BACKGROUND_TRAITS,
  PERSONALITY_TRAITS,
} from "./character-catalog";
import {
  isPromotionElement,
  isPromotionPath,
  validateUnitPromotion,
  type UnitPromotion,
} from "./promotions";
import {
  FULL_CAMPAIGN_NODES,
  SIDE_MISSION_NODES,
  isCampaignRouteChoice,
  type CampaignRouteChoices,
} from "./campaign";
import {
  getWorldLocationForRegion,
  isCityLocationId,
  isWorldLocationId,
  type WorldLocationId,
} from "./world-map";

const DATABASE_NAME = "wardfire-slice1";
const DATABASE_VERSION = 2;
const STORE_NAME = "battle-saves";
const GUILD_STORE_NAME = "guild-saves";
const BATTLE_SCHEMA_VERSION = 1;

export const SAVE_SLOT_IDS = ["slot-1", "slot-2", "slot-3"] as const;
export type SaveSlotId = (typeof SAVE_SLOT_IDS)[number];

function isGuildDispatchType(
  value: string,
): value is GuildState["dispatches"][number]["type"] {
  return [
    "mining", "hunting", "foraging", "fishing", "training", "trade", "performance",
    "gambling", "diplomacy", "recon", "research", "appraisal",
  ].includes(value);
}

function parseSettlementFavors(value: unknown): Record<GuildRegion, number> {
  const regions = Object.keys(GUILD_REGIONS).filter(isGuildRegion);
  if (value === undefined) {
    return Object.fromEntries(regions.map((region) => [region, 0])) as Record<GuildRegion, number>;
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("The guild save contains invalid settlement Favors.");
  }
  const record = value as Record<string, unknown>;
  const unknownRegion = Object.keys(record).find((region) => !isGuildRegion(region));
  if (unknownRegion) {
    throw new Error(`The guild save contains settlement Favors for unsupported region "${unknownRegion}".`);
  }
  return Object.fromEntries(regions.map((region) => {
    const favors = record[region] === undefined ? 0 : record[region];
    if (typeof favors !== "number" || !Number.isInteger(favors) || favors < 0) {
      throw new Error(`The guild save contains invalid settlement Favors for "${region}".`);
    }
    return [region, favors];
  })) as Record<GuildRegion, number>;
}

function parseRegionCounters(value: unknown, label: string): Record<GuildRegion, number> {
  const regions = Object.keys(GUILD_REGIONS).filter(isGuildRegion);
  if (value === undefined) {
    return Object.fromEntries(regions.map((region) => [region, 0])) as Record<GuildRegion, number>;
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`The guild save contains invalid ${label}.`);
  }
  const record = value as Record<string, unknown>;
  const unknownRegion = Object.keys(record).find((region) => !isGuildRegion(region));
  if (unknownRegion) {
    throw new Error(`The guild save contains ${label} for unsupported region "${unknownRegion}".`);
  }
  return Object.fromEntries(regions.map((region) => {
    const count = record[region] === undefined ? 0 : record[region];
    if (typeof count !== "number" || !Number.isInteger(count) || count < 0) {
      throw new Error(`The guild save contains invalid ${label} for "${region}".`);
    }
    return [region, count];
  })) as Record<GuildRegion, number>;
}

function parseRegionFlags(value: unknown, label: string): Record<GuildRegion, boolean> {
  const regions = Object.keys(GUILD_REGIONS).filter(isGuildRegion);
  if (value === undefined) {
    return Object.fromEntries(regions.map((region) => [region, false])) as Record<GuildRegion, boolean>;
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`The guild save contains invalid ${label}.`);
  }
  const record = value as Record<string, unknown>;
  const unknownRegion = Object.keys(record).find((region) => !isGuildRegion(region));
  if (unknownRegion) {
    throw new Error(`The guild save contains ${label} for unsupported region "${unknownRegion}".`);
  }
  return Object.fromEntries(regions.map((region) => {
    const used = record[region] === undefined ? false : record[region];
    if (typeof used !== "boolean") {
      throw new Error(`The guild save contains invalid ${label} for "${region}".`);
    }
    return [region, used];
  })) as Record<GuildRegion, boolean>;
}

function parseCodexTags(value: unknown): string[] {
  if (value === undefined) return [];
  if (
    !Array.isArray(value) ||
    !value.every((tag) => typeof tag === "string" && (CODEX_TAGS as readonly string[]).includes(tag))
  ) {
    throw new Error("The guild save contains invalid Codex entries.");
  }
  return [...new Set(value)];
}

function parseGuildQuestBoard(
  value: unknown,
  region: GuildRegion,
  rank: number,
  rotation: number,
  unlockRank: number,
): GuildQuestOffer[] {
  if (value === undefined) return createGuildQuestBoard(region, rank, rotation, unlockRank);
  if (!Array.isArray(value)) {
    throw new Error("The guild save contains an invalid Dispatch Quest board.");
  }
  const parsed = value.map((offer) => {
    if (
      typeof offer !== "object" ||
      offer === null ||
      typeof offer.instanceId !== "string" ||
      typeof offer.definitionId !== "string" ||
      !getGuildQuestById(offer.definitionId) ||
      !Number.isInteger(offer.expiresIn) ||
      offer.expiresIn < 0 ||
      offer.expiresIn > 6 ||
      (offer.acceptedDispatchId !== undefined && typeof offer.acceptedDispatchId !== "string")
    ) {
      throw new Error("The guild save contains an invalid Dispatch Quest entry.");
    }
    return {
      instanceId: offer.instanceId,
      definitionId: offer.definitionId,
      expiresIn: offer.expiresIn,
      ...(offer.acceptedDispatchId
        ? { acceptedDispatchId: offer.acceptedDispatchId }
        : {}),
    };
  });
  if (parsed.length > getGuildQuestBoardSize(rank)) {
    throw new Error("The guild save contains too many Dispatch Quest offers.");
  }
  if (new Set(parsed.map((offer) => offer.instanceId)).size !== parsed.length) {
    throw new Error("The guild save contains duplicate Dispatch Quest offers.");
  }
  return parsed;
}

function parseGuildIds(value: unknown, field: string): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || !value.every((id) => typeof id === "string")) {
    throw new Error(`The guild save contains an invalid ${field} list.`);
  }
  return value;
}

function parseRecruitedUnitIds(value: unknown): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || !value.every(isRecruitId)) {
    throw new Error("The guild save contains invalid recruited unit IDs.");
  }
  if (new Set(value).size !== value.length) {
    throw new Error("The guild save contains duplicate recruited unit IDs.");
  }
  return value;
}

function parseClearedCampaignNodeIds(value: unknown): GuildState["clearedCampaignNodeIds"] {
  if (value === undefined) return [];
  const isKnownNode = (nodeId: unknown): nodeId is string =>
    typeof nodeId === "string" &&
    (FULL_CAMPAIGN_NODES.some((node) => node.id === nodeId) ||
      SIDE_MISSION_NODES.some((node) => node.id === nodeId));
  if (!Array.isArray(value) || !value.every(isKnownNode)) {
    throw new Error("The guild save contains invalid cleared campaign node IDs.");
  }
  if (new Set(value).size !== value.length) {
    throw new Error("The guild save contains duplicate cleared campaign node IDs.");
  }
  return value;
}

function parseCampaignRouteChoices(value: unknown): CampaignRouteChoices {
  if (value === undefined) return {};
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("The guild save contains invalid campaign route choices.");
  }
  const choices = value as Record<string, unknown>;
  const result: CampaignRouteChoices = {};
  if (choices["ember-caverns"] !== undefined) {
    if (
      !isCampaignRouteChoice(choices["ember-caverns"]) ||
      (choices["ember-caverns"] !== "hidden-trail" &&
        choices["ember-caverns"] !== "main-pass")
    ) {
      throw new Error('The guild save contains an invalid Ember Caverns route choice.');
    }
    result["ember-caverns"] = choices["ember-caverns"];
  }
  if (choices["fallen-citadel"] !== undefined) {
    if (
      !isCampaignRouteChoice(choices["fallen-citadel"]) ||
      (choices["fallen-citadel"] !== "forgotten-stair" &&
        choices["fallen-citadel"] !== "front-gate")
    ) {
      throw new Error('The guild save contains an invalid Fallen Citadel route choice.');
    }
    result["fallen-citadel"] = choices["fallen-citadel"];
  }
  return result;
}

function migrateGuildEquipmentId(id: string): string {
  return id === "healing_staff" ? "prayer_book" : id;
}

function migrateGuildEquipmentIds(ids: string[]): string[] {
  return [...new Set(ids.map(migrateGuildEquipmentId))];
}

function parseGuildRegions(value: unknown): GuildRegion[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) {
    throw new Error("The guild save contains an invalid cleared regions list.");
  }
  return value.map((region) => {
    if (!isGuildRegion(region)) {
      throw new Error(`The guild save contains an unsupported cleared region "${String(region)}".`);
    }
    return region;
  });
}

function parseLimitedShopStock(value: unknown): Record<string, number> {
  if (value === undefined) {
    return Object.fromEntries(
      LIMITED_MATERIAL_SHOP_STOCK.map((item) => [item.id, item.stockPerVisit]),
    );
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("The guild save contains invalid limited shop stock.");
  }
  const record = value as Record<string, unknown>;
  const unknownMaterial = Object.keys(record).find((id) =>
    !LIMITED_MATERIAL_SHOP_STOCK.some((item) => item.id === id),
  );
  if (unknownMaterial) {
    throw new Error(`The guild save contains unsupported limited shop stock for "${unknownMaterial}".`);
  }
  return Object.fromEntries(LIMITED_MATERIAL_SHOP_STOCK.map((item) => {
    const count = record[item.id] ?? item.stockPerVisit;
    if (
      typeof count !== "number" ||
      !Number.isInteger(count) ||
      count < 0 ||
      count > item.stockPerVisit
    ) {
      throw new Error(`The guild save contains invalid limited shop stock for "${item.id}".`);
    }
    return [item.id, count];
  }));
}

function parseLimitedConsumableStock(value: unknown): Record<string, number> {
  if (value === undefined) {
    return Object.fromEntries(
      LIMITED_CONSUMABLE_SHOP_STOCK.map((item) => [item.id, item.stockPerVisit]),
    );
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("The guild save contains invalid limited consumable stock.");
  }
  const record = value as Record<string, unknown>;
  const unknownItem = Object.keys(record).find((id) =>
    !LIMITED_CONSUMABLE_SHOP_STOCK.some((item) => item.id === id),
  );
  if (unknownItem) {
    throw new Error(`The guild save contains unsupported limited consumable stock for "${unknownItem}".`);
  }
  return Object.fromEntries(LIMITED_CONSUMABLE_SHOP_STOCK.map((item) => {
    const count = record[item.id] ?? item.stockPerVisit;
    if (
      typeof count !== "number" ||
      !Number.isInteger(count) ||
      count < 0 ||
      count > item.stockPerVisit
    ) {
      throw new Error(`The guild save contains invalid limited consumable stock for "${item.id}".`);
    }
    return [item.id, count];
  }));
}

function parseItemCounts(value: unknown, label: string): Record<string, number> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`The guild save contains invalid ${label}.`);
  }
  const record = value as Record<string, unknown>;
  const result: Record<string, number> = {};
  for (const [id, count] of Object.entries(record)) {
    if (typeof count !== "number" || !Number.isInteger(count) || count < 0) {
      throw new Error(`The guild save contains an invalid ${label} count for "${id}".`);
    }
    result[id] = count;
  }
  return result;
}

function isCarriableSupplyId(id: string): boolean {
  return id === "potion" || LIMITED_CONSUMABLE_SHOP_STOCK.some((item) => item.id === id);
}

function parseCarriedSupplies(
  value: unknown,
  legacyInventory: Record<string, number>,
): { inventory: Record<string, number>; carriedSupplies: Record<string, number> } {
  const inventory = { ...legacyInventory };
  if (value === undefined) {
    const carriedSupplies: Record<string, number> = {};
    for (const id of Object.keys(inventory).filter(isCarriableSupplyId)) {
      carriedSupplies[id] = inventory[id] ?? 0;
      delete inventory[id];
    }
    return { inventory, carriedSupplies };
  }
  const carriedSupplies = parseItemCounts(value, "carried supplies");
  const unknownSupply = Object.keys(carriedSupplies).find((id) => !isCarriableSupplyId(id));
  if (unknownSupply) {
    throw new Error(`The guild save contains unsupported carried supply "${unknownSupply}".`);
  }
  return { inventory, carriedSupplies };
}

function parseCityCandidate(value: unknown): GuildUnit {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("The guild save contains a malformed city recruit candidate.");
  }
  const candidate = value as Record<string, unknown>;
  const isGuildRace = (race: unknown): race is GuildUnit["race"] =>
    race === "human" || race === "elf" || race === "dwarf" || race === "beastkin";
  const isPersonalityTrait = (trait: unknown): trait is GuildUnit["personalityTrait"] =>
    typeof trait === "string" && PERSONALITY_TRAITS.some((known) => known === trait);
  const isBackgroundTrait = (trait: unknown): trait is GuildUnit["backgroundTrait"] =>
    typeof trait === "string" && BACKGROUND_TRAITS.some((known) => known === trait);
  if (
    typeof candidate.id !== "string" ||
    typeof candidate.name !== "string" ||
    typeof candidate.classId !== "string" ||
    typeof candidate.className !== "string" ||
    typeof candidate.subclass !== "string" ||
    !isGuildRace(candidate.race) ||
    (candidate.personalityTrait !== undefined && !isPersonalityTrait(candidate.personalityTrait)) ||
    (candidate.backgroundTrait !== undefined && !isBackgroundTrait(candidate.backgroundTrait)) ||
    typeof candidate.level !== "number" ||
    !Number.isInteger(candidate.level) ||
    candidate.level < 1 ||
    candidate.level > 25 ||
    (candidate.experience !== undefined &&
      (typeof candidate.experience !== "number" || candidate.experience < 0)) ||
    (candidate.masteryPoints !== undefined &&
      (typeof candidate.masteryPoints !== "number" || candidate.masteryPoints < 0)) ||
    (candidate.equipment !== undefined &&
      (!Array.isArray(candidate.equipment) ||
        !candidate.equipment.every((id) => typeof id === "string")))
  ) {
    throw new Error("The guild save contains an invalid city recruit candidate.");
  }
  return {
    id: candidate.id,
    name: candidate.name,
    race: candidate.race,
    classId: candidate.classId,
    className: candidate.className,
    level: candidate.level,
    experience: typeof candidate.experience === "number" ? candidate.experience : 0,
    masteryPoints: typeof candidate.masteryPoints === "number" ? candidate.masteryPoints : 0,
    subclass: candidate.subclass,
    ...(isPersonalityTrait(candidate.personalityTrait)
      ? { personalityTrait: candidate.personalityTrait }
      : {}),
    ...(isBackgroundTrait(candidate.backgroundTrait)
      ? { backgroundTrait: candidate.backgroundTrait }
      : {}),
    state: "idle",
    equipment: Array.isArray(candidate.equipment) ? candidate.equipment : [],
  };
}

function isCityMerchantItemId(
  value: unknown,
): value is NonNullable<CityServiceOffer["merchantItemId"]> {
  return value === "potion" ||
    LIMITED_CONSUMABLE_SHOP_STOCK.some((item) => item.id === value);
}

function parseCityServiceOffers(
  value: unknown,
  completedBattles: number,
): GuildState["cityOffers"] {
  if (value === undefined) return {};
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("The guild save contains invalid city service offers.");
  }
  const record = value as Record<string, unknown>;
  const result: GuildState["cityOffers"] = {};
  for (const [cityId, rawOffer] of Object.entries(record)) {
    if (!isCityLocationId(cityId)) {
      throw new Error(`The guild save contains city service offers for unsupported city "${cityId}".`);
    }
    if (typeof rawOffer !== "object" || rawOffer === null || Array.isArray(rawOffer)) {
      throw new Error(`The guild save contains an invalid service offer for "${cityId}".`);
    }
    const offer = rawOffer as Record<string, unknown>;
    if (
      typeof offer.battleCycle !== "number" ||
      !Number.isInteger(offer.battleCycle) ||
      offer.battleCycle < 0 ||
      offer.battleCycle > completedBattles ||
      (offer.event !== undefined && offer.event !== "festival" && offer.event !== "merchant") ||
      typeof offer.eventClaimed !== "boolean" ||
      typeof offer.recruitHired !== "boolean"
    ) {
      throw new Error(`The guild save contains an invalid service offer for "${cityId}".`);
    }
    const merchantItemId = offer.merchantItemId;
    if (merchantItemId !== undefined && !isCityMerchantItemId(merchantItemId)) {
      throw new Error(`The guild save contains an invalid merchant offer for "${cityId}".`);
    }
    if (offer.event === "merchant" && !isCityMerchantItemId(merchantItemId)) {
      throw new Error(`The guild save contains a merchant event without an item for "${cityId}".`);
    }
    result[cityId] = {
      battleCycle: offer.battleCycle,
      ...(offer.event ? { event: offer.event } : {}),
      eventClaimed: offer.eventClaimed,
      ...(isCityMerchantItemId(merchantItemId) ? { merchantItemId } : {}),
      ...(offer.recruitCandidate
        ? { recruitCandidate: parseCityCandidate(offer.recruitCandidate) }
        : {}),
      recruitHired: offer.recruitHired,
    };
  }
  return result;
}

function getLegacyWorldLocationId(clearedNodeIds: readonly string[]): WorldLocationId {
  const latestNode = FULL_CAMPAIGN_NODES
    .filter((node) => clearedNodeIds.includes(node.id))
    .sort((left, right) => right.chapterNumber - left.chapterNumber)[0];
  return latestNode
    ? getWorldLocationForRegion(latestNode.region, "wilderness").id
    : "hollow-brook";
}

function saveKeyForChapter(chapterId: string, slotId: SaveSlotId = "slot-1"): string {
  const chapterKey = chapterId === "ch01" ? "chapter-1" : `chapter-${chapterId}`;
  return slotId === "slot-1" ? chapterKey : `${slotId}:${chapterKey}`;
}

function guildSaveKey(slotId: SaveSlotId): string {
  return slotId === "slot-1" ? "guild" : `guild:${slotId}`;
}

function chapterIdForSaveKey(key: string, slotId: SaveSlotId): string | null {
  const prefix = slotId === "slot-1" ? "" : `${slotId}:`;
  const chapterKey = key.startsWith(prefix) ? key.slice(prefix.length) : "";
  if (!chapterKey.startsWith("chapter-")) return null;
  return chapterKey === "chapter-1" ? "ch01" : chapterKey.slice("chapter-".length);
}

function saveKeyBelongsToSlot(key: string, slotId: SaveSlotId): boolean {
  return chapterIdForSaveKey(key, slotId) !== null;
}

export interface SavedBattle {
  state: SliceBattleState;
  savedAt: number;
}

export interface SaveSlotSummary {
  id: SaveSlotId;
  battle: SavedBattle | null;
  guild: GuildState | null;
}

interface StoredBattle extends SavedBattle {
  key: string;
  schemaVersion: number;
}

function openDatabase(): Promise<IDBDatabase> {
  if (!("indexedDB" in globalThis)) {
    return Promise.reject(new Error("This browser does not support IndexedDB saves."));
  }
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: "key" });
      }
      if (!database.objectStoreNames.contains(GUILD_STORE_NAME)) {
        database.createObjectStore(GUILD_STORE_NAME, { keyPath: "key" });
      }
    };
    request.onsuccess = () => {
      const database = request.result;
      database.onversionchange = () => database.close();
      resolve(database);
    };
    request.onerror = () => {
      reject(request.error ?? new Error("Unable to open the battle save database."));
    };
    request.onblocked = () => {
      reject(new Error("The battle save database is blocked by another tab."));
    };
  });
}

function isBattleState(value: unknown): value is SliceBattleState {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    record.schemaVersion === 1 &&
    typeof record.turn === "number" &&
    typeof record.level === "number" &&
    ["player", "enemy", "victory", "defeat"].includes(String(record.phase)) &&
    Array.isArray(record.players) &&
    Array.isArray(record.enemies) &&
    typeof record.inventory === "object" &&
    record.inventory !== null &&
    Array.isArray(record.materials) &&
    Array.isArray(record.log)
  );
}

function isBattleWeather(value: unknown): value is SliceBattleState["weather"] {
  return value === "clear" ||
    value === "rain" ||
    value === "sandstorm" ||
    value === "night";
}

export function parseSavedBattle(
  value: unknown,
  expectedChapterId = "ch01",
  slotId: SaveSlotId = "slot-1",
): SavedBattle {
  if (typeof value !== "object" || value === null) {
    throw new Error("The saved battle record is malformed.");
  }
  const record = value as Partial<StoredBattle>;
  if (
    record.schemaVersion !== BATTLE_SCHEMA_VERSION ||
    record.key !== saveKeyForChapter(expectedChapterId, slotId) ||
    typeof record.savedAt !== "number" ||
    !isBattleState(record.state)
  ) {
    throw new Error("The saved battle is invalid or uses an unsupported version.");
  }
  const legacyState = record.state as SliceBattleState & {
    chapterId?: string;
    objectiveType?: SliceBattleState["objectiveType"];
    objectivePosition?: SliceBattleState["objectivePosition"];
    objectiveTargetId?: string | null;
    surviveTurns?: number | null;
    turnLimit?: number | null;
    fog?: boolean;
    weather?: SliceBattleState["weather"];
    pendingWaves?: SliceBattleState["pendingWaves"];
    ambushFirstPhasePending?: boolean;
  };
  if (legacyState.chapterId && legacyState.chapterId !== expectedChapterId) {
    throw new Error("The saved battle belongs to a different chapter.");
  }
  const weather = legacyState.weather ?? "clear";
  if (!isBattleWeather(weather)) {
    throw new Error("The saved battle has an unsupported weather value.");
  }
  const state: SliceBattleState = {
    ...legacyState,
    chapterId: legacyState.chapterId ?? expectedChapterId,
    battleId: legacyState.battleId ?? `battle-${expectedChapterId}-${record.savedAt}`,
    usesGuildInventory: legacyState.usesGuildInventory ?? false,
    objectiveType: legacyState.objectiveType ?? "rout",
    objectivePosition: legacyState.objectivePosition ?? null,
    objectiveTargetId: legacyState.objectiveTargetId ?? null,
    surviveTurns: legacyState.surviveTurns ?? null,
    turnLimit: legacyState.turnLimit ?? null,
    fog: legacyState.fog ?? false,
    weather,
    pendingWaves: legacyState.pendingWaves ?? [],
    ambushFirstPhasePending: legacyState.ambushFirstPhasePending ?? false,
    players: legacyState.players.map((player) => ({
      ...player,
      skillUses: player.skillUses ?? {},
      barrier: player.barrier ?? 0,
      counterStance: player.counterStance ?? false,
      pendingCharge: player.pendingCharge ?? null,
      spiritPact: player.spiritPact ?? null,
    })),
    enemies: legacyState.enemies.map((enemy) => ({
      ...enemy,
      rank: enemy.rank ?? "normal",
      barrier: enemy.barrier ?? 0,
      counterStance: enemy.counterStance ?? false,
      pendingCharge: enemy.pendingCharge ?? null,
      spiritPact: enemy.spiritPact ?? null,
    })),
  };
  return { state, savedAt: record.savedAt };
}

export async function saveBattle(state: SliceBattleState, slotId: SaveSlotId = "slot-1"): Promise<void> {
  const chapterId = state.chapterId || "ch01";
  const key = saveKeyForChapter(chapterId, slotId);
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put({
      key,
      schemaVersion: BATTLE_SCHEMA_VERSION,
      savedAt: Date.now(),
      state,
    } satisfies StoredBattle);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => {
      reject(transaction.error ?? new Error("Unable to save the battle."));
    };
    transaction.onabort = () => {
      reject(transaction.error ?? new Error("The battle save was aborted."));
    };
  }).finally(() => database.close());
}

export async function loadBattle(chapterId = "ch01", slotId: SaveSlotId = "slot-1"): Promise<SavedBattle | null> {
  const key = saveKeyForChapter(chapterId, slotId);
  const database = await openDatabase();
  try {
    return await new Promise<SavedBattle | null>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).get(key);
      request.onsuccess = () => {
        if (request.result === undefined) {
          resolve(null);
          return;
        }
        try {
          resolve(parseSavedBattle(request.result, chapterId, slotId));
        } catch (error: unknown) {
          reject(error);
        }
      };
      request.onerror = () => {
        reject(request.error ?? new Error("Unable to read the saved battle."));
      };
      transaction.onabort = () => {
        reject(transaction.error ?? new Error("Reading the battle save was aborted."));
      };
      transaction.onerror = () => {
        reject(transaction.error ?? new Error("Unable to read the saved battle."));
      };
    });
  } finally {
    database.close();
  }
}

export async function deleteBattleSave(chapterId = "ch01", slotId: SaveSlotId = "slot-1"): Promise<void> {
  const key = saveKeyForChapter(chapterId, slotId);
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).delete(key);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => {
      reject(transaction.error ?? new Error("Unable to delete the battle save."));
    };
    transaction.onabort = () => {
      reject(transaction.error ?? new Error("Deleting the battle save was aborted."));
    };
  }).finally(() => database.close());
}

export async function clearGameSaves(): Promise<void> {
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME, GUILD_STORE_NAME], "readwrite");
    transaction.objectStore(STORE_NAME).clear();
    transaction.objectStore(GUILD_STORE_NAME).clear();
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => {
      reject(transaction.error ?? new Error("Unable to clear the campaign saves."));
    };
    transaction.onabort = () => {
      reject(transaction.error ?? new Error("Clearing the campaign saves was aborted."));
    };
  }).finally(() => database.close());
}

export async function loadLatestBattle(slotId: SaveSlotId): Promise<SavedBattle | null> {
  const database = await openDatabase();
  try {
    const records = await new Promise<StoredBattle[]>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).getAll();
      request.onsuccess = () => resolve(request.result as StoredBattle[]);
      request.onerror = () => reject(request.error ?? new Error("Unable to read saved battles."));
      transaction.onabort = () => reject(transaction.error ?? new Error("Reading saved battles was aborted."));
    });
    const savedBattles = records
      .map((record) => {
        const chapterId = chapterIdForSaveKey(record.key, slotId);
        return chapterId ? parseSavedBattle(record, chapterId, slotId) : null;
      })
      .filter((saved): saved is SavedBattle => saved !== null)
      .sort((left, right) => right.savedAt - left.savedAt);
    return savedBattles[0] ?? null;
  } finally {
    database.close();
  }
}

export async function listSaveSlots(): Promise<SaveSlotSummary[]> {
  return Promise.all(SAVE_SLOT_IDS.map(async (id) => ({
    id,
    battle: await loadLatestBattle(id),
    guild: await loadGuild(id),
  })));
}

export async function copySaveSlot(source: SaveSlotId, target: SaveSlotId): Promise<void> {
  if (source === target) {
    throw new Error("Choose a different destination save slot.");
  }
  const database = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction([STORE_NAME, GUILD_STORE_NAME], "readwrite");
      const battleStore = transaction.objectStore(STORE_NAME);
      const guildStore = transaction.objectStore(GUILD_STORE_NAME);
      const battleRequest = battleStore.getAll();
      const guildRequest = guildStore.getAll();
      let battleRecords: StoredBattle[] | undefined;
      let guildRecords: Array<{ key: string; schemaVersion: number; savedAt: number; state: GuildState }> | undefined;
      let failed = false;
      const abortWith = (error: Error) => {
        if (failed) return;
        failed = true;
        reject(error);
        transaction.abort();
      };
      const copyWhenReady = () => {
        if (!battleRecords || !guildRecords || failed) return;
        const sourceBattles = battleRecords.filter((record) => saveKeyBelongsToSlot(record.key, source));
        const sourceGuild = guildRecords.find((record) => record.key === guildSaveKey(source));
        if (sourceBattles.length === 0 && !sourceGuild) {
          abortWith(new Error("There is no saved campaign to copy from that slot."));
          return;
        }
        battleRecords
          .filter((record) => saveKeyBelongsToSlot(record.key, target))
          .forEach((record) => battleStore.delete(record.key));
        guildStore.delete(guildSaveKey(target));
        sourceBattles.forEach((record) => {
          const chapterId = chapterIdForSaveKey(record.key, source);
          if (chapterId) {
            battleStore.put({ ...record, key: saveKeyForChapter(chapterId, target) });
          }
        });
        if (sourceGuild) {
          guildStore.put({ ...sourceGuild, key: guildSaveKey(target) });
        }
      };
      battleRequest.onsuccess = () => {
        battleRecords = battleRequest.result as StoredBattle[];
        copyWhenReady();
      };
      guildRequest.onsuccess = () => {
        guildRecords = guildRequest.result as Array<{ key: string; schemaVersion: number; savedAt: number; state: GuildState }>;
        copyWhenReady();
      };
      battleRequest.onerror = () => abortWith(battleRequest.error ?? new Error("Unable to read source battle saves."));
      guildRequest.onerror = () => abortWith(guildRequest.error ?? new Error("Unable to read source guild save."));
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => {
        if (!failed) reject(transaction.error ?? new Error("Unable to copy the save slot."));
      };
      transaction.onabort = () => {
        if (!failed) reject(transaction.error ?? new Error("Copying the save slot was aborted."));
      };
    });
  } finally {
    database.close();
  }
}

export async function deleteSaveSlot(slotId: SaveSlotId): Promise<void> {
  const database = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction([STORE_NAME, GUILD_STORE_NAME], "readwrite");
      const battleStore = transaction.objectStore(STORE_NAME);
      const request = battleStore.getAll();
      request.onsuccess = () => {
        (request.result as StoredBattle[])
          .filter((record) => saveKeyBelongsToSlot(record.key, slotId))
          .forEach((record) => battleStore.delete(record.key));
        transaction.objectStore(GUILD_STORE_NAME).delete(guildSaveKey(slotId));
      };
      request.onerror = () => reject(request.error ?? new Error("Unable to read saves for deletion."));
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("Unable to erase the save slot."));
      transaction.onabort = () => reject(transaction.error ?? new Error("Erasing the save slot was aborted."));
    });
  } finally {
    database.close();
  }
}

export async function saveGuild(state: GuildState, slotId: SaveSlotId = "slot-1"): Promise<void> {
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(GUILD_STORE_NAME, "readwrite");
    transaction.objectStore(GUILD_STORE_NAME).put({
      key: guildSaveKey(slotId),
      schemaVersion: 1,
      savedAt: Date.now(),
      state,
    });
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Unable to save the guild."));
  }).finally(() => database.close());
}

export async function saveBattleAndGuild(
  state: SliceBattleState,
  guild: GuildState,
  slotId: SaveSlotId = "slot-1",
): Promise<void> {
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME, GUILD_STORE_NAME], "readwrite");
    transaction.objectStore(STORE_NAME).put({
      key: saveKeyForChapter(state.chapterId, slotId),
      schemaVersion: BATTLE_SCHEMA_VERSION,
      savedAt: Date.now(),
      state,
    } satisfies StoredBattle);
    transaction.objectStore(GUILD_STORE_NAME).put({
      key: guildSaveKey(slotId),
      schemaVersion: 1,
      savedAt: Date.now(),
      state: guild,
    });
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Unable to save battle and guild progress."));
    transaction.onabort = () => reject(transaction.error ?? new Error("Saving battle and guild progress was aborted."));
  }).finally(() => database.close());
}

export function parseGuildState(value: unknown): GuildState {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("The guild save is malformed.");
  }
  const record = value as Partial<GuildState>;
  if (
    (record.schemaVersion !== 1 && record.schemaVersion !== 2 && record.schemaVersion !== 3) ||
    typeof record.gold !== "number" ||
    typeof record.reputation !== "number" ||
    !Array.isArray(record.roster) ||
    !Array.isArray(record.squadIds) ||
    typeof record.inventory !== "object" ||
    record.inventory === null ||
    typeof record.materials !== "object" ||
    record.materials === null ||
    !Array.isArray(record.dispatches)
  ) {
    throw new Error("The guild save is invalid or uses an unsupported version.");
  }
  const savedDispatches = record.dispatches;
  if (!Array.isArray(savedDispatches)) {
    throw new Error("The guild save contains an invalid dispatch list.");
  }
  const completedBattles = record.completedBattles ?? 0;
  if (!Number.isInteger(completedBattles) || completedBattles < 0) {
    throw new Error("The guild save contains an invalid completed battle count.");
  }
  const lastWoundedRecoveryBattle = record.lastWoundedRecoveryBattle ?? 0;
  if (
    !Number.isInteger(lastWoundedRecoveryBattle) ||
    lastWoundedRecoveryBattle < 0 ||
    lastWoundedRecoveryBattle > completedBattles
  ) {
    throw new Error("The guild save contains an invalid Wounded recovery marker.");
  }
  const morale = record.morale ?? 50;
  if (!Number.isInteger(morale) || morale < 0 || morale > 100) {
    throw new Error("The guild save contains invalid camp morale.");
  }
  const questBoardRegion = record.questBoardRegion ?? "whispering-forest";
  if (!isGuildRegion(questBoardRegion)) {
    throw new Error(`The guild save contains an unsupported Quest Board region "${String(questBoardRegion)}".`);
  }
  const rank = getGuildRank(record.reputation).rank;
  const settlementFavors = parseSettlementFavors(record.settlementFavors);
  const questUnlockRank = Math.min(
    5,
    rank + Number(getGuildSettlementStanding(settlementFavors[questBoardRegion]) >= 3),
  );
  const questRotation = record.questRotation ??
    (record.questBoard === undefined ? getGuildQuestBoardSize(rank) : 0);
  if (!Number.isInteger(questRotation) || questRotation < 0) {
    throw new Error("The guild save contains an invalid Quest Board rotation.");
  }
  const questBoard = parseGuildQuestBoard(
    record.questBoard,
    questBoardRegion,
    rank,
    questRotation,
    questUnlockRank,
  );
  if (questBoard.some((offer) =>
    offer.acceptedDispatchId &&
    !savedDispatches.some((dispatch) => dispatch.id === offer.acceptedDispatchId),
  )) {
    throw new Error("The guild save contains an unlinked accepted Dispatch Quest.");
  }
  const clearedCampaignNodeIds = parseClearedCampaignNodeIds(record.clearedCampaignNodeIds);
  const squadIds = parseGuildIds(record.squadIds, "squad");
  const currentLocationId = record.currentLocationId === undefined
    ? getLegacyWorldLocationId(clearedCampaignNodeIds)
    : isWorldLocationId(record.currentLocationId)
      ? record.currentLocationId
      : (() => {
          throw new Error(`The guild save contains an unsupported world location "${String(record.currentLocationId)}".`);
        })();
  const cityOffers = parseCityServiceOffers(record.cityOffers, completedBattles);
  const storedInventory = parseItemCounts(record.inventory, "Guild Inventory");
  const { inventory, carriedSupplies } = parseCarriedSupplies(
    record.carriedSupplies,
    storedInventory,
  );
  const roster = record.roster.map((unit) => {
    if (typeof unit !== "object" || unit === null || typeof unit.id !== "string") {
      throw new Error("The guild roster contains a malformed unit.");
    }
    if (
      (unit.personalityTrait !== undefined &&
        (typeof unit.personalityTrait !== "string" ||
          !PERSONALITY_TRAITS.some((trait) => trait === unit.personalityTrait))) ||
      (unit.backgroundTrait !== undefined &&
        (typeof unit.backgroundTrait !== "string" ||
          !BACKGROUND_TRAITS.some((trait) => trait === unit.backgroundTrait)))
    ) {
      throw new Error(`The guild save contains invalid traits for "${unit.id}".`);
    }
    let promotion: UnitPromotion | undefined;
    if (unit.promotion !== undefined) {
      if (
        typeof unit.promotion !== "object" ||
        unit.promotion === null ||
        !isPromotionPath(unit.promotion.path) ||
        typeof unit.promotion.promotedClassName !== "string" ||
        (unit.promotion.element !== undefined &&
          !isPromotionElement(unit.promotion.element)) ||
        typeof unit.classId !== "string"
      ) {
        throw new Error(`The guild save contains an invalid promotion for "${unit.id}".`);
      }
      promotion = {
        path: unit.promotion.path,
        promotedClassName: unit.promotion.promotedClassName,
        ...(unit.promotion.element ? { element: unit.promotion.element } : {}),
      };
      validateUnitPromotion(unit.classId, promotion);
      if (unit.className !== promotion.promotedClassName) {
        throw new Error(`The guild save contains a mismatched promoted class for "${unit.id}".`);
      }
    }
    return {
      ...unit,
      ...(promotion ? { promotion } : {}),
      experience: typeof unit.experience === "number" ? unit.experience : 0,
      masteryPoints: typeof unit.masteryPoints === "number" ? unit.masteryPoints : 0,
      charisma: typeof unit.charisma === "number" ? unit.charisma : 0,
      equipment: Array.isArray(unit.equipment)
        ? migrateGuildEquipmentIds(unit.equipment)
        : [],
    };
  });
  const campSupportIds = parseGuildIds(record.campSupportIds, "camp support");
  const guildName = record.guildName === undefined
    ? "Wayfarers"
    : typeof record.guildName === "string" && record.guildName.trim().length > 0
      ? record.guildName.trim()
      : (() => {
          throw new Error("The guild save contains an invalid guild name.");
        })();
  const leaderId = record.leaderId === undefined
    ? undefined
    : typeof record.leaderId === "string" &&
        roster.some((unit) => unit.id === record.leaderId)
      ? record.leaderId
      : (() => {
          throw new Error("The guild save contains an invalid guild leader.");
        })();
  if (
    campSupportIds.length > FIELD_CAMP_SUPPORT_SLOTS ||
    new Set(campSupportIds).size !== campSupportIds.length ||
    campSupportIds.some((id) =>
      squadIds.includes(id) ||
      !roster.some((unit) => unit.id === id && unit.state === "idle"),
    )
  ) {
    throw new Error("The guild save contains invalid Field Camp support assignments.");
  }
  return {
    ...record,
    schemaVersion: 3,
    guildName,
    ...(leaderId ? { leaderId } : {}),
    appliedBattleIds: Array.isArray(record.appliedBattleIds) ? record.appliedBattleIds : [],
    ownedEquipment: Array.isArray(record.ownedEquipment)
      ? migrateGuildEquipmentIds(record.ownedEquipment)
      : [],
    dispatchLog: Array.isArray(record.dispatchLog) ? record.dispatchLog : [],
    settlementFavors,
    settlementBonusStockUsed: parseRegionFlags(
      record.settlementBonusStockUsed,
      "settlement bonus stock usage",
    ),
    settlementDealUsed: parseRegionFlags(record.settlementDealUsed, "settlement deal usage"),
    morale,
    reconBattles: parseRegionCounters(record.reconBattles, "Recon progress"),
    codexTags: parseCodexTags(record.codexTags),
    questBoard,
    questBoardRegion,
    questRotation,
    clearedCampaignNodeIds,
    campaignRouteChoices: parseCampaignRouteChoices(record.campaignRouteChoices),
    recruitedUnitIds: parseRecruitedUnitIds(record.recruitedUnitIds),
    currentLocationId,
    cityOffers,
    campSupportIds,
    squadIds,
    inventory,
    carriedSupplies,
    limitedShopStock: parseLimitedShopStock(record.limitedShopStock),
    limitedConsumableStock: parseLimitedConsumableStock(record.limitedConsumableStock),
    clearedRegions: parseGuildRegions(record.clearedRegions),
    defeatedMiniBossIds: parseGuildIds(record.defeatedMiniBossIds, "mini-boss"),
    defeatedBossIds: parseGuildIds(record.defeatedBossIds, "boss"),
    completedBattles,
    lastWoundedRecoveryBattle,
    roster,
    dispatches: record.dispatches.map((dispatch) => {
      const savedType = String(dispatch.type);
      const type = savedType === "gathering" ? "mining" : savedType;
      if (!isGuildDispatchType(type)) {
        throw new Error(`The guild save contains an unsupported dispatch type "${savedType}".`);
      }
      const region = dispatch.region === undefined ? "whispering-forest" : dispatch.region;
      if (!isGuildRegion(region)) {
        throw new Error(`The guild save contains an unsupported dispatch region "${String(region)}".`);
      }
      const targetTags = dispatch.targetTags === undefined ? [] : dispatch.targetTags;
      if (
        !Array.isArray(targetTags) ||
        !targetTags.every((tag) =>
          typeof tag === "string" && (CODEX_TAGS as readonly string[]).includes(tag),
        ) ||
        (type === "research" && targetTags.length === 0) ||
        (type !== "research" && targetTags.length > 0)
      ) {
        throw new Error("The guild save contains invalid dispatch research targets.");
      }
      if (
        dispatch.questId !== undefined &&
        (
          typeof dispatch.questId !== "string" ||
          !questBoard.some((offer) =>
            offer.instanceId === dispatch.questId &&
            offer.acceptedDispatchId === dispatch.id,
          )
        )
      ) {
        throw new Error("The guild save contains an invalid Dispatch Quest assignment.");
      }
      return {
        ...dispatch,
        type,
        region,
        ...(type === "research" ? { targetTags } : {}),
        duration: typeof dispatch.duration === "number"
          ? dispatch.duration
          : dispatch.battlesRemaining,
      };
    }),
  } as GuildState;
}

export async function loadGuild(slotId: SaveSlotId = "slot-1"): Promise<GuildState | null> {
  const database = await openDatabase();
  try {
    return await new Promise<GuildState | null>((resolve, reject) => {
      const transaction = database.transaction(GUILD_STORE_NAME, "readonly");
      const key = guildSaveKey(slotId);
      const request = transaction.objectStore(GUILD_STORE_NAME).get(key);
      request.onsuccess = () => {
        const record = request.result as { key?: string; schemaVersion?: number; state?: unknown } | undefined;
        if (!record) {
          resolve(null);
          return;
        }
        if (record.key !== key || record.schemaVersion !== 1 || !record.state) {
          reject(new Error("The guild save is invalid or uses an unsupported version."));
          return;
        }
        try {
          resolve(parseGuildState(record.state));
        } catch (error: unknown) {
          reject(error);
        }
      };
      request.onerror = () => reject(request.error ?? new Error("Unable to read the guild save."));
    });
  } finally {
    database.close();
  }
}
