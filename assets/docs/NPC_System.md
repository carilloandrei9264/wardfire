# NPC System: Enemies, Bosses, and Recruits

**Version:** 1.0 (draft)  
**Focus:** Enemy stats and rules, AI behavior, the full enemy roster with drops, the four region bosses, boss disable resistance, and procedural recruit generation.
**Status:** Structure is **[PROPOSED]** for approval. All numbers are first-pass defaults.  
**Depends on:** `Class_System.md`, `Skill_System.md`, `Skill_Values.md`, `Stat_System.md`, `Equipment_and_Consumables.md`, `Materials_System.md`, `Economy_System.md`, `Guild_System.md`.

---

## 1. Design Rules

1. **Enemies are data.** Every enemy is a *role* plus a *rank* plus *tags*. Stats come from a formula, not hand-typed numbers, so adding an enemy never needs engine work.
2. **Tags drive everything.** Tags decide drops, affinities, and immunities (§3). This is the same tag list used by `Materials_System.md`.
3. **Enemies read like the player's own kit.** They use the same statuses, damage formula, cooldown rules, and tile rules. Enemy abilities use **cooldowns only, no STM or MP**.
4. **Every enemy has one clear identity.** A player should be able to describe each enemy in a sentence and know how to beat it.
5. **Bosses are puzzles with phases**, not just bigger health bars.
6. **Recruits are people.** Each recruit has a fixed race, class, path, and subclass, plus two traits that matter in camp and in battle.

---

## 2. Enemy Stats

### 2.1 Standard enemy (level L)

Enemy stats start from a **standard enemy** that already includes typical gear, so squads with matching equipment face fair fights. The values are calibrated against the player stat formulas in `Stat_System.md` §9. Level cap is **25**.

| Stat | Formula |
|---|---|
| HP | 50 + 8.5 × L |
| Offense (ATK or MAG, one stat) | 24 + 2.8 × L |
| DEF | 19.5 + 1.5 × L |
| MR | 16.6 + 1.4 × L |
| SPD | 5.4 + 0.6 × L |

Base **Accuracy 90%**, **Crit Rate 5%**. Evasion is 5%, or **15%** for Skirmishers and Swarm.

### 2.2 Role multipliers

| Role | HP | Offense | DEF | MR | SPD | Movement | Basic range |
|---|---|---|---|---|---|---|---|
| **Brute** | ×1.2 | ×1.1 | ×1.1 | ×0.8 | ×0.85 | 4 | 1 |
| **Soldier** | ×1.0 | ×1.0 | ×1.0 | ×1.0 | ×1.0 | 4 | 1 |
| **Skirmisher** | ×0.9 | ×1.0 | ×0.8 | ×0.9 | ×1.25 | 5 | 1 |
| **Tank** | ×1.4 | ×0.8 | ×1.5 | ×0.9 | ×0.7 | 3 | 1 |
| **Archer** | ×0.8 | ×1.1 | ×0.8 | ×0.9 | ×1.0 | 4 | 2–5 |
| **Caster** | ×0.8 | ×1.2 | ×0.7 | ×1.3 | ×0.95 | 4 | spells, 3–4 |
| **Support** | ×0.85 | ×0.9 | ×0.8 | ×1.3 | ×1.0 | 4 | spells, 3–4 |
| **Swarm** | ×0.5 | ×0.8 | ×0.6 | ×0.6 | ×1.1 | 5 | 1 |

### 2.3 Rank multipliers

| Rank | HP | Offense, DEF, MR | Extra |
|---|---|---|---|
| **Normal** | ×1 | ×1 | None |
| **Elite** | ×2 | ×1.15 | Disable resistance (§4) |
| **Mini-boss** | ×4 | ×1.25 | Disable and status resistance (§4) |
| **Boss** | ×8 | ×1.35 | Phases, disable and status resistance (§4) |

### 2.4 Damage type

An ability is **magic** (reduced by MR) if it names an element or a spell, or if it is used by a Caster or Support. Everything else is **physical** (reduced by DEF). Skill power uses the same formula as the player: `Damage = Power % × Offense × 100 ÷ (100 + DEF or MR)`.

### 2.5 Region level bands

| Region | Enemy levels | Boss level |
|---|---|---|
| Whispering Forest | 1–7 | 8 |
| Sunken Dungeon | 8–13 | 14 |
| Ember Caverns | 14–19 | 20 |
| Fallen Citadel | 20–25 | 25 |

Within a region, enemy level rises by about 1 per chapter. **Elites are +1 level, mini-bosses +2** above the chapter level.

### 2.6 Example stat blocks

Results of the formulas above at sample levels:

| Role | Rank | Level | HP | Offense | DEF | MR | SPD |
|---|---|---|---|---|---|---|---|
| Soldier | Normal | 5 | 92 | 38 | 27 | 24 | 8 |
| Soldier | Normal | 15 | 178 | 66 | 42 | 38 | 14 |
| Brute | Elite | 10 | 324 | 66 | 44 | 28 | 10 |
| Tank | Mini-boss | 10 | 756 | 52 | 65 | 34 | 8 |
| Caster | Elite | 18 | 325 | 103 | 37 | 62 | 15 |
| Brute | Boss | 14 | 1622 | 94 | 60 | 39 | 12 |
| Tank | Boss | 8 | 1322 | 50 | 64 | 34 | 7 |

---

## 3. Affinities and Immunities by Tag

Tags give default affinities. **Weak** = +25% damage from that element. **Resist** = −25%. **Immune** = no damage or status from it. Holy against Undead is a stronger +50%.

| Tag | Weak to | Resists | Immune to |
|---|---|---|---|
| **[BEAST]** | none | none | none |
| **[INSECT]** | Fire | none | none |
| **[SLIME]** | Fire, Lightning | Ice | Bleed |
| **[PLANT]** | Fire | Verdant, Water | Poison |
| **[HUMANOID]** | none | none | none |
| **[CONSTRUCT]** | Lightning, Water | Fire, Ice | Poison, Bleed, Fear, Sleep |
| **[UNDEAD]** | Holy (+50%), Fire | Dark, Ice | Poison, Bleed, Sleep |
| **[DEMON]** | Holy | Dark | Fear |
| **[HOLY]** | Dark | Holy | Silence |
| **[AQUATIC]** | Lightning | Water | Wet |
| **[FIRE]** | Water, Ice | Fire | Burn |
| **[DRAGON]** | Ice | Fire | Fear |
| **[ELEMENTAL: X]** | Opposite element of X | X | X's status |

**Elemental opposites:** Fire ↔ Ice, Water ↔ Lightning, Earth ↔ Wind, Verdant ↔ Fire. A unit with several tags uses the **best** weakness and the **best** resistance listed for its tags. Affinities are visible through **Analyze** (General skill).

---

## 4. Disable and Status Resistance (by Rank)

