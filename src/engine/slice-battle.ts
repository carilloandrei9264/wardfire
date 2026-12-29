import sliceData from "../data/slice1.json";
import {
  deriveEnemyCombatStats,
  derivePlayerCombatStats,
  getCombatTerrainBonuses,
  getTerrainAccuracyPenalty,
  getTerrainHealPercent,
  type AttackForecast,
  type EnemyCombatStats,
  type PlayerCombatStats,
} from "./combat";
import { findReachableTiles, type ReachableTile } from "./movement";
import type {
  BattleWeather,
  BattleObjective,
  ChapterMap,
  EnemyUnit,
  EnemyWave,
  GridPosition,
  PlayerUnit,
} from "./map";
import { getRegionWeather, type GuildRegion } from "./regions";

export type Facing = "north" | "east" | "south" | "west";
export type BattlePhase = "player" | "enemy" | "victory" | "defeat";
export type StatusType =
  | "burn"
  | "poison"
  | "bleed"
  | "wet"
  | "stun"
  | "shock"
  | "chill"
  | "fear"
  | "silence"
  | "sleep"
  | "paralysis"
  | "freeze"
  | "regen";
export type SpiritType =
  | "salamander"
  | "undine"
  | "gnome"
  | "sylph"
  | "raiju"
  | "dryad"
  | "rimewolf";

interface NumericRange {
  min: number;
  max: number;
}

export type AttackAngle = "front" | "flank" | "rear";
export type TacticalAttackForecast = AttackForecast & { angle: AttackAngle };

export function getPlayerItemTargets(
  state: SliceBattleState,
  unitId: string,
  itemId: string,
): TargetOption[] {
  const unit = getPlayer(state, unitId);
  const item = data.items[itemId];
  if (!item || (state.inventory[itemId] ?? 0) < 1) {
    return [];
  }
  return state.players
    .filter((target) => {
      const targetable = item.target === "fallen"
        ? isFallen(target)
        : isAlive(target);
      const hasCleansableStatus = !item.cleanseStatuses ||
        item.cleanseStatuses.some((status) =>
          target.statuses.some((activeStatus) => activeStatus.type === status),
        );
      return (
        targetable &&
        hasCleansableStatus &&
        manhattanDistance(unit.position, target.position) >= item.range.min &&
        manhattanDistance(unit.position, target.position) <= item.range.max
      );
    })
    .map((target) => ({
      id: target.id,
      name: target.name,
      fallen: isFallen(target),
    }));
}

export function getPlayerItemCleansableStatuses(
  state: SliceBattleState,
  itemId: string,
  targetId: string,
): StatusType[] {
  const item = data.items[itemId];
  const target = getPlayer(state, targetId);
  return item?.cleanseStatuses?.filter((type): type is StatusType =>
    Object.hasOwn(data.statuses, type) &&
    target.statuses.some((status) => status.type === type),
  ) ?? [];
}

export function getBattleInventory(
  state: SliceBattleState,
): { id: string; name: string; count: number }[] {
  return Object.entries(state.inventory)
    .filter(([, count]) => count > 0)
    .map(([id, count]) => ({
      id,
      name: data.items[id]?.name ?? id,
      count,
    }));
}

export function getBattleItemSummary(itemId: string): string | undefined {
  const item = data.items[itemId];
  if (!item) {
    return undefined;
  }

  let effect: string | undefined;
  if (item.healPercent !== undefined) {
    effect = `Restore ${item.healPercent}% HP`;
  } else if (item.restoreMpPercent !== undefined) {
    effect = `Restore ${item.restoreMpPercent}% MP`;
  } else if (item.revivePercent !== undefined) {
    effect = `Revive with ${item.revivePercent}% HP`;
  } else if (item.cleanseStatuses?.length) {
    effect = item.maxStatusesToCleanse
      ? `Cleanse up to ${item.maxStatusesToCleanse} statuses`
      : `Cleanse ${item.cleanseStatuses.join(", ")}`;
  }
  const target = item.target === "fallen" ? "fallen ally" : item.target;
  const range = item.range.min === item.range.max
    ? `range ${item.range.max}`
    : `range ${item.range.min}-${item.range.max}`;

  return effect ? `${effect} · ${target} · ${range}` : `${target} · ${range}`;
}

export function previewPlayerAttack(
  state: SliceBattleState,
  map: ChapterMap,
  unitId: string,
  targetId: string,
): TacticalAttackForecast {
  const attacker = getPlayer(state, unitId);
  const target = getEnemy(state, targetId);
  if (!attacker.basicAttack || !isAlive(target)) {
    throw new Error("The selected units cannot make this basic attack.");
  }
  const distance = manhattanDistance(attacker.position, target.position);
  if (
    distance < attacker.basicAttack.range.min ||
    distance > attacker.basicAttack.range.max
  ) {
    throw new Error(`${target.name} is outside ${attacker.name}'s attack range.`);
  }
  return calculateForecast(
    attacker,
    state.players,
    target,
    state.enemies,
    map,
    100,
    "attack",
    undefined,
    0,
    0,
    true,
    state.turn,
    state.weather,
  );
}

export function previewEnemyCounter(
  state: SliceBattleState,
  map: ChapterMap,
  enemyId: string,
  playerId: string,
): TacticalAttackForecast | null {
  const attacker = getEnemy(state, enemyId);
  const target = getPlayer(state, playerId);
  const distance = manhattanDistance(attacker.position, target.position);
  if (
    !isAlive(attacker) ||
    !isAlive(target) ||
    distance < attacker.range.min ||
    distance > attacker.range.max
  ) {
    return null;
  }
  return calculateForecast(
    attacker,
    state.enemies,
    target,
    state.players,
    map,
    100,
    "attack",
    undefined,
    0,
    0,
    true,
    state.turn,
    state.weather,
  );
}

export function previewPlayerSkill(
  state: SliceBattleState,
  map: ChapterMap,
  unitId: string,
  skillId: string,
  targetId: string,
): TacticalAttackForecast | undefined {
  const attacker = getPlayer(state, unitId);
  const skill = data.playerSkills[skillId];
  if (!skill || skill.kind !== "damage") {
    return undefined;
  }
  const target = getEnemy(state, targetId);
  const distance = manhattanDistance(attacker.position, target.position);
  if (
    !isAlive(target) ||
    distance < skill.range.min ||
    distance > skill.range.max
  ) {
    throw new Error(`${target.name} is outside ${skill.name}'s range.`);
  }
  return calculateForecast(
    attacker,
    state.players,
    target,
    state.enemies,
    map,
    skill.power ?? 100,
    skill.scaling ?? "attack",
    skill.element,
    skill.accuracyBonus,
    0,
    false,
    state.turn,
    state.weather,
  );
}

interface ResourceCost {
  stm?: number;
  mp?: number;
}

interface StatusDefinition {
  name: string;
  duration: number;
  damagePercent?: number;
  healingPercent?: number;
  maxStacks?: number;
  hardDisable?: boolean;
  interruptsCharge?: boolean;
  actionBlockChance?: number;
  chargeInterruptChance?: number;
}

export interface SkillDefinition {
  name: string;
  classId: string;
  unlockLevel: number;
  kind: string;
  cost: ResourceCost;
  cooldown: number;
  target: string;
  range: NumericRange;
  power?: number;
  scaling?: string;
  element?: string;
  shape?: string;
  radius?: number;
  status?: { type: string; chance: number; duration: number };
  accuracyBonus?: number;
  healPercent?: number;
  duration?: number;
  modifiers?: Record<string, number>;
  debuff?: { stat: string; amount: number; duration: number };
  tauntRadius?: number;
  damagePercent?: number;
  chargeTurns?: number;
  usesPerBattle?: number;
  spirit?: string;
  testOnly?: boolean;
}

export interface EnemyAbilityDefinition {
  name: string;
  power: number;
  range: NumericRange;
  cooldown: number;
  kind?: string;
  scaling?: string;
  status?: { type: string; chance: number; duration: number };
  shape?: string;
  centerOnSelf?: boolean;
  radius?: number;
  healPercent?: number;
  duration?: number;
  modifiers?: Record<string, number>;
  movementPenalty?: number;
  chargeTurns?: number;
  element?: string;
  leapRange?: number;
  bonusPerTile?: number;
  maxBonusTiles?: number;
  unlockAtHpPercent?: number;
}

interface ConsumableDefinition {
  name: string;
  target: string;
  range: NumericRange;
  healPercent?: number;
  restoreMpPercent?: number;
  revivePercent?: number;
  cleanseStatuses?: string[];
  maxStatusesToCleanse?: number;
}

export interface EnemyDropDefinition {
  chance: number;
  materials: string[];
}

interface SliceData {
  resources: Record<
    "physical" | "caster",
    { maxStm: number; maxMp: number; stmRegen: number; mpRegen: number }
  >;
  playerSkills: Record<string, SkillDefinition>;
  enemyAbilities: Record<string, EnemyAbilityDefinition>;
  enemyLoadouts: Record<string, string[]>;
  statuses: Record<StatusType, StatusDefinition>;
  items: Record<string, ConsumableDefinition>;
  startingInventory: Record<string, number>;
  drops: Record<string, EnemyDropDefinition>;
  rewards: { gold: number; xpBase: number; xpPerEnemyLevel: number };
}

const data: SliceData = sliceData;
const HARD_DISABLE_IMMUNITY_TURNS = 2;
const FALL_COUNTDOWN = 4;
const BASIC_ATTACK_STM_COST = 5;

export interface BattleStatus {
  type: StatusType;
  turns: number;
  stacks: number;
  healingPercent?: number;
}

export interface TimedModifier {
  id: string;
  turns: number;
  attackPercent?: number;
  defensePercent?: number;
  magicResPercent?: number;
  accuracyBonus?: number;
  critBonus?: number;
  damagePercent?: number;
  movementBonus?: number;
  evasionBonus?: number;
  regenPercent?: number;
  speedPercent?: number;
}

export interface PendingCharge {
  abilityId: string;
  side: "player" | "enemy";
  center: GridPosition;
  direction: Facing;
  dueTurn: number;
}

export interface ActiveSpiritPact {
  spirit: SpiritType;
  turns: number;
}

interface BattleUnitState {
  hp: number;
  statuses: BattleStatus[];
  statusImmunity: Partial<Record<StatusType, number>>;
  modifiers: TimedModifier[];
  cooldowns: Record<string, number>;
  cooldownUsedThisTurn: string[];
  facing: Facing;
  hasMoved: boolean;
  hasActed: boolean;
  turnEnded: boolean;
  turnStarted: boolean;
  activationCount: number;
  mainActionBlocked: boolean;
  guarded: boolean;
  counterStance: boolean;
  doubleRegenPending: boolean;
  fallCountdown: number | null;
  defeated: boolean;
  wounded: boolean;
  tauntedBy: string | null;
  tauntTurns: number;
  markedTurns: number;
  markedDamagePercent: number;
  bleedTriggeredThisTurn: boolean;
  barrier: number;
  pendingCharge: PendingCharge | null;
  spiritPact: ActiveSpiritPact | null;
  equipmentCritBonusTurn: number | null;
}

export interface SlicePlayer extends PlayerUnit, PlayerCombatStats, BattleUnitState {
  stm: number;
  mp: number;
  experience: number;
  skills: string[];
  skillUses: Record<string, number>;
  movementUndo: { position: GridPosition; facing: Facing } | null;
}

export interface SliceEnemy extends EnemyUnit, EnemyCombatStats, BattleUnitState {
  abilities: string[];
  rank: NonNullable<EnemyUnit["rank"]>;
}

export interface BattleRewards {
  gold: number;
  experiencePerUnit: number;
  drops: string[];
  levelUps: { unitId: string; unitName: string; level: number }[];
}

export interface SliceBattleState {
  schemaVersion: 1;
  battleId: string;
  usesGuildInventory: boolean;
  chapterId: string;
  reconRegion?: GuildRegion;
  turn: number;
  level: number;
  phase: BattlePhase;
  objectiveType: BattleObjective;
  objectivePosition: GridPosition | null;
  objectiveTargetId: string | null;
  surviveTurns: number | null;
  turnLimit: number | null;
  fog: boolean;
  weather: BattleWeather;
  pendingWaves: EnemyWave[];
  ambushFirstPhasePending: boolean;
  players: SlicePlayer[];
  enemies: SliceEnemy[];
  inventory: Record<string, number>;
  materials: string[];
  gold: number;
  log: string[];
  rewards: BattleRewards | null;
}

export interface RandomSource {
  next(): number;
}

export interface ActionReport {
  state: SliceBattleState;
  forecast?: AttackForecast;
  message: string;
  damage?: number;
  hit?: boolean;
  critical?: boolean;
}

export interface EnemyTurnResolution {
  state: SliceBattleState;
  movementState: SliceBattleState;
  movementPath: GridPosition[];
}

const nativeRandom: RandomSource = { next: () => Math.random() };
const SPIRIT_TYPES: ReadonlySet<string> = new Set([
  "salamander",
  "undine",
  "gnome",
  "sylph",
  "raiju",
  "dryad",
  "rimewolf",
]);

function isSpiritType(value: string): value is SpiritType {
  return SPIRIT_TYPES.has(value);
}

function randomValue(random: RandomSource): number {
  const value = random.next();
  if (!Number.isFinite(value) || value < 0 || value >= 1) {
    throw new Error("Random source must return a finite value in the range [0, 1).");
  }
  return value;
}

function initialUnitState(): Pick<
  BattleUnitState,
  | "statuses"
  | "statusImmunity"
  | "modifiers"
  | "cooldowns"
  | "cooldownUsedThisTurn"
  | "hasMoved"
  | "hasActed"
  | "turnEnded"
  | "turnStarted"
  | "activationCount"
  | "mainActionBlocked"
  | "guarded"
  | "counterStance"
  | "doubleRegenPending"
  | "fallCountdown"
  | "defeated"
  | "wounded"
  | "tauntedBy"
  | "tauntTurns"
  | "markedTurns"
  | "markedDamagePercent"
  | "bleedTriggeredThisTurn"
  | "barrier"
  | "pendingCharge"
  | "spiritPact"
  | "equipmentCritBonusTurn"
> {
  return {
    statuses: [],
    statusImmunity: {},
    modifiers: [],
    cooldowns: {},
    cooldownUsedThisTurn: [],
    hasMoved: false,
    hasActed: false,
    turnEnded: false,
    turnStarted: false,
    activationCount: 0,
    mainActionBlocked: false,
    guarded: false,
    counterStance: false,
    doubleRegenPending: false,
    fallCountdown: null,
    defeated: false,
    wounded: false,
    tauntedBy: null,
    tauntTurns: 0,
    markedTurns: 0,
    markedDamagePercent: 0,
    bleedTriggeredThisTurn: false,
    barrier: 0,
    pendingCharge: null,
    spiritPact: null,
    equipmentCritBonusTurn: null,
  };
}

function facingToward(from: GridPosition, to: GridPosition): Facing {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0 ? "east" : "west";
  }
  return dy >= 0 ? "south" : "north";
}

function manhattanDistance(first: GridPosition, second: GridPosition): number {
  return Math.abs(first.x - second.x) + Math.abs(first.y - second.y);
}

function nearestPosition(
  origin: GridPosition,
  units: readonly { position: GridPosition }[],
): GridPosition | undefined {
  return [...units]
    .sort(
      (first, second) =>
        manhattanDistance(origin, first.position) -
        manhattanDistance(origin, second.position),
    )[0]?.position;
}

function loadoutKey(enemy: EnemyUnit): string {
  if (enemy.typeId) {
    return enemy.typeId;
  }
  if (enemy.id.startsWith("wolf-")) {
    return "wolf";
  }
  if (enemy.id.startsWith("boar-")) {
    return "boar";
  }
  if (enemy.id.startsWith("slime-")) {
    return "slime";
  }
  if (enemy.role === "Support") return "bloom_sprite";
  if (enemy.role === "Caster") return "gale_harpy_queen";
  if (enemy.role === "Tank") return "elder_treant";
  return "wolf";
}

