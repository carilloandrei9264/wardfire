# Materials & Crafting System

**Version:** 1.0 (draft)  
**Focus:** Every craftable material, where it comes from, how it is gathered, and how it is turned into equipment, consumables, meals, and upgrades.  
**Status:** Structure is **[PROPOSED]** for approval. All numbers are first-pass defaults.  
**Depends on:** `Equipment_and_Consumables.md` (items and rarity), `Class_System.md` (subclass passives), `Skill_System.md` (Scribe scrolls).  
**Prices and fees:** see `Economy_System.md`. **Dispatches:** see `Guild_System.md`. **Enemy rosters and drops:** see `NPC_System.md`. **Not covered yet:** map node placement (see §12).

---

## 1. Design Rules

1. **Four material tiers that match item rarity.** T1 builds Common, T2 builds Rare, T3 builds Epic, T4 is a boss-only relic. A player always knows what a material is for by its tier.
2. **No refining chains.** Smelting, tanning, and weaving happen inside the recipe. There are no intermediate "ingot" or "leather" items to carry.
3. **Lines, not lists.** Each crafter uses material *lines* (for example the Ore line is Iron Ore → Mythril Ore → Adamantite Ore). A recipe asks for "the line at the right tier" plus one **signature material** that gives each named item its identity.
4. **Subclasses drive supply.** Miner, Fisher, Hunter, Herbalist, Farmer, and Scout each feed a material category through dispatches (§3). Every lifestyle subclass has a job.
5. **Everything is data.** Enemies carry **drop tags** (§4). Materials list the tags they drop from. Adding an enemy never requires a new drop table.
6. **Unique gear is never crafted.** It only drops from story bosses and major quests. Relics help upgrade it.

### Tiers

| Tier | Matches | How you get it | Availability |
|---|---|---|---|
| **T1** | Common gear and consumables | Gathering, common drops, shops | Abundant. Always in shops |
| **T2** | Rare gear and consumables | Deep nodes, elite drops, limited shops | Steady but gated by region |
| **T3** | Epic gear and consumables | Rare nodes, mini-boss drops | Scarce. Never sold |
| **T4** | Final upgrades (+3) for Epic and Unique | Boss kills only | One per boss, never sold |

### Categories

| Category | Contents |
|---|---|
| Ore & Metal | Ores, coal, sulfur |
| Gems & Crystals | Cut stones and mana crystals |
| Elemental | Shards, essences, and cores for 7 elements |
| Holy & Dark | Sacred and cursed materials |
| Wood & Fiber | Timber, driftwood, cotton, linen |
| Hide & Cloth | Hides and silks |
| Monster Parts | Fangs, sinews, feathers, hearts |
| Aquatic | Fish scales and pearls |
| Herbs & Flora | Healing and remedy plants |
| Food | Meals and brewing ingredients |
| Supplies | Water, flasks, parchment, ink |
| Boss Relic | T4 boss rewards |

---

## 2. Material Lines

A **line** is a set of three materials (T1, T2, T3) that serve the same role. Recipes in §8 refer to lines.

| Line | T1 | T2 | T3 | Used by |
|---|---|---|---|---|
| **Ore** | Iron Ore | Mythril Ore | Adamantite Ore | Blacksmith (metal weapons and armor) |
| **Band** | Copper Ore | Silver Ore | Gold Ore | Jeweler (pendants, rings) |
| **Wood** | Oak Timber | Yew Wood | Spiritwood | Carpenter |
| **Hide** | Rawhide | Thick Hide | Dragonhide | Straps and grips (Blacksmith, Carpenter, Tailor) |
| **Cloth** | Cotton Fiber | Spider Silk | Shadow Silk | Tailor |
| **String** | Beast Sinew | Giant Sinew | Wyrm Sinew | Bows and instruments |
| **Focus** | Quartz | Mana Crystal | Aether Shard | Staves and robes |
| **Paper** | Parchment | Vellum | Ancient Vellum | Scribe (books, scrolls) |
| **Ink** | Ink | Arcane Ink | Starlit Ink | Scribe |
| **Gem** | Garnet | any T2 gem (signature) | Diamond | Jeweler |

---

## 3. Gathering and Supply

### 3.1 Gathering dispatches

Gathering uses the guild **dispatch** system. Durations (1–4 battles), yields, tier rolls, ambush risk, and subclass bonuses are defined in `Guild_System.md` §5.

| Dispatch | Best subclass | Produces |
|---|---|---|
| **Mining** | Miner | Ores, gems, crystals, shards |
| **Fishing** | Fisher | Fish, scales, pearls, driftwood |
| **Hunting** | Hunter | Hides, sinews, fangs, meat, parts |
| **Foraging** | Herbalist (herbs), Scout (wood, essences) | Herbs, honey, mushrooms, timber, cotton |
| **Training** | Any | +1 mastery point (already locked). Does not gather |

### 3.2 Yield summary

- Quick (1 battle) dispatches find **T1 only**. 2-battle dispatches unlock **T2**. T3 needs a 3+ battle dispatch in a region whose boss has been defeated.
- Base yield is 3 / 7 / 12 / 16 materials for 1 / 2 / 3 / 4 battles, plus bonuses for extra units and a matching subclass.
- Specific numbers and the tier roll are in `Guild_System.md` §5.4.

### 3.3 Passive supply

- **Farmer:** each time the party returns to camp, every Farmer on the roster produces **4 T1 materials** of their choice from Wheat, Vegetables, Barley, Hops, Grapes, Cotton Fiber, Linen, or Field Herb. No dispatch needed.
- **Maid / Butler, Chef, Alchemist, and others** do not gather. They convert materials into value at camp (§9, §10).

### 3.4 Shops

| Tier | Shop access |
|---|---|
| T1 | Sold: Clean Water, Glass Flask, Parchment, Ink, Salt, Coal, Iron Ore, Copper Ore, Quartz, Mana Crystal Dust, Ember / Frost / Spark Shards |
| T2 | Limited stock only: Spice, Vellum, Arcane Ink |
| T3 / T4 | Never sold |

Prices and stock rules are in `Economy_System.md` §3. Merchant passives apply.

---

## 4. Drop Tags (for the Enemy System)

Every enemy gets one or more tags. The tag decides which materials it can drop.

### 4.1 Drop rules **[PROPOSED]**

| Enemy type | Drops |
|---|---|
| **Normal** | Common slot: one T1 from its tags (60%). Uncommon slot: one T2 from its tags (20%) |
| **Elite** | One T2 guaranteed, plus 15% chance of one T3 |
| **Mini-boss** | One T3 guaranteed, plus 25% chance of a second |
| **Boss** | Two T3, plus its **Relic (T4)**: guaranteed on first kill, 25% on repeat. Unique gear follows story rules |

### 4.2 Tag table

