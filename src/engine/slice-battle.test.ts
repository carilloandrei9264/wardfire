import { describe, expect, it } from "vitest";
import chapterOneData from "../data/ch01.json";
import chapterTwoData from "../data/ch02.json";
import chapterThreeData from "../data/ch03.json";
import chapterFourData from "../data/ch04.json";
import chapterFiveData from "../data/ch05.json";
import chapterSixData from "../data/ch06.json";
import chapterSevenData from "../data/ch07.json";
import chapterEightData from "../data/ch08.json";
import mechanicsLabData from "../data/m3-mechanics-lab.json";
import { parseChapterMap, type GridPosition } from "./map";
import { getPromotionSkillKit } from "./promotions";
import { PLAYER_CLASSES } from "./character-catalog";
import {
  activatePlayerUnit,
  basicAttack,
  createSliceBattleState,
  endPlayerPhase,
  finishEnemyPhase,
  getEffectiveSpeed,
  getEnemyRangePreview,
  getEnemyTurnOrder,
  getEnemyThreatTiles,
  getPendingChargeTiles,
  getBattleItemSummary,
  getPlayerAttackTargets,
  getPlayerAttackTargetsAtPosition,
  getPlayerRangePreview,
  getReachablePlayerTiles,
  getPlayerSkills,
  getPlayerItemCleansableStatuses,
  getPlayerItemTargets,
  getVisibleEnemies,
  guardPlayer,
  movePlayer,
  previewEnemyCounter,
  previewPlayerAttack,
  prepareEnemyPhase,
  resolveEnemyTurn,
  undoPlayerMovement,
  usePlayerItem,
  usePlayerSkill,
  waitPlayer,
  type RandomSource,
  type SliceBattleState,
} from "./slice-battle";

const chapterOne = parseChapterMap(chapterOneData);
const chapterTwo = parseChapterMap(chapterTwoData);
const chapterThree = parseChapterMap(chapterThreeData);
const chapterFour = parseChapterMap(chapterFourData);
const chapterFive = parseChapterMap(chapterFiveData);
const chapterSix = parseChapterMap(chapterSixData);
const chapterSeven = parseChapterMap(chapterSevenData);
const chapterEight = parseChapterMap(chapterEightData);
const mechanicsLab = parseChapterMap(mechanicsLabData);
const missRolls: RandomSource = { next: () => 0.99 };
const hitRolls: RandomSource = { next: () => 0 };

describe("battle item summaries", () => {
  it("summarizes item effect, target, and range from battle data", () => {
    expect(getBattleItemSummary("potion")).toContain("Restore 35% HP · ally · range 0-1");
    expect(getBattleItemSummary("phoenix_down")).toContain("Revive with 40% HP · fallen ally · range 0-1");
  });

  it("returns no summary for an unknown battle item", () => {
    expect(getBattleItemSummary("unknown-item")).toBeUndefined();
  });
});

describe("enemy counter forecasts", () => {
  it("uses the current basic-attack range and combat forecast for a nearby enemy", () => {
    const map = {
      ...chapterOne,
      playerUnits: chapterOne.playerUnits.map((unit) =>
        unit.id === "bran" ? { ...unit, position: { x: 6, y: 3 } } : unit,
      ),
      enemies: chapterOne.enemies.map((enemy) =>
        enemy.id === "wolf-3" ? { ...enemy, position: { x: 7, y: 3 } } : enemy,
      ),
    };
    const state = createSliceBattleState(map);

    const forecast = previewEnemyCounter(state, map, "wolf-3", "bran");
    expect(forecast?.damage).toBeGreaterThan(0);
    expect(forecast?.hitChance).toBeGreaterThan(0);

    const distantState = updateEnemy(state, "wolf-3", {
      position: { x: 10, y: 3 },
    });
    expect(previewEnemyCounter(distantState, map, "wolf-3", "bran")).toBeNull();
  });
});

describe("base class loadouts", () => {
  it("gives all 17 documented base classes an available opening skill", () => {
    for (const playerClass of PLAYER_CLASSES) {
      const baseUnit = chapterOne.playerUnits[0];
      if (!baseUnit) throw new Error("Chapter 1 has no starter unit.");
      const map = {
        ...chapterOne,
        playerUnits: [{
          ...baseUnit,
          id: `test-${playerClass.id}`,
          name: `${playerClass.name} Test`,
          race: "human" as const,
          classId: playerClass.id,
          className: playerClass.name,
          level: 1,
        }],
      };
      const state = createSliceBattleState(map);
      const skills = getPlayerSkills(state, `test-${playerClass.id}`);
      expect(skills.length, playerClass.name).toBeGreaterThan(0);
      expect(skills.some((skill) => skill.available), playerClass.name).toBe(true);
    }
  });
});

function updatePlayer(
  state: SliceBattleState,
  unitId: string,
  changes: Partial<SliceBattleState["players"][number]>,
): SliceBattleState {
  return {
    ...state,
    players: state.players.map((unit) =>
      unit.id === unitId ? { ...unit, ...changes } : unit,
    ),
  };
}

function updateEnemy(
  state: SliceBattleState,
  unitId: string,
  changes: Partial<SliceBattleState["enemies"][number]>,
): SliceBattleState {
  return {
    ...state,
    enemies: state.enemies.map((unit) =>
      unit.id === unitId ? { ...unit, ...changes } : unit,
    ),
  };
}

