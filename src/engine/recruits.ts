export type RecruitRace = "beastkin" | "dwarf" | "elf" | "human";

export type RecruitRoute =
  | "hidden-trail"
  | "main-pass"
  | "forgotten-stair"
  | "front-gate";

export interface Recruit {
  readonly id: string;
  readonly name: string;
  readonly race: RecruitRace;
  readonly baseClassId: string;
  readonly baseClassName: string;
  readonly subclass: string;
  readonly joinTrigger: string;
  readonly joinNodeId: RecruitCampaignNodeId;
  readonly level: number;
  readonly routeExclusivity?: RecruitRoute;
}

export type RecruitCampaignNodeId =
  | `ch${number}${"" | "-hidden-trail" | "-main-pass" | "-forgotten-stair" | "-front-gate"}`
  | `side-${string}`;

const RECRUIT_NODE_IDS = new Set<RecruitCampaignNodeId>([
  "ch01", "ch02", "ch03", "ch08", "ch09", "ch10", "ch12", "ch16", "ch17",
  "ch20-hidden-trail", "ch20-main-pass", "ch25", "ch26", "ch28-forgotten-stair",
  "ch28-front-gate", "ch30",
  "side-singed-eyebrows", "side-poachers-trail", "side-drowned-lighthouse",
  "side-hand-of-cards", "side-storm-archive", "side-mountain-kitchen",
  "side-scorched-library",
]);