| Tag | T1 drops | T2 drops | T3 drops |
|---|---|---|---|
| **[BEAST]** | Beast Fang, Beast Bone, Beast Sinew, Rawhide, Raw Meat | Wolf Pelt, Thick Hide, Giant Sinew, Bat Wing, Harpy Feather, Stag Antler, Bull Horn, Fine Meat, Vellum (rare) | Griffon Feather, Basilisk Fang |
| **[INSECT]** | Slime Gel | Spider Silk, Spider Fang, Venom Sac | — |
| **[SLIME]** | Slime Gel, Mana Crystal Dust | — | — |
| **[PLANT]** | Oak Timber, Field Herb, Spore Cap | Yew Wood, Moonpetal, Bloom Essence | Spiritwood, Elder Leaf |
| **[HUMANOID]** | Iron Ore, Rawhide | Ogre Tusk (giants) | — |
| **[CONSTRUCT]** | Iron Ore, Copper Ore, Quartz | Mythril Ore, Stone Heart, Mana Crystal | Titan Bone, Aether Shard |
| **[UNDEAD]** | Beast Bone | Grave Dust, Silver Ore, Moonstone | Soul Shard, Shadow Silk |
| **[DEMON]** | — | Grave Dust | Void Shard, Demon Horn, Soul Shard, Shadow Silk |
| **[HOLY]** | — | Sacred Ash | Angel Feather |
| **[AQUATIC]** | Fish Scale, Fresh Fish | Pearl, Siren Scale, Driftwood | Black Pearl |
| **[DRAGON]** | Beast Bone | — | Dragon Scale, Dragon Fang, Dragonhide, Wyrm Sinew |
| **[FIRE]** (with [BEAST]) | Coal, Sulfur | Phoenix Feather (rare) | Phoenix Plume |
| **[ELEMENTAL: X]** | Mana Crystal Dust, plus the shard for Fire / Ice / Lightning | X Essence | X Core |

Element names for X: Fire, Water, Earth, Wind, Lightning, Verdant, Ice.

---

## 5. Regions

Regions define which materials gather there. This table is the design target for the world and enemy work.

| Region | Boss | Main tags | Signature materials | Boss relic |
|---|---|---|---|---|
| **Whispering Forest** | Elder Treant | [PLANT] [BEAST] [INSECT] [ELEMENTAL: Verdant, Wind] | Oak, Yew, Spiritwood, herbs, Moonpetal, Elder Leaf, Honey, Golden Fruit, Wolf Pelt, Stag Antler, Spider Silk, Emerald | Elder Heartwood |
| **Sunken Dungeon** | The Warden | [AQUATIC] [UNDEAD] [CONSTRUCT] [ELEMENTAL: Water, Ice, Lightning] | Silver Ore, Mythril Ore, Pearl, Siren Scale, Driftwood, Amethyst, Sapphire, Tide / Frost Essence | Warden's Seal |
| **Ember Caverns** | Infernal Wyrm | [FIRE] [DRAGON] [CONSTRUCT] [ELEMENTAL: Fire, Earth] | Coal, Sulfur, Adamantite, Gold Ore, Ruby, Dragonhide, Dragon Scale, Phoenix Feather, Flame Essence | Wyrm Heart |
| **Fallen Citadel** | The Hollow King | [UNDEAD] [HOLY] [DEMON] [ELEMENTAL: Lightning, Ice] | Moonstone, Grave Dust, Sacred Ash, Angel Feather, Soul / Void Shard, Shadow Silk, Starstone, Ancient Vellum, Starlit Ink | Hollow Crown Shard |

Suggested Unique gear sources match `Equipment_and_Consumables.md`: Warden → Aegis of the Warden, Infernal Wyrm → Infernal Scale Mail, Hollow King → Crown of the Hollow King.

---

## 6. Material Catalog

Columns: **Sources** are where it is found. **Tag** drops use §4. **Gathered by** is the best matching subclass (anyone can still find it as a drop). **Used for** lists the line or recipes. Signature materials list the named items they are used in.

### Ore & Metal

| Material | Tier | Sources | Gathered by | Region | Used for |
|---|---|---|---|---|---|
| **Copper Ore** | T1 | Mine node; [CONSTRUCT] | Miner | Any | Band line (rings, pendants) |
| **Iron Ore** | T1 | Mine node; [CONSTRUCT] [HUMANOID] | Miner | Any | Ore line (metal gear) |
| **Coal** | T1 | Mine node; [FIRE] | Miner | Caverns, any mine | Blacksmith fuel; Smoke Bomb |
| **Sulfur** | T1 | Mine node; [FIRE] | Miner | Caverns | Fire Bomb, Flash Powder |
| **Silver Ore** | T2 | Deep mine node; [UNDEAD] | Miner | Dungeon, Citadel | Band line (T2). Signature for: Knight’s Visor |
| **Mythril Ore** | T2 | Deep mine node; [CONSTRUCT] elite | Miner | Dungeon, Caverns | Ore line (T2) |
| **Adamantite Ore** | T3 | Rare mine node; mini-boss | Miner | Caverns, Citadel | Ore line (T3) |
| **Gold Ore** | T3 | Rare mine node; treasure chest | Miner | Caverns, Citadel | Band line (T3) |

### Gems & Crystals

| Material | Tier | Sources | Gathered by | Region | Used for |
|---|---|---|---|---|---|
| **Quartz** | T1 | Mine node; [CONSTRUCT] | Miner | Any | Focus line (T1); Focus Powder, Barrier Crystal |
| **Garnet** | T1 | Mine node | Miner | Any | Gem (T1) for accessories |
| **Mana Crystal Dust** | T1 | Mine node; [SLIME]; any [ELEMENTAL]; Shop | Miner | Any | Ether, Speed Dust, Flash Powder |
| **Mana Crystal** | T2 | Deep mine node; [CONSTRUCT]; [ELEMENTAL] elite | Miner | Any (deep) | Focus line (T2). Signature for: Ring of the Mage |
| **Aether Shard** | T3 | Rare mine node; mini-boss [CONSTRUCT] | Miner | Citadel, Caverns | Focus line (T3) |
| **Amethyst** | T2 | Deep mine node | Miner | Dungeon | Signature for: Ring of Focus |
| **Sapphire** | T2 | Deep mine node | Miner | Dungeon | Signature for: Amulet of Warding |
| **Ruby** | T2 | Deep mine node | Miner | Caverns | Signature for: Bloodaxe |
| **Emerald** | T2 | Deep mine node | Miner | Forest | Signature for: Pendant of Vitality |
| **Moonstone** | T2 | Deep mine node; [UNDEAD] | Miner | Citadel | Signature for: Sage’s Circlet |
| **Diamond** | T3 | Rare mine node | Miner | Caverns, Citadel | Signature for: Archmage’s Vestments, Mirror Kite |
| **Starstone** | T3 | Rare mine node; mini-boss | Miner | Citadel | Signature for: Masamune, Archmage’s Crown, Ring of the Archmage |

### Elemental