export function getPlayerSkillCatalog(): { id: string; skill: SkillDefinition }[] {
  return Object.entries(data.playerSkills)
    .filter(([, skill]) => !skill.testOnly)
    .map(([id, skill]) => ({ id, skill }));
}

export function getEnemyAbilities(
  enemy: EnemyUnit,
): { id: string; ability: EnemyAbilityDefinition }[] {
  const abilityIds = data.enemyLoadouts[loadoutKey(enemy)] ?? [];
  return abilityIds.map((id) => {
    const ability = data.enemyAbilities[id];
    if (!ability) {
      throw new Error(`Enemy loadout "${loadoutKey(enemy)}" references missing ability "${id}".`);
    }
    return { id, ability };
  });
}

export function getEnemyDrops(name: string): EnemyDropDefinition | undefined {
  return data.drops[name];
}

function getUnlockedSkills(unit: PlayerUnit): string[] {
  return Object.entries(data.playerSkills)
    .filter(
      ([, skill]) =>
        !skill.testOnly &&
        (
          skill.classId === unit.classId ||
          skill.classId === unit.promotion?.promotedClassName ||
          (skill.classId === "promotion-specialist" && unit.promotion?.path === "specialist") ||
          (skill.classId === "promotion-elemental" && unit.promotion?.path === "elemental") ||
          (skill.classId === "promotion-light" && unit.promotion?.path === "light") ||
          (skill.classId === "promotion-dark" && unit.promotion?.path === "dark") ||
          (skill.classId === "promotion-dual" && unit.promotion?.path === "dual")
        ) &&
        skill.unlockLevel <= unit.level,
    )
    .map(([id]) => id);
}

function initialFacing(
  unit: GridPosition,
  opponents: readonly { position: GridPosition }[],
): Facing {
  const nearest = nearestPosition(unit, opponents);
  return nearest ? facingToward(unit, nearest) : "south";
}

function createSliceEnemy(
  enemy: EnemyUnit,
  level: number,
  playerUnits: readonly PlayerUnit[],
): SliceEnemy {
  const rank = enemy.rank ?? "normal";
  const enemyLevel =
    level + (rank === "elite" ? 1 : rank === "mini-boss" ? 2 : 0);
  const stats = deriveEnemyCombatStats(enemy, enemyLevel);
  return {
    ...enemy,
    ...stats,
    ...initialUnitState(),
    hp: stats.maxHp,
    abilities: data.enemyLoadouts[loadoutKey(enemy)] ?? [],
    rank,
    facing: initialFacing(enemy.position, playerUnits),
  };
}

