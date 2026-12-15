import type { ChapterMap, EnemyUnit, PlayerUnit } from "./map";

export type CampaignNodeType = "story";

export interface CampaignNode {
  id: string;
  chapterId: string;
  chapterNumber: number;
  title: string;
  level: number;
  region: "whispering-forest" | "sunken-dungeon" | "ember-caverns" | "fallen-citadel";
  objective: string;
  openingScene: string;
  closingScene: string;
  routeId?: CampaignRouteChoice;
}

export interface RouteSplitChoice {
  id: "ember-caverns" | "fallen-citadel";
  title: string;
  routes: readonly {
    id: "hidden-trail" | "main-pass" | "forgotten-stair" | "front-gate";
    title: string;
    description: string;
  }[];
}

export type EmberCavernsRoute = "hidden-trail" | "main-pass";
export type FallenCitadelRoute = "forgotten-stair" | "front-gate";
export type CampaignRouteChoice = EmberCavernsRoute | FallenCitadelRoute;
export type CampaignRouteChoices = Partial<{
  "ember-caverns": EmberCavernsRoute;
  "fallen-citadel": FallenCitadelRoute;
}>;

export const ACT_I_CAMPAIGN_NODES: readonly CampaignNode[] = [
  {
    id: "ch01",
    chapterId: "ch01",
    chapterNumber: 1,
    title: "A Quiet Road",
    level: 1,
    region: "whispering-forest",
    objective: "Rout all enemies",
    openingScene: "The guild caravan reaches a quiet stretch of the Whispering Forest. Before the road is clear, wolves and poachers move out of the brush.",
    closingScene: "Bran Ironhand joins the road ahead. The Guild's first trail has begun.",
  },
  {
    id: "ch02",
    chapterId: "ch02",
    chapterNumber: 2,
    title: "Wolves at Hollow Brook",
    level: 2,
    region: "whispering-forest",
    objective: "Rout all enemies",
    openingScene: "At Hollow Brook, a hunting band has driven the wolves from their den. Lirael's warning arrives just in time.",
    closingScene: "The brook is safe for now. Lirael Windsong joins the party.",
  },
  {
    id: "ch03",
    chapterId: "ch03",
    chapterNumber: 3,
    title: "The Blighted Grove",
    level: 3,
    region: "whispering-forest",
    objective: "Seize the grove",
    openingScene: "A poisoned tree line blocks the old forest road. Mira leads the guild toward the sealed grove.",
    closingScene: "Mira Hollis opens the blight-safe path, and the grove answers with one last tremor.",
  },
  {
    id: "ch04",
    chapterId: "ch04",
    chapterNumber: 4,
    title: "Poacher's Camp",
    level: 3,
    region: "whispering-forest",
    objective: "Rout all enemies",
    openingScene: "Forest Fort signals mark a poacher camp ahead. The guild can end the snares before they reach the deeper woods.",
    closingScene: "The poachers scatter. The trail to Gale Ridge is open.",
  },
  {
    id: "ch05",
    chapterId: "ch05",
    chapterNumber: 5,
    title: "Queen of the Gale",
    level: 4,
    region: "whispering-forest",
    objective: "Defeat the Gale Harpy Queen",
    openingScene: "Wings darken the ridge. The Queen of the Gale has gathered the forest hunters against the guild.",
    closingScene: "The queen falls, and the winds over the ridge fall quiet.",
  },
  {
    id: "ch06",
    chapterId: "ch06",
    chapterNumber: 6,
    title: "Roots in the Dark",
    level: 5,
    region: "whispering-forest",
    objective: "Survive through turn 8",
    openingScene: "The guild enters the root tunnels. Torchlight fades, and something begins hunting them from the dark.",
    closingScene: "The Matron's tunnels fall silent. A trail of ancient roots leads toward the Thornheart.",
  },
  {
    id: "ch07",
    chapterId: "ch07",
    chapterNumber: 7,
    title: "The Thornheart",
    level: 6,
    region: "whispering-forest",
    objective: "Defeat the Thornheart Guardian",
    openingScene: "The Thornheart Guardian blocks the heartwood. Fire is the guild's best chance to break its magic.",
    closingScene: "The guardian releases the heartwood. The Elder Treant is awakening beyond the forest.",
  },
  {
    id: "ch08",
    chapterId: "ch08",
    chapterNumber: 8,
    title: "The Elder Treant",
    level: 8,
    region: "whispering-forest",
    objective: "Defeat the Elder Treant",
    openingScene: "The final grove stands before the Elder Treant. Burn its ancient bloom, or the forest will reclaim it.",
    closingScene: "The Elder Treant falls. Sylva Greenmantle leaves the grove to join the guild.",
  },
] as const;

