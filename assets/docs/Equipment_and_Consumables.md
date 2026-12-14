# Equipment & Consumables System

**Version:** 1.0 (numeric pass)  
**Focus:** Equipment slots, shields, rarity (Common → Unique), item stats, passive values, and consumables.  
**Status:** Structure **[LOCKED]**. All numbers are **[PROPOSED]** first-pass defaults, built from the tables in §1 and §3 so they can be rebalanced by changing one constant.  
**Crafting, upgrades, and materials:** see `Materials_System.md`. **Prices:** see `Economy_System.md`. **Enemy drops:** see `NPC_System.md`.

---

## 1. Core Design Rules

### Equipment Slots **[LOCKED]**

Every unit has seven fixed slots, in the style of Final Fantasy's right hand / left hand layout:

| Slot | Hand / Location | Notes |
|---|---|---|
| **Weapon** | Right hand | 10 weapon types, hard class lock |
| **Shield** | Left hand | Part of the armor category. Class locked. Not every class can use one |
| **Helmet** | Head | Heavy / Medium / Light / Robe |
| **Body Armor** | Body | Heavy / Medium / Light / Robe |
| **Accessory ×3** | Any | Pendant, Ring, Gloves, Shoes in any combination |

### Rarity **[LOCKED]**

| Rarity | Passive | Design Intent | Source (proposed) |
|---|---|---|---|
| **Common** | None | Basic stats only; early game and filler | Shops, common drops, crafting |
| **Rare** | One simple passive | A clear upgrade; meaningful but not build-defining | Shops (late), drops, crafting |
| **Epic** | One strong passive | Identity-defining, high impact | Mini-boss and boss drops, rare crafting |
| **Unique** | One signature passive plus a stat bonus | One of a kind. Build-defining and memorable | Story bosses and major quests only. One copy, cannot be sold or crafted |

### Design Principles
- Equipment reinforces class identity without overriding it.
- Common pieces exist so Rare, Epic, and Unique feel rewarding.
- Passives are automatic and cost no action. (They are effectively reactions.)
- **Hard class locks [LOCKED]:** weapon type, armor weight, and shield are locked by class (§3). Promotion never changes the lock, because it follows the **base class**.
- Gear effects (heals, barriers, regen) are fixed % of max HP and do **not** use the FTH modifier from the Skill Values document.

---

## 2. Stat Model

### Damage formula **[PROPOSED]**

`Damage = Skill Power % × Offense × 100 ÷ (100 + target DEF or MR)`

- **Offense** = the unit's derived stat (ATK, MAG, Faith power, or Charm power) + the weapon's **Weapon Power (WP)** when the weapon's stat matches the skill's stat. Power weapons use 2 × STR; finesse weapons (Sword, Dagger, Bow, Knuckles) use STR + DEX (`Stat_System.md`).
- **Physical** skills use ATK and are reduced by **DEF**. **Magic** skills use MAG (or FTH for Holy/Dark, CHA for songs) and are reduced by **MR**.
- Reduction examples: DEF 20 → 17%, DEF 50 → 33%, DEF 100 → 50%.
- Basic attacks are 100% Power. A staff, book, or instrument strike (5 STM) is 60% Power and uses the unit's ATK with no WP.

**Calibration:** attributes and derived stats are defined in `Stat_System.md`. A Level 25 Warrior has ATK 70 (2 × STR) and a Level 25 Swordsman has ATK 55 (STR + DEX, finesse weapons). With an Epic weapon (WP 30–35) a Level 25 unit has about 85–105 Offense. A full Epic Heavy set with shield (DEF 48) plus about 40–50 from attributes gives roughly 48% damage reduction.

### Resistance caps **[PROPOSED]**

Bonuses from gear, passives, and mastery together cannot exceed:

| Stat | Cap |
|---|---|
| Crit Rate | 75% |
| Evasion | 60% |
| Percent damage reduction from passives (not DEF) | 40% |
| Status chance bonus (additive) | +50% |
| Status resistance bonus (additive) | +60% |
| **Movement bonus (all sources)** | **+2** |

---

## 3. Class Locks

| Base Class | Weapon | Armor weight (helmet and body) | Shield |
|---|---|---|---|
| Warrior | Greatsword | Heavy | All shield types |
| Axeman | Axe | Medium or Heavy | Bucklers and small shields only |
| Swordsman | Sword | Medium | Bucklers and small shields only |
| Lancer | Polearm | Medium | — |
| Monk | Knuckles | Light | — |
| Thief | Dagger | Light | — |
| Archer | Bow | Light or Medium | — |
| Bard | Instrument | Light | — |
| Elemental Mages (all 7) | Staff | Robe | — |
| Priest | Book only | Robe | — |
| Shaman | Book only | Robe | — |