export function createSliceBattleState(
  map: ChapterMap,
  options: {
    inventory?: Record<string, number>;
    gold?: number;
    experienceByUnit?: Record<string, number>;
    morale?: number;
    reconRegion?: GuildRegion;
    weather?: BattleWeather;
  } = {},
): SliceBattleState {
  const weather = options.weather ?? map.weather ?? getRegionWeather(map.region ?? "whispering-forest");
  const moraleBonus = (options.morale ?? 50) >= 75
    ? 5
    : (options.morale ?? 50) <= 24
      ? -5
      : 0;
  const players: SlicePlayer[] = map.playerUnits.map((unit) => {
    const stats = derivePlayerCombatStats(unit);
    const skills = getUnlockedSkills(unit);
    return {
      ...unit,
      ...stats,
      moraleDamageBonus: moraleBonus,
      moraleDefenseBonus: moraleBonus,
      ...initialUnitState(),
      hp: stats.maxHp,
      stm: stats.maxStm,
      mp: stats.maxMp,
      statuses: weather === "rain"
        ? [{ type: "wet" as const, turns: 3, stacks: 1 }]
        : [],
      experience: options.experienceByUnit?.[unit.id] ?? 0,
      skills: [...new Set([...skills, ...(map.testLoadout?.[unit.id] ?? [])])],
      skillUses: {},
      facing: initialFacing(unit.position, map.enemies),
      movementUndo: null,
    };
  });
  const enemies = map.enemies.map((enemy) => {
    const created = createSliceEnemy(enemy, map.level, map.playerUnits);
    return weather === "rain"
      ? { ...created, statuses: [{ type: "wet" as const, turns: 3, stacks: 1 }] }
      : created;
  });

  return {
    schemaVersion: 1,
    battleId: globalThis.crypto?.randomUUID?.() ?? `battle-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    usesGuildInventory: options.inventory !== undefined,
    chapterId: map.id,
    ...(options.reconRegion ? { reconRegion: options.reconRegion } : {}),
    turn: 1,
    level: map.level,
    phase: map.ambushStart ? "enemy" : "player",
    objectiveType: map.objectiveType ?? "rout",
    objectivePosition: map.objectivePosition ?? null,
    objectiveTargetId: map.objectiveTargetId ?? null,
    surviveTurns: map.surviveTurns ?? null,
    turnLimit: map.turnLimit ?? null,
    fog: map.fog ?? weather === "night",
    weather,
    pendingWaves: [...(map.waves ?? [])].sort((a, b) => a.turn - b.turn),
    ambushFirstPhasePending: map.ambushStart ?? false,
    players,
    enemies,
    inventory: { ...(options.inventory ?? data.startingInventory) },
    materials: [],
    gold: options.gold ?? 0,
    log: [
      map.ambushStart
        ? `Ambush! Enemy Phase begins in ${map.title}.`
        : `${map.title} battle started. Select a unit to begin.`,
    ],
    rewards: null,
  };
}

function addLog(state: SliceBattleState, message: string): SliceBattleState {
  return { ...state, log: [message, ...state.log].slice(0, 30) };
}

function getPlayer(state: SliceBattleState, unitId: string): SlicePlayer {
  const unit = state.players.find((candidate) => candidate.id === unitId);
  if (!unit) {
    throw new Error(`Player unit "${unitId}" does not exist.`);
  }
  return unit;
}

function getEnemy(state: SliceBattleState, unitId: string): SliceEnemy {
  const unit = state.enemies.find((candidate) => candidate.id === unitId);
  if (!unit) {
    throw new Error(`Enemy "${unitId}" does not exist.`);
  }
  return unit;
}

function isFallen(unit: BattleUnitState): boolean {
  return unit.fallCountdown !== null && !unit.defeated;
}

function isAlive(unit: BattleUnitState): boolean {
  return unit.hp > 0 && !unit.defeated;
}

function isHardDisabled(unit: BattleUnitState): boolean {
  return unit.statuses.some((status) => data.statuses[status.type].hardDisable);
}

function getHardDisableStatus(
  unit: BattleUnitState,
): BattleStatus | undefined {
  return unit.statuses.find((status) => data.statuses[status.type].hardDisable);
}

function statusCancelsCharge(
  target: BattleCombatant,
  type: StatusType,
): boolean {
  const definition = data.statuses[type];
  if (!target.pendingCharge) {
    return false;
  }
  if (definition.hardDisable) {
    return true;
  }
  if (type === "silence") {
    const skill = data.playerSkills[target.pendingCharge.abilityId];
    return (skill?.cost.mp ?? 0) > 0;
  }
  return definition.interruptsCharge ?? false;
}

function statusOf(unit: BattleUnitState, type: StatusType): BattleStatus | undefined {
  return unit.statuses.find((status) => status.type === type);
}

function statusBlocksMainAction(
  unit: BattleUnitState,
  type: StatusType,
  random: RandomSource,
): boolean {
  const chance = statusOf(unit, type) ? data.statuses[type].actionBlockChance ?? 0 : 0;
  return chance > 0 && randomValue(random) * 100 < chance;
}

function modifierTotal(
  unit: BattleUnitState,
  key: keyof Omit<TimedModifier, "id" | "turns">,
): number {
  return unit.modifiers.reduce((sum, modifier) => sum + (modifier[key] ?? 0), 0);
}

function replaceModifier<T extends BattleUnitState>(
  unit: T,
  modifier: TimedModifier,
): T {
  return {
    ...unit,
    modifiers: [
      ...unit.modifiers.filter((current) => current.id !== modifier.id),
      modifier,
    ],
  };
}

export function getPlayerSkills(
  state: SliceBattleState,
  unitId: string,
): { id: string; skill: SkillDefinition; available: boolean; reason?: string }[] {
  const unit = getPlayer(state, unitId);
  return unit.skills.map((id) => {
    const skill = data.playerSkills[id];
    if (!skill) {
      throw new Error(`Player skill "${id}" has no runtime definition.`);
    }
    const cooldown = unit.cooldowns[id] ?? 0;
    const enoughStm = unit.stm >= (skill.cost.stm ?? 0);
    const enoughMp = unit.mp >= (skill.cost.mp ?? 0);
    const usesRemaining = skill.usesPerBattle === undefined
      ? Infinity
      : skill.usesPerBattle - (unit.skillUses[id] ?? 0);
    let reason: string | undefined;
    if (unit.turnEnded || unit.mainActionBlocked || state.phase !== "player") {
      reason = "The unit cannot act right now.";
    } else if (
      unit.statuses.some((status) => status.type === "silence") &&
      (skill.cost.mp ?? 0) > 0
    ) {
      reason = "Silence prevents Mana skills.";
    } else if (cooldown > 0) {
      reason = `Cooldown: ${cooldown} owner turn${cooldown === 1 ? "" : "s"}.`;
    } else if (usesRemaining <= 0) {
      reason = "No uses remain this battle.";
    } else if (!enoughStm || !enoughMp) {
      reason = "Not enough resources.";
    }
    return { id, skill, available: !reason, reason };
  });
}

export function getReachablePlayerTiles(
  state: SliceBattleState,
  map: ChapterMap,
  unitId: string,
): ReachableTile[] {
  const unit = getPlayer(state, unitId);
  if (
    state.phase !== "player" ||
    !isAlive(unit) ||
    unit.hasMoved ||
    unit.hasActed ||
    unit.turnEnded
  ) {
    return [];
  }
  const movement = Math.max(0, unit.movement + modifierTotal(unit, "movementBonus"));
  return findReachableTiles(
    map,
    { ...unit, movement },
    state.players.filter((player) => player.hp > 0 || isFallen(player)),
    state.enemies.filter((enemy) => isAlive(enemy)),
  );
}

export function activatePlayerUnit(
  state: SliceBattleState,
  map: ChapterMap,
  unitId: string,
  random: RandomSource = nativeRandom,
): ActionReport {
  if (state.phase !== "player") {
    throw new Error("Player units cannot activate during the Enemy Phase.");
  }
  const unit = getPlayer(state, unitId);
  if (unit.turnEnded || unit.defeated || isFallen(unit)) {
    return { state, message: `${unit.name} cannot act this turn.` };
  }
  if (unit.turnStarted) {
    return { state, message: `${unit.name} is ready.` };
  }
  let updated = unit;
  if (unit.activationCount > 0) {
    const multiplier = unit.doubleRegenPending ? 2 : 1;
    updated = {
      ...updated,
      stm: Math.min(updated.maxStm, updated.stm + updated.stmRegen * multiplier),
      mp: Math.min(updated.maxMp, updated.mp + updated.mpRegen * multiplier),
    };
  }
  const fortHealPercent = getTerrainHealPercent(mapTerrainAt(map, unit.position));
  if (fortHealPercent > 0) {
    updated = {
      ...updated,
      hp: Math.min(updated.maxHp, updated.hp + Math.ceil(updated.maxHp * fortHealPercent / 100)),
    };
  }
  updated = {
    ...updated,
    turnStarted: true,
    activationCount: updated.activationCount + 1,
    guarded: false,
    doubleRegenPending: false,
    mainActionBlocked: false,
    bleedTriggeredThisTurn: false,
  };
  const messages: string[] = [];
  const resonanceSources = state.players.filter((ally) =>
    ally.id !== unit.id &&
    isAlive(ally) &&
    hasEquipmentPassive(ally, "resonant-pulse") &&
    manhattanDistance(ally.position, unit.position) <= 1,
  );
  const resonanceRestored = resonanceSources.length * 3;
  if (resonanceRestored > 0) {
    updated = {
      ...updated,
      stm: Math.min(updated.maxStm, updated.stm + resonanceRestored),
    };
    messages.push(`${updated.name} recovers ${resonanceRestored} STM from Resonant Pulse.`);
  }
  const hardDisable = getHardDisableStatus(updated);
  if (hardDisable) {
    updated = { ...updated, mainActionBlocked: true, turnEnded: true };
    messages.push(
      `${updated.name} is affected by ${data.statuses[hardDisable.type].name} and loses this turn.`,
    );
  } else {
    const shocked = statusBlocksMainAction(updated, "shock", random);
    const feared = statusBlocksMainAction(updated, "fear", random);
    if (shocked || feared) {
      updated = { ...updated, mainActionBlocked: true };
      if (shocked) messages.push(`${updated.name} is Shocked and loses their main action, but can still move.`);
      if (feared) messages.push(`${updated.name} is Feared and loses their main action, but can still move.`);
    }
  }
  let next = {
    ...state,
    players: state.players.map((player) =>
      player.id === unitId ? updated : player,
    ),
  };
  if (updated.turnEnded) {
    next = tickUnitEnd(next, "player", unitId);
  }
  return {
    state: messages.length ? addLog(next, messages.join(" ")) : next,
    message: messages.join(" ") || `${updated.name} is ready.`,
  };
}

function mapTerrainAt(map: ChapterMap, position: GridPosition): string {
  const mapRow = map.grid[position.y];
  const code = mapRow?.[position.x];
  if (!code) {
    throw new Error(`No terrain exists at ${position.x},${position.y}.`);
  }
  return code;
}

type BattleCombatant = SlicePlayer | SliceEnemy;
function isPlayerUnit(unit: BattleCombatant): unit is SlicePlayer {
  return "stm" in unit;
}

function hasEquipmentPassive(unit: BattleCombatant, passiveId: string): boolean {
  return isPlayerUnit(unit) && unit.equipmentPassiveIds?.includes(passiveId) === true;
}

function equipmentStatusResistance(unit: BattleCombatant): number {
  return Number(hasEquipmentPassive(unit, "terra-firmness")) * 20 +
    Number(hasEquipmentPassive(unit, "warding-light")) * 20;
}

function attackAngle(attacker: GridPosition, target: BattleCombatant): AttackAngle {
  const dx = attacker.x - target.position.x;
  const dy = attacker.y - target.position.y;
  if (Math.abs(dx) === Math.abs(dy)) {
    return "front";
  }
  if (Math.abs(dx) > Math.abs(dy)) {
    if (target.facing === "east") {
      return dx > 0 ? "front" : "rear";
    }
    if (target.facing === "west") {
      return dx < 0 ? "front" : "rear";
    }
    return "flank";
  }
  if (target.facing === "south") {
    return dy > 0 ? "front" : "rear";
  }
  if (target.facing === "north") {
    return dy < 0 ? "front" : "rear";
  }
  return "flank";
}

function adjacentUnits(
  unit: BattleCombatant,
  friends: readonly BattleCombatant[],
): number {
  return friends.filter(
    (friend) =>
      friend.id !== unit.id &&
      isAlive(friend) &&
      manhattanDistance(unit.position, friend.position) === 1,
  ).length;
}

function terrainBonuses(map: ChapterMap, position: GridPosition) {
  return getCombatTerrainBonuses(mapTerrainAt(map, position));
}

function effectiveEvasion(
  unit: BattleCombatant,
  map: ChapterMap,
  friends: readonly BattleCombatant[],
  attacker?: BattleCombatant,
): number {
  const allies = adjacentUnits(unit, friends);
  const supportBonus = allies >= 2 ? 5 : allies === 1 ? 3 : 0;
  const distance = attacker ? manhattanDistance(unit.position, attacker.position) : 0;
  const gearBonus = distance > 1 && hasEquipmentPassive(unit, "zephyr")
    ? 8
    : distance === 1 && hasEquipmentPassive(unit, "parry")
      ? 8
      : 0;
  const terrain = terrainBonuses(map, unit.position);
  return Math.max(
    0,
    unit.evasion +
      terrain.evasionBonus +
      supportBonus +
      gearBonus +
    modifierTotal(unit, "evasionBonus"),
  );
}

function effectiveOffense(
  attacker: BattleCombatant,
  scaling: string,
): number {
  if (scaling === "magic") {
    return isPlayerUnit(attacker) ? attacker.magic : attacker.offense;
  }
  if (scaling === "faith") {
    return isPlayerUnit(attacker) ? attacker.faithPower : attacker.offense;
  }
  if (scaling === "attack") {
    return isPlayerUnit(attacker)
      ? attacker.basicAttack?.offense ?? attacker.attack
      : attacker.offense;
  }
  throw new Error(`Unknown damage scaling "${scaling}".`);
}

export function getEffectiveSpeed(unit: SlicePlayer | SliceEnemy): number {
  return unit.speed * (1 + modifierTotal(unit, "speedPercent") / 100);
}

export function getWaitCounterChance(player: SlicePlayer, enemy: SliceEnemy): number {
  const speedDifference = getEffectiveSpeed(player) - getEffectiveSpeed(enemy);
  return Math.max(10, Math.min(75, Math.round(35 + speedDifference * 2)));
}

function getDamageAffinity(
  tag: string,
  element: string | undefined,
  weaknesses: readonly string[] = [],
): number {
  if (element && weaknesses.includes(element)) {
    return 1.5;
  }
  if (element === "fire" && tag === "SLIME") {
    return 1.25;
  }
  if (element === "holy" && tag === "UNDEAD") {
    return 1.5;
  }
  return 1;
}

function effectiveAttackPercent(
  attacker: BattleCombatant,
  friends: readonly BattleCombatant[],
  target: BattleCombatant,
  targetFriends: readonly BattleCombatant[],
  scaling: string,
  element: string | undefined,
  basicAttack: boolean,
): number {
  const adjacent = adjacentUnits(attacker, friends);
  const formation = adjacent >= 2 ? 3 : 0;
  const distance = manhattanDistance(attacker.position, target.position);
  const angle = attackAngle(attacker.position, target);
  const ironcladBonus =
    basicAttack &&
    hasEquipmentPassive(attacker, "ironclad-edge") &&
    adjacentUnits(attacker, targetFriends) >= 2
      ? 10
      : 0;
  const reachBonus =
    hasEquipmentPassive(attacker, "reach-advantage") && distance >= 2 ? 10 : 0;
  const flankBonus =
    hasEquipmentPassive(attacker, "flank-bonus") &&
    (angle === "flank" || angle === "rear")
      ? 10
      : 0;
  const conductiveBonus =
    scaling === "magic" &&
    element === "lightning" &&
    hasEquipmentPassive(attacker, "conductive") &&
    statusOf(target, "wet")
      ? 10
      : 0;
  const mark =
    isPlayerUnit(attacker) && target.markedTurns > 0
      ? target.markedDamagePercent
      : 0;
  return (
    (scaling === "attack" ? modifierTotal(attacker, "attackPercent") : 0) +
    modifierTotal(attacker, "damagePercent") +
    (isPlayerUnit(attacker) ? attacker.moraleDamageBonus ?? 0 : 0) +
    formation +
    ironcladBonus +
    reachBonus +
    flankBonus +
    conductiveBonus +
    mark
  );
}

function calculateForecast(
  attacker: BattleCombatant,
  attackerFriends: readonly BattleCombatant[],
  target: BattleCombatant,
  targetFriends: readonly BattleCombatant[],
  map: ChapterMap,
  power: number,
  scaling: string,
  element?: string,
  accuracyBonus = 0,
  critBonus = 0,
  basicAttack = false,
  battleTurn = 1,
  weather: BattleWeather = "clear",
): TacticalAttackForecast {
  const angle = attackAngle(attacker.position, target);
  const distance = manhattanDistance(attacker.position, target.position);
  const angleAccuracy = angle === "flank" ? 5 : 0;
  const angleCrit = angle === "rear" ? 10 : 0;
  const angleDamagePercent =
    angle === "rear" ? 25 : angle === "flank" ? 10 : 0;
  const bossTarget = !isPlayerUnit(target) &&
    (target.rank === "mini-boss" || target.rank === "boss");
  const angleDamageFactor = (target.guarded ? 0.5 : 1) * (bossTarget ? 0.5 : 1);
  const angleAccuracyFactor = bossTarget ? 0 : target.guarded ? 0.5 : 1;
  const terrain = terrainBonuses(map, target.position);
  const forestAccuracyPenalty =
    mapTerrainAt(map, target.position) === "F" && distance >= 2
      ? getTerrainAccuracyPenalty("F")
      : 0;
  const weatherAccuracyPenalty =
    weather === "sandstorm"
      ? 10
      : weather === "night" && distance >= 2
        ? 10
        : 0;
  const defendPercent =
    terrain.defenseBonus +
    (target.guarded ? 30 : 0) +
    (target.guarded && hasEquipmentPassive(target, "brace") ? 15 : 0) +
    (isPlayerUnit(target) ? target.moraleDefenseBonus ?? 0 : 0) +
    modifierTotal(target, "defensePercent");
  const magicPercent =
    (target.guarded ? 15 : 0) +
    modifierTotal(target, "magicResPercent");
  const useMagicDefense = scaling === "magic" || scaling === "faith";
  const baseDefense = useMagicDefense ? target.magicRes : target.defense;
  const targetDefense =
    baseDefense * (1 + (useMagicDefense ? magicPercent : defendPercent) / 100);
  const targetEvasion = effectiveEvasion(
    target,
    map,
    targetFriends,
    attacker,
  );
  const cursedAuraPenalty = targetFriends.some((unit) =>
    hasEquipmentPassive(unit, "dread-aura") &&
    manhattanDistance(unit.position, attacker.position) <= 1,
  ) ? 5 : 0;
  const hawkeyeBonus =
    distance >= 2 && hasEquipmentPassive(attacker, "hawkeye") ? 8 : 0;
  const tempoBonus =
    hasEquipmentPassive(attacker, "blade-tempo") &&
    isPlayerUnit(attacker) &&
    attacker.equipmentCritBonusTurn === battleTurn
      ? 5
      : 0;
  const accuracy =
    attacker.accuracy +
    accuracyBonus +
    hawkeyeBonus -
    cursedAuraPenalty +
    angleAccuracy * angleAccuracyFactor +
    modifierTotal(attacker, "accuracyBonus");
  const hitChance = Math.max(
    20,
    Math.min(
      100,
      accuracy - targetEvasion - forestAccuracyPenalty - weatherAccuracyPenalty,
    ),
  );
  const critChance = Math.max(
    0,
    Math.min(
      75,
      attacker.critRate +
        critBonus +
        tempoBonus +
        angleCrit * angleAccuracyFactor +
        modifierTotal(attacker, "critBonus"),
    ),
  );
  const offense = effectiveOffense(attacker, scaling);
  const angleDamage = 1 + (angleDamagePercent * angleDamageFactor) / 100;
  const affinity = getDamageAffinity(
    "tag" in target ? target.tag : "",
    element,
    "weaknesses" in target ? target.weaknesses : undefined,
  );
  const damageBonus = effectiveAttackPercent(
    attacker,
    attackerFriends,
    target,
    targetFriends,
    scaling,
    element,
    basicAttack,
  );
  const bulwarkMitigation =
    scaling === "attack" &&
    hasEquipmentPassive(target, "bulwark-armor") &&
    adjacentUnits(target, attackerFriends) >= 2
      ? 0.95
      : 1;
  const rawDamage =
    ((power / 100) *
      offense *
      (1 + damageBonus / 100) *
      angleDamage *
      affinity *
      100 *
      bulwarkMitigation) /
    (100 + targetDefense);
  return {
    distance,
    hitChance,
    critChance,
    damage: Math.max(1, Math.floor(rawDamage)),
    criticalDamage: Math.max(1, Math.floor(rawDamage * 1.5)),
    targetDefense,
    targetEvasion,
    targetTerrain: mapTerrainAt(map, target.position) as AttackForecast["targetTerrain"],
    angle,
  };
}

function statusIsImmune(target: BattleCombatant, type: StatusType): boolean {
  if (target.statusImmunity[type] && target.statusImmunity[type]! > 0) {
    return true;
  }
  return !isPlayerUnit(target) && target.tag === "SLIME" && type === "bleed";
}

function applyStatus<T extends BattleCombatant>(
  target: T,
  typeName: string,
  chance: number,
  duration: number,
  random: RandomSource,
): { target: T; applied: boolean } {
  if (!Object.hasOwn(data.statuses, typeName)) {
    throw new Error(`Unknown battle status "${typeName}".`);
  }
  const type = typeName as StatusType;
  if (statusIsImmune(target, type)) {
    return { target, applied: false };
  }
  const statusDefinition = data.statuses[type];
  const effectiveChance = Math.max(
    5,
    Math.min(95, chance - target.statusResistance - equipmentStatusResistance(target)),
  );
  if (randomValue(random) * 100 >= effectiveChance) {
    return { target, applied: false };
  }
  const current = statusOf(target, type);
  const nextStatus: BattleStatus = {
    type,
    turns: duration,
    stacks:
      type === "bleed"
        ? Math.min(
            statusDefinition.maxStacks ?? 6,
            (current?.stacks ?? 0) + 1,
          )
        : 1,
  };
  const updated: T = {
    ...target,
    statuses: [
      ...target.statuses.filter((status) => status.type !== type),
      nextStatus,
    ],
    pendingCharge: statusCancelsCharge(target, type)
      ? null
      : target.pendingCharge,
  };
  return { target: updated, applied: true };
}

function applyUnitDamage(
  state: SliceBattleState,
  unitId: string,
  side: "player" | "enemy",
  damage: number,
  messageSource: string,
): { state: SliceBattleState; fell: boolean; defeated: boolean } {
  let fell = false;
  let defeated = false;
  if (side === "player") {
    const target = getPlayer(state, unitId);
    if (!isAlive(target)) {
      return { state, fell: false, defeated: target.defeated };
    }
    const absorbed = Math.min(target.barrier, damage);
    const hp = Math.max(0, target.hp - (damage - absorbed));
    fell = hp === 0;
    const updated: SlicePlayer = fell
      ? {
          ...target,
          hp,
          barrier: target.barrier - absorbed,
          statuses: [],
          modifiers: [],
          fallCountdown: FALL_COUNTDOWN,
          guarded: false,
          turnEnded: true,
          pendingCharge: null,
        }
      : { ...target, hp, barrier: target.barrier - absorbed };
    let next = {
      ...state,
      players: state.players.map((player) =>
        player.id === unitId ? updated : player,
      ),
    };
    if (fell) {
      next = addLog(next, `${target.name} fell and has ${FALL_COUNTDOWN} Enemy Phases to be revived.`);
    }
    return { state: next, fell, defeated: false };
  }

  const target = getEnemy(state, unitId);
  if (!isAlive(target)) {
    return { state, fell: false, defeated: true };
  }
  const absorbed = Math.min(target.barrier, damage);
  const hp = Math.max(0, target.hp - (damage - absorbed));
  defeated = hp === 0;
  const updated: SliceEnemy = defeated
    ? {
        ...target,
        hp,
        barrier: target.barrier - absorbed,
        defeated: true,
        statuses: [],
        modifiers: [],
        turnEnded: true,
        pendingCharge: null,
      }
    : { ...target, hp, barrier: target.barrier - absorbed };
  let next = {
    ...state,
    enemies: state.enemies.map((enemy) =>
      enemy.id === unitId ? updated : enemy,
    ),
  };
  if (defeated) {
    next = addLog(next, `${target.name} was defeated by ${messageSource}.`);
  }
  return { state: next, fell: false, defeated };
}

function storeCombatant(
  state: SliceBattleState,
  unit: BattleCombatant,
): SliceBattleState {
  return isPlayerUnit(unit)
    ? {
        ...state,
        players: state.players.map((candidate) =>
          candidate.id === unit.id ? unit : candidate,
        ),
      }
    : {
        ...state,
        enemies: state.enemies.map((candidate) =>
          candidate.id === unit.id ? unit : candidate,
        ),
      };
}

function applyHitToTarget(
  state: SliceBattleState,
  attacker: BattleCombatant,
  target: BattleCombatant,
  map: ChapterMap,
  random: RandomSource,
  options: {
    power: number;
    scaling: string;
    element?: string;
    accuracyBonus?: number;
    critBonus?: number;
    basicAttack?: boolean;
    status?: { type: string; chance: number; duration: number };
    debuff?: { stat: string; amount: number; duration: number };
  },
): { state: SliceBattleState; forecast: AttackForecast; hit: boolean; critical: boolean; damage: number } {
  const attackerFriends = isPlayerUnit(attacker)
    ? state.players
    : state.enemies;
  const targetFriends = isPlayerUnit(target)
    ? state.players
    : state.enemies;
  const forecast = calculateForecast(
    attacker,
    attackerFriends,
    target,
    targetFriends,
    map,
    options.power,
    options.scaling,
    options.element,
    options.accuracyBonus,
    options.critBonus,
    options.basicAttack,
    state.turn,
    state.weather,
  );
  const hit = randomValue(random) * 100 < forecast.hitChance;
  const critical = hit && randomValue(random) * 100 < forecast.critChance;
  const damage = hit
    ? critical
      ? forecast.criticalDamage
      : forecast.damage
    : 0;
  if (!hit) {
    return { state, forecast, hit, critical, damage };
  }
  const side = isPlayerUnit(target) ? "player" : "enemy";
  let next = applyUnitDamage(
    state,
    target.id,
    side,
    damage,
    attacker.name,
  ).state;
  let damagedTarget: BattleCombatant = isPlayerUnit(target)
    ? getPlayer(next, target.id)
    : getEnemy(next, target.id);
  if (options.debuff && isAlive(damagedTarget)) {
    const modifier: TimedModifier = {
      id: `${attacker.id}:${options.debuff.stat}`,
      turns: options.debuff.duration,
    };
    if (options.debuff.stat === "defensePercent") {
      modifier.defensePercent = options.debuff.amount;
    } else {
      throw new Error(`Unknown debuff stat "${options.debuff.stat}".`);
    }
    damagedTarget = replaceModifier(damagedTarget, modifier);
    next = storeCombatant(next, damagedTarget);
  }
  if (options.status && isAlive(damagedTarget)) {
    const gearStatusBonus =
      (options.element === "fire" &&
        options.status.type === "burn" &&
        hasEquipmentPassive(attacker, "kindling")
        ? 10
        : 0) +
      (options.element === "water" &&
        options.status.type === "wet" &&
        hasEquipmentPassive(attacker, "tidal-flow")
        ? 10
        : 0) +
      (options.element === "ice" &&
        options.status.type === "chill" &&
        hasEquipmentPassive(attacker, "frostbite")
        ? 10
        : 0);
    const gearStatusDuration =
      options.element === "verdant" &&
      options.status.type === "regen" &&
      hasEquipmentPassive(attacker, "overgrowth")
        ? 1
        : 0;
    const applied = applyStatus(
      damagedTarget,
      options.status.type,
      options.status.chance + gearStatusBonus,
      options.status.duration + gearStatusDuration,
      random,
    );
    if (applied.applied) {
      damagedTarget = applied.target;
      next = storeCombatant(next, damagedTarget);
      const status = data.statuses[options.status.type as StatusType];
      next = addLog(next, `${target.name} is afflicted with ${status.name}.`);
      if (target.pendingCharge && !damagedTarget.pendingCharge) {
        next = addLog(next, `${target.name}'s charge is interrupted.`);
      }
    }
  }
  if (
    isPlayerUnit(target) &&
    target.counterStance &&
    next.phase === "enemy"
  ) {
    next = resolveWaitCounter(next, target.id, attacker.id, map, random);
  }
  return { state: next, forecast, hit, critical, damage };
}

