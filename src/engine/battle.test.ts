import { describe, expect, it } from "vitest";
import chapterOneData from "../data/ch01.json";
import {
  beginNextPlayerPhase,
  createBattleState,
  getReachableTiles,
  movePlayerUnit,
  resolvePlayerBasicAttack,
} from "./battle";
import { parseChapterMap } from "./map";

const chapterOne = parseChapterMap(chapterOneData);

describe("Chapter 1 player phase", () => {
  it("allows all four recruits to move but limits M1 attacks to weapon users", () => {
    const state = createBattleState(chapterOne);

    for (const unit of state.playerUnits) {
      expect(getReachableTiles(state, chapterOne, unit.id).length).toBeGreaterThan(0);
    }
    expect(
      state.playerUnits
        .filter((unit) => unit.classId === "priest" || unit.classId === "fire_mage")
        .every((unit) => unit.basicAttack === null),
    ).toBe(true);
  });

  it("moves through an ally, charges terrain cost, and allows one move per turn", () => {
    const state = createBattleState(chapterOne);
    const result = movePlayerUnit(state, chapterOne, "bran", { x: 2, y: 6 });
    const bran = result.state.playerUnits.find((unit) => unit.id === "bran");

    expect(result.path).toEqual([
      { x: 1, y: 6 },
      { x: 2, y: 6 },
    ]);
    expect(result.movementCost).toBe(2);
    expect(bran?.position).toEqual({ x: 2, y: 6 });
    expect(bran?.hasMoved).toBe(true);
    expect(() =>
      movePlayerUnit(result.state, chapterOne, "bran", { x: 3, y: 6 }),
    ).toThrow(/cannot move again/);
    expect(state.playerUnits.find((unit) => unit.id === "bran")?.position).toEqual(
      { x: 0, y: 6 },
    );
  });

  it("starts the next test phase with fresh move and action allowances", () => {
    const moved = movePlayerUnit(
      createBattleState(chapterOne),
      chapterOne,
      "bran",
      { x: 2, y: 6 },
    ).state;
    const nextPhase = beginNextPlayerPhase(moved);
    const bran = nextPhase.playerUnits.find((unit) => unit.id === "bran");

    expect(nextPhase.turn).toBe(2);
    expect(bran).toMatchObject({
      hasMoved: false,
      hasActed: false,
      turnEnded: false,
    });
  });

  it("lets a moved unit attack and defeat an enemy over successive test turns", () => {
    const state = createBattleState(chapterOne);
    const adjacentState = {
      ...state,
      playerUnits: state.playerUnits.map((unit) =>
        unit.id === "bran"
          ? { ...unit, position: { x: 7, y: 1 }, hasMoved: true }
          : unit,
      ),
    };
    const firstHit = resolvePlayerBasicAttack(
      adjacentState,
      chapterOne,
      "bran",
      "wolf-1",
      { hit: 0, critical: 0.99 },
    );
    const nextPhase = beginNextPlayerPhase(firstHit.state);
    const finishingHit = resolvePlayerBasicAttack(
      nextPhase,
      chapterOne,
      "bran",
      "wolf-1",
      { hit: 0, critical: 0.99 },
    );

    expect(firstHit.damage).toBe(32);
    expect(finishingHit.defeated).toBe(true);
    expect(
      finishingHit.state.enemies.find((enemy) => enemy.id === "wolf-1")?.hp,
    ).toBe(0);
    expect(finishingHit.state.victory).toBe(false);
  });

  it("rejects attacks from defeated units and attacks outside weapon range", () => {
    const state = createBattleState(chapterOne);
    const defeatedBran = {
      ...state,
      playerUnits: state.playerUnits.map((unit) =>
        unit.id === "bran" ? { ...unit, hp: 0 } : unit,
      ),
    };

    expect(() =>
      resolvePlayerBasicAttack(
        defeatedBran,
        chapterOne,
        "bran",
        "wolf-1",
        { hit: 0, critical: 0 },
      ),
    ).toThrow(/defeated and cannot attack/);
    expect(() =>
      resolvePlayerBasicAttack(
        state,
        chapterOne,
        "bran",
        "wolf-1",
        { hit: 0, critical: 0 },
      ),
    ).toThrow(/outside .* attack range/);
  });
});