- **Two-handed rule:** two-handed weapons (Greatsword, Axe, Polearm, Bow, Staff) and Knuckles cannot be used with a shield.
- **Shield class lock:** only Warriors, Axemen, and Swordsmen can equip shields. Warriors can use all shield types; Axemen and Swordsmen are limited to bucklers and small shields. The two-handed rule still applies to the weapon/shield combination.
- **Heavy Grip (Warrior line only):** a Warrior may wield a Greatsword with a shield. While a shield is equipped, the Greatsword's WP is multiplied by **0.85**. This is the tank-versus-damage choice for Knight and Paladin builds.
- **Staff lock by element:** elemental staves belong to their element line. An **Archmage** may use staves of either of their two elements. A **Theurge or Warlock** may use staves of their bound element or the Apprentice Staff.
- **Promoted classes** follow their base class (a Rune Knight uses Warrior gear, a Valkyrie uses Lancer gear).

---

## 4. Weapons

### 4.1 Weapon types

| Type | Stat | WP modifier | Basic range | Grip | Trait |
|---|---|---|---|---|---|
| Greatsword | ATK | ×1.15 | 1 | 2H (Warrior may use with a shield, see §3) | — |
| Axe | ATK | ×1.10 | 1 | 2H | — |
| Sword | ATK | ×1.00 | 1 | 1H | +4% Crit Rate |
| Polearm | ATK | ×1.00 | 1–2 | 2H | — |
| Knuckles | ATK | ×0.90 | 1 | Both hands | Basic attack costs 3 STM instead of 5 |
| Dagger | ATK | ×0.80 | 1 | 1H | +8% Crit Rate |
| Bow | ATK | ×1.00 | 2–5 | 2H | — |
| Instrument | CHA | ×0.90 | 1 | 1H | Songs scale with CHA |
| Staff | MAG | ×1.00 | 1 | 2H | Spells scale with MAG |
| Book | FTH | ×0.90 | 1 | 1H | Holy/Dark skills and healing scale with FTH |

### 4.2 Weapon Power by rarity

`WP = rarity base × type modifier`. Rarity base: Common 12, Rare 20, Epic 30, Unique 42.

| Type | Stat | Common | Rare | Epic | Unique |
|---|---|---|---|---|---|
| Greatsword | ATK | 14 | 23 | 34 | 48 |
| Axe | ATK | 13 | 22 | 33 | 46 |
| Sword | ATK | 12 | 20 | 30 | 42 |
| Polearm | ATK | 12 | 20 | 30 | 42 |
| Knuckles | ATK | 11 | 18 | 27 | 38 |
| Dagger | ATK | 10 | 16 | 24 | 34 |
| Bow | ATK | 12 | 20 | 30 | 42 |
| Instrument | CHA | 11 | 18 | 27 | 38 |
| Staff | MAG | 12 | 20 | 30 | 42 |
| Book | FTH | 11 | 18 | 27 | 38 |

### 4.3 Passive value key

All numbers in item passives follow this key, so effects stay comparable:

| Effect type | Rare | Epic | Unique |
|---|---|---|---|
| Damage bonus | +10% | +20% | +25–30% |
| Accuracy / Crit / Evasion | +5–8% | +10–15% | +10–15% (plus bonus) |
| Status chance | +10% | +20% | +20% |
| Status resistance | +20% | +35% | +40% |
| Barrier | — | 10–15% max HP | 15% max HP |
| Heal (gear) | — | 5% max HP | — |
| Resource bonus | +12 STM or +15 MP | +24 STM or +30 MP | — |
| Max HP | +8% | +15% | +10% (as bonus) |
| Once-per-battle survival effects | — | Epic only | Unique only |

**Minor debuffs** (for effects that cleanse "minor" debuffs): stat reductions, Wet, Chill, Blind, Poison.

### 4.4 Weapon catalog

#### Common

| Name | Type | Flavor | Who Can Wear | WP | Passive |
|---|---|---|---|---|---|
| **Iron Greatsword** | Greatsword | Reliable two-handed blade issued to frontline soldiers. | Warrior line | 14 | — |
| **Cleaving Axe** | Axe | Broad-bladed axe designed to bite deep into armor. | Axeman line | 13 | — |
| **Tempered Sword** | Sword | Well-balanced blade favored by disciplined duelists. | Swordsman line | 12 | — |
| **Iron Lance** | Polearm | Standard reach weapon used by formation fighters. | Lancer line | 12 | — |
| **Leather Knuckles** | Knuckles | Simple reinforced wraps for unarmed fighters. | Monk line | 11 | — |
| **Thief’s Dagger** | Dagger | Lightweight blade made for quick, quiet strikes. | Thief line | 10 | — |
| **Hunting Bow** | Bow | Sturdy short bow used by scouts and hunters. | Archer line | 12 | — |
| **Travel Lute** | Instrument | Modest instrument that still carries a clear tone. | Bard line | 11 | — |
| **Apprentice Staff** | Staff | Basic focusing rod for elemental students. | Elemental Mage lines | 12 | — |
| **Prayer Book** | Book | Simple holy text used by novice priests. | Priest line | 11 | — |
| **Grimoire of Shadows** | Book | Dark-bound tome used by fledgling shamans. | Shaman line | 11 | — |