function applyEquipmentHitEffects(
  state: SliceBattleState,
  attackerId: string,
  targetId: string,
  hit: boolean,
  targetWasAlive: boolean,
  basicAttack: boolean,
): SliceBattleState {
  if (!hit) return state;
  const attacker = getPlayer(state, attackerId);
  const target = getEnemy(state, targetId);
  const staminaRestored =
    (basicAttack && hasEquipmentPassive(attacker, "flowing-ki") ? 4 : 0) +
    (targetWasAlive && !isAlive(target) && hasEquipmentPassive(attacker, "momentum-edge")
      ? 8
      : 0);
  const nextAttacker = {
    ...attacker,
    stm: Math.min(attacker.maxStm, attacker.stm + staminaRestored),
    equipmentCritBonusTurn: hasEquipmentPassive(attacker, "blade-tempo")
      ? state.turn + 1
      : attacker.equipmentCritBonusTurn,
  };
  let next = storeCombatant(state, nextAttacker);
  if (staminaRestored > 0) {
    next = addLog(next, `${attacker.name} restores ${staminaRestored} STM from equipment.`);
  }
  return next;
}

function resolveWaitCounter(
  state: SliceBattleState,
  playerId: string,
  enemyId: string,
  map: ChapterMap,
  random: RandomSource,
): SliceBattleState {
  const player = getPlayer(state, playerId);
  const enemy = getEnemy(state, enemyId);
  if (
    !isAlive(player) ||
    !isAlive(enemy) ||
    !player.basicAttack ||
    player.stm < BASIC_ATTACK_STM_COST
  ) {
    return state;
  }
  const distance = manhattanDistance(player.position, enemy.position);
  if (
    distance < player.basicAttack.range.min ||
    distance > player.basicAttack.range.max ||
    randomValue(random) * 100 >= getWaitCounterChance(player, enemy)
  ) {
    return state;
  }

  const counteringPlayer = {
    ...player,
    stm: player.stm - BASIC_ATTACK_STM_COST,
    facing: facingToward(player.position, enemy.position),
  };
  let next = storeCombatant(state, counteringPlayer);
  const counter = applyHitToTarget(
    next,
    counteringPlayer,
    enemy,
    map,
    random,
    { power: 100, scaling: "attack", basicAttack: true },
  );
  next = applyEquipmentHitEffects(
    counter.state,
    playerId,
    enemyId,
    counter.hit,
    true,
    true,
  );
  return addLog(
    next,
    counter.hit
      ? `${player.name} counters ${enemy.name} for ${counter.damage} damage.`
      : `${player.name} counters ${enemy.name}, but misses.`,
  );
}

function addStatusDirect<T extends BattleCombatant>(
  target: T,
  type: StatusType,
  turns: number,
): T {
  return {
    ...target,
    statuses: [
      ...target.statuses.filter((status) => status.type !== type),
      { type, turns, stacks: 1 },
    ],
  };
}

function addRegenerationDirect<T extends BattleCombatant>(
  target: T,
  turns: number,
  healingPercent: number,
): T {
  return {
    ...target,
    statuses: [
      ...target.statuses.filter((status) => status.type !== "regen"),
      { type: "regen", turns, stacks: 1, healingPercent },
    ],
  };
}

function nearestLivingAlly(
  state: SliceBattleState,
  unit: SlicePlayer,
): SlicePlayer | undefined {
  return [...state.players]
    .filter((ally) => isAlive(ally))
    .sort(
      (first, second) =>
        manhattanDistance(unit.position, first.position) -
          manhattanDistance(unit.position, second.position) ||
        first.position.y - second.position.y ||
        first.position.x - second.position.x,
    )[0];
}

function lowestHpAlly(
  state: SliceBattleState,
  unit: SlicePlayer,
): SlicePlayer | undefined {
  return [...state.players]
    .filter(
      (ally) =>
        isAlive(ally) &&
        ally.hp < ally.maxHp &&
        manhattanDistance(unit.position, ally.position) <= 4,
    )
    .sort(
      (first, second) =>
        first.hp / first.maxHp - second.hp / second.maxHp ||
        first.position.y - second.position.y ||
        first.position.x - second.position.x,
    )[0];
}

function applyEchoDamage(
  state: SliceBattleState,
  attacker: SlicePlayer,
  target: SliceEnemy,
  map: ChapterMap,
  power: number,
  element: string,
  random: RandomSource,
): SliceBattleState {
  const forecast = calculateForecast(
    attacker,
    state.players,
    target,
    state.enemies,
    map,
    power,
    "magic",
    element,
    0,
    0,
    false,
    state.turn,
    state.weather,
  );
  if (randomValue(random) * 100 >= forecast.hitChance) {
    return addLog(state, `${attacker.spiritPact?.spirit ?? "Spirit"}'s echo misses ${target.name}.`);
  }
  const result = applyUnitDamage(
    state,
    target.id,
    "enemy",
    forecast.damage,
    `${attacker.spiritPact?.spirit ?? "Spirit"}'s echo`,
  );
  return addLog(
    result.state,
    `${attacker.spiritPact?.spirit ?? "Spirit"} echoes against ${target.name} for ${forecast.damage} damage.`,
  );
}

function triggerSpiritEcho(
  initialState: SliceBattleState,
  unitId: string,
  skill: SkillDefinition,
  targetId: string | undefined,
  map: ChapterMap,
  random: RandomSource,
): SliceBattleState {
  const caster = getPlayer(initialState, unitId);
  const pact = caster.spiritPact;
  if (!pact) {
    return initialState;
  }
  const target = targetId
    ? initialState.enemies.find((enemy) => enemy.id === targetId) ??
      initialState.players.find((player) => player.id === targetId)
    : undefined;
  const element: Record<SpiritType, string> = {
    salamander: "fire",
    undine: "water",
    gnome: "earth",
    sylph: "wind",
    raiju: "lightning",
    dryad: "verdant",
    rimewolf: "ice",
  };
  const echoPower = (skill.power ?? 100) / 2;
  let state = initialState;
  const primaryEnemy =
    target && !isPlayerUnit(target) && isAlive(target) ? target : undefined;
  if (skill.kind === "damage" && primaryEnemy) {
    const echoTargets = pact.spirit === "salamander"
      ? state.enemies.filter(
          (enemy) =>
            isAlive(enemy) &&
            isEnemyVisible(state, enemy) &&
            manhattanDistance(primaryEnemy.position, enemy.position) <= 1,
        )
      : pact.spirit === "raiju"
        ? [
            primaryEnemy,
            ...state.enemies
              .filter(
                (enemy) =>
                  enemy.id !== primaryEnemy.id &&
                  isAlive(enemy) &&
                  isEnemyVisible(state, enemy) &&
                  manhattanDistance(primaryEnemy.position, enemy.position) === 1,
              )
              .sort(
                (first, second) =>
                  first.position.y - second.position.y ||
                  first.position.x - second.position.x,
              )
              .slice(0, 1),
          ]
      : skill.shape
        ? areaTargets(state, caster, primaryEnemy.position, skill)
        : [primaryEnemy];
    for (const echoTarget of echoTargets) {
      state = applyEchoDamage(
        state,
        caster,
        getEnemy(state, echoTarget.id),
        map,
        pact.spirit === "raiju" && echoTarget.id !== primaryEnemy.id
          ? echoPower / 2
          : echoPower,
        element[pact.spirit],
        random,
      );
    }
  }

  const currentTarget = primaryEnemy
    ? state.enemies.find((enemy) => enemy.id === primaryEnemy.id)
    : undefined;
  if (currentTarget && isAlive(currentTarget)) {
    const riderStatus: Partial<Record<SpiritType, { type: StatusType; chance: number; turns: number }>> = {
      salamander: { type: "burn", chance: 25, turns: 3 },
      undine: { type: "wet", chance: 60, turns: 3 },
      gnome: { type: "stun", chance: 15, turns: 1 },
      raiju: { type: "shock", chance: 25, turns: 2 },
      dryad: { type: "poison", chance: 25, turns: 4 },
      rimewolf: { type: "chill", chance: 25, turns: 2 },
    };
    const rider = riderStatus[pact.spirit];
    if (rider) {
      const applied = applyStatus(
        currentTarget,
        rider.type,
        rider.chance,
        rider.turns,
        random,
      );
      if (applied.applied) {
        state = storeCombatant(state, applied.target);
        state = addLog(
          state,
          `${currentTarget.name} is afflicted with ${data.statuses[rider.type].name} by the ${pact.spirit} echo.`,
        );
      }
    }
    if (pact.spirit === "sylph") {
      state = storeCombatant(state, replaceModifier(currentTarget, {
        id: `sylph:${unitId}`,
        turns: 1,
        accuracyBonus: -15,
      }));
    }
  }

  if (pact.spirit === "undine") {
    const ally = lowestHpAlly(state, caster);
    if (ally) {
      const healed = Math.ceil(ally.maxHp * 0.08);
      state = storeCombatant(state, {
        ...ally,
        hp: Math.min(ally.maxHp, ally.hp + healed),
      });
      state = addLog(state, `Undine restores ${healed} HP to ${ally.name}.`);
    }
  } else if (pact.spirit === "gnome") {
    const ally = nearestLivingAlly(state, caster);
    if (ally) {
      state = storeCombatant(state, replaceModifier(ally, {
        id: `gnome:${unitId}`,
        turns: 1,
        defensePercent: 15,
      }));
    }
  } else if (pact.spirit === "sylph") {
    const ally = nearestLivingAlly(state, caster);
    if (ally) {
      state = storeCombatant(state, replaceModifier(ally, {
        id: `sylph:${unitId}`,
        turns: 1,
        movementBonus: 1,
      }));
    }
  } else if (pact.spirit === "dryad") {
    const ally = nearestLivingAlly(state, caster);
    if (ally) {
      state = storeCombatant(state, addStatusDirect(ally, "regen", 2));
    }
  } else if (pact.spirit === "rimewolf") {
    const ally = nearestLivingAlly(state, caster);
    if (ally) {
      const barrier = Math.ceil(ally.maxHp * 0.08);
      state = storeCombatant(state, { ...ally, barrier: ally.barrier + barrier });
      state = addLog(state, `Rimewolf grants ${ally.name} a ${barrier} HP barrier.`);
    }
  }
  return state;
}

function resolveDueCharges(
  initialState: SliceBattleState,
  side: "player" | "enemy",
  map: ChapterMap,
  random: RandomSource,
): SliceBattleState {
  let state = initialState;
  const casters = side === "player" ? [...state.players] : [...state.enemies];
  for (const originalCaster of casters) {
    const caster = side === "player"
      ? getPlayer(state, originalCaster.id)
      : getEnemy(state, originalCaster.id);
    const charge = caster.pendingCharge;
    if (!charge || charge.side !== side || charge.dueTurn > state.turn) {
      continue;
    }
    const shock = statusOf(caster, "shock");
    const interruptChance = shock
      ? data.statuses.shock.chargeInterruptChance ?? 0
      : 0;
    if (interruptChance > 0 && randomValue(random) * 100 < interruptChance) {
      state = storeCombatant(state, { ...caster, pendingCharge: null });
      state = addLog(state, `${caster.name}'s charge is interrupted by Shock.`);
      continue;
    }
    state = storeCombatant(state, { ...caster, pendingCharge: null });
    if (!isAlive(caster)) {
      state = addLog(state, `${caster.name}'s charge fizzles.`);
      continue;
    }
    const definition = side === "player"
      ? data.playerSkills[charge.abilityId]
      : data.enemyAbilities[charge.abilityId];
    if (!definition) {
      throw new Error(`Pending charge "${charge.abilityId}" has no definition.`);
    }
    const opponents = side === "player" ? state.enemies : state.players;
    const targets = opponents.filter(
      (unit) =>
        isAlive(unit) &&
        isWithinShape(
          charge.center,
          unit.position,
          definition.shape,
          definition.radius ?? (definition.shape === "line" ? definition.range.max : 1),
          charge.direction,
        ),
    );
    let totalDamage = 0;
    for (const target of targets) {
      const currentCaster = side === "player"
        ? getPlayer(state, caster.id)
        : getEnemy(state, caster.id);
      const result = applyHitToTarget(
        state,
        currentCaster,
        target,
        map,
        random,
        {
          power: definition.power ?? 100,
          scaling: side === "player"
            ? (definition.scaling ?? "magic")
            : "attack",
          element: definition.element,
          status: definition.status,
        },
      );
      state = result.state;
      totalDamage += result.damage;
    }
    state = addLog(
      state,
      `${caster.name}'s charged ${definition.name} resolves for ${totalDamage} total damage.`,
    );
    state = resolveOutcome(state, random);
    if (state.phase === "victory" || state.phase === "defeat") {
      break;
    }
  }
  return state;
}

function tickUnitEnd(
  initialState: SliceBattleState,
  side: "player" | "enemy",
  unitId: string,
): SliceBattleState {
  let state = initialState;
  const initialUnit = side === "player"
    ? getPlayer(state, unitId)
    : getEnemy(state, unitId);
  if (!isAlive(initialUnit)) {
    return state;
  }
  for (const status of initialUnit.statuses) {
    const definition = data.statuses[status.type];
    const healingPercent = status.healingPercent ?? definition.healingPercent;
    if (!definition.damagePercent && !healingPercent) {
      continue;
    }
    const current = side === "player"
      ? getPlayer(state, unitId)
      : getEnemy(state, unitId);
    if (!isAlive(current) || !statusOf(current, status.type)) {
      continue;
    }
    if (definition.damagePercent) {
      const damage = Math.max(
        1,
        Math.ceil((current.maxHp * definition.damagePercent * status.stacks) / 100),
      );
      state = applyUnitDamage(
        state,
        unitId,
        side,
        damage,
        definition.name,
      ).state;
      state = addLog(state, `${current.name} takes ${damage} ${definition.name} damage.`);
    } else if (healingPercent) {
      if (status.type === "regen" && statusOf(current, "burn")) {
        continue;
      }
      const healing = Math.ceil(current.maxHp * healingPercent / 100);
      state = storeCombatant(state, {
        ...current,
        hp: Math.min(current.maxHp, current.hp + healing),
      });
      state = addLog(state, `${current.name} recovers ${healing} HP from ${definition.name}.`);
    }
  }

  const current = side === "player"
    ? getPlayer(state, unitId)
    : getEnemy(state, unitId);
  if (!isAlive(current)) {
    return state;
  }
  const immunity: Partial<Record<StatusType, number>> = {};
  for (const [type, turns] of Object.entries(current.statusImmunity)) {
    const remaining = (turns ?? 0) - 1;
    if (remaining > 0) {
      immunity[type as StatusType] = remaining;
    }
  }
  const statuses: BattleStatus[] = [];
  for (const status of current.statuses) {
    const remaining = status.turns - 1;
    if (remaining > 0) {
      statuses.push({ ...status, turns: remaining });
    } else if (data.statuses[status.type].hardDisable) {
      immunity[status.type] = HARD_DISABLE_IMMUNITY_TURNS;
    }
  }
  const cooldowns = { ...current.cooldowns };
  for (const [skillId, turns] of Object.entries(cooldowns)) {
    if (turns > 0 && !current.cooldownUsedThisTurn.includes(skillId)) {
      cooldowns[skillId] = turns - 1;
    }
  }
  const updated: BattleCombatant = {
    ...current,
    statuses,
    statusImmunity: immunity,
    modifiers: current.modifiers
      .map((modifier) => ({ ...modifier, turns: modifier.turns - 1 }))
      .filter((modifier) => modifier.turns > 0),
    cooldowns,
    cooldownUsedThisTurn: [],
    tauntTurns: Math.max(0, current.tauntTurns - 1),
    tauntedBy: current.tauntTurns > 1 ? current.tauntedBy : null,
    markedTurns: Math.max(0, current.markedTurns - 1),
    markedDamagePercent: current.markedTurns > 1
      ? current.markedDamagePercent
      : 0,
    spiritPact: current.spiritPact
      ? current.spiritPact.turns > 1
        ? { ...current.spiritPact, turns: current.spiritPact.turns - 1 }
        : null
      : null,
    turnEnded: true,
    turnStarted: false,
  };
  return storeCombatant(state, updated);
}

