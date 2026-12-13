import { deriveEnemyCombatStats, derivePlayerCombatStats, forecastBasicAttack } from "./combat";
import { findReachableTiles, type ReachableTile } from "./movement";
import type {
  ChapterMap,
  EnemyUnit,
  GridPosition,
  PlayerUnit,
} from "./map";
import type {
  EnemyCombatStats,
  PlayerCombatStats,
  AttackForecast,
} from "./combat";

export interface BattlePlayer extends PlayerUnit, PlayerCombatStats {
  hp: number;
  hasMoved: boolean;
  hasActed: boolean;
  turnEnded: boolean;
}

export interface BattleEnemy extends EnemyUnit, EnemyCombatStats {
  hp: number;
}

export interface BattleState {
  turn: number;
  playerUnits: BattlePlayer[];
  enemies: BattleEnemy[];
  victory: boolean;
}

export interface AttackRolls {
  hit: number;
  critical: number;
}

export interface AttackResolution {
  state: BattleState;
  forecast: AttackForecast;
  hit: boolean;
  critical: boolean;
  damage: number;
  defeated: boolean;
}

export function createBattleState(map: ChapterMap): BattleState {
  const playerUnits = map.playerUnits.map((unit) => {
    const stats = derivePlayerCombatStats(unit);
    return {
      ...unit,
      ...stats,
      hp: stats.maxHp,
      hasMoved: false,
      hasActed: false,
      turnEnded: false,
    };
  });
  const enemies = map.enemies.map((enemy) => {
    const stats = deriveEnemyCombatStats(enemy, map.level);
    return { ...enemy, ...stats, hp: stats.maxHp };
  });

  return { turn: 1, playerUnits, enemies, victory: false };
}

function getPlayerUnit(state: BattleState, unitId: string): BattlePlayer {
  const unit = state.playerUnits.find((candidate) => candidate.id === unitId);
  if (!unit) {
    throw new Error(`Player unit "${unitId}" does not exist.`);
  }
  return unit;
}

function getEnemy(state: BattleState, enemyId: string): BattleEnemy {
  const enemy = state.enemies.find((candidate) => candidate.id === enemyId);
  if (!enemy) {
    throw new Error(`Enemy "${enemyId}" does not exist.`);
  }
  return enemy;
}

export function getReachableTiles(
  state: BattleState,
  map: ChapterMap,
  unitId: string,
): ReachableTile[] {
  const unit = getPlayerUnit(state, unitId);
  if (state.victory || unit.hp <= 0 || unit.hasMoved || unit.hasActed || unit.turnEnded) {
    return [];
  }
  return findReachableTiles(
    map,
    unit,
    state.playerUnits,
    state.enemies.filter((enemy) => enemy.hp > 0),
  );
}

export function getAttackableEnemies(
  state: BattleState,
  unitId: string,
): BattleEnemy[] {
  const attacker = getPlayerUnit(state, unitId);
  const basicAttack = attacker.basicAttack;
  if (state.victory || !basicAttack || attacker.hp <= 0 || attacker.hasActed || attacker.turnEnded) {
    return [];
  }
  return state.enemies.filter((enemy) => {
    if (enemy.hp <= 0) {
      return false;
    }
    const distance =
      Math.abs(attacker.position.x - enemy.position.x) +
      Math.abs(attacker.position.y - enemy.position.y);
    return (
      distance >= basicAttack.range.min &&
      distance <= basicAttack.range.max
    );
  });
}

export function movePlayerUnit(
  state: BattleState,
  map: ChapterMap,
  unitId: string,
  destination: GridPosition,
): { state: BattleState; path: GridPosition[]; movementCost: number } {
  const unit = getPlayerUnit(state, unitId);
  if (state.victory) {
    throw new Error("Cannot move after battle victory.");
  }
  if (unit.hp <= 0) {
    throw new Error(`${unit.name} is defeated and cannot move.`);
  }
  if (unit.hasMoved || unit.hasActed || unit.turnEnded) {
    throw new Error(`${unit.name} cannot move again this turn.`);
  }
  const reachable = getReachableTiles(state, map, unitId).find(
    (tile) =>
      tile.position.x === destination.x &&
      tile.position.y === destination.y,
  );
  if (!reachable) {
    throw new Error("That tile is not a legal destination within movement range.");
  }

  return {
    state: {
      ...state,
      playerUnits: state.playerUnits.map((player) =>
        player.id === unitId
          ? {
              ...player,
              position: destination,
              hasMoved: true,
            }
          : player,
      ),
    },
    path: reachable.path,
    movementCost: reachable.cost,
  };
}

export function waitPlayerUnit(
  state: BattleState,
  unitId: string,
): BattleState {
  const unit = getPlayerUnit(state, unitId);
  if (state.victory) {
    throw new Error("Cannot act after battle victory.");
  }
  if (unit.hp <= 0) {
    throw new Error(`${unit.name} is defeated and cannot wait.`);
  }
  if (unit.turnEnded) {
    throw new Error(`${unit.name} has already ended their turn.`);
  }
  return {
    ...state,
    playerUnits: state.playerUnits.map((player) =>
      player.id === unitId ? { ...player, turnEnded: true } : player,
    ),
  };
}

export function resolvePlayerBasicAttack(
  state: BattleState,
  map: ChapterMap,
  attackerId: string,
  targetId: string,
  rolls: AttackRolls,
): AttackResolution {
  if (
    !Number.isFinite(rolls.hit) ||
    rolls.hit < 0 ||
    rolls.hit >= 1 ||
    !Number.isFinite(rolls.critical) ||
    rolls.critical < 0 ||
    rolls.critical >= 1
  ) {
    throw new Error("Attack rolls must be finite values in the range [0, 1).");
  }
  const attacker = getPlayerUnit(state, attackerId);
  const target = getEnemy(state, targetId);
  if (state.victory) {
    throw new Error("The battle has already been won.");
  }
  if (attacker.hp <= 0) {
    throw new Error(`${attacker.name} is defeated and cannot attack.`);
  }
  if (attacker.hasActed || attacker.turnEnded) {
    throw new Error(`${attacker.name} has already used their action.`);
  }

  const forecast = forecastBasicAttack(attacker, attacker.position, target, map);
  const hit = rolls.hit * 100 < forecast.hitChance;
  const critical = hit && rolls.critical * 100 < forecast.critChance;
  const damage = hit
    ? critical
      ? forecast.criticalDamage
      : forecast.damage
    : 0;
  const updatedEnemies = state.enemies.map((enemy) =>
    enemy.id === targetId ? { ...enemy, hp: Math.max(0, enemy.hp - damage) } : enemy,
  );
  const updatedPlayers = state.playerUnits.map((player) =>
    player.id === attackerId
      ? { ...player, hasActed: true, turnEnded: true }
      : player,
  );
  const nextState: BattleState = {
    ...state,
    playerUnits: updatedPlayers,
    enemies: updatedEnemies,
    victory: updatedEnemies.every((enemy) => enemy.hp <= 0),
  };

  return {
    state: nextState,
    forecast,
    hit,
    critical,
    damage,
    defeated: target.hp > 0 && target.hp <= damage,
  };
}

export function beginNextPlayerPhase(state: BattleState): BattleState {
  if (state.victory) {
    throw new Error("The battle has already been won.");
  }
  return {
    ...state,
    turn: state.turn + 1,
    playerUnits: state.playerUnits.map((unit) => ({
      ...unit,
      hasMoved: false,
      hasActed: false,
      turnEnded: false,
    })),
  };
}

