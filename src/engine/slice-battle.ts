import sliceData from "../data/slice1.json";
import {
  deriveEnemyCombatStats,
  derivePlayerCombatStats,
  getCombatTerrainBonuses,
  type AttackForecast,
  type EnemyCombatStats,
  type PlayerCombatStats,
} from "./combat";
import { findReachableTiles, type ReachableTile } from "./movement";
import type {
  ChapterMap,
  EnemyUnit,
  GridPosition,
  PlayerUnit,
} from "./map";

export type Facing = "north" | "east" | "south" | "west";
export type BattlePhase = "player" | "enemy" | "victory" | "defeat";
export type StatusType = "burn" | "poison" | "bleed" | "wet" | "stun";

interface NumericRange {
  min: number;
  max: number;
}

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
      return (
        targetable &&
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

export function previewPlayerAttack(
  state: SliceBattleState,
  map: ChapterMap,
  unitId: string,
  targetId: string,
): AttackForecast {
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
  );
}

export function previewPlayerSkill(
  state: SliceBattleState,
  map: ChapterMap,
  unitId: string,
  skillId: string,
  targetId: string,
): AttackForecast | undefined {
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
  maxStacks?: number;
  hardDisable?: boolean;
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
}

interface EnemyAbility {
  name: string;
  power: number;
  range: NumericRange;
  cooldown: number;
  leapRange?: number;
  bonusPerTile?: number;
  maxBonusTiles?: number;
}

interface ConsumableDefinition {
  name: string;
  target: string;
  range: NumericRange;
  healPercent?: number;
  revivePercent?: number;
}

interface DropDefinition {
  chance: number;
  materials: string[];
}

interface SliceData {
  resources: Record<
    "physical" | "caster",
    { maxStm: number; maxMp: number; stmRegen: number; mpRegen: number }
  >;
  playerSkills: Record<string, SkillDefinition>;
  enemyAbilities: Record<string, EnemyAbility>;
  enemyLoadouts: Record<string, string[]>;
  statuses: Record<StatusType, StatusDefinition>;
  items: Record<string, ConsumableDefinition>;
  startingInventory: Record<string, number>;
  drops: Record<string, DropDefinition>;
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
  doubleRegenPending: boolean;
  fallCountdown: number | null;
  defeated: boolean;
  wounded: boolean;
  tauntedBy: string | null;
  tauntTurns: number;
  markedTurns: number;
  markedDamagePercent: number;
  bleedTriggeredThisTurn: boolean;
}

export interface SlicePlayer extends PlayerUnit, PlayerCombatStats, BattleUnitState {
  stm: number;
  mp: number;
  experience: number;
  skills: string[];
  movementUndo: { position: GridPosition; facing: Facing } | null;
}

export interface SliceEnemy extends EnemyUnit, EnemyCombatStats, BattleUnitState {
  abilities: string[];
  rank: "normal";
}

export interface BattleRewards {
  gold: number;
  experiencePerUnit: number;
  drops: string[];
  levelUps: { unitId: string; unitName: string; level: number }[];
}

export interface SliceBattleState {
  schemaVersion: 1;
  turn: number;
  level: number;
  phase: BattlePhase;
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
  | "doubleRegenPending"
  | "fallCountdown"
  | "defeated"
  | "wounded"
  | "tauntedBy"
  | "tauntTurns"
  | "markedTurns"
  | "markedDamagePercent"
  | "bleedTriggeredThisTurn"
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
    doubleRegenPending: false,
    fallCountdown: null,
    defeated: false,
    wounded: false,
    tauntedBy: null,
    tauntTurns: 0,
    markedTurns: 0,
    markedDamagePercent: 0,
    bleedTriggeredThisTurn: false,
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
  if (enemy.id.startsWith("wolf-")) {
    return "wolf";
  }
  if (enemy.id.startsWith("boar-")) {
    return "boar";
  }
  if (enemy.id.startsWith("slime-")) {
    return "slime";
  }
  throw new Error(`No M2 ability loadout exists for enemy "${enemy.id}".`);
}

