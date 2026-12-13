import { describe, expect, it } from "vitest";
import chapterOneData from "../data/ch01.json";
import { parseChapterMap } from "./map";
import {
  activatePlayerUnit,
  basicAttack,
  createSliceBattleState,
  endPlayerPhase,
  getEnemyTurnOrder,
  getEnemyThreatTiles,
  getReachablePlayerTiles,
  getPlayerSkills,
  guardPlayer,
  movePlayer,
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
const missRolls: RandomSource = { next: () => 0.99 };
const hitRolls: RandomSource = { next: () => 0 };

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

describe("Chapter 1 complete battle rules", () => {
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
      doubleRegenPending: true,
    });

    const nextRound = endPlayerPhase(guardState, chapterOne, missRolls);
    const nextActivation = activatePlayerUnit(nextRound, chapterOne, "bran");
    expect(nextActivation.state.players.find((unit) => unit.id === "bran"))
      .toMatchObject({ stm: 120, mp: 14 });
  });
});
