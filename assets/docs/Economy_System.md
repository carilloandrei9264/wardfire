# Economy Values

**Version:** 1.0 (numeric pass)  
**Focus:** Gold income, prices, crafting fees, upgrade fees, and subclass economy bonuses. Dispatch rules and durations now live in `Guild_System.md`.  
**Status:** All numbers are **[PROPOSED]** first-pass defaults, built from a few formulas so they can be rebalanced by changing one constant.  
**Companion to:** `Materials_System.md`, `Equipment_and_Consumables.md`, `Class_System.md`, `Guild_System.md`.

---

## 1. Gold Income

### 1.1 Battle rewards **[PROPOSED]**

Each battle pays gold based on the region. **G** below is the base reward for a normal story battle.

| Region | G (gold per battle) | Boss battle (×3) | Side mission (×0.6) |
|---|---|---|---|
| Whispering Forest | 250 | 750 | 150 |
| Sunken Dungeon | 450 | 1,350 | 270 |
| Ember Caverns | 700 | 2,100 | 420 |
| Fallen Citadel | 1,000 | 3,000 | 600 |

Design target: about 10–15 battles per region, so a player earns roughly 3,000–4,000 gold in the first region and more each region after. Gold is the **limiting resource for Rare and Epic gear**, not Common gear.

### 1.2 Price formulas

All prices come from one value scale so everything stays consistent.

| Concept | Formula |
|---|---|
| **Material value (V)** | T1 = 5, T2 = 25, T3 = 120. T4 relics cannot be sold |
| **Base value of a crafted item** | Sum of material values + crafting fee |
| **Shop buy price** | Base value × 1.5, rounded to the nearest 5 |
| **Shop sell price (items)** | Base value × 0.35 |
| **Shop sell price (materials)** | V × 0.5 (T1 = 3, T2 = 12, T3 = 60) |
| **Revive items** | Shop buy price ×3 (keeps death meaningful) |

---

## 2. Subclass Economy Bonuses

Price bonuses use the **single best unit** of each subclass on the roster (no stacking of the same subclass). Different subclasses add together, capped at **−25% buy** and **+25% sell**.

| Subclass | Bonus |
|---|---|
| **Merchant** | −10% shop buy prices, +10% sell prices, +25% gold from Trade dispatches (`Guild_System.md`), +2 battle pouch slots |
| **Appraiser** | +10% sell prices on equipment, relics, and gems; identifies unknown items (rules **[OPEN]**) |
| **Entertainer** | +10% gold from battles, +40 gold each time the party returns to camp |
| **Gambler** | Improves the Gambling Den odds (`Guild_System.md` §5.5); +5% chance of an extra T2 material on chests |
| **Diplomat** | Faction reputation and special deals (rules **[OPEN]**) |

---

## 3. Shop Stock and Material Prices

The stock rules below describe ordinary city shops. The Adventure Guild has a separate guild shop; whether it shares this stock, pricing, or city Standing bonuses is **[OPEN]** in `Guild_System.md` §2.2 and §9.

| Item | Price | | Item | Price |
|---|---|---|---|---|
| Clean Water | 5 | | Iron Ore | 10 |
| Salt | 5 | | Copper Ore | 10 |
| Glass Flask | 10 | | Coal | 10 |
| Parchment | 10 | | Quartz | 15 |
| Ink | 10 | | Mana Crystal Dust | 15 |
| Ember / Frost / Spark Shard | 15 each | | | |
| **T2 (limited stock, 2 per visit):** Spice 60, Vellum 60, Arcane Ink 60 | | | | |

Shops never sell T3 or T4 materials.

### Shop stock rules

| Category | Availability |
|---|---|
| Common equipment | Always in stock |
| Rare equipment | Limited (1 of each type per visit) from the Sunken Dungeon onward |
| Epic and Unique equipment | Never sold |
| Common consumables | Always in stock |
| Rare healing, mana, cleanses, and revives (Hi-Potion, Hi-Ether, Remedy, Calming Incense, Phoenix Down) | Limited (2 per visit) from the Sunken Dungeon onward |
| Rare buffs, Epic consumables, meals, and brews | Craft or drop only |

