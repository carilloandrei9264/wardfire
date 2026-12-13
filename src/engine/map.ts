export type TerrainCode = "." | "F" | "R" | "f" | "#" | "P";
export type PlayerRace = "human" | "elf" | "dwarf" | "beastkin";
export type EnemyTag = "BEAST" | "SLIME";
export type EnemyAi = "pack" | "aggressive";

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
  level: number;
  position: GridPosition;
}

export interface EnemyUnit {
  id: string;
  name: string;
  role: string;
  glyph: string;
  tag: EnemyTag;
  ai: EnemyAi;
  position: GridPosition;
}

export interface ChapterMap {
  id: string;
  title: string;
  level: number;
  width: number;
  height: number;
  objective: string;
  deploymentTiles: number;
  grid: string[];
  playerUnits: PlayerUnit[];
  enemies: EnemyUnit[];
}

const TERRAIN_CODES: ReadonlySet<string> = new Set([".", "F", "R", "f", "#", "P"]);
const PLAYER_RACES: ReadonlySet<string> = new Set([
  "human",
  "elf",
  "dwarf",
  "beastkin",
]);
const ENEMY_TAGS: ReadonlySet<string> = new Set(["BEAST", "SLIME"]);
const ENEMY_AI: ReadonlySet<string> = new Set(["pack", "aggressive"]);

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
    typeof value.name === "string" &&
    typeof value.race === "string" &&
    PLAYER_RACES.has(value.race) &&
    typeof value.classId === "string" &&
    typeof value.className === "string" &&
    typeof value.level === "number" &&
    Number.isInteger(value.level) &&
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
    isPosition(value.position)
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
    typeof value.deploymentTiles === "number" &&
    Number.isInteger(value.deploymentTiles) &&
    Array.isArray(value.grid) &&
    value.grid.every((row) => typeof row === "string") &&
    Array.isArray(value.playerUnits) &&
    value.playerUnits.every(isPlayerUnit) &&
    Array.isArray(value.enemies) &&
    value.enemies.every(isEnemyUnit)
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
    if (tile === "#" || tile === "P") {
      throw new Error(`Enemy "${enemy.id}" cannot start on terrain "${tile}".`);
    }
    const key = `${enemy.position.x},${enemy.position.y}`;
    if (occupied.has(key)) {
      throw new Error(`Multiple units occupy tile ${key} on map "${value.id}".`);
    }
    occupied.add(key);
  }

  return value;
}