function triggerBleed(
  state: SliceBattleState,
  side: "player" | "enemy",
  unitId: string,
): SliceBattleState {
  const unit = side === "player"
    ? getPlayer(state, unitId)
    : getEnemy(state, unitId);
  if (
    !isAlive(unit) ||
    unit.bleedTriggeredThisTurn ||
    !statusOf(unit, "bleed")
  ) {
    return state;
  }
  const bleed = statusOf(unit, "bleed");
  if (!bleed) {
    return state;
  }
  const damage = Math.max(
    1,
    Math.ceil(
      (unit.maxHp *
        (data.statuses.bleed.damagePercent ?? 4) *
        bleed.stacks) /
        100,
    ),
  );
  const updatedUnit = { ...unit, bleedTriggeredThisTurn: true };
  let next = storeCombatant(state, updatedUnit);
  next = applyUnitDamage(
    next,
    unitId,
    side,
    damage,
    "Bleed",
  ).state;
  return addLog(next, `${unit.name} loses ${damage} HP to Bleed.`);
}

function startEnemyActivation(
  state: SliceBattleState,
  map: ChapterMap,
  unitId: string,
  random: RandomSource,
): SliceBattleState {
  const unit = getEnemy(state, unitId);
  const shocked = statusBlocksMainAction(unit, "shock", random);
  const feared = statusBlocksMainAction(unit, "fear", random);
  const losesAction = shocked || feared;
  const terrainCode = mapTerrainAt(map, unit.position);
  const fortHeal = Math.ceil(unit.maxHp * getTerrainHealPercent(terrainCode) / 100);
  if (unit.activationCount > 0) {
    let next = {
      ...state,
      enemies: state.enemies.map((enemy) =>
        enemy.id === unitId
          ? {
              ...enemy,
              activationCount: enemy.activationCount + 1,
              turnStarted: true,
              hp: Math.min(unit.maxHp, unit.hp + fortHeal),
              guarded: false,
              doubleRegenPending: false,
              mainActionBlocked: isHardDisabled(enemy) || losesAction,
              bleedTriggeredThisTurn: false,
            }
          : enemy,
      ),
    };
    if (shocked) next = addLog(next, `${unit.name} is Shocked and will lose its main action.`);
    if (feared) next = addLog(next, `${unit.name} is Feared and will lose its main action.`);
    return next;
  }
  let next = {
    ...state,
    enemies: state.enemies.map((enemy) =>
      enemy.id === unitId
        ? {
            ...enemy,
            activationCount: 1,
            turnStarted: true,
            hp: Math.min(unit.maxHp, unit.hp + fortHeal),
            guarded: false,
            doubleRegenPending: false,
            mainActionBlocked: isHardDisabled(enemy) || losesAction,
            bleedTriggeredThisTurn: false,
          }
        : enemy,
    ),
  };
  if (shocked) next = addLog(next, `${unit.name} is Shocked and will lose its main action.`);
  if (feared) next = addLog(next, `${unit.name} is Feared and will lose its main action.`);
  return next;
}

function resetPlayerPhase(
  state: SliceBattleState,
  incrementTurn = true,
): SliceBattleState {
  return {
    ...state,
    turn: state.turn + (incrementTurn ? 1 : 0),
    phase: "player",
    players: state.players.map((unit) => ({
      ...unit,
      hasMoved: false,
      hasActed: false,
      turnEnded: false,
      turnStarted: false,
      mainActionBlocked: false,
      counterStance: false,
      cooldownUsedThisTurn: [],
      movementUndo: null,
    })),
    enemies: state.enemies.map((unit) => ({
      ...unit,
      hasMoved: false,
      hasActed: false,
      turnEnded: false,
      turnStarted: false,
      mainActionBlocked: false,
      cooldownUsedThisTurn: [],
    })),
  };
}

function determineDefeat(state: SliceBattleState): SliceBattleState {
  const lead = state.players[0];
  if (
    (lead?.defeated ?? false) ||
    state.players.every((player) => player.hp <= 0 || player.defeated)
  ) {
    return { ...state, phase: "defeat" };
  }
  return state;
}

function distributeVictoryRewards(
  state: SliceBattleState,
  random: RandomSource,
): SliceBattleState {
  if (state.rewards) {
    return { ...state, phase: "victory" };
  }
  const averageEnemyLevel = state.level;
  const experiencePerUnit =
    data.rewards.xpBase +
    data.rewards.xpPerEnemyLevel * averageEnemyLevel;
  const levelUps: BattleRewards["levelUps"] = [];
  const players = state.players.map((player) => {
    let experience = player.experience + experiencePerUnit;
    let level = player.level;
    while (level < 25 && experience >= 100 + 10 * level) {
      experience -= 100 + 10 * level;
      level += 1;
      levelUps.push({ unitId: player.id, unitName: player.name, level });
    }
    if (level === player.level) {
      return { ...player, experience };
    }
    const stats = derivePlayerCombatStats({ ...player, level });
    const unlockedSkills = getUnlockedSkills({ ...player, level });
    return {
      ...player,
      ...stats,
      level,
      experience,
      hp: isAlive(player)
        ? Math.min(stats.maxHp, player.hp + (stats.maxHp - player.maxHp))
        : player.hp,
      stm: Math.min(stats.maxStm, player.stm),
      mp: Math.min(stats.maxMp, player.mp),
      skills: unlockedSkills,
    };
  });
  const gold = state.gold + data.rewards.gold;
  const drops: string[] = [];
  for (const enemy of state.enemies.filter((candidate) => candidate.defeated)) {
    const table = data.drops[enemy.name];
    if (!table || randomValue(random) * 100 >= table.chance) {
      continue;
    }
    const materialIndex = Math.floor(randomValue(random) * table.materials.length);
    const material = table.materials[materialIndex];
    if (material) {
      drops.push(material);
    }
  }
  const rewards: BattleRewards = {
    gold: data.rewards.gold,
    experiencePerUnit,
    drops,
    levelUps,
  };
  return {
    ...state,
    phase: "victory",
    players,
    gold,
    materials: [...state.materials, ...drops],
    rewards,
  };
}

function resolveOutcome(
  state: SliceBattleState,
  random: RandomSource,
): SliceBattleState {
  const objectiveComplete =
    state.objectiveType === "rout"
      ? state.pendingWaves.length === 0 &&
        state.enemies.every((enemy) => enemy.defeated)
      : state.objectiveType === "defeat-boss"
        ? state.enemies.some(
            (enemy) => enemy.id === state.objectiveTargetId && enemy.defeated,
          )
        : state.objectiveType === "seize"
          ? state.players.some(
              (player) =>
                isAlive(player) &&
                player.turnEnded &&
                state.objectivePosition !== null &&
                player.position.x === state.objectivePosition.x &&
                player.position.y === state.objectivePosition.y,
            )
          : false;
  if (objectiveComplete) {
    return distributeVictoryRewards(state, random);
  }
  return determineDefeat(state);
}

function findWaveSpawnPosition(
  state: SliceBattleState,
  map: ChapterMap,
  preferred: GridPosition,
): GridPosition {
  const occupied = new Set(
    [...state.players, ...state.enemies]
      .filter((unit) => isAlive(unit))
      .map((unit) => `${unit.position.x},${unit.position.y}`),
  );
  const candidates: GridPosition[] = [];
  for (let y = 0; y < map.height; y += 1) {
    for (let x = 0; x < map.width; x += 1) {
      const terrain = map.grid[y]?.[x];
      if (terrain && terrain !== "#" && terrain !== "M" && terrain !== "P" && !occupied.has(`${x},${y}`)) {
        candidates.push({ x, y });
      }
    }
  }
  const selected = candidates.sort(
    (first, second) =>
      manhattanDistance(first, preferred) - manhattanDistance(second, preferred) ||
      first.y - second.y ||
      first.x - second.x,
  )[0];
  if (!selected) {
    throw new Error(`Map "${map.id}" has no free tile for a scheduled enemy wave.`);
  }
  return selected;
}

function spawnScheduledWaves(
  state: SliceBattleState,
  map: ChapterMap,
): SliceBattleState {
  const due = state.pendingWaves.filter((wave) => wave.turn === state.turn);
  if (!due.length) {
    return state;
  }
  let next: SliceBattleState = {
    ...state,
    pendingWaves: state.pendingWaves.filter((wave) => wave.turn !== state.turn),
  };
  for (const wave of due) {
    for (const enemy of wave.enemies) {
      const position = findWaveSpawnPosition(next, map, enemy.position);
      const spawnedEnemy = createSliceEnemy({ ...enemy, position }, map.level, next.players);
      next = {
        ...next,
        enemies: [
          ...next.enemies,
          next.weather === "rain"
            ? {
                ...spawnedEnemy,
                statuses: [{ type: "wet" as const, turns: 3, stacks: 1 }],
              }
            : spawnedEnemy,
        ],
      };
      next = addLog(next, `${enemy.name} arrives as reinforcements.`);
    }
  }
  return next;
}

function getEnemyTargets(
  state: SliceBattleState,
  enemy: SliceEnemy,
): SlicePlayer[] {
  const livingPlayers = state.players.filter((player) => isAlive(player));
  if (enemy.tauntTurns > 0 && enemy.tauntedBy) {
    const taunter = livingPlayers.find((player) => player.id === enemy.tauntedBy);
    if (taunter) {
      return [taunter];
    }
  }
  if (enemy.ai === "pack") {
    const engagedPlayers = livingPlayers.filter((player) =>
      state.enemies.some(
        (packMember) =>
          packMember.id !== enemy.id &&
          packMember.ai === "pack" &&
          isAlive(packMember) &&
          manhattanDistance(packMember.position, player.position) === 1,
      ),
    );
    if (engagedPlayers.length > 0) {
      return engagedPlayers;
    }
  }
  return livingPlayers;
}

function chooseEnemyTarget(
  state: SliceBattleState,
  enemy: SliceEnemy,
): SlicePlayer | undefined {
  const targets = getEnemyTargets(state, enemy);
  return [...targets].sort(
    (first, second) =>
      manhattanDistance(enemy.position, first.position) -
        manhattanDistance(enemy.position, second.position) ||
      first.defense - second.defense ||
      first.position.y - second.position.y ||
      first.position.x - second.position.x,
  )[0];
}

function getEnemyReachableTiles(
  state: SliceBattleState,
  map: ChapterMap,
  enemy: SliceEnemy,
): ReachableTile[] {
  if (!isAlive(enemy) || enemy.hasMoved) {
    return [];
  }
  return findReachableTiles(
    map,
    {
      ...enemy,
      movement: Math.max(0, enemy.movement + modifierTotal(enemy, "movementBonus")),
    },
    state.enemies.filter((candidate) => isAlive(candidate)),
    state.players.filter((candidate) => candidate.hp > 0 || isFallen(candidate)),
  );
}

export function getEnemyRangePreview(
  state: SliceBattleState,
  map: ChapterMap,
  enemyId: string,
): { movementTiles: GridPosition[]; attackTiles: GridPosition[] } {
  if (state.phase !== "player") {
    return { movementTiles: [], attackTiles: [] };
  }
  const enemy = getVisibleEnemies(state).find(
    (candidate) => candidate.id === enemyId && isAlive(candidate),
  );
  if (!enemy) {
    return { movementTiles: [], attackTiles: [] };
  }
  const reachable = getEnemyReachableTiles(state, map, enemy);
  return {
    movementTiles: reachable.map((tile) => tile.position),
    attackTiles: getEnemyAttackTiles(state, map, enemy, reachable),
  };
}

function getEnemyAttackTiles(
  state: SliceBattleState,
  map: ChapterMap,
  enemy: SliceEnemy,
  reachable = getEnemyReachableTiles(state, map, enemy),
): GridPosition[] {
  const abilities = enemy.abilities
    .map((id) => {
      const ability = data.enemyAbilities[id];
      if (!ability) {
        throw new Error(`Enemy ability "${id}" has no runtime definition.`);
      }
      return { id, ability };
    })
    .filter(
      ({ id, ability }) =>
        ability.kind !== "heal" &&
        ability.kind !== "regen" &&
        ability.kind !== "buff" &&
        isEnemyAbilityUnlocked(enemy, ability) &&
        (enemy.cooldowns[id] ?? 0) === 0,
    );
  if (abilities.length === 0) {
    return [];
  }

  const attackOrigins = [enemy.position, ...reachable.map((tile) => tile.position)];
  const attackTiles: GridPosition[] = [];
  for (let y = 0; y < map.height; y += 1) {
    for (let x = 0; x < map.width; x += 1) {
      const terrain = map.grid[y]?.[x];
      if (
        !terrain ||
        terrain === "#" ||
        terrain === "M" ||
        state.enemies.some(
          (blocker) =>
            isAlive(blocker) &&
            blocker.position.x === x &&
            blocker.position.y === y,
        )
      ) {
        continue;
      }
      const position = { x, y };
      const canBeAttacked = attackOrigins.some((origin) =>
        abilities.some(({ ability }) => {
          const distance = manhattanDistance(origin, position);
          return (
            (distance >= ability.range.min && distance <= ability.range.max) ||
            (ability.leapRange !== undefined && distance <= ability.leapRange)
          );
        }),
      );
      if (canBeAttacked) {
        attackTiles.push(position);
      }
    }
  }
  return attackTiles;
}

export function getEnemyThreatTiles(
  state: SliceBattleState,
  map: ChapterMap,
): GridPosition[] {
  if (state.phase !== "player") {
    return [];
  }
  const threatened = new Map<string, GridPosition>();
  for (const enemy of getVisibleEnemies(state).filter((candidate) => isAlive(candidate))) {
    for (const position of getEnemyAttackTiles(state, map, enemy)) {
      threatened.set(`${position.x},${position.y}`, position);
    }
  }
  return [...threatened.values()];
}

function isEnemyVisible(state: SliceBattleState, enemy: SliceEnemy): boolean {
  const visionRadius = state.weather === "night" ? 3 : 5;
  return !state.fog || state.players.some(
    (player) =>
      isAlive(player) &&
      manhattanDistance(player.position, enemy.position) <= visionRadius,
  );
}

export function getVisibleEnemies(state: SliceBattleState): SliceEnemy[] {
  return state.enemies.filter((enemy) => isEnemyVisible(state, enemy));
}

export function getFogTiles(
  state: SliceBattleState,
  map: ChapterMap,
): GridPosition[] {
  if (!state.fog) {
    return [];
  }
  const visionRadius = state.weather === "night" ? 3 : 5;
  const visible = new Set<string>();
  for (const player of state.players.filter((unit) => isAlive(unit))) {
    for (let y = 0; y < map.height; y += 1) {
      for (let x = 0; x < map.width; x += 1) {
        if (manhattanDistance(player.position, { x, y }) <= visionRadius) {
          visible.add(`${x},${y}`);
        }
      }
    }
  }
  const hidden: GridPosition[] = [];
  for (let y = 0; y < map.height; y += 1) {
    for (let x = 0; x < map.width; x += 1) {
      if (!visible.has(`${x},${y}`)) {
        hidden.push({ x, y });
      }
    }
  }
  return hidden;
}