| Material | Tier | Sources | Gathered by | Region | Used for |
|---|---|---|---|---|---|
| **Ember Shard** | T1 | [ELEMENTAL: Fire]; Shop | Miner | Caverns, any | Fire Bomb |
| **Frost Shard** | T1 | [ELEMENTAL: Ice]; Shop | Miner | Dungeon, Citadel | Ice Bomb |
| **Spark Shard** | T1 | [ELEMENTAL: Lightning]; Shop | Miner | Dungeon, Citadel | Thunder Bomb |
| **Flame Essence** | T2 | [ELEMENTAL: Fire] elite | Miner | Caverns | Fire gear signature; Enchanter. Signature for: Ember Staff |
| **Tide Essence** | T2 | [ELEMENTAL: Water] elite; [AQUATIC] | Fisher | Dungeon | Water gear signature; Enchanter. Signature for: Tide Staff |
| **Stone Essence** | T2 | [ELEMENTAL: Earth] elite; [CONSTRUCT] | Miner | Caverns, Dungeon | Earth gear signature; Enchanter. Signature for: Stone Staff |
| **Gale Essence** | T2 | [ELEMENTAL: Wind] elite | Scout | Forest, Caverns | Wind gear signature; Enchanter. Signature for: Zephyr Staff |
| **Spark Essence** | T2 | [ELEMENTAL: Lightning] elite | Miner | Dungeon, Citadel | Lightning gear signature; Enchanter. Signature for: Storm Staff |
| **Bloom Essence** | T2 | [ELEMENTAL: Verdant] elite; [PLANT] | Herbalist | Forest | Verdant gear signature; Enchanter. Signature for: Verdant Staff |
| **Frost Essence** | T2 | [ELEMENTAL: Ice] elite | Miner | Dungeon, Citadel | Ice gear signature; Enchanter. Signature for: Frost Staff |
| **Inferno Core** | T3 | [ELEMENTAL: Fire] mini-boss | None (drop only) | Caverns | Fire gear signature (Epic). Signature for: Phoenix Staff |
| **Ocean Core** | T3 | [ELEMENTAL: Water] mini-boss | None (drop only) | Dungeon | Water gear signature (Epic). Signature for: Leviathan Staff |
| **Gaia Core** | T3 | [ELEMENTAL: Earth] mini-boss | None (drop only) | Caverns, Dungeon | Earth gear signature (Epic). Signature for: Gaia Staff |
| **Tempest Core** | T3 | [ELEMENTAL: Wind] mini-boss | None (drop only) | Forest, Caverns | Wind gear signature (Epic). Signature for: Sylphid Staff |
| **Thunder Core** | T3 | [ELEMENTAL: Lightning] mini-boss | None (drop only) | Citadel | Lightning gear signature (Epic). Signature for: Mjolnir Staff |
| **Verdant Core** | T3 | [ELEMENTAL: Verdant] mini-boss | None (drop only) | Forest | Verdant gear signature (Epic). Signature for: Yggdrasil Staff |
| **Glacier Core** | T3 | [ELEMENTAL: Ice] mini-boss | None (drop only) | Dungeon, Citadel | Ice gear signature (Epic). Signature for: Absolute Zero Staff |

### Holy & Dark

| Material | Tier | Sources | Gathered by | Region | Used for |
|---|---|---|---|---|---|
| **Sacred Ash** | T2 | [HOLY]; shrine node | Herbalist | Citadel, Forest | Panacea; holy signatures. Signature for: Blessed Tome, Sanctified Ward |
| **Grave Dust** | T2 | [UNDEAD]; [DEMON] | Hunter | Dungeon, Citadel | Dark signatures. Signature for: Cursed Codex |
| **Angel Feather** | T3 | [HOLY] elite | None (drop only) | Citadel | Holy signatures (Epic). Signature for: Excalibur Replica, Book of Miracles, Seraph Shield, Holy Relic |
| **Soul Shard** | T3 | [UNDEAD] [DEMON] elite | None (drop only) | Citadel | Dark signatures (Epic). Signature for: Necronomicon, Cursed Talisman |
| **Void Shard** | T3 | [DEMON] elite | None (drop only) | Citadel | Shadow signatures (Epic). Signature for: Assassin’s Mask, Phantom Cloak, Boots of the Shadow |
| **Demon Horn** | T3 | [DEMON] mini-boss | None (drop only) | Citadel | Fury signatures (Epic). Signature for: Asura Gauntlets |

### Wood & Fiber

| Material | Tier | Sources | Gathered by | Region | Used for |
|---|---|---|---|---|---|
| **Oak Timber** | T1 | Forage node; [PLANT] | Scout | Forest, any | Wood line (T1) |
| **Yew Wood** | T2 | Forage node; [PLANT] elite | Scout | Forest | Wood line (T2) |
| **Spiritwood** | T3 | Rare forage node; mini-boss [PLANT] | Scout | Forest | Wood line (T3) |
| **Driftwood** | T2 | Fishing find; [AQUATIC] | Fisher | Dungeon | May replace Yew Wood in any recipe; Water-themed gear |
| **Cotton Fiber** | T1 | Farm; forage node | Farmer | Any | Cloth line (T1) |
| **Linen** | T1 | Farm; forage node | Farmer | Any | Bandage |

### Hide & Cloth

| Material | Tier | Sources | Gathered by | Region | Used for |
|---|---|---|---|---|---|
| **Rawhide** | T1 | [BEAST]; [HUMANOID] | Hunter | Any | Hide line (T1) |
| **Thick Hide** | T2 | [BEAST] elite | Hunter | Forest, Caverns | Hide line (T2) |
| **Dragonhide** | T3 | [DRAGON] | Hunter | Caverns | Hide line (T3) |
| **Spider Silk** | T2 | [INSECT] | Hunter | Forest, Dungeon | Cloth line (T2) |
| **Shadow Silk** | T3 | [UNDEAD] elite; [DEMON] | None (drop only) | Citadel | Cloth line (T3) |

### Monster Parts