export interface SideMissionNode {
  id: string;
  title: string;
  region: "whispering-forest" | "sunken-dungeon" | "ember-caverns" | "fallen-citadel";
  unlocksAfter: string;
  level: number;
  objective: string;
  objectiveType: "rout" | "seize" | "survive" | "defeat-boss";
  reward: string;
}

export const SIDE_MISSION_NODES: readonly SideMissionNode[] = [
  { id: "side-singed-eyebrows", title: "Singed Eyebrows", region: "whispering-forest", unlocksAfter: "ch03", level: 3, objective: "Rout all enemies", objectiveType: "rout", reward: "Tobias joins" },
  { id: "side-poachers-trail", title: "The Poacher's Trail", region: "whispering-forest", unlocksAfter: "ch04", level: 4, objective: "Seize the camp", objectiveType: "seize", reward: "Kael joins" },
  { id: "side-sword-in-roots", title: "The Sword in the Roots", region: "whispering-forest", unlocksAfter: "ch08", level: 5, objective: "Defeat the sword guardian", objectiveType: "defeat-boss", reward: "Excalibur" },
  { id: "side-starwatchers-peak", title: "Starwatcher's Peak", region: "whispering-forest", unlocksAfter: "ch08", level: 5, objective: "Survive 8 turns", objectiveType: "survive", reward: "Sagittarius" },
  { id: "side-drowned-lighthouse", title: "The Drowned Lighthouse", region: "sunken-dungeon", unlocksAfter: "ch10", level: 9, objective: "Seize the lighthouse", objectiveType: "seize", reward: "Nerys joins" },
  { id: "side-hand-of-cards", title: "A Hand of Cards", region: "sunken-dungeon", unlocksAfter: "ch11", level: 10, objective: "Rout all enemies", objectiveType: "rout", reward: "Rook joins" },
  { id: "side-drowned-armory", title: "The Drowned Armory", region: "sunken-dungeon", unlocksAfter: "ch13", level: 11, objective: "Defeat the armory guardian", objectiveType: "defeat-boss", reward: "Labrys of Ruin" },
  { id: "side-black-market", title: "The Black Market", region: "sunken-dungeon", unlocksAfter: "ch14", level: 11, objective: "Rout all enemies", objectiveType: "rout", reward: "Nightfall Edge" },
  { id: "side-sunken-library", title: "The Sunken Library", region: "sunken-dungeon", unlocksAfter: "ch16", level: 12, objective: "Defeat the library master", objectiveType: "defeat-boss", reward: "Liber Mortis" },
  { id: "side-storm-archive", title: "The Storm Archive", region: "ember-caverns", unlocksAfter: "ch18", level: 16, objective: "Seize the archive", objectiveType: "seize", reward: "Zephyra joins" },
  { id: "side-mountain-kitchen", title: "The Mountain Kitchen", region: "ember-caverns", unlocksAfter: "ch19", level: 16, objective: "Rout all enemies", objectiveType: "rout", reward: "Hakon joins" },
  { id: "side-mountain-hermit", title: "The Mountain Hermit", region: "ember-caverns", unlocksAfter: "ch22", level: 17, objective: "Defeat the hermit", objectiveType: "defeat-boss", reward: "Vajra Fists" },
  { id: "side-scorched-library", title: "The Scorched Library", region: "ember-caverns", unlocksAfter: "ch22", level: 17, objective: "Seize the library", objectiveType: "seize", reward: "Orin joins" },
  { id: "side-silent-horn", title: "The Silent Horn", region: "ember-caverns", unlocksAfter: "ch24", level: 18, objective: "Survive 8 turns", objectiveType: "survive", reward: "Gjallarhorn" },
  { id: "side-ashes-phoenix", title: "Ashes of the Phoenix", region: "ember-caverns", unlocksAfter: "ch24", level: 18, objective: "Defeat the Phoenix", objectiveType: "defeat-boss", reward: "Phoenix Heart" },
  { id: "side-oath-last-knight", title: "Oath of the Last Knight", region: "fallen-citadel", unlocksAfter: "ch25", level: 20, objective: "Defeat the knight", objectiveType: "defeat-boss", reward: "Durandal" },
  { id: "side-spear-in-crypt", title: "The Spear in the Crypt", region: "fallen-citadel", unlocksAfter: "ch27", level: 21, objective: "Seize the crypt", objectiveType: "seize", reward: "Longinus" },
  { id: "side-convergence", title: "The Convergence", region: "fallen-citadel", unlocksAfter: "ch30", level: 23, objective: "Defeat the convergence", objectiveType: "defeat-boss", reward: "Staff of the Magi" },
  { id: "side-first-prayer", title: "The First Prayer", region: "fallen-citadel", unlocksAfter: "ch31", level: 23, objective: "Defeat the first prayer", objectiveType: "defeat-boss", reward: "Tome of Genesis" },
] as const;