export function getPendingChargeTiles(
  state: SliceBattleState,
  map: ChapterMap,
): GridPosition[] {
  const charges = [...state.players, ...state.enemies]
    .map((unit) => unit.pendingCharge)
    .filter((charge): charge is PendingCharge => charge !== null);
  const positions = new Map<string, GridPosition>();
  for (const charge of charges) {
    const definition = charge.side === "player"
      ? data.playerSkills[charge.abilityId]
      : data.enemyAbilities[charge.abilityId];
    if (!definition) {
      throw new Error(`Pending charge "${charge.abilityId}" has no definition.`);
    }
    const shape = definition.shape;
    const radius = definition.radius ?? (shape === "line" ? definition.range.max : 1);
    for (let y = 0; y < map.height; y += 1) {
      for (let x = 0; x < map.width; x += 1) {
        const position = { x, y };
        if (isWithinShape(charge.center, position, shape, radius, charge.direction)) {
          positions.set(`${x},${y}`, position);
        }
      }
    }
  }
  return [...positions.values()];
}

function chooseEnemyDestination(
  map: ChapterMap,
  enemy: SliceEnemy,
  target: SlicePlayer,
  reachable: readonly ReachableTile[],
): ReachableTile | undefined {
  return [...reachable].sort((first, second) => {
    const firstDistance = manhattanDistance(first.position, target.position);
    const secondDistance = manhattanDistance(second.position, target.position);
    const firstInRange = firstDistance >= 1 && firstDistance <= enemy.range.max;
    const secondInRange = secondDistance >= 1 && secondDistance <= enemy.range.max;
    const firstAngle = attackAngle(first.position, target);
    const secondAngle = attackAngle(second.position, target);
    const angleScore = (angle: AttackAngle) =>
      enemy.ai === "pack"
        ? angle === "rear" ? 0 : angle === "flank" ? 1 : 2
        : 0;
    const firstTerrain = terrainBonuses(map, first.position).defenseBonus;
    const secondTerrain = terrainBonuses(map, second.position).defenseBonus;
    return (
      Number(secondInRange) - Number(firstInRange) ||
      firstDistance - secondDistance ||
      angleScore(firstAngle) - angleScore(secondAngle) ||
      secondTerrain - firstTerrain ||
      first.cost - second.cost
    );
  })[0];
}

function moveEnemy(
  state: SliceBattleState,
  map: ChapterMap,
  enemyId: string,
  target: SlicePlayer,
): { state: SliceBattleState; movedTiles: number; path: GridPosition[] } {
  const enemy = getEnemy(state, enemyId);
  const reachable = getEnemyReachableTiles(state, map, enemy);
  const destination = chooseEnemyDestination(map, enemy, target, reachable);
  if (!destination) {
    return { state, movedTiles: 0, path: [] };
  }
  const previous = enemy.position;
  const last = destination.path[destination.path.length - 1];
  const beforeLast =
    destination.path.length > 1
      ? destination.path[destination.path.length - 2]
      : previous;
  if (!last || !beforeLast) {
    throw new Error(`The AI movement path for "${enemy.id}" is incomplete.`);
  }
  let next = storeCombatant(state, {
    ...enemy,
    position: destination.position,
    facing: facingToward(beforeLast, last),
    hasMoved: true,
  });
  next = triggerBleed(next, "enemy", enemyId);
  return {
    state: next,
    movedTiles: destination.path.length,
    path: destination.path,
  };
}

function selectEnemyAbility(
  enemy: SliceEnemy,
  target: SlicePlayer,
): { id: string; ability: EnemyAbilityDefinition } | undefined {
  const distance = manhattanDistance(enemy.position, target.position);
  const available = enemy.abilities
    .map((id) => {
      const ability = data.enemyAbilities[id];
      if (!ability) {
        throw new Error(`Enemy ability "${id}" has no runtime definition.`);
      }
      return { id, ability };
    })
    .filter(
      ({ id, ability }) =>
        (enemy.cooldowns[id] ?? 0) === 0 &&
        isEnemyAbilityUnlocked(enemy, ability) &&
        ability.kind !== "heal" &&
        ability.kind !== "regen" &&
        ability.kind !== "buff" &&
        distance >= ability.range.min &&
        distance <= ability.range.max,
    );
  if (available.length === 0) {
    return undefined;
  }
  if (enemy.ai === "pack") {
    return available.find(({ id }) => id === "pounce") ??
      available.sort((first, second) => second.ability.power - first.ability.power)[0];
  }
  return available.sort(
    (first, second) => second.ability.power - first.ability.power,
  )[0];
}

function isEnemyAbilityUnlocked(
  enemy: SliceEnemy,
  ability: EnemyAbilityDefinition,
): boolean {
  return ability.unlockAtHpPercent === undefined ||
    (enemy.hp / enemy.maxHp) * 100 <= ability.unlockAtHpPercent;
}

function chooseEnemyHeal(
  state: SliceBattleState,
  enemy: SliceEnemy,
): { id: string; ability: EnemyAbilityDefinition; targets: SliceEnemy[] } | undefined {
  const options = enemy.abilities
    .map((id) => {
      const ability = data.enemyAbilities[id];
      if (!ability) {
        throw new Error(`Enemy ability "${id}" has no runtime definition.`);
      }
      if (
        (ability.kind !== "heal" && ability.kind !== "regen") ||
        (enemy.cooldowns[id] ?? 0) > 0 ||
        !isEnemyAbilityUnlocked(enemy, ability)
      ) {
        return undefined;
      }
      const targets = state.enemies.filter((ally) => {
        if (!isAlive(ally)) {
          return false;
        }
        const distance = manhattanDistance(enemy.position, ally.position);
        const inRange = ability.radius !== undefined
          ? distance <= ability.radius
          : distance >= ability.range.min && distance <= ability.range.max;
        if (!inRange) {
          return false;
        }
        if (ability.kind === "regen") {
          return (
            !ally.statuses.some((status) => status.type === "regen")
          );
        }
        return ally.hp < ally.maxHp;
      });
      return targets.length ? { id, ability, targets } : undefined;
    })
    .filter(
      (
        candidate,
      ): candidate is { id: string; ability: EnemyAbilityDefinition; targets: SliceEnemy[] } =>
        candidate !== undefined,
    )
    .sort(
      (first, second) =>
      (second.ability.healPercent ?? 0) * second.targets.length -
        (first.ability.healPercent ?? 0) * first.targets.length ||
        first.id.localeCompare(second.id),
    );
  return options[0];
}

function executeEnemyHeal(
  state: SliceBattleState,
  enemy: SliceEnemy,
  action: { id: string; ability: EnemyAbilityDefinition; targets: SliceEnemy[] },
): SliceBattleState {
  let next = storeCombatant(state, {
    ...enemy,
    cooldowns: {
      ...enemy.cooldowns,
      [action.id]: action.ability.cooldown,
    },
    cooldownUsedThisTurn: [...enemy.cooldownUsedThisTurn, action.id],
    hasActed: true,
  });
  let restored = 0;
  for (const target of action.targets) {
    const current = getEnemy(next, target.id);
    if (action.ability.kind === "regen") {
      next = storeCombatant(
        next,
        addRegenerationDirect(
          current,
          action.ability.duration ?? 3,
          action.ability.healPercent ?? 8,
        ),
      );
      continue;
    }
    const healingPercent = statusOf(current, "poison")
      ? (action.ability.healPercent ?? 0) * 0.7
      : action.ability.healPercent ?? 0;
    const healing = Math.ceil(current.maxHp * healingPercent / 100);
    restored += Math.min(healing, current.maxHp - current.hp);
    next = storeCombatant(next, {
      ...current,
      hp: Math.min(current.maxHp, current.hp + healing),
    });
  }
  next = addLog(
    next,
    action.ability.kind === "regen"
      ? `${enemy.name} uses ${action.ability.name} and grants regeneration to ${action.targets.length} allies.`
      : `${enemy.name} uses ${action.ability.name} and restores ${restored} HP to its allies.`,
  );
  return tickUnitEnd(next, "enemy", enemy.id);
}

function chooseEnemyBuff(
  state: SliceBattleState,
  enemy: SliceEnemy,
): { id: string; ability: EnemyAbilityDefinition; targets: SliceEnemy[] } | undefined {
  const options = enemy.abilities
    .map((id) => {
      const ability = data.enemyAbilities[id];
      if (!ability) {
        throw new Error(`Enemy ability "${id}" has no runtime definition.`);
      }
      if (ability.kind !== "buff" || (enemy.cooldowns[id] ?? 0) > 0) {
        return undefined;
      }
      const modifierId = `${id}:${enemy.id}`;
      const targets = state.enemies.filter(
        (ally) =>
          isAlive(ally) &&
          manhattanDistance(enemy.position, ally.position) <= (ability.radius ?? 0) &&
          !ally.modifiers.some(
            (modifier) => modifier.id === modifierId && modifier.turns > 1,
          ),
      );
      return targets.length ? { id, ability, targets } : undefined;
    })
    .filter(
      (
        candidate,
      ): candidate is { id: string; ability: EnemyAbilityDefinition; targets: SliceEnemy[] } =>
        candidate !== undefined,
    )
    .sort(
      (first, second) =>
        second.targets.length - first.targets.length ||
        first.id.localeCompare(second.id),
    );
  return options[0];
}

function executeEnemyBuff(
  state: SliceBattleState,
  enemy: SliceEnemy,
  action: { id: string; ability: EnemyAbilityDefinition; targets: SliceEnemy[] },
): SliceBattleState {
  let next = storeCombatant(state, {
    ...enemy,
    cooldowns: {
      ...enemy.cooldowns,
      [action.id]: action.ability.cooldown,
    },
    cooldownUsedThisTurn: [...enemy.cooldownUsedThisTurn, action.id],
    hasActed: true,
  });
  const modifiers = action.ability.modifiers ?? {};
  const modifier: TimedModifier = {
    id: `${action.id}:${enemy.id}`,
    turns: (action.ability.duration ?? 1) + 1,
    speedPercent: modifiers.speedPercent,
  };
  for (const target of action.targets) {
    const current = getEnemy(next, target.id);
    next = storeCombatant(next, replaceModifier(current, modifier));
  }
  next = addLog(
    next,
    `${enemy.name} uses ${action.ability.name} to strengthen ${action.targets.length} allies.`,
  );
  return tickUnitEnd(next, "enemy", enemy.id);
}

function executeEnemyTurn(
  initialState: SliceBattleState,
  map: ChapterMap,
  enemyId: string,
  random: RandomSource,
): EnemyTurnResolution {
  let state = startEnemyActivation(initialState, map, enemyId, random);
  let movementPath: GridPosition[] = [];
  let enemy = getEnemy(state, enemyId);
  if (!isAlive(enemy)) {
    state = tickUnitEnd(state, "enemy", enemyId);
    return { state, movementState: state, movementPath };
  }
  const hardDisable = getHardDisableStatus(enemy);
  if (hardDisable) {
    state = addLog(
      state,
      `${enemy.name} is affected by ${data.statuses[hardDisable.type].name} and cannot act.`,
    );
    state = tickUnitEnd(state, "enemy", enemyId);
    return { state, movementState: state, movementPath };
  }
  let target = chooseEnemyTarget(state, enemy);
  if (!target) {
    state = tickUnitEnd(state, "enemy", enemyId);
    return { state, movementState: state, movementPath };
  }
  const activationDistance = manhattanDistance(enemy.position, target.position);
  if (
    enemy.activationRadius !== undefined &&
    enemy.activationTurn !== undefined &&
    state.turn < enemy.activationTurn &&
    activationDistance > enemy.activationRadius
  ) {
    state = tickUnitEnd(state, "enemy", enemyId);
    return { state, movementState: state, movementPath };
  }
  const healing = chooseEnemyHeal(state, enemy);
  if (healing) {
    state = executeEnemyHeal(state, enemy, healing);
    return {
      state: determineDefeat(state),
      movementState: state,
      movementPath,
    };
  }
  const buff = chooseEnemyBuff(state, enemy);
  if (buff) {
    state = executeEnemyBuff(state, enemy, buff);
    return {
      state: determineDefeat(state),
      movementState: state,
      movementPath,
    };
  }
  const currentDistance = manhattanDistance(enemy.position, target.position);
  const readyPounce = enemy.abilities.includes("pounce") &&
    (enemy.cooldowns.pounce ?? 0) === 0;
  let movedTiles = 0;
  if (
    currentDistance > enemy.range.max &&
    !(readyPounce && currentDistance <= (data.enemyAbilities.pounce?.leapRange ?? 0))
  ) {
    const movement = moveEnemy(state, map, enemyId, target);
    state = movement.state;
    movedTiles = movement.movedTiles;
    movementPath = movement.path;
    enemy = getEnemy(state, enemyId);
    target = chooseEnemyTarget(state, enemy) ?? target;
  }
  const movementState = state;
  if (!isAlive(enemy) || !isAlive(target)) {
    state = tickUnitEnd(state, "enemy", enemyId);
    return { state, movementState, movementPath };
  }
  if (enemy.mainActionBlocked) {
    state = tickUnitEnd(state, "enemy", enemyId);
    return { state, movementState, movementPath };
  }

  const ability = selectEnemyAbility(enemy, target);
  if (!ability) {
    state = tickUnitEnd(state, "enemy", enemyId);
    return { state, movementState, movementPath };
  }
  const abilityCostState: SliceEnemy = {
    ...enemy,
    cooldowns: {
      ...enemy.cooldowns,
      [ability.id]: ability.ability.cooldown,
    },
    cooldownUsedThisTurn: [...enemy.cooldownUsedThisTurn, ability.id],
    hasActed: true,
    facing: facingToward(enemy.position, target.position),
  };
  state = storeCombatant(state, abilityCostState);
  if (ability.ability.chargeTurns) {
    state = storeCombatant(state, {
      ...abilityCostState,
      pendingCharge: {
        abilityId: ability.id,
        side: "enemy",
        center: target.position,
        direction: facingToward(enemy.position, target.position),
        dueTurn: state.turn + 1,
      },
    });
    state = addLog(
      state,
      `${enemy.name} begins charging ${ability.ability.name}; marked tiles are dangerous next turn.`,
    );
    state = tickUnitEnd(state, "enemy", enemyId);
    return { state: determineDefeat(state), movementState, movementPath };
  }
  const distanceMoved = Math.min(
    ability.ability.maxBonusTiles ?? 0,
    movedTiles,
  );
  const power =
    ability.ability.power +
    (ability.ability.bonusPerTile ?? 0) * distanceMoved;
  const attackTargets = ability.ability.shape
    ? state.players.filter(
        (player) =>
          isAlive(player) &&
          isWithinShape(
            ability.ability.centerOnSelf ? enemy.position : target.position,
            player.position,
            ability.ability.shape,
            ability.ability.radius ?? 1,
            facingToward(enemy.position, target.position),
          ),
      )
    : [target];
  let totalDamage = 0;
  for (const attackTarget of attackTargets) {
    const result = applyHitToTarget(
      state,
      abilityCostState,
      attackTarget,
      map,
      random,
      {
        power,
        scaling: "attack",
        element: ability.ability.element,
        status: ability.ability.status,
      },
    );
    state = result.state;
    totalDamage += result.damage;
    if (result.hit && ability.ability.movementPenalty) {
      const currentTarget = getPlayer(state, attackTarget.id);
      state = storeCombatant(state, replaceModifier(currentTarget, {
        id: `${ability.id}:${enemy.id}`,
        turns: 1,
        movementBonus: -Math.max(1, ability.ability.movementPenalty),
      }));
    }
  }
  state = addLog(
    state,
    `${enemy.name} uses ${ability.ability.name} on ${target.name}${
      attackTargets.length > 1 ? ` and hits ${attackTargets.length} units` : ""
    } for ${totalDamage} damage.`,
  );
  state = tickUnitEnd(state, "enemy", enemyId);
  return {
    state: determineDefeat(state),
    movementState,
    movementPath,
  };
}