#### Rare

| Name | Type | Flavor | Who Can Wear | WP | Passive |
|---|---|---|---|---|---|
| **Knight’s Claymore** | Greatsword | Heavy blade that rewards holding the line. | Warrior line | 23 | **Ironclad Edge** – Adjacent to 2+ enemies: basic attacks deal +10% damage. |
| **Bloodaxe** | Axe | An axe that grows heavier with every kill. | Axeman line | 22 | **Momentum Edge** – Defeating a unit restores +8 STM (stacks with Momentum). |
| **Tempo Blade** | Sword | A sword that sings with every successful hit. | Swordsman line | 20 | **Blade Tempo+** – After landing a hit, +5% extra Crit Rate next turn (stacks with Blade Tempo). |
| **Piercing Lance** | Polearm | Long spear designed to punch through distant targets. | Lancer line | 20 | **Reach Advantage** – +10% damage vs targets 2+ tiles away. |
| **Ki Gauntlets** | Knuckles | Gauntlets that channel the user’s breathing. | Monk line | 18 | **Flowing Ki+** – Basic attacks restore +4 STM. |
| **Shadow Dagger** | Dagger | Blade that favors the unexpected angle. | Thief line | 16 | **Flank Bonus** – +10% damage when attacking from side or rear. |
| **Longshot Bow** | Bow | Recurve bow built for extreme range. | Archer line | 20 | **Hawkeye+** – +8% Accuracy vs targets 2+ tiles away. |
| **Resonant Harp** | Instrument | Strings that pulse with the party’s rhythm. | Bard line | 18 | **Resonant Pulse+** – Adjacent allies recover +3 STM at turn start. |
| **Ember Staff** | Staff | Staff that retains residual heat. | Fire Mage line | 20 | **Kindling+** – Fire skills: +10% Burn chance. |
| **Tide Staff** | Staff | Staff carved from driftwood that never fully dries. | Water Mage line | 20 | **Tidal Flow+** – Water skills: +10% Wet chance. |
| **Stone Staff** | Staff | Heavy staff that feels rooted to the earth. | Earth Mage line | 20 | **Terra Firmness+** – +20% Stun resistance. |
| **Zephyr Staff** | Staff | Light staff that seems to move on its own. | Wind Mage line | 20 | **Zephyr+** – +8% Evasion vs ranged attacks. |
| **Storm Staff** | Staff | Staff that crackles faintly in humid air. | Lightning Mage line | 20 | **Conductive+** – Lightning skills deal +10% damage to Wet targets. |
| **Verdant Staff** | Staff | Living staff that slowly regrows its bark. | Verdant Mage line | 20 | **Overgrowth+** – Verdant Regen lasts +1 turn. |
| **Frost Staff** | Staff | Staff that stays cold even near fire. | Ice Mage line | 20 | **Frostbite+** – Ice skills: +10% Chill chance. |
| **Blessed Tome** | Book | Holy scripture that strengthens healing words. | Priest line | 18 | **Grace of Light+** – Healing skills +10% potency. |
| **Cursed Codex** | Book | Dark text that weakens those who stand too close. | Shaman line | 18 | **Dread Aura+** – Adjacent enemies lose an additional 5% Accuracy. |

#### Epic

