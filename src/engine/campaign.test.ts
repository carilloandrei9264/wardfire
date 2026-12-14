import { describe, expect, it } from "vitest";
import {
  ACT_I_CAMPAIGN_NODES,
  getActIProgress,
  getNextCampaignNode,
  isCampaignNodeUnlocked,
  chooseCampaignRoute,
  FULL_CAMPAIGN_NODES,
  SIDE_MISSION_NODES,
  createCampaignChapterMap,
  createSideMissionMap,
  ROUTE_SPLITS,
} from "./campaign";

describe("campaign progression", () => {
  it("tracks the eight Act I nodes in story order", () => {
    expect(ACT_I_CAMPAIGN_NODES.map((node) => node.chapterId)).toEqual([
      "ch01",
      "ch02",
      "ch03",
      "ch04",
      "ch05",
      "ch06",
      "ch07",
      "ch08",
    ]);
  });

  it("unlocks one node at a time and reports next progress", () => {
    expect(isCampaignNodeUnlocked("ch01", [])).toBe(true);
    expect(isCampaignNodeUnlocked("ch02", [])).toBe(false);
    expect(isCampaignNodeUnlocked("ch03", ["ch01", "ch02"])).toBe(true);
    expect(getNextCampaignNode([])?.id).toBe("ch01");
    expect(getNextCampaignNode(["ch01", "ch02"])?.id).toBe("ch03");
  });

  it("calculates Act I completion", () => {
    expect(getActIProgress(["ch01", "ch03", "ch08"])).toEqual({
      cleared: 3,
      total: 8,
      percent: 38,
    });
  });

  it("documents both final campaign route choices", () => {
    expect(ROUTE_SPLITS.map((split) => split.id)).toEqual([
      "ember-caverns",
      "fallen-citadel",
    ]);
    expect(ROUTE_SPLITS[0]?.routes.map((route) => route.id)).toEqual([
      "hidden-trail",
      "main-pass",
    ]);
  });

  it("records final route choices without cross-split substitution", () => {
    const ember = chooseCampaignRoute({}, "ember-caverns", "hidden-trail");
    expect(ember).toEqual({ "ember-caverns": "hidden-trail" });
    expect(() => chooseCampaignRoute(ember, "ember-caverns", "main-pass"))
      .toThrow("route choice is final");
    expect(() => chooseCampaignRoute({}, "ember-caverns", "forgotten-stair"))
      .toThrow("not available");

    expect(chooseCampaignRoute({}, "fallen-citadel", "front-gate"))
      .toEqual({ "fallen-citadel": "front-gate" });
  });

  it("catalogs every story chapter and side mission", () => {
    expect(FULL_CAMPAIGN_NODES.filter((node) => node.chapterNumber === 32)).toHaveLength(1);
    expect(SIDE_MISSION_NODES).toHaveLength(19);
  });

  it("generates valid procedural battle maps for late campaign chapters", () => {
    const finalNode = FULL_CAMPAIGN_NODES.find((node) => node.id === "ch32");
    if (!finalNode) throw new Error("The final chapter is missing.");
    const map = createCampaignChapterMap(finalNode);
    expect(map.id).toBe("ch32");
    expect(map.objectiveType).toBe("defeat-boss");
    expect(map.enemies.some((enemy) => enemy.rank === "boss")).toBe(true);

    const side = SIDE_MISSION_NODES[0];
    if (!side) throw new Error("Side missions are missing.");
    expect(createSideMissionMap(side).id).toBe(side.id);
  });
});
