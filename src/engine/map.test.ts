import { describe, expect, it } from "vitest";
import chapterOneData from "../data/ch01.json";
import chapterThreeData from "../data/ch03.json";
import chapterSixData from "../data/ch06.json";
import chapterSevenData from "../data/ch07.json";
import chapterEightData from "../data/ch08.json";
import mechanicsLabData from "../data/m3-mechanics-lab.json";
import { parseChapterMap } from "./map";

describe("Chapter 1 map data", () => {
  it("accepts the expanded 24 by 12 map and its placements", () => {
    const map = parseChapterMap(chapterOneData);

    expect([map.width, map.height]).toEqual([24, 12]);
    expect(map.playerUnits).toHaveLength(4);
    expect(map.enemies).toHaveLength(6);
    expect(map.grid.join("").split("P")).toHaveLength(9);
    expect(map.grid).toEqual([
      "..FF....FF......FF..F...",
      ".FFF......FF...F....R...",
      "..F......R...F...R......",
      ".....RR.......RR....F...",
      "##..R....F....#....F....",
      "....FF.....#....FF..##..",
      "PP..FF..f.......F.......",
      "PPP.....F.......R...F...",
      "PPP..............FF.....",
      "....F...R......F....F...",
      "...RR....F....RR....F...",
      "F....##.........FF..f...",
    ]);
    expect(map.enemies.map(({ position }) => [position.x, position.y])).toEqual([
      [8, 1],
      [19, 2],
      [17, 3],
      [21, 3],
      [20, 4],
      [22, 5],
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

  it("validates the M3 chapters and the isolated mechanics test map", () => {
    const chapterThree = parseChapterMap(chapterThreeData);
    const chapterSix = parseChapterMap(chapterSixData);
    const chapterSeven = parseChapterMap(chapterSevenData);
    const chapterEight = parseChapterMap(chapterEightData);
    const mechanicsLab = parseChapterMap(mechanicsLabData);

    expect(chapterThree).toMatchObject({
      objectiveType: "seize",
      turnLimit: 15,
    });
    expect(chapterSix).toMatchObject({
      objectiveType: "survive",
      surviveTurns: 8,
      fog: true,
      ambushStart: true,
    });
    expect(chapterSix.waves?.map((wave) => wave.turn)).toEqual([3, 5]);
    expect(chapterSeven).toMatchObject({
      objectiveType: "defeat-boss",
      objectiveTargetId: "thornheart-guardian",
    });
    expect(chapterEight).toMatchObject({
      width: 18,
      height: 13,
      objectiveType: "defeat-boss",
      objectiveTargetId: "elder-treant",
      waves: [{ turn: 3 }, { turn: 6 }],
    });
    expect(chapterEight.enemies.find(({ id }) => id === "elder-treant"))
      .toMatchObject({
        rank: "boss",
        statOverrides: {
          maxHp: 1322,
          offense: 50,
          defense: 64,
          magicRes: 34,
          speed: 7,
        },
        activationRadius: 6,
        activationTurn: 3,
      });
    expect(mechanicsLab.testLoadout?.tobias).toContain("inferno_cataclysm");
  });
});

describe("Mountain terrain", () => {
  it("accepts M as blocked authored map terrain", () => {
    const map = parseChapterMap(mechanicsLabData);
    const mountainMap = {
      ...map,
      grid: map.grid.map((row) => row.replace(/#/g, "M")),
    };

    expect(parseChapterMap({ ...mechanicsLabData, grid: mountainMap.grid }).grid.join(""))
      .toContain("M");
  });
});
