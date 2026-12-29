import { describe, expect, it } from "vitest";
import chapterOneData from "../data/ch01.json";
import chapterThreeData from "../data/ch03.json";
import { createSliceBattleState } from "./slice-battle";
import { parseChapterMap } from "./map";
import { parseGuildState, parseSavedBattle } from "./save";
import { completeGuildBattle, createGuildState, type GuildUnit } from "./guild";

const chapterOne = parseChapterMap(chapterOneData);
const chapterThree = parseChapterMap(chapterThreeData);

describe("battle save records", () => {
  it("starts a campaign battle with the guild inventory and player progression", () => {
    const state = createSliceBattleState(chapterOne, {
      inventory: { potion: 7 },
      gold: 90,
      experienceByUnit: { bran: 25 },
    });

    expect(state.inventory).toEqual({ potion: 7 });
    expect(state.gold).toBe(90);
    expect(state.usesGuildInventory).toBe(true);
    expect(state.players.find((player) => player.id === "bran")?.experience).toBe(25);
  });

  it("round-trips the custom guild identity and validates generated recruit traits", () => {
    const starterRoster: GuildUnit[] = chapterOne.playerUnits.map((unit) => ({
      id: unit.id,
      name: unit.name,
      race: unit.race,
      classId: unit.classId,
      className: unit.className,
      level: unit.level,
      experience: 0,
      masteryPoints: 0,
      subclass: "Caretaker",
      state: "idle",
      equipment: [],
    }));
    const leader: GuildUnit = {
      ...starterRoster[0]!,
      id: "guild-leader",
      name: "Aster",
      personalityTrait: "Steadfast",
      backgroundTrait: "Lucky",
    };
    const guild = createGuildState([...starterRoster, leader], {
      guildName: "Dawnward",
      leaderId: leader.id,
    });
    const parsed = parseGuildState(guild);
    expect(parsed.guildName).toBe("Dawnward");
    expect(parsed.leaderId).toBe(leader.id);
    expect(parsed.roster.find((unit) => unit.id === leader.id)).toMatchObject({
      personalityTrait: "Steadfast",
      backgroundTrait: "Lucky",
    });
    expect(() => parseGuildState({
      ...guild,
      roster: guild.roster.map((unit) =>
        unit.id === leader.id ? { ...unit, personalityTrait: "Unlisted" } : unit,
      ),
    })).toThrow("invalid traits");
  });

  it("carries packed supplies, gold, and XP into battle while preserving Guild storage", () => {
    const roster: GuildUnit[] = chapterOne.playerUnits.map((unit, index) => ({
      id: unit.id,
      name: unit.name,
      race: unit.race,
      classId: unit.classId,
      className: unit.className,
      level: unit.level,
      experience: 0,
      masteryPoints: 0,
      subclass: ["Blacksmith", "Scout", "Herbalist", "Alchemist"][index] ?? "Caretaker",
      state: "idle",
      equipment: [],
    }));
    const guildBefore = createGuildState(roster);
    const firstBattle = createSliceBattleState(chapterOne, {
      inventory: guildBefore.carriedSupplies,
      gold: guildBefore.gold,
      experienceByUnit: Object.fromEntries(
        guildBefore.roster.map((unit) => [unit.id, unit.experience]),
      ),
    });
    const battleInventory = { ...firstBattle.inventory, potion: 2 };
    const guildAfter = completeGuildBattle(guildBefore, firstBattle.battleId, {
      victory: true,
      gold: 125,
      carriedSupplies: battleInventory,
      playerProgress: [{ id: "bran", level: 4, experience: 15 }],
    });
    const nextBattle = createSliceBattleState(chapterOne, {
      inventory: guildAfter.carriedSupplies,
      gold: guildAfter.gold,
      experienceByUnit: Object.fromEntries(
        guildAfter.roster.map((unit) => [unit.id, unit.experience]),
      ),
    });

    expect(nextBattle.usesGuildInventory).toBe(true);
    expect(nextBattle.inventory.potion).toBe(2);
    expect(guildAfter.inventory.potion).toBe(guildBefore.inventory.potion);
    expect(nextBattle.gold).toBe(375);
    expect(nextBattle.players.find((player) => player.id === "bran")?.experience).toBe(15);
  });

  it("accepts a current-version battle save", () => {
    const state = createSliceBattleState(chapterOne);
    const saved = parseSavedBattle({
      key: "chapter-1",
      schemaVersion: 1,
      savedAt: 123,
      state,
    });

    expect(saved).toEqual({ state, savedAt: 123 });
  });

  it("uses isolated save keys for each standalone chapter", () => {
    const state = createSliceBattleState(chapterThree);
    const saved = parseSavedBattle({
      key: "chapter-ch03",
      schemaVersion: 1,
      savedAt: 456,
      state,
    }, "ch03");

    expect(saved.state.chapterId).toBe("ch03");
  });

  it("keeps the same chapter isolated across campaign save slots", () => {
    const state = createSliceBattleState(chapterThree);
    const record = {
      key: "slot-2:chapter-ch03",
      schemaVersion: 1,
      savedAt: 456,
      state,
    };

    expect(parseSavedBattle(record, "ch03", "slot-2").state.chapterId).toBe("ch03");
    expect(() => parseSavedBattle(record, "ch03", "slot-1")).toThrow("invalid or uses an unsupported version");
  });

  it("fills M3 state defaults when loading a legacy Chapter 1 save", () => {
    const state = createSliceBattleState(chapterOne);
    const legacyState = {
      ...state,
      players: state.players.map(({ counterStance: _counterStance, ...player }) => player),
      enemies: state.enemies.map(({ counterStance: _counterStance, ...enemy }) => enemy),
      turnLimit: undefined,
      battleId: undefined,
      usesGuildInventory: undefined,
    };
    const saved = parseSavedBattle({
      key: "chapter-1",
      schemaVersion: 1,
      savedAt: 789,
      state: legacyState,
    });

    expect(saved.state.turnLimit).toBeNull();
    expect(saved.state.battleId).toBe("battle-ch01-789");
    expect(saved.state.usesGuildInventory).toBe(false);
    expect(saved.state.weather).toBe("clear");
    expect(saved.state.players.every((player) => !player.counterStance)).toBe(true);
  });

  it("rejects unsupported saved weather", () => {
    expect(() => parseSavedBattle({
      key: "chapter-1",
      schemaVersion: 1,
      savedAt: 123,
      state: { ...createSliceBattleState(chapterOne), weather: "hail" },
    })).toThrow("unsupported weather");
  });

  it("rejects malformed or unsupported save records", () => {
    expect(() => parseSavedBattle(null)).toThrow("record is malformed");
    expect(() =>
      parseSavedBattle({
        key: "chapter-1",
        schemaVersion: 2,
        savedAt: 123,
        state: createSliceBattleState(chapterOne),
      }),
    ).toThrow("invalid or uses an unsupported version");
  });

  it("rejects records whose state is not a battle state", () => {
    expect(() =>
      parseSavedBattle({
        key: "chapter-1",
        schemaVersion: 1,
        savedAt: 123,
        state: { schemaVersion: 1, turn: 1, phase: "player", players: [], enemies: [] },
      }),
    ).toThrow("invalid or uses an unsupported version");
  });
});
