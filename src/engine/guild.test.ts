import { describe, expect, it } from "vitest";
import {
  completeGuildBattle,
  craftGuildPotion,
  createGuildState,
  equipGuildItem,
  getGuildRank,
  setSquadMember,
  startGuildDispatch,
  type GuildUnit,
} from "./guild";

const roster: GuildUnit[] = [
  { id: "bran", name: "Bran", race: "dwarf", classId: "warrior", className: "Warrior", level: 3, subclass: "Blacksmith", state: "idle", equipment: [] },
  { id: "lirael", name: "Lirael", race: "elf", classId: "archer", className: "Archer", level: 3, subclass: "Scout", state: "idle", equipment: [] },
  { id: "mira", name: "Mira", race: "human", classId: "priest", className: "Priest", level: 4, subclass: "Herbalist", state: "idle", equipment: [] },
  { id: "tobias", name: "Tobias", race: "human", classId: "fire_mage", className: "Fire Mage", level: 5, subclass: "Alchemist", state: "idle", equipment: [] },
];

describe("Guild Hall", () => {
  it("starts with a rank-one guild and enforces squad size", () => {
    const state = createGuildState(roster);
    expect(getGuildRank(state.reputation).rank).toBe(1);
    expect(setSquadMember(state, "mira").squadIds).toEqual(["bran", "lirael", "tobias"]);
  });

  it("equips only compatible class equipment", () => {
    const state = createGuildState(roster);
    const equipped = equipGuildItem(state, "bran", "iron_sword");
    expect(equipped.roster[0]?.equipment).toContain("iron_sword");
    expect(equipGuildItem(equipped, "lirael", "iron_sword").roster[1]?.equipment).not.toContain("iron_sword");
  });

  it("crafts a potion from materials and gold", () => {
    const state = createGuildState(roster);
    const crafted = craftGuildPotion(state);
    expect(crafted.inventory.potion).toBe(4);
    expect(crafted.materials.field_herb).toBe(1);
    expect(crafted.gold).toBe(245);
  });

  it("sends idle units on dispatch and returns them after the timer", () => {
    const state = setSquadMember(createGuildState(roster), "bran");
    const dispatched = startGuildDispatch(state, ["bran"], "training");
    expect(dispatched.roster[0]?.state).toBe("on-dispatch");
    expect(dispatched.dispatches).toHaveLength(1);
    const returned = completeGuildBattle(dispatched, { gold: 250 });
    expect(returned.roster[0]?.state).toBe("idle");
    expect(returned.dispatches).toHaveLength(0);
    expect(returned.completedBattles).toBe(1);
  });
});