| Name | Type | Flavor | Who Can Wear | WP | Passive |
|---|---|---|---|---|---|
| **Excalibur Replica** | Greatsword | Legendary blade that shines with protective light. | Warrior line | 34 | **Radiant Guard** – When the wearer Guards, adjacent allies gain a barrier of 10% max HP for 2 turns. |
| **Executioner’s Axe** | Axe | Massive axe that hungers for the wounded. | Axeman line | 33 | **Finisher’s Edge** – +20% damage vs targets below 40% HP. |
| **Masamune** | Sword | Peerless blade that rewards perfect technique. | Swordsman line | 30 | **Perfect Tempo** – Critical hits grant a free 60% follow-up slash. Maximum one free follow-up per turn from any source. |
| **Gungnir** | Polearm | Divine spear that never misses its mark. | Lancer line | 30 | **True Thrust** – Attacks ignore 25% of the target’s Evasion. |
| **Asura Gauntlets** | Knuckles | Gauntlets said to channel wrathful ki. | Monk line | 27 | **Wrathful Flow** – Below 50% HP: basic attacks deal +20% damage and have a 15% Fear chance. |
| **Assassin’s Fang** | Dagger | Legendary dagger that vanishes after the kill. | Thief line | 24 | **Lethality Edge** – Flank/rear attacks vs marked targets or targets below 40% HP deal +30% damage. |
| **Artemis Bow** | Bow | Bow of the huntress that marks every prey. | Archer line | 30 | **Hunter’s Claim** – Attacks vs marked targets: +10% Accuracy and +15% Crit Rate. |
| **Orpheus Lyre** | Instrument | Instrument whose music can stir even the dead. | Bard line | 27 | **Sovereign Song** – At the start of the wearer’s turn, adjacent allies gain ATK +8% for 1 turn. |
| **Phoenix Staff** | Staff | Staff that burns with eternal flame. | Fire Mage line | 30 | **Rekindle** – Once per battle, when reduced below 30% HP: Fire barrier of 15% max HP for 2 turns and Burn immunity for 3 turns. |
| **Leviathan Staff** | Staff | Staff that commands the tides. | Water Mage line | 30 | **Abyssal Flow** – Water skills heal the lowest-HP ally in range for 5% max HP. |
| **Gaia Staff** | Staff | Staff that trembles with the earth’s heartbeat. | Earth Mage line | 30 | **Living Stone** – When the wearer takes physical damage: 25% chance of DEF +20% for 2 turns (does not stack). |
| **Sylphid Staff** | Staff | Staff lighter than air. | Wind Mage line | 30 | **Gale Step** – After using a Wind skill: +1 Movement for 1 turn (counts toward the Movement cap). |
| **Mjolnir Staff** | Staff | Staff that calls the storm. | Lightning Mage line | 30 | **Chain Reaction** – Lightning skills that hit a Shocked target also jump to 1 additional enemy at 50% power. |
| **Yggdrasil Staff** | Staff | Staff grown from the world tree. | Verdant Mage line | 30 | **Eternal Growth** – Verdant healing and Regen also cleanse 1 minor debuff. |
| **Absolute Zero Staff** | Staff | Staff that freezes the air around it. | Ice Mage line | 30 | **Permafrost** – Chill applied by the wearer lasts +1 turn. |
| **Book of Miracles** | Book | Sacred text said to rewrite fate. | Priest line | 27 | **Divine Intervention** – Once per battle, when an adjacent ally would be reduced to 0 HP, they survive at 1 HP instead. |
| **Necronomicon** | Book | Forbidden tome that drinks life. | Shaman line | 27 | **Soul Feast** – Defeating an enemy with a Dark skill restores 15% max HP and 20 MP. |

#### Unique

| Name | Type | Flavor | Who Can Wear | WP | Passive |
|---|---|---|---|---|---|
| **Excalibur** | Greatsword | The true sword of kings, forged before the first war. | Warrior line | 48 | **Oath of Light** – When the wearer Guards, adjacent allies gain a barrier of 15% max HP and DEF +10% for 2 turns. Bonus: +10% max HP. |
| **Labrys of Ruin** | Axe | A double-headed axe that has toppled fortresses. | Axeman line | 46 | **Ruinous Swing** – Defeating a unit restores 20 STM and the wearer’s next attack deals +25% damage. |
| **Durandal** | Sword | A blade that has never been broken in battle. | Swordsman line | 42 | **Edge of Honor** – While HP is above 70%: +20% damage. Bonus: +10% Crit Rate. |
| **Longinus** | Polearm | A spear said to have pierced a god. | Lancer line | 42 | **Piercing Judgment** – Attacks ignore 40% of the target’s Evasion and deal +25% damage vs targets 2+ tiles away. |
| **Vajra Fists** | Knuckles | Thunder-forged gauntlets of a legendary ascetic. | Monk line | 38 | **Thunder Palm** – Basic attacks restore +8 STM and have a 20% Shock chance. |
| **Nightfall Edge** | Dagger | A dagger that drinks the last light of day. | Thief line | 34 | **Vanishing Strike** – After a flank attack that defeats a unit, the wearer gains stealth for 1 turn (untargetable by single-target attacks). |
| **Sagittarius** | Bow | A bow strung with starlight. | Archer line | 42 | **Starfall** – Marked targets take +20% damage from the wearer. Bonus: +15% Crit Rate vs marked targets. |
| **Gjallarhorn** | Instrument | A horn whose blast can be heard across a battlefield. | Bard line | 38 | **Call to Arms** – At the start of the wearer’s turn, allies within 2 tiles gain ATK +10% and DEF +10% for 1 turn. |
| **Staff of the Magi** | Staff | A staff that holds two elements in perfect balance. | Archmage | 42 | **Twin Conduit** – Skills of both Attuned elements cost 10% less MP and gain +10% status chance. |
| **Tome of Genesis** | Book | The first prayer, written in a language since lost. | Priest line | 38 | **Genesis** – Healing skills also cleanse 1 minor debuff and grant a barrier of 5% max HP. |
| **Liber Mortis** | Book | A book of the dead that answers its reader. | Shaman line | 38 | **Last Rites** – Dark skills heal the wearer for 15% of damage dealt; enemies under Fear take +10% damage from the wearer. |

---

## 5. Armor

### 5.1 Body armor, helmet, and shield values

Helmets are about 40% of body armor values. **Robes** trade DEF for Magic Resistance.

