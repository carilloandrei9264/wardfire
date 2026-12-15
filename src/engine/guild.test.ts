import { describe, expect, it } from "vitest";
import {
  acceptGuildQuest,
  awardRecruitsForClearedNode,
  buyCityMerchantOffer,
  chooseGuildCampaignRoute,
  claimCityFestival,
  completeGuildBattle,
  buyGuildEquipment,
  buyGuildItem,
  buyGuildMaterial,
  buyGuildSettlementDeal,
  canEquipGuildEquipment,
  craftGuildConsumable,
  craftGuildEquipment,
  craftGuildPotion,
  createGuildState,
  FIELD_CAMP_SUPPORT_SLOTS,
  EQUIPMENT,
  EQUIPMENT_PASSIVE_DESCRIPTIONS,
  EQUIPMENT_RECIPES,
  equipGuildItem,
  GUILD_REGIONS,
  getGuildMaterialSellPrice,
  getGuildPlayerProgressForBattle,
  getGuildRank,
  getGuildSettlementDeal,
  getGuildSettlementStanding,
  getGuildShopDiscountPercent,
  getGuildShopPrice,
  openGuildCurios,
  promoteGuildUnit,
  recoverWoundedGuildUnit,
  sellGuildMaterial,
  sellGuildCurios,
  hasGuildSettlementBonusStock,
  hireCityRecruitCandidate,
  prepareCityServices,
  removeGuildMember,
  setGuildQuestRegion,
  setGuildCampSupportMember,
  setSquadMember,
  startGuildDispatch,
  transferGuildSupply,
  travelGuildToLocation,
  GUILD_RECRUITMENT_FEE,
  type GuildUnit,
} from "./guild";
import { parseGuildState } from "./save";

function sequenceRandom(...values: number[]): () => number {
  let index = 0;
  return () => values[index++] ?? 0;
}

function tieredRandom(
  ambushRoll: number,
  amount: number,
  tierRoll: number,
  materialRoll = 0,
): () => number {
  return sequenceRandom(
    ambushRoll,
    ...Array.from({ length: amount }, () => tierRoll),
    ...Array.from({ length: amount }, () => materialRoll),
  );
}

const roster: GuildUnit[] = [
  { id: "bran", name: "Bran", race: "dwarf", classId: "warrior", className: "Warrior", level: 3, experience: 0, masteryPoints: 0, subclass: "Blacksmith", state: "idle", equipment: [] },
  { id: "lirael", name: "Lirael", race: "elf", classId: "archer", className: "Archer", level: 3, experience: 0, masteryPoints: 0, subclass: "Scout", state: "idle", equipment: [] },
  { id: "mira", name: "Mira", race: "human", classId: "priest", className: "Priest", level: 4, experience: 0, masteryPoints: 0, subclass: "Herbalist", state: "idle", equipment: [] },
  { id: "tobias", name: "Tobias", race: "human", classId: "fire_mage", className: "Fire Mage", level: 5, experience: 0, masteryPoints: 0, subclass: "Alchemist", state: "idle", equipment: [] },
];