function finishPlayerPhase(
  initialState: SliceBattleState,
  map: ChapterMap,
  random: RandomSource,
): SliceBattleState {
  let state = initialState;
  for (const player of state.players) {
    const current = getPlayer(state, player.id);
    if (!isAlive(current) || current.turnEnded) {
      continue;
    }
    state = activatePlayerUnit(state, map, current.id, random).state;
    const activated = getPlayer(state, current.id);
    if (!activated.turnEnded) {
      state = tickUnitEnd(
        storeCombatant(state, {
          ...activated,
          turnEnded: true,
          movementUndo: null,
        }),
        "player",
        current.id,
      );
    }
  }
  state = determineDefeat(state);
  return state.phase === "defeat" ? state : { ...state, phase: "enemy" };
}

function decrementFallCountdowns(state: SliceBattleState): SliceBattleState {
  let next = state;
  for (const player of state.players) {
    if (!isFallen(player) || player.fallCountdown === null) {
      continue;
    }
    const remaining = player.fallCountdown - 1;
    const updated: SlicePlayer = {
      ...player,
      fallCountdown: Math.max(0, remaining),
      defeated: remaining <= 0,
      wounded: remaining <= 0,
      turnEnded: true,
    };
    next = storeCombatant(next, updated);
    if (remaining <= 0) {
      next = addLog(next, `${player.name} is Defeated and Wounded.`);
    } else {
      next = addLog(next, `${player.name}'s Death Countdown falls to ${remaining}.`);
    }
  }
  return next;
}

export function prepareEnemyPhase(
  state: SliceBattleState,
  map: ChapterMap,
  random: RandomSource = nativeRandom,
): SliceBattleState {
  if (state.phase !== "player") {
    throw new Error("The Player Phase has already ended.");
  }
  let next = finishPlayerPhase(state, map, random);
  if (next.phase !== "defeat") {
    next = resolveOutcome(next, random);
  }
  if (next.phase === "enemy") {
    next = spawnScheduledWaves(next, map);
    next = resolveDueCharges(next, "enemy", map, random);
    next = resolveOutcome(next, random);
  }
  if (next.phase === "enemy") {
    next = addLog(next, `Enemy Phase ${state.turn} begins.`);
  }
  return next;
}

export function getEnemyTurnOrder(state: SliceBattleState): string[] {
  if (state.phase !== "enemy") {
    return [];
  }
  return [...state.enemies]
    .filter((enemy) => isAlive(enemy) && !enemy.turnEnded)
    .sort(
      (first, second) =>
        getEffectiveSpeed(second) - getEffectiveSpeed(first) ||
        first.position.y - second.position.y ||
        first.position.x - second.position.x,
    )
    .map((enemy) => enemy.id);
}

export function resolveEnemyTurn(
  state: SliceBattleState,
  map: ChapterMap,
  enemyId: string,
  random: RandomSource = nativeRandom,
): EnemyTurnResolution {
  if (state.phase !== "enemy") {
    throw new Error("Enemy actions are only allowed during the Enemy Phase.");
  }
  const enemy = getEnemy(state, enemyId);
  if (!isAlive(enemy) || enemy.turnEnded) {
    return { state, movementState: state, movementPath: [] };
  }
  const resolution = executeEnemyTurn(state, map, enemyId, random);
  return {
    ...resolution,
    state: resolveOutcome(resolution.state, random),
  };
}

export function finishEnemyPhase(
  state: SliceBattleState,
  map: ChapterMap,
  random: RandomSource = nativeRandom,
): SliceBattleState {
  if (state.phase !== "enemy") {
    return state;
  }
  let next = decrementFallCountdowns(state);
  next = determineDefeat(next);
  if (
    next.phase !== "defeat" &&
    next.phase !== "victory" &&
    next.turnLimit !== null &&
    next.turn >= next.turnLimit
  ) {
    return addLog({ ...next, phase: "defeat" }, `The turn limit of ${next.turnLimit} is reached.`);
  }
  if (
    next.phase !== "defeat" &&
    next.objectiveType === "survive" &&
    next.surviveTurns !== null &&
    next.turn >= next.surviveTurns
  ) {
    return distributeVictoryRewards(next, random);
  }
  if (next.phase !== "defeat" && next.phase !== "victory") {
    const openingAmbush = next.ambushFirstPhasePending;
    next = {
    ...next,
    ambushFirstPhasePending: false,
    };
    next = resetPlayerPhase(next, !openingAmbush);
    next = resolveDueCharges(next, "player", map, random);
    next = resolveOutcome(next, random);
    if (next.phase === "player") {
    next = addLog(next, `Player Phase ${next.turn} begins.`);
    }
  }
  return next;
}

export function endPlayerPhase(
  state: SliceBattleState,
  map: ChapterMap,
  random: RandomSource = nativeRandom,
  onChange?: (state: SliceBattleState) => void,
): SliceBattleState {
  let next = prepareEnemyPhase(state, map, random);
  onChange?.(next);
  for (const enemyId of getEnemyTurnOrder(next)) {
    if (next.phase !== "enemy") {
      break;
    }
    next = resolveEnemyTurn(next, map, enemyId, random).state;
    onChange?.(next);
  }
  if (next.phase === "enemy") {
    next = finishEnemyPhase(next, map, random);
    onChange?.(next);
  }
  return next;
}

function assertPlayerMainAction(unit: SlicePlayer): void {
  if (!isAlive(unit) || unit.fallCountdown !== null) {
    throw new Error(`${unit.name} cannot act while fallen or defeated.`);
  }
  if (unit.turnEnded || unit.mainActionBlocked) {
    throw new Error(`${unit.name} cannot take another main action this turn.`);
  }
}

function finishPlayerAction(
  state: SliceBattleState,
  unitId: string,
  random: RandomSource,
): SliceBattleState {
  const unit = getPlayer(state, unitId);
  let next = storeCombatant(state, {
    ...unit,
    hasActed: true,
    turnEnded: true,
    movementUndo: null,
  });
  next = triggerBleed(next, "player", unitId);
  next = tickUnitEnd(next, "player", unitId);
  return resolveOutcome(next, random);
}

function getValidTarget(
  state: SliceBattleState,
  targetId: string,
  target: string,
): BattleCombatant {
  if (target === "enemy") {
    const enemy = getEnemy(state, targetId);
    if (!isAlive(enemy)) {
      throw new Error(`${enemy.name} is already defeated.`);
    }
    return enemy;
  }
  if (target === "ally") {
    const player = getPlayer(state, targetId);
    if (!isAlive(player)) {
      throw new Error(`${player.name} is not a living target.`);
    }
    return player;
  }
  throw new Error(`Unsupported skill target type "${target}".`);
}

export function getPlayerAttackTargets(
  state: SliceBattleState,
  unitId: string,
): SliceEnemy[] {
  const attacker = getPlayer(state, unitId);
  return getPlayerAttackTargetsAtPosition(state, unitId, attacker.position);
}

export function getPlayerAttackTargetsAtPosition(
  state: SliceBattleState,
  unitId: string,
  position: GridPosition,
): SliceEnemy[] {
  const attacker = getPlayer(state, unitId);
  if (
    state.phase !== "player" ||
    !isAlive(attacker) ||
    attacker.turnEnded ||
    attacker.mainActionBlocked ||
    !attacker.basicAttack ||
    attacker.stm < BASIC_ATTACK_STM_COST
  ) {
    return [];
  }
  return state.enemies.filter((enemy) => {
    if (!isAlive(enemy) || !isEnemyVisible(state, enemy)) {
      return false;
    }
    const distance = manhattanDistance(position, enemy.position);
    return (
      distance >= attacker.basicAttack!.range.min &&
      distance <= attacker.basicAttack!.range.max
    );
  });
}

export function getPlayerRangePreview(
  state: SliceBattleState,
  map: ChapterMap,
  unitId: string,
): { movementTiles: GridPosition[]; attackTiles: GridPosition[] } {
  const attacker = getPlayer(state, unitId);
  const reachable = getReachablePlayerTiles(state, map, unitId);
  const attackTiles: GridPosition[] = [];
  if (
    state.phase === "player" &&
    isAlive(attacker) &&
    !attacker.turnEnded &&
    !attacker.mainActionBlocked &&
    attacker.basicAttack &&
    attacker.stm >= BASIC_ATTACK_STM_COST
  ) {
    const attackOrigins = [attacker.position, ...reachable.map((tile) => tile.position)];
    for (let y = 0; y < map.height; y += 1) {
      for (let x = 0; x < map.width; x += 1) {
        const terrain = map.grid[y]?.[x];
        if (
          !terrain ||
          terrain === "#" ||
          terrain === "M" ||
          state.players.some(
            (blocker) =>
              (blocker.hp > 0 || isFallen(blocker)) &&
              blocker.position.x === x &&
              blocker.position.y === y,
          )
        ) {
          continue;
        }
        const position = { x, y };
        const canBeAttacked = attackOrigins.some((origin) => {
          const distance = manhattanDistance(origin, position);
          return (
            distance >= attacker.basicAttack!.range.min &&
            distance <= attacker.basicAttack!.range.max
          );
        });
        if (canBeAttacked) {
          attackTiles.push(position);
        }
      }
    }
  }
  return {
    movementTiles: reachable.map((tile) => tile.position),
    attackTiles,
  };
}

export interface TargetOption {
  id: string;
  name: string;
  fallen: boolean;
}

export function getPlayerSkillTargets(
  state: SliceBattleState,
  unitId: string,
  skillId: string,
): TargetOption[] {
  const unit = getPlayer(state, unitId);
  const skill = data.playerSkills[skillId];
  if (!skill || !unit.skills.includes(skillId)) {
    return [];
  }
  if (skill.target === "self") {
    return [{ id: unit.id, name: unit.name, fallen: false }];
  }
  const candidates: BattleCombatant[] =
    skill.target === "enemy" ? state.enemies : state.players;
  return candidates
    .filter((target) => {
      if (
        !isAlive(target) ||
        (!isPlayerUnit(target) && !isEnemyVisible(state, target))
      ) {
        return false;
      }
      const distance = manhattanDistance(unit.position, target.position);
      return distance >= skill.range.min && distance <= skill.range.max;
    })
    .map((target) => ({ id: target.id, name: target.name, fallen: false }));
}

function isWithinShape(
  origin: GridPosition,
  position: GridPosition,
  shape: string | undefined,
  radius: number,
  direction: Facing,
): boolean {
  const distance = manhattanDistance(origin, position);
  if (shape === "cross") {
    return distance <= radius;
  }
  if (shape === "arc") {
    const inFront = direction === "east"
      ? position.x >= origin.x
      : direction === "west"
        ? position.x <= origin.x
        : direction === "south"
          ? position.y >= origin.y
          : position.y <= origin.y;
    return inFront && distance <= radius;
  }
  if (shape === "line") {
    if (direction === "east") {
      return position.y === origin.y && position.x > origin.x && position.x - origin.x <= radius;
    }
    if (direction === "west") {
      return position.y === origin.y && position.x < origin.x && origin.x - position.x <= radius;
    }
    if (direction === "south") {
      return position.x === origin.x && position.y > origin.y && position.y - origin.y <= radius;
    }
    return position.x === origin.x && position.y < origin.y && origin.y - position.y <= radius;
  }
  return distance <= radius;
}

function areaTargets(
  state: SliceBattleState,
  attacker: SlicePlayer,
  center: GridPosition,
  skill: SkillDefinition,
): SliceEnemy[] {
  const shape = skill.shape;
  const radius = shape === "line"
    ? Number(skill.range.max)
    : skill.radius ?? 1;
  const direction = facingToward(attacker.position, center);
  return state.enemies.filter(
    (enemy) =>
      isAlive(enemy) &&
      isEnemyVisible(state, enemy) &&
      isWithinShape(center, enemy.position, shape, radius, direction),
  );
}

function adjustCooldown(
  unit: SlicePlayer,
  skillId: string,
  cooldown: number,
): SlicePlayer {
  return {
    ...unit,
    cooldowns: { ...unit.cooldowns, [skillId]: cooldown },
    cooldownUsedThisTurn: [...unit.cooldownUsedThisTurn, skillId],
  };
}

export function movePlayer(
  state: SliceBattleState,
  map: ChapterMap,
  unitId: string,
  destination: GridPosition,
  random: RandomSource = nativeRandom,
): ActionReport {
  if (state.phase !== "player") {
    throw new Error("Player movement is only allowed during the Player Phase.");
  }
  let next = activatePlayerUnit(state, map, unitId, random).state;
  const unit = getPlayer(next, unitId);
  if (!isAlive(unit) || unit.fallCountdown !== null || unit.turnEnded) {
    throw new Error(`${unit.name} cannot move while fallen, defeated, or finished.`);
  }
  if (unit.hasMoved || unit.hasActed) {
    throw new Error(`${unit.name} has already moved this turn.`);
  }
  const reachable = getReachablePlayerTiles(next, map, unitId).find(
    (tile) =>
      tile.position.x === destination.x &&
      tile.position.y === destination.y,
  );
  if (!reachable) {
    throw new Error("That tile is not a legal destination within movement range.");
  }
  const previous = unit.position;
  const path = reachable.path;
  const last = path[path.length - 1];
  const beforeLast = path.length > 1 ? path[path.length - 2] : previous;
  if (!last || !beforeLast) {
    throw new Error("The movement path is incomplete.");
  }
  const updated = {
    ...unit,
    position: destination,
    facing: facingToward(beforeLast, last),
    hasMoved: true,
    movementUndo: { position: unit.position, facing: unit.facing },
  };
  next = storeCombatant(next, updated);
  next = triggerBleed(next, "player", unitId);
  next = resolveOutcome(next, random);
  const message = isAlive(getPlayer(next, unitId))
    ? `${unit.name} moved ${reachable.cost} movement.`
    : `${unit.name} fell while moving.`;
  return { state: addLog(next, message), message };
}

export function undoPlayerMovement(
  state: SliceBattleState,
  unitId: string,
): SliceBattleState {
  if (state.phase !== "player") {
    throw new Error("Player movement can only be undone during the Player Phase.");
  }
  const unit = getPlayer(state, unitId);
  const origin = unit.movementUndo;
  if (!origin || !unit.hasMoved || unit.hasActed || unit.turnEnded) {
    throw new Error(`${unit.name}'s movement can no longer be undone.`);
  }
  const occupied = [
    ...state.players.filter(
      (player) =>
        player.id !== unitId &&
        (isAlive(player) || isFallen(player)),
    ),
    ...state.enemies.filter((enemy) => isAlive(enemy)),
  ].some(
    (combatant) =>
      combatant.position.x === origin.position.x &&
      combatant.position.y === origin.position.y,
  );
  if (occupied) {
    throw new Error("Another unit now occupies the original tile.");
  }
  const next = storeCombatant(state, {
    ...unit,
    position: origin.position,
    facing: origin.facing,
    hasMoved: false,
    movementUndo: null,
  });
  return addLog(next, `${unit.name} reversed their movement.`);
}

export function setPlayerFacing(
  state: SliceBattleState,
  unitId: string,
  facing: Facing,
): SliceBattleState {
  if (state.phase !== "player") {
    throw new Error("Facing can only be changed during the Player Phase.");
  }
  const unit = getPlayer(state, unitId);
  if (!isAlive(unit)) {
    throw new Error(`${unit.name} cannot change facing this turn.`);
  }
  return storeCombatant(state, { ...unit, facing });
}

