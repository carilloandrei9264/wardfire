import { describe, expect, it } from "vitest";
import {
  canTravelToWorldLocation,
  getWorldLocation,
  getWorldLocationForRegion,
  isWorldLocationUnlocked,
  WORLD_LOCATIONS,
} from "./world-map";

describe("authored world map", () => {
  it("defines a fixed city and wilderness stop for each campaign region", () => {
    const regions = new Set(WORLD_LOCATIONS.map((location) => location.region));
    for (const region of regions) {
      expect(getWorldLocationForRegion(region, "city").type).toBe("city");
      expect(getWorldLocationForRegion(region, "wilderness").type).toBe("wilderness");
    }
    expect(WORLD_LOCATIONS.every((location) => location.connections.length > 0)).toBe(true);
  });

  it("allows travel only along authored connections after their unlock battle", () => {
    expect(canTravelToWorldLocation("hollow-brook", "whispering-forest", [])).toBe(true);
    expect(canTravelToWorldLocation("whispering-forest", "tidewatch-harbor", [])).toBe(false);
    expect(isWorldLocationUnlocked("tidewatch-harbor", ["ch08"])).toBe(true);
    expect(canTravelToWorldLocation(
      "whispering-forest",
      "tidewatch-harbor",
      ["ch08"],
    )).toBe(true);
    expect(canTravelToWorldLocation("hollow-brook", "sunken-dungeon", ["ch08"])).toBe(false);
  });

  it("keeps a location's name and services category data-authored", () => {
    expect(getWorldLocation("hollow-brook")).toMatchObject({
      name: "Hollow Brook",
      type: "city",
      region: "whispering-forest",
    });
  });
});