| Material | Tier | Sources | Gathered by | Region | Used for |
|---|---|---|---|---|---|
| **Beast Fang** | T1 | [BEAST] | Hunter | Any | Power Drink |
| **Beast Bone** | T1 | [BEAST]; [UNDEAD] | Hunter | Any | Guard Tonic |
| **Beast Sinew** | T1 | [BEAST] | Hunter | Any | String line (T1) |
| **Giant Sinew** | T2 | [BEAST] elite | Hunter | Forest, Caverns | String line (T2) |
| **Wyrm Sinew** | T3 | [DRAGON] | Hunter | Caverns | String line (T3) |
| **Slime Gel** | T1 | [SLIME] | Hunter | Any | Cooling Salve, Warming Salve, Smoke Bomb |
| **Wolf Pelt** | T2 | [BEAST] elite | Hunter | Forest | Signature for: Scout’s Mail |
| **Bat Wing** | T2 | [BEAST] | Hunter | Dungeon, Citadel | Signature for: Shadow Leather, Thief’s Gloves |
| **Harpy Feather** | T2 | [BEAST] | Hunter | Forest, Caverns | Signature part; Speed Dust. Signature for: Tempo Blade, Duelist’s Kite, Boots of Speed |
| **Stag Antler** | T2 | [BEAST] elite | Hunter | Forest | Signature for: Longshot Bow, Ranger’s Cap |
| **Bull Horn** | T2 | [BEAST] elite | Hunter | Any | Signature for: Gloves of Power |
| **Ogre Tusk** | T2 | [HUMANOID] elite (giants) | Hunter | Forest, Dungeon | Signature for: Knight’s Claymore |
| **Spider Fang** | T2 | [INSECT] | Hunter | Forest, Dungeon | Signature for: Piercing Lance |
| **Venom Sac** | T2 | [INSECT] [BEAST] | Hunter | Forest, Dungeon | Signature for: Shadow Dagger |
| **Stone Heart** | T2 | [CONSTRUCT] elite | Miner | Dungeon, Caverns | Signature for: Fortress Plate, Bulwark Shield |
| **Siren Scale** | T2 | [AQUATIC] elite | Fisher | Dungeon | Signature for: Resonant Harp |
| **Phoenix Feather** | T2 | [FIRE] [BEAST] rare drop | Hunter | Caverns | Phoenix Down |
| **Titan Bone** | T3 | [CONSTRUCT] mini-boss | None (drop only) | Dungeon, Caverns | Signature part (Epic). Signature for: Aegis Plate, Gauntlets of the Titan |
| **Dragon Scale** | T3 | [DRAGON] | Hunter | Caverns | Signature part (Epic). Signature for: Dragon Helm, Dragonscale Shield |
| **Dragon Fang** | T3 | [DRAGON] | Hunter | Caverns | Signature part (Epic); Dragon Spirits. Signature for: Executioner’s Axe, Dragonheart Pendant |
| **Basilisk Fang** | T3 | [BEAST] mini-boss | None (drop only) | Dungeon | Signature part (Epic). Signature for: Assassin’s Fang |
| **Griffon Feather** | T3 | [BEAST] mini-boss | None (drop only) | Forest, Caverns | Signature part (Epic). Signature for: Gungnir, Artemis Bow, Hermes Sandals |
| **Phoenix Plume** | T3 | [FIRE] [BEAST] mini-boss | None (drop only) | Caverns | Phoenix Pinion |

### Aquatic

| Material | Tier | Sources | Gathered by | Region | Used for |
|---|---|---|---|---|---|
| **Fish Scale** | T1 | Fishing; [AQUATIC] | Fisher | Dungeon, any water | Trade good (sells for gold) |
| **Pearl** | T2 | Fishing find; [AQUATIC] | Fisher | Dungeon | May replace any T2 gem in an accessory recipe; Signature gem substitute |
| **Black Pearl** | T3 | Rare fishing find; mini-boss [AQUATIC] | Fisher | Dungeon | May replace any T3 gem in an accessory recipe; Signature gem (Epic). Signature for: Orpheus Lyre |

### Herbs & Flora

| Material | Tier | Sources | Gathered by | Region | Used for |
|---|---|---|---|---|---|
| **Field Herb** | T1 | Forage node; Farm; [PLANT] | Herbalist | Any | Herb, Potion, Bandage |
| **Bitterroot** | T1 | Forage node | Herbalist | Forest, Dungeon | Antidote, Remedy |
| **Songbell** | T1 | Forage node | Herbalist | Forest | Echo Herb |
| **Pungent Root** | T1 | Forage node | Herbalist | Any | Smelling Salts, Calming Incense |
| **Eyebright** | T1 | Forage node | Herbalist | Any | Eye Drops, Focus Powder, Remedy |
| **Aloe** | T1 | Forage node | Herbalist | Caverns, any | Cooling Salve |
| **Fireroot** | T1 | Forage node; [FIRE] | Herbalist | Caverns | Warming Salve; Dragon Spirits |
| **Spore Cap** | T1 | Forage node; [PLANT] | Herbalist | Forest, Dungeon | Adrenaline Shot |
| **Calm Lavender** | T2 | Deep forage node | Herbalist | Forest, Citadel | Calming Incense |
| **Moonpetal** | T2 | Deep forage node; [PLANT] elite | Herbalist | Forest, Citadel | Hi-Potion, Remedy, Panacea |
| **Ginseng Root** | T2 | Deep forage node | Herbalist | Forest | Adrenaline Shot, Power Drink. Signature for: Ki Gauntlets |
| **Night Orchid** | T2 | Deep forage node | Herbalist | Citadel | Signature for: Shadow Hood |
| **Elder Leaf** | T3 | Rare forage node; mini-boss [PLANT] | Herbalist | Forest | Mega Potion, Elixir, Panacea, Phoenix Pinion |

### Food

| Material | Tier | Sources | Gathered by | Region | Used for |
|---|---|---|---|---|---|
| **Wheat** | T1 | Farm | Farmer | Any | Herb Bread, Mushroom Risotto |
| **Vegetables** | T1 | Farm; forage node | Farmer | Any | Hearty Stew, Fish Platter |
| **Barley** | T1 | Farm | Farmer | Any | Brews |
| **Hops** | T1 | Farm | Farmer | Any | Dwarven Ale |
| **Grapes** | T1 | Farm | Farmer | Any | Wild Wine |
| **Raw Meat** | T1 | Hunt; [BEAST] | Hunter | Any | Hearty Stew |
| **Fresh Fish** | T1 | Fishing | Fisher | Dungeon, any water | Fish Platter |
| **Salt** | T1 | Shop; Fishing | Fisher | Any | Meals; Smelling Salts |
| **Honey** | T1 | Forage node | Herbalist | Forest | Stamina Draft, Adrenaline Shot |
| **Spice** | T2 | Shop (limited); dispatch reward | None (shop/dispatch) | Any | Rare meals |
| **Fine Meat** | T2 | Hunt; [BEAST] elite | Hunter | Forest, Caverns | Rare meals |
| **Rare Mushroom** | T2 | Deep forage node | Herbalist | Forest, Dungeon | Mushroom Risotto |
| **Golden Fruit** | T3 | Rare forage node | Herbalist | Forest | Feast of Heroes |

### Supplies

| Material | Tier | Sources | Gathered by | Region | Used for |
|---|---|---|---|---|---|
| **Clean Water** | T1 | Shop; any water node | None (shop) | Any | Potions, salves |
| **Glass Flask** | T1 | Shop | None (shop) | Any | Potions, bombs |
| **Parchment** | T1 | Shop; forage node | None (shop) | Any | Paper line (T1) |
| **Ink** | T1 | Shop | None (shop) | Any | Ink line (T1) |
| **Vellum** | T2 | Shop (limited); [BEAST] rare drop | Hunter | Any | Paper line (T2) |
| **Arcane Ink** | T2 | Shop (limited); [ELEMENTAL] drop | None (shop/drop) | Any | Ink line (T2); Scholar's Robe. Signature for: Scholar’s Robe |
| **Ancient Vellum** | T3 | Ruins chests; mini-boss | None (drop only) | Citadel | Paper line (T3) |
| **Starlit Ink** | T3 | Ruins chests; mini-boss | None (drop only) | Citadel | Ink line (T3) |

