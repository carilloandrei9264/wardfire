import { describe, expect, it } from "vitest";
import {
  getRecruitById,
  getRecruitsUnlockedByClearedNodes,
  isRecruitId,
  RECRUITS,
} from "./recruits";

describe("recruit catalog", () => {
  it("contains all 24 uniquely addressable recruits with documented identity and join data", () => {
    expect(RECRUITS).toHaveLength(24);
    expect(new Set(RECRUITS.map(({ id }) => id)).size).toBe(24);
    expect(new Set(RECRUITS.map(({ name }) => name)).size).toBe(24);
    expect(RECRUITS.every(({ baseClassId, baseClassName, subclass, joinNodeId, level }) =>
      Boolean(baseClassId && baseClassName && subclass && joinNodeId) && level > 0,
    )).toBe(true);

    expect(getRecruitById("bran")).toMatchObject({
      name: "Bran Ironhand",
      race: "dwarf",
      baseClassId: "warrior",
      baseClassName: "Warrior",
      subclass: "Blacksmith",
      joinNodeId: "ch01",
      level: 3,
    });
    expect(getRecruitById("cassian")).toMatchObject({
      joinNodeId: "ch30",
      joinTrigger: "After Chapter 30, before the Chapter 31 battle",
      level: 24,
    });
  });

  it("marks only the four documented route-exclusive recruits", () => {
    const routeExclusiveRecruits = RECRUITS.flatMap((recruit) =>
      "routeExclusivity" in recruit && recruit.routeExclusivity
        ? [[recruit.id, recruit.routeExclusivity]]
        : [],
    );

    expect(routeExclusiveRecruits).toEqual([
      ["ulrik", "main-pass"],
      ["sable", "hidden-trail"],
      ["mordecai", "forgotten-stair"],
      ["drogan", "front-gate"],
    ]);
  });

  it("returns recruits unlocked by cleared battle or side-mission nodes without duplicates", () => {
    const clearedNodes = new Set([
      "ch03",
      "ch03",
      "side-singed-eyebrows",
      "side-poachers-trail",
      "ch20-main-pass",
      "side-not-a-campaign-node",
    ]);

    expect(getRecruitsUnlockedByClearedNodes(clearedNodes).map(({ id }) => id)).toEqual([
      "mira",
      "tobias",
      "kael",
      "ulrik",
    ]);
    expect(getRecruitsUnlockedByClearedNodes(new Set(["ch20-hidden-trail"])).map(({ id }) => id))
      .toEqual(["sable"]);
  });

  it("returns no result for invalid IDs and uses safe exact ID lookup", () => {
    expect(isRecruitId("bran")).toBe(true);
    expect(isRecruitId("missing")).toBe(false);
    expect(isRecruitId("constructor")).toBe(false);
    expect(getRecruitById("missing")).toBeUndefined();
    expect(getRecruitById("constructor")).toBeUndefined();
  });
});