export const RECRUITS = [
  { id: "bran", name: "Bran Ironhand", race: "dwarf", baseClassId: "warrior", baseClassName: "Warrior", subclass: "Blacksmith", joinTrigger: "After the first battle in Chapter 1", joinNodeId: "ch01", level: 3 },
  { id: "lirael", name: "Lirael Windsong", race: "elf", baseClassId: "archer", baseClassName: "Archer", subclass: "Hunter", joinTrigger: "After the Chapter 2 story battle", joinNodeId: "ch02", level: 3 },
  { id: "mira", name: "Mira Hollis", race: "human", baseClassId: "priest", baseClassName: "Priest", subclass: "Herbalist", joinTrigger: "After the Chapter 3 story battle", joinNodeId: "ch03", level: 4 },
  { id: "tobias", name: "Tobias Fenn", race: "human", baseClassId: "fire_mage", baseClassName: "Fire Mage", subclass: "Alchemist", joinTrigger: "After clearing the Singed Eyebrows side mission", joinNodeId: "side-singed-eyebrows", level: 5 },
  { id: "kael", name: "Kael Swiftpaw", race: "beastkin", baseClassId: "thief", baseClassName: "Thief", subclass: "Scout", joinTrigger: "After clearing The Poacher’s Trail side mission", joinNodeId: "side-poachers-trail", level: 5 },
  { id: "sylva", name: "Sylva Greenmantle", race: "elf", baseClassId: "verdant_mage", baseClassName: "Verdant Mage", subclass: "Farmer", joinTrigger: "After defeating the Elder Treant", joinNodeId: "ch08", level: 6 },
  { id: "garrick", name: "Garrick Stonebrow", race: "dwarf", baseClassId: "axeman", baseClassName: "Axeman", subclass: "Miner", joinTrigger: "After the Chapter 9 story battle", joinNodeId: "ch09", level: 8 },
  { id: "isolde", name: "Isolde Verne", race: "human", baseClassId: "swordsman", baseClassName: "Swordsman", subclass: "Tailor", joinTrigger: "After the Chapter 10 story battle", joinNodeId: "ch10", level: 9 },
  { id: "nerys", name: "Nerys Tidecaller", race: "elf", baseClassId: "water_mage", baseClassName: "Water Mage", subclass: "Fisher", joinTrigger: "After clearing The Drowned Lighthouse side mission", joinNodeId: "side-drowned-lighthouse", level: 9 },
  { id: "rook", name: "Rook Ashby", race: "beastkin", baseClassId: "lancer", baseClassName: "Lancer", subclass: "Gambler", joinTrigger: "After clearing A Hand of Cards side mission", joinNodeId: "side-hand-of-cards", level: 10 },
  { id: "fenwick", name: "Fenwick Thrum", race: "human", baseClassId: "bard", baseClassName: "Bard", subclass: "Entertainer", joinTrigger: "After the Chapter 12 story battle", joinNodeId: "ch12", level: 10 },
  { id: "dara", name: "Dara Stonehelm", race: "dwarf", baseClassId: "earth_mage", baseClassName: "Earth Mage", subclass: "Carpenter", joinTrigger: "After defeating the Warden", joinNodeId: "ch16", level: 11 },
  { id: "valka", name: "Valka Emberlance", race: "human", baseClassId: "lancer", baseClassName: "Lancer", subclass: "Caretaker", joinTrigger: "After the Chapter 17 story battle", joinNodeId: "ch17", level: 16 },
  { id: "zephyra", name: "Zephyra Vale", race: "elf", baseClassId: "lightning_mage", baseClassName: "Lightning Mage", subclass: "Scholar", joinTrigger: "After clearing The Storm Archive side mission", joinNodeId: "side-storm-archive", level: 17 },
  { id: "hakon", name: "Hakon Redfang", race: "beastkin", baseClassId: "monk", baseClassName: "Monk", subclass: "Chef", joinTrigger: "After clearing The Mountain Kitchen side mission", joinNodeId: "side-mountain-kitchen", level: 17 },
  { id: "ulrik", name: "Ulrik Valenhart", race: "dwarf", baseClassId: "warrior", baseClassName: "Warrior", subclass: "Tactician", joinTrigger: "After Chapter 20 on the Main Pass route", joinNodeId: "ch20-main-pass", level: 16, routeExclusivity: "main-pass" },
  { id: "orin", name: "Orin Vale", race: "human", baseClassId: "priest", baseClassName: "Priest", subclass: "Scribe", joinTrigger: "After clearing The Scorched Library side mission", joinNodeId: "side-scorched-library", level: 17 },
  { id: "sable", name: "Sable Quickfingers", race: "beastkin", baseClassId: "thief", baseClassName: "Thief", subclass: "Appraiser", joinTrigger: "After Chapter 20 on the Hidden Trail route", joinNodeId: "ch20-hidden-trail", level: 16, routeExclusivity: "hidden-trail" },
  { id: "seraphine", name: "Seraphine Dawnmere", race: "human", baseClassId: "swordsman", baseClassName: "Swordsman", subclass: "Diplomat", joinTrigger: "After the Chapter 25 story battle", joinNodeId: "ch25", level: 21 },
  { id: "mordecai", name: "Mordecai Graves", race: "human", baseClassId: "shaman", baseClassName: "Shaman", subclass: "Brewer", joinTrigger: "After Chapter 28 on the Forgotten Stair route", joinNodeId: "ch28-forgotten-stair", level: 22, routeExclusivity: "forgotten-stair" },
  { id: "thalia", name: "Thalia Frostwind", race: "elf", baseClassId: "archer", baseClassName: "Archer", subclass: "Jeweler", joinTrigger: "After the Chapter 26 story battle", joinNodeId: "ch26", level: 21 },
  { id: "drogan", name: "Drogan Ironbottom", race: "dwarf", baseClassId: "axeman", baseClassName: "Axeman", subclass: "Maid / Butler", joinTrigger: "After Chapter 28 on the Front Gate route", joinNodeId: "ch28-front-gate", level: 22, routeExclusivity: "front-gate" },
  { id: "ivy", name: "Ivy Windrunner", race: "beastkin", baseClassId: "wind_mage", baseClassName: "Wind Mage", subclass: "Merchant", joinTrigger: "After the Chapter 30 story battle", joinNodeId: "ch30", level: 23 },
  { id: "cassian", name: "Cassian Frostmere", race: "elf", baseClassId: "ice_mage", baseClassName: "Ice Mage", subclass: "Enchanter", joinTrigger: "After Chapter 30, before the Chapter 31 battle", joinNodeId: "ch30", level: 24 },
] as const satisfies readonly Recruit[];

export type RecruitRecord = (typeof RECRUITS)[number];
export type RecruitId = RecruitRecord["id"];

const recruitsById = new Map<string, RecruitRecord>();
for (const recruit of RECRUITS) {
  if (recruitsById.has(recruit.id)) {
    throw new Error(`Duplicate recruit id "${recruit.id}".`);
  }
  if (!RECRUIT_NODE_IDS.has(recruit.joinNodeId)) {
    throw new Error(`Unknown recruit join node "${recruit.joinNodeId}".`);
  }
  recruitsById.set(recruit.id, recruit);
}

export function isRecruitId(value: unknown): value is RecruitId {
  return typeof value === "string" && recruitsById.has(value);
}

export function isRecruitCampaignNodeId(value: unknown): value is RecruitCampaignNodeId {
  return typeof value === "string" && RECRUIT_NODE_IDS.has(value as RecruitCampaignNodeId);
}

export function getRecruitById(id: string): Recruit | undefined {
  return recruitsById.get(id);
}

export function getRecruitsUnlockedByClearedNodes(
  clearedNodeIds: ReadonlySet<string>,
): readonly Recruit[] {
  return RECRUITS.filter((recruit) => clearedNodeIds.has(recruit.joinNodeId));
}
