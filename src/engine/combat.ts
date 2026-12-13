import combatData from "../data/combat.json";
import type {
  ChapterMap,
  EnemyUnit,
  GridPosition,
  PlayerUnit,
  TerrainCode,
} from "./map";

type AttributeTier = "H" | "M" | "L";
type AttributeName = "str" | "dex" | "spd" | "con";

interface NumericRange {
  min: number;
  max: number;
}

interface ClassProfile {
  attributes: Record<AttributeName, string>;
  hpModifier: number;
  defenseModifier: number;
  movement: number;
  weapon?: string;
}

interface RaceProfile {
  movement: number;
  attributes: Record<AttributeName, number>;
}

interface WeaponProfile {
  name: string;
  stat: string;
  weaponPower: number;
  range: NumericRange;
}

interface EnemyRoleProfile {
  hp: number;
  defense: number;
  evasion: number;
  speed: number;
  movement: number;
  range: NumericRange;
}

interface CombatData {
  attributeTiers: Record<AttributeTier, { base: number; growth: number }>;
  races: Record<string, RaceProfile>;
  classes: Record<string, ClassProfile>;
  weapons: Record<string, WeaponProfile>;
  standardEnemy: {
    hp: { base: number; perLevel: number };
    defense: { base: number; perLevel: number };
    speed: { base: number; perLevel: number };
    accuracy: number;
  };
  enemyRoles: Record<string, EnemyRoleProfile>;
  terrain: Record<
    TerrainCode,
    {
      movementCost: number | null;
      defenseBonus: number;
      evasionBonus: number;
    }
  >;
}

const combatConfig: CombatData = combatData;

export interface PlayerAttackProfile {
  weaponName: string;
  offense: number;
  range: NumericRange;
}

export interface PlayerCombatStats {
  maxHp: number;
  attack: number;
  defense: number;
  accuracy: number;
  critRate: number;
  evasion: number;
  speed: number;
  movement: number;
  basicAttack: PlayerAttackProfile | null;
}

export interface EnemyCombatStats {
  maxHp: number;
  defense: number;
  evasion: number;
  speed: number;
  movement: number;
  range: NumericRange;
}

export interface AttackForecast {
  distance: number;
  hitChance: number;
  critChance: number;
  damage: number;
  criticalDamage: number;
  targetDefense: number;
  targetEvasion: number;
  targetTerrain: TerrainCode;
}

function getAttributeValue(
  tierName: string,
  level: number,
  raceOffset: number,
): number {
  if (tierName !== "H" && tierName !== "M" && tierName !== "L") {
    throw new Error(`Unknown attribute tier "${tierName}".`);
  }
  const tier = combatConfig.attributeTiers[tierName];
  return Math.round(tier.base + tier.growth * (level - 1) + raceOffset);
}

function getTerrainProfile(code: string): CombatData["terrain"][TerrainCode] {
  if (!Object.hasOwn(combatConfig.terrain, code)) {
    throw new Error(`No combat terrain data exists for "${code}".`);
  }
  return combatConfig.terrain[code as TerrainCode];
}

export function getTerrainMovementCost(code: string): number | null {
  return getTerrainProfile(code).movementCost;
}