interface StoryNodeSeed {
  id: string;
  chapterId: string;
  chapterNumber: number;
  title: string;
  level: number;
  region: "whispering-forest" | "sunken-dungeon" | "ember-caverns" | "fallen-citadel";
  objective: string;
  objectiveType?: "rout" | "seize" | "survive" | "defeat-boss";
  routeId?: string;
}

const ACT_STORY_SEEDS: readonly StoryNodeSeed[] = [
  { id: "ch09", chapterId: "ch09", chapterNumber: 9, title: "The Drowned Gate", level: 8, region: "sunken-dungeon", objective: "Seize the drowned gate", objectiveType: "seize" },
  { id: "ch10", chapterId: "ch10", chapterNumber: 10, title: "Tidewatch Harbor", level: 9, region: "sunken-dungeon", objective: "Rout all enemies" },
  { id: "ch11", chapterId: "ch11", chapterNumber: 11, title: "Whispers in the Water", level: 9, region: "sunken-dungeon", objective: "Defeat the Tidal Basilisk", objectiveType: "defeat-boss" },
  { id: "ch12", chapterId: "ch12", chapterNumber: 12, title: "The Cultist Cellars", level: 10, region: "sunken-dungeon", objective: "Rout all enemies" },
  { id: "ch13", chapterId: "ch13", chapterNumber: 13, title: "The Colossus Hall", level: 10, region: "sunken-dungeon", objective: "Defeat the Stone Colossus", objectiveType: "defeat-boss" },
  { id: "ch14", chapterId: "ch14", chapterNumber: 14, title: "Flooded Corridors", level: 11, region: "sunken-dungeon", objective: "Survive 10 turns", objectiveType: "survive" },
  { id: "ch15", chapterId: "ch15", chapterNumber: 15, title: "The Frozen Vault", level: 11, region: "sunken-dungeon", objective: "Defeat the Rime Guardian", objectiveType: "defeat-boss" },
  { id: "ch16", chapterId: "ch16", chapterNumber: 16, title: "The Warden", level: 14, region: "sunken-dungeon", objective: "Defeat The Warden", objectiveType: "defeat-boss" },
  { id: "ch17", chapterId: "ch17", chapterNumber: 17, title: "Embers Below", level: 14, region: "ember-caverns", objective: "Rout all enemies" },
  { id: "ch18", chapterId: "ch18", chapterNumber: 18, title: "The Fork", level: 15, region: "ember-caverns", objective: "Seize the cavern fork", objectiveType: "seize" },
  { id: "ch19-hidden-trail", chapterId: "ch19-hidden-trail", chapterNumber: 19, title: "Smoke and Shadow", level: 15, region: "ember-caverns", objective: "Survive 8 turns", objectiveType: "survive", routeId: "hidden-trail" },
  { id: "ch20-hidden-trail", chapterId: "ch20-hidden-trail", chapterNumber: 20, title: "The Ashen Hollow", level: 16, region: "ember-caverns", objective: "Seize the ashen hollow", objectiveType: "seize", routeId: "hidden-trail" },
  { id: "ch21-hidden-trail", chapterId: "ch21-hidden-trail", chapterNumber: 21, title: "Sable's Gambit", level: 16, region: "ember-caverns", objective: "Defeat the Cinder Phoenix", objectiveType: "defeat-boss", routeId: "hidden-trail" },
  { id: "ch19-main-pass", chapterId: "ch19-main-pass", chapterNumber: 19, title: "The Broken Gate", level: 15, region: "ember-caverns", objective: "Rout all enemies", routeId: "main-pass" },
  { id: "ch20-main-pass", chapterId: "ch20-main-pass", chapterNumber: 20, title: "Ulrik's Last Stand", level: 16, region: "ember-caverns", objective: "Survive 8 turns", objectiveType: "survive", routeId: "main-pass" },
  { id: "ch21-main-pass", chapterId: "ch21-main-pass", chapterNumber: 21, title: "The Cinder Golem", level: 16, region: "ember-caverns", objective: "Defeat the Cinder Golem", objectiveType: "defeat-boss", routeId: "main-pass" },
  { id: "ch22", chapterId: "ch22", chapterNumber: 22, title: "Molten Halls", level: 17, region: "ember-caverns", objective: "Defeat the Inferno Elemental", objectiveType: "defeat-boss" },
  { id: "ch23", chapterId: "ch23", chapterNumber: 23, title: "The Drake's Roost", level: 17, region: "ember-caverns", objective: "Defeat the Drake Matriarch", objectiveType: "defeat-boss" },
  { id: "ch24", chapterId: "ch24", chapterNumber: 24, title: "The Infernal Wyrm", level: 20, region: "ember-caverns", objective: "Defeat the Infernal Wyrm", objectiveType: "defeat-boss" },
  { id: "ch25", chapterId: "ch25", chapterNumber: 25, title: "The Hollow Road", level: 20, region: "fallen-citadel", objective: "Rout all enemies" },
  { id: "ch26", chapterId: "ch26", chapterNumber: 26, title: "The Fork", level: 21, region: "fallen-citadel", objective: "Seize the citadel fork", objectiveType: "seize" },
  { id: "ch27-forgotten-stair", chapterId: "ch27-forgotten-stair", chapterNumber: 27, title: "Down the Forgotten Stair", level: 21, region: "fallen-citadel", objective: "Survive 8 turns", objectiveType: "survive", routeId: "forgotten-stair" },
  { id: "ch28-forgotten-stair", chapterId: "ch28-forgotten-stair", chapterNumber: 28, title: "The Sunken Cellar", level: 22, region: "fallen-citadel", objective: "Seize the cellar", objectiveType: "seize", routeId: "forgotten-stair" },
  { id: "ch29-forgotten-stair", chapterId: "ch29-forgotten-stair", chapterNumber: 29, title: "The Revenant's Crypt", level: 22, region: "fallen-citadel", objective: "Defeat the Stormbound Revenant", objectiveType: "defeat-boss", routeId: "forgotten-stair" },
  { id: "ch27-front-gate", chapterId: "ch27-front-gate", chapterNumber: 27, title: "The Siege of Dawnrest", level: 21, region: "fallen-citadel", objective: "Rout all enemies", routeId: "front-gate" },
  { id: "ch28-front-gate", chapterId: "ch28-front-gate", chapterNumber: 28, title: "The Old Estate", level: 22, region: "fallen-citadel", objective: "Defeat the Voidcaller", objectiveType: "defeat-boss", routeId: "front-gate" },
  { id: "ch29-front-gate", chapterId: "ch29-front-gate", chapterNumber: 29, title: "The Fallen Seraph", level: 22, region: "fallen-citadel", objective: "Defeat the Fallen Seraph", objectiveType: "defeat-boss", routeId: "front-gate" },
  { id: "ch30", chapterId: "ch30", chapterNumber: 30, title: "The Throne Approach", level: 23, region: "fallen-citadel", objective: "Survive 10 turns", objectiveType: "survive" },
  { id: "ch31", chapterId: "ch31", chapterNumber: 31, title: "The Last Court", level: 23, region: "fallen-citadel", objective: "Rout all enemies" },
  { id: "ch32", chapterId: "ch32", chapterNumber: 32, title: "The Hollow King", level: 25, region: "fallen-citadel", objective: "Defeat the Hollow King", objectiveType: "defeat-boss" },
] as const;