function getUnlockedSkills(unit: PlayerUnit): string[] {
  return Object.entries(data.playerSkills)
    .filter(
      ([, skill]) =>
        skill.classId === unit.classId && skill.unlockLevel <= unit.level,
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

export function createSliceBattleState(map: ChapterMap): SliceBattleState {
  const players: SlicePlayer[] = map.playerUnits.map((unit) => {
    const stats = derivePlayerCombatStats(unit);
    return {
      ...unit,
      ...stats,
      ...initialUnitState(),
      hp: stats.maxHp,
      stm: stats.maxStm,
      mp: stats.maxMp,
      experience: 0,
      skills: getUnlockedSkills(unit),
      facing: initialFacing(unit.position, map.enemies),
      movementUndo: null,
    };
  });
  const enemies: SliceEnemy[] = map.enemies.map((enemy) => {
    const stats = deriveEnemyCombatStats(enemy, map.level);
    return {
      ...enemy,
      ...stats,
      ...initialUnitState(),
      hp: stats.maxHp,
      abilities: data.enemyLoadouts[loadoutKey(enemy)] ?? [],
      rank: "normal",
      facing: initialFacing(enemy.position, map.playerUnits),
    };
  });

  return {
    schemaVersion: 1,
    turn: 1,
    level: map.level,
    phase: "player",
    players,
    enemies,
    inventory: { ...data.startingInventory },
    materials: [],
    gold: 0,
    log: ["Chapter 1 battle started. Select a unit to begin."],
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

function statusOf(unit: BattleUnitState, type: StatusType): BattleStatus | undefined {
  return unit.statuses.find((status) => status.type === type);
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
    let reason: string | undefined;
    if (unit.turnEnded || unit.mainActionBlocked || state.phase !== "player") {
      reason = "The unit cannot act right now.";
    } else if (cooldown > 0) {
      reason = `Cooldown: ${cooldown} owner turn${cooldown === 1 ? "" : "s"}.`;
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
    unit.turnEnded ||
    unit.mainActionBlocked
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
  const terrainCode = mapTerrainAt(map, unit.position);
  if (terrainCode === "f") {
    updated = { ...updated, hp: Math.min(updated.maxHp, updated.hp + Math.ceil(updated.maxHp * 0.1)) };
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
  if (statusOf(updated, "stun")) {
    updated = { ...updated, mainActionBlocked: true, turnEnded: true };
    messages.push(`${updated.name} is Stunned and loses this turn.`);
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
type AttackAngle = "front" | "flank" | "rear";

function isPlayerUnit(unit: BattleCombatant): unit is SlicePlayer {
  return "stm" in unit;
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
): number {
  const allies = adjacentUnits(unit, friends);
  const supportBonus = allies >= 2 ? 5 : allies === 1 ? 3 : 0;
  const terrain = terrainBonuses(map, unit.position);
  return Math.max(
    0,
    unit.evasion +
      terrain.evasionBonus +
      supportBonus +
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

function getDamageAffinity(tag: string, element: string | undefined): number {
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
  scaling: string,
): number {
  const adjacent = adjacentUnits(attacker, friends);
  const formation = adjacent >= 2 ? 3 : 0;
  const mark =
    isPlayerUnit(attacker) && target.markedTurns > 0
      ? target.markedDamagePercent
      : 0;
  return (
    (scaling === "attack" ? modifierTotal(attacker, "attackPercent") : 0) +
    modifierTotal(attacker, "damagePercent") +
    formation +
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
): AttackForecast & { angle: AttackAngle } {
  const angle = attackAngle(attacker.position, target);
  const angleAccuracy = angle === "flank" ? 5 : 0;
  const angleCrit = angle === "rear" ? 10 : 0;
  const angleDamagePercent =
    angle === "rear" ? 25 : angle === "flank" ? 10 : 0;
  const angleFactor = target.guarded ? 0.5 : 1;
  const terrain = terrainBonuses(map, target.position);
  const defendPercent =
    terrain.defenseBonus +
    (target.guarded ? 30 : 0) +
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
  );
  const accuracy =
    attacker.accuracy +
    accuracyBonus +
    angleAccuracy * angleFactor +
    modifierTotal(attacker, "accuracyBonus");
  const hitChance = Math.max(20, Math.min(100, accuracy - targetEvasion));
  const critChance = Math.max(
    0,
    Math.min(
      75,
      attacker.critRate +
        critBonus +
        angleCrit * angleFactor +
        modifierTotal(attacker, "critBonus"),
    ),
  );
  const offense = effectiveOffense(attacker, scaling);
  const angleDamage = 1 + (angleDamagePercent * angleFactor) / 100;
  const affinity = getDamageAffinity(
    "tag" in target ? target.tag : "",
    element,
  );
  const damageBonus = effectiveAttackPercent(
    attacker,
    attackerFriends,
    target,
    scaling,
  );
  const rawDamage =
    ((power / 100) *
      offense *
      (1 + damageBonus / 100) *
      angleDamage *
      affinity *
      100) /
    (100 + targetDefense);
  return {
    distance: manhattanDistance(attacker.position, target.position),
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
    Math.min(95, chance - target.statusResistance),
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
    const hp = Math.max(0, target.hp - damage);
    fell = hp === 0;
    const updated: SlicePlayer = fell
      ? {
          ...target,
          hp,
          statuses: [],
          modifiers: [],
          fallCountdown: FALL_COUNTDOWN,
          guarded: false,
          turnEnded: true,
        }
      : { ...target, hp };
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
  const hp = Math.max(0, target.hp - damage);
  defeated = hp === 0;
  const updated: SliceEnemy = defeated
    ? {
        ...target,
        hp,
        defeated: true,
        statuses: [],
        modifiers: [],
        turnEnded: true,
      }
    : { ...target, hp };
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
    const applied = applyStatus(
      damagedTarget,
      options.status.type,
      options.status.chance,
      options.status.duration,
      random,
    );
    if (applied.applied) {
      damagedTarget = applied.target;
      next = storeCombatant(next, damagedTarget);
      const status = data.statuses[options.status.type as StatusType];
      next = addLog(next, `${target.name} is afflicted with ${status.name}.`);
    }
  }
  return { state: next, forecast, hit, critical, damage };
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
    if (!definition.damagePercent) {
      continue;
    }
    const current = side === "player"
      ? getPlayer(state, unitId)
      : getEnemy(state, unitId);
    if (!isAlive(current) || !statusOf(current, status.type)) {
      continue;
    }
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
  unitId: string,
): SliceBattleState {
  const unit = getEnemy(state, unitId);
  if (unit.activationCount > 0) {
    return {
      ...state,
      enemies: state.enemies.map((enemy) =>
        enemy.id === unitId
          ? {
              ...enemy,
              activationCount: enemy.activationCount + 1,
              turnStarted: true,
              guarded: false,
              doubleRegenPending: false,
              mainActionBlocked: Boolean(statusOf(enemy, "stun")),
              bleedTriggeredThisTurn: false,
            }
          : enemy,
      ),
    };
  }
  return {
    ...state,
    enemies: state.enemies.map((enemy) =>
      enemy.id === unitId
        ? {
            ...enemy,
            activationCount: 1,
            turnStarted: true,
            guarded: false,
            doubleRegenPending: false,
            mainActionBlocked: Boolean(statusOf(enemy, "stun")),
            bleedTriggeredThisTurn: false,
          }
        : enemy,
    ),
  };
}

function resetPlayerPhase(state: SliceBattleState): SliceBattleState {
  return {
    ...state,
    turn: state.turn + 1,
    phase: "player",
    players: state.players.map((unit) => ({
      ...unit,
      hasMoved: false,
      hasActed: false,
      turnEnded: false,
      turnStarted: false,
      mainActionBlocked: false,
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
  if (state.enemies.every((enemy) => enemy.defeated)) {
    return distributeVictoryRewards(state, random);
  }
  return determineDefeat(state);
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
    enemy,
    state.enemies.filter((candidate) => isAlive(candidate)),
    state.players.filter((candidate) => candidate.hp > 0 || isFallen(candidate)),
  );
}

export function getEnemyThreatTiles(
  state: SliceBattleState,
  map: ChapterMap,
): GridPosition[] {
  if (state.phase !== "player") {
    return [];
  }
  const threatened = new Map<string, GridPosition>();
  for (const enemy of state.enemies.filter((candidate) => isAlive(candidate))) {
    const abilities = enemy.abilities
      .map((id) => {
        const ability = data.enemyAbilities[id];
        if (!ability) {
          throw new Error(`Enemy ability "${id}" has no runtime definition.`);
        }
        return { id, ability };
      })
      .filter(({ id }) => (enemy.cooldowns[id] ?? 0) === 0);
    if (abilities.length === 0) {
      continue;
    }

    const reachable = getEnemyReachableTiles(state, map, enemy);
    const attackOrigins = [enemy.position, ...reachable.map((tile) => tile.position)];
    for (let y = 0; y < map.height; y += 1) {
      for (let x = 0; x < map.width; x += 1) {
        const terrain = map.grid[y]?.[x];
        if (
          !terrain ||
          terrain === "#" ||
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
          threatened.set(`${x},${y}`, position);
        }
      }
    }
  }
  return [...threatened.values()];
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
): { id: string; ability: EnemyAbility } | undefined {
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

function executeEnemyTurn(
  initialState: SliceBattleState,
  map: ChapterMap,
  enemyId: string,
  random: RandomSource,
): EnemyTurnResolution {
  let state = startEnemyActivation(initialState, enemyId);
  let movementPath: GridPosition[] = [];
  let enemy = getEnemy(state, enemyId);
  if (!isAlive(enemy) || enemy.mainActionBlocked) {
    state = tickUnitEnd(state, "enemy", enemyId);
    return { state, movementState: state, movementPath };
  }
  let target = chooseEnemyTarget(state, enemy);
  if (!target) {
    state = tickUnitEnd(state, "enemy", enemyId);
    return { state, movementState: state, movementPath };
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
  const distanceMoved = Math.min(
    ability.ability.maxBonusTiles ?? 0,
    movedTiles,
  );
  const power =
    ability.ability.power +
    (ability.ability.bonusPerTile ?? 0) * distanceMoved;
  const result = applyHitToTarget(
    state,
    abilityCostState,
    target,
    map,
    random,
    { power, scaling: "attack" },
  );
  state = result.state;
  const message = result.hit
    ? `${enemy.name} uses ${ability.ability.name} on ${target.name} for ${result.damage} damage.`
    : `${enemy.name} uses ${ability.ability.name} on ${target.name} and misses.`;
  state = addLog(state, message);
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
): SliceBattleState {
  let state = initialState;
  for (const player of state.players) {
    const current = getPlayer(state, player.id);
    if (!isAlive(current) || current.turnEnded) {
      continue;
    }
    state = activatePlayerUnit(state, map, current.id).state;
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
  let next = finishPlayerPhase(state, map);
  if (next.phase !== "defeat") {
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
    .filter((enemy) => isAlive(enemy))
    .sort(
      (first, second) =>
        second.speed - first.speed ||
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
  if (!isAlive(enemy)) {
    return { state, movementState: state, movementPath: [] };
  }
  const resolution = executeEnemyTurn(state, map, enemyId, random);
  return {
    ...resolution,
    state: resolveOutcome(resolution.state, random),
  };
}

export function finishEnemyPhase(state: SliceBattleState): SliceBattleState {
  if (state.phase !== "enemy") {
    return state;
  }
  let next = decrementFallCountdowns(state);
  next = determineDefeat(next);
  if (next.phase !== "defeat" && next.phase !== "victory") {
    next = resetPlayerPhase(next);
    next = addLog(next, `Player Phase ${next.turn} begins.`);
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
    next = finishEnemyPhase(next);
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
    if (!isAlive(enemy)) {
      return false;
    }
    const distance = manhattanDistance(attacker.position, enemy.position);
    return (
      distance >= attacker.basicAttack!.range.min &&
      distance <= attacker.basicAttack!.range.max
    );
  });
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
      if (!isAlive(target)) {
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
  let next = activatePlayerUnit(state, map, unitId).state;
  const unit = getPlayer(next, unitId);
  assertPlayerMainAction(unit);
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
  let next = activatePlayerUnit(state, map, attackerId).state;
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
  const paidAttacker = { ...attacker, stm: attacker.stm - BASIC_ATTACK_STM_COST };
  next = storeCombatant(next, paidAttacker);
  const firstHit = applyHitToTarget(
    next,
    paidAttacker,
    target,
    map,
    random,
    { power: 100, scaling: "attack" },
  );
  next = firstHit.state;
  let totalDamage = firstHit.damage;
  let message = firstHit.hit
    ? `${attacker.name} hits ${target.name} for ${firstHit.damage}${firstHit.critical ? " critical" : ""} damage.`
    : `${attacker.name} misses ${target.name}.`;
  let livingTarget = getEnemy(next, targetId);
  let currentAttacker = getPlayer(next, attackerId);
  if (
    isAlive(livingTarget) &&
    currentAttacker.speed >= livingTarget.speed + 5 &&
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
      { power: 100, scaling: "attack" },
    );
    next = followUp.state;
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
  let next = activatePlayerUnit(state, map, unitId).state;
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

  unit = paySkillCost(unit, skillId, skill);
  next = storeCombatant(next, unit);
  let message = `${unit.name} uses ${skill.name}.`;
  let totalDamage = 0;
  let firstForecast: AttackForecast | undefined;

  if (skill.kind === "damage") {
    const targets = skill.shape
      ? areaTargets(next, unit, target.position, skill)
      : [getEnemy(next, target.id)];
    for (const enemy of targets) {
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
    const healed = Math.ceil((target.maxHp * healingPercent) / 100);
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
): ActionReport {
  if (state.phase !== "player") {
    throw new Error("Items can only be used during the Player Phase.");
  }
  let next = activatePlayerUnit(state, map, unitId).state;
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
    const healPercent = statusOf(target, "poison")
      ? (item.healPercent ?? 0) * 0.7
      : item.healPercent ?? 0;
    const healing = Math.ceil((target.maxHp * healPercent) / 100);
    next = storeCombatant(next, {
      ...target,
      hp: Math.min(target.maxHp, target.hp + healing),
    });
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
  let next = activatePlayerUnit(state, map, unitId).state;
  const unit = getPlayer(next, unitId);
  assertPlayerMainAction(unit);
  if (statusOf(unit, "stun")) {
    throw new Error(`${unit.name} cannot Guard while Stunned.`);
  }
  next = storeCombatant(next, {
    ...unit,
    guarded: true,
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
  let next = activatePlayerUnit(state, map, unitId).state;
  const unit = getPlayer(next, unitId);
  if (unit.turnEnded || !isAlive(unit)) {
    throw new Error(`${unit.name} cannot Wait this turn.`);
  }
  next = storeCombatant(next, { ...unit, doubleRegenPending: true });
  next = finishPlayerAction(next, unitId, random);
  const message = `${unit.name} waits and ends their turn.`;
  next = addLog(next, message);
  return { state: next, message };
}
