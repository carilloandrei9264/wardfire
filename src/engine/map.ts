import { isGuildRegion, type GuildRegion } from "./regions";
import type { UnitPromotion } from "./promotions";

export type TerrainCode = "." | "F" | "R" | "f" | "#" | "M" | "P";
export type BattleWeather = "clear" | "rain" | "sandstorm" | "night";
export type PlayerRace = "human" | "elf" | "dwarf" | "beastkin";
export type EnemyTag =
  | "BEAST"
  | "SLIME"
  | "PLANT"
  | "INSECT"
  | "ELEMENTAL"
  | "CONSTRUCT"
  | "HUMANOID"
  | "UNDEAD"
  | "DEMON"
  | "HOLY"
  | "AQUATIC"
  | "FIRE"
  | "DRAGON";
export type EnemyAi =
  | "pack"
  | "aggressive"
  | "defensive"
  | "support"
  | "opportunist"
  | "kiting"
  | "guardian"
  | "leader";
export type EnemyRank = "normal" | "elite" | "mini-boss" | "boss";
export type BattleObjective = "rout" | "seize" | "survive" | "defeat-boss";

export interface GridPosition {
  x: number;
  y: number;
}

export interface PlayerUnit {
  id: string;
  name: string;
  race: PlayerRace;
  classId: string;
  className: string;
  promotion?: UnitPromotion;
  level: number;
  position: GridPosition;
  equipmentAttackBonus?: number;
  equipmentDefenseBonus?: number;
  equipmentMagicBonus?: number;
  equipmentFaithPowerBonus?: number;
  equipmentMagicResistanceBonus?: number;
  equipmentAccuracyBonus?: number;
  equipmentCritRateBonus?: number;
  equipmentEvasionBonus?: number;
  equipmentPassiveIds?: string[];
  moraleDamageBonus?: number;
  moraleDefenseBonus?: number;
}

export interface EnemyUnit {
  id: string;
  typeId?: string;
  name: string;
  role: string;
  glyph: string;
  tag: EnemyTag;
  ai: EnemyAi;
  position: GridPosition;
  rank?: EnemyRank;
  weaknesses?: string[];
  statOverrides?: {
    maxHp?: number;
    offense?: number;
    defense?: number;
    magicRes?: number;
    speed?: number;
  };
  activationRadius?: number;
  activationTurn?: number;
}

export interface EnemyWave {
  turn: number;
  enemies: EnemyUnit[];
}

export interface ChapterMap {
  id: string;
  region?: GuildRegion;
  title: string;
  level: number;
  width: number;
  height: number;
  objective: string;
  objectiveType?: BattleObjective;
  objectivePosition?: GridPosition;
  objectiveTargetId?: string;
  surviveTurns?: number;
  turnLimit?: number;
  fog?: boolean;
  weather?: BattleWeather;
  ambushStart?: boolean;
  deploymentTiles: number;
  grid: string[];
  playerUnits: PlayerUnit[];
  enemies: EnemyUnit[];
  waves?: EnemyWave[];
  testLoadout?: Record<string, string[]>;
}