export const FULL_CAMPAIGN_NODES: readonly CampaignNode[] = [
  ...ACT_I_CAMPAIGN_NODES,
  ...ACT_STORY_SEEDS.map((seed): CampaignNode => ({
    id: seed.id,
    chapterId: seed.chapterId,
    chapterNumber: seed.chapterNumber,
    title: seed.title,
    level: seed.level,
    region: seed.region,
    objective: seed.objective,
    openingScene: `${seed.title} begins. The guild crosses into ${seed.region.replace("-", " ")}.`,
    closingScene: `${seed.title} is complete. The road toward the next chapter is open.`,
    ...(seed.routeId ? { routeId: seed.routeId as CampaignRouteChoice } : {}),
  })),
] as const;

export const ROUTE_SPLITS: readonly RouteSplitChoice[] = [
  {
    id: "ember-caverns",
    title: "The Fork: Ember Caverns",
    routes: [
      { id: "hidden-trail", title: "Hidden Trail", description: "Stealth, fog, and ambush starts." },
      { id: "main-pass", title: "Main Pass", description: "Open assault with larger enemy groups." },
    ],
  },
  {
    id: "fallen-citadel",
    title: "The Fork: Fallen Citadel",
    routes: [
      { id: "forgotten-stair", title: "Forgotten Stair", description: "Crypts, fog, Silence, and Shock." },
      { id: "front-gate", title: "Front Gate", description: "A large siege against Holy and Dark enemies." },
    ],
  },
] as const;

