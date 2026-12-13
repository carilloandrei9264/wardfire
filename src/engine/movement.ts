import { getTerrainMovementCost } from "./combat";
import type { ChapterMap, GridPosition } from "./map";

export interface MovableUnit {
  id: string;
  movement: number;
  position: GridPosition;
}

export interface ReachableTile {
  position: GridPosition;
  cost: number;
  path: GridPosition[];
}

interface SearchNode extends ReachableTile {}

const DIRECTIONS: readonly GridPosition[] = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
];

function positionKey(position: GridPosition): string {
  return `${position.x},${position.y}`;
}

function isWithinMap(map: ChapterMap, position: GridPosition): boolean {
  return (
    position.x >= 0 &&
    position.x < map.width &&
    position.y >= 0 &&
    position.y < map.height
  );
}

export function findReachableTiles(
  map: ChapterMap,
  unit: MovableUnit,
  playerUnits: readonly MovableUnit[],
  enemyUnits: readonly MovableUnit[],
): ReachableTile[] {
  if (unit.movement <= 0) {
    return [];
  }

  const startKey = positionKey(unit.position);
  const otherPlayerTiles = new Set(
    playerUnits
      .filter((other) => other.id !== unit.id)
      .map((other) => positionKey(other.position)),
  );
  const enemyTiles = new Set(enemyUnits.map((enemy) => positionKey(enemy.position)));
  const bestCost = new Map<string, number>([[startKey, 0]]);
  const bestPath = new Map<string, GridPosition[]>([[startKey, []]]);
  const frontier: SearchNode[] = [
    { position: unit.position, cost: 0, path: [] },
  ];

  while (frontier.length > 0) {
    frontier.sort((first, second) => first.cost - second.cost);
    const current = frontier.shift();
    if (!current) {
      break;
    }

    const currentKey = positionKey(current.position);
    if (bestCost.get(currentKey) !== current.cost) {
      continue;
    }

    for (const direction of DIRECTIONS) {
      const position = {
        x: current.position.x + direction.x,
        y: current.position.y + direction.y,
      };
      if (!isWithinMap(map, position)) {
        continue;
      }

      const key = positionKey(position);
      if (enemyTiles.has(key)) {
        continue;
      }
      const terrainCode = map.grid[position.y]?.[position.x];
      if (!terrainCode) {
        throw new Error(`Map "${map.id}" has no terrain at ${key}.`);
      }
      const terrainCost = getTerrainMovementCost(terrainCode);
      if (terrainCost === null) {
        continue;
      }

      const cost = current.cost + terrainCost;
      if (cost > unit.movement || cost >= (bestCost.get(key) ?? Infinity)) {
        continue;
      }
      const path = [...current.path, position];
      bestCost.set(key, cost);
      bestPath.set(key, path);
      frontier.push({ position, cost, path });
    }
  }

  return [...bestCost.entries()]
    .filter(([key, cost]) => key !== startKey && !otherPlayerTiles.has(key) && cost > 0)
    .map(([key, cost]) => {
      const [x, y] = key.split(",").map(Number);
      const path = bestPath.get(key);
      if (!path) {
        throw new Error(`Movement search lost the path to tile ${key}.`);
      }
      return { position: { x, y }, cost, path };
    })
    .sort(
      (first, second) =>
        first.position.y - second.position.y ||
        first.position.x - second.position.x,
    );
}
