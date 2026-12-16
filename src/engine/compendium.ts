import { deriveEnemyCombatStats, derivePlayerCombatStats } from "./combat";
import type { EnemyCombatStats, PlayerCombatStats } from "./combat";
import { GUILD_SUBCLASSES, PLAYER_CLASSES } from "./character-catalog";
import {
  CONSUMABLE_RECIPES,
  EQUIPMENT,
  EQUIPMENT_PASSIVE_DESCRIPTIONS,
  EQUIPMENT_RECIPES,
} from "./guild";
import type { ChapterMap, EnemyUnit } from "./map";
import {
  getPromotionOptions,
  getPromotionSkillKit,
} from "./promotions";
import {
  getEnemyAbilities,
  getEnemyDrops,
  getPlayerSkillCatalog,
  type EnemyAbilityDefinition,
  type EnemyDropDefinition,
  type SkillDefinition,
} from "./slice-battle";

export interface CompendiumSkill {
  id: string;
  definition: SkillDefinition;
}

export interface CompendiumPromotion {
  id: string;
  name: string;
  path: string;
  requiresElement: boolean;
  skills: CompendiumSkill[];
}

export interface CompendiumClass {
  id: string;
  name: string;
  stats: PlayerCombatStats;
  skills: CompendiumSkill[];
  promotions: CompendiumPromotion[];
}

export interface CompendiumSubclass {
  id: string;
  name: string;
  description: string;
  recipes: {
    name: string;
    materials: Record<string, number>;
    goldFee: number;
    blueprints?: Record<string, number>;
  }[];
}

export interface CompendiumEquipment {
  id: string;
  name: string;
  rarity: string;
  slot: string;
  classIds: string[];
  bonuses: Record<string, number>;
  price: number;
  shopAvailable: boolean;
  passiveDescription?: string;
  recipe?: {
    materials: Record<string, number>;
    goldFee: number;
    crafterSubclasses: string[];
    blueprints?: Record<string, number>;
  };
}

export interface CompendiumEnemy {
  id: string;
  name: string;
  tag: string;
  role: string;
  ai: string;
  referenceRank: string;
  ranks: string[];
  weaknesses: string[];
  referenceLevel: number;
  levelRange: [number, number];
  stats: EnemyCombatStats;
  abilities: { id: string; definition: EnemyAbilityDefinition }[];
  drops?: EnemyDropDefinition;
}

const skillCatalog = getPlayerSkillCatalog().map(({ id, skill }) => ({
  id,
  definition: skill,
}));

const subclassDescriptions: Record<string, string> = {
  blacksmith: "Can craft the weapons, armor, helmets, and shields assigned to Blacksmith recipes.",
  carpenter: "Can craft the wooden weapons and shields assigned to Carpenter recipes.",
  tailor: "Can craft the clothing, armor, and accessories assigned to Tailor recipes.",
  jeweler: "Can craft the accessories assigned to Jeweler recipes.",
  enchanter: "No unique passive or recipe is currently defined for this profession.",
  alchemist: "Can craft high-tier potions and ethers using Alchemist recipes.",
  herbalist: "Can craft remedies and calming incense, and specializes in Foraging dispatches.",
  brewer: "No unique passive or recipe is currently defined for this profession.",
  chef: "No unique passive or recipe is currently defined for this profession.",
  farmer: "No unique passive or recipe is currently defined for this profession.",
  "maid-butler": "Maid and Butler guild members can recover wounded companions.",
  miner: "Specializes in Mining dispatches and improves their gathering results.",
  fisher: "Specializes in Fishing dispatches and improves their gathering results.",
  hunter: "Specializes in Hunting dispatches and reduces their ambush chance.",
  scout: "Specializes in Foraging dispatches and reduces dispatch ambush chance.",
  scribe: "Can craft the books and tomes assigned to Scribe recipes.",
  scholar: "Improves training experience and supports research dispatches.",
  appraiser: "Can lead Appraisal dispatches; each Appraiser opens up to three curios.",
  merchant: "Increases the gold reward from Trade dispatches by 25%.",
  gambler: "Improves the odds of favorable outcomes on Gambling dispatches.",
  entertainer: "Can lead Performance dispatches, which return gold and raise morale.",
  diplomat: "Can lead advanced Diplomacy dispatches and earn settlement Favor.",
  tactician: "No unique passive or recipe is currently defined for this profession.",
  caretaker: "No unique passive or recipe is currently defined for this profession.",
};

