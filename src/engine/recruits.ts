export type RecruitRoute =
  | "hidden-trail"
  | "main-pass"
  | "forgotten-stair"
  | "front-gate";

export interface Recruit {
  readonly id: string;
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
  { id: "bran", joinTrigger: "After the first battle in Chapter 1", joinNodeId: "ch01", level: 3 },
  { id: "lirael", joinTrigger: "After the Chapter 2 story battle", joinNodeId: "ch02", level: 3 },
  { id: "mira", joinTrigger: "After the Chapter 3 story battle", joinNodeId: "ch03", level: 4 },
  { id: "tobias", joinTrigger: "After clearing the Singed Eyebrows side mission", joinNodeId: "side-singed-eyebrows", level: 5 },
  { id: "kael", joinTrigger: "After clearing The Poacher’s Trail side mission", joinNodeId: "side-poachers-trail", level: 5 },
  { id: "sylva", joinTrigger: "After defeating the Elder Treant", joinNodeId: "ch08", level: 6 },
  { id: "garrick", joinTrigger: "After the Chapter 9 story battle", joinNodeId: "ch09", level: 8 },
  { id: "isolde", joinTrigger: "After the Chapter 10 story battle", joinNodeId: "ch10", level: 9 },
  { id: "nerys", joinTrigger: "After clearing The Drowned Lighthouse side mission", joinNodeId: "side-drowned-lighthouse", level: 9 },
  { id: "rook", joinTrigger: "After clearing A Hand of Cards side mission", joinNodeId: "side-hand-of-cards", level: 10 },
  { id: "fenwick", joinTrigger: "After the Chapter 12 story battle", joinNodeId: "ch12", level: 10 },
  { id: "dara", joinTrigger: "After defeating the Warden", joinNodeId: "ch16", level: 11 },
  { id: "valka", joinTrigger: "After the Chapter 17 story battle", joinNodeId: "ch17", level: 16 },
  { id: "zephyra", joinTrigger: "After clearing The Storm Archive side mission", joinNodeId: "side-storm-archive", level: 17 },
  { id: "hakon", joinTrigger: "After clearing The Mountain Kitchen side mission", joinNodeId: "side-mountain-kitchen", level: 17 },
  { id: "ulrik", joinTrigger: "After Chapter 20 on the Main Pass route", joinNodeId: "ch20-main-pass", level: 16, routeExclusivity: "main-pass" },
  { id: "orin", joinTrigger: "After clearing The Scorched Library side mission", joinNodeId: "side-scorched-library", level: 17 },
  { id: "sable", joinTrigger: "After Chapter 20 on the Hidden Trail route", joinNodeId: "ch20-hidden-trail", level: 16, routeExclusivity: "hidden-trail" },
  { id: "seraphine", joinTrigger: "After the Chapter 25 story battle", joinNodeId: "ch25", level: 21 },
  { id: "mordecai", joinTrigger: "After Chapter 28 on the Forgotten Stair route", joinNodeId: "ch28-forgotten-stair", level: 22, routeExclusivity: "forgotten-stair" },
  { id: "thalia", joinTrigger: "After the Chapter 26 story battle", joinNodeId: "ch26", level: 21 },
  { id: "drogan", joinTrigger: "After Chapter 28 on the Front Gate route", joinNodeId: "ch28-front-gate", level: 22, routeExclusivity: "front-gate" },
  { id: "ivy", joinTrigger: "After the Chapter 30 story battle", joinNodeId: "ch30", level: 23 },
  { id: "cassian", joinTrigger: "After Chapter 30, before the Chapter 31 battle", joinNodeId: "ch30", level: 24 },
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
