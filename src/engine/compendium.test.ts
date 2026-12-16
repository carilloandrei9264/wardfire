import { describe, expect, it } from "vitest";
import chapterOneData from "../data/ch01.json";
import chapterTwoData from "../data/ch02.json";
import { PLAYER_CLASSES, GUILD_SUBCLASSES } from "./character-catalog";
import {
  getBestiaryEntryId,
  getCompendiumBestiary,
  getCompendiumClasses,
  getCompendiumEquipment,
  getCompendiumSubclasses,
  getDefeatedBestiaryEntryIds,
  formatCompendiumNumber,
} from "./compendium";
import {
  emptyCompendiumDiscoveries,
  mergeCompendiumDiscoveries,
  parseCompendiumDiscoveries,
} from "./compendium-state";
import { parseChapterMap } from "./map";

describe("global compendium discoveries", () => {
  it("merges discoveries without duplicating entries", () => {
    const current = {
      ...emptyCompendiumDiscoveries(),
      classes: ["warrior"],
      equipment: ["iron_sword"],
    };
    const merged = mergeCompendiumDiscoveries(current, {
      classes: ["warrior", "priest"],
      equipment: ["iron_sword"],
      bestiary: ["forest-wolf"],
    });

    expect(merged.classes).toEqual(["warrior", "priest"]);
    expect(merged.equipment).toEqual(["iron_sword"]);
    expect(merged.bestiary).toEqual(["forest-wolf"]);
  });

  it("validates and deduplicates persisted discovery data", () => {
    expect(parseCompendiumDiscoveries({
      version: 1,
      bestiary: ["forest-wolf", "forest-wolf"],
      classes: [],
      subclasses: [],
      skills: [],
      equipment: [],
    }).bestiary).toEqual(["forest-wolf"]);
    expect(() => parseCompendiumDiscoveries({ version: 2 })).toThrow();
    expect(() => parseCompendiumDiscoveries({
      version: 1,
      bestiary: [1],
      classes: [],
      subclasses: [],
      skills: [],
      equipment: [],
    })).toThrow();
  });
});

describe("compendium catalogs", () => {
  it("rounds displayed numeric values to at most two decimal places", () => {
    expect(formatCompendiumNumber(15.200000000000001)).toBe("15.2");
    expect(formatCompendiumNumber(1.236)).toBe("1.24");
  });

  it("builds a level-one combat reference and promotion paths for every base class", () => {
    const classes = getCompendiumClasses();

    expect(classes.map(({ id }) => id)).toEqual(PLAYER_CLASSES.map(({ id }) => id));
    expect(classes.every(({ stats }) => stats.maxHp > 0 && stats.movement > 0)).toBe(true);
    expect(classes.every(({ promotions }) => promotions.length > 0)).toBe(true);
  });

  it("includes subclass recipes and equipment stats from guild data", () => {
    const subclasses = getCompendiumSubclasses();
    const equipment = getCompendiumEquipment();

    expect(subclasses).toHaveLength(GUILD_SUBCLASSES.length);
    expect(subclasses.find(({ id }) => id === "blacksmith")?.recipes.length).toBeGreaterThan(0);
    expect(equipment.length).toBeGreaterThan(0);
    expect(equipment.find(({ id }) => id === "knights_claymore")?.passiveDescription).toBeTruthy();
  });

  it("indexes normal and wave enemies once, with their battle data and drops", () => {
    const maps = [
      parseChapterMap(chapterOneData),
      parseChapterMap(chapterTwoData),
    ];
    const entries = getCompendiumBestiary(maps);
    const wolf = entries.find(({ name }) => name === "Forest Wolf");
    const waveEnemyNames = maps.flatMap((map) => map.waves ?? [])
      .flatMap((wave) => wave.enemies.map((enemy) => enemy.name));

    expect(entries.length).toBeGreaterThan(0);
    expect(new Set(entries.map(({ id }) => id)).size).toBe(entries.length);
    expect(waveEnemyNames.every((name) => entries.some((entry) => entry.name === name))).toBe(true);
    expect(wolf?.stats.maxHp).toBeGreaterThan(0);
    expect(wolf?.abilities.length).toBeGreaterThan(0);
    expect(wolf?.drops).toBeDefined();
    expect(getBestiaryEntryId({ id: "wolf-1", name: "Forest Wolf" }))
      .toBe(getBestiaryEntryId({ id: "wolf-2", typeId: "wolf", name: "Forest Wolf" }));
    expect(getDefeatedBestiaryEntryIds([
      { id: "wolf-1", name: "Forest Wolf", defeated: false },
      { id: "wolf-2", typeId: "wolf", name: "Forest Wolf", defeated: true },
    ])).toEqual(["wolf"]);
  });
});