This resolves the open **boss and sub-boss disable resistance** item. It works with the locked rule that after recovering from a hard disable, a unit is immune to *that status* for 2 turns.

### 4.1 Hard disables (Stun, Sleep, Paralysis, Freeze)

The final chance is the normal chance (after mastery, gear, and traits) multiplied by the **rank multiplier**. **Each time a hard disable lands on the unit, a decay multiplier is applied to all further hard disables** this battle, of any type.

| Rank | Rank multiplier | Decay per hard disable landed | Other |
|---|---|---|---|
| **Normal** | ×1.0 | None | |
| **Elite** | ×0.75 | ×0.85 | |
| **Mini-boss** | ×0.5 | ×0.7 | |
| **Boss** | ×0.35 | ×0.5 | Hard disables last at most **1 turn** |

**Example:** a 50% Stun on a Boss is 17.5% the first time. If it lands, the next hard disable of any kind is 8.75%, then 4.4%. Chaining different disables still works, but the odds fall quickly, so the right approach is to make the first one count.

### 4.2 Other statuses

All other statuses (Burn, Poison, Chill, Blind, Fear, Silence, and so on) use a smaller multiplier:

| Rank | Multiplier |
|---|---|
| Normal | ×1.0 |
| Elite | ×0.9 |
| Mini-boss | ×0.8 |
| Boss | ×0.7 |

Buffs and debuffs that change stats (for example DEF −20%) are **not** reduced. Damage-over-time effects still apply at full strength.

### 4.3 Phase changes

When a boss changes phase it **removes its current negative statuses**. The disable decay multiplier is **not** reset.

---

## 5. Enemy AI and Behavior

### 5.1 Turn flow

- Enemies act during the **Enemy Phase**, in order of **SPD (highest first)**. Ties go left to right by position.
- Each enemy gets **Move + 1 main action**, the same as players. It may act without moving.
- Enemies use the same terrain costs as players (`Battle_System.md` §5). Enemies **ignore units in Death Countdown**.
- Enemy AI has full information. Fog of war, where a map uses it, affects only the player (Recon lifts it, `Guild_System.md` §8.1).

### 5.2 Activation

| Mode | Behavior |
|---|---|
| **Active** | Moves and attacks from the first turn |
| **Dormant** | Waits until a player unit enters **Move + Range + 2** tiles, or an ally is attacked |
| **Stationary** | Does not move until a trigger (bosses usually) |

### 5.3 AI types

| AI | Behavior |
|---|---|
| **Aggressive** | Moves to the nearest player unit and attacks it. Ties go to the lowest DEF |
| **Pack** | Prefers targets already adjacent to another pack member, and prefers flank or rear tiles |
| **Kiting** | Stays at its best range. Targets the lowest HP% unit it can reach. Avoids ending adjacent to the player; if trapped, attacks the adjacent unit |
| **Opportunist** | First choice: a target it can defeat this action. Second: a flank or rear tile. Third: lowest HP% |
| **Defensive** | Holds position until a player enters its trigger range, then behaves as Aggressive |
| **Support** | Heals the lowest-HP ally below 60% first, then buffs, then attacks |
| **Leader** | Uses its buff or call ability on turn 1, then behaves as Aggressive |
| **Guardian** | Stays within 2 tiles of its post or a protected ally. Attacks adjacent units; will chase only briefly |

### 5.4 Targeting and taunt

