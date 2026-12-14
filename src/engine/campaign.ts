export type CampaignNodeType = "story";

export interface CampaignNode {
  id: string;
  chapterId: string;
  chapterNumber: number;
  title: string;
  level: number;
  region: "whispering-forest";
  objective: string;
  openingScene: string;
  closingScene: string;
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