### Boss Relic

| Material | Tier | Sources | Gathered by | Region | Used for |
|---|---|---|---|---|---|
| **Elder Heartwood** | T4 | Boss: Elder Treant | None (boss only) | Forest | Final upgrade (+3) of Epic and Unique gear |
| **Warden's Seal** | T4 | Boss: The Warden | None (boss only) | Dungeon | Final upgrade (+3) of Epic and Unique gear |
| **Wyrm Heart** | T4 | Boss: Infernal Wyrm | None (boss only) | Caverns | Final upgrade (+3) of Epic and Unique gear |
| **Hollow Crown Shard** | T4 | Boss: The Hollow King | None (boss only) | Citadel | Final upgrade (+3) of Epic and Unique gear |

**Total materials:** 118.

---

## 7. Crafting Rules

### 7.1 Basics **[PROPOSED]**

- Crafting happens at **camp**, not in battle. A roster unit with the required **subclass** must be present.
- Equipment crafting **always succeeds**. Only upgrades can fail (§11).
- Recipes cost **materials plus a gold fee**. Fee = base 100 gold × rarity multiplier (Common ×1, Rare ×4, Epic ×15) × the size factor below. Prices and fees are in `Economy_System.md`.
- **Common recipes are known from the start.** **Rare and Epic recipes** are unlocked by **Blueprints** (drops, chests, quests). A **Scribe** can copy a Blueprint you own.
- **Unique items cannot be crafted.**

### 7.2 Recipe template

| Rarity | Primary (line) | Support (line) | Signature | Fuel (Blacksmith only) |
|---|---|---|---|---|
| **Common** | T1 ×4 | T1 ×2 | none | Coal ×1 |
| **Rare** | T1 ×2 + T2 ×3 | T2 ×2 | 1 T2 signature | Coal ×2 |
| **Epic** | T2 ×2 + T3 ×3 | T3 ×2 | 1 T3 signature | Coal ×3 |

Quantities are multiplied by a **size factor** and rounded up (minimum 1):

| Slot | Size factor |
|---|---|
| Weapon, Shield | ×1.0 |
| Body armor | ×1.5 |
| Helmet | ×0.5 |
| Gloves, Shoes | ×0.75 |
| Pendant, Ring | Fixed recipe (see §8) |

### 7.3 Who crafts what

| Crafter | Crafts | Primary line | Support line |
|---|---|---|---|
| **Blacksmith** | Greatsword, Axe, Sword, Polearm, Knuckles, Dagger; Heavy and Medium armor and helmets; Heavy Shields | Ore | Hide (plus Coal) |
| **Carpenter** | Bow, Instrument (Wood + String); Staff (Wood + Focus); Medium and Light Shields (Wood + Hide) | Wood | String / Focus / Hide |
| **Tailor** | Light armor and hoods (Cloth + Hide); Robes (Cloth + Focus); Gloves and Shoes (Hide + Cloth) | Cloth or Hide | Hide / Focus / Cloth |
| **Jeweler** | Pendants and Rings | Band | Gem |
| **Scribe** | Books (Paper + Ink); skill scrolls and Blueprints | Paper | Ink |
| **Alchemist** | Potions, ethers, buffs, bombs, revives | Herbs, crystals, flasks | n/a |
| **Herbalist** | Herbs, bandages, salves, cleanses | Herbs | n/a |
| **Chef** | Meals | Food | n/a |
| **Brewer** | Brews | Barley, Hops, Grapes | n/a |
| **Enchanter** | Temporary imbues (§7.5) | Essence | n/a |

Scribes craft books for the Priest and Shaman weapon lines; neither class can equip staves. Shield wearer restrictions are defined in `Equipment_and_Consumables.md` §3.

### 7.4 Subclass crafting bonuses **[PROPOSED]** (built from the Class System passives)

| Subclass | Bonus |
|---|---|
| **Blacksmith** | Upgrades on weapons and heavy armor: +10% success and −20% materials |
| **Carpenter** | Wooden and composite gear costs 1 less Primary material (minimum 1); 20% chance the item starts at **+1** |
| **Tailor** | Light armor, robes, gloves, shoes: 20% chance the item starts at **+1**; Evasion bonuses on crafted gear are +2% |
| **Jeweler** | Each gem has a 25% chance to be returned after crafting; 20% chance an accessory starts at **+1** |
| **Alchemist** | Potions and bombs +25% potency (already in the Class System) |
| **Herbalist** | Remedies and cleanses restore an extra 5% max HP; herb dispatches find rarer plants |
| **Scribe** | Crafts Books (weapons). Book crafting costs 1 less Primary material (minimum 1); 20% chance the Book starts at **+1**. Can make additional copies of owned scrolls, books, and Blueprints |

### 7.5 Enchanter

At camp, an Enchanter can place a temporary infusion on party gear. Each infusion lasts for **the next battle only** and uses one material:

| Infusion | Cost | Effect |
|---|---|---|
| **Elemental imbue** | 1 Essence of that element | The weapon becomes that element for the first 3 turns of the next battle, with +15% damage and 25% status chance (same as the Imbue skill) |
| **Stat infusion** | 1 Mana Crystal | One item grants +8% to ATK, MAG, or DEF for the next battle |

An Enchanter can infuse up to **3 items** per camp visit.

### 7.6 Scribe scrolls

| Item | Cost |
|---|---|
| General / Basic scroll copy | Parchment ×2, Ink ×1 |
| Advanced Class Scroll copy | Vellum ×1, Arcane Ink ×1, Parchment ×1 |
| Path Scroll or Skill Book copy | Ancient Vellum ×1, Starlit Ink ×1, Vellum ×1 |
| Blueprint copy | Vellum ×1, Arcane Ink ×1 |

---

## 8. Equipment Recipes

All Common, Rare, and Epic items in `Equipment_and_Consumables.md` are listed. **Bold** shows the signature material. Quantities follow §7.2 with the size factor applied.

### Blacksmith

#### Common

| Item | Slot | Materials |
|---|---|---|
| **Iron Greatsword** | Greatsword | Iron Ore ×4, Rawhide ×2, Coal ×1 |
| **Cleaving Axe** | Axe | Iron Ore ×4, Rawhide ×2, Coal ×1 |
| **Tempered Sword** | Sword | Iron Ore ×4, Rawhide ×2, Coal ×1 |
| **Iron Lance** | Polearm | Iron Ore ×4, Rawhide ×2, Coal ×1 |
| **Leather Knuckles** | Knuckles | Iron Ore ×4, Rawhide ×2, Coal ×1 |
| **Thief’s Dagger** | Dagger | Iron Ore ×4, Rawhide ×2, Coal ×1 |
| **Iron Helm** | Heavy Helmet | Iron Ore ×2, Rawhide ×1, Coal ×1 |
| **Steel Cap** | Medium Helmet | Iron Ore ×2, Rawhide ×1, Coal ×1 |
| **Iron Plate** | Heavy Body | Iron Ore ×6, Rawhide ×3, Coal ×1 |
| **Chain Mail** | Medium Body | Iron Ore ×6, Rawhide ×3, Coal ×1 |
| **Iron Tower Shield** | Heavy Shield | Iron Ore ×4, Rawhide ×2, Coal ×1 |

