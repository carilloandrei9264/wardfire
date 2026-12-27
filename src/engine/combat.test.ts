import { describe, expect, it } from "vitest";
import chapterOneData from "../data/ch01.json";
import {
  deriveEnemyCombatStats,
  derivePlayerCombatStats,
  forecastBasicAttack,
  getTerrainAccuracyPenalty,
  getTerrainHealPercent,
  getTerrainMovementCost,
} from "./combat";
import { createBattleState, resolvePlayerBasicAttack } from "./battle";
import { parseChapterMap } from "./map";
import { PLAYER_CLASSES } from "./character-catalog";

const chapterOne = parseChapterMap(chapterOneData);

describe("Chapter 1 combat profiles", () => {
  it("derives Bran's documented Level 3 Dwarf Warrior stats", () => {
    const bran = chapterOne.playerUnits.find((unit) => unit.id === "bran");
    if (!bran) {
      throw new Error("The Chapter 1 test squad is missing Bran.");
    }

    expect(derivePlayerCombatStats(bran)).toMatchObject({
      maxHp: 110,
      attack: 24,
      defense: 23,
      accuracy: 82,
      critRate: 3,
      evasion: 0.8,
      speed: 2,
      charisma: 5,
      movement: 3,
      basicAttack: {
        weaponName: "Iron Greatsword",
        offense: 38,
        range: { min: 1, max: 1 },
      },
    });

  });

  it("includes equipped bonuses in derived combat stats", () => {
    const bran = chapterOne.playerUnits.find((unit) => unit.id === "bran");
    if (!bran) {
      throw new Error("The Chapter 1 test squad is missing Bran.");
    }

    const base = derivePlayerCombatStats(bran);
    const equipped = derivePlayerCombatStats({
      ...bran,
      equipmentAttackBonus: 4,
      equipmentDefenseBonus: 2,
      equipmentMagicResistanceBonus: 8,
      equipmentFaithPowerBonus: 4,
      equipmentAccuracyBonus: 4,
      equipmentCritRateBonus: 3,
      equipmentEvasionBonus: 3,
    });
    expect(equipped.attack).toBe(base.attack + 4);
    expect(equipped.defense).toBe(base.defense + 2);
    expect(equipped.magicRes).toBe(base.magicRes + 8);
    expect(equipped.faithPower).toBe(base.faithPower + 4);
    expect(equipped.statusResistance).toBe((base.magicRes + 8) * 0.4);
    expect(equipped.accuracy).toBe(base.accuracy + 4);
    expect(equipped.critRate).toBe(base.critRate + 3);
    expect(equipped.evasion).toBe(base.evasion + 3);
    expect(equipped.basicAttack?.offense).toBe((base.basicAttack?.offense ?? 0) + 4);
  });

  it("provides a basic attack profile for every documented base class", () => {
    for (const playerClass of PLAYER_CLASSES) {
      const stats = derivePlayerCombatStats({
        id: `test-${playerClass.id}`,
        name: "Test recruit",
        race: "human",
        classId: playerClass.id,
        className: playerClass.name,
        level: 1,
        position: { x: 0, y: 0 },
      });

      expect(stats.maxHp, playerClass.name).toBeGreaterThan(0);
      expect(stats.basicAttack, playerClass.name).not.toBeNull();
      expect(stats.basicAttack?.offense, playerClass.name).toBeGreaterThan(0);
    }
  });

  it("uses the Chapter 1 enemy role and level formulas", () => {
    const wolf = chapterOne.enemies.find((enemy) => enemy.id === "wolf-1");
    if (!wolf) {
      throw new Error("The Chapter 1 map is missing wolf-1.");
    }

    expect(deriveEnemyCombatStats(wolf, chapterOne.level)).toMatchObject({
      maxHp: 53,
      defense: 16.8,
      evasion: 15,
      speed: 7.5,
      movement: 5,
    });
  });

  it("forecasts range, hit chance, terrain, and damage before confirming", () => {
    const state = createBattleState(chapterOne);
    const bran = state.playerUnits.find((unit) => unit.id === "bran");
    const wolf = state.enemies.find((enemy) => enemy.id === "wolf-1");
    if (!bran || !wolf) {
      throw new Error("The Chapter 1 battle is missing its test units.");
    }

    const forecast = forecastBasicAttack(
      bran,
      { x: 7, y: 1 },
      wolf,
      chapterOne,
    );

    expect(forecast).toMatchObject({
      distance: 1,
      hitChance: 67,
      critChance: 3,
      damage: 32,
      criticalDamage: 48,
      targetDefense: 16.8,
      targetEvasion: 15,
      targetTerrain: ".",
    });
  });

  it("applies deterministic hit and critical rolls and marks a defeated enemy", () => {
    const state = createBattleState(chapterOne);
    const attackReadyState = {
      ...state,
      playerUnits: state.playerUnits.map((unit) =>
        unit.id === "bran"
          ? { ...unit, position: { x: 7, y: 1 } }
          : unit,
      ),
    };

    const result = resolvePlayerBasicAttack(
      attackReadyState,
      chapterOne,
      "bran",
      "wolf-1",
      { hit: 0, critical: 0 },
    );

    expect(result.hit).toBe(true);
    expect(result.critical).toBe(true);
    expect(result.damage).toBe(48);
    expect(result.state.enemies.find((enemy) => enemy.id === "wolf-1")?.hp).toBe(
      5,
    );
    expect(
      result.state.playerUnits.find((unit) => unit.id === "bran")?.turnEnded,
    ).toBe(true);
  });

  it("uses cover on the target tile in the forecast", () => {
    const state = createBattleState(chapterOne);
    const bran = state.playerUnits.find((unit) => unit.id === "bran");
    const wolf = state.enemies.find((enemy) => enemy.id === "wolf-1");
    if (!bran || !wolf) {
      throw new Error("The Chapter 1 battle is missing its test units.");
    }

    const forestWolf = { ...wolf, position: { x: 2, y: 1 } };
    const forecast = forecastBasicAttack(
      bran,
      { x: 2, y: 0 },
      forestWolf,
      chapterOne,
    );

    expect(forecast.targetTerrain).toBe("F");
    expect(forecast.targetEvasion).toBe(15);
    expect(forecast.hitChance).toBe(67);
  });

  it("uses impassable mountain and 2-tile archer range rules", () => {
    expect(getTerrainMovementCost("M")).toBeNull();
    expect(getTerrainAccuracyPenalty("F")).toBe(15);
    expect(getTerrainHealPercent("f")).toBe(10);

    const archer = chapterOne.playerUnits.find((unit) => unit.classId === "archer");
    expect(archer).toBeDefined();
    if (archer) {
      expect(derivePlayerCombatStats(archer).basicAttack?.range)
        .toEqual({ min: 2, max: 3 });
    }
  });
});