| Piece | Weight | Common | Rare | Epic | Unique |
|---|---|---|---|---|---|
| Body Armor | Heavy | DEF 10 / MR 0 | DEF 16 / MR 2 | DEF 24 / MR 4 | DEF 32 / MR 6 |
| Body Armor | Medium | DEF 7 / MR 2 | DEF 11 / MR 4 | DEF 17 / MR 6 | DEF 23 / MR 8 |
| Body Armor | Light | DEF 5 / MR 3 | DEF 8 / MR 5 | DEF 12 / MR 8 | DEF 16 / MR 11 |
| Body Armor | Robe | DEF 3 / MR 8 | DEF 5 / MR 13 | DEF 8 / MR 19 | DEF 11 / MR 26 |
| Helmet | Heavy | DEF 4 / MR 0 | DEF 6 / MR 1 | DEF 10 / MR 2 | DEF 13 / MR 2 |
| Helmet | Medium | DEF 3 / MR 1 | DEF 4 / MR 2 | DEF 7 / MR 2 | DEF 9 / MR 3 |
| Helmet | Light | DEF 2 / MR 1 | DEF 3 / MR 2 | DEF 5 / MR 3 | DEF 6 / MR 4 |
| Helmet | Robe | DEF 1 / MR 3 | DEF 2 / MR 5 | DEF 3 / MR 8 | DEF 4 / MR 10 |
| Shield | Heavy | DEF 6 / MR 0 | DEF 10 / MR 1 | DEF 14 / MR 2 | DEF 19 / MR 3 |
| Shield | Medium | DEF 4 / MR 1 | DEF 6 / MR 2 | DEF 10 / MR 3 | DEF 14 / MR 5 |
| Shield | Light | DEF 2 / MR 4 | DEF 3 / MR 7 | DEF 5 / MR 10 | DEF 7 / MR 14 |

A full Heavy set with Heavy Shield: DEF Common 20, Rare 32, Epic 48, Unique 64. A full Robe set (helmet and body): MR Common 11, Rare 18, Epic 27, Unique 36. Shields are available only to the Warrior, Axeman, and Swordsman lines; Priest and Shaman use books and cannot equip shields.

### 5.2 Helmets

#### Common

| Name | Weight | Flavor | Who Can Wear | Stats | Passive |
|---|---|---|---|---|---|
| **Iron Helm** | Heavy | Standard open-faced helm of the front line. | Heavy classes | DEF 4 / MR 0 | — |
| **Steel Cap** | Medium | Practical helmet used by mid-weight fighters. | Medium classes | DEF 3 / MR 1 | — |
| **Leather Hood** | Light | Simple hood that doesn’t restrict movement. | Light classes | DEF 2 / MR 1 | — |
| **Cloth Circlet** | Robe | Soft circlet worn by mages and priests. | Robe classes | DEF 1 / MR 3 | — |

#### Rare

| Name | Weight | Flavor | Who Can Wear | Stats | Passive |
|---|---|---|---|---|---|
| **Knight’s Visor** | Heavy | Full-face helm that inspires confidence. | Heavy classes | DEF 6 / MR 1 | **Steady Gaze** – +20% resistance to Fear and Blind. |
| **Ranger’s Cap** | Medium | Cap with a wide brim that aids focus. | Medium classes | DEF 4 / MR 2 | **Keen Sight** – +5% Accuracy. |
| **Shadow Hood** | Light | Hood that blends into darkness. | Light classes | DEF 3 / MR 2 | **Soft Step** – +8% Evasion while not adjacent to allies. |
| **Sage’s Circlet** | Robe | Circlet that calms the mind. | Robe classes | DEF 2 / MR 5 | **Clear Mind** – +20% resistance to Silence and Sleep. |

#### Epic

| Name | Weight | Flavor | Who Can Wear | Stats | Passive |
|---|---|---|---|---|---|
| **Dragon Helm** | Heavy | Helm forged from a dragon’s scale. | Heavy classes | DEF 10 / MR 2 | **Dragon’s Pride** – While HP is above 70%: physical damage taken −10%. |
| **Assassin’s Mask** | Light | Mask that hides the wearer’s intent. | Light classes | DEF 5 / MR 3 | **Unseen** – The first flank/rear attack each battle gains +30% Crit Rate. |
| **Archmage’s Crown** | Robe | Crown that focuses dual elemental power. | Archmage | DEF 3 / MR 8 | **Dual Focus** – +10% status chance for both Attuned elements. |

#### Unique

| Name | Weight | Flavor | Who Can Wear | Stats | Passive |
|---|---|---|---|---|---|
| **Crown of the Hollow King** | Robe | A crown of black iron that whispers of an empty throne. | Shaman line | DEF 4 / MR 10 | **Throne of Dread** – Fear applied by the wearer lasts +1 turn; Dread Aura is 10% stronger. |

### 5.3 Body Armor

#### Common

| Name | Weight | Flavor | Who Can Wear | Stats | Passive |
|---|---|---|---|---|---|
| **Iron Plate** | Heavy | Heavy plates that protect the torso. | Heavy classes | DEF 10 / MR 0 | — |
| **Chain Mail** | Medium | Flexible mail that balances protection and mobility. | Medium classes | DEF 7 / MR 2 | — |
| **Leather Armor** | Light | Soft armor favored by mobile fighters. | Light classes | DEF 5 / MR 3 | — |
| **Apprentice Robe** | Robe | Simple cloth robe for students of magic. | Robe classes | DEF 3 / MR 8 | — |