#### Rare

| Item | Slot | Materials |
|---|---|---|
| **Knight’s Claymore** | Greatsword | Iron Ore ×2, Mythril Ore ×3, Thick Hide ×2, Coal ×2, **Ogre Tusk ×1** |
| **Bloodaxe** | Axe | Iron Ore ×2, Mythril Ore ×3, Thick Hide ×2, Coal ×2, **Ruby ×1** |
| **Tempo Blade** | Sword | Iron Ore ×2, Mythril Ore ×3, Thick Hide ×2, Coal ×2, **Harpy Feather ×1** |
| **Piercing Lance** | Polearm | Iron Ore ×2, Mythril Ore ×3, Thick Hide ×2, Coal ×2, **Spider Fang ×1** |
| **Ki Gauntlets** | Knuckles | Iron Ore ×2, Mythril Ore ×3, Thick Hide ×2, Coal ×2, **Ginseng Root ×1** |
| **Shadow Dagger** | Dagger | Iron Ore ×2, Mythril Ore ×3, Thick Hide ×2, Coal ×2, **Venom Sac ×1** |
| **Knight’s Visor** | Heavy Helmet | Iron Ore ×1, Mythril Ore ×2, Thick Hide ×1, Coal ×2, **Silver Ore ×1** |
| **Ranger’s Cap** | Medium Helmet | Iron Ore ×1, Mythril Ore ×2, Thick Hide ×1, Coal ×2, **Stag Antler ×1** |
| **Fortress Plate** | Heavy Body | Iron Ore ×3, Mythril Ore ×5, Thick Hide ×3, Coal ×2, **Stone Heart ×1** |
| **Scout’s Mail** | Medium Body | Iron Ore ×3, Mythril Ore ×5, Thick Hide ×3, Coal ×2, **Wolf Pelt ×1** |
| **Bulwark Shield** | Heavy Shield | Iron Ore ×2, Mythril Ore ×3, Thick Hide ×2, Coal ×2, **Stone Heart ×1** |

#### Epic

| Item | Slot | Materials |
|---|---|---|
| **Excalibur Replica** | Greatsword | Mythril Ore ×2, Adamantite Ore ×3, Dragonhide ×2, Coal ×3, **Angel Feather ×1** |
| **Executioner’s Axe** | Axe | Mythril Ore ×2, Adamantite Ore ×3, Dragonhide ×2, Coal ×3, **Dragon Fang ×1** |
| **Masamune** | Sword | Mythril Ore ×2, Adamantite Ore ×3, Dragonhide ×2, Coal ×3, **Starstone ×1** |
| **Gungnir** | Polearm | Mythril Ore ×2, Adamantite Ore ×3, Dragonhide ×2, Coal ×3, **Griffon Feather ×1** |
| **Asura Gauntlets** | Knuckles | Mythril Ore ×2, Adamantite Ore ×3, Dragonhide ×2, Coal ×3, **Demon Horn ×1** |
| **Assassin’s Fang** | Dagger | Mythril Ore ×2, Adamantite Ore ×3, Dragonhide ×2, Coal ×3, **Basilisk Fang ×1** |
| **Dragon Helm** | Heavy Helmet | Mythril Ore ×1, Adamantite Ore ×2, Dragonhide ×1, Coal ×3, **Dragon Scale ×1** |
| **Aegis Plate** | Heavy Body | Mythril Ore ×3, Adamantite Ore ×5, Dragonhide ×3, Coal ×3, **Titan Bone ×1** |
| **Dragonscale Shield** | Heavy Shield | Mythril Ore ×2, Adamantite Ore ×3, Dragonhide ×2, Coal ×3, **Dragon Scale ×1** |

### Carpenter

#### Common

| Item | Slot | Materials |
|---|---|---|
| **Hunting Bow** | Bow | Oak Timber ×4, Beast Sinew ×2 |
| **Travel Lute** | Instrument | Oak Timber ×4, Beast Sinew ×2 |
| **Apprentice Staff** | Staff | Oak Timber ×4, Quartz ×2 |
| **Round Buckler** | Medium Shield | Oak Timber ×4, Rawhide ×2 |
| **Prayer Buckler** | Light Shield | Oak Timber ×4, Rawhide ×2 |

#### Rare

| Item | Slot | Materials |
|---|---|---|
| **Longshot Bow** | Bow | Oak Timber ×2, Yew Wood ×3, Giant Sinew ×2, **Stag Antler ×1** |
| **Resonant Harp** | Instrument | Oak Timber ×2, Yew Wood ×3, Giant Sinew ×2, **Siren Scale ×1** |
| **Ember Staff** | Staff | Oak Timber ×2, Yew Wood ×3, Mana Crystal ×2, **Flame Essence ×1** |
| **Tide Staff** | Staff | Oak Timber ×2, Yew Wood ×3, Mana Crystal ×2, **Tide Essence ×1** |
| **Stone Staff** | Staff | Oak Timber ×2, Yew Wood ×3, Mana Crystal ×2, **Stone Essence ×1** |
| **Zephyr Staff** | Staff | Oak Timber ×2, Yew Wood ×3, Mana Crystal ×2, **Gale Essence ×1** |
| **Storm Staff** | Staff | Oak Timber ×2, Yew Wood ×3, Mana Crystal ×2, **Spark Essence ×1** |
| **Verdant Staff** | Staff | Oak Timber ×2, Yew Wood ×3, Mana Crystal ×2, **Bloom Essence ×1** |
| **Frost Staff** | Staff | Oak Timber ×2, Yew Wood ×3, Mana Crystal ×2, **Frost Essence ×1** |
| **Duelist’s Kite** | Medium Shield | Oak Timber ×2, Yew Wood ×3, Thick Hide ×2, **Harpy Feather ×1** |
| **Sanctified Ward** | Light Shield | Oak Timber ×2, Yew Wood ×3, Thick Hide ×2, **Sacred Ash ×1** |

#### Epic

| Item | Slot | Materials |
|---|---|---|
| **Artemis Bow** | Bow | Yew Wood ×2, Spiritwood ×3, Wyrm Sinew ×2, **Griffon Feather ×1** |
| **Orpheus Lyre** | Instrument | Yew Wood ×2, Spiritwood ×3, Wyrm Sinew ×2, **Black Pearl ×1** |
| **Phoenix Staff** | Staff | Yew Wood ×2, Spiritwood ×3, Aether Shard ×2, **Inferno Core ×1** |
| **Leviathan Staff** | Staff | Yew Wood ×2, Spiritwood ×3, Aether Shard ×2, **Ocean Core ×1** |
| **Gaia Staff** | Staff | Yew Wood ×2, Spiritwood ×3, Aether Shard ×2, **Gaia Core ×1** |
| **Sylphid Staff** | Staff | Yew Wood ×2, Spiritwood ×3, Aether Shard ×2, **Tempest Core ×1** |
| **Mjolnir Staff** | Staff | Yew Wood ×2, Spiritwood ×3, Aether Shard ×2, **Thunder Core ×1** |
| **Yggdrasil Staff** | Staff | Yew Wood ×2, Spiritwood ×3, Aether Shard ×2, **Verdant Core ×1** |
| **Absolute Zero Staff** | Staff | Yew Wood ×2, Spiritwood ×3, Aether Shard ×2, **Glacier Core ×1** |
| **Mirror Kite** | Medium Shield | Yew Wood ×2, Spiritwood ×3, Dragonhide ×2, **Diamond ×1** |
| **Seraph Shield** | Light Shield | Yew Wood ×2, Spiritwood ×3, Dragonhide ×2, **Angel Feather ×1** |

