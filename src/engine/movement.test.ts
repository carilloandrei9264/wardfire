import { describe, expect, it } from "vitest";
import { getTerrainMovementCost } from "./combat";
import { findReachableTiles } from "./movement";
import type { ChapterMap, GridPosition } from "./map";

function createMap(rows: string[]): ChapterMap {
  return {
    id: "test",
    title: "Test",
    level: 1,
    width: rows[0]?.length ?? 0,
    height: rows.length,
    objective: "Rout all enemies",
    deploymentTiles: 0,
    grid: rows,
    playerUnits: [],
    enemies: [],
  };
}

function hasTile(tiles: readonly { position: GridPosition }[], x: number, y: number) {
  return tiles.some((tile) => tile.position.x === x && tile.position.y === y);
}

describe("terrain-aware movement", () => {
  it("uses documented terrain costs and blocks walls", () => {
    expect(getTerrainMovementCost(".")).toBe(1);
    expect(getTerrainMovementCost("P")).toBe(1);
    expect(getTerrainMovementCost("F")).toBe(2);
    expect(getTerrainMovementCost("R")).toBe(2);
    expect(getTerrainMovementCost("f")).toBe(1);
    expect(getTerrainMovementCost("#")).toBeNull();
  });

  it("uses orthogonal weighted paths, allows passing allies, and blocks enemies", () => {
    const map = createMap([".....", "#####", "#####"]);
    const unit = { id: "bran", movement: 10, position: { x: 0, y: 0 } };
    const otherPlayers = [
      unit,
      { id: "lirael", movement: 5, position: { x: 1, y: 0 } },
    ];
    const enemies = [
      { id: "wolf", movement: 5, position: { x: 3, y: 0 } },
    ];
    const reachable = findReachableTiles(map, unit, otherPlayers, enemies);

    expect(hasTile(reachable, 1, 0)).toBe(false);
    expect(hasTile(reachable, 2, 0)).toBe(true);
    expect(hasTile(reachable, 3, 0)).toBe(false);
    expect(hasTile(reachable, 4, 0)).toBe(false);
    expect(reachable.find((tile) => tile.position.x === 2)?.path).toEqual([
      { x: 1, y: 0 },
      { x: 2, y: 0 },
    ]);
  });

  it("spends extra movement on forest and does not enter impassable terrain", () => {
    const map = createMap([".....", ".#F..", "....."]);
    const unit = { id: "test-unit", movement: 2, position: { x: 0, y: 1 } };
    const reachable = findReachableTiles(map, unit, [unit], []);

    expect(hasTile(reachable, 2, 1)).toBe(false);
    expect(hasTile(reachable, 1, 1)).toBe(false);
    expect(hasTile(reachable, 0, 0)).toBe(true);
  });
});