#### Rare

| Name | Weight | Flavor | Who Can Wear | Stats | Passive |
|---|---|---|---|---|---|
| **Fortress Plate** | Heavy | Reinforced plate designed for holding the line. | Heavy classes | DEF 16 / MR 2 | **Bulwark** – Adjacent to 2+ enemies: physical damage taken −5%. |
| **Scout’s Mail** | Medium | Mail designed for long marches. | Medium classes | DEF 11 / MR 4 | **Endurance** – +12 max STM. |
| **Shadow Leather** | Light | Leather treated to muffle sound. | Light classes | DEF 8 / MR 5 | **Silent Movement** – +5% Evasion. |
| **Scholar’s Robe** | Robe | Robe lined with protective runes. | Robe classes | DEF 5 / MR 13 | **Mana Weave** – +15 max MP. |

#### Epic

| Name | Weight | Flavor | Who Can Wear | Stats | Passive |
|---|---|---|---|---|---|
| **Aegis Plate** | Heavy | Legendary plate said to protect the entire squad. | Heavy classes | DEF 24 / MR 4 | **Guardian Aura** – Adjacent allies take 5% less damage. |
| **Phantom Cloak** | Light | Cloak that makes the wearer hard to pin down. | Light classes | DEF 12 / MR 8 | **Afterimage** – After taking a critical hit: +30% Evasion for 1 turn. |
| **Archmage’s Vestments** | Robe | Robe woven with dual elemental threads. | Archmage, Theurge, Warlock | DEF 8 / MR 19 | **Elemental Resonance** – Skills of the wearer’s Attuned element(s) cost 10% less MP. |

#### Unique

| Name | Weight | Flavor | Who Can Wear | Stats | Passive |
|---|---|---|---|---|---|
| **Infernal Scale Mail** | Heavy | Armor shaped from the scales of the Infernal Wyrm. | Heavy classes | DEF 32 / MR 6 | **Wyrm’s Heat** – Fire damage taken −50%; melee attackers have a 15% chance to be Burned. Bonus: +8% max HP. |

### 5.4 Shields

Shields are class locked (§3). Warriors may use every shield type; Axemen and Swordsmen may use only bucklers and small shields. No other class may equip a shield. Every shield also raises the benefit of **Guard**, which gives DEF +30% until your next turn.

#### Common

| Name | Weight | Flavor | Who Can Wear | Stats | Passive |
|---|---|---|---|---|---|
| **Iron Tower Shield** | Heavy | Broad iron shield for holding a chokepoint. | Warrior line | DEF 6 / MR 0 | — |
| **Round Buckler** | Medium | Small, quick shield for duelists. | Warrior, Axeman, or Swordsman lines | DEF 4 / MR 1 | — |
| **Prayer Buckler** | Light | Light shield engraved with simple blessings. | Warrior, Axeman, or Swordsman lines | DEF 2 / MR 4 | — |

#### Rare

| Name | Weight | Flavor | Who Can Wear | Stats | Passive |
|---|---|---|---|---|---|
| **Bulwark Shield** | Heavy | Thick shield built to be braced against. | Warrior line | DEF 10 / MR 1 | **Brace** – When Guarding, DEF +15% extra (Guard itself gives +30%). |
| **Duelist’s Kite** | Medium | Kite-shaped shield that turns blades aside. | Warrior line | DEF 6 / MR 2 | **Parry** – +8% Evasion against melee attacks. |
| **Sanctified Ward** | Light | Shield wrought with a protective hymn. | Warrior, Axeman, or Swordsman lines (small shield for Axemen and Swordsmen) | DEF 3 / MR 7 | **Warding Light** – +20% status resistance. |

#### Epic

| Name | Weight | Flavor | Who Can Wear | Stats | Passive |
|---|---|---|---|---|---|
| **Dragonscale Shield** | Heavy | Shield covered in overlapping dragon scales. | Warrior line | DEF 14 / MR 2 | **Scale Reprisal** – Melee attackers take 10% of the damage they deal back. |
| **Mirror Kite** | Medium | Polished shield that bends hostile spells. | Warrior line | DEF 10 / MR 3 | **Spell Mirror** – The first spell each battle that targets the wearer deals 50% less damage. |
| **Seraph Shield** | Light | Shield that glows with a faint halo. | Warrior line | DEF 5 / MR 10 | **Hallowed Guard** – When the wearer Guards, cleanse 1 debuff from self and adjacent allies. |

#### Unique

| Name | Weight | Flavor | Who Can Wear | Stats | Passive |
|---|---|---|---|---|---|
| **Aegis of the Warden** | Heavy | Shield carried by the keeper of the Sunken Dungeon. | Warrior line | DEF 19 / MR 3 | **Warden’s Duty** – Once per battle, a single-target attack aimed at an adjacent ally is redirected to the wearer, who takes 50% less damage from it. Bonus: +10% max HP. |