function normalizeId(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function getBestiaryEntryId(
  enemy: Pick<EnemyUnit, "id" | "typeId" | "name">,
): string {
  if (enemy.typeId) return normalizeId(enemy.typeId);
  const legacyType = /^(wolf|boar|slime)-/i.exec(enemy.id)?.[1];
  return legacyType ? legacyType.toLowerCase() : normalizeId(enemy.name);
}

export function getDefeatedBestiaryEntryIds(
  enemies: readonly (Pick<EnemyUnit, "id" | "typeId" | "name"> & { defeated: boolean })[],
): string[] {
  return enemies.filter((enemy) => enemy.defeated).map(getBestiaryEntryId);
}

export function getPromotionEntryId(name: string): string {
  return `promotion:${normalizeId(name)}`;
}

function getPromotionSkills(className: string, path: string): CompendiumSkill[] {
  const kit = getPromotionSkillKit(className);
  const kitNames = new Set([
    ...(kit?.shared ?? []),
    ...(kit?.signature ?? []),
    ...(kit?.technique ?? []),
  ]);
  return skillCatalog.filter(({ definition }) =>
    definition.classId === className ||
    definition.classId === `promotion-${path}` ||
    kitNames.has(definition.name),
  );
}

export function getCompendiumClasses(): CompendiumClass[] {
  const template = {
    id: "codex-template",
    name: "Codex",
    race: "human" as const,
    classId: "warrior",
    className: "Warrior",
    level: 1,
    position: { x: 0, y: 0 },
  };
  return PLAYER_CLASSES.map((playerClass) => ({
    id: playerClass.id,
    name: playerClass.name,
    stats: derivePlayerCombatStats({
      ...template,
      classId: playerClass.id,
      className: playerClass.name,
    }),
    skills: skillCatalog.filter(({ definition }) => definition.classId === playerClass.id),
    promotions: getPromotionOptions(playerClass.id).map((promotion) => ({
      id: getPromotionEntryId(promotion.promotedClassName),
      name: promotion.promotedClassName,
      path: promotion.path,
      requiresElement: promotion.requiresElement,
      skills: getPromotionSkills(promotion.promotedClassName, promotion.path),
    })),
  }));
}

export function getCompendiumSubclasses(): CompendiumSubclass[] {
  return GUILD_SUBCLASSES.map((name) => {
    const id = name.toLowerCase();
    const key = normalizeId(name);
    const equipmentRecipes = EQUIPMENT_RECIPES
      .filter((recipe) => recipe.crafterSubclasses.includes(id))
      .map((recipe) => {
        const equipment = EQUIPMENT.find((candidate) => candidate.id === recipe.equipmentId);
        if (!equipment) {
          throw new Error(`Equipment recipe references missing item "${recipe.equipmentId}".`);
        }
        return {
          name: equipment.name,
          materials: recipe.materials,
          goldFee: recipe.goldFee,
          blueprints: recipe.blueprints,
        };
      });
    const consumableRecipes = CONSUMABLE_RECIPES
      .filter((recipe) => recipe.crafterSubclasses.includes(id))
      .map((recipe) => ({
        name: toDisplayName(recipe.itemId),
        materials: recipe.materials,
        goldFee: recipe.goldFee,
      }));
    return {
      id,
      name,
      description: subclassDescriptions[key] ??
        "No unique passive or recipe is currently defined for this profession.",
      recipes: [...equipmentRecipes, ...consumableRecipes],
    };
  });
}

function toDisplayName(id: string): string {
  return id.replaceAll("_", " ").replaceAll("-", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function getCompendiumEquipment(): CompendiumEquipment[] {
  return EQUIPMENT.map((equipment) => {
    const recipe = EQUIPMENT_RECIPES.find((candidate) => candidate.equipmentId === equipment.id);
    const bonuses: Record<string, number> = {};
    for (const [label, value] of Object.entries({
      Attack: equipment.attackBonus,
      Defense: equipment.defenseBonus,
      Magic: equipment.magicBonus,
      "Faith Power": equipment.faithPowerBonus,
      "Magic Resistance": equipment.magicResistanceBonus,
      Accuracy: equipment.accuracyBonus,
      "Critical Rate": equipment.critRateBonus,
      Evasion: equipment.evasionBonus,
    })) {
      if (value) bonuses[label] = value;
    }
    return {
      id: equipment.id,
      name: equipment.name,
      rarity: equipment.rarity ?? "common",
      slot: equipment.slot,
      classIds: equipment.classIds.map((id) =>
        id === "*" ? "All classes" :
          PLAYER_CLASSES.find((playerClass) => playerClass.id === id)?.name ?? toDisplayName(id),
      ),
      bonuses,
      price: equipment.price,
      shopAvailable: equipment.shopAvailable !== false,
      passiveDescription: equipment.passiveId
        ? EQUIPMENT_PASSIVE_DESCRIPTIONS[equipment.passiveId]
        : undefined,
      recipe: recipe ? {
        materials: recipe.materials,
        goldFee: recipe.goldFee,
        crafterSubclasses: recipe.crafterSubclasses,
        blueprints: recipe.blueprints,
      } : undefined,
    };
  });
}

const rankOrder = ["normal", "elite", "mini-boss", "boss"];

function compareRanks(first: string, second: string): number {
  return rankOrder.indexOf(first) - rankOrder.indexOf(second);
}

export function getCompendiumBestiary(maps: readonly ChapterMap[]): CompendiumEnemy[] {
  const entries = new Map<string, CompendiumEnemy>();
  for (const map of maps) {
    const enemies = [
      ...map.enemies,
      ...(map.waves ?? []).flatMap((wave) => wave.enemies),
    ];
    for (const enemy of enemies) {
      const id = getBestiaryEntryId(enemy);
      const current = entries.get(id);
      if (!current) {
        entries.set(id, createBestiaryEntry(enemy, map.level));
        continue;
      }
      if (!current.ranks.includes(enemy.rank ?? "normal")) {
        current.ranks.push(enemy.rank ?? "normal");
        current.ranks.sort(compareRanks);
      }
      current.weaknesses = [...new Set([
        ...current.weaknesses,
        ...(enemy.weaknesses ?? []),
      ])].sort();
      current.levelRange = [
        Math.min(current.levelRange[0], map.level),
        Math.max(current.levelRange[1], map.level),
      ];
      const knownAbilities = new Set(current.abilities.map(({ id: abilityId }) => abilityId));
      for (const ability of getEnemyAbilities(enemy)) {
        if (!knownAbilities.has(ability.id)) {
          current.abilities.push({ id: ability.id, definition: ability.ability });
        }
      }
    }
  }
  return [...entries.values()].sort((first, second) => first.name.localeCompare(second.name));
}

function createBestiaryEntry(enemy: EnemyUnit, level: number): CompendiumEnemy {
  return {
    id: getBestiaryEntryId(enemy),
    name: enemy.name,
    tag: enemy.tag,
    role: enemy.role,
    ai: enemy.ai,
    referenceRank: enemy.rank ?? "normal",
    ranks: [enemy.rank ?? "normal"],
    weaknesses: [...new Set(enemy.weaknesses ?? [])].sort(),
    referenceLevel: level,
    levelRange: [level, level],
    stats: deriveEnemyCombatStats(enemy, level),
    abilities: getEnemyAbilities(enemy).map(({ id, ability }) => ({
      id,
      definition: ability,
    })),
    drops: getEnemyDrops(enemy.name),
  };
}

export function formatCompendiumId(value: string): string {
  return toDisplayName(value);
}

export function formatCompendiumNumber(value: number): string {
  return String(Number(value.toFixed(2)));
}