### Tailor

#### Common

| Item | Slot | Materials |
|---|---|---|
| **Leather Hood** | Light Helmet | Cotton Fiber ×2, Rawhide ×1 |
| **Cloth Circlet** | Robe Helmet | Cotton Fiber ×2, Quartz ×1 |
| **Leather Armor** | Light Body | Cotton Fiber ×6, Rawhide ×3 |
| **Apprentice Robe** | Robe Body | Cotton Fiber ×6, Quartz ×3 |
| **Leather Gloves** | Gloves | Rawhide ×3, Cotton Fiber ×2 |
| **Traveler’s Boots** | Shoes | Rawhide ×3, Cotton Fiber ×2 |

#### Rare

| Item | Slot | Materials |
|---|---|---|
| **Shadow Hood** | Light Helmet | Cotton Fiber ×1, Spider Silk ×2, Thick Hide ×1, **Night Orchid ×1** |
| **Sage’s Circlet** | Robe Helmet | Cotton Fiber ×1, Spider Silk ×2, Mana Crystal ×1, **Moonstone ×1** |
| **Shadow Leather** | Light Body | Cotton Fiber ×3, Spider Silk ×5, Thick Hide ×3, **Bat Wing ×1** |
| **Scholar’s Robe** | Robe Body | Cotton Fiber ×3, Spider Silk ×5, Mana Crystal ×3, **Arcane Ink ×1** |
| **Gloves of Power** | Gloves | Rawhide ×2, Thick Hide ×3, Spider Silk ×2, **Bull Horn ×1** |
| **Boots of Speed** | Shoes | Rawhide ×2, Thick Hide ×3, Spider Silk ×2, **Harpy Feather ×1** |
| **Thief’s Gloves** | Gloves | Rawhide ×2, Thick Hide ×3, Spider Silk ×2, **Bat Wing ×1** |

#### Epic

| Item | Slot | Materials |
|---|---|---|
| **Assassin’s Mask** | Light Helmet | Spider Silk ×1, Shadow Silk ×2, Dragonhide ×1, **Void Shard ×1** |
| **Archmage’s Crown** | Robe Helmet | Spider Silk ×1, Shadow Silk ×2, Aether Shard ×1, **Starstone ×1** |
| **Phantom Cloak** | Light Body | Spider Silk ×3, Shadow Silk ×5, Dragonhide ×3, **Void Shard ×1** |
| **Archmage’s Vestments** | Robe Body | Spider Silk ×3, Shadow Silk ×5, Aether Shard ×3, **Diamond ×1** |
| **Hermes Sandals** | Shoes | Thick Hide ×2, Dragonhide ×3, Shadow Silk ×2, **Griffon Feather ×1** |
| **Gauntlets of the Titan** | Gloves | Thick Hide ×2, Dragonhide ×3, Shadow Silk ×2, **Titan Bone ×1** |
| **Boots of the Shadow** | Shoes | Thick Hide ×2, Dragonhide ×3, Shadow Silk ×2, **Void Shard ×1** |

### Scribe

#### Common

| Item | Slot | Materials |
|---|---|---|
| **Prayer Book** | Book | Parchment ×4, Ink ×2 |
| **Grimoire of Shadows** | Book | Parchment ×4, Ink ×2 |

#### Rare

| Item | Slot | Materials |
|---|---|---|
| **Blessed Tome** | Book | Parchment ×2, Vellum ×3, Arcane Ink ×2, **Sacred Ash ×1** |
| **Cursed Codex** | Book | Parchment ×2, Vellum ×3, Arcane Ink ×2, **Grave Dust ×1** |

#### Epic

| Item | Slot | Materials |
|---|---|---|
| **Book of Miracles** | Book | Vellum ×2, Ancient Vellum ×3, Starlit Ink ×2, **Angel Feather ×1** |
| **Necronomicon** | Book | Vellum ×2, Ancient Vellum ×3, Starlit Ink ×2, **Soul Shard ×1** |

### Jeweler

#### Common

| Item | Slot | Materials |
|---|---|---|
| **Copper Pendant** | Pendant | Copper Ore ×2, Garnet ×1 |
| **Iron Ring** | Ring | Copper Ore ×2, Garnet ×1 |

#### Rare

| Item | Slot | Materials |
|---|---|---|
| **Pendant of Vitality** | Pendant | Copper Ore ×1, Silver Ore ×1, **Emerald ×1** |
| **Ring of Focus** | Ring | Copper Ore ×1, Silver Ore ×1, **Amethyst ×1** |
| **Amulet of Warding** | Pendant | Copper Ore ×1, Silver Ore ×1, **Sapphire ×1** |
| **Ring of the Mage** | Ring | Copper Ore ×1, Silver Ore ×1, **Mana Crystal ×1** |

#### Epic

| Item | Slot | Materials |
|---|---|---|
| **Dragonheart Pendant** | Pendant | Silver Ore ×1, Gold Ore ×1, **Dragon Fang ×1** |
| **Ring of the Archmage** | Ring | Silver Ore ×1, Gold Ore ×1, **Starstone ×1** |
| **Holy Relic** | Pendant | Silver Ore ×1, Gold Ore ×1, **Angel Feather ×1** |
| **Cursed Talisman** | Pendant | Silver Ore ×1, Gold Ore ×1, **Soul Shard ×1** |

### Unique gear

Cannot be crafted. Each Unique has a story source (§5). Relics (T4) are used to upgrade it to +3.

---

## 9. Consumable Recipes

Alchemist and Herbalist split the consumables from `Equipment_and_Consumables.md`. Alchemist makes potions, ethers, buffs, bombs, and revives. Herbalist makes natural remedies and cleanses.

#### Common

