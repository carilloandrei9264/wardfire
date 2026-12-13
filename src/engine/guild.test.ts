import { describe, expect, it } from "vitest";
import {
  completeGuildBattle,
  buyGuildEquipment,
  craftGuildPotion,
  createGuildState,
  equipGuildItem,
  GUILD_REGIONS,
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
    const returned = completeGuildBattle(dispatched, "battle-1", { victory: true, gold: 250 });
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

  it("unlocks longer mining dispatches at Guild Rank 2 and 3", () => {
    const state = createGuildState(roster);
    const idleState = { ...state, squadIds: [] };
    expect(startGuildDispatch(idleState, ["bran"], "mining", 3)).toBe(idleState);

    const rankTwo = { ...idleState, reputation: 300 };
    const longDispatch = startGuildDispatch(rankTwo, ["bran"], "mining", 3);
    expect(longDispatch.dispatches[0]?.battlesRemaining).toBe(3);

    const rankThree = { ...idleState, reputation: 800 };
    const expedition = startGuildDispatch(rankThree, ["bran"], "mining", 4);
    expect(expedition.dispatches[0]?.battlesRemaining).toBe(4);
  });

  it("applies gathering yield from duration, extra units, and a matching Miner", () => {
    const state = createGuildState(roster);
    const idleState = {
      ...state,
      squadIds: [],
      roster: state.roster.map((unit) =>
        unit.id === "bran" ? { ...unit, subclass: "Miner" } : unit,
      ),
    };
    const dispatched = startGuildDispatch(idleState, ["bran", "lirael", "mira"], "mining", 2);
    expect(dispatched.dispatches[0]?.reward).toBe("10 iron ore");
    expect(dispatched.roster.filter((unit) => unit.state === "on-dispatch")).toHaveLength(3);

    const returned = completeGuildBattle(dispatched, "mining-1");
    const completed = completeGuildBattle(returned, "mining-2", undefined, () => 0.99);
    expect(completed.materials.iron_ore).toBe(12);
  });

  it("produces the matching T1 resource for Hunting, Foraging, and Fishing", () => {
    const cases = [
      { type: "hunting", subclass: "Hunter", material: "rawhide" },
      { type: "foraging", subclass: "Herbalist", material: "field_herb" },
      { type: "fishing", subclass: "Fisher", material: "fresh_fish" },
    ] as const;
    for (const [index, dispatchCase] of cases.entries()) {
      const state = {
        ...createGuildState(roster),
        squadIds: [],
        roster: roster.map((unit) =>
          unit.id === "bran" ? { ...unit, subclass: dispatchCase.subclass } : unit,
        ),
      };
      const dispatched = startGuildDispatch(state, ["bran"], dispatchCase.type, 1);
      const completed = completeGuildBattle(dispatched, `gathering-${index}`, undefined, () => 0.99);
      expect(completed.materials[dispatchCase.material]).toBe(
        (state.materials[dispatchCase.material] ?? 0) + 4,
      );
    }
  });

  it("calculates trade dispatch gold and the Merchant bonus", () => {
    const state = createGuildState(roster);
    const idleState = {
      ...state,
      squadIds: [],
      roster: state.roster.map((unit) =>
        unit.id === "bran" ? { ...unit, subclass: "Merchant" } : unit,
      ),
    };
    const dispatched = startGuildDispatch(idleState, ["bran"], "trade");
    const waiting = completeGuildBattle(dispatched, "trade-1");
    const completed = completeGuildBattle(waiting, "trade-2");
    expect(completed.gold).toBe(563);
  });

  it("halves gathering rewards on an ambush and records the result", () => {
    const state = { ...createGuildState(roster), squadIds: [] };
    const dispatched = startGuildDispatch(state, ["bran"], "mining", 2);
    const waiting = completeGuildBattle(dispatched, "ambush-1", undefined, () => 0);
    const completed = completeGuildBattle(waiting, "ambush-2", undefined, () => 0.149);

    expect(completed.materials.iron_ore).toBe(5);
    expect(completed.dispatchLog[0]).toContain("ambushed and returned with 3 iron ore");
  });

  it("reduces gathering ambush risk with a Scout and the Hunter dispatch bonus", () => {
    const state = {
      ...createGuildState(roster),
      squadIds: [],
      roster: roster.map((unit) => unit.id === "bran"
        ? { ...unit, subclass: "Scout" }
        : unit),
    };
    const forage = startGuildDispatch(state, ["bran"], "foraging", 2);
    const first = completeGuildBattle(forage, "scout-1", undefined, () => 0);
    const safeForage = completeGuildBattle(first, "scout-2", undefined, () => 0.1);
    expect(safeForage.dispatchLog[0]).toContain("returned with 8 field herbs");

    const hunterState = {
      ...state,
      roster: roster.map((unit) => unit.id === "bran"
        ? { ...unit, subclass: "Hunter" }
        : unit),
    };
    const hunt = startGuildDispatch(hunterState, ["bran"], "hunting", 2);
    const waiting = completeGuildBattle(hunt, "hunter-1", undefined, () => 0);
    const safeHunt = completeGuildBattle(waiting, "hunter-2", undefined, () => 0.11);
    expect(safeHunt.dispatchLog[0]).toContain("returned with 8 rawhide");
  });

  it("uses the selected region's base ambush chance", () => {
    const expected = [
      { region: "whispering-forest", chance: 0.1, ambushed: false },
      { region: "sunken-dungeon", chance: 0.15, ambushed: false },
      { region: "ember-caverns", chance: 0.2, ambushed: true },
      { region: "fallen-citadel", chance: 0.25, ambushed: true },
    ] as const;

    for (const [index, result] of expected.entries()) {
      expect(GUILD_REGIONS[result.region].ambushChance).toBe(result.chance);
      const state = { ...createGuildState(roster), squadIds: [] };
      const dispatched = startGuildDispatch(
        state,
        ["bran"],
        "mining",
        1,
        result.region,
      );
      const completed = completeGuildBattle(dispatched, `regional-${index}`, undefined, () => 0.18);
      expect(completed.materials.iron_ore).toBe(result.ambushed ? 3 : 5);
      expect(dispatched.dispatches[0]?.region).toBe(result.region);
    }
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
      dispatchLog: undefined,
      roster: state.roster.map((unit) => ({
        ...unit,
        experience: undefined,
        masteryPoints: undefined,
      })),
    });

    expect(legacy.appliedBattleIds).toEqual([]);
    expect(legacy.ownedEquipment).toEqual([]);
    expect(legacy.dispatchLog).toEqual([]);
    expect(legacy.roster[0]?.experience).toBe(0);
    expect(legacy.roster[0]?.masteryPoints).toBe(0);
  });

  it("migrates existing generic gathering dispatches to Mining", () => {
    const state = { ...createGuildState(roster), squadIds: [] };
    const dispatched = startGuildDispatch(state, ["bran"], "mining", 2);
    const legacy = parseGuildState({
      ...dispatched,
      dispatches: dispatched.dispatches.map((dispatch) => ({
        ...dispatch,
        type: "gathering",
        region: undefined,
        duration: undefined,
      })),
    });

    expect(legacy.dispatches[0]?.type).toBe("mining");
    expect(legacy.dispatches[0]?.region).toBe("whispering-forest");
    expect(legacy.dispatches[0]?.duration).toBe(2);
  });

  it("rejects an unsupported region in a saved dispatch", () => {
    const state = { ...createGuildState(roster), squadIds: [] };
    const dispatched = startGuildDispatch(state, ["bran"], "mining");

    expect(() => parseGuildState({
      ...dispatched,
      dispatches: dispatched.dispatches.map((dispatch) => ({
        ...dispatch,
        region: "unknown-region",
      })),
    })).toThrow('The guild save contains an unsupported dispatch region "unknown-region".');
  });

  it("advances dispatch timers on a retreat without claiming victory rewards", () => {
    const state = setSquadMember(createGuildState(roster), "bran");
    const dispatched = startGuildDispatch(state, ["bran"], "mining");
    const waiting = completeGuildBattle(dispatched, "retreat-1");
    expect(waiting.roster[0]?.state).toBe("on-dispatch");
    const returned = completeGuildBattle(waiting, "retreat-2", undefined, () => 0.99);

    expect(returned.gold).toBe(state.gold);
    expect(returned.reputation).toBe(0);
    expect(returned.roster[0]?.state).toBe("idle");
    expect(returned.materials.iron_ore).toBe(9);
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