---

## 4. Equipment Crafting Fees and Prices

**Craft fee** = 100 gold × rarity multiplier (Common ×1, Rare ×4, Epic ×15) × size factor (Weapon / Shield 1.0, Body 1.5, Helmet 0.5, Gloves / Shoes 0.75, Pendant / Ring 0.5).

Materials value is the cost of the recipe in `Materials_System.md` using the V scale (average across items of that slot and rarity).

| Slot | Rarity | Materials value | Craft fee | Base value | Shop buy | Sell |
|---|---|---|---|---|---|---|
| Weapon | Common | 33 | 100 | 133 | 200 | 47 |
| Weapon | Rare | 164 | 400 | 564 | 845 | 197 |
| Weapon | Epic | 775 | 1500 | 2275 | — | 796 |
| Shield | Common | 32 | 100 | 132 | 200 | 46 |
| Shield | Rare | 163 | 400 | 563 | 845 | 197 |
| Shield | Epic | 775 | 1500 | 2275 | — | 796 |
| Body | Common | 48 | 150 | 198 | 295 | 69 |
| Body | Rare | 245 | 600 | 845 | 1270 | 296 |
| Body | Epic | 1160 | 2250 | 3410 | — | 1194 |
| Helmet | Common | 18 | 50 | 68 | 100 | 24 |
| Helmet | Rare | 110 | 200 | 310 | 465 | 108 |
| Helmet | Epic | 510 | 750 | 1260 | — | 441 |
| Gloves/Shoes | Common | 25 | 75 | 100 | 150 | 35 |
| Gloves/Shoes | Rare | 160 | 300 | 460 | 690 | 161 |
| Gloves/Shoes | Epic | 770 | 1125 | 1895 | — | 663 |
| Pendant/Ring | Common | 15 | 50 | 65 | 100 | 23 |
| Pendant/Ring | Rare | 55 | 200 | 255 | 380 | 89 |
| Pendant/Ring | Epic | 265 | 750 | 1015 | — | 355 |

- Epic equipment is never sold. Its base value is used for the sell price and for upgrade fees.
- **Unique** items cannot be sold. For upgrade fees, treat them as Epic.
- Crafting yourself costs about **fee + cheap materials**, so it is cheaper than buying Common gear, but needs the right crafter and materials. Shop prices exist for convenience.

---

## 5. Upgrade Fees

Gold fee per upgrade attempt = a percentage of the item's **craft fee** (Unique uses the Epic fee). Gold is spent whether the attempt succeeds or fails.

| Level | Fee (% of craft fee) | Weapon: Common | Rare | Epic / Unique |
|---|---|---|---|---|
| +1 | 25% | 25 | 100 | 375 |
| +2 | 40% | 40 | 160 | 600 |
| +3 | 60% | 60 | 240 | 900 |

Fees for other slots scale with the size factor in §4 (for example, a Body armor costs 1.5× the weapon fee).

---

## 6. Consumable, Meal, and Brew Prices

**Crafting fee:** Common 5, Rare 20, Epic 80 gold. Shop buy price follows §1.2 where the item is sold (§3). Items marked "—" are not sold.