export function basicAttack(
  state: SliceBattleState,
  map: ChapterMap,
  attackerId: string,
  targetId: string,
  random: RandomSource = nativeRandom,
): ActionReport {
  if (state.phase !== "player") {
    throw new Error("Player attacks are only allowed during the Player Phase.");
  }
  let next = activatePlayerUnit(state, map, attackerId, random).state;
  const attacker = getPlayer(next, attackerId);
  assertPlayerMainAction(attacker);
  if (!attacker.basicAttack) {
    throw new Error(`${attacker.name} has no M2 weapon-based basic attack.`);
  }
  if (attacker.stm < BASIC_ATTACK_STM_COST) {
    throw new Error(`${attacker.name} does not have enough Stamina to attack.`);
  }
  const target = getEnemy(next, targetId);
  const distance = manhattanDistance(attacker.position, target.position);
  if (
    !isAlive(target) ||
    distance < attacker.basicAttack.range.min ||
    distance > attacker.basicAttack.range.max
  ) {
    throw new Error(`${target.name} is outside ${attacker.name}'s attack range.`);
  }
  const paidAttacker = {
    ...attacker,
    stm: attacker.stm - BASIC_ATTACK_STM_COST,
    facing: facingToward(attacker.position, target.position),
  };
  next = storeCombatant(next, paidAttacker);
  const firstHit = applyHitToTarget(
    next,
    paidAttacker,
    target,
    map,
    random,
    { power: 100, scaling: "attack", basicAttack: true },
  );
  next = firstHit.state;
  next = applyEquipmentHitEffects(
    next,
    attackerId,
    targetId,
    firstHit.hit,
    true,
    true,
  );
  let totalDamage = firstHit.damage;
  let message = firstHit.hit
    ? `${attacker.name} hits ${target.name} for ${firstHit.damage}${firstHit.critical ? " critical" : ""} damage.`
    : `${attacker.name} misses ${target.name}.`;
  let livingTarget = getEnemy(next, targetId);
  let currentAttacker = getPlayer(next, attackerId);
  if (
    isAlive(livingTarget) &&
    getEffectiveSpeed(currentAttacker) >= getEffectiveSpeed(livingTarget) + 5 &&
    currentAttacker.stm >= BASIC_ATTACK_STM_COST
  ) {
    currentAttacker = {
      ...currentAttacker,
      stm: currentAttacker.stm - BASIC_ATTACK_STM_COST,
      facing: facingToward(currentAttacker.position, livingTarget.position),
    };
    next = storeCombatant(next, currentAttacker);
    const followUp = applyHitToTarget(
      next,
      currentAttacker,
      livingTarget,
      map,
      random,
      { power: 100, scaling: "attack", basicAttack: true },
    );
    next = followUp.state;
    next = applyEquipmentHitEffects(
      next,
      attackerId,
      targetId,
      followUp.hit,
      true,
      true,
    );
    totalDamage += followUp.damage;
    message += followUp.hit
      ? ` Follow-up deals ${followUp.damage}${followUp.critical ? " critical" : ""} damage.`
      : " The follow-up misses.";
  }
  const finalAttacker = getPlayer(next, attackerId);
  next = storeCombatant(next, {
    ...finalAttacker,
    facing: facingToward(finalAttacker.position, target.position),
  });
  next = finishPlayerAction(next, attackerId, random);
  next = addLog(next, message);
  return {
    state: next,
    forecast: firstHit.forecast,
    hit: firstHit.hit,
    critical: firstHit.critical,
    damage: totalDamage,
    message,
  };
}

function getSkillTarget(
  state: SliceBattleState,
  unit: SlicePlayer,
  skill: SkillDefinition,
  targetId?: string,
): BattleCombatant {
  if (skill.target === "self") {
    return unit;
  }
  if (!targetId) {
    throw new Error(`${skill.name} requires a target.`);
  }
  return getValidTarget(state, targetId, skill.target);
}

function paySkillCost(
  unit: SlicePlayer,
  skillId: string,
  skill: SkillDefinition,
): SlicePlayer {
  if (unit.stm < (skill.cost.stm ?? 0) || unit.mp < (skill.cost.mp ?? 0)) {
    throw new Error(`${unit.name} does not have enough resources for ${skill.name}.`);
  }
  return adjustCooldown(
    {
      ...unit,
      stm: unit.stm - (skill.cost.stm ?? 0),
      mp: unit.mp - (skill.cost.mp ?? 0),
      skillUses: {
        ...unit.skillUses,
        [skillId]: (unit.skillUses[skillId] ?? 0) + 1,
      },
    },
    skillId,
    skill.cooldown,
  );
}

export function usePlayerSkill(
  state: SliceBattleState,
  map: ChapterMap,
  unitId: string,
  skillId: string,
  targetId?: string,
  random: RandomSource = nativeRandom,
): ActionReport {
  if (state.phase !== "player") {
    throw new Error("Player skills are only allowed during the Player Phase.");
  }
  let next = activatePlayerUnit(state, map, unitId, random).state;
  let unit = getPlayer(next, unitId);
  assertPlayerMainAction(unit);
  const available = getPlayerSkills(next, unitId).find((entry) => entry.id === skillId);
  if (!available) {
    throw new Error(`${unit.name} has not learned that skill.`);
  }
  if (!available.available) {
    throw new Error(available.reason ?? `${available.skill.name} is not ready.`);
  }
  const skill = available.skill;
  const target = getSkillTarget(next, unit, skill, targetId);
  const distance = manhattanDistance(unit.position, target.position);
  if (distance < skill.range.min || distance > skill.range.max) {
    throw new Error(`${target.name} is outside ${skill.name}'s range.`);
  }
  if (isFallen(target)) {
    throw new Error(`${target.name} is fallen and cannot be targeted by this skill.`);
  }

  unit = {
    ...paySkillCost(unit, skillId, skill),
    facing: facingToward(unit.position, target.position),
  };
  next = storeCombatant(next, unit);
  let message = `${unit.name} uses ${skill.name}.`;
  let totalDamage = 0;
  let firstForecast: AttackForecast | undefined;

  if (skill.kind === "spirit-pact") {
    if (!skill.spirit || !isSpiritType(skill.spirit)) {
      throw new Error(`${skill.name} has an invalid Spirit Pact definition.`);
    }
    next = storeCombatant(next, {
      ...unit,
      spiritPact: { spirit: skill.spirit, turns: 4 },
    });
    message = `${unit.name} forms a ${skill.spirit} pact for three turns.`;
  } else if (skill.chargeTurns) {
    next = storeCombatant(next, {
      ...unit,
      pendingCharge: {
        abilityId: skillId,
        side: "player",
        center: target.position,
        direction: facingToward(unit.position, target.position),
        dueTurn: next.turn + skill.chargeTurns,
      },
    });
    message = `${unit.name} begins charging ${skill.name}. The marked area will resolve at the start of their next phase.`;
  } else if (skill.kind === "damage") {
    const targets = skill.shape
      ? areaTargets(next, unit, target.position, skill)
      : [getEnemy(next, target.id)];
    for (const enemy of targets) {
      const targetWasAlive = isAlive(enemy);
      const result = applyHitToTarget(
        next,
        unit,
        enemy,
        map,
        random,
        {
          power: skill.power ?? 100,
          scaling: skill.scaling ?? "attack",
          element: skill.element,
          accuracyBonus: skill.accuracyBonus,
          status: skill.status,
          debuff: skill.debuff,
        },
      );
      next = result.state;
      next = applyEquipmentHitEffects(
        next,
        unitId,
        enemy.id,
        result.hit,
        targetWasAlive,
        false,
      );
      firstForecast ??= result.forecast;
      totalDamage += result.damage;
    }
  } else if (skill.kind === "heal") {
    if (!isPlayerUnit(target) || !isAlive(target)) {
      throw new Error(`${skill.name} can only heal a living ally.`);
    }
    const healingPercent = statusOf(target, "poison")
      ? (skill.healPercent ?? 0) * 0.7
      : skill.healPercent ?? 0;
    const healingBonus = hasEquipmentPassive(unit, "grace-of-light") ? 1.1 : 1;
    const healed = Math.ceil((target.maxHp * healingPercent * healingBonus) / 100);
    next = storeCombatant(next, {
      ...target,
      hp: Math.min(target.maxHp, target.hp + healed),
    });
    message = `${unit.name} uses ${skill.name} on ${target.name}, restoring ${healed} HP.`;
  } else if (skill.kind === "buff") {
    if (!isPlayerUnit(target) || !isAlive(target)) {
      throw new Error(`${skill.name} can only affect a living ally.`);
    }
    const modifiers = skill.modifiers ?? {};
    const modifier: TimedModifier = {
      id: skillId,
      turns: skill.duration ?? 1,
      attackPercent: modifiers.attackPercent,
      defensePercent: modifiers.defensePercent,
      magicResPercent: modifiers.magicResPercent,
      accuracyBonus: modifiers.accuracyBonus,
      critBonus: modifiers.critBonus,
      movementBonus: modifiers.movementBonus,
    };
    next = storeCombatant(next, replaceModifier(target, modifier));
    if (skill.tauntRadius) {
      next = {
        ...next,
        enemies: next.enemies.map((enemy) =>
          isAlive(enemy) &&
          manhattanDistance(unit.position, enemy.position) <= skill.tauntRadius!
            ? {
                ...enemy,
                tauntedBy: unit.id,
                tauntTurns: skill.duration ?? 1,
              }
            : enemy,
        ),
      };
    }
    message = `${unit.name} uses ${skill.name}; ${target.name} gains its effect.`;
  } else if (skill.kind === "mark") {
    if (!("tag" in target) || !isAlive(target)) {
      throw new Error(`${skill.name} must target a living enemy.`);
    }
    next = storeCombatant(next, {
      ...target,
      markedTurns: skill.duration ?? 1,
      markedDamagePercent: skill.damagePercent ?? 0,
    });
    message = `${unit.name} marks ${target.name}; allies deal ${skill.damagePercent ?? 0}% more damage to it.`;
  } else {
    throw new Error(`Unsupported skill kind "${skill.kind}".`);
  }

  if (skill.kind !== "spirit-pact") {
    next = triggerSpiritEcho(next, unitId, skill, targetId, map, random);
  }
  next = finishPlayerAction(next, unitId, random);
  next = addLog(next, message);
  return {
    state: next,
    forecast: firstForecast,
    damage: totalDamage,
    message,
  };
}

export function usePlayerItem(
  state: SliceBattleState,
  map: ChapterMap,
  unitId: string,
  itemId: string,
  targetId: string,
  random: RandomSource = nativeRandom,
  statusesToCleanse?: StatusType[],
): ActionReport {
  if (state.phase !== "player") {
    throw new Error("Items can only be used during the Player Phase.");
  }
  let next = activatePlayerUnit(state, map, unitId, random).state;
  const user = getPlayer(next, unitId);
  assertPlayerMainAction(user);
  const item = data.items[itemId];
  if (!item || (next.inventory[itemId] ?? 0) < 1) {
    throw new Error(`No ${item?.name ?? itemId} is available.`);
  }
  const target = getPlayer(next, targetId);
  const distance = manhattanDistance(user.position, target.position);
  if (distance < item.range.min || distance > item.range.max) {
    throw new Error(`${target.name} is outside ${item.name}'s range.`);
  }
  let cleansedStatuses: StatusType[] = [];
  if (item.target === "fallen") {
    if (!isFallen(target)) {
      throw new Error(`${item.name} can only target an ally in Death Countdown.`);
    }
    const hp = Math.max(1, Math.ceil((target.maxHp * (item.revivePercent ?? 0)) / 100));
    next = storeCombatant(next, {
      ...target,
      hp,
      fallCountdown: null,
      defeated: false,
      turnEnded: target.hasActed,
    });
  } else {
    if (!isAlive(target)) {
      throw new Error(`${item.name} can only target a living ally.`);
    }
    if (item.cleanseStatuses) {
      const availableStatuses = getPlayerItemCleansableStatuses(next, itemId, targetId);
      if (item.maxStatusesToCleanse !== undefined) {
        const selectedStatuses = statusesToCleanse ?? [];
        if (
          selectedStatuses.length < 1 ||
          selectedStatuses.length > item.maxStatusesToCleanse ||
          new Set(selectedStatuses).size !== selectedStatuses.length ||
          selectedStatuses.some((type) => !availableStatuses.includes(type))
        ) {
          throw new Error(`Choose 1 to ${item.maxStatusesToCleanse} active statuses for ${item.name}.`);
        }
        cleansedStatuses = selectedStatuses;
      } else {
        cleansedStatuses = availableStatuses;
      }
      if (cleansedStatuses.length === 0) {
        throw new Error(`${target.name} has no status that ${item.name} can remove.`);
      }
      const statusImmunity = { ...target.statusImmunity };
      for (const type of cleansedStatuses) {
        if (data.statuses[type].hardDisable) {
          statusImmunity[type] = Math.max(
            statusImmunity[type] ?? 0,
            HARD_DISABLE_IMMUNITY_TURNS,
          );
        }
      }
      next = storeCombatant(next, {
        ...target,
        statuses: target.statuses.filter((status) => !cleansedStatuses.includes(status.type)),
        statusImmunity,
      });
    } else {
      const healPercent = statusOf(target, "poison")
        ? (item.healPercent ?? 0) * 0.7
        : item.healPercent ?? 0;
      const healing = Math.ceil((target.maxHp * healPercent) / 100);
      const mpRestoration = Math.ceil((target.maxMp * (item.restoreMpPercent ?? 0)) / 100);
      next = storeCombatant(next, {
        ...target,
        hp: Math.min(target.maxHp, target.hp + healing),
        mp: Math.min(target.maxMp, target.mp + mpRestoration),
      });
    }
  }
  next = {
    ...next,
    inventory: {
      ...next.inventory,
      [itemId]: (next.inventory[itemId] ?? 0) - 1,
    },
  };
  const message = item.target === "fallen"
    ? `${user.name} uses ${item.name} to revive ${target.name}.`
    : cleansedStatuses.length
      ? `${user.name} uses ${item.name} on ${target.name}, removing ${cleansedStatuses.map((type) => data.statuses[type].name).join(", ")}.`
      : `${user.name} uses ${item.name} on ${target.name}.`;
  next = finishPlayerAction(next, unitId, random);
  next = addLog(next, message);
  return { state: next, message };
}

export function guardPlayer(
  state: SliceBattleState,
  map: ChapterMap,
  unitId: string,
  random: RandomSource = nativeRandom,
): ActionReport {
  if (state.phase !== "player") {
    throw new Error("Guard is only available during the Player Phase.");
  }
  let next = activatePlayerUnit(state, map, unitId, random).state;
  const unit = getPlayer(next, unitId);
  assertPlayerMainAction(unit);
  if (statusOf(unit, "stun")) {
    throw new Error(`${unit.name} cannot Guard while Stunned.`);
  }
  next = storeCombatant(next, {
    ...unit,
    guarded: true,
    counterStance: false,
    doubleRegenPending: true,
  });
  next = finishPlayerAction(next, unitId, random);
  const message = `${unit.name} Guards.`;
  next = addLog(next, message);
  return { state: next, message };
}

export function waitPlayer(
  state: SliceBattleState,
  map: ChapterMap,
  unitId: string,
  random: RandomSource = nativeRandom,
): ActionReport {
  if (state.phase !== "player") {
    throw new Error("Wait is only available during the Player Phase.");
  }
  let next = activatePlayerUnit(state, map, unitId, random).state;
  const unit = getPlayer(next, unitId);
  if (unit.turnEnded || !isAlive(unit)) {
    throw new Error(`${unit.name} cannot Wait this turn.`);
  }
  next = storeCombatant(next, {
    ...unit,
    counterStance: true,
    doubleRegenPending: true,
  });
  next = finishPlayerAction(next, unitId, random);
  const message = `${unit.name} waits and prepares to counter if an enemy strikes within weapon range.`;
  next = addLog(next, message);
  return { state: next, message };
}