const TERRAIN_CODES: ReadonlySet<string> = new Set([".", "F", "R", "f", "#", "M", "P"]);
const PLAYER_RACES: ReadonlySet<string> = new Set([
  "human",
  "elf",
  "dwarf",
  "beastkin",
]);
const ENEMY_TAGS: ReadonlySet<string> = new Set([
  "BEAST",
  "SLIME",
  "PLANT",
  "INSECT",
  "ELEMENTAL",
  "CONSTRUCT",
  "HUMANOID",
  "UNDEAD",
  "DEMON",
  "HOLY",
  "AQUATIC",
  "FIRE",
  "DRAGON",
]);
const ENEMY_AI: ReadonlySet<string> = new Set([
  "pack",
  "aggressive",
  "defensive",
  "support",
  "opportunist",
  "kiting",
  "guardian",
  "leader",
]);
const ENEMY_RANKS: ReadonlySet<string> = new Set([
  "normal",
  "elite",
  "mini-boss",
  "boss",
]);
const BATTLE_OBJECTIVES: ReadonlySet<string> = new Set([
  "rout",
  "seize",
  "survive",
  "defeat-boss",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPosition(value: unknown): value is GridPosition {
  return (
    isRecord(value) &&
    typeof value.x === "number" &&
    Number.isInteger(value.x) &&
    typeof value.y === "number" &&
    Number.isInteger(value.y)
  );
}

function isPlayerUnit(value: unknown): value is PlayerUnit {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    (value.region === undefined || isGuildRegion(value.region)) &&
    typeof value.name === "string" &&
    typeof value.race === "string" &&
    PLAYER_RACES.has(value.race) &&
    typeof value.classId === "string" &&
    typeof value.className === "string" &&
    typeof value.level === "number" &&
    Number.isInteger(value.level) &&
    (value.equipmentPassiveIds === undefined ||
      (Array.isArray(value.equipmentPassiveIds) &&
        value.equipmentPassiveIds.every((passiveId) => typeof passiveId === "string"))) &&
    isPosition(value.position)
  );
}

function isEnemyUnit(value: unknown): value is EnemyUnit {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.role === "string" &&
    typeof value.glyph === "string" &&
    typeof value.tag === "string" &&
    ENEMY_TAGS.has(value.tag) &&
    typeof value.ai === "string" &&
    ENEMY_AI.has(value.ai) &&
    isPosition(value.position) &&
    (value.typeId === undefined || typeof value.typeId === "string") &&
    (value.rank === undefined ||
      (typeof value.rank === "string" && ENEMY_RANKS.has(value.rank))) &&
    (value.weaknesses === undefined ||
      (Array.isArray(value.weaknesses) &&
        value.weaknesses.every((weakness) => typeof weakness === "string"))) &&
    (value.statOverrides === undefined ||
      (isRecord(value.statOverrides) &&
        Object.entries(value.statOverrides).every(
          ([key, stat]) =>
            ["maxHp", "offense", "defense", "magicRes", "speed"].includes(key) &&
            typeof stat === "number" &&
            Number.isFinite(stat) &&
            stat > 0,
        ))) &&
    (value.activationRadius === undefined ||
      (typeof value.activationRadius === "number" &&
        Number.isInteger(value.activationRadius) &&
        value.activationRadius >= 0)) &&
    (value.activationTurn === undefined ||
      (typeof value.activationTurn === "number" &&
        Number.isInteger(value.activationTurn) &&
        value.activationTurn > 0))
  );
}

function isEnemyWave(value: unknown): value is EnemyWave {
  return (
    isRecord(value) &&
    typeof value.turn === "number" &&
    Number.isInteger(value.turn) &&
    value.turn > 0 &&
    Array.isArray(value.enemies) &&
    value.enemies.every(isEnemyUnit)
  );
}

function isChapterMap(value: unknown): value is ChapterMap {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.level === "number" &&
    Number.isInteger(value.level) &&
    typeof value.width === "number" &&
    Number.isInteger(value.width) &&
    typeof value.height === "number" &&
    Number.isInteger(value.height) &&
    typeof value.objective === "string" &&
    (value.objectiveType === undefined ||
      (typeof value.objectiveType === "string" &&
        BATTLE_OBJECTIVES.has(value.objectiveType))) &&
    (value.objectivePosition === undefined || isPosition(value.objectivePosition)) &&
    (value.objectiveTargetId === undefined ||
      typeof value.objectiveTargetId === "string") &&
    (value.surviveTurns === undefined ||
      (typeof value.surviveTurns === "number" &&
        Number.isInteger(value.surviveTurns) &&
        value.surviveTurns > 0)) &&
    (value.turnLimit === undefined ||
      (typeof value.turnLimit === "number" &&
        Number.isInteger(value.turnLimit) &&
        value.turnLimit > 0)) &&
    (value.fog === undefined || typeof value.fog === "boolean") &&
    (value.ambushStart === undefined || typeof value.ambushStart === "boolean") &&
    typeof value.deploymentTiles === "number" &&
    Number.isInteger(value.deploymentTiles) &&
    Array.isArray(value.grid) &&
    value.grid.every((row) => typeof row === "string") &&
    Array.isArray(value.playerUnits) &&
    value.playerUnits.every(isPlayerUnit) &&
    Array.isArray(value.enemies) &&
    value.enemies.every(isEnemyUnit) &&
    (value.waves === undefined ||
      (Array.isArray(value.waves) && value.waves.every(isEnemyWave))) &&
    (value.testLoadout === undefined ||
      (isRecord(value.testLoadout) &&
        Object.values(value.testLoadout).every(
          (skills) =>
            Array.isArray(skills) &&
            skills.every((skill) => typeof skill === "string"),
        )))
  );
}