---

## 6. Accessories

Any unit equips up to **3** accessories, mixed freely from Pendant, Ring, Gloves, and Shoes. Only one copy of each named item can be equipped by a unit; stacking the same named passive is not allowed.

#### Common

| Name | Type | Flavor | Who Can Wear | Effect |
|---|---|---|---|---|
| **Copper Pendant** | Pendant | Simple pendant that offers minor protection. | Anyone | DEF +3, MR +3 |
| **Iron Ring** | Ring | Plain ring worn for luck. | Anyone | +3% Crit Rate |
| **Leather Gloves** | Gloves | Basic gloves that improve grip. | Anyone | +4% Accuracy |
| **Traveler’s Boots** | Shoes | Comfortable boots for long journeys. | Anyone | +3% Evasion |

#### Rare

| Name | Type | Flavor | Who Can Wear | Effect |
|---|---|---|---|---|
| **Pendant of Vitality** | Pendant | Pendant that strengthens the life force. | Anyone | **Vitality** – +8% max HP. |
| **Ring of Focus** | Ring | Ring that sharpens the mind. | Anyone | **Focus** – +5% Accuracy. |
| **Gloves of Power** | Gloves | Gloves that channel strength into every strike. | Physical classes | **Power** – +5% damage with physical attacks. |
| **Boots of Speed** | Shoes | Boots that lighten every step. | Anyone | **Speed** – +1 Movement for the first 2 turns of battle. |
| **Amulet of Warding** | Pendant | Amulet that deflects hostile magic. | Anyone | **Warding** – MR +8. |
| **Ring of the Mage** | Ring | Ring that stores residual mana. | Mages, Priest, Shaman | **Mana Reservoir** – +15 max MP. |
| **Thief’s Gloves** | Gloves | Gloves that make light fingers lighter. | Thief line | **Nimble Fingers** – +10% Steal success rate. |

#### Epic

| Name | Type | Flavor | Who Can Wear | Effect |
|---|---|---|---|---|
| **Hermes Sandals** | Shoes | Legendary sandals that grant unmatched speed. | Anyone | **Fleet** – +1 Movement permanently and +5% Evasion. |
| **Dragonheart Pendant** | Pendant | Pendant containing a fragment of dragon’s heart. | Anyone | **Dragonheart** – Once per battle, when reduced below 25% HP: ATK +20% and DEF +20% for 2 turns. |
| **Ring of the Archmage** | Ring | Ring that amplifies dual elemental power. | Archmage | **Convergence** – Twin Surge and Elemental Convergence deal +10% damage. |
| **Gauntlets of the Titan** | Gloves | Massive gauntlets that turn every hit into a quake. | Heavy physical classes | **Titan’s Grip** – Basic attacks have a 10% chance to Stun (follows hard-disable immunity). |
| **Boots of the Shadow** | Shoes | Boots that leave no footprints. | Thief line | **Shadow Step** – After using Vanish or a flank attack: +30% Evasion until your next turn. |
| **Holy Relic** | Pendant | Sacred relic that radiates protective light. | Priest line, Light path | **Divine Protection** – Adjacent allies gain +10% status resistance. |
| **Cursed Talisman** | Pendant | Dark talisman that feeds on fear. | Shaman line, Dark path | **Dread Feed** – When an enemy under Fear is defeated: restore 10% max HP and 10 MP. |

#### Unique

| Name | Type | Flavor | Who Can Wear | Effect |
|---|---|---|---|---|
| **Phoenix Heart** | Pendant | A pendant holding a living ember of the phoenix. | Anyone | **Rebirth** – Once per battle, when the wearer would be reduced to 0 HP, they instead survive with 30% HP (skips Death Countdown). |

**Movement cap:** Hermes Sandals, Boots of Speed, Beastkin, Wind Mage, and Sylphid Staff can all give Movement. Total bonus Movement from all sources cannot exceed +2.

---

## 7. Consumables

### 7.1 Item rules **[PROPOSED]**

- Using an item is your **main action** (Attack / Skill / Item / Guard).
- Items target **self or an adjacent ally**. Thrown items target a tile within **range 3**.
- **Field Medic** (General skill): potions gain +30% potency and can be used on adjacent allies (otherwise potions are self or adjacent).
- **Battle pouch:** the deployed squad shares a pouch of **3 consumable slots per deployed unit** (a stack counts as one slot). Merchant bonuses increase it.
- Cleansing a **hard disable** with an item starts the same 2-turn immunity as the status ending naturally. A disabled unit cannot use items, so an ally must.
- Revive items work only while the target is in **Death Countdown**. Miracle (Priest) can revive after the Countdown ends. The Countdown starts at **4** and drops by 1 at the end of each Enemy Phase, giving 3 turns to revive (`Battle_System.md` §10).
- Percent values are % of the target's max. Throwable damage is flat and does not use unit stats (it gives non-casters elemental reach).

### 7.2 Healing and recovery