- **Taunt** effects (War Cry, Warlord's Roar, Taunting Roar) override targeting for their duration.
- If several targets tie, the AI prefers the one that would **deal** the most damage back (lowest threat first), to avoid always attacking tanks.
- Abilities with a cooldown are used when ready and a valid target exists.
- Enemies do not use items.

### 5.5 Reinforcements

Boss and mini-boss maps may include reinforcements. A reinforcement **appears at the start of the Enemy Phase** on its trigger turn or HP threshold, on an open tile adjacent to its summoner or at a spawn point. Reinforcements never appear on a player unit's tile.

---

## 6. Encounter Composition

| Battle type | Enemies | Notes |
|---|---|---|
| **Standard** | About squad size + 2 enemies: mostly normals, plus 1 elite after the first few chapters | Mix roles so no single approach wins |
| **Elite fight** | Squad size normals + 2 elites | The first elite appears in chapter 3 of the Forest and chapter 2 of each later region |
| **Mini-boss map** | 1 mini-boss + squad size normals | One mini-boss per region chapter slot as needed to supply T3 materials |
| **Boss map** | Boss + 2 elites + waves | Follows the boss script (§8) |
| **Side mission** | About squad size enemies | Reward is ×0.6 gold |

---

## 7. Enemy Roster

**Drop format.** Normal: T1 (60%) and T2 (20%) slots, each a single random item from its list. Elite: one T2 guaranteed, 15% chance of one T3. Mini-boss: one T3 guaranteed, 25% chance of a second. Bosses are in §8. Gear and Blueprint drops are in §9. Gold comes from the battle reward, not from individual enemies.

Ability format: *Name (power %, range, effect, cooldown)*. "Range 1" means adjacent.

### Whispering Forest

#### Normal

| Enemy | Role | Tags | Abilities | AI | Drops |
|---|---|---|---|---|---|
| **Forest Wolf** | Skirmisher | BEAST | Bite (100%, 1); Pounce (120%, leaps up to 3 tiles, CD 1) | Pack | T1 (60%): Beast Fang, Rawhide, Raw Meat |
| **Wild Boar** | Brute | BEAST | Gore (110%, 1); Charge (+20% per tile moved, max 3, CD 2) | Aggressive | T1 (60%): Beast Bone, Raw Meat, Rawhide |
| **Harpy** | Skirmisher | BEAST | Talon (100%, 1–3); Shriek (60%, range 3, Accuracy −15% for 2 turns, CD 2) | Kiting | T1 (60%): Beast Sinew, Beast Fang; T2 (20%): Harpy Feather |
| **Giant Spider** | Skirmisher | INSECT | Venom Bite (90%, 1, Poison 40%); Web Shot (60%, range 3, Movement −2 for 1 turn, CD 2) | Opportunist | T1 (60%): Slime Gel; T2 (20%): Spider Silk, Spider Fang, Venom Sac |
| **Mossling** | Tank | PLANT | Slam (100%, 1); Root (50%, range 2, Movement 0 for 1 turn, CD 2) | Defensive | T1 (60%): Oak Timber, Field Herb, Spore Cap |
| **Spore Shroom** | Support | PLANT | Spore Puff (70%, range 2, Poison 40%); Mend Spores (heals an ally 20% max HP, range 3, CD 3) | Support | T1 (60%): Spore Cap, Field Herb |
| **Green Slime** | Swarm | SLIME | Splash (80%, 1) | Aggressive | T1 (60%): Slime Gel, Mana Crystal Dust |
| **Forest Bandit** | Soldier | HUMANOID | Slash (100%, 1); Dirty Trick (50%, 1, Blind 40% for 2 turns, CD 2) | Aggressive | T1 (60%): Iron Ore, Rawhide |
| **Bandit Archer** | Archer | HUMANOID | Shot (100%, 2–5); Pinning Shot (80%, 2–5, Movement −2 for 1 turn, CD 2) | Kiting | T1 (60%): Iron Ore, Rawhide |

#### Elite

| Enemy | Role | Tags | Abilities | AI | Drops |
|---|---|---|---|---|---|
| **Dire Wolf Alpha** | Skirmisher | BEAST | Savage Bite (130%, 1, Bleed 50%); Howl (allies in radius 3: ATK +15% for 2 turns, CD 4) | Leader | T2 (guaranteed): Wolf Pelt, Giant Sinew; T3 (15%): Griffon Feather |
| **Great Boar** | Brute | BEAST | Trample (140%, 1, Stun 30%, CD 2); Gore (110%, 1) | Aggressive | T2 (guaranteed): Thick Hide, Bull Horn, Fine Meat, Vellum |
| **Stag Guardian** | Tank | BEAST | Antler Bash (110%, 1); Forest Blessing (heals self 15% max HP, CD 3) | Defensive | T2 (guaranteed): Stag Antler, Thick Hide |
| **Forest Ogre** | Brute | HUMANOID | Club Smash (150%, 1); Ground Pound (90%, radius 1 around self, Movement −1 for 2 turns, CD 2) | Aggressive | T2 (guaranteed): Ogre Tusk |
| **Matron Spider** | Skirmisher | INSECT | Poison Spray (110%, line 3, Poison 60%); Silk Wrap (range 3, Movement 0 for 1 turn, CD 3) | Opportunist | T2 (guaranteed): Spider Silk, Spider Fang, Venom Sac |
| **Treant Sapling** | Tank | PLANT | Branch Whip (110%, 1–2); Regrowth (self Regen 8% max HP for 3 turns, CD 4) | Defensive | T2 (guaranteed): Yew Wood, Moonpetal; T3 (15%): Spiritwood, Elder Leaf |
| **Bloom Sprite** | Caster | PLANT ELEMENTAL: Verdant | Petal Storm (120%, range 4, radius 1, Poison 30%); Bloom (heals allies in radius 2 for 20% max HP, CD 3) | Support | T2 (guaranteed): Bloom Essence, Moonpetal, Arcane Ink; T3 (15%): Verdant Core |
| **Gale Wisp** | Caster | ELEMENTAL: Wind | Cutting Gust (120%, range 4); Tailwind (allies in radius 3: SPD +20% for 2 turns, CD 3) | Kiting | T2 (guaranteed): Gale Essence; T3 (15%): Tempest Core |

#### Mini-boss

| Enemy | Role | Tags | Abilities | AI | Drops |
|---|---|---|---|---|---|
| **Thornheart Guardian** | Tank | PLANT ELEMENTAL: Verdant | Thorn Slam (130%, 1, Poison 40%); Overgrowth (Regen 8% for 3 turns on self and plants in radius 2, CD 4); Root Trap (70%, range 3, Movement 0 for 1 turn, CD 2) | Guardian | T3 (guaranteed): Verdant Core, Spiritwood, Elder Leaf; 25% for a second |
| **Gale Harpy Queen** | Skirmisher | BEAST ELEMENTAL: Wind | Razor Talons (130%, 1–3); Cyclone Cry (90%, radius 1 around target, range 4, Accuracy −20% for 2 turns, CD 2); Summon Harpies (2 Harpies at 50% HP, once at 60% HP) | Leader | T3 (guaranteed): Tempest Core, Griffon Feather; 25% for a second |

### Sunken Dungeon

#### Normal

| Enemy | Role | Tags | Abilities | AI | Drops |
|---|---|---|---|---|---|
| **Skeleton Soldier** | Soldier | UNDEAD | Rusty Slash (100%, 1); Bone Guard (self DEF +25% for 2 turns, CD 3) | Aggressive | T1 (60%): Beast Bone; T2 (20%): Grave Dust |
| **Skeleton Archer** | Archer | UNDEAD | Bone Arrow (100%, 2–5); Bone Volley (80%, 2–5, radius 1, CD 2) | Kiting | T1 (60%): Beast Bone; T2 (20%): Silver Ore |
| **Drowned Ghoul** | Brute | UNDEAD AQUATIC | Claw (110%, 1, Poison 30%); Grasp (60%, 1, Movement −1 for 2 turns, CD 2) | Aggressive | T1 (60%): Beast Bone, Fish Scale; T2 (20%): Grave Dust, Driftwood |
| **Cave Bat** | Swarm | BEAST | Bite (90%, 1, Bleed 25%); Screech (radius 1 around self, Silence 30% for 2 turns, CD 3) | Kiting | T1 (60%): Beast Fang, Beast Bone; T2 (20%): Bat Wing |
| **Sewer Slime** | Swarm | SLIME | Acid Splash (90%, 1, DEF −15% for 2 turns) | Aggressive | T1 (60%): Slime Gel, Mana Crystal Dust |
| **Stone Guardian** | Tank | CONSTRUCT | Stone Fist (110%, 1); Brace (self DEF +30% for 2 turns, CD 3) | Defensive | T1 (60%): Iron Ore, Copper Ore, Quartz; T2 (20%): Mana Crystal |
| **Clockwork Sentry** | Archer | CONSTRUCT | Bolt (100%, 2–5); Overclock (self SPD +20% for 2 turns, CD 3) | Kiting | T1 (60%): Copper Ore, Iron Ore, Quartz; T2 (20%): Mana Crystal |
| **Cultist Acolyte** | Support | HUMANOID | Mend (heals an ally 25% max HP, range 3, CD 2); Dark Bolt (100%, range 4) | Support | T1 (60%): Iron Ore, Rawhide |
| **Water Lurker** | Skirmisher | AQUATIC | Tail Slap (100%, 1, Wet 50%); Submerge (+30% Evasion while on shallow water) | Opportunist | T1 (60%): Fish Scale, Fresh Fish; T2 (20%): Pearl |

#### Elite

| Enemy | Role | Tags | Abilities | AI | Drops |
|---|---|---|---|---|---|
| **Bone Knight** | Soldier | UNDEAD | Bone Cleave (140%, 1); Undying (survives one lethal hit at 1 HP, once per battle) | Aggressive | T2 (guaranteed): Silver Ore, Grave Dust |
| **Mythril Golem** | Tank | CONSTRUCT | Crushing Blow (140%, 1, Stun 30%, CD 2); Plating (self DEF +30% for 2 turns, CD 3) | Defensive | T2 (guaranteed): Mythril Ore, Stone Heart |
| **Siren** | Caster | AQUATIC | Song of Sleep (range 4, Sleep 50% for 2 turns, CD 3); Water Lance (130%, range 4) | Kiting | T2 (guaranteed): Siren Scale, Pearl; T3 (15%): Black Pearl |
| **Drowned Priest** | Support | UNDEAD | Heal (30% max HP, range 3, CD 2); Curse (range 4, ATK −20% and DEF −20% for 3 turns, CD 3) | Support | T2 (guaranteed): Grave Dust, Silver Ore |
| **Tide Elemental** | Caster | ELEMENTAL: Water | Torrent (120%, range 4, radius 1, Wet 100%); Tidal Ward (barrier 20% max HP on an ally, CD 3) | Kiting | T2 (guaranteed): Tide Essence, Arcane Ink; T3 (15%): Ocean Core |
| **Frost Wisp** | Caster | ELEMENTAL: Ice | Ice Shard (120%, range 4, Chill 40%); Frost Veil (self Evasion +20% for 2 turns, CD 3) | Kiting | T2 (guaranteed): Frost Essence; T3 (15%): Glacier Core |

#### Mini-boss

| Enemy | Role | Tags | Abilities | AI | Drops |
|---|---|---|---|---|---|
| **Stone Colossus** | Tank | CONSTRUCT ELEMENTAL: Earth | Boulder Fist (140%, 1); Quake (100%, radius 2 around self, Movement −1 for 2 turns, CD 3); Stonewall (self DEF +40% for 2 turns, CD 4) | Guardian | T3 (guaranteed): Titan Bone, Gaia Core; 25% for a second |
| **Tidal Basilisk** | Brute | BEAST AQUATIC | Tail Lash (130%, 1–2); Petrifying Gaze (70%, range 3, Stun 40%, CD 4); Bite (140%, 1, Poison 50%, CD 2) | Aggressive | T3 (guaranteed): Basilisk Fang, Black Pearl; 25% for a second |
| **Tide Wraith** | Caster | UNDEAD ELEMENTAL: Water | Drowning Wave (130%, range 4, radius 1, Wet 100%); Soul Drain (110%, range 3, heals self 60% of damage, CD 2); Spectral Veil (self Evasion +30% for 2 turns, CD 4) | Kiting | T3 (guaranteed): Ocean Core, Black Pearl; 25% for a second |
| **Rime Guardian** | Tank | CONSTRUCT ELEMENTAL: Ice | Glacier Smash (140%, 1, Chill 50%); Frozen Armor (self DEF +40% for 2 turns, CD 4); Cold Snap (100%, radius 2 around self, Chill 40%, CD 3) | Guardian | T3 (guaranteed): Glacier Core, Titan Bone; 25% for a second |

### Ember Caverns

#### Normal

| Enemy | Role | Tags | Abilities | AI | Drops |
|---|---|---|---|---|---|
| **Cinder Imp** | Skirmisher | FIRE ELEMENTAL: Fire | Fire Dart (100%, range 2–4, Burn 30%); Flame Skip (+1 Movement for 1 turn, CD 3) | Kiting | T1 (60%): Coal, Sulfur, Ember Shard |
| **Magma Slime** | Swarm | SLIME FIRE | Scald (100%, 1, Burn 40%) | Aggressive | T1 (60%): Slime Gel, Mana Crystal Dust, Coal |
| **Cave Troll** | Brute | HUMANOID | Club (120%, 1); Regenerate (self Regen 8% max HP for 3 turns, CD 4) | Aggressive | T1 (60%): Iron Ore, Rawhide; T2 (20%): Ogre Tusk |
| **Cinder Harpy** | Skirmisher | BEAST FIRE | Ember Talon (110%, 1–3, Burn 30%); Smoke Wing (radius 1, Accuracy −20% for 2 turns, range 3, CD 3) | Kiting | T1 (60%): Beast Sinew, Coal; T2 (20%): Harpy Feather |
| **Dwarven Deserter** | Soldier | HUMANOID | Pickaxe (110%, 1); Blasting Charge (80%, range 3, radius 1, CD 3) | Opportunist | T1 (60%): Iron Ore, Rawhide |
| **Iron Golem** | Tank | CONSTRUCT | Slam (120%, 1); Reinforce (self DEF +30% for 2 turns, CD 3) | Defensive | T1 (60%): Iron Ore, Quartz; T2 (20%): Mana Crystal |
| **Kobold Slinger** | Archer | BEAST | Sling (100%, 2–5); Fire Pot (90%, range 3, radius 1, Burn 30%, CD 2) | Kiting | T1 (60%): Beast Bone, Coal |
| **Wyrmling** | Skirmisher | DRAGON | Bite (110%, 1); Fire Breath (100%, line 3, Burn 30%, CD 2) | Aggressive | T1 (60%): Beast Bone |

#### Elite

| Enemy | Role | Tags | Abilities | AI | Drops |
|---|---|---|---|---|---|
| **Drake** | Brute | DRAGON | Flame Breath (130%, line 3, Burn 50%, CD 2); Tail Sweep (90%, radius 1 around self, CD 2) | Aggressive | T2 (guaranteed): Thick Hide, Giant Sinew; T3 (15%): Dragon Scale, Dragon Fang |
| **Flame Elemental** | Caster | ELEMENTAL: Fire | Fireball (120%, range 4, radius 1, Burn 40%); Heat Haze (radius 2: Accuracy −15% for 2 turns, CD 3) | Kiting | T2 (guaranteed): Flame Essence, Arcane Ink; T3 (15%): Inferno Core |
| **Stone Elemental** | Caster | ELEMENTAL: Earth | Rockfall (120%, range 4, Stun 25%); Stone Skin (self DEF +30% for 2 turns, CD 3) | Defensive | T2 (guaranteed): Stone Essence, Stone Heart; T3 (15%): Gaia Core |
| **Phoenix Fledgling** | Skirmisher | FIRE BEAST | Ember Dive (130%, 1–3, Burn 40%); Rebirth (revives once at 30% HP) | Kiting | T2 (guaranteed): Phoenix Feather, Harpy Feather; T3 (15%): Phoenix Plume |

#### Mini-boss

| Enemy | Role | Tags | Abilities | AI | Drops |
|---|---|---|---|---|---|
| **Cinder Golem** | Tank | CONSTRUCT ELEMENTAL: Earth | Molten Fist (140%, 1, Burn 40%); Quake (100%, radius 2 around self, Movement −1 for 2 turns, CD 3); Hardened Shell (self DEF +40% for 2 turns, CD 4) | Guardian | T3 (guaranteed): Titan Bone, Gaia Core, Aether Shard, Adamantite Ore; 25% for a second |
| **Inferno Elemental** | Caster | ELEMENTAL: Fire | Inferno (140%, range 4, radius 2, Burn 50%, CD 2); Flame Wall (self barrier 25% max HP, CD 4); Ignite (80%, range 4, Burn 100%, CD 3) | Kiting | T3 (guaranteed): Inferno Core, Ruby; 25% for a second |
| **Cinder Phoenix** | Skirmisher | FIRE BEAST | Blazing Talons (140%, 1–3, Burn 40%); Rebirth (revives once at 40% HP, Burn aura 5% max HP to adjacent units); Wing Gust (90%, range 3, Accuracy −20% for 2 turns, CD 3) | Kiting | T3 (guaranteed): Phoenix Plume, Phoenix Feather; 25% for a second |
| **Ashwing Griffon** | Skirmisher | BEAST ELEMENTAL: Wind | Dive (140%, 1–4); Gale Screech (80%, radius 2, SPD −20% for 2 turns, range 4, CD 3); Updraft (self Evasion +30% for 2 turns, CD 4) | Kiting | T3 (guaranteed): Griffon Feather, Tempest Core; 25% for a second |
| **Drake Matriarch** | Brute | DRAGON | Inferno Breath (150%, line 4, Burn 60%, CD 3); Tail Smash (120%, radius 1, Stun 30%, CD 3); Roar (radius 3, ATK −20% for 2 turns, CD 4) | Aggressive | T3 (guaranteed): Dragonhide, Wyrm Sinew, Dragon Scale, Dragon Fang; 25% for a second |

### Fallen Citadel

#### Normal

| Enemy | Role | Tags | Abilities | AI | Drops |
|---|---|---|---|---|---|
| **Hollow Soldier** | Soldier | UNDEAD | Hollow Slash (110%, 1); Shield Bash (70%, 1, Stun 30%, CD 3) | Aggressive | T1 (60%): Beast Bone; T2 (20%): Silver Ore, Grave Dust |
| **Hollow Archer** | Archer | UNDEAD | Ghost Arrow (110%, 2–5); Soul Pin (80%, 2–5, Movement −2 for 1 turn, CD 2) | Kiting | T1 (60%): Beast Bone; T2 (20%): Moonstone, Silver Ore |
| **Wailing Spirit** | Caster | UNDEAD | Wail (110%, range 4, Fear 30%); Spirit Touch (70%, range 4, ATK −15% for 2 turns, CD 2) | Kiting | T1 (60%): Beast Bone; T2 (20%): Grave Dust, Moonstone |
| **Dark Acolyte** | Support | HUMANOID | Dark Mend (heals an ally 25% max HP, range 3, CD 2); Dread Curse (range 4, DEF −20% for 2 turns, CD 3) | Support | T1 (60%): Iron Ore, Rawhide |
| **Gargoyle** | Tank | CONSTRUCT | Stone Claw (120%, 1); Stoneform (self DEF +40% for 2 turns, CD 3) | Defensive | T1 (60%): Iron Ore, Quartz; T2 (20%): Mana Crystal |
| **Lesser Imp** | Skirmisher | DEMON | Shadow Dart (100%, range 2–4, Fear 25%); Blink Strike (110%, 1, +30% from flank/rear) | Opportunist | T2 (20%): Grave Dust |
| **Night Shade** | Skirmisher | UNDEAD | Shade Strike (110%, 1, +30% from flank/rear); Dim (range 3, Blind 40% for 2 turns, CD 3) | Opportunist | T1 (60%): Beast Bone; T2 (20%): Grave Dust, Moonstone |
| **Lost Chorister** | Support | HOLY | Radiant Smite (110%, range 4); Hymn (heals allies in radius 2 for 15% max HP, CD 3) | Support | T2 (20%): Sacred Ash |
| **Ghoul** | Brute | UNDEAD | Rend (120%, 1, Poison 40%); Ravenous Bite (130%, 1, heals self 50% of damage, CD 3) | Aggressive | T1 (60%): Beast Bone; T2 (20%): Grave Dust |

#### Elite

| Enemy | Role | Tags | Abilities | AI | Drops |
|---|---|---|---|---|---|
| **Hollow Knight** | Brute | UNDEAD | Dread Cleave (150%, 1, Fear 30%); Bone Aegis (self barrier 20% max HP, CD 4) | Aggressive | T2 (guaranteed): Silver Ore, Moonstone; T3 (15%): Soul Shard, Shadow Silk |
| **Seraph Sentinel** | Tank | HOLY CONSTRUCT | Holy Judgment (130%, range 3); Divine Shield (barrier 25% max HP on an ally, range 3, CD 3) | Guardian | T2 (guaranteed): Sacred Ash, Mana Crystal; T3 (15%): Angel Feather, Aether Shard |
| **Voidling** | Caster | DEMON | Void Bolt (130%, range 4); Shadow Veil (self Evasion +30% for 2 turns, CD 3) | Kiting | T2 (guaranteed): Grave Dust; T3 (15%): Void Shard, Demon Horn |
| **Storm Wisp** | Caster | ELEMENTAL: Lightning | Thunder Lance (120%, line 3, Shock 40%); Static Field (radius 2: Evasion −15% for 2 turns, CD 3) | Kiting | T2 (guaranteed): Spark Essence; T3 (15%): Thunder Core |
| **Frostbound Knight** | Soldier | UNDEAD ELEMENTAL: Ice | Frost Cleave (130%, 1, Chill 40%); Glacial Guard (self DEF +30% for 2 turns, CD 3) | Aggressive | T2 (guaranteed): Frost Essence, Moonstone; T3 (15%): Glacier Core |

#### Mini-boss

| Enemy | Role | Tags | Abilities | AI | Drops |
|---|---|---|---|---|---|
| **Stormbound Revenant** | Caster | UNDEAD ELEMENTAL: Lightning | Chain Lightning (130%, range 4, jumps to 2 more foes at −20% each, CD 2); Storm Surge (100%, range 4, radius 2, Shock 50%, CD 3); Hollow Pulse (80%, radius 2 around self, Fear 30%, CD 3) | Kiting | T3 (guaranteed): Thunder Core, Soul Shard; 25% for a second |
| **Fallen Seraph** | Caster | HOLY DEMON | Corrupted Light (140%, range 4); Dark Halo (allies radius 3: barrier 15% max HP, CD 4); Judgment (100%, radius 1 around target, Silence 50% for 2 turns, range 4, CD 3) | Support | T3 (guaranteed): Angel Feather, Void Shard; 25% for a second |
| **Voidcaller** | Caster | DEMON | Void Rift (140%, range 4, radius 1); Summon Voidlings (2 Voidlings at 50% HP, once at 60% HP); Dread Aura (radius 2: ATK −15% for 2 turns, CD 4) | Leader | T3 (guaranteed): Void Shard, Demon Horn; 25% for a second |
| **Soul Reaper** | Brute | UNDEAD DEMON | Scythe Sweep (140%, 3-tile arc); Reap (150%, 1, +50% vs targets under 40% HP, CD 3); Soul Harvest (110%, 1, heals self 70% of damage, CD 3) | Opportunist | T3 (guaranteed): Soul Shard, Shadow Silk; 25% for a second |
| **Chronicler Wraith** | Caster | UNDEAD | Forbidden Verse (130%, range 4, Silence 40%); Rewrite (removes 1 buff from a target and gains it, range 4, CD 3); Ink Blast (100%, range 4, radius 1, Blind 40%, CD 2) | Kiting | T3 (guaranteed): Ancient Vellum, Starlit Ink, Starstone; 25% for a second |

**Total enemies (non-boss):** 74 across four regions.

---

## 8. Bosses

All bosses use the **Boss** rank rules (§2.3, §4). Phase changes trigger at the start of the next Enemy Phase after the HP threshold is crossed (§4.3).

### Elder Treant (Whispering Forest)

**Role:** Tank Boss, level 8  
**Tags:** [PLANT]  
**Affinities:** Weak: Fire (+25%). Immune: Poison.  
**Activation:** Stationary until a player is within 6 tiles or turn 3.  
**Stats at level 8:** HP 1322, Offense 50, DEF 64, MR 34, SPD 7

**Abilities:** Branch Sweep (120%, 3-tile arc, CD 1); Root Snare (60%, range 4, Movement 0 for 1 turn, CD 2); Spore Burst (90%, radius 2 around self, Poison 40%, CD 3)

| Phase | Behavior |
|---|---|
| Phase 1 (100–50% HP) | Summons 2 Mosslings adjacent to itself at the start of turn 3 and turn 6. |
| Phase 2 (below 50% HP) | **Ancient Bloom:** gains Regen 5% max HP per turn. Burn on the Treant stops this Regen while Burn lasts. Adds Thorn Barrage (100%, range 4, radius 2, Poison 40%, CD 3). |

**Drops:** two T3 (Spiritwood, Elder Leaf); Elder Heartwood (T4, guaranteed on first kill, 25% on repeat); Unique: None (Epic gear only); one Epic gear piece from the region pool (first kill).  
**Design intent:** Teaches the player to burn threats down and to control summons.

### The Warden (Sunken Dungeon)

**Role:** Brute Boss, level 14  
**Tags:** [CONSTRUCT] [UNDEAD]  
**Affinities:** Weak: Lightning (+25%), Holy (+50%). Immune: Poison, Bleed, Sleep, Fear.  
**Activation:** Stationary until a player enters its hall.  
**Stats at level 14:** HP 1622, Offense 94, DEF 60, MR 39, SPD 12

**Abilities:** Keeper’s Slam (140%, 1, Stun 30%, CD 2); Iron Chains (70%, range 3, Movement 0 for 2 turns, CD 3); Gatekeeper’s Guard (self DEF +30% for 2 turns, CD 4)

| Phase | Behavior |
|---|---|
| Phase 1 (100–50% HP) | Starts with 2 Clockwork Sentries on the flanks. |
| Phase 2 (below 50% HP) | **Wrath of the Warden:** ATK +20%. Summons 2 Skeleton Soldiers (once). Gains **Final Verdict** (Charge: 1 Turn, 300%, radius 2 centered on a unit, CD 5). The target tile is marked during the player phase. |

**Drops:** two T3 (Titan Bone, Ocean Core); Warden’s Seal (T4, guaranteed on first kill, 25% on repeat); Unique: Aegis of the Warden; one Epic gear piece from the region pool (first kill).  
**Design intent:** Teaches telegraphed attacks: move away from the marked tile.

### Infernal Wyrm (Ember Caverns)

**Role:** Brute Boss, level 20  
**Tags:** [DRAGON] [FIRE]  
**Affinities:** Weak: Ice, Water (+25%). Immune: Burn, Fear.  
**Activation:** Stationary until turn 2 or a player is within 5 tiles.  
**Stats at level 20:** HP 2112, Offense 119, DEF 74, MR 48, SPD 15

**Abilities:** Claw Rend (140%, 1); Flame Breath (140%, line 4, Burn 50%, CD 2); Wing Buffet (100%, radius 1 around self, CD 2)

| Phase | Behavior |
|---|---|
| Phase 1 (100–65% HP) | Uses its three attacks in order of availability. |
| Phase 2 (65–35% HP) | Summons 3 Cinder Imps (once). Flame Breath range extends to 5. |
| Phase 3 (below 35% HP) | **Inferno Surge** (Charge: 1 Turn, 350%, radius 3 around the Wyrm, CD 5). Burn aura: units adjacent to it take 5% max HP at the start of their turn. |

**Drops:** two T3 (Two of: Dragon Scale, Dragon Fang, Dragonhide, Wyrm Sinew); Wyrm Heart (T4, guaranteed on first kill, 25% on repeat); Unique: Infernal Scale Mail; one Epic gear piece from the region pool (first kill).  
**Design intent:** Teaches range control, elemental counters, and avoiding a telegraphed blast.

### The Hollow King (Fallen Citadel)

**Role:** Soldier Boss, level 25  
**Tags:** [UNDEAD] [DEMON]  
**Affinities:** Weak: Holy (+50%). Immune: Poison, Bleed, Sleep, Fear.  
**Activation:** Stationary until the party reaches the throne room or turn 4.  
**Stats at level 25:** HP 2100, Offense 127, DEF 77, MR 70, SPD 20

**Abilities:** Hollow Blade (150%, 1, Fear 30%, CD 1); Dark Decree (100%, range 4, radius 2, ATK −20% and DEF −20% for 3 turns, CD 3); Soul Drain (110%, range 3, heals self 60% of damage, CD 2)

| Phase | Behavior |
|---|---|
| Phase 1 (100–66% HP) | Fights with 2 Hollow Knights as guards. |
| Phase 2 (66–33% HP) | **Hollow Court:** summons 3 Hollow Soldiers and 2 Wailing Spirits (once). **Crown of Ash:** adjacent player units lose 10% Accuracy during the Enemy Phase. |
| Phase 3 (below 33% HP) | **Final Judgment** (Charge: 1 Turn, 400%, radius 3, Fear 50%, CD 5). Soul Drain heals 80% of damage instead of 60%. |

**Drops:** two T3 (Two of: Soul Shard, Void Shard, Demon Horn, Shadow Silk); Hollow Crown Shard (T4, guaranteed on first kill, 25% on repeat); Unique: Crown of the Hollow King; one Epic gear piece from the region pool (first kill).  
**Design intent:** The final test of everything: disables, burst, and positioning.

---

## 9. Gear, Blueprint, and Unique Drops

### 9.1 Drop rules **[PROPOSED]**

| Source | Rare Blueprint | Epic Blueprint | Direct gear |
|---|---|---|---|
| **Elite** | 10% | none | 8% chance of one Rare piece from the region pool |
| **Mini-boss** | 40% | 20% | 10% chance of one Epic piece from the region pool |
| **Boss (first kill)** | none | 1 guaranteed | 1 Epic piece (guaranteed) + its Unique (if any) |
| **Boss (repeat)** | none | 50% | 20% chance of one Epic piece |

A **Blueprint** unlocks that item's crafting recipe (`Materials_System.md`). Blueprints are single use; Scribes can copy them. Each region has a pool; a drop picks one item at random from the pool that the player does not already own.

### 9.2 Region pools

Each Rare and Epic item belongs to a region where its signature material can be found. Items whose signature appears in several regions are spread to keep the pools balanced.

Late regions hold more Epic recipes by design: the strongest signature materials (Angel Feather, Void Shard, Starstone) only appear in the Citadel.

**Whispering Forest**  
- Rare (9): Ki Gauntlets, Longshot Bow, Verdant Staff, Ranger’s Cap, Scout’s Mail, Pendant of Vitality, Shadow Dagger, Duelist’s Kite, Boots of Speed  
- Epic (5): Yggdrasil Staff, Gungnir, Artemis Bow, Sylphid Staff, Hermes Sandals

**Sunken Dungeon**  
- Rare (9): Resonant Harp, Tide Staff, Ring of Focus, Amulet of Warding, Knight’s Claymore, Piercing Lance, Knight’s Visor, Bulwark Shield, Ring of the Mage  
- Epic (7): Orpheus Lyre, Leviathan Staff, Assassin’s Fang, Gaia Staff, Absolute Zero Staff, Aegis Plate, Gauntlets of the Titan

**Ember Caverns**  
- Rare (8): Bloodaxe, Ember Staff, Tempo Blade, Stone Staff, Zephyr Staff, Fortress Plate, Scholar’s Robe, Gloves of Power  
- Epic (7): Executioner’s Axe, Phoenix Staff, Dragon Helm, Dragonscale Shield, Dragonheart Pendant, Archmage’s Vestments, Mirror Kite

**Fallen Citadel**  
- Rare (9): Shadow Hood, Sage’s Circlet, Storm Staff, Frost Staff, Blessed Tome, Cursed Codex, Shadow Leather, Sanctified Ward, Thief’s Gloves  
- Epic (14): Excalibur Replica, Masamune, Asura Gauntlets, Mjolnir Staff, Book of Miracles, Necronomicon, Assassin’s Mask, Archmage’s Crown, Phantom Cloak, Seraph Shield, Ring of the Archmage, Boots of the Shadow, Holy Relic, Cursed Talisman

### 9.3 Unique sources

Unique items (`Equipment_and_Consumables.md`) cannot be crafted or sold. Each has a story source. Quest titles are working names.

| Unique | Type | Region | Source |
|---|---|---|---|
| **Aegis of the Warden** | Heavy Shield | Sunken Dungeon | Boss: The Warden |
| **Infernal Scale Mail** | Heavy body armor | Ember Caverns | Boss: Infernal Wyrm |
| **Crown of the Hollow King** | Robe helmet | Fallen Citadel | Boss: The Hollow King |
| **Excalibur** | Greatsword | Whispering Forest | Quest: The Sword in the Roots (after the Elder Treant) |
| **Sagittarius** | Bow | Whispering Forest | Quest: Starwatcher’s Peak |
| **Labrys of Ruin** | Axe | Sunken Dungeon | Quest: The Drowned Armory |
| **Nightfall Edge** | Dagger | Sunken Dungeon | Quest: The Black Market |
| **Liber Mortis** | Book (Shaman) | Sunken Dungeon | Quest: The Sunken Library |
| **Vajra Fists** | Knuckles | Ember Caverns | Quest: The Mountain Hermit |
| **Gjallarhorn** | Instrument | Ember Caverns | Quest: The Silent Horn |
| **Phoenix Heart** | Pendant | Ember Caverns | Quest: Ashes of the Phoenix (after the Cinder Phoenix) |
| **Durandal** | Sword | Fallen Citadel | Quest: Oath of the Last Knight |
| **Longinus** | Polearm | Fallen Citadel | Quest: The Spear in the Crypt |
| **Staff of the Magi** | Staff (Archmage) | Fallen Citadel | Quest: The Convergence |
| **Tome of Genesis** | Book (Priest) | Fallen Citadel | Quest: The First Prayer |

---

## 10. Recruitable NPCs

### 10.1 Rules

- The player creates **one custom Guild leader** at the start of a new campaign and begins with **four starter companions**.
- Campaign milestones provide up to **24 recruitment opportunities**. The milestone schedule, level, and route conditions are authored, but each joining unit is generated at runtime; milestone records do not define a recruit's identity.
- Each generated recruit receives a random name, one of the four races, any of the **17 base classes**, any of the **24 subclasses**, and one personality plus one background trait. Generated members are not locked to a fixed name/class/race combination.
- Recruits join at the level defined for that milestone. Promotion, mastery, and joining equipment continue to use their normal progression rules.
- The Adventure Guild can separately offer a random optional recruit; most visits offer none (`Guild_System.md` §2.2). Current prototype rates, refresh timing, fee, and roster cap are documented in that Guild System spec.
- Trait names and effect targets are authored below, but runtime currently stores and displays the traits only; their effects remain future work.

### 10.2 Traits

#### Personality traits (battle)

| Trait | Effect |
|---|---|
| **Steadfast** | +25% resistance to Fear and Sleep |
| **Hot-Blooded** | +8% damage while below 50% HP |
| **Calculating** | +5% Crit Rate and +5% Accuracy |
| **Guardian Spirit** | Adjacent allies take 3% less damage |
| **Lone Wolf** | +8% damage and +8% Evasion while no ally is adjacent |
| **Pack Hunter** | +6% damage when an ally is adjacent to the target |
| **Iron Will** | +10% max HP |
| **Quick Study** | After a battle, 25% chance of +1 extra mastery point (once per school) |

#### Background traits (camp)

| Trait | Effect |
|---|---|
| **Hard Worker** | +1 material on gathering dispatches this unit joins |
| **Silver Tongue** | +10% gold from Trade, Performance, and Gambling Den dispatches this unit joins |
| **Lucky** | 5% chance that an enemy this unit defeats drops an extra T1 material |
| **Thrifty** | −5% gold fees when this unit is the crafter |
| **Gourmand** | Meals have +10% strength on this unit |
| **Tireless** | −5 points ambush chance on dispatches this unit joins |
| **Gentle Hands** | Healing items used by this unit have +15% potency |
| **Bargain Hunter** | −5% shop buy price (counts toward the −25% cap) |
| **Well-Read** | Training and Research dispatches this unit joins have a 25% chance of one extra reward |

### 10.3 Authored character references (not runtime recruit identities)

The following named entries are narrative/art references only. They are **not fixed characters added to the player's roster**. Runtime campaign joins use the milestone and level gates above, then generate a fresh name, race, class, subclass, and trait pair. Names in the current code's legacy recruitment keys identify milestone slots for save compatibility, not unit identities.

| # | Name | Race | Class | Subclass | Join Lv | Region | How they join | Traits | Hook |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **Bran Ironhand** | Dwarf | Warrior | Blacksmith | 3 | Whispering Forest | Chapter 1 story: joins after the first battle | Steadfast; Hard Worker | A dwarven guard who refused to burn the Forest and was cast out of his post. |
| 2 | **Lirael Windsong** | Elf | Archer | Hunter | 3 | Whispering Forest | Chapter 2 story | Calculating; Lucky | A patient tracker who has followed the same wolf pack for three winters. |
| 3 | **Mira Hollis** | Human | Priest | Herbalist | 4 | Whispering Forest | Chapter 3 story | Guardian Spirit; Gentle Hands | A village healer searching for the cause of a spreading blight. |
| 4 | **Kael Swiftpaw** | Beastkin | Thief | Scout | 5 | Whispering Forest | Side quest: The Poacher’s Trail | Lone Wolf; Tireless | A scout who steals from poachers and returns what he takes. |
| 5 | **Tobias Fenn** | Human | Fire Mage | Alchemist | 5 | Whispering Forest | Side quest: Singed Eyebrows | Hot-Blooded; Thrifty | An apprentice alchemist whose experiments keep setting the village on fire. |
| 6 | **Sylva Greenmantle** | Elf | Verdant Mage | Farmer | 6 | Whispering Forest | After defeating the Elder Treant | Quick Study; Bargain Hunter | A grove-keeper who mourns the Treant and swears to restore the Forest. |
| 7 | **Garrick Stonebrow** | Dwarf | Axeman | Miner | 8 | Sunken Dungeon | Chapter story: rescued from a collapsed tunnel | Pack Hunter; Bargain Hunter | A cheerful miner who talks to the rocks and is rarely wrong. |
| 8 | **Isolde Verne** | Human | Swordsman | Tailor | 9 | Sunken Dungeon | Chapter story | Calculating; Thrifty | A duelist who sews her own armor and criticizes everyone else’s. |
| 9 | **Nerys Tidecaller** | Elf | Water Mage | Fisher | 9 | Sunken Dungeon | Side quest: The Drowned Lighthouse | Quick Study; Hard Worker | A lighthouse keeper who hears the sea whispering about the Warden. |
| 10 | **Rook Ashby** | Beastkin | Lancer | Gambler | 10 | Sunken Dungeon | Side quest: A Hand of Cards | Hot-Blooded; Lucky | A card-sharp mercenary who bets his spear on every fight. |
| 11 | **Fenwick Thrum** | Human | Bard | Entertainer | 10 | Sunken Dungeon | Chapter story | Guardian Spirit; Silver Tongue | A traveling minstrel collecting songs from every ruin he enters. |
| 12 | **Dara Stonehelm** | Dwarf | Earth Mage | Carpenter | 11 | Sunken Dungeon | After defeating the Warden | Iron Will; Hard Worker | A mason-mage rebuilding the dungeon’s fallen halls as a shelter. |
| 13 | **Ulrik Valenhart** | Dwarf | Warrior → Knight | Tactician | 16 | Ember Caverns | Chapter 20, **Main Pass route only** | Iron Will; Silver Tongue | A veteran commander whose company was lost to the Wyrm’s fires. |
| 14 | **Zephyra Vale** | Elf | Lightning Mage → Archmage (Lightning + Wind) | Scholar | 17 | Ember Caverns | Side quest: The Storm Archive | Calculating; Well-Read | A storm scholar who binds two winds and teaches that magic can be shared. |
| 15 | **Hakon Redfang** | Beastkin | Monk → Grandmaster | Chef | 17 | Ember Caverns | Side quest: The Mountain Kitchen | Steadfast; Gourmand | A wandering ascetic who believes strength starts with a good meal. |
| 16 | **Valka Emberlance** | Human | Lancer → Valkyrie (Fire) | Caretaker | 16 | Ember Caverns | Chapter story | Pack Hunter; Tireless | A rider who raises war-hounds and refuses to leave a wounded companion behind. |
| 17 | **Orin Vale** | Human | Priest → Sage | Scribe | 17 | Ember Caverns | Side quest: The Scorched Library | Guardian Spirit; Thrifty | A scribe-priest who copies sacred texts and has never lost a page. |
| 18 | **Sable Quickfingers** | Beastkin | Thief → Rogue | Appraiser | 16 | Ember Caverns | Chapter 20, **Hidden Trail route only** | Lone Wolf; Silver Tongue | A fence who can value any treasure at a glance and has stolen most of it. |
| 19 | **Seraphine Dawnmere** | Human | Swordsman → Justicar (Light) | Diplomat | 21 | Fallen Citadel | Chapter story | Steadfast; Silver Tongue | An envoy-knight sent to negotiate with the Citadel’s dead. |
| 20 | **Mordecai Graves** | Human | Shaman → Necromancer | Brewer | 22 | Fallen Citadel | Chapter 28, **Forgotten Stair route only** | Calculating; Gourmand | A grave-keeper who brews tonics from graveyard herbs and talks to ghosts. |
| 21 | **Thalia Frostwind** | Elf | Archer → Arcane Archer (Ice) | Jeweler | 21 | Fallen Citadel | Chapter story | Calculating; Lucky | A sharpshooter who cuts her own arrowheads from gems. |
| 22 | **Drogan Ironbottom** | Dwarf | Axeman → Berserker | Maid / Butler | 22 | Fallen Citadel | Chapter 28, **Front Gate route only** | Hot-Blooded; Gentle Hands | A battle-scarred butler of a ruined noble house who still keeps the silver polished. |
| 23 | **Ivy Windrunner** | Beastkin | Wind Mage → Aeromancer | Merchant | 23 | Fallen Citadel | Chapter 30 | Lone Wolf; Bargain Hunter | A Beastkin trader who proves that a fast mind matters more than raw magic. |
| 24 | **Cassian Frostmere** | Elf | Ice Mage → Cryomancer | Enchanter | 24 | Fallen Citadel | Before the final battle | Steadfast; Hard Worker | A frozen-hearted enchanter who has waited a century to see the Hollow King fall. |

**Coverage:** all 17 base classes, all 4 races, all 24 subclasses, and a mix of unpromoted and promoted units.

---

## 11. Open Items

| Topic | Status |
|---|---|
| Death Countdown length and consequences | **Drafted** in `Battle_System.md` §10 |
| Support bonuses between units | **Drafted** in `Battle_System.md` §12 |
| Difficulty modes beyond Normal and Classic (enemy stat multipliers) | **[OPEN]** |
| Final enemy stats (calibrated in `Stat_System.md` §9; confirm in playtesting) | To test in the vertical slice |
| New Game+ (access to the other route's recruits) | **[OPEN]** |
| Monster recruitment | **[OPEN]** (maybe later) |

---

**End of Document**
