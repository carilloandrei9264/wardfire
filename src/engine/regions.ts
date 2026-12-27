import type { BattleWeather } from "./map";

export const GUILD_REGIONS = {
  "whispering-forest": { name: "Whispering Forest", ambushChance: 0.1 },
  "sunken-dungeon": { name: "Sunken Dungeon", ambushChance: 0.15 },
  "ember-caverns": { name: "Ember Caverns", ambushChance: 0.2 },
  "fallen-citadel": { name: "Fallen Citadel", ambushChance: 0.25 },
} as const;

export type GuildRegion = keyof typeof GUILD_REGIONS;

export function getRegionWeather(region: GuildRegion): BattleWeather {
  if (region === "sunken-dungeon") return "rain";
  if (region === "ember-caverns") return "sandstorm";
  if (region === "fallen-citadel") return "night";
  return "clear";
}

export function isGuildRegion(value: unknown): value is GuildRegion {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(GUILD_REGIONS, value);
}