describe("Guild Hall", () => {
  it("keeps Guild storage separate from carried battle supplies", () => {
    const state = createGuildState(roster);
    const purchased = buyGuildItem({ ...state, gold: 500 }, "potion");
    const packed = transferGuildSupply(purchased, "potion", 1, "to-party");
    const stored = transferGuildSupply(packed, "potion", 1, "to-storage");

    expect(purchased.inventory.potion).toBe(1);
    expect(purchased.carriedSupplies.potion).toBe(3);
    expect(packed.inventory.potion).toBe(0);
    expect(packed.carriedSupplies.potion).toBe(4);
    expect(stored.inventory.potion).toBe(1);
    expect(stored.carriedSupplies.potion).toBe(3);
    expect(transferGuildSupply(purchased, "potion", 2, "to-party")).toBe(purchased);
  });

  it("keeps the custom leader in the five-member opening squad and scales capacity by rank", () => {
    const leader: GuildUnit = {
      ...roster[0]!,
      id: "guild-leader",
      name: "Aster",
    };
    const state = createGuildState([...roster, leader], {
      guildName: "Dawnward",
      leaderId: leader.id,
    });

    expect(state).toMatchObject({
      guildName: "Dawnward",
      leaderId: "guild-leader",
      squadIds: ["guild-leader", "bran", "lirael", "mira", "tobias"],
    });
    expect(setSquadMember(state, leader.id)).toBe(state);
    expect(removeGuildMember(state, leader.id)).toBe(state);
    expect([
      getGuildRank(0).squadSize,
      getGuildRank(300).squadSize,
      getGuildRank(800).squadSize,
      getGuildRank(1400).squadSize,
      getGuildRank(2100).squadSize,
    ]).toEqual([5, 6, 7, 8, 9]);
  });

  it("prepares city offers, rewards a festival once, and hires an available recruit", () => {
    const state = createGuildState(roster);
    const prepared = prepareCityServices(
      { ...state, gold: 500 },
      "hollow-brook",
      sequenceRandom(0.1, 0.1, 0, 0, 0, 0),
    );
    const offer = prepared.cityOffers["hollow-brook"];
    expect(offer?.event).toBe("festival");
    expect(offer?.recruitCandidate).toBeDefined();
    expect(offer?.recruitCandidate).toMatchObject({
      personalityTrait: expect.any(String),
      backgroundTrait: expect.any(String),
    });

    const claimed = claimCityFestival(prepared, "hollow-brook");
    expect(claimed.morale).toBe(prepared.morale + 5);
    expect(claimCityFestival(claimed, "hollow-brook")).toBe(claimed);

    const hired = hireCityRecruitCandidate(claimed, "hollow-brook");
    expect(hired.roster).toHaveLength(prepared.roster.length + 1);
    expect(hired.gold).toBe(claimed.gold - GUILD_RECRUITMENT_FEE);
    expect(hired.cityOffers["hollow-brook"]?.recruitHired).toBe(true);
    expect(hireCityRecruitCandidate(hired, "hollow-brook")).toBe(hired);
  });

  it("generates city recruits from the full race, class, subclass, and trait pools", () => {
    const prepared = prepareCityServices(
      createGuildState(roster),
      "hollow-brook",
      sequenceRandom(0.9, 0, 0.99, 0.99, 0, 0, 0.99, 0.99, 0.99),
    );
    const candidate = prepared.cityOffers["hollow-brook"]?.recruitCandidate;

    expect(candidate).toMatchObject({
      classId: "shaman",
      className: "Shaman",
      race: "beastkin",
      subclass: "Caretaker",
      personalityTrait: "Quick Study",
      backgroundTrait: "Well-Read",
    });
  });

  it("sells traveling merchant offers into Guild storage", () => {
    const state = { ...createGuildState(roster), gold: 500 };
    const prepared = prepareCityServices(
      state,
      "hollow-brook",
      sequenceRandom(0.1, 0.9, 0, 0.9),
    );
    expect(prepared.cityOffers["hollow-brook"]?.event).toBe("merchant");
    const purchased = buyCityMerchantOffer(prepared, "hollow-brook");
    expect(purchased.inventory.potion).toBe(1);
    expect(purchased.carriedSupplies.potion).toBe(state.carriedSupplies.potion);
    expect(purchased.cityOffers["hollow-brook"]?.eventClaimed).toBe(true);
    expect(buyCityMerchantOffer(purchased, "hollow-brook")).toBe(purchased);
  });

  it("refreshes city event and recruit offers after a completed battle", () => {
    const prepared = prepareCityServices(
      createGuildState(roster),
      "hollow-brook",
      sequenceRandom(0.1, 0.1, 0.9),
    );
    const completed = completeGuildBattle(prepared, "city-refresh-battle", {
      victory: true,
    });
    const refreshed = prepareCityServices(
      completed,
      "hollow-brook",
      sequenceRandom(0.9, 0.9),
    );

    expect(refreshed.completedBattles).toBe(1);
    expect(refreshed.cityOffers["hollow-brook"]).toMatchObject({
      battleCycle: 1,
      eventClaimed: false,
      recruitHired: false,
    });
    expect(refreshed.cityOffers["hollow-brook"]?.event).toBeUndefined();
    expect(refreshed.cityOffers["hollow-brook"]?.recruitCandidate).toBeUndefined();
  });

  it("limits camp support and moves between only unlocked connected locations", () => {
    const supportRoster = [
      ...roster,
      { ...roster[0]!, id: "support-a", name: "Support A" },
      { ...roster[1]!, id: "support-b", name: "Support B" },
      { ...roster[2]!, id: "support-c", name: "Support C" },
    ];
    const state = createGuildState(supportRoster);
    const firstSupport = setGuildCampSupportMember(state, "support-a");
    const secondSupport = setGuildCampSupportMember(firstSupport, "support-b");
    expect(FIELD_CAMP_SUPPORT_SLOTS).toBe(2);
    expect(secondSupport.campSupportIds).toEqual(["support-a", "support-b"]);
    expect(setGuildCampSupportMember(secondSupport, "support-c")).toBe(secondSupport);
    expect(setSquadMember(firstSupport, "support-a")).toBe(firstSupport);

    const forest = travelGuildToLocation(state, "whispering-forest");
    expect(forest.currentLocationId).toBe("whispering-forest");
    expect(travelGuildToLocation(forest, "tidewatch-harbor")).toBe(forest);
    const afterChapterEight = {
      ...forest,
      clearedCampaignNodeIds: [...forest.clearedCampaignNodeIds, "ch08" as const],
    };
    expect(travelGuildToLocation(afterChapterEight, "tidewatch-harbor").currentLocationId)
      .toBe("tidewatch-harbor");
  });

  it("removes members from squad and support without removing the final squad member", () => {
    const state = {
      ...createGuildState([
        ...roster,
        { ...roster[0]!, id: "support", name: "Support" },
      ]),
      campSupportIds: ["support"],
    };
    const removed = removeGuildMember(state, "bran");
    expect(removed.roster.some((unit) => unit.id === "bran")).toBe(false);
    expect(removed.squadIds).not.toContain("bran");
    const removedSupport = removeGuildMember(removed, "support");
    expect(removedSupport.campSupportIds).toEqual([]);
    const onlyMember = {
      ...removedSupport,
      roster: [removedSupport.roster[0]!],
      squadIds: [removedSupport.roster[0]!.id],
    };
    expect(removeGuildMember(onlyMember, onlyMember.roster[0]!.id)).toBe(onlyMember);
  });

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

  it("buys and equips class-compatible common armor", () => {
    const state = { ...createGuildState(roster), gold: 500 };
    const purchased = buyGuildEquipment(state, "apprentice_robe");
    const equipped = equipGuildItem(purchased, "tobias", "apprentice_robe");
    const incompatible = equipGuildItem(equipped, "bran", "apprentice_robe");

    expect(purchased.gold).toBe(205);
    expect(equipped.roster[3]?.equipment).toContain("apprentice_robe");
    expect(incompatible.roster[0]?.equipment).not.toContain("apprentice_robe");
  });

  it("equips one compatible helmet without replacing the unit's body armor", () => {
    const axemanRoster = roster.map((unit) =>
      unit.id === "bran" ? { ...unit, classId: "axeman", className: "Axeman" } : unit,
    );
    const state = {
      ...createGuildState(axemanRoster),
      ownedEquipment: ["chain_mail", "iron_helm", "steel_cap"],
    };
    const withBodyArmor = equipGuildItem(state, "bran", "chain_mail");
    const withHelmet = equipGuildItem(withBodyArmor, "bran", "iron_helm");
    const changedHelmet = equipGuildItem(withHelmet, "bran", "steel_cap");

    expect(withHelmet.roster[0]?.equipment).toContain("chain_mail");
    expect(changedHelmet.roster[0]?.equipment).toContain("chain_mail");
    expect(changedHelmet.roster[0]?.equipment).toContain("steel_cap");
    expect(changedHelmet.roster[0]?.equipment).not.toContain("iron_helm");
  });

  it("adds blueprint-gated rare equipment while preserving shield and weapon class locks", () => {
    const state = createGuildState(roster);
    const axeman = { ...roster[0]!, classId: "axeman" };
    const swordsman = { ...roster[0]!, classId: "swordsman" };
    const priest = { ...roster[0]!, classId: "priest" };
    const warrior = { ...roster[0]!, classId: "warrior" };
    const kite = EQUIPMENT.find((item) => item.id === "duelists_kite");
    const bulwark = EQUIPMENT.find((item) => item.id === "bulwark_shield");
    const rareBook = EQUIPMENT.find((item) => item.id === "cursed_codex");
    if (!kite || !bulwark || !rareBook) throw new Error("Rare gear catalog is incomplete.");
    expect(canEquipGuildEquipment(warrior, kite)).toBe(true);
    expect(canEquipGuildEquipment(axeman, kite)).toBe(false);
    expect(canEquipGuildEquipment(swordsman, kite)).toBe(false);
    expect(canEquipGuildEquipment(priest, kite)).toBe(false);
    expect(canEquipGuildEquipment(axeman, bulwark)).toBe(false);
    expect(canEquipGuildEquipment(priest, rareBook)).toBe(false);
    expect(buyGuildEquipment(state, "knights_claymore")).toBe(state);

    const ready = {
      ...state,
      gold: 1000,
      materials: { ...state.materials, iron_ore: 2, mythril_ore: 3, thick_hide: 2, coal: 2, ogre_tusk: 1 },
      inventory: { ...state.inventory, rare_blueprint: 1 },
    };
    const crafted = craftGuildEquipment(ready, "knights_claymore");
    expect(crafted.ownedEquipment).toContain("knights_claymore");
    expect(crafted.inventory.rare_blueprint).toBe(0);
    const withoutBlueprint = { ...ready, inventory: state.inventory };
    expect(craftGuildEquipment(withoutBlueprint, "knights_claymore")).toBe(withoutBlueprint);
  });

  it("promotes level-15 units once and persists path-specific elemental choices", () => {
    const state = createGuildState(roster);
    const ready = {
      ...state,
      roster: state.roster.map((unit) =>
        unit.id === "bran" || unit.id === "tobias" || unit.id === "mira"
          ? { ...unit, level: 15 }
          : unit,
      ),
    };

    expect(() => promoteGuildUnit(state, "bran", "specialist"))
      .toThrow("must reach level 15");
    expect(() => promoteGuildUnit(ready, "bran", "elemental"))
      .toThrow('Promotion path "elemental" has invalid elemental data.');
    expect(() => promoteGuildUnit(ready, "mira", "dark"))
      .toThrow('Path "dark" is not available');

    const knight = promoteGuildUnit(ready, "bran", "specialist");
    expect(knight.roster[0]).toMatchObject({
      classId: "warrior",
      className: "Knight",
      promotion: { path: "specialist", promotedClassName: "Knight" },
    });
    expect(() => promoteGuildUnit(knight, "bran", "light"))
      .toThrow("has already chosen a promotion path");

    const archmage = promoteGuildUnit(ready, "tobias", "dual", "ice");
    expect(archmage.roster[3]).toMatchObject({
      classId: "fire_mage",
      className: "Archmage",
      promotion: { path: "dual", promotedClassName: "Archmage", element: "ice" },
    });
    expect(parseGuildState(archmage).roster[3]).toMatchObject({
      classId: "fire_mage",
      className: "Archmage",
      promotion: { path: "dual", element: "ice" },
    });
  });

  it("catalogs the remaining rare weapons with class-locked recipes and passives", () => {
    for (const [id, classId] of [
      ["piercing_lance", "lancer"],
      ["ki_gauntlets", "monk"],
      ["shadow_dagger", "thief"],
    ]) {
      const item = EQUIPMENT.find((candidate) => candidate.id === id);
      if (!item?.passiveId) throw new Error(`Rare weapon "${id}" is missing its passive.`);
      expect(item.rarity).toBe("rare");
      expect(item.classIds).toContain(classId);
      expect(EQUIPMENT_PASSIVE_DESCRIPTIONS[item.passiveId]).toBeTruthy();
      expect(EQUIPMENT_RECIPES.some((recipe) => recipe.equipmentId === id)).toBe(true);
    }

    const fireStaff = EQUIPMENT.find((item) => item.id === "ember_staff");
    if (!fireStaff?.passiveId) throw new Error("Rare Ember Staff is missing its passive.");
    expect(fireStaff.passiveId).toBe("kindling");
    expect(fireStaff.rarity).toBe("rare");
    expect(canEquipGuildEquipment({ classId: "priest" }, fireStaff)).toBe(false);
    expect(canEquipGuildEquipment({ classId: "shaman" }, fireStaff)).toBe(false);
  });

  it("equips the Common heavy shield in its own slot", () => {
    const state = {
      ...createGuildState(roster),
      ownedEquipment: ["iron_plate", "iron_helm", "iron_tower_shield"],
    };
    const withArmor = equipGuildItem(state, "bran", "iron_plate");
    const withHelmet = equipGuildItem(withArmor, "bran", "iron_helm");
    const equipped = equipGuildItem(withHelmet, "bran", "iron_tower_shield");
    const incompatible = equipGuildItem(equipped, "lirael", "iron_tower_shield");

    expect(equipped.roster[0]?.equipment).toEqual([
      "iron_plate",
      "iron_helm",
      "iron_tower_shield",
    ]);
    expect(incompatible.roster[1]?.equipment).not.toContain("iron_tower_shield");
  });

  it("limits small shields to shield classes and requires a Carpenter to craft them", () => {
    const swordsmanRoster = roster.map((unit) =>
      unit.id === "bran" ? { ...unit, classId: "swordsman", className: "Swordsman" } : unit,
    );
    const owned = {
      ...createGuildState(swordsmanRoster),
      ownedEquipment: ["round_buckler"],
    };
    expect(equipGuildItem(owned, "bran", "round_buckler").roster[0]?.equipment)
      .toContain("round_buckler");
    expect(equipGuildItem(owned, "lirael", "round_buckler").roster[1]?.equipment)
      .not.toContain("round_buckler");
    const roundBuckler = EQUIPMENT.find((item) => item.id === "round_buckler");
      const prayerBuckler = EQUIPMENT.find((item) => item.id === "prayer_buckler");
    const ironTowerShield = EQUIPMENT.find((item) => item.id === "iron_tower_shield");
      if (!roundBuckler || !prayerBuckler || !ironTowerShield) {
        throw new Error("A Common shield definition is missing.");
      }
    expect(canEquipGuildEquipment({ classId: "axeman" }, roundBuckler)).toBe(true);
    expect(canEquipGuildEquipment({ classId: "warrior" }, roundBuckler)).toBe(true);
    expect(canEquipGuildEquipment({ classId: "priest" }, roundBuckler)).toBe(false);
      expect(canEquipGuildEquipment({ classId: "warrior" }, prayerBuckler)).toBe(true);
      expect(canEquipGuildEquipment({ classId: "axeman" }, prayerBuckler)).toBe(true);
      expect(canEquipGuildEquipment({ classId: "swordsman" }, prayerBuckler)).toBe(true);
      expect(canEquipGuildEquipment({ classId: "priest" }, prayerBuckler)).toBe(false);
      expect(canEquipGuildEquipment({ classId: "shaman" }, prayerBuckler)).toBe(false);
    expect(canEquipGuildEquipment({ classId: "shaman" }, ironTowerShield)).toBe(false);
    expect(canEquipGuildEquipment({ classId: "axeman" }, ironTowerShield)).toBe(false);

    const recipeState = {
      ...createGuildState(swordsmanRoster),
      materials: { oak_timber: 4, rawhide: 2 },
    };
    expect(craftGuildEquipment(recipeState, "round_buckler")).toBe(recipeState);
    const carpenterAvailable = {
      ...recipeState,
      roster: recipeState.roster.map((unit) =>
        unit.id === "mira" ? { ...unit, subclass: "Carpenter" } : unit,
      ),
    };
    expect(craftGuildEquipment(carpenterAvailable, "round_buckler").ownedEquipment)
      .toContain("round_buckler");
    expect(craftGuildEquipment(carpenterAvailable, "prayer_buckler").ownedEquipment)
      .toContain("prayer_buckler");
  });

  it("allows up to three universal accessories and blocks a fourth", () => {
    const state = {
      ...createGuildState(roster),
      ownedEquipment: ["copper_pendant", "iron_ring", "leather_gloves", "traveler_boots"],
    };
    const pendant = equipGuildItem(state, "bran", "copper_pendant");
    const ring = equipGuildItem(pendant, "bran", "iron_ring");
    const gloves = equipGuildItem(ring, "bran", "leather_gloves");
    const full = equipGuildItem(gloves, "bran", "traveler_boots");

    const pendantDefinition = EQUIPMENT.find((item) => item.id === "copper_pendant");
    if (!pendantDefinition) throw new Error("The Common Copper Pendant definition is missing.");
    expect(canEquipGuildEquipment(roster[0]!, pendantDefinition)).toBe(true);
    expect(gloves.roster[0]?.equipment).toHaveLength(3);
    expect(full.roster[0]?.equipment).not.toContain("traveler_boots");
  });

  it("restricts Prayer Books and Grimoires to Priest and Shaman, not staves", () => {
    const prayerBook = EQUIPMENT.find((item) => item.id === "prayer_book");
    const grimoire = EQUIPMENT.find((item) => item.id === "grimoire_of_shadows");
    if (!prayerBook || !grimoire) throw new Error("A Common book definition is missing.");
    expect(canEquipGuildEquipment({ classId: "priest" }, prayerBook)).toBe(true);
    expect(canEquipGuildEquipment({ classId: "shaman" }, grimoire)).toBe(true);
    expect(prayerBook.faithPowerBonus).toBe(4);
    expect(grimoire.faithPowerBonus).toBe(4);
    expect(EQUIPMENT.some((item) =>
      item.slot === "weapon" &&
      item.name.toLowerCase().includes("staff") &&
      item.classIds.some((classId) => classId === "priest" || classId === "shaman"),
    )).toBe(false);

    const scribeRoster = roster.map((unit) =>
      unit.id === "mira" ? { ...unit, subclass: "Scribe" } : unit,
    );
    const scribeState = {
      ...createGuildState(scribeRoster),
      materials: { parchment: 4, ink: 2 },
    };
    expect(craftGuildEquipment(scribeState, "prayer_book").ownedEquipment)
      .toContain("prayer_book");
  });

  it("crafts common armor from its recipe when a matching crafter is present", () => {
    const state = {
      ...createGuildState(roster),
      materials: { iron_ore: 6, rawhide: 3, coal: 1 },
    };
    const crafted = craftGuildEquipment(state, "iron_plate");

    expect(crafted.gold).toBe(100);
    expect(crafted.materials).toEqual({ iron_ore: 0, rawhide: 0, coal: 0 });
    expect(crafted.ownedEquipment).toContain("iron_plate");

    const noTailor = {
      ...state,
      materials: { cotton_fiber: 6, rawhide: 3 },
    };
    expect(craftGuildEquipment(noTailor, "leather_armor")).toBe(noTailor);

    const withTailor = {
      ...noTailor,
      roster: noTailor.roster.map((unit) =>
        unit.id === "lirael" ? { ...unit, subclass: "Tailor" } : unit,
      ),
    };
    const tailored = craftGuildEquipment(withTailor, "leather_armor");
    expect(tailored.ownedEquipment).toContain("leather_armor");
    expect(tailored.materials).toEqual({ cotton_fiber: 0, rawhide: 0 });
  });

  it("crafts common helmets from their documented materials and crafter", () => {
    const state = {
      ...createGuildState(roster),
      materials: { iron_ore: 2, rawhide: 1, coal: 1 },
    };
    const crafted = craftGuildEquipment(state, "iron_helm");

    expect(crafted.gold).toBe(200);
    expect(crafted.materials).toEqual({ iron_ore: 0, rawhide: 0, coal: 0 });
    expect(crafted.ownedEquipment).toContain("iron_helm");

    const noTailor = {
      ...state,
      materials: { cotton_fiber: 2, quartz: 1 },
    };
    expect(craftGuildEquipment(noTailor, "cloth_circlet")).toBe(noTailor);
    const withTailor = {
      ...noTailor,
      roster: noTailor.roster.map((unit) =>
        unit.id === "lirael" ? { ...unit, subclass: "Tailor" } : unit,
      ),
    };
    expect(craftGuildEquipment(withTailor, "cloth_circlet").ownedEquipment)
      .toContain("cloth_circlet");
  });

  it("crafts a Common heavy shield with the Blacksmith recipe", () => {
    const state = {
      ...createGuildState(roster),
      materials: { iron_ore: 4, rawhide: 2, coal: 1 },
    };
    const crafted = craftGuildEquipment(state, "iron_tower_shield");

    expect(crafted.gold).toBe(150);
    expect(crafted.materials).toEqual({ iron_ore: 0, rawhide: 0, coal: 0 });
    expect(crafted.ownedEquipment).toContain("iron_tower_shield");
  });

  it("crafts Common jewelry and tailor-made accessories with their required materials", () => {
    const jewelerState = {
      ...createGuildState(roster.map((unit) =>
        unit.id === "mira" ? { ...unit, subclass: "Jeweler" } : unit,
      )),
      materials: { copper_ore: 2, garnet: 1 },
    };
    const pendant = craftGuildEquipment(jewelerState, "copper_pendant");
    expect(pendant.gold).toBe(200);
    expect(pendant.materials).toEqual({ copper_ore: 0, garnet: 0 });
    expect(pendant.ownedEquipment).toContain("copper_pendant");

    const tailorState = {
      ...createGuildState(roster.map((unit) =>
        unit.id === "mira" ? { ...unit, subclass: "Tailor" } : unit,
      )),
      materials: { rawhide: 3, cotton_fiber: 2 },
    };
    expect(craftGuildEquipment(tailorState, "leather_gloves").ownedEquipment)
      .toContain("leather_gloves");
  });

  it("crafts a potion from materials and gold", () => {
    const state = createGuildState(roster);
    const crafted = craftGuildPotion(state);
    expect(crafted.inventory.potion).toBe(1);
    expect(crafted.materials.field_herb).toBe(1);
    expect(crafted.gold).toBe(245);
  });

  it("limits Phoenix Down purchases to two per visit from Sunken Dungeon onward", () => {
    const state = { ...createGuildState(roster), gold: 1500 };
    expect(buyGuildItem(state, "phoenix_down")).toBe(state);
    expect(buyGuildItem(state, "phoenix_down", "whispering-forest")).toBe(state);

    const firstPurchase = buyGuildItem(state, "phoenix_down", "sunken-dungeon");
    const secondPurchase = buyGuildItem(firstPurchase, "phoenix_down", "sunken-dungeon");
    expect(firstPurchase.gold).toBe(1050);
    expect(firstPurchase.limitedConsumableStock.phoenix_down).toBe(1);
    expect(secondPurchase.gold).toBe(600);
    expect(secondPurchase.inventory.phoenix_down).toBe(2);
    expect(secondPurchase.limitedConsumableStock.phoenix_down).toBe(0);
    expect(buyGuildItem(secondPurchase, "phoenix_down", "sunken-dungeon"))
      .toBe(secondPurchase);

    const returnedToCamp = completeGuildBattle(secondPurchase, "phoenix-stock-return");
    expect(returnedToCamp.limitedConsumableStock.phoenix_down).toBe(2);
    const purchasedAfterReturn = buyGuildItem(returnedToCamp, "phoenix_down", "sunken-dungeon");
    expect(completeGuildBattle(purchasedAfterReturn, "phoenix-stock-return"))
      .toBe(purchasedAfterReturn);
  });

  it("buys stocked Hi-Potions and Hi-Ethers at their published prices", () => {
    const state = createGuildState(roster);
    const hiPotion = buyGuildItem(state, "hi_potion", "sunken-dungeon");
    const hiEther = buyGuildItem(hiPotion, "hi_ether", "sunken-dungeon");

    expect(hiPotion.gold).toBe(115);
    expect(hiPotion.inventory.hi_potion).toBe(1);
    expect(hiPotion.limitedConsumableStock.hi_potion).toBe(1);
    expect(hiEther.gold).toBe(15);
    expect(hiEther.inventory.hi_ether).toBe(1);
    expect(hiEther.limitedConsumableStock.hi_ether).toBe(1);
    expect(buyGuildItem(state, "hi_potion", "whispering-forest")).toBe(state);
  });

  it("buys Remedy and Calming Incense with two-per-visit Sunken Dungeon stock", () => {
    const state = { ...createGuildState(roster), gold: 1000 };
    const remedy = buyGuildItem(state, "remedy", "sunken-dungeon");
    const calmingIncense = buyGuildItem(remedy, "calming_incense", "sunken-dungeon");

    expect(remedy.gold).toBe(870);
    expect(remedy.inventory.remedy).toBe(1);
    expect(remedy.limitedConsumableStock.remedy).toBe(1);
    expect(calmingIncense.gold).toBe(760);
    expect(calmingIncense.inventory.calming_incense).toBe(1);
    expect(calmingIncense.limitedConsumableStock.calming_incense).toBe(1);
    expect(buyGuildItem(state, "remedy", "whispering-forest")).toBe(state);
  });

  it("crafts Hi-Potions and Hi-Ethers with their documented Alchemist recipes", () => {
    const state = createGuildState(roster);
    const stocked = {
      ...state,
      materials: {
        ...state.materials,
        moonpetal: 2,
        field_herb: 4,
        clean_water: 4,
        glass_flask: 2,
        mana_crystal: 1,
        mana_crystal_dust: 2,
      },
    };
    const hiPotion = craftGuildConsumable(stocked, "hi_potion");
    const hiEther = craftGuildConsumable(hiPotion, "hi_ether");

    expect(hiPotion.gold).toBe(230);
    expect(hiPotion.inventory.hi_potion).toBe(1);
    expect(hiPotion.materials.moonpetal).toBe(0);
    expect(hiPotion.materials.field_herb).toBe(2);
    expect(hiEther.gold).toBe(210);
    expect(hiEther.inventory.hi_ether).toBe(1);
    expect(hiEther.materials.mana_crystal).toBe(0);
    expect(hiEther.materials.mana_crystal_dust).toBe(0);

    const noAlchemist = { ...stocked, roster: stocked.roster.filter((unit) => unit.id !== "tobias") };
    expect(craftGuildConsumable(noAlchemist, "hi_potion")).toBe(noAlchemist);
    expect(craftGuildConsumable(state, "hi_ether")).toBe(state);
  });

  it("crafts Remedy and Calming Incense with their documented Herbalist recipes", () => {
    const state = createGuildState(roster);
    const stocked = {
      ...state,
      materials: {
        ...state.materials,
        moonpetal: 2,
        bitterroot: 1,
        eyebright: 1,
        glass_flask: 1,
        calm_lavender: 2,
        pungent_root: 1,
      },
    };
    const remedy = craftGuildConsumable(stocked, "remedy");
    const calmingIncense = craftGuildConsumable(remedy, "calming_incense");

    expect(remedy.inventory.remedy).toBe(1);
    expect(remedy.materials.moonpetal).toBe(0);
    expect(remedy.gold).toBe(230);
    expect(calmingIncense.inventory.calming_incense).toBe(1);
    expect(calmingIncense.materials.calm_lavender).toBe(0);
    expect(calmingIncense.gold).toBe(210);
  });

  it("buys only stocked materials when the guild can afford them", () => {
    const state = createGuildState(roster);
    const lowGold = { ...state, gold: 9 };
    const purchased = buyGuildMaterial(state, "coal");

    expect(purchased.gold).toBe(240);
    expect(purchased.materials.coal).toBe(1);
    expect(buyGuildMaterial(lowGold, "coal")).toBe(lowGold);
    expect(buyGuildMaterial(state, "aether_shard")).toBe(state);
  });

  it("limits T2 material purchases and replenishes stock on a new camp return", () => {
    const state = createGuildState(roster);
    const firstPurchase = buyGuildMaterial(state, "spice");
    const secondPurchase = buyGuildMaterial(firstPurchase, "spice");

    expect(firstPurchase.gold).toBe(190);
    expect(firstPurchase.limitedShopStock.spice).toBe(1);
    expect(secondPurchase.gold).toBe(130);
    expect(secondPurchase.materials.spice).toBe(2);
    expect(secondPurchase.limitedShopStock.spice).toBe(0);
    expect(buyGuildMaterial(secondPurchase, "spice")).toBe(secondPurchase);

    const returnedToCamp = completeGuildBattle(secondPurchase, "limited-stock-return");
    expect(returnedToCamp.limitedShopStock.spice).toBe(2);
    const purchasedAfterReturn = buyGuildMaterial(returnedToCamp, "spice");
    expect(purchasedAfterReturn.limitedShopStock.spice).toBe(1);
    expect(completeGuildBattle(purchasedAfterReturn, "limited-stock-return")).toBe(purchasedAfterReturn);
  });

  it("sells known materials for their tier value and rejects invalid sales", () => {
    const state = createGuildState(roster);
    expect(getGuildMaterialSellPrice("field_herb")).toBe(3);
    expect(getGuildMaterialSellPrice("spider_silk")).toBe(12);
    expect(getGuildMaterialSellPrice("aether_shard")).toBe(60);
    expect(getGuildMaterialSellPrice("spice")).toBe(12);
    expect(getGuildMaterialSellPrice("vellum")).toBe(12);
    expect(getGuildMaterialSellPrice("unknown_material")).toBeUndefined();

    const soldT1 = sellGuildMaterial(state, "field_herb");
    expect(soldT1.gold).toBe(253);
    expect(soldT1.materials.field_herb).toBe(1);
    const soldT2 = sellGuildMaterial({
      ...state,
      materials: { ...state.materials, spider_silk: 3 },
    }, "spider_silk", 2);
    expect(soldT2.gold).toBe(274);
    expect(soldT2.materials.spider_silk).toBe(1);

    const unknown = { ...state, materials: { ...state.materials, unknown_material: 1 } };
    expect(sellGuildMaterial(unknown, "unknown_material")).toBe(unknown);
    expect(sellGuildMaterial(state, "field_herb", -1)).toBe(state);
    expect(sellGuildMaterial(state, "field_herb", 3)).toBe(state);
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

  it("accepts and completes a posted quest through its linked dispatch", () => {
    const state = {
      ...createGuildState(roster),
      squadIds: [],
    };
    const offer = state.questBoard.find((candidate) =>
      candidate.definitionId === "forest-herbalist-request",
    );
    expect(offer).toBeDefined();
    const accepted = acceptGuildQuest(state, offer!.instanceId, ["mira"]);
    expect(accepted.dispatches[0]).toMatchObject({
      type: "foraging",
      duration: 2,
      questId: offer!.instanceId,
    });
    expect(accepted.questBoard.find((candidate) =>
      candidate.instanceId === offer!.instanceId,
    )?.acceptedDispatchId).toBe(accepted.dispatches[0]?.id);
    expect(parseGuildState(accepted).dispatches[0]?.questId).toBe(offer!.instanceId);

    const firstBattle = completeGuildBattle(accepted, "quest-battle-1");
    const completed = completeGuildBattle(firstBattle, "quest-battle-2", undefined, () => 0.99);
    expect(completed.dispatches).toHaveLength(0);
    expect(completed.questBoard.some((candidate) =>
      candidate.instanceId === offer!.instanceId,
    )).toBe(false);
    expect(completed.reputation).toBe(30);
    expect(completed.materials.field_herb).toBeGreaterThanOrEqual(
      state.materials.field_herb + 3,
    );
    expect(completed.dispatchLog[0]).toContain("Herbalist's Request completed");
  });

  it("switches the board by region and supplies the extra Research target for a Scholar", () => {
    const state = createGuildState(roster);
    const sunken = setGuildQuestRegion(state, "sunken-dungeon");
    const offer = sunken.questBoard.find((candidate) =>
      candidate.definitionId === "sunken-field-notes",
    );
    const scholarCrew = {
      ...sunken,
      squadIds: [],
      roster: sunken.roster.map((unit) =>
        unit.id === "bran"
          ? { ...unit, level: 8, subclass: "Scholar" }
          : unit,
      ),
    };
    expect(sunken.questBoardRegion).toBe("sunken-dungeon");
    expect(sunken.questBoard.every((candidate) =>
      candidate.definitionId.startsWith("sunken-"),
    )).toBe(true);
    expect(offer).toBeDefined();
    const accepted = acceptGuildQuest(scholarCrew, offer!.instanceId, ["bran"]);
    expect(accepted.dispatches[0]?.targetTags).toEqual(["AQUATIC", "BEAST"]);
  });

  it("awards campaign recruits once without duplicating recruits in the prototype squad", () => {
    const state = createGuildState(roster);
    const firstClear = completeGuildBattle(state, "chapter-one-recruit", {
      victory: true,
      clearedCampaignNodeId: "ch01",
    });
    expect(firstClear.roster.map((unit) => unit.id)).toEqual(state.roster.map((unit) => unit.id));
    expect(firstClear.recruitedUnitIds).toEqual(["bran"]);

    const chapterThreeClear = awardRecruitsForClearedNode(firstClear, "ch03");
    expect(chapterThreeClear.recruitedUnitIds).toEqual(["bran", "mira"]);
    expect(chapterThreeClear.roster.filter((unit) => unit.id === "mira")).toHaveLength(1);
    expect(awardRecruitsForClearedNode(chapterThreeClear, "ch03")).toBe(chapterThreeClear);

    const chapterEightClear = awardRecruitsForClearedNode(chapterThreeClear, "ch08");
    expect(chapterEightClear.roster.find((unit) => unit.id === "guild-recruit-sylva")).toMatchObject({
      level: 6,
      state: "idle",
      personalityTrait: expect.any(String),
      backgroundTrait: expect.any(String),
    });
    expect(chapterEightClear.roster.find((unit) => unit.id === "guild-recruit-sylva")?.name)
      .not.toBe("Sylva Greenmantle");

    const hiddenRouteClear = awardRecruitsForClearedNode(chapterThreeClear, "ch20-hidden-trail", () => 0);
    expect(hiddenRouteClear.roster.find((unit) => unit.id === "guild-recruit-sable")).toMatchObject({
      classId: "warrior",
      subclass: "Blacksmith",
      state: "idle",
    });
    expect(awardRecruitsForClearedNode(hiddenRouteClear, "ch20-main-pass").recruitedUnitIds)
      .not.toContain("ulrik");
    expect(awardRecruitsForClearedNode(hiddenRouteClear, "ch28-forgotten-stair").recruitedUnitIds)
      .toContain("mordecai");
  });

  it("records every completed campaign encounter for sequential map unlocks", () => {
    const state = createGuildState(roster);
    const chapterFour = completeGuildBattle(state, "chapter-four-clear", {
      victory: true,
      clearedCampaignNodeId: "ch04",
    });
    const chapterFive = completeGuildBattle(chapterFour, "chapter-five-clear", {
      victory: true,
      clearedCampaignNodeId: "ch05",
    });

    expect(chapterFour.clearedCampaignNodeIds).toContain("ch04");
    expect(chapterFour.roster).toEqual(state.roster);
    expect(chapterFive.clearedCampaignNodeIds).toContain("ch05");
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

  it("requires a Rank 2 Diplomat for three-battle Diplomacy dispatches and grants one Favor", () => {
    const state = createGuildState(roster);
    const eligible = {
      ...state,
      reputation: 300,
      squadIds: [],
      roster: state.roster.map((unit) =>
        unit.id === "bran" ? { ...unit, subclass: "Diplomat" } : unit,
      ),
    };
    const belowRank = { ...eligible, reputation: 299 };
    const withoutDiplomat = {
      ...eligible,
      roster: eligible.roster.map((unit) =>
        unit.id === "bran" ? { ...unit, subclass: "Blacksmith" } : unit,
      ),
    };

    expect(startGuildDispatch(state, ["bran"], "diplomacy")).toBe(state);
    expect(startGuildDispatch(belowRank, ["bran"], "diplomacy")).toBe(belowRank);
    expect(startGuildDispatch(withoutDiplomat, ["bran"], "diplomacy")).toBe(withoutDiplomat);
    expect(startGuildDispatch(eligible, ["bran"], "diplomacy", 2)).toBe(eligible);

    const dispatched = startGuildDispatch(eligible, ["bran"], "diplomacy");
    expect(dispatched.dispatches[0]).toMatchObject({
      type: "diplomacy",
      duration: 3,
      battlesRemaining: 3,
      region: "whispering-forest",
    });
    const firstBattle = completeGuildBattle(dispatched, "diplomacy-1");
    const secondBattle = completeGuildBattle(firstBattle, "diplomacy-2");
    const completed = completeGuildBattle(secondBattle, "diplomacy-3");

    expect(completed.settlementFavors["whispering-forest"]).toBe(1);
    expect(completed.dispatchLog[0]).toContain("granted 1 Favor");
    expect(completeGuildBattle(completed, "diplomacy-3")).toBe(completed);
  });

  it("applies settlement standing discounts, bonus stock, deals, and early quest access", () => {
    const state = createGuildState(roster);
    const tierOne = {
      ...state,
      settlementFavors: { ...state.settlementFavors, "whispering-forest": 1 },
    };
    const tierThree = {
      ...state,
      settlementFavors: { ...state.settlementFavors, "whispering-forest": 6 },
    };
    expect(getGuildSettlementStanding(0)).toBe(0);
    expect(getGuildSettlementStanding(3)).toBe(2);
    expect(getGuildShopDiscountPercent(tierOne, "whispering-forest")).toBe(5);
    expect(getGuildShopPrice(tierOne, "whispering-forest", 45)).toBe(42);
    expect(getGuildShopPrice(tierThree, "whispering-forest", 45)).toBe(40);

    const bonusStockState = {
      ...state,
      settlementFavors: { ...state.settlementFavors, "sunken-dungeon": 3 },
    };
    let stocked = bonusStockState;
    stocked = buyGuildMaterial(stocked, "spice", "sunken-dungeon");
    stocked = buyGuildMaterial(stocked, "spice", "sunken-dungeon");
    expect(hasGuildSettlementBonusStock(stocked, "sunken-dungeon")).toBe(true);
    stocked = buyGuildMaterial(stocked, "spice", "sunken-dungeon");
    expect(stocked.materials.spice).toBe(3);
    expect(stocked.settlementBonusStockUsed["sunken-dungeon"]).toBe(true);
    expect(buyGuildMaterial(stocked, "spice", "sunken-dungeon")).toBe(stocked);

    const dealState = {
      ...state,
      gold: 500,
      settlementFavors: { ...state.settlementFavors, "whispering-forest": 3 },
    };
    const deal = getGuildSettlementDeal(dealState, "whispering-forest");
    expect(deal).toMatchObject({ itemId: "hi_potion", price: 101 });
    const boughtDeal = buyGuildSettlementDeal(dealState, "whispering-forest");
    expect(boughtDeal.inventory.hi_potion).toBe(1);
    expect(buyGuildSettlementDeal(boughtDeal, "whispering-forest")).toBe(boughtDeal);
    const nextVisit = completeGuildBattle(boughtDeal, "settlement-return");
    expect(nextVisit.settlementDealUsed["whispering-forest"]).toBe(false);

    const rankThree = {
      ...state,
      reputation: 800,
      settlementFavors: { ...state.settlementFavors, "ember-caverns": 6 },
    };
    const earlyLegendaryBoard = setGuildQuestRegion(rankThree, "ember-caverns");
    expect(earlyLegendaryBoard.questBoard.some((offer) =>
      offer.definitionId === "ember-wyrms-hoard",
    )).toBe(true);
  });

  it("completes Performance and Gambling dispatches with documented morale and payout behavior", () => {
    const state = {
      ...createGuildState(roster),
      squadIds: [],
      roster: createGuildState(roster).roster.map((unit) =>
        unit.id === "bran" ? { ...unit, subclass: "Entertainer" } : unit,
      ),
    };
    const performance = startGuildDispatch(state, ["bran"], "performance", 2);
    const performanceWaiting = completeGuildBattle(performance, "performance-1");
    const performanceResult = completeGuildBattle(performanceWaiting, "performance-2");
    expect(performanceResult.gold).toBe(450);
    expect(performanceResult.morale).toBe(57);

    const gamblerState = {
      ...state,
      roster: state.roster.map((unit) =>
        unit.id === "bran" ? { ...unit, subclass: "Gambler" } : unit,
      ),
    };
    const gamble = startGuildDispatch(gamblerState, ["bran"], "gambling", 2);
    const gambleWaiting = completeGuildBattle(gamble, "gamble-1");
    const gambleResult = completeGuildBattle(gambleWaiting, "gamble-2", undefined, () => 0.99);
    expect(gambleResult.gold).toBe(1500);
    expect(gambleResult.dispatchLog[0]).toContain("jackpot");
  });

  it("unlocks Recon and Research results for their selected region and Codex tags", () => {
    const state = {
      ...createGuildState(roster),
      squadIds: [],
      roster: createGuildState(roster).roster.map((unit) =>
        unit.id === "bran" ? { ...unit, subclass: "Scholar" } : unit,
      ),
    };
    const recon = startGuildDispatch(state, ["bran"], "recon", 2, "sunken-dungeon");
    const reconWaiting = completeGuildBattle(recon, "recon-1");
    const reconResult = completeGuildBattle(reconWaiting, "recon-2");
    expect(reconResult.reconBattles["sunken-dungeon"]).toBe(2);

    const research = startGuildDispatch(state, ["bran"], "research", 2, "sunken-dungeon", ["UNDEAD", "CONSTRUCT"]);
    const researchWaiting = completeGuildBattle(research, "research-1");
    const researchResult = completeGuildBattle(researchWaiting, "research-2");
    expect(researchResult.codexTags).toEqual(["UNDEAD", "CONSTRUCT"]);
    expect(startGuildDispatch(state, ["bran"], "research", 2, "sunken-dungeon", ["UNDEAD"]))
      .toBe(state);
  });

  it("requires an Appraiser to dispatch, opens up to three Curios per Appraiser, and supports camp sale/open", () => {
    const state = {
      ...createGuildState(roster),
      squadIds: [],
      inventory: { ...createGuildState(roster).inventory, curio: 4 },
      roster: createGuildState(roster).roster.map((unit) =>
        unit.id === "bran" ? { ...unit, subclass: "Appraiser" } : unit,
      ),
    };
    const appraisal = startGuildDispatch(state, ["bran"], "appraisal");
    const appraisalWaiting = completeGuildBattle(appraisal, "appraisal-1");
    const appraisalResult = completeGuildBattle(appraisalWaiting, "appraisal-2", undefined, () => 0.99);
    expect(appraisalResult.inventory.curio).toBe(1);
    expect(appraisalResult.inventory.epic_blueprint).toBe(3);

    const sold = sellGuildCurios(state);
    expect(sold.gold).toBe(state.gold + 100);
    expect(sold.inventory.curio).toBe(3);
    const opened = openGuildCurios(state, 1, "whispering-forest", () => 0.99);
    expect(opened.inventory.curio).toBe(3);
    expect(opened.inventory.epic_blueprint).toBe(1);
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
    expect(dispatched.dispatches[0]?.reward).toBe("10 regional materials");
    expect(dispatched.roster.filter((unit) => unit.state === "on-dispatch")).toHaveLength(3);

    const returned = completeGuildBattle(dispatched, "mining-1");
    const completed = completeGuildBattle(returned, "mining-2", undefined, sequenceRandom(0.99));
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
      const completed = completeGuildBattle(dispatched, `gathering-${index}`, undefined, sequenceRandom(0.99));
      expect(completed.materials[dispatchCase.material]).toBe(
        (state.materials[dispatchCase.material] ?? 0) + 4,
      );
    }
  });

  it("uses region and duration to unlock tiered gathering materials", () => {
    const state = { ...createGuildState(roster), squadIds: [] };
    const quick = startGuildDispatch(state, ["bran"], "mining", 1, "sunken-dungeon");
    const quickResult = completeGuildBattle(
      quick,
      "quick-tier-roll",
      undefined,
      sequenceRandom(0.99),
    );
    expect(quickResult.materials.silver_ore).toBeUndefined();
    expect(quickResult.materials.iron_ore).toBe(5);

    const minerState = {
      ...state,
      roster: state.roster.map((unit) =>
        unit.id === "bran" ? { ...unit, subclass: "Miner" } : unit,
      ),
    };
    const quickMiner = startGuildDispatch(minerState, ["bran"], "mining", 1, "sunken-dungeon");
    const quickMinerResult = completeGuildBattle(
      quickMiner,
      "quick-miner-tier-roll",
      undefined,
      sequenceRandom(0.99),
    );
    expect(quickMinerResult.materials.silver_ore).toBeUndefined();

    const standard = startGuildDispatch(state, ["bran"], "mining", 2, "sunken-dungeon");
    const standardWaiting = completeGuildBattle(standard, "standard-tier-roll-1");
    const standardResult = completeGuildBattle(
      standardWaiting,
      "standard-tier-roll-2",
      undefined,
      sequenceRandom(0.99, 0, 0, 0.9, 0),
    );
    expect(standardResult.materials.iron_ore).toBeGreaterThan(2);
    expect(standardResult.materials.silver_ore).toBeGreaterThan(0);
  });

  it("improves the material tier roll for a matching Miner", () => {
    const state = { ...createGuildState(roster), squadIds: [] };
    const ordinary = startGuildDispatch(state, ["bran"], "mining", 2, "sunken-dungeon");
    const ordinaryWaiting = completeGuildBattle(ordinary, "ordinary-mining-1");
    const ordinaryResult = completeGuildBattle(
      ordinaryWaiting,
      "ordinary-mining-2",
      undefined,
      tieredRandom(0.99, 7, 0.65),
    );
    expect(ordinaryResult.materials.silver_ore ?? 0).toBe(0);

    const minerState = {
      ...state,
      roster: state.roster.map((unit) =>
        unit.id === "bran" ? { ...unit, subclass: "Miner" } : unit,
      ),
    };
    const minerDispatch = startGuildDispatch(minerState, ["bran"], "mining", 2, "sunken-dungeon");
    const minerWaiting = completeGuildBattle(minerDispatch, "matching-miner-1");
    const minerResult = completeGuildBattle(
      minerWaiting,
      "matching-miner-2",
      undefined,
      tieredRandom(0.99, 8, 0.65),
    );
    expect(minerResult.materials.silver_ore).toBeGreaterThan(0);
  });

  it("gates T3 materials on clearing the region boss and guarantees T2 on expeditions", () => {
    const state = { ...createGuildState(roster), squadIds: [] };
    const rankThree = { ...state, reputation: 800 };
    const expedition = startGuildDispatch(rankThree, ["bran"], "mining", 3, "ember-caverns");
    let waiting = expedition;
    waiting = completeGuildBattle(waiting, "tier-lock-1", undefined, () => 0.99);
    waiting = completeGuildBattle(waiting, "tier-lock-2", undefined, () => 0.99);
    const locked = completeGuildBattle(waiting, "tier-lock-3", undefined, () => 0.99);
    expect(locked.materials.aether_shard).toBeUndefined();

    const cleared = { ...rankThree, clearedRegions: ["ember-caverns" as const] };
    const unlockedDispatch = startGuildDispatch(cleared, ["bran"], "mining", 3, "ember-caverns");
    let unlockedWaiting = unlockedDispatch;
    unlockedWaiting = completeGuildBattle(unlockedWaiting, "tier-open-1", undefined, () => 0.99);
    unlockedWaiting = completeGuildBattle(unlockedWaiting, "tier-open-2", undefined, () => 0.99);
    const unlocked = completeGuildBattle(
      unlockedWaiting,
      "tier-open-3",
      undefined,
      () => 0.99,
    );
    expect(unlocked.materials.aether_shard).toBeGreaterThan(0);

    const fourBattle = startGuildDispatch(
      { ...rankThree, clearedRegions: ["ember-caverns" as const] },
      ["bran"],
      "mining",
      4,
      "ember-caverns",
    );
    let expeditionWaiting = fourBattle;
    expeditionWaiting = completeGuildBattle(expeditionWaiting, "guarantee-1", undefined, () => 0.99);
    expeditionWaiting = completeGuildBattle(expeditionWaiting, "guarantee-2", undefined, () => 0.99);
    expeditionWaiting = completeGuildBattle(expeditionWaiting, "guarantee-3", undefined, () => 0.99);
    const expeditionResult = completeGuildBattle(
      expeditionWaiting,
      "guarantee-4",
      undefined,
      () => 0.99,
    );
    expect(expeditionResult.materials.stone_essence).toBeGreaterThan(0);
    expect(expeditionResult.materials.aether_shard).toBeGreaterThan(0);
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

  it("grants full battle XP to Training units and 20% extra with a Scholar", () => {
    const noScholar = {
      ...createGuildState(roster),
      squadIds: [],
    };
    const basicTraining = startGuildDispatch(noScholar, ["bran"], "training");
    expect(getGuildPlayerProgressForBattle(basicTraining, [], 50)
      .find((unit) => unit.id === "bran")?.experience).toBe(50);

    const state = {
      ...createGuildState(roster),
      squadIds: [],
      roster: roster.map((unit) =>
        unit.id === "lirael" ? { ...unit, subclass: "Scholar" } : unit,
      ),
    };
    const dispatched = startGuildDispatch(state, ["bran", "lirael"], "training");
    const progress = getGuildPlayerProgressForBattle(dispatched, [], 50);

    expect(progress.find((unit) => unit.id === "bran")).toEqual({
      id: "bran",
      level: 3,
      experience: 60,
    });
    expect(progress.find((unit) => unit.id === "lirael")).toEqual({
      id: "lirael",
      level: 3,
      experience: 60,
    });
    expect(progress.find((unit) => unit.id === "tobias")?.experience).toBe(25);
  });

  it("halves gathering rewards on an ambush and records the result", () => {
    const state = { ...createGuildState(roster), squadIds: [] };
    const dispatched = startGuildDispatch(state, ["bran"], "mining", 2);
    const waiting = completeGuildBattle(dispatched, "ambush-1", undefined, () => 0);
    const completed = completeGuildBattle(waiting, "ambush-2", undefined, sequenceRandom(0.149));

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
    const safeForage = completeGuildBattle(first, "scout-2", undefined, sequenceRandom(0.1));
    expect(safeForage.dispatchLog[0]).toContain("returned with 8 field herb");

    const hunterState = {
      ...state,
      roster: roster.map((unit) => unit.id === "bran"
        ? { ...unit, subclass: "Hunter" }
        : unit),
    };
    const hunt = startGuildDispatch(hunterState, ["bran"], "hunting", 2);
    const waiting = completeGuildBattle(hunt, "hunter-1", undefined, () => 0);
    const safeHunt = completeGuildBattle(waiting, "hunter-2", undefined, sequenceRandom(0.11));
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
      const completed = completeGuildBattle(dispatched, `regional-${index}`, undefined, sequenceRandom(0.18));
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

  it("persists both campaign route choices as final Guild state", () => {
    const state = createGuildState(roster);
    const ember = chooseGuildCampaignRoute(state, "ember-caverns", "hidden-trail");
    const fallen = chooseGuildCampaignRoute(ember, "fallen-citadel", "front-gate");
    expect(fallen.campaignRouteChoices).toEqual({
      "ember-caverns": "hidden-trail",
      "fallen-citadel": "front-gate",
    });
    expect(() => chooseGuildCampaignRoute(fallen, "ember-caverns", "main-pass"))
      .toThrow("route choice is final");
  });

  it("records a region clear only after a boss victory", () => {
    const state = createGuildState(roster);
    const miniBossVictory = completeGuildBattle(state, "mini-boss-1", {
      victory: true,
      defeatedMiniBossIds: ["ch07:thornheart-guardian"],
    });
    expect(miniBossVictory.reputation).toBe(50);
    expect(miniBossVictory.clearedRegions).toEqual([]);

    const miniBossReplay = completeGuildBattle(miniBossVictory, "mini-boss-2", {
      victory: true,
      defeatedMiniBossIds: ["ch07:thornheart-guardian"],
    });
    expect(miniBossReplay.reputation).toBe(60);

    const bossVictory = completeGuildBattle(miniBossReplay, "boss-1", {
      victory: true,
      defeatedBossIds: ["ch08:elder-treant"],
      region: "whispering-forest",
    });
    expect(bossVictory.clearedRegions).toEqual(["whispering-forest"]);
    expect(bossVictory.reputation).toBe(220);
    const bossReplay = completeGuildBattle(bossVictory, "boss-2", {
      victory: true,
      defeatedBossIds: ["ch08:elder-treant"],
      region: "whispering-forest",
    });
    expect(bossReplay.reputation).toBe(230);
    expect(bossReplay.clearedRegions).toEqual(["whispering-forest"]);
  });

  it("migrates older guild records with no M4 progression markers", () => {
    const state = createGuildState(roster);
    const legacy = parseGuildState({
      ...state,
      appliedBattleIds: undefined,
      ownedEquipment: undefined,
      dispatchLog: undefined,
      clearedRegions: undefined,
      defeatedMiniBossIds: undefined,
      defeatedBossIds: undefined,
      settlementFavors: undefined,
      settlementBonusStockUsed: undefined,
      settlementDealUsed: undefined,
      morale: undefined,
      reconBattles: undefined,
      codexTags: undefined,
      questBoard: undefined,
      questBoardRegion: undefined,
      questRotation: undefined,
      clearedCampaignNodeIds: undefined,
      recruitedUnitIds: undefined,
      limitedShopStock: undefined,
      limitedConsumableStock: undefined,
      lastWoundedRecoveryBattle: undefined,
      roster: state.roster.map((unit) => ({
        ...unit,
        experience: undefined,
        masteryPoints: undefined,
      })),
    });

    expect(legacy.appliedBattleIds).toEqual([]);
    expect(legacy.ownedEquipment).toEqual([]);
    expect(legacy.dispatchLog).toEqual([]);
    expect(legacy.clearedRegions).toEqual([]);
    expect(legacy.defeatedMiniBossIds).toEqual([]);
    expect(legacy.defeatedBossIds).toEqual([]);
    expect(legacy.settlementFavors).toEqual({
      "whispering-forest": 0,
      "sunken-dungeon": 0,
      "ember-caverns": 0,
      "fallen-citadel": 0,
    });
    expect(legacy.settlementBonusStockUsed["whispering-forest"]).toBe(false);
    expect(legacy.settlementDealUsed["whispering-forest"]).toBe(false);
    expect(legacy.morale).toBe(50);
    expect(legacy.reconBattles["whispering-forest"]).toBe(0);
    expect(legacy.codexTags).toEqual([]);
    expect(legacy.questBoard).toHaveLength(5);
    expect(legacy.questBoardRegion).toBe("whispering-forest");
    expect(legacy.questRotation).toBe(5);
    expect(legacy.clearedCampaignNodeIds).toEqual([]);
    expect(legacy.recruitedUnitIds).toEqual([]);
    expect(legacy.limitedShopStock).toEqual({ spice: 2, vellum: 2, arcane_ink: 2 });
    expect(legacy.limitedConsumableStock).toEqual({
      phoenix_down: 2,
      hi_potion: 2,
      hi_ether: 2,
      remedy: 2,
      calming_incense: 2,
    });
    expect(legacy.lastWoundedRecoveryBattle).toBe(0);
    expect(legacy.roster[0]?.experience).toBe(0);
    expect(legacy.roster[0]?.masteryPoints).toBe(0);
  });

  it("migrates legacy shared consumables into carried supplies", () => {
    const state = createGuildState(roster);
    const legacy = parseGuildState({
      ...state,
      schemaVersion: 1,
      currentLocationId: undefined,
      cityOffers: undefined,
      campSupportIds: undefined,
      carriedSupplies: undefined,
      inventory: {
        ...state.inventory,
        potion: 5,
        phoenix_down: 2,
        rare_blueprint: 1,
      },
      clearedCampaignNodeIds: ["ch08"],
    });

    expect(legacy.schemaVersion).toBe(3);
    expect(legacy.currentLocationId).toBe("whispering-forest");
    expect(legacy.carriedSupplies).toMatchObject({ potion: 5, phoenix_down: 2 });
    expect(legacy.inventory).toEqual({ rare_blueprint: 1 });
  });

  it("accepts non-recruit chapter clears in saved campaign progress", () => {
    const state = createGuildState(roster);
    const parsed = parseGuildState({
      ...state,
      clearedCampaignNodeIds: ["ch04", "side-poachers-trail"],
    });

    expect(parsed.clearedCampaignNodeIds).toEqual(["ch04", "side-poachers-trail"]);
  });

  it("migrates previously owned Healing Staff gear to the Priest Prayer Book", () => {
    const state = createGuildState(roster);
    const legacy = parseGuildState({
      ...state,
      ownedEquipment: ["healing_staff"],
      roster: state.roster.map((unit) =>
        unit.id === "mira" ? { ...unit, equipment: ["healing_staff"] } : unit,
      ),
    });

    expect(legacy.ownedEquipment).toEqual(["prayer_book"]);
    expect(legacy.roster.find((unit) => unit.id === "mira")?.equipment)
      .toEqual(["prayer_book"]);
  });

  it("rejects malformed saved boss progression markers", () => {
    const state = createGuildState(roster);

    expect(() => parseGuildState({
      ...state,
      clearedRegions: ["unknown-region"],
    })).toThrow('The guild save contains an unsupported cleared region "unknown-region".');
    expect(() => parseGuildState({
      ...state,
      defeatedBossIds: [42],
    })).toThrow("The guild save contains an invalid boss list.");
    expect(() => parseGuildState({
      ...state,
      limitedShopStock: { spice: 3, vellum: 2, arcane_ink: 2 },
    })).toThrow('The guild save contains invalid limited shop stock for "spice".');
    expect(() => parseGuildState({
      ...state,
      limitedConsumableStock: { phoenix_down: 3 },
    })).toThrow('The guild save contains invalid limited consumable stock for "phoenix_down".');
    expect(() => parseGuildState({
      ...state,
      settlementFavors: { "whispering-forest": -1 },
    })).toThrow('The guild save contains invalid settlement Favors for "whispering-forest".');
    expect(() => parseGuildState({
      ...state,
      settlementFavors: { "whispering-forest": null },
    })).toThrow('The guild save contains invalid settlement Favors for "whispering-forest".');
    expect(() => parseGuildState({
      ...state,
      settlementBonusStockUsed: { "whispering-forest": "yes" },
    })).toThrow('The guild save contains invalid settlement bonus stock usage for "whispering-forest".');
    expect(() => parseGuildState({ ...state, morale: 101 }))
      .toThrow("The guild save contains invalid camp morale.");
    expect(() => parseGuildState({ ...state, codexTags: ["UNKNOWN"] }))
      .toThrow("The guild save contains invalid Codex entries.");
    expect(() => parseGuildState({ ...state, reconBattles: { "sunken-dungeon": -1 } }))
      .toThrow('The guild save contains invalid Recon progress for "sunken-dungeon".');
    expect(() => parseGuildState({
      ...state,
      lastWoundedRecoveryBattle: 1,
    })).toThrow("The guild save contains an invalid Wounded recovery marker.");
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
    const returned = completeGuildBattle(waiting, "retreat-2", undefined, sequenceRandom(0.99));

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

  it("allows a Maid or Butler to recover one wounded unit per camp return", () => {
    const wounded = completeGuildBattle(createGuildState(roster), "wound-1", {
      woundedUnitIds: ["bran", "lirael"],
    });
    const state = {
      ...wounded,
      roster: wounded.roster.map((unit) =>
        unit.id === "mira" ? { ...unit, subclass: "Maid" } : unit,
      ),
    };

    const recovered = recoverWoundedGuildUnit(state, "bran");
    expect(recovered.roster.find((unit) => unit.id === "bran")?.state).toBe("idle");
    expect(recoverWoundedGuildUnit(recovered, "lirael")).toBe(recovered);

    const nextCamp = completeGuildBattle(recovered, "wound-2", {
      woundedUnitIds: ["lirael"],
    });
    expect(recoverWoundedGuildUnit(nextCamp, "lirael").roster.find((unit) => unit.id === "lirael")?.state)
      .toBe("idle");
  });

  it("requires a caregiver and an eligible wounded target for recovery", () => {
    const wounded = completeGuildBattle(createGuildState(roster), "wound-1", {
      woundedUnitIds: ["bran"],
    });
    expect(recoverWoundedGuildUnit(wounded, "bran")).toBe(wounded);

    const withCaregiver = {
      ...wounded,
      roster: wounded.roster.map((unit) =>
        unit.id === "mira" ? { ...unit, subclass: "Butler" } : unit,
      ),
    };
    expect(recoverWoundedGuildUnit(withCaregiver, "unknown")).toBe(withCaregiver);
    expect(recoverWoundedGuildUnit(withCaregiver, "mira")).toBe(withCaregiver);
  });
});
