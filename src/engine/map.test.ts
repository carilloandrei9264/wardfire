import { describe, expect, it } from "vitest";
import chapterOneData from "../data/ch01.json";
import { parseChapterMap } from "./map";

describe("Chapter 1 map data", () => {
  it("accepts the documented 12 by 9 map and its placements", () => {
    const map = parseChapterMap(chapterOneData);

    expect([map.width, map.height]).toEqual([12, 9]);
    expect(map.playerUnits).toHaveLength(4);
    expect(map.enemies).toHaveLength(6);
    expect(map.grid.join("").split("P")).toHaveLength(9);
    expect(map.grid).toEqual([
      "..FF....FF..",
      ".FFF......FF",
      "..F......R..",
      ".....RR.....",
      "##..R....F..",
      "....FF.....#",
      "PP..FF..f...",
      "PPP.....F...",
      "PPP.........",
    ]);
    expect(map.enemies.map(({ position }) => [position.x, position.y])).toEqual([
      [8, 1],
      [9, 2],
      [7, 3],
      [9, 3],
      [10, 4],
      [10, 5],
    ]);
  });

  it("rejects a row whose width disagrees with the map", () => {
    const invalidMap = {
      ...chapterOneData,
      grid: ["short", ...chapterOneData.grid.slice(1)],
    };

    expect(() => parseChapterMap(invalidMap)).toThrow(/row 0 has width 5/);
  });

  it("rejects units placed on the same tile", () => {
    const [firstUnit, secondUnit, ...remainingUnits] = chapterOneData.playerUnits;
    const invalidMap = {
      ...chapterOneData,
      playerUnits: [
        firstUnit,
        { ...secondUnit, position: firstUnit.position },
        ...remainingUnits,
      ],
    };

    expect(() => parseChapterMap(invalidMap)).toThrow(/Multiple units occupy/);
  });
});
