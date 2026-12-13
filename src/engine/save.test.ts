import { describe, expect, it } from "vitest";
import chapterOneData from "../data/ch01.json";
import { createSliceBattleState } from "./slice-battle";
import { parseChapterMap } from "./map";
import { parseSavedBattle } from "./save";

const chapterOne = parseChapterMap(chapterOneData);

describe("battle save records", () => {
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