export function getCampaignNode(nodeId: string): CampaignNode | undefined {
  return ACT_I_CAMPAIGN_NODES.find((node) => node.id === nodeId);
}

export function getNextCampaignNode(clearedNodeIds: readonly string[]): CampaignNode | undefined {
  const cleared = new Set(clearedNodeIds);
  return ACT_I_CAMPAIGN_NODES.find((node) => !cleared.has(node.id));
}

export function isCampaignNodeUnlocked(
  nodeId: string,
  clearedNodeIds: readonly string[],
): boolean {
  const index = ACT_I_CAMPAIGN_NODES.findIndex((node) => node.id === nodeId);
  if (index < 0) return false;
  if (index === 0) return true;
  return ACT_I_CAMPAIGN_NODES
    .slice(0, index)
    .every((node) => clearedNodeIds.includes(node.id));
}

export function getActIProgress(clearedNodeIds: readonly string[]): {
  cleared: number;
  total: number;
  percent: number;
} {
  const total = ACT_I_CAMPAIGN_NODES.length;
  const cleared = ACT_I_CAMPAIGN_NODES.filter((node) => clearedNodeIds.includes(node.id)).length;
  return { cleared, total, percent: total === 0 ? 0 : Math.round((cleared / total) * 100) };
}

export function getFullCampaignProgress(clearedNodeIds: readonly string[]): {
  cleared: number;
  total: number;
  percent: number;
} {
  const total = FULL_CAMPAIGN_NODES.length;
  const cleared = FULL_CAMPAIGN_NODES.filter((node) => clearedNodeIds.includes(node.id)).length;
  return { cleared, total, percent: total === 0 ? 0 : Math.round((cleared / total) * 100) };
}

function campaignDimensions(chapterNumber: number): { width: number; height: number } {
  if (chapterNumber >= 30) return { width: 22, height: 15 };
  if (chapterNumber >= 24) return { width: 20, height: 14 };
  if (chapterNumber >= 17) return { width: 18, height: 13 };
  if (chapterNumber >= 9) return { width: 18, height: 12 };
  return { width: 16, height: 11 };
}