describe("Battle system rules", () => {
  it("halves flank and rear damage bonuses against mini-bosses and bosses", () => {
    const makeMap = (rank?: "boss") => ({
      ...chapterOne,
      playerUnits: chapterOne.playerUnits.map((unit) =>
        unit.id === "bran" ? { ...unit, position: { x: 6, y: 3 } } : unit,
      ),
      enemies: chapterOne.enemies.map((enemy) =>
        enemy.id === "wolf-3"
          ? { ...enemy, position: { x: 7, y: 3 }, ...(rank ? { rank } : {}) }
          : enemy,
      ),
    });
    const angleForecasts = (rank?: "boss") => {
      const map = makeMap(rank);
      const initial = createSliceBattleState(map);
      const facingEast = updateEnemy(initial, "wolf-3", { facing: "east" });
      const rear = previewPlayerAttack(facingEast, map, "bran", "wolf-3");
      const attackerFacingTarget = updatePlayer(facingEast, "bran", {
        position: { x: 8, y: 3 },
      });
      const front = previewPlayerAttack(attackerFacingTarget, map, "bran", "wolf-3");
      const flankState = updatePlayer(facingEast, "bran", {
        position: { x: 7, y: 2 },
      });
      const flank = previewPlayerAttack(flankState, map, "bran", "wolf-3");
      return { rear, front, flank };
    };

    const normal = angleForecasts();
    expect(normal.rear.damage).toBeGreaterThan(normal.front.damage);
    expect(normal.rear.critChance).toBeGreaterThan(normal.front.critChance);
    expect(normal.flank.damage).toBeGreaterThan(normal.front.damage);
    expect(normal.flank.hitChance).toBeGreaterThan(normal.front.hitChance);

    const boss = angleForecasts("boss");
    expect(boss.rear.damage).toBeGreaterThan(boss.front.damage);
    expect(boss.rear.critChance).toBe(boss.front.critChance);
    expect(boss.rear.hitChance).toBe(boss.front.hitChance);
    expect(boss.rear.damage - boss.front.damage)
      .toBeLessThan(normal.rear.damage - normal.front.damage);
    expect(boss.flank.damage).toBeGreaterThan(boss.front.damage);
    expect(boss.flank.hitChance).toBe(boss.front.hitChance);
    expect(boss.flank.damage - boss.front.damage)
      .toBeLessThan(normal.flank.damage - normal.front.damage);
  });

  it("applies equipped rare-weapon passives to positioning, range, and stamina", () => {
    const meleeMap = {
      ...chapterOne,
      playerUnits: chapterOne.playerUnits.map((unit) =>
        unit.id === "bran" ? { ...unit, position: { x: 7, y: 3 } } : unit,
      ),
      enemies: chapterOne.enemies.map((enemy) =>
        enemy.id === "wolf-3"
          ? { ...enemy, position: { x: 8, y: 3 } }
          : enemy.id === "wolf-2"
            ? { ...enemy, position: { x: 7, y: 2 } }
            : enemy,
      ),
    };
    const melee = createSliceBattleState(meleeMap);
    const ironclad = updatePlayer(melee, "bran", {
      equipmentPassiveIds: ["ironclad-edge"],
    });
    expect(previewPlayerAttack(ironclad, meleeMap, "bran", "wolf-3").damage)
      .toBeGreaterThan(previewPlayerAttack(melee, meleeMap, "bran", "wolf-3").damage);

    const rangedMap = {
      ...chapterOne,
      playerUnits: chapterOne.playerUnits.map((unit) =>
        unit.id === "lirael" ? { ...unit, position: { x: 5, y: 4 } } : unit,
      ),
      enemies: chapterOne.enemies.map((enemy) =>
        enemy.id === "wolf-3" ? { ...enemy, position: { x: 7, y: 3 } } : enemy,
      ),
    };
    const ranged = createSliceBattleState(rangedMap);
    const hawkeye = updatePlayer(ranged, "lirael", {
      equipmentPassiveIds: ["hawkeye"],
    });
    expect(previewPlayerAttack(hawkeye, rangedMap, "lirael", "wolf-3").hitChance)
      .toBe(previewPlayerAttack(ranged, rangedMap, "lirael", "wolf-3").hitChance + 8);

    const attackerState = updatePlayer(melee, "bran", {
      equipmentPassiveIds: ["flowing-ki"],
      stm: 50,
      speed: 1,
    });
    const attack = basicAttack(attackerState, meleeMap, "bran", "wolf-3", hitRolls);
    expect(attack.state.players.find((unit) => unit.id === "bran")?.stm).toBe(49);
  });

  it("restores adjacent allies' Stamina from Resonant Harp at turn start", () => {
    const map = {
      ...chapterOne,
      playerUnits: chapterOne.playerUnits.map((unit) =>
        unit.id === "bran"
          ? { ...unit, equipmentPassiveIds: ["resonant-pulse"] }
          : unit.id === "lirael"
            ? { ...unit, position: { x: 1, y: 6 } }
            : unit,
      ),
    };
    const state = createSliceBattleState(map);
    const tired = updatePlayer(state, "lirael", { stm: 50 });
    const activated = activatePlayerUnit(tired, map, "lirael");

    expect(activated.state.players.find((unit) => unit.id === "lirael")?.stm).toBe(53);
    expect(activated.message).toContain("Resonant Pulse");
  });

  it("mitigates physical damage with Fortress Plate while surrounded", () => {
    const map = {
      ...chapterOne,
      playerUnits: chapterOne.playerUnits.map((unit) =>
        unit.id === "bran" ? { ...unit, position: { x: 7, y: 3 } } : unit,
      ),
      enemies: chapterOne.enemies.map((enemy) =>
        enemy.id === "wolf-3"
          ? { ...enemy, position: { x: 8, y: 3 } }
          : enemy.id === "wolf-2"
            ? { ...enemy, position: { x: 7, y: 2 } }
            : enemy,
      ),
    };
    const base = createSliceBattleState(map);
    const armored = updatePlayer(base, "bran", {
      equipmentPassiveIds: ["bulwark-armor"],
    });
    const resolveAttack = (state: SliceBattleState) =>
      resolveEnemyTurn(
        { ...state, phase: "enemy" },
        map,
        "wolf-3",
        hitRolls,
      ).state.players.find((unit) => unit.id === "bran")?.hp;

    expect(resolveAttack(armored)).toBeGreaterThan(resolveAttack(base) ?? 0);
  });

  it("applies camp morale damage and defense modifiers to player combat", () => {
    const adjacentMap = {
      ...chapterOne,
      playerUnits: chapterOne.playerUnits.map((unit) =>
        unit.id === "bran" ? { ...unit, position: { x: 7, y: 3 } } : unit,
      ),
      enemies: chapterOne.enemies.map((enemy) =>
        enemy.id === "wolf-3" ? { ...enemy, position: { x: 8, y: 3 } } : enemy,
      ),
    };
    const steady = createSliceBattleState(adjacentMap, { morale: 50 });
    const inspired = createSliceBattleState(adjacentMap, { morale: 75 });
    const weary = createSliceBattleState(adjacentMap, { morale: 24 });
    const alwaysHit: RandomSource = { next: () => 0 };

    expect(inspired.players.find((unit) => unit.id === "bran"))
      .toMatchObject({ moraleDamageBonus: 5, moraleDefenseBonus: 5 });
    expect(weary.players.find((unit) => unit.id === "bran"))
      .toMatchObject({ moraleDamageBonus: -5, moraleDefenseBonus: -5 });
    expect(basicAttack(inspired, adjacentMap, "bran", "wolf-3", alwaysHit).damage)
      .toBeGreaterThan(basicAttack(steady, adjacentMap, "bran", "wolf-3", alwaysHit).damage ?? 0);
    expect(createSliceBattleState(chapterOne, { reconRegion: "whispering-forest" }).reconRegion)
      .toBe("whispering-forest");
  });

  it("loads the documented skills and honors level unlocks", () => {
    const state = createSliceBattleState(chapterOne);

    expect(state.players.find((unit) => unit.id === "bran")?.skills).toEqual([
      "war_cry",
      "heavy_cleave",
    ]);
    expect(state.players.find((unit) => unit.id === "lirael")?.skills).toEqual([
      "hunters_mark",
      "deadeye",
    ]);
    expect(state.players.find((unit) => unit.id === "mira")?.skills).toEqual([
      "mend",
      "radiant_smite",
    ]);
    expect(state.players.find((unit) => unit.id === "tobias")?.skills).toEqual([
      "cinder_bolt",
      "fireball",
      "pyroclasm",
    ]);
    expect(state.players.find((unit) => unit.id === "bran")).toMatchObject({
      stm: 120,
      mp: 40,
      maxStm: 120,
      maxMp: 40,
    });
    expect(state.players.find((unit) => unit.id === "mira")).toMatchObject({
      stm: 50,
      mp: 130,
      maxStm: 50,
      maxMp: 130,
    });
  });

  it("applies region weather and automatic attack facing", () => {
    const rainy = createSliceBattleState(chapterOne, { weather: "rain" });
    expect(rainy.weather).toBe("rain");
    expect(rainy.players.every((unit) => unit.statuses.some((status) => status.type === "wet")))
      .toBe(true);

    let positioned = updatePlayer(createSliceBattleState(chapterOne), "bran", {
      position: { x: 3, y: 8 },
    });
    positioned = updateEnemy(positioned, "wolf-3", {
      position: { x: 4, y: 8 },
      facing: "north",
    });
    const result = basicAttack(positioned, chapterOne, "bran", "wolf-3", hitRolls);
    expect(result.state.players.find((unit) => unit.id === "bran")?.facing).toBe("east");
  });

  it("reduces visibility during Night weather", () => {
    const night = createSliceBattleState(chapterOne, { weather: "night" });
    const obscured = {
      ...night,
      players: night.players.map((unit) => ({ ...unit, position: { x: 0, y: 0 } })),
      enemies: night.enemies.map((unit) => ({
        ...unit,
        position: { x: 4, y: 0 },
      })),
    };

    expect(obscured.fog).toBe(true);
    expect(getVisibleEnemies(obscured)).toHaveLength(0);
    expect(getVisibleEnemies({ ...obscured, fog: false, weather: "clear" }))
      .toHaveLength(obscured.enemies.length);
  });

describe("M3 chapter objectives and battle mechanics", () => {
  it("creates playable battle states for all remaining Act I prototype maps", () => {
    for (const map of [chapterTwo, chapterFour, chapterFive]) {
      const state = createSliceBattleState(map);
      expect(state.chapterId).toBe(map.id);
      expect(state.players).toHaveLength(4);
      expect(state.enemies.length).toBeGreaterThan(0);
    }
  });
    it("starts Chapter 6 in an ambush, respects fog, and spawns scheduled waves", () => {
      const initial = createSliceBattleState(chapterSix);
      expect(initial).toMatchObject({
        phase: "enemy",
        ambushFirstPhasePending: true,
        fog: true,
      });
      expect(getVisibleEnemies(initial)).toHaveLength(0);

      const revealed = updatePlayer(initial, "bran", {
        position: { x: 6, y: 4 },
      });
      expect(getVisibleEnemies(revealed).map((enemy) => enemy.id)).toContain(
        "ambush-spider-1",
      );

      const turnThree = {
        ...initial,
        phase: "player" as const,
        turn: 3,
        ambushFirstPhasePending: false,
      };
      const enemyPhase = prepareEnemyPhase(turnThree, chapterSix, missRolls);
      expect(enemyPhase.phase).toBe("enemy");
      expect(enemyPhase.enemies.map((enemy) => enemy.id)).toContain("wave3-spider-1");
      expect(enemyPhase.pendingWaves.map((wave) => wave.turn)).toEqual([5]);
    });

    it("wins Seize only when an ally ends its action on the goal tile", () => {
      let state = createSliceBattleState(chapterThree);
      state = updatePlayer(state, "bran", {
        position: chapterThree.objectivePosition!,
        turnStarted: true,
        activationCount: 1,
      });
      const result = waitPlayer(state, chapterThree, "bran", missRolls);
      expect(result.state.phase).toBe("victory");
    });

    it("loses Chapter 3 when the 15-turn Seize limit expires", () => {
      const state = {
        ...createSliceBattleState(chapterThree),
        phase: "enemy" as const,
        turn: 15,
      };
      const result = finishEnemyPhase(state, chapterThree, missRolls);
      expect(result.phase).toBe("defeat");
      expect(result.log[0]).toContain("turn limit of 15");
    });

    it("wins Chapter 7 when its boss falls without routing the other enemies", () => {
      let state = createSliceBattleState(chapterSeven);
      state = updateEnemy(state, "thornheart-guardian", {
        hp: 0,
        defeated: true,
      });

      const result = endPlayerPhase(state, chapterSeven, missRolls);
      expect(result.phase).toBe("victory");
      expect(result.enemies.filter((enemy) => !enemy.defeated)).toHaveLength(5);
    });

    it("wins Chapter 8 on the Elder Treant without clearing its summons", () => {
      const state = updateEnemy(
        createSliceBattleState(chapterEight),
        "elder-treant",
        { hp: 0, defeated: true },
      );
      const result = endPlayerPhase(state, chapterEight, missRolls);

      expect(result.phase).toBe("victory");
      expect(result.enemies.filter((enemy) => !enemy.defeated)).toHaveLength(2);
      expect(result.rewards).not.toBeNull();
    });

    it("exposes promotion skill kits to promoted units", () => {
      const promotedMap = {
        ...chapterEight,
        playerUnits: chapterEight.playerUnits.map((unit) =>
          unit.id === "bran"
            ? {
                ...unit,
                level: 15,
                promotion: {
                  path: "specialist" as const,
                  promotedClassName: "Knight",
                },
              }
            : unit,
        ),
      };
      const state = createSliceBattleState(promotedMap);
      const bran = state.players.find((unit) => unit.id === "bran");
      if (!bran) throw new Error("The promoted Bran unit is missing.");

      expect(getPlayerSkills(state, "bran").map((entry) => entry.skill.name))
        .toContain("Warlord's Roar");
      expect(getPromotionSkillKit("Knight")).toMatchObject({
        signature: ["Warlord's Roar"],
        technique: ["Colossus Smash", "Indomitable"],
      });
    });

    it("keeps the Elder Treant dormant until a unit approaches or turn 3", () => {
      const dormant = createSliceBattleState(chapterEight);
      const firstEnemyTurn = resolveEnemyTurn(
        { ...dormant, phase: "enemy" },
        chapterEight,
        "elder-treant",
        missRolls,
      ).state;
      expect(firstEnemyTurn.enemies.find((enemy) => enemy.id === "elder-treant"))
        .toMatchObject({
          position: { x: 15, y: 2 },
          hasMoved: false,
          hasActed: false,
        });

      const approachedMap = {
        ...chapterEight,
        playerUnits: chapterEight.playerUnits.map((unit) =>
          unit.id === "bran" ? { ...unit, position: { x: 10, y: 2 } } : unit,
        ),
      };
      const approached = createSliceBattleState(approachedMap);
      const activated = resolveEnemyTurn(
        { ...approached, phase: "enemy" },
        approachedMap,
        "elder-treant",
        missRolls,
      ).state;
      expect(activated.enemies.find((enemy) => enemy.id === "elder-treant")?.hasMoved)
        .toBe(true);
    });

    it("summons the Elder Treant's Mosslings on turns 3 and 6", () => {
      const initial = {
        ...createSliceBattleState(chapterEight),
        turn: 3,
      };
      const turnThree = prepareEnemyPhase(initial, chapterEight, missRolls);
      expect(turnThree.enemies.filter((enemy) => enemy.id.startsWith("mossling-summon-")))
        .toHaveLength(2);
      expect(turnThree.pendingWaves).toHaveLength(1);

      const turnSix = prepareEnemyPhase({
        ...turnThree,
        phase: "player",
        turn: 6,
      }, chapterEight, missRolls);
      expect(turnSix.enemies.filter((enemy) => enemy.id.startsWith("mossling-summon-")))
        .toHaveLength(4);
      expect(turnSix.pendingWaves).toHaveLength(0);
    });

    it("unlocks Ancient Bloom below half health and Burn suppresses its Regen", () => {
      const boss = createSliceBattleState(chapterEight)
        .enemies.find((enemy) => enemy.id === "elder-treant");
      if (!boss) throw new Error("The Elder Treant map is missing its boss.");
      expect(boss).toMatchObject({
        maxHp: 1322,
        offense: 50,
        defense: 64,
        magicRes: 34,
        speed: 7,
      });
      const activeMap = {
        ...chapterEight,
        playerUnits: chapterEight.playerUnits.map((unit) =>
          unit.id === "bran" ? { ...unit, position: { x: 14, y: 2 } } : unit,
        ),
      };
      const initial = createSliceBattleState(activeMap);
      const healthy = updateEnemy(initial, "elder-treant", { hp: 800 });
      const healthyTurn = resolveEnemyTurn(
        { ...healthy, phase: "enemy", turn: 3 },
        activeMap,
        "elder-treant",
        missRolls,
      ).state;
      expect(healthyTurn.enemies.find((enemy) => enemy.id === "elder-treant")?.statuses)
        .not.toContainEqual(expect.objectContaining({ type: "regen" }));

      const belowHalf = updateEnemy(initial, "elder-treant", { hp: 600 });
      const bloomTurn = resolveEnemyTurn(
        { ...belowHalf, phase: "enemy", turn: 3 },
        activeMap,
        "elder-treant",
        missRolls,
      ).state;
      const bloomedBoss = bloomTurn.enemies.find((enemy) => enemy.id === "elder-treant");
      expect(bloomedBoss?.statuses).toContainEqual(
        expect.objectContaining({ type: "regen", healingPercent: 5 }),
      );
      expect(bloomedBoss?.hp).toBeGreaterThan(600);

      const burning = updateEnemy(belowHalf, "elder-treant", {
        statuses: [
          { type: "regen", turns: 3, stacks: 1, healingPercent: 5 },
          { type: "burn", turns: 3, stacks: 1 },
        ],
      });
      const burnedTurn = resolveEnemyTurn(
        { ...burning, phase: "enemy", turn: 3 },
        activeMap,
        "elder-treant",
        missRolls,
      ).state;
      expect(burnedTurn.enemies.find((enemy) => enemy.id === "elder-treant")?.hp)
        .toBe(600 - Math.ceil(boss.maxHp * 5 / 100));
    });

    it("awards the Survive objective after the configured enemy phase count", () => {
      const state = {
        ...createSliceBattleState(chapterSix),
        phase: "enemy" as const,
        turn: 8,
        ambushFirstPhasePending: false,
      };
      const result = finishEnemyPhase(state, chapterSix, missRolls);
      expect(result.phase).toBe("victory");
      expect(result.rewards).not.toBeNull();
    });

    it("resolves Charge on the caster's next phase and never damages allies", () => {
      let state = createSliceBattleState(mechanicsLab);
      state = updatePlayer(state, "tobias", {
        position: { x: 5, y: 3 },
        turnStarted: true,
        activationCount: 1,
      });
      state = updatePlayer(state, "bran", { position: { x: 7, y: 2 } });
      const enemyHp = state.enemies.map((enemy) => enemy.hp);
      const branHp = state.players.find((player) => player.id === "bran")?.hp;

      const cast = usePlayerSkill(
        state,
        mechanicsLab,
        "tobias",
        "inferno_cataclysm",
        "lab-target-1",
        hitRolls,
      ).state;
      expect(cast.players.find((player) => player.id === "tobias")?.pendingCharge)
        .toMatchObject({ abilityId: "inferno_cataclysm", dueTurn: 2 });
      expect(cast.enemies.map((enemy) => enemy.hp)).toEqual(enemyHp);
      expect(getPendingChargeTiles(cast, mechanicsLab).length).toBeGreaterThan(0);

      const resolved = finishEnemyPhase(
        { ...cast, phase: "enemy" },
        mechanicsLab,
        hitRolls,
      );
      expect(resolved.enemies.every((enemy, index) => enemy.hp < (enemyHp[index] ?? 0)))
        .toBe(true);
      expect(resolved.players.find((player) => player.id === "bran")?.hp).toBe(branHp);
      expect(resolved.players.find((player) => player.id === "tobias")?.pendingCharge)
        .toBeNull();
    });

    it("cancels a charged spell if Shock interrupts at the due phase", () => {
      let state = createSliceBattleState(mechanicsLab);
      state = updatePlayer(state, "tobias", {
        position: { x: 5, y: 3 },
        turnStarted: true,
        activationCount: 1,
      });
      const enemyHp = state.enemies.map((enemy) => enemy.hp);
      const cast = usePlayerSkill(
        state,
        mechanicsLab,
        "tobias",
        "inferno_cataclysm",
        "lab-target-1",
        hitRolls,
      ).state;
      const shocked = updatePlayer(cast, "tobias", {
        statuses: [{ type: "shock", turns: 2, stacks: 1 }],
      });

      const nextPhase = finishEnemyPhase(
        { ...shocked, phase: "enemy" },
        mechanicsLab,
        hitRolls,
      );
      expect(nextPhase.enemies.map((enemy) => enemy.hp)).toEqual(enemyHp);
      expect(nextPhase.players.find((player) => player.id === "tobias")?.pendingCharge)
        .toBeNull();
      expect(nextPhase.log.some((entry) => entry.includes("interrupted by Shock")))
        .toBe(true);
    });

    it("cancels a pending enemy charge when a hard-disable lands", () => {
      let state = createSliceBattleState(chapterSeven);
      state = updatePlayer(state, "bran", {
        position: { x: 14, y: 3 },
        turnStarted: true,
        activationCount: 1,
      });
      state = updateEnemy(state, "thornheart-guardian", {
        pendingCharge: {
          abilityId: "thorn_slam",
          side: "enemy",
          center: { x: 14, y: 3 },
          direction: "north",
          dueTurn: 2,
        },
      });

      const result = usePlayerSkill(
        state,
        chapterSeven,
        "bran",
        "shield_slam",
        "thornheart-guardian",
        hitRolls,
      ).state;
      expect(result.enemies.find((enemy) => enemy.id === "thornheart-guardian"))
        .toMatchObject({
          pendingCharge: null,
          statuses: [expect.objectContaining({ type: "stun" })],
        });
    });

    it("lets a Shocked unit move when its main action is lost", () => {
      let state = createSliceBattleState(chapterOne);
      state = updatePlayer(state, "bran", {
        statuses: [{ type: "shock", turns: 2, stacks: 1 }],
      });
      state = updateEnemy(state, "wolf-1", {
        position: { x: 1, y: 7 },
      });

      const activation = activatePlayerUnit(
        state,
        chapterOne,
        "bran",
        hitRolls,
      ).state;
      expect(activation.players.find((player) => player.id === "bran")).toMatchObject({
        mainActionBlocked: true,
        turnEnded: false,
      });
      expect(getReachablePlayerTiles(activation, chapterOne, "bran").length)
        .toBeGreaterThan(0);
      expect(getEnemyTurnOrder(activation)).toEqual([]);
    });

    it("gives Fear a 50% chance to block the main action without blocking movement", () => {
      let state = createSliceBattleState(chapterOne);
      state = updatePlayer(state, "bran", {
        statuses: [{ type: "fear", turns: 2, stacks: 1 }],
      });

      const fearedActivation = activatePlayerUnit(state, chapterOne, "bran", hitRolls).state;
      const unaffectedActivation = activatePlayerUnit(state, chapterOne, "bran", missRolls).state;
      expect(fearedActivation.players.find((player) => player.id === "bran")).toMatchObject({
        mainActionBlocked: true,
        turnEnded: false,
      });
      expect(fearedActivation.log[0]).toContain("Feared");
      expect(unaffectedActivation.players.find((player) => player.id === "bran"))
        .toMatchObject({ mainActionBlocked: false, turnEnded: false });
    });

    it("triggers a Spirit Pact echo after a skill and preserves its remaining turns", () => {
      let state = createSliceBattleState(mechanicsLab);
      state = updatePlayer(state, "tobias", {
        position: { x: 5, y: 3 },
        turnStarted: true,
        activationCount: 1,
      });
      const pact = usePlayerSkill(
        state,
        mechanicsLab,
        "tobias",
        "summon_salamander",
        "tobias",
        hitRolls,
      ).state;
      expect(pact.players.find((player) => player.id === "tobias")?.spiritPact)
        .toMatchObject({ spirit: "salamander", turns: 3 });

      const nextPlayerPhase = finishEnemyPhase(
        { ...pact, phase: "enemy" },
        mechanicsLab,
        hitRolls,
      );
      const cast = usePlayerSkill(
        nextPlayerPhase,
        mechanicsLab,
        "tobias",
        "cinder_bolt",
        "lab-target-1",
        hitRolls,
      );
      expect(cast.state.log.some((entry) => entry.includes("echoes against")))
        .toBe(true);
      expect(cast.state.players.find((player) => player.id === "tobias")?.spiritPact)
        .toMatchObject({ spirit: "salamander", turns: 2 });
    });

    it("uses the documented Chapter 7 healer and speed-support abilities", () => {
      const state = {
        ...createSliceBattleState(chapterSeven),
        phase: "enemy" as const,
      };
      const guardianTurn = resolveEnemyTurn(
        state,
        chapterSeven,
        "thornheart-guardian",
        missRolls,
      ).state;
      for (const id of ["thornheart-guardian", "spore-shroom-1", "bloom-sprite-1"]) {
        expect(
          guardianTurn.enemies.find((enemy) => enemy.id === id)?.statuses,
        ).toContainEqual(expect.objectContaining({
          type: "regen",
          healingPercent: 8,
        }));
      }

      const galeTurn = resolveEnemyTurn(
        state,
        chapterSeven,
        "gale-wisp-1",
        missRolls,
      ).state;
      const gale = galeTurn.enemies.find((enemy) => enemy.id === "gale-wisp-1");
      const mossling = galeTurn.enemies.find((enemy) => enemy.id === "mossling-2");
      expect(gale?.modifiers).toContainEqual(
        expect.objectContaining({ speedPercent: 20 }),
      );
      expect(mossling?.modifiers).toContainEqual(
        expect.objectContaining({ speedPercent: 20 }),
      );
      expect(gale && getEffectiveSpeed(gale)).toBeGreaterThan(gale?.speed ?? 0);
    });
  });

  it("uses a skill cost once and ticks cooldown on later owner turns only", () => {
    let state = createSliceBattleState(chapterOne);
    state = updatePlayer(state, "bran", {
      position: { x: 7, y: 1 },
      turnStarted: true,
      activationCount: 1,
    });

    const used = usePlayerSkill(
      state,
      chapterOne,
      "bran",
      "heavy_cleave",
      "wolf-1",
      missRolls,
    );
    const branAfterCast = used.state.players.find((unit) => unit.id === "bran");
    expect(branAfterCast).toMatchObject({
      stm: 92,
      cooldowns: { heavy_cleave: 1 },
      hasActed: true,
    });

    const afterOwnerTurn = endPlayerPhase(used.state, chapterOne, missRolls);
    expect(afterOwnerTurn.turn).toBe(2);
    expect(afterOwnerTurn.players.find((unit) => unit.id === "bran")?.cooldowns)
      .toMatchObject({ heavy_cleave: 1 });

    const afterNextOwnerTurn = endPlayerPhase(
      afterOwnerTurn,
      chapterOne,
      missRolls,
    );
    expect(afterNextOwnerTurn.turn).toBe(3);
    expect(
      getPlayerSkills(afterNextOwnerTurn, "bran").find(
        (entry) => entry.id === "heavy_cleave",
      )?.available,
    ).toBe(true);
  });

  it("applies Burn on a hit and ticks it at the enemy's phase end", () => {
    let state = createSliceBattleState(chapterOne);
    state = updatePlayer(state, "tobias", {
      position: { x: 8, y: 2 },
      turnStarted: true,
      activationCount: 1,
    });
    const rolls: RandomSource = {
      next: (() => {
        const values = [0, 0.99, 0];
        let index = 0;
        return () => values[index++] ?? 0;
      })(),
    };

    const cast = usePlayerSkill(
      state,
      chapterOne,
      "tobias",
      "cinder_bolt",
      "wolf-1",
      rolls,
    );
    const wolfAfterHit = cast.state.enemies.find((enemy) => enemy.id === "wolf-1");
    expect(wolfAfterHit?.statuses).toContainEqual({
      type: "burn",
      turns: 3,
      stacks: 1,
    });
    const hpAfterHit = wolfAfterHit?.hp ?? 0;

    const afterEnemyPhase = endPlayerPhase(cast.state, chapterOne, missRolls);
    const wolfAfterTurn = afterEnemyPhase.enemies.find(
      (enemy) => enemy.id === "wolf-1",
    );
    expect(wolfAfterTurn?.hp).toBeLessThan(hpAfterHit);
    expect(wolfAfterTurn?.statuses).toContainEqual({
      type: "burn",
      turns: 2,
      stacks: 1,
    });
  });

  it("uses an active Aggressive/Pack enemy phase and advances the turn", () => {
    const initial = createSliceBattleState(chapterOne);
    const firstWolf = initial.enemies.find((enemy) => enemy.id === "wolf-1");
    if (!firstWolf) {
      throw new Error("The Chapter 1 test map is missing wolf-1.");
    }

    const next = endPlayerPhase(initial, chapterOne, missRolls);
    expect(next.phase).toBe("player");
    expect(next.turn).toBe(2);
    expect(next.enemies.find((enemy) => enemy.id === "wolf-1")?.position).not.toEqual(
      firstWolf.position,
    );
    const followingRound = endPlayerPhase(next, chapterOne, missRolls);
    expect(followingRound.log.some((entry) => entry.includes("uses"))).toBe(true);
  });

  it("exposes enemy turns as separate movement and action steps", () => {
    const playerPhase = createSliceBattleState(chapterOne);
    const enemyPhase = prepareEnemyPhase(playerPhase, chapterOne, missRolls);
    expect(enemyPhase.phase).toBe("enemy");

    const firstEnemyId = getEnemyTurnOrder(enemyPhase)[0];
    if (!firstEnemyId) {
      throw new Error("The Chapter 1 test map is missing active enemies.");
    }
    const resolution = resolveEnemyTurn(
      enemyPhase,
      chapterOne,
      firstEnemyId,
      missRolls,
    );
    expect(resolution.movementPath.length).toBeGreaterThan(0);
    expect(resolution.movementState.enemies.find((enemy) => enemy.id === firstEnemyId)?.position)
      .toEqual(resolution.movementPath.at(-1));
    expect(resolution.state.phase).toBe("enemy");
  });

  it("shows enemy threat tiles and excludes impassable terrain", () => {
    const state = createSliceBattleState(chapterOne);
    const threatTiles = getEnemyThreatTiles(state, chapterOne);
    expect(threatTiles).toContainEqual({ x: 8, y: 4 });
    expect(threatTiles).not.toContainEqual({ x: 0, y: 4 });
    expect(getEnemyThreatTiles(
      prepareEnemyPhase(state, chapterOne, missRolls),
      chapterOne,
    )).toEqual([]);
  });

  it("previews movement and attack ranges for a selected enemy", () => {
    const state = createSliceBattleState(chapterOne);
    const enemy = state.enemies[0];
    if (!enemy) {
      throw new Error("The Chapter 1 test map is missing enemies.");
    }

    const preview = getEnemyRangePreview(state, chapterOne, enemy.id);
    expect(preview.movementTiles.length).toBeGreaterThan(0);
    expect(preview.attackTiles.length).toBeGreaterThan(0);
    const enemyAfterMoving = {
      ...state,
      enemies: state.enemies.map((candidate) =>
        candidate.id === enemy.id ? { ...candidate, hasMoved: true } : candidate,
      ),
    };
    expect(getEnemyRangePreview(enemyAfterMoving, chapterOne, enemy.id).movementTiles).toEqual([]);
    expect(getEnemyRangePreview(
      prepareEnemyPhase(state, chapterOne, missRolls),
      chapterOne,
      enemy.id,
    )).toEqual({ movementTiles: [], attackTiles: [] });
  });

  it("previews attack targets reachable from legal movement positions", () => {
    const map = {
      ...chapterOne,
      fog: false,
      playerUnits: chapterOne.playerUnits.map((unit) =>
        unit.id === "bran" ? { ...unit, position: { x: 4, y: 3 } } : unit,
      ),
      enemies: chapterOne.enemies.map((enemy) =>
        enemy.id === "wolf-3"
          ? { ...enemy, position: { x: 7, y: 3 } }
          : enemy,
      ),
    };
    const state = createSliceBattleState(map);

    expect(getPlayerAttackTargets(state, "bran").map((enemy) => enemy.id))
      .not.toContain("wolf-3");
    expect(getPlayerAttackTargetsAtPosition(state, "bran", { x: 6, y: 3 })
      .map((enemy) => enemy.id))
      .toContain("wolf-3");
  });

  it("includes attack range reachable after player movement", () => {
    const state = createSliceBattleState(chapterOne);
    const attacker = state.players.find((player) => player.id === "bran");
    if (!attacker?.basicAttack) {
      throw new Error("Bran is missing a basic attack in the Chapter 1 test map.");
    }

    const preview = getPlayerRangePreview(state, chapterOne, attacker.id);
    const { min, max } = attacker.basicAttack.range;
    const isInRange = (origin: GridPosition, target: GridPosition): boolean => {
      const distance = Math.abs(origin.x - target.x) + Math.abs(origin.y - target.y);
      return distance >= min && distance <= max;
    };
    expect(preview.movementTiles.length).toBeGreaterThan(0);
    expect(preview.attackTiles.some((tile) =>
      !isInRange(attacker.position, tile) &&
      preview.movementTiles.some((origin) => isInRange(origin, tile)),
    )).toBe(true);
  });

  it("allows undoing movement before the unit takes its main action", () => {
    const state = createSliceBattleState(chapterOne);
    const bran = state.players.find((player) => player.id === "bran");
    const destination = getReachablePlayerTiles(state, chapterOne, "bran")[0];
    if (!bran || !destination) {
      throw new Error("The Chapter 1 test map is missing Bran's reachable tiles.");
    }

    const moved = movePlayer(state, chapterOne, "bran", destination.position);
    const undone = undoPlayerMovement(moved.state, "bran");

    expect(undone.players.find((player) => player.id === "bran")).toMatchObject({
      position: bran.position,
      facing: bran.facing,
      hasMoved: false,
      turnStarted: true,
    });
    expect(undone.log[0]).toContain("reversed their movement");
    const finished = waitPlayer(undone, chapterOne, "bran").state;
    expect(() => undoPlayerMovement(finished, "bran")).toThrow(
      /can no longer be undone/,
    );
  });

  it("allows units to traverse the expanded Chapter 1 field", () => {
    const state = updatePlayer(createSliceBattleState(chapterOne), "bran", {
      position: { x: 11, y: 6 },
      turnStarted: true,
      activationCount: 1,
    });

    const reachable = getReachablePlayerTiles(state, chapterOne, "bran");
    expect(
      reachable.some(
        ({ position }) => position.x === 14 && position.y === 6,
      ),
    ).toBe(true);
  });

  it("charges STM for basic attacks and follow-ups", () => {
    let state = createSliceBattleState(chapterOne);
    state = updatePlayer(state, "lirael", {
      position: { x: 6, y: 1 },
      speed: 20,
      turnStarted: true,
      activationCount: 1,
    });
    const attack = basicAttack(
      state,
      chapterOne,
      "lirael",
      "wolf-1",
      missRolls,
    );

    expect(attack.hit).toBe(false);
    expect(attack.state.players.find((unit) => unit.id === "lirael")?.stm).toBe(
      110,
    );
    expect(attack.message).toContain("follow-up");
  });

  it("revives a fallen adjacent ally with Phoenix Down", () => {
    let state = createSliceBattleState(chapterOne);
    state = updatePlayer(state, "bran", {
      hp: 0,
      fallCountdown: 2,
      turnEnded: true,
    });
    state = updatePlayer(state, "mira", {
      position: { x: 0, y: 7 },
      turnStarted: true,
      activationCount: 1,
    });

    const result = usePlayerItem(
      state,
      chapterOne,
      "mira",
      "phoenix_down",
      "bran",
      missRolls,
    );
    expect(result.state.players.find((unit) => unit.id === "bran")).toMatchObject({
      hp: 44,
      fallCountdown: null,
      defeated: false,
    });
    expect(result.state.inventory.phoenix_down).toBe(0);
  });

  it("restores the documented percentage of max HP with Hi-Potion", () => {
    let state = createSliceBattleState(chapterOne);
    state = {
      ...state,
      inventory: { hi_potion: 1 },
    };
    state = updatePlayer(state, "bran", {
      hp: 20,
      maxHp: 100,
      turnStarted: true,
      activationCount: 1,
    });

    const result = usePlayerItem(state, chapterOne, "bran", "hi_potion", "bran", missRolls);

    expect(result.state.players.find((player) => player.id === "bran")?.hp).toBe(80);
    expect(result.state.inventory.hi_potion).toBe(0);
  });

  it("restores the documented percentage of max MP with Hi-Ether", () => {
    let state = createSliceBattleState(chapterOne);
    state = {
      ...state,
      inventory: { hi_ether: 1 },
    };
    state = updatePlayer(state, "bran", {
      mp: 10,
      maxMp: 100,
      turnStarted: true,
      activationCount: 1,
    });

    const result = usePlayerItem(state, chapterOne, "bran", "hi_ether", "bran", missRolls);

    expect(result.state.players.find((player) => player.id === "bran")?.mp).toBe(45);
    expect(result.state.inventory.hi_ether).toBe(0);
  });

  it("lets Remedy remove up to three chosen statuses and grants hard-disable immunity", () => {
    let state = createSliceBattleState(chapterOne);
    state = {
      ...state,
      inventory: { remedy: 1 },
    };
    state = updatePlayer(state, "mira", {
      position: { x: 1, y: 6 },
      turnStarted: true,
      activationCount: 1,
    });
    state = updatePlayer(state, "bran", {
      statuses: [
        { type: "poison", turns: 3, stacks: 1 },
        { type: "sleep", turns: 1, stacks: 1 },
        { type: "burn", turns: 2, stacks: 1 },
        { type: "shock", turns: 2, stacks: 1 },
      ],
    });
    expect(getPlayerItemCleansableStatuses(state, "remedy", "bran"))
      .toEqual(["burn", "poison", "shock", "sleep"]);

    const result = usePlayerItem(
      state,
      chapterOne,
      "mira",
      "remedy",
      "bran",
      missRolls,
      ["poison", "sleep", "burn"],
    );
    const target = result.state.players.find((player) => player.id === "bran");
    expect(target?.statuses).toEqual([{ type: "shock", turns: 2, stacks: 1 }]);
    expect(target?.statusImmunity.sleep).toBe(2);
    expect(result.state.inventory.remedy).toBe(0);
    expect(result.message).toContain("Poison, Sleep, Burn");
  });

  it("rejects Remedy selections over three or for absent statuses without consuming it", () => {
    let state = createSliceBattleState(chapterOne);
    state = {
      ...state,
      inventory: { remedy: 1 },
    };
    state = updatePlayer(state, "mira", {
      position: { x: 1, y: 6 },
      turnStarted: true,
      activationCount: 1,
    });
    state = updatePlayer(state, "bran", {
      statuses: [
        { type: "poison", turns: 3, stacks: 1 },
        { type: "burn", turns: 2, stacks: 1 },
        { type: "shock", turns: 2, stacks: 1 },
        { type: "fear", turns: 2, stacks: 1 },
      ],
    });

    expect(() => usePlayerItem(
      state,
      chapterOne,
      "mira",
      "remedy",
      "bran",
      missRolls,
      ["poison", "burn", "shock", "fear"],
    )).toThrow("Choose 1 to 3 active statuses for Remedy.");
    expect(() => usePlayerItem(
      state,
      chapterOne,
      "mira",
      "remedy",
      "bran",
      missRolls,
      ["poison", "poison"],
    )).toThrow("Choose 1 to 3 active statuses for Remedy.");
    expect(state.inventory.remedy).toBe(1);
  });

  it("uses Calming Incense only on a Feared ally", () => {
    let state = createSliceBattleState(chapterOne);
    state = {
      ...state,
      inventory: { calming_incense: 1 },
    };
    state = updatePlayer(state, "mira", {
      position: { x: 1, y: 6 },
      turnStarted: true,
      activationCount: 1,
    });
    state = updatePlayer(state, "bran", {
      statuses: [{ type: "fear", turns: 2, stacks: 1 }],
    });
    expect(getPlayerItemTargets(state, "mira", "calming_incense").map(({ id }) => id))
      .toEqual(["bran"]);

    const result = usePlayerItem(state, chapterOne, "mira", "calming_incense", "bran", missRolls);
    expect(result.state.players.find((player) => player.id === "bran")?.statuses).toEqual([]);
    expect(result.state.inventory.calming_incense).toBe(0);
  });

  it("ends the battle as a defeat when all countdowns expire", () => {
    let state = createSliceBattleState(chapterOne);
    state = updatePlayer(state, "bran", {
      hp: 0,
      fallCountdown: 1,
      turnEnded: true,
    });

    const result = endPlayerPhase(state, chapterOne, missRolls);
    expect(result.phase).toBe("defeat");
    expect(result.players.find((unit) => unit.id === "bran")).toMatchObject({
      defeated: true,
      wounded: true,
    });
  });

  it("awards Chapter 1 gold, XP, drops, and applies level-ups on victory", () => {
    let state = createSliceBattleState(chapterOne);
    state = updatePlayer(state, "bran", { experience: 160 });
    state = {
      ...state,
      enemies: state.enemies.map((enemy) => ({
        ...enemy,
        hp: 0,
        defeated: true,
      })),
    };

    const result = endPlayerPhase(state, chapterOne, hitRolls);
    expect(result.phase).toBe("victory");
    expect(result.gold).toBe(250);
    expect(result.rewards).toMatchObject({
      gold: 250,
      experiencePerUnit: 55,
      drops: expect.any(Array),
      levelUps: [{ unitId: "bran", level: 4 }],
    });
    expect(result.players.find((unit) => unit.id === "bran")).toMatchObject({
      level: 4,
      experience: 85,
    });
    expect(result.materials).toHaveLength(6);
  });

  it("regenerates resources at the owner's next activation and doubles Guard regen", () => {
    let state = createSliceBattleState(chapterOne);
    state = updatePlayer(state, "bran", { stm: 90, mp: 10 });
    const guardState = guardPlayer(
      state,
      chapterOne,
      "bran",
      missRolls,
    ).state;
    expect(guardState.players.find((unit) => unit.id === "bran")).toMatchObject({
      stm: 90,
      guarded: true,
      counterStance: false,
      doubleRegenPending: true,
    });

    const nextRound = endPlayerPhase(guardState, chapterOne, missRolls);
    const nextActivation = activatePlayerUnit(nextRound, chapterOne, "bran");
    expect(nextActivation.state.players.find((unit) => unit.id === "bran"))
      .toMatchObject({ stm: 120, mp: 14 });
  });

  it("allows a nearby Wait stance to counter an enemy attack", () => {
    const positions: Record<string, { x: number; y: number }> = {
      bran: { x: 0, y: 6 },
      lirael: { x: 0, y: 0 },
      mira: { x: 1, y: 0 },
      tobias: { x: 2, y: 0 },
    };
    const map = {
      ...chapterOne,
      fog: false,
      playerUnits: chapterOne.playerUnits.map((unit) => {
        const position = positions[unit.id];
        return position ? { ...unit, position } : unit;
      }),
      enemies: chapterOne.enemies.map((enemy) =>
        enemy.id === "wolf-3"
          ? { ...enemy, position: { x: 1, y: 6 } }
          : enemy,
      ),
    };
    const initial = createSliceBattleState(map);
    const waited = waitPlayer(initial, map, "bran", hitRolls).state;
    const enemyPhase = prepareEnemyPhase(waited, map, hitRolls);
    const enemyHp = enemyPhase.enemies.find((enemy) => enemy.id === "wolf-3")?.hp;
    const result = resolveEnemyTurn(enemyPhase, map, "wolf-3", hitRolls).state;
    const bran = result.players.find((player) => player.id === "bran");
    const wolf = result.enemies.find((enemy) => enemy.id === "wolf-3");

    expect(bran?.counterStance).toBe(true);
    expect(result.log.some((entry) => entry.includes("Bran Ironhand counters")))
      .toBe(true);
    expect(bran?.stm).toBeLessThan(120);
    expect(wolf?.hp).toBeLessThan(enemyHp ?? Infinity);

    const missedResult = resolveEnemyTurn(
      enemyPhase,
      map,
      "wolf-3",
      missRolls,
    ).state;
    const missedBran = missedResult.players.find((player) => player.id === "bran");
    expect(missedBran?.stm).toBe(120);
    expect(
      missedResult.log.some((entry) => entry.includes("Bran Ironhand counters")),
    ).toBe(false);
  });
});