| Item | Crafter | Rarity | Materials value | Fee | Base value | Shop buy | Sell |
|---|---|---|---|---|---|---|---|
| **Herb** | Herbalist | Common | 10 | 5 | 15 | 20 | 5 |
| **Potion** | Alchemist | Common | 25 | 5 | 30 | 45 | 10 |
| **Hi-Potion** | Alchemist | Rare | 70 | 20 | 90 | 135 | 31 |
| **Mega Potion** | Alchemist | Epic | 320 | 80 | 400 | — | 140 |
| **Ether** | Alchemist | Common | 25 | 5 | 30 | 45 | 10 |
| **Hi-Ether** | Alchemist | Rare | 45 | 20 | 65 | 100 | 23 |
| **Elixir** | Alchemist | Epic | 295 | 80 | 375 | — | 131 |
| **Stamina Draft** | Alchemist | Common | 25 | 5 | 30 | 45 | 10 |
| **Adrenaline Shot** | Alchemist | Rare | 65 | 20 | 85 | — | 30 |
| **Antidote** | Herbalist | Common | 15 | 5 | 20 | 30 | 7 |
| **Echo Herb** | Herbalist | Common | 10 | 5 | 15 | 20 | 5 |
| **Smelling Salts** | Herbalist | Common | 15 | 5 | 20 | 30 | 7 |
| **Eye Drops** | Herbalist | Common | 20 | 5 | 25 | 40 | 9 |
| **Bandage** | Herbalist | Common | 15 | 5 | 20 | 30 | 7 |
| **Cooling Salve** | Herbalist | Common | 15 | 5 | 20 | 30 | 7 |
| **Warming Salve** | Herbalist | Common | 15 | 5 | 20 | 30 | 7 |
| **Calming Incense** | Herbalist | Rare | 55 | 20 | 75 | 110 | 26 |
| **Remedy** | Herbalist | Rare | 65 | 20 | 85 | 130 | 30 |
| **Panacea** | Herbalist | Epic | 315 | 80 | 395 | — | 138 |
| **Power Drink** | Alchemist | Rare | 40 | 20 | 60 | — | 21 |
| **Guard Tonic** | Alchemist | Rare | 40 | 20 | 60 | — | 21 |
| **Focus Powder** | Alchemist | Rare | 15 | 20 | 35 | — | 12 |
| **Speed Dust** | Alchemist | Rare | 30 | 20 | 50 | — | 18 |
| **Magic Ampoule** | Alchemist | Rare | 35 | 20 | 55 | — | 19 |
| **Barrier Crystal** | Alchemist | Epic | 130 | 80 | 210 | — | 74 |
| **Fire Bomb** | Alchemist | Common | 20 | 5 | 25 | 40 | 9 |
| **Ice Bomb** | Alchemist | Common | 20 | 5 | 25 | 40 | 9 |
| **Thunder Bomb** | Alchemist | Common | 20 | 5 | 25 | 40 | 9 |
| **Smoke Bomb** | Alchemist | Common | 15 | 5 | 20 | 30 | 7 |
| **Flash Powder** | Alchemist | Rare | 20 | 20 | 40 | 60 | 14 |
| **Phoenix Down** | Alchemist | Rare | 80 | 20 | 100 | 450 | 35 |
| **Phoenix Pinion** | Alchemist | Epic | 360 | 80 | 440 | — | 154 |

### Meals and brews

| Item | Crafter | Rarity | Materials value | Fee | Base value | Shop buy | Sell |
|---|---|---|---|---|---|---|---|
| **Hearty Stew** | Chef | Common | 25 | 5 | 30 | — | 10 |
| **Fish Platter** | Chef | Common | 20 | 5 | 25 | — | 9 |
| **Herb Bread** | Chef | Common | 20 | 5 | 25 | — | 9 |
| **Spiced Roast** | Chef | Rare | 80 | 20 | 100 | — | 35 |
| **Mushroom Risotto** | Chef | Rare | 85 | 20 | 105 | — | 37 |
| **Feast of Heroes** | Chef | Epic | 225 | 80 | 305 | — | 107 |
| **Dwarven Ale** | Brewer | Common | 20 | 5 | 25 | — | 9 |
| **Wild Wine** | Brewer | Common | 20 | 5 | 25 | — | 9 |
| **Dragon Spirits** | Brewer | Epic | 140 | 80 | 220 | — | 77 |

---

## 7. Open Items

| Topic | Status |
|---|---|
| Faction and settlement perks | Drafted in `Guild_System.md` §9 |
| Unidentified items and Appraiser rules | Drafted in `Guild_System.md` §8.3 (Curios) |
| Enemy rosters and drop tables | Drafted in `NPC_System.md` (gold comes from the battle reward, not per enemy) |
| Balance check: total gold earned per region vs total gear cost | To test in the vertical slice |

---

**End of Document**