| Item | Crafter | Materials |
|---|---|---|
| **Herb** | Herbalist | Field Herb ×2 |
| **Potion** | Alchemist | Field Herb ×3, Clean Water ×1, Glass Flask ×1 |
| **Ether** | Alchemist | Mana Crystal Dust ×3, Clean Water ×1, Glass Flask ×1 |
| **Stamina Draft** | Alchemist | Field Herb ×2, Honey ×1, Clean Water ×1, Glass Flask ×1 |
| **Antidote** | Herbalist | Bitterroot ×2, Clean Water ×1 |
| **Echo Herb** | Herbalist | Songbell ×2 |
| **Smelling Salts** | Herbalist | Pungent Root ×2, Salt ×1 |
| **Eye Drops** | Herbalist | Eyebright ×2, Clean Water ×1, Glass Flask ×1 |
| **Bandage** | Herbalist | Linen ×2, Field Herb ×1 |
| **Cooling Salve** | Herbalist | Aloe ×2, Slime Gel ×1 |
| **Warming Salve** | Herbalist | Fireroot ×2, Slime Gel ×1 |
| **Fire Bomb** | Alchemist | Ember Shard ×2, Sulfur ×1, Glass Flask ×1 |
| **Ice Bomb** | Alchemist | Frost Shard ×2, Clean Water ×1, Glass Flask ×1 |
| **Thunder Bomb** | Alchemist | Spark Shard ×2, Copper Ore ×1, Glass Flask ×1 |
| **Smoke Bomb** | Alchemist | Coal ×1, Slime Gel ×1, Glass Flask ×1 |

#### Rare

| Item | Crafter | Materials |
|---|---|---|
| **Hi-Potion** | Alchemist | Moonpetal ×2, Field Herb ×2, Clean Water ×1, Glass Flask ×1 |
| **Hi-Ether** | Alchemist | Mana Crystal ×1, Mana Crystal Dust ×2, Clean Water ×1, Glass Flask ×1 |
| **Adrenaline Shot** | Alchemist | Ginseng Root ×2, Honey ×1, Spore Cap ×1, Glass Flask ×1 |
| **Calming Incense** | Herbalist | Calm Lavender ×2, Pungent Root ×1 |
| **Remedy** | Herbalist | Moonpetal ×2, Bitterroot ×1, Eyebright ×1, Glass Flask ×1 |
| **Power Drink** | Alchemist | Ginseng Root ×1, Beast Fang ×2, Glass Flask ×1 |
| **Guard Tonic** | Alchemist | Beast Bone ×2, Moonpetal ×1, Glass Flask ×1 |
| **Focus Powder** | Alchemist | Eyebright ×2, Quartz ×1 |
| **Speed Dust** | Alchemist | Harpy Feather ×1, Mana Crystal Dust ×1 |
| **Magic Ampoule** | Alchemist | Mana Crystal ×1, Clean Water ×1, Glass Flask ×1 |
| **Flash Powder** | Alchemist | Mana Crystal Dust ×2, Sulfur ×1, Quartz ×1 |
| **Phoenix Down** | Alchemist | Phoenix Feather ×1, Moonpetal ×2, Glass Flask ×1 |

#### Epic

| Item | Crafter | Materials |
|---|---|---|
| **Mega Potion** | Alchemist | Elder Leaf ×2, Moonpetal ×2, Mana Crystal ×1, Glass Flask ×1 |
| **Elixir** | Alchemist | Aether Shard ×1, Elder Leaf ×1, Moonpetal ×2, Glass Flask ×1 |
| **Panacea** | Herbalist | Elder Leaf ×2, Moonpetal ×2, Sacred Ash ×1 |
| **Barrier Crystal** | Alchemist | Aether Shard ×1, Quartz ×2 |
| **Phoenix Pinion** | Alchemist | Phoenix Plume ×1, Elder Leaf ×1, Aether Shard ×1 |

---

## 10. Meals and Brews

The **Chef** makes meals that buff the whole party for the next battle. The **Brewer** makes high-variance battle items. Both are new content proposed here to give Food materials a purpose.

| Item | Crafter | Rarity | Materials | Effect |
|---|---|---|---|---|
| **Hearty Stew** | Chef | Common | Raw Meat ×2, Vegetables ×2, Salt ×1 | Max HP +10% for the next battle |
| **Fish Platter** | Chef | Common | Fresh Fish ×2, Vegetables ×1, Salt ×1 | Evasion +5% for the next battle |
| **Herb Bread** | Chef | Common | Wheat ×3, Field Herb ×1 | +3 STM regen per turn for the next battle |
| **Spiced Roast** | Chef | Rare | Fine Meat ×2, Spice ×1, Vegetables ×1 | ATK +8% for the next battle |
| **Mushroom Risotto** | Chef | Rare | Rare Mushroom ×2, Wheat ×2, Spice ×1 | MAG +8% and +2 MP regen per turn for the next battle |
| **Feast of Heroes** | Chef | Epic | Golden Fruit ×1, Fine Meat ×2, Fresh Fish ×1, Spice ×2 | Max HP +10% and ATK, MAG, DEF +5% for the next battle |
| **Dwarven Ale** | Brewer | Common | Barley ×2, Hops ×1, Clean Water ×1 | ATK +25% and Accuracy −15% for 3 turns (battle item) |
| **Wild Wine** | Brewer | Common | Grapes ×3, Salt ×1 | Random: Crit Rate +30% for 3 turns, or Accuracy −20% for 3 turns (50/50) |
| **Dragon Spirits** | Brewer | Epic | Barley ×3, Fireroot ×1, Dragon Fang ×1 | ATK +40% and DEF −25% for 3 turns (battle item) |

Chef passive: meal buffs are stronger and last longer (per the Class System). Suggested bonus: meal values ×1.25 when cooked by a Chef.

---

## 11. Upgrades **[PROPOSED]**

Any Common, Rare, Epic, or Unique equipment can be upgraded at camp from **+0 to +3**.

- Each level adds **+10% of the item's base WP, DEF, and MR** (rounded). Passive values do not change.
- Upgrades use the same crafter as the item's category (Blacksmith, Carpenter, Tailor, Jeweler, Scribe).
- **Failure** never destroys the item or lowers its level. The attempt loses **half the materials** (rounded up). Gold is spent either way.

| Level | Success | Materials (line of the item's rarity) |
|---|---|---|
| **+1** | 90% | Primary ×2 |
| **+2** | 75% | Primary ×3, Support ×1 |
| **+3** | 60% | Primary ×4, Support ×2, plus 1 extra: a T3 material of the line (Common, Rare) or **1 Relic (Epic, Unique)** |

*"Line of the item's rarity"* means T1 for Common, T2 for Rare, and T3 for Epic and Unique. Blacksmith bonuses (§7.4) apply to weapon and heavy armor upgrades.

---

## 12. Open Items

| Topic | Status |
|---|---|
| Gold fees, shop prices, sell values | **Drafted** in `Economy_System.md` |
| Dispatch durations and unit bonuses | **Drafted** in `Guild_System.md` |
| Enemy rosters and which tags each enemy carries | **Drafted** in `NPC_System.md` |
| Node placement and region unlock order | **[OPEN]** (Campaign structure) |
| Blueprint drop sources (by region pool) | **Drafted** in `NPC_System.md` §9 |
| Whether Chef meals and Brewer brews need cooldowns or a per-battle limit | **[OPEN]** |
| Death Countdown length (affects revive item value) | **Drafted** in `Battle_System.md` §10 (starts at 4) |

---

**End of Document**