| Name | Effect | Rarity | Notes |
|---|---|---|---|
| Herb | Restores 20% max HP | Common | Basic field medicine. |
| Potion | Restores 35% max HP | Common | Standard healing brew. |
| Hi-Potion | Restores 60% max HP | Rare | Concentrated healing. |
| Mega Potion | Restores 100% max HP | Epic | Extremely potent elixir. |
| Ether | Restores 15% max MP | Common | Basic mana crystal dust. |
| Hi-Ether | Restores 35% max MP | Rare | Refined mana essence. |
| Elixir | Restores 100% HP and MP | Epic | Legendary panacea. |
| Stamina Draft | Restores 40% max STM | Common | Energy tonic. |
| Adrenaline Shot | Restores 100% STM; ATK +15% for 3 turns | Rare | Combat stimulant. |

### 7.3 Status cleansing

Herbalists craft most of these. Each cleanse covers specific statuses, so the Herbalist has a lot to make.

| Name | Removes | Rarity | Notes |
|---|---|---|---|
| Antidote | Poison | Common | Neutralizes toxins. |
| Echo Herb | Silence | Common | Restores the voice. |
| Smelling Salts | Sleep, Stun, Paralysis | Common | Sharp stimulant. Starts same-status immunity. |
| Eye Drops | Blind | Common | Clears vision. |
| Bandage | Bleed (all stacks) and restores 5% max HP | Common | Clean linen and herbs. |
| Cooling Salve | Burn | Common | Soothes scorched skin. |
| Warming Salve | Chill, Freeze | Common | Restores body heat. Starts Freeze immunity if it removes Freeze. |
| Calming Incense | Fear | Rare | Steadies the nerves. |
| Remedy | Up to 3 negative statuses (your choice) | Rare | Broad-spectrum cure. |
| Panacea | All negative statuses | Epic | Ultimate cleanser. |

### 7.4 Temporary buffs

| Name | Effect | Rarity | Notes |
|---|---|---|---|
| Power Drink | ATK +20% for 3 turns | Rare | Strength tonic. |
| Guard Tonic | DEF +20% for 3 turns | Rare | Hardening draft. |
| Focus Powder | Accuracy +15% and Crit Rate +10% for 3 turns | Rare | Sharpens the senses. |
| Speed Dust | Movement +1 for 2 turns (counts toward cap) | Rare | Lightens the body. |
| Magic Ampoule | MAG +20% for 3 turns | Rare | Amplifies mana flow. |
| Barrier Crystal | Barrier of 25% max HP for 3 turns | Epic | Protective crystal. |

### 7.5 Offensive and utility

| Name | Effect | Rarity | Notes |
|---|---|---|---|
| Fire Bomb | 40 Fire damage, radius 1, Burn 40% | Common | Simple explosive. |
| Ice Bomb | 40 Ice damage, radius 1, Chill 40% | Common | Freezing flask. |
| Thunder Bomb | 40 Lightning damage, radius 1, Shock 40% | Common | Charged orb. |
| Smoke Bomb | Radius 1: enemy Accuracy −25% for 2 turns | Common | Escape tool. |
| Flash Powder | Radius 1: Blind 60% for 2 turns | Rare | Blinding mixture. |
| Phoenix Down | Revives an ally at 40% HP | Rare | Feather of the phoenix. |
| Phoenix Pinion | Revives an ally at 100% HP | Epic | Rare phoenix remnant. |

**Bomb scaling:** Rare bombs (future) are 70 damage, Epic are 110. Alchemists add +25% potency to bombs and potions (per the Class System).

---

## 8. Design Notes

### Equipment
- Common gear is early game and filler. Rare is a clear upgrade. Epic creates memorable moments. Unique is a story reward that can define a build.
- A Unique's stats are the top of the table but its reaction is the main draw. Players should rarely have more than one or two before the endgame.
- Shields give the Warrior line a tank-versus-damage choice; Axemen and Swordsmen can use bucklers and small shields. Priest and Shaman weapon lines are book-only and cannot equip shields.

### Consumables
- Common consumables should be abundant so players feel comfortable using them.
- Rare and Epic consumables are special and situational.
- Revive items are rare to keep death meaningful.
- The wide cleanse list gives the Herbalist a strong crafting role.

---

## 9. Open Items

| Topic | Status |
|---|---|
| Crafting and upgrade rules (+levels, material costs, success rates) | **Drafted** in `Materials_System.md` |
| How each subclass interacts with crafting | **Drafted** in `Materials_System.md` (Blacksmith: heavy shields, Carpenter: medium and light shields, Scribe: books) |
| Material sources and drop tags | **Drafted** in `Materials_System.md` and `NPC_System.md` |
| Unique item sources (which boss or quest drops each) | **Drafted** in `NPC_System.md` §9.3 |
| Death Countdown length (affects revive items) | **Drafted** in `Battle_System.md` §10 (starts at 4) |
| Attribute scaling and the calibration in §2 | **[OPEN]** (attribute pass) |
| Shop prices, crafting fees, and sell values | **Drafted** in `Economy_System.md` |

---

**End of Document**
