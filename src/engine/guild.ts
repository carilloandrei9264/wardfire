export interface GuildUnit {
  id: string;
  name: string;
  race: "human" | "elf" | "dwarf" | "beastkin";
  classId: string;
  className: string;
  level: number;
  experience: number;
  masteryPoints: number;
  subclass: string;
  state: "idle" | "deployed" | "on-dispatch" | "wounded";
  equipment: string[];
}

export const GUILD_REGIONS = {
  "whispering-forest": { name: "Whispering Forest", ambushChance: 0.1 },
  "sunken-dungeon": { name: "Sunken Dungeon", ambushChance: 0.15 },
  "ember-caverns": { name: "Ember Caverns", ambushChance: 0.2 },
  "fallen-citadel": { name: "Fallen Citadel", ambushChance: 0.25 },
} as const;

export type GuildRegion = keyof typeof GUILD_REGIONS;

export function isGuildRegion(value: unknown): value is GuildRegion {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(GUILD_REGIONS, value);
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
  type: "mining" | "hunting" | "foraging" | "fishing" | "training" | "trade";
  unitIds: string[];
  region: GuildRegion;
  duration: number;
  battlesRemaining: number;
  reward: string;
}

export interface GuildState {
  schemaVersion: 1;
  gold: number;
  reputation: number;
  roster: GuildUnit[];
  squadIds: string[];
  inventory: Record<string, number>;
  materials: Record<string, number>;
  ownedEquipment: string[];
  dispatches: GuildDispatch[];
  dispatchLog: string[];
  completedBattles: number;
  appliedBattleIds: string[];
}

export interface GuildBattleRewards {
  victory?: boolean;
  gold?: number;
  defeatedBoss?: boolean;
  miniBoss?: boolean;
  drops?: string[];
  inventory?: Record<string, number>;
  playerProgress?: { id: string; level: number; experience: number }[];
  woundedUnitIds?: string[];
}

export interface EquipmentDefinition {
  id: string;
  name: string;
  slot: "weapon" | "armor" | "accessory";
  classIds: string[];
  attackBonus: number;
  defenseBonus: number;
  magicBonus: number;
  price: number;
}

export const EQUIPMENT: EquipmentDefinition[] = [
  { id: "iron_sword", name: "Iron Sword", slot: "weapon", classIds: ["warrior", "swordsman", "lancer"], attackBonus: 4, defenseBonus: 0, magicBonus: 0, price: 200 },
  { id: "oak_bow", name: "Oak Bow", slot: "weapon", classIds: ["archer", "hunter"], attackBonus: 3, defenseBonus: 0, magicBonus: 0, price: 200 },
  { id: "healing_staff", name: "Healing Staff", slot: "weapon", classIds: ["priest"], attackBonus: 0, defenseBonus: 0, magicBonus: 4, price: 200 },
  { id: "ember_staff", name: "Ember Staff", slot: "weapon", classIds: ["fire_mage"], attackBonus: 0, defenseBonus: 0, magicBonus: 5, price: 200 },
];

const GATHERING_DISPATCHES = {
  mining: { name: "Ore Prospect", material: "iron_ore", specialist: ["miner"], materialName: "iron ore" },
  hunting: { name: "Hunt", material: "rawhide", specialist: ["hunter"], materialName: "rawhide" },
  foraging: { name: "Forage", material: "field_herb", specialist: ["herbalist", "scout"], materialName: "field herbs" },
  fishing: { name: "Fishing Trip", material: "fresh_fish", specialist: ["fisher"], materialName: "fresh fish" },
} as const;

