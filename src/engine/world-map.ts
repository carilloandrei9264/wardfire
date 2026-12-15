import type { GuildRegion } from "./regions";

export type WorldLocationId =
  | "hollow-brook"
  | "whispering-forest"
  | "tidewatch-harbor"
  | "sunken-dungeon"
  | "emberhold-outpost"
  | "ember-caverns"
  | "dawnrest-chapel"
  | "fallen-citadel";

export type CityLocationId =
  | "hollow-brook"
  | "tidewatch-harbor"
  | "emberhold-outpost"
  | "dawnrest-chapel";

export interface WorldLocation {
  id: WorldLocationId;
  name: string;
  type: "city" | "wilderness";
  region: GuildRegion;
  description: string;
  column: number;
  row: number;
  connections: WorldLocationId[];
  unlocksAfter?: string;
}

export const WORLD_LOCATIONS: readonly WorldLocation[] = [
  {
    id: "hollow-brook",
    name: "Hollow Brook",
    type: "city",
    region: "whispering-forest",
    description: "A riverside town and the guild's first safe harbor.",
    column: 1,
    row: 1,
    connections: ["whispering-forest"],
  },
  {
    id: "whispering-forest",
    name: "Whispering Forest",
    type: "wilderness",
    region: "whispering-forest",
    description: "Old roads wind between blighted groves, caves, and the Elder Treant.",
    column: 2,
    row: 1,
    connections: ["hollow-brook", "tidewatch-harbor"],
  },
  {
    id: "tidewatch-harbor",
    name: "Tidewatch Harbor",
    type: "city",
    region: "sunken-dungeon",
    description: "A harbor settlement built above the flooded dungeon routes.",
    column: 3,
    row: 1,
    connections: ["whispering-forest", "sunken-dungeon"],
    unlocksAfter: "ch08",
  },
  {
    id: "sunken-dungeon",
    name: "Sunken Dungeon",
    type: "wilderness",
    region: "sunken-dungeon",
    description: "Flooded halls and sealed vaults lie beneath the harbor roads.",
    column: 4,
    row: 1,
    connections: ["tidewatch-harbor", "emberhold-outpost"],
    unlocksAfter: "ch08",
  },
  {
    id: "emberhold-outpost",
    name: "Emberhold Outpost",
    type: "city",
    region: "ember-caverns",
    description: "A frontier outpost at the edge of the volcanic passes.",
    column: 5,
    row: 1,
    connections: ["sunken-dungeon", "ember-caverns"],
    unlocksAfter: "ch16",
  },
  {
    id: "ember-caverns",
    name: "Ember Caverns",
    type: "wilderness",
    region: "ember-caverns",
    description: "A branching network of ash trails, lava chambers, and hidden routes.",
    column: 6,
    row: 1,
    connections: ["emberhold-outpost", "dawnrest-chapel"],
    unlocksAfter: "ch16",
  },
  {
    id: "dawnrest-chapel",
    name: "Dawnrest Chapel",
    type: "city",
    region: "fallen-citadel",
    description: "A sanctuary that shelters travelers approaching the fallen capital.",
    column: 7,
    row: 1,
    connections: ["ember-caverns", "fallen-citadel"],
    unlocksAfter: "ch24",
  },
  {
    id: "fallen-citadel",
    name: "Fallen Citadel",
    type: "wilderness",
    region: "fallen-citadel",
    description: "A ruined royal road leads through the citadel's divided routes.",
    column: 8,
    row: 1,
    connections: ["dawnrest-chapel"],
    unlocksAfter: "ch24",
  },
] as const;

const locationsById = new Map(WORLD_LOCATIONS.map((location) => [location.id, location]));

export function isWorldLocationId(value: unknown): value is WorldLocationId {
  return typeof value === "string" && locationsById.has(value as WorldLocationId);
}

export function isCityLocationId(value: unknown): value is CityLocationId {
  return isWorldLocationId(value) && locationsById.get(value)?.type === "city";
}

export function getWorldLocation(id: WorldLocationId): WorldLocation {
  const location = locationsById.get(id);
  if (!location) {
    throw new Error(`Unknown world location "${id}".`);
  }
  return location;
}

export function getWorldLocationForRegion(
  region: GuildRegion,
  type: WorldLocation["type"],
): WorldLocation {
  const location = WORLD_LOCATIONS.find((candidate) =>
    candidate.region === region && candidate.type === type,
  );
  if (!location) {
    throw new Error(`No ${type} world location exists for "${region}".`);
  }
  return location;
}

export function isWorldLocationUnlocked(
  id: WorldLocationId,
  clearedCampaignNodeIds: readonly string[],
): boolean {
  const location = getWorldLocation(id);
  return !location.unlocksAfter || clearedCampaignNodeIds.includes(location.unlocksAfter);
}

export function canTravelToWorldLocation(
  currentLocationId: WorldLocationId,
  destinationId: WorldLocationId,
  clearedCampaignNodeIds: readonly string[],
): boolean {
  const current = getWorldLocation(currentLocationId);
  return current.connections.includes(destinationId) &&
    isWorldLocationUnlocked(destinationId, clearedCampaignNodeIds);
}