export function createCampaignChapterMap(node: CampaignNode): ChapterMap {
  const seed = ACT_STORY_SEEDS.find((candidate) => candidate.id === node.id);
  const { width, height } = campaignDimensions(node.chapterNumber);
  const grid = Array.from({ length: height }, (_, y) =>
    y >= height - 3
      ? "P".repeat(width)
      : Array.from({ length: width }, (_, x) =>
          (x + y * 3) % 11 === 0 ? "F"
            : (x + y * 5) % 17 === 0 ? "R"
              : ".",).join(""),
  );
  const players: PlayerUnit[] = [
    { id: "bran", name: "Bran Ironhand", race: "dwarf", classId: "warrior", className: "Warrior", level: node.level, position: { x: 0, y: height - 2 } },
    { id: "lirael", name: "Lirael Windsong", race: "elf", classId: "archer", className: "Archer", level: node.level, position: { x: 1, y: height - 2 } },
    { id: "mira", name: "Mira Hollis", race: "human", classId: "priest", className: "Priest", level: node.level, position: { x: 2, y: height - 2 } },
    { id: "tobias", name: "Tobias Fenn", race: "human", classId: "fire_mage", className: "Fire Mage", level: node.level, position: { x: 3, y: height - 2 } },
  ];
  const objectiveType = seed?.objectiveType ?? (
    node.objective.toLowerCase().startsWith("rout") ? "rout" :
      node.objective.toLowerCase().startsWith("survive") ? "survive" :
        node.objective.toLowerCase().startsWith("seize") ? "seize" :
          node.objective.toLowerCase().startsWith("defeat") ? "defeat-boss" : "rout"
  );
  const bossId = `${node.id}-boss`;
  const enemyCount = objectiveType === "rout"
    ? Math.min(10, Math.max(6, Math.floor(width / 2)))
    : objectiveType === "defeat-boss" ? 6 : 5;
  const enemies: EnemyUnit[] = Array.from({ length: enemyCount }, (_, index) => {
    const boss = objectiveType === "defeat-boss" && index === enemyCount - 1;
    return {
      id: boss ? bossId : `${node.id}-enemy-${index + 1}`,
      typeId: boss ? "elder_treant" : "mossling",
      name: boss ? node.title.replace(/^(The |A )/, "") : `Campaign Enemy ${index + 1}`,
      role: boss ? "Tank" : index % 3 === 0 ? "Caster" : "Skirmisher",
      glyph: boss ? "B" : index % 2 === 0 ? "E" : "H",
      tag: node.region === "fallen-citadel" ? "UNDEAD" : node.region === "ember-caverns" ? "FIRE" : node.region === "sunken-dungeon" ? "AQUATIC" : "BEAST",
      ai: index % 3 === 0 ? "aggressive" : index % 3 === 1 ? "pack" : "defensive",
      position: {
        x: Math.min(width - 1, width - 3 + (index % 3)),
        y: Math.max(1, 1 + Math.floor(index / 3) * 2),
      },
      ...(boss ? {
        rank: "boss" as const,
        statOverrides: {
          maxHp: 900 + node.level * 35,
          offense: 28 + node.level,
          defense: 24 + node.level,
          magicRes: 22 + node.level,
          speed: 7,
        },
      } : {}),
    };
  });
  return {
    id: node.id,
    region: node.region,
    title: node.title,
    level: node.level,
    width,
    height,
    objective: node.objective,
    objectiveType,
    objectivePosition: objectiveType === "seize" ? { x: width - 2, y: 1 } : undefined,
    objectiveTargetId: objectiveType === "defeat-boss" ? bossId : undefined,
    surviveTurns: objectiveType === "survive" ? (node.chapterNumber >= 30 ? 10 : 8) : undefined,
    turnLimit: undefined,
    fog: node.title.includes("Fog") || node.title.includes("Hollow") || node.title.includes("Shadow") || node.title.includes("Drowned") || node.title.includes("Crypt") || node.title.includes("Stair"),
    ambushStart: node.title.includes("Ambush") || node.title.includes("Shadow") || node.title.includes("Forgotten"),
    deploymentTiles: width * 3,
    grid,
    playerUnits: players,
    enemies,
  };
}

export function createSideMissionMap(side: SideMissionNode): ChapterMap {
  const node: CampaignNode = {
    id: side.id,
    chapterId: side.id,
    chapterNumber: side.level,
    title: side.title,
    level: side.level,
    region: side.region,
    objective: side.objective,
    openingScene: `${side.title} begins.`,
    closingScene: `${side.title} is complete. Reward: ${side.reward}.`,
  };
  const map = createCampaignChapterMap(node);
  return {
    ...map,
    objectiveType: side.objectiveType,
    objectivePosition: side.objectiveType === "seize" ? { x: map.width - 2, y: 1 } : undefined,
    objectiveTargetId: side.objectiveType === "defeat-boss" ? `${side.id}-boss` : undefined,
    surviveTurns: side.objectiveType === "survive" ? 8 : undefined,
  };
}

export function isCampaignRouteChoice(value: unknown): value is CampaignRouteChoice {
  return value === "hidden-trail" ||
    value === "main-pass" ||
    value === "forgotten-stair" ||
    value === "front-gate";
}

export function chooseCampaignRoute(
  choices: CampaignRouteChoices,
  splitId: "ember-caverns" | "fallen-citadel",
  routeId: CampaignRouteChoice,
): CampaignRouteChoices {
  if (splitId === "ember-caverns") {
    if (routeId !== "hidden-trail" && routeId !== "main-pass") {
      throw new Error(`"${routeId}" is not available for Ember Caverns.`);
    }
    if (choices["ember-caverns"] && choices["ember-caverns"] !== routeId) {
      throw new Error("The Ember Caverns route choice is final.");
    }
    return { ...choices, "ember-caverns": routeId };
  }
  if (routeId !== "forgotten-stair" && routeId !== "front-gate") {
    throw new Error(`"${routeId}" is not available for Fallen Citadel.`);
  }
  if (choices["fallen-citadel"] && choices["fallen-citadel"] !== routeId) {
    throw new Error("The Fallen Citadel route choice is final.");
  }
  return { ...choices, "fallen-citadel": routeId };
}