function getGatheringDispatch(type: GuildDispatch["type"]) {
  switch (type) {
    case "mining":
    case "hunting":
    case "foraging":
    case "fishing":
      return GATHERING_DISPATCHES[type];
    default:
      return undefined;
  }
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

export function createGuildState(roster: GuildUnit[]): GuildState {
  return {
    schemaVersion: 1,
    gold: 250,
    reputation: 0,
    roster: roster.map((unit) => ({ ...unit, state: "idle", equipment: [] })),
    squadIds: roster.slice(0, 4).map((unit) => unit.id),
    inventory: { potion: 3, phoenix_down: 1 },
    materials: { iron_ore: 2, oak_timber: 2, field_herb: 2, clean_water: 2 },
    ownedEquipment: [],
    dispatches: [],
    dispatchLog: [],
    completedBattles: 0,
    appliedBattleIds: [],
  };
}

export function getGuildRank(reputation: number): { rank: number; squadSize: number; dispatchSlots: number } {
  if (reputation >= 2100) return { rank: 5, squadSize: 8, dispatchSlots: 5 };
  if (reputation >= 1400) return { rank: 4, squadSize: 7, dispatchSlots: 5 };
  if (reputation >= 800) return { rank: 3, squadSize: 6, dispatchSlots: 4 };
  if (reputation >= 300) return { rank: 2, squadSize: 5, dispatchSlots: 3 };
  return { rank: 1, squadSize: 4, dispatchSlots: 2 };
}

export function setSquadMember(state: GuildState, unitId: string): GuildState {
  const unit = state.roster.find((candidate) => candidate.id === unitId);
  if (!unit || unit.state === "on-dispatch") return state;
  const maxSize = getGuildRank(state.reputation).squadSize;
  const selected = state.squadIds.includes(unitId);
  if (!selected && unit.state === "wounded") return state;
  if (selected && state.squadIds.length === 1) return state;
  const squadIds = selected
    ? state.squadIds.filter((id) => id !== unitId)
    : state.squadIds.length < maxSize
      ? [...state.squadIds, unitId]
      : state.squadIds;
  return { ...state, squadIds };
}

export function equipGuildItem(state: GuildState, unitId: string, equipmentId: string): GuildState {
  const equipment = EQUIPMENT.find((item) => item.id === equipmentId);
  if (!equipment || !state.ownedEquipment.includes(equipmentId)) return state;
  const roster = state.roster.map((unit) => {
    if (unit.id !== unitId || !equipment.classIds.includes(unit.classId) || unit.state === "on-dispatch") {
      return unit;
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

export function buyGuildEquipment(state: GuildState, equipmentId: string): GuildState {
  const equipment = EQUIPMENT.find((item) => item.id === equipmentId);
  if (
    !equipment ||
    state.ownedEquipment.includes(equipmentId) ||
    state.gold < equipment.price
  ) {
    return state;
  }
  return {
    ...state,
    gold: state.gold - equipment.price,
    ownedEquipment: [...state.ownedEquipment, equipmentId],
  };
}

export function buyGuildItem(state: GuildState, itemId: "potion" | "phoenix_down"): GuildState {
  const price = itemId === "potion" ? 45 : 450;
  if (state.gold < price) return state;
  return {
    ...state,
    gold: state.gold - price,
    inventory: { ...state.inventory, [itemId]: (state.inventory[itemId] ?? 0) + 1 },
  };
}

export function sellGuildMaterial(state: GuildState, materialId: string, count = 1): GuildState {
  const available = state.materials[materialId] ?? 0;
  if (available < count) return state;
  const value = count * (materialId.includes("ore") || materialId.includes("timber") ? 3 : 2);
  return {
    ...state,
    gold: state.gold + value,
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

export function startGuildDispatch(
  state: GuildState,
  unitIds: string[],
  type: "mining" | "hunting" | "foraging" | "fishing" | "training" | "trade",
  duration = type === "training" ? 1 : 2,
  region: GuildRegion = "whispering-forest",
): GuildState {
  const rank = getGuildRank(state.reputation);
  const maximumDuration = rank.rank >= 3 ? 4 : rank.rank === 2 ? 3 : 2;
  if (
    state.dispatches.length >= rank.dispatchSlots ||
    unitIds.length < 1 ||
    unitIds.length > 3 ||
    new Set(unitIds).size !== unitIds.length ||
    !Number.isInteger(duration) ||
    duration < 1 ||
    duration > maximumDuration ||
    (type === "training" && duration !== 1) ||
    (type === "trade" && duration !== 2)
  ) {
    return state;
  }
  if (unitIds.some((id) => {
    const unit = state.roster.find((candidate) => candidate.id === id);
    return !unit || unit.state !== "idle" || state.squadIds.includes(id);
  })) {
    return state;
  }
  const gathering = getGatheringDispatch(type);
  const name = gathering
    ? `${["Quick", "Standard", "Long", "Expedition"][duration - 1]} ${gathering.name}`
    : type === "training" ? "Combat Training" : "Forest Caravan";
  const gatheringYield = gathering
    ? getGatheringYield(duration, unitIds, state.roster, gathering.specialist)
    : 0;
  const reward = gathering
    ? `${gatheringYield} ${gathering.materialName}`
    : type === "training" ? "+1 mastery point" : "gold";
  const dispatch: GuildDispatch = {
    id: `dispatch-${state.completedBattles}-${state.dispatches.length}`,
    name,
    type,
    unitIds,
    region,
    duration,
    battlesRemaining: duration,
    reward,
  };
  return {
    ...state,
    dispatches: [...state.dispatches, dispatch],
    roster: state.roster.map((unit) =>
      unitIds.includes(unit.id) ? { ...unit, state: "on-dispatch" } : unit,
    ),
  };
}

export function completeGuildBattle(
  state: GuildState,
  battleId: string,
  rewards?: GuildBattleRewards,
  random: () => number = Math.random,
): GuildState {
  if (state.appliedBattleIds?.includes(battleId)) return state;

  let gold = state.gold + (rewards?.victory ? rewards.gold ?? 0 : 0);
  let reputation = state.reputation + (rewards?.victory ? 10 : 0);
  if (rewards?.victory && rewards.miniBoss) reputation += 40;
  if (rewards?.victory && rewards.defeatedBoss) reputation += 150;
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
  let dispatchLog = [...(state.dispatchLog ?? [])];
  for (const dispatch of state.dispatches.filter((candidate) => candidate.battlesRemaining === 1)) {
    if (dispatch.type === "trade") {
      const merchantOnDispatch = dispatch.unitIds.some((id) =>
        state.roster.find((unit) => unit.id === id)?.subclass.toLowerCase() === "merchant",
      );
      const extraUnitMultiplier = 1 + 0.1 * (dispatch.unitIds.length - 1);
      const merchantMultiplier = merchantOnDispatch ? 1.25 : 1;
      const earnedGold = Math.round(250 * 0.5 * dispatch.duration * extraUnitMultiplier * merchantMultiplier);
      gold += earnedGold;
      dispatchLog.unshift(`${dispatch.name} returned with ${earnedGold} gold.`);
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
      materials = {
        ...materials,
        [gathering.material]: (materials[gathering.material] ?? 0) + amount,
      };
      dispatchLog.unshift(
        `${dispatch.name} ${ambushed ? "was ambushed and returned with" : "returned with"} ${amount} ${gathering.materialName}.`,
      );
    }
  }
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
    ...state,
    gold,
    reputation,
    materials,
    dispatchLog,
    inventory: rewards?.inventory ? { ...rewards.inventory } : state.inventory,
    completedBattles: state.completedBattles + 1,
    appliedBattleIds: [...(state.appliedBattleIds ?? []), battleId],
    dispatches,
    roster: state.roster.map((unit) => {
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
