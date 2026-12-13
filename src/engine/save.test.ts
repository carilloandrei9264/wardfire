import { describe, expect, it } from "vitest";
import chapterOneData from "../data/ch01.json";
import chapterThreeData from "../data/ch03.json";
import { createSliceBattleState } from "./slice-battle";
import { parseChapterMap } from "./map";
import { parseSavedBattle } from "./save";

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

  it("fills M3 state defaults when loading a legacy Chapter 1 save", () => {
    const state = createSliceBattleState(chapterOne);
    const legacyState = {
      ...state,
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