export function derivePlayerCombatStats(unit: PlayerUnit): PlayerCombatStats {
  const classProfile = combatConfig.classes[unit.classId];
  if (!classProfile) {
    throw new Error(`No combat profile exists for class "${unit.classId}".`);
  }
  const raceProfile = combatConfig.races[unit.race];
  if (!raceProfile) {
    throw new Error(`No combat profile exists for race "${unit.race}".`);
  }

  const str = getAttributeValue(
    classProfile.attributes.str,
    unit.level,
    raceProfile.attributes.str,
  );
  const dex = getAttributeValue(
    classProfile.attributes.dex,
    unit.level,
    raceProfile.attributes.dex,
  );
  const spd = getAttributeValue(
    classProfile.attributes.spd,
    unit.level,
    raceProfile.attributes.spd,
  );
  const con = getAttributeValue(
    classProfile.attributes.con,
    unit.level,
    raceProfile.attributes.con,
  );
  const maxHp = Math.round(
    (30 + 4 * con + 6 * unit.level) * classProfile.hpModifier,
  );
  const defense = Math.round(
    (5 + 1.2 * con) * classProfile.defenseModifier,
  );
  const movement = Math.max(3, classProfile.movement + raceProfile.movement);

  let basicAttack: PlayerAttackProfile | null = null;
  let attack = 0;
  if (classProfile.weapon) {
    const weapon = combatConfig.weapons[classProfile.weapon];
    if (!weapon) {
      throw new Error(`No weapon data exists for "${classProfile.weapon}".`);
    }
    if (weapon.stat === "power") {
      attack = 2 * str;
    } else if (weapon.stat === "finesse") {
      attack = str + dex;
    } else {
      throw new Error(`Unknown basic-attack stat "${weapon.stat}".`);
    }
    basicAttack = {
      weaponName: weapon.name,
      offense: attack + weapon.weaponPower,
      range: weapon.range,
    };
  }

  return {
    maxHp,
    attack,
    defense,
    accuracy: 80 + 0.4 * dex,
    critRate: Math.min(75, 2 + 0.2 * dex),
    evasion: 0.4 * spd,
    speed: spd,
    movement,
    basicAttack,
  };
}

export function deriveEnemyCombatStats(
  enemy: EnemyUnit,
  level: number,
): EnemyCombatStats {
  const role = combatConfig.enemyRoles[enemy.role];
  if (!role) {
    throw new Error(`No combat profile exists for enemy role "${enemy.role}".`);
  }
  const baseHp =
    combatConfig.standardEnemy.hp.base +
    combatConfig.standardEnemy.hp.perLevel * level;
  const baseDefense =
    combatConfig.standardEnemy.defense.base +
    combatConfig.standardEnemy.defense.perLevel * level;
  const baseSpeed =
    combatConfig.standardEnemy.speed.base +
    combatConfig.standardEnemy.speed.perLevel * level;

  return {
    maxHp: Math.round(baseHp * role.hp),
    defense: baseDefense * role.defense,
    evasion: role.evasion,
    speed: baseSpeed * role.speed,
    movement: role.movement,
    range: role.range,
  };
}

function getManhattanDistance(
  first: GridPosition,
  second: GridPosition,
): number {
  return Math.abs(first.x - second.x) + Math.abs(first.y - second.y);
}

export function forecastBasicAttack(
  attacker: PlayerUnit & PlayerCombatStats,
  attackerPosition: GridPosition,
  target: EnemyUnit & EnemyCombatStats & { hp: number },
  map: ChapterMap,
): AttackForecast {
  if (!attacker.basicAttack) {
    throw new Error(`${attacker.name} has no M1 weapon-based basic attack.`);
  }
  if (target.hp <= 0) {
    throw new Error(`${target.name} is already defeated.`);
  }

  const distance = getManhattanDistance(attackerPosition, target.position);
  if (
    distance < attacker.basicAttack.range.min ||
    distance > attacker.basicAttack.range.max
  ) {
    throw new Error(`${target.name} is outside ${attacker.name}'s attack range.`);
  }
  const terrainCode = map.grid[target.position.y]?.[target.position.x];
  if (!terrainCode) {
    throw new Error(`Target "${target.id}" has no terrain data.`);
  }
  const terrain = getTerrainProfile(terrainCode);
  const targetDefense =
    target.defense * (1 + terrain.defenseBonus / 100);
  const targetEvasion = target.evasion + terrain.evasionBonus;
  const hitChance = Math.max(
    20,
    Math.min(100, attacker.accuracy - targetEvasion),
  );
  const rawDamage =
    (attacker.basicAttack.offense * 100) / (100 + targetDefense);

  return {
    distance,
    hitChance,
    critChance: attacker.critRate,
    damage: Math.max(1, Math.floor(rawDamage)),
    criticalDamage: Math.max(1, Math.floor(rawDamage * 1.5)),
    targetDefense,
    targetEvasion,
    targetTerrain: terrainCode as TerrainCode,
  };
}
