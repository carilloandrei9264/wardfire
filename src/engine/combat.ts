import combatData from "../data/combat.json";
import sliceOneData from "../data/slice1.json";
import type {
  ChapterMap,
  EnemyUnit,
  GridPosition,
  PlayerUnit,
  TerrainCode,
} from "./map";

type AttributeTier = "H" | "M" | "L";
type AttributeName = "str" | "dex" | "spd" | "con" | "int" | "fth";
type ClassAttributes = Record<AttributeName, string> & { cha?: string };
type ResourcePool = "physical" | "caster" | "support";

interface NumericRange {
  min: number;
  max: number;
}

interface ClassProfile {
  attributes: ClassAttributes;
  hpModifier: number;
  defenseModifier: number;
  movement: number;
  weapon?: string;
  pool: string;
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
  offense: number;
  defense: number;
  magicRes: number;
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
    offense: { base: number; perLevel: number };
    defense: { base: number; perLevel: number };
    magicRes: { base: number; perLevel: number };
    speed: { base: number; perLevel: number };
    accuracy: number;
    critRate: number;
  };
  enemyRoles: Record<string, EnemyRoleProfile>;
  terrain: Record<
    TerrainCode,
    {
      movementCost: number | null;
      defenseBonus: number;
      evasionBonus: number;
      accuracyPenalty?: number;
      healPercent?: number;
    }
  >;
}

const combatConfig: CombatData = combatData;
const resourceConfig = sliceOneData.resources;

function isResourcePool(value: string): value is ResourcePool {
  return value === "physical" || value === "caster" || value === "support";
}

export interface PlayerAttackProfile {
  weaponName: string;
  offense: number;
  range: NumericRange;
}

export interface PlayerCombatStats {
  maxHp: number;
  attack: number;
  magic: number;
  faithPower: number;
  defense: number;
  magicRes: number;
  statusResistance: number;
  accuracy: number;
  critRate: number;
  evasion: number;
  speed: number;
  charisma: number;
  movement: number;
  resourcePool: ResourcePool;
  maxStm: number;
  maxMp: number;
  stmRegen: number;
  mpRegen: number;
  basicAttack: PlayerAttackProfile | null;
}

export interface EnemyCombatStats {
  maxHp: number;
  offense: number;
  defense: number;
  magicRes: number;
  statusResistance: number;
  accuracy: number;
  critRate: number;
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

export function getCombatTerrainBonuses(
  code: string,
): { defenseBonus: number; evasionBonus: number } {
  const terrain = getTerrainProfile(code);
  return {
    defenseBonus: terrain.defenseBonus,
    evasionBonus: terrain.evasionBonus,
  };
}

export function getTerrainAccuracyPenalty(code: string): number {
  return getTerrainProfile(code).accuracyPenalty ?? 0;
}

export function getTerrainHealPercent(code: string): number {
  return getTerrainProfile(code).healPercent ?? 0;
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
  const int = getAttributeValue(
    classProfile.attributes.int,
    unit.level,
    raceProfile.attributes.int,
  );
  const fth = getAttributeValue(
    classProfile.attributes.fth,
    unit.level,
    raceProfile.attributes.fth,
  );
  const cha = getAttributeValue(
    classProfile.attributes.cha ?? "L",
    unit.level,
    0,
  );
  const maxHp = Math.round(
    (30 + 4 * con + 6 * unit.level) * classProfile.hpModifier,
  );
  const defense = Math.round(
    (5 + 1.2 * con) * classProfile.defenseModifier,
  ) + (unit.equipmentDefenseBonus ?? 0);
  const magicRes = 4 + 0.8 * (int + fth) + (unit.equipmentMagicResistanceBonus ?? 0);
  const movement = Math.max(3, classProfile.movement + raceProfile.movement);
  if (!isResourcePool(classProfile.pool)) {
    throw new Error(`Unknown resource pool "${classProfile.pool}".`);
  }
  const resources = resourceConfig[classProfile.pool];

  let basicAttack: PlayerAttackProfile | null = null;
  let attack = 0;
  if (classProfile.weapon) {
    const weapon = combatConfig.weapons[classProfile.weapon];
    if (!weapon) {
      throw new Error(`No weapon data exists for "${classProfile.weapon}".`);
    }
    let weaponOffense: number;
    if (weapon.stat === "power") {
      attack = weaponOffense = 2 * str;
    } else if (weapon.stat === "finesse") {
      attack = weaponOffense = str + dex;
    } else if (weapon.stat === "magic") {
      weaponOffense = 2 * int;
    } else if (weapon.stat === "faith") {
      weaponOffense = 2 * fth;
    } else if (weapon.stat === "charisma") {
      weaponOffense = 2 * cha;
    } else {
      throw new Error(`Unknown basic-attack stat "${weapon.stat}".`);
    }
    basicAttack = {
      weaponName: weapon.name,
      offense: weaponOffense +
        weapon.weaponPower +
        (weapon.stat === "magic" ? unit.equipmentMagicBonus ?? 0 : 0) +
        (weapon.stat === "faith" ? unit.equipmentFaithPowerBonus ?? 0 : 0) +
        (weapon.stat === "charisma" ? 0 : unit.equipmentAttackBonus ?? 0),
      range: weapon.range,
    };
  }

  return {
    maxHp,
    attack: attack + (unit.equipmentAttackBonus ?? 0),
    magic: 2 * int + (unit.equipmentMagicBonus ?? 0),
    faithPower: 2 * fth + (unit.equipmentFaithPowerBonus ?? 0),
    defense,
    magicRes,
    statusResistance: magicRes * 0.4,
    accuracy: 80 + 0.4 * dex + (unit.equipmentAccuracyBonus ?? 0),
    critRate: Math.min(75, 2 + 0.2 * dex + (unit.equipmentCritRateBonus ?? 0)),
    evasion: 0.4 * spd + (unit.equipmentEvasionBonus ?? 0),
    speed: spd,
    charisma: cha,
    movement,
    resourcePool: classProfile.pool,
    maxStm: resources.maxStm,
    maxMp: resources.maxMp,
    stmRegen: resources.stmRegen,
    mpRegen: resources.mpRegen,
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
  const baseOffense =
    combatConfig.standardEnemy.offense.base +
    combatConfig.standardEnemy.offense.perLevel * level;
  const baseMagicRes =
    combatConfig.standardEnemy.magicRes.base +
    combatConfig.standardEnemy.magicRes.perLevel * level;
  const maxHp = enemy.statOverrides?.maxHp ??
    Math.round(baseHp * role.hp);
  const offense = enemy.statOverrides?.offense ??
    baseOffense * role.offense;
  const defense = enemy.statOverrides?.defense ??
    (baseDefense * role.defense);
  const magicRes = enemy.statOverrides?.magicRes ??
    (baseMagicRes * role.magicRes);

  return {
    maxHp,
    offense,
    defense,
    magicRes,
    statusResistance: magicRes * 0.4,
    accuracy: combatConfig.standardEnemy.accuracy,
    critRate: combatConfig.standardEnemy.critRate,
    evasion: role.evasion,
    speed: enemy.statOverrides?.speed ?? (baseSpeed * role.speed),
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
  const forestAccuracyPenalty =
    terrainCode === "F" && distance >= 2
      ? getTerrainAccuracyPenalty("F")
      : 0;
  const hitChance = Math.max(
    20,
    Math.min(100, attacker.accuracy - targetEvasion - forestAccuracyPenalty),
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