function assertInBounds(
  map: ChapterMap,
  position: GridPosition,
  unitId: string,
): void {
  if (
    position.x < 0 ||
    position.x >= map.width ||
    position.y < 0 ||
    position.y >= map.height
  ) {
    throw new Error(`Unit "${unitId}" is outside map "${map.id}".`);
  }
}

export function parseChapterMap(value: unknown): ChapterMap {
  if (!isChapterMap(value)) {
    throw new Error("Chapter map data does not match the required structure.");
  }
  if (value.width < 1 || value.height < 1) {
    throw new Error(`Map "${value.id}" must have positive dimensions.`);
  }
  if (value.grid.length !== value.height) {
    throw new Error(
      `Map "${value.id}" has ${value.grid.length} rows; expected ${value.height}.`,
    );
  }

  let deploymentCount = 0;
  for (const [y, row] of value.grid.entries()) {
    if (row.length !== value.width) {
      throw new Error(
        `Map "${value.id}" row ${y} has width ${row.length}; expected ${value.width}.`,
      );
    }
    for (const code of row) {
      if (!TERRAIN_CODES.has(code as TerrainCode)) {
        throw new Error(`Map "${value.id}" contains unknown terrain "${code}".`);
      }
      if (code === "P") {
        deploymentCount += 1;
      }
    }
  }
  if (deploymentCount !== value.deploymentTiles) {
    throw new Error(
      `Map "${value.id}" declares ${value.deploymentTiles} deployment tiles but contains ${deploymentCount}.`,
    );
  }
  const allEnemies = [
    ...value.enemies,
    ...(value.waves ?? []).flatMap((wave) => wave.enemies),
  ];
  const objectiveType = value.objectiveType ?? "rout";
  if (objectiveType === "seize" && !value.objectivePosition) {
    throw new Error(`Map "${value.id}" requires an objective tile for Seize.`);
  }
  if (objectiveType === "survive" && !value.surviveTurns) {
    throw new Error(`Map "${value.id}" requires a survive turn count.`);
  }
  if (objectiveType === "defeat-boss" && !value.objectiveTargetId) {
    throw new Error(`Map "${value.id}" requires a boss target id.`);
  }
  if (value.objectivePosition) {
    assertInBounds(value, value.objectivePosition, "objective");
    if (["#", "M"].includes(value.grid[value.objectivePosition.y]?.[value.objectivePosition.x] ?? "")) {
      throw new Error(`Map "${value.id}" objective tile cannot be impassable.`);
    }
  }
  const enemyIds = new Set<string>();
  for (const enemy of allEnemies) {
    if (enemyIds.has(enemy.id)) {
      throw new Error(`Duplicate enemy id "${enemy.id}" on map "${value.id}".`);
    }
    enemyIds.add(enemy.id);
  }

  const occupied = new Set<string>();
  for (const unit of value.playerUnits) {
    assertInBounds(value, unit.position, unit.id);
    const tile = value.grid[unit.position.y]?.[unit.position.x];
    if (tile !== "P") {
      throw new Error(`Player "${unit.id}" must start on a deployment tile.`);
    }
    const key = `${unit.position.x},${unit.position.y}`;
    if (occupied.has(key)) {
      throw new Error(`Multiple units occupy tile ${key} on map "${value.id}".`);
    }
    occupied.add(key);
  }
  for (const enemy of value.enemies) {
    assertInBounds(value, enemy.position, enemy.id);
    const tile = value.grid[enemy.position.y]?.[enemy.position.x];
    if (tile === "#" || tile === "M" || tile === "P") {
      throw new Error(`Enemy "${enemy.id}" cannot start on terrain "${tile}".`);
    }
    const key = `${enemy.position.x},${enemy.position.y}`;
    if (occupied.has(key)) {
      throw new Error(`Multiple units occupy tile ${key} on map "${value.id}".`);
    }
    occupied.add(key);
  }
  for (const wave of value.waves ?? []) {
    for (const enemy of wave.enemies) {
      assertInBounds(value, enemy.position, enemy.id);
      const terrain = value.grid[enemy.position.y]?.[enemy.position.x];
      if (terrain === "#" || terrain === "M" || terrain === "P") {
        throw new Error(`Enemy "${enemy.id}" cannot spawn on its map's blocked terrain.`);
      }
    }
  }
  if (
    objectiveType === "defeat-boss" &&
    !allEnemies.some((enemy) => enemy.id === value.objectiveTargetId)
  ) {
    throw new Error(`Map "${value.id}" references a boss that does not exist.`);
  }

  return value;
}
