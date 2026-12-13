import { describe, expect, it } from "vitest";
import {
  completeGuildBattle,
  buyGuildEquipment,
  craftGuildPotion,
  createGuildState,
  equipGuildItem,
  getGuildRank,
  setSquadMember,
  startGuildDispatch,
  type GuildUnit,
} from "./guild";
import { parseGuildState } from "./save";

const roster: GuildUnit[] = [
  { id: "bran", name: "Bran", race: "dwarf", classId: "warrior", className: "Warrior", level: 3, experience: 0, masteryPoints: 0, subclass: "Blacksmith", state: "idle", equipment: [] },
  { id: "lirael", name: "Lirael", race: "elf", classId: "archer", className: "Archer", level: 3, experience: 0, masteryPoints: 0, subclass: "Scout", state: "idle", equipment: [] },
  { id: "mira", name: "Mira", race: "human", classId: "priest", className: "Priest", level: 4, experience: 0, masteryPoints: 0, subclass: "Herbalist", state: "idle", equipment: [] },
  { id: "tobias", name: "Tobias", race: "human", classId: "fire_mage", className: "Fire Mage", level: 5, experience: 0, masteryPoints: 0, subclass: "Alchemist", state: "idle", equipment: [] },
];

describe("Guild Hall", () => {
  it("starts with a rank-one guild and enforces squad size", () => {
    const state = createGuildState(roster);
    expect(getGuildRank(state.reputation).rank).toBe(1);
    expect(setSquadMember(state, "mira").squadIds).toEqual(["bran", "lirael", "tobias"]);
  });

  it("equips only compatible class equipment", () => {
    const state = createGuildState(roster);
    const purchased = buyGuildEquipment(state, "iron_sword");
    const equipped = equipGuildItem(purchased, "bran", "iron_sword");
    expect(equipped.roster[0]?.equipment).toContain("iron_sword");
    expect(equipGuildItem(equipped, "lirael", "iron_sword").roster[1]?.equipment).not.toContain("iron_sword");
    expect(equipped.gold).toBe(50);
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
    const returned = completeGuildBattle(dispatched, "battle-1", { gold: 250 });
    expect(returned.roster[0]?.state).toBe("idle");
    expect(returned.dispatches).toHaveLength(0);
    expect(returned.completedBattles).toBe(1);
  });

  it("awards a mastery point to a completed training dispatch", () => {
    const state = setSquadMember(createGuildState(roster), "bran");
    const dispatched = startGuildDispatch(state, ["bran"], "training");
    const returned = completeGuildBattle(dispatched, "training-battle");

    expect(returned.roster[0]?.masteryPoints).toBe(1);
    expect(returned.roster[0]?.state).toBe("idle");
  });

  it("applies a battle only once and keeps rewards, inventory, and XP in the guild", () => {
    const state = createGuildState(roster);
    const completion = {
      victory: true,
      gold: 250,
      drops: ["Beast Fang"],
      inventory: { potion: 2 },
      playerProgress: [{ id: "bran", level: 4, experience: 15 }],
    };
    const completed = completeGuildBattle(state, "battle-1", completion);
    const repeated = completeGuildBattle(completed, "battle-1", completion);

    expect(repeated).toBe(completed);
    expect(completed.gold).toBe(500);
    expect(completed.reputation).toBe(10);
    expect(completed.materials.beast_fang).toBe(1);
    expect(completed.inventory.potion).toBe(2);
    expect(completed.roster[0]?.level).toBe(4);
    expect(completed.roster[0]?.experience).toBe(15);
    expect(completed.completedBattles).toBe(1);
  });

  it("migrates older guild records with no M4 progression markers", () => {
    const state = createGuildState(roster);
    const legacy = parseGuildState({
      ...state,
      appliedBattleIds: undefined,
      ownedEquipment: undefined,
      roster: state.roster.map((unit) => ({
        ...unit,
        experience: undefined,
        masteryPoints: undefined,
      })),
    });

    expect(legacy.appliedBattleIds).toEqual([]);
    expect(legacy.ownedEquipment).toEqual([]);
    expect(legacy.roster[0]?.experience).toBe(0);
    expect(legacy.roster[0]?.masteryPoints).toBe(0);
  });

  it("advances dispatch timers on a retreat without claiming victory rewards", () => {
    const state = setSquadMember(createGuildState(roster), "bran");
    const dispatched = startGuildDispatch(state, ["bran"], "mining");
    const waiting = completeGuildBattle(dispatched, "retreat-1");
    expect(waiting.roster[0]?.state).toBe("on-dispatch");
    const returned = completeGuildBattle(waiting, "retreat-2");

    expect(returned.gold).toBe(state.gold);
    expect(returned.reputation).toBe(0);
    expect(returned.roster[0]?.state).toBe("idle");
    expect(returned.materials.iron_ore).toBe(5);
  });

  it("keeps a wounded unit out for the next battle, then recovers them", () => {
    const state = createGuildState(roster);
    const wounded = completeGuildBattle(state, "wounded-battle", {
      victory: true,
      woundedUnitIds: ["bran"],
    });

    expect(wounded.roster[0]?.state).toBe("wounded");
    expect(setSquadMember(wounded, "bran").squadIds).not.toContain("bran");

    const recovered = completeGuildBattle(wounded, "recovery-battle", {
      victory: true,
    });
    expect(recovered.roster[0]?.state).toBe("idle");
    expect(recovered.squadIds).toContain("bran");
  });
});
