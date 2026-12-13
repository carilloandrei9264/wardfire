# Stat System

**Version:** 1.0 (draft)  
**Focus:** Attributes, derived stats, class growth, race modifiers, promotion bonuses, levels and XP, and the calibration that all other systems use.  
**Status:** Structure is **[PROPOSED]** for approval. Every number is a first-pass default, computed from the formulas below.  
**Used by:** `Skill_Values.md`, `Equipment_and_Consumables.md`, `NPC_System.md`, `Guild_System.md`.

---

## 1. Design Rules

1. **Seven attributes, no random growth.** Every attribute is a fixed function of class, race, and level. A level 12 Dwarf Warrior always has the same stats. This keeps balance predictable and the rules simple to read.
2. **Attributes feed derived stats by simple formulas.** No hidden multipliers beyond the class modifiers in §3.
3. **Class leans from the Class System become numbers.** "High STR, good Speed" turns into a High / Mid / Low rating per attribute.
4. **Equipment adds on top.** Weapon Power, armor DEF/MR, and passives add to the derived stats (`Equipment_and_Consumables.md`).
5. **Level cap 25. Promotion at Level 15** (locked).

---

## 2. Attributes and Derived Stats

### 2.1 Attributes

| Attribute | Meaning | Drives |
|---|---|---|
| **STR** | Physical power | ATK (Offense for weapon skills) |
| **DEX** | Precision | Accuracy, Crit Rate, and ATK for finesse weapons |
| **SPD** | Speed and reflexes | SPD (follow-ups, enemy turn order), Evasion |
| **CON** | Toughness | HP, DEF |
| **INT** | Arcane aptitude | MAG (Offense for spells), MR |
| **FTH** | Faith | Holy / Dark power, healing and barrier potency, MR |
| **CHA** | Presence | Song power (Bard), dispatch gold bonuses |

### 2.2 Derived stats **[PROPOSED]**

| Derived stat | Formula |
|---|---|
| **HP** | (30 + 4 × CON + 6 × Level) × class HP modifier |
| **ATK** | **Power weapons** (Greatsword, Axe, Polearm): 2 × STR. **Finesse weapons** (Sword, Dagger, Bow, Knuckles): STR + DEX. Plus weapon WP |
| **MAG** | 2 × INT (+ staff WP) |
| **Faith power** (Holy, Dark) | 2 × FTH (+ book WP) |
| **Charm power** (songs) | 2 × CHA (+ instrument WP) |
| **DEF** | (5 + 1.2 × CON) × class DEF modifier (+ armor DEF) |
| **MR** | 4 + 0.8 × (INT + FTH) (+ armor MR) |
| **SPD** | SPD attribute |
| **Accuracy** | 80% + 0.4% × DEX |
| **Crit Rate** | 2% + 0.2% × DEX |
| **Evasion** | 0.4% × SPD |
| **Status Resistance** | 0.4% × MR |
| **STM / MP max** | By resource pool (`Skill_System.md`): Physical 120 / 40, Support 80 / 100, Caster 50 / 130, Path 100 / 90 |
| **Movement** | Class base (§3), adjusted by race (§4) |

### 2.3 Combat formulas **[PROPOSED]**

| Rule | Formula |
|---|---|
| **Damage** | Skill Power % × Offense × 100 ÷ (100 + target DEF or MR). Offense is the matching derived stat above |
| **Hit chance** | Accuracy − target Evasion, clamped to 20–100% |
| **Crit** | Crit Rate (capped at 75%); critical hits deal ×1.5 |
| **Status chance** | Skill chance + mastery bonus + gear bonuses − target Status Resistance, clamped to 5–95%, then multiplied by the enemy rank multiplier (`NPC_System.md` §4) |
| **Healing and barriers** | Listed % of max HP × heal modifier |
| **Heal modifier** | 0.5 + FTH ÷ 40, clamped to 0.5–1.6 (replaces the earlier FTH baseline of 50) |
| **Follow-up attack** | Attacker's SPD is at least **5 higher** than the target's, on single-target attacks (`Battle_System.md` §7.4) |

The **heal modifier** gives a Level 25 Priest (FTH about 32) about 1.3, a Level 1 Priest (FTH 8) about 0.7, and a Fire Mage (FTH about 12) about 0.8. Grace of Light multiplies on top. A follow-up threshold of +5 SPD is a **[PROPOSED]** value; the full Battle Layer may adjust it.

---

## 3. Class Profiles

Each attribute has a **growth tier**:

| Tier | Level 1 value | Growth per level | Value at Level 25 |
|---|---|---|---|
| **High (H)** | 8 | +1.0 | 32 |
| **Mid (M)** | 6 | +0.6 | 20 |
| **Low (L)** | 4 | +0.3 | 11 |

Attribute at level L = Level 1 value + growth × (L − 1), plus race offset (§4), rounded to the nearest whole number.

**Class modifiers** adjust HP and DEF to match the Class System's leans (for example the Axeman's high HP and lower DEF). **Movement** is the class base.

| Class | STR | DEX | SPD | CON | INT | FTH | CHA | HP mod | DEF mod | Move | Pool |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Warrior** | H | M | L | H | L | L | L | ×1.10 | ×1.10 | 4 | Physical |
| **Axeman** | H | M | M | M | L | L | L | ×1.15 | ×0.80 | 4 | Physical |
| **Swordsman** | M | H | M | M | L | L | L | ×1.00 | ×1.00 | 5 | Physical |
| **Lancer** | H | M | M | M | L | L | L | ×1.00 | ×1.05 | 5 | Physical |
| **Monk** | M | H | H | L | L | L | L | ×1.00 | ×0.90 | 5 | Physical |
| **Thief** | M | H | H | L | L | L | L | ×0.90 | ×0.85 | 6 | Physical |
| **Archer** | M | H | M | M | L | L | L | ×0.90 | ×0.90 | 5 | Physical |
| **Bard** | L | M | M | L | M | L | H | ×0.90 | ×0.85 | 5 | Support |
| **Fire Mage** | L | M | M | M | H | L | L | ×0.85 | ×0.75 | 4 | Caster |
| **Water Mage** | L | M | L | M | H | M | L | ×0.85 | ×0.75 | 4 | Caster |
| **Earth Mage** | L | M | L | H | H | L | L | ×0.90 | ×0.85 | 4 | Caster |
| **Wind Mage** | L | M | H | L | H | L | L | ×0.85 | ×0.75 | 5 | Caster |
| **Lightning Mage** | L | M | H | L | H | L | L | ×0.85 | ×0.75 | 4 | Caster |
| **Verdant Mage** | L | M | L | M | H | M | L | ×0.85 | ×0.75 | 4 | Caster |
| **Ice Mage** | L | M | M | M | H | L | L | ×0.85 | ×0.75 | 4 | Caster |
| **Priest** | L | L | M | M | M | H | L | ×0.95 | ×0.85 | 4 | Caster |
| **Shaman** | L | M | M | L | M | H | L | ×0.90 | ×0.80 | 4 | Caster |

Notes:

- **Finesse classes** (Swordsman, Thief, Archer, Monk) use STR + DEX for ATK, so their precision stat is also their damage stat. They hit a little lighter than power fighters (about 80% at Level 25) but have more Accuracy, Crit, and Evasion.
- **Warrior** and **Axeman** both lean on STR, but Warrior is the wall (High CON, DEF ×1.10) and Axeman is the glass cannon (DEF ×0.80, HP ×1.15).
- **Thief** and **Monk** share the speed and precision core. Thief has more Movement and less DEF.
- **Water Mage and Verdant Mage** lean on FTH because they heal and barrier. **Earth Mage** is the sturdy caster. **Wind Mage and Lightning Mage** lean on SPD.
- **Bard** is balanced support with High CHA.
- **Priest** (High FTH) and **Shaman** (High FTH, offensive) use Faith power for Holy and Dark.

---

## 4. Races

Race gives fixed attribute offsets at Level 1. They carry through all levels. Human has no offsets (balanced) and gets the Versatile mastery discount instead.

| Race | Attribute offsets | Movement | Passive (see Class System) |
|---|---|---|---|
| **Human** | None | 0 | Versatile (−20% mastery points) |
| **Elf** | INT +3, DEX +2, STR −2, CON −3 | 0 | Arcane Precision |
| **Dwarf** | CON +3, STR +2, SPD −3, DEX −2 | −1 (minimum 3) | Sturdy |
| **Beastkin** | SPD +3, DEX +2, INT −3, FTH −2 | +1 (counts toward the +2 bonus cap) | Predator's Instinct |

---

## 5. Promotion Bonuses

At **Level 15** a promoted unit gains a one-time attribute boost based on its path. These are permanent and count toward all stats.

| Path | Boost | Extra growth |
|---|---|---|
| **Specialist** | +3 to each High attribute | None |
| **Elemental** (physical classes) | +4 INT, +1 to the first High attribute | INT growth becomes Mid (0.6) if it was Low |
| **Light** | +4 FTH, +1 CON | FTH growth becomes Mid if it was Low |
| **Dark** | +4 FTH, +1 SPD | FTH growth becomes Mid if it was Low |
| **Dual** (Archmage) | +3 INT, +2 SPD | None |
| **Theurge / Warlock** | +3 INT, +1 CON | None |

Physical Elemental, Light, and Dark paths therefore gain real elemental or holy power, but stay weaker than a dedicated caster at it. That matches the Skill System's "soft limit".

---

## 6. Levels and Experience

### 6.1 Experience **[PROPOSED]**

| Rule | Value |
|---|---|
| **XP to next level** | 100 + 10 × Level |
| **Total XP, Level 1 → 25** | 5,400 |
| **Battle XP (deployed unit)** | 50 + 5 × (average enemy level) |
| **Boss battle** | ×1.5 |
| **Not deployed** (idle or on a dispatch) | 50% of battle XP, so the roster stays within a few levels of the squad |
| **Training dispatch** | Units on it earn 100% instead of 50% (`Guild_System.md`) |
| **Scholar** | The best Scholar on the roster gives +5% XP to the squad; the Scholar earns +20% |

### 6.2 Pacing check

| Region | Enemy levels | Battles | XP per battle (avg) | XP earned | XP needed to cover the band |
|---|---|---|---|---|---|
| Whispering Forest | 1–7 | 12 | 70 | 840 | 810 (Lv 1 → 7) |
| Sunken Dungeon | 8–13 | 12 | 100 | 1,200 | 1,170 (Lv 7 → 13) |
| Ember Caverns | 14–19 | 12 | 130 | 1,560 | 1,530 (Lv 13 → 19) |
| Fallen Citadel | 20–25 | 12 | 160 | 1,920 | 1,890 (Lv 19 → 25) |

A unit deployed in every battle reaches **Level 15 about three battles into the Caverns** and **Level 25 near the end of the Citadel**. Boss battles (×1.5 XP) and side missions add a small surplus, and idle units catch up at 50%.

---

## 7. Reference Values by Class (Human)

Real stat blocks from the formulas, **before equipment**. Promoted values assume the Specialist path at Level 25.

| Class | Level | HP | Offense | DEF | MR | SPD | Accuracy | Crit | Evasion | Move |
|---|---|---|---|---|---|---|---|---|---|---|
| Warrior | 1 | 75 | ATK 16 | 16 | 10 | 4 | 82.4% | 3.2% | 1.6% | 4 |
|  | 15 | 229 | ATK 44 | 35 | 17 | 8 | 85.6% | 4.8% | 3.2% | 4 |
|  | 25 (promoted) | 352 | ATK 70 | 52 | 22 | 11 | 88.0% | 6.0% | 4.4% | 4 |
| Axeman | 1 | 69 | ATK 16 | 10 | 10 | 6 | 82.4% | 3.2% | 2.4% | 4 |
|  | 15 | 202 | ATK 44 | 17 | 17 | 14 | 85.6% | 4.8% | 5.6% | 4 |
|  | 25 (promoted) | 299 | ATK 70 | 23 | 22 | 20 | 88.0% | 6.0% | 8.0% | 4 |
| Swordsman | 1 | 60 | ATK 14 | 12 | 10 | 6 | 83.2% | 3.6% | 2.4% | 5 |
|  | 15 | 176 | ATK 36 | 22 | 17 | 14 | 88.8% | 6.4% | 5.6% | 5 |
|  | 25 (promoted) | 260 | ATK 55 | 29 | 22 | 20 | 94.0% | 9.0% | 8.0% | 5 |
| Lancer | 1 | 60 | ATK 16 | 13 | 10 | 6 | 82.4% | 3.2% | 2.4% | 5 |
|  | 15 | 176 | ATK 44 | 23 | 17 | 14 | 85.6% | 4.8% | 5.6% | 5 |
|  | 25 (promoted) | 260 | ATK 70 | 30 | 22 | 20 | 88.0% | 6.0% | 8.0% | 5 |
| Monk | 1 | 52 | ATK 14 | 9 | 10 | 8 | 83.2% | 3.6% | 3.2% | 5 |
|  | 15 | 152 | ATK 36 | 13 | 17 | 22 | 88.8% | 6.4% | 8.8% | 5 |
|  | 25 (promoted) | 224 | ATK 55 | 16 | 22 | 35 | 94.0% | 9.0% | 14.0% | 5 |
| Thief | 1 | 47 | ATK 14 | 8 | 10 | 8 | 83.2% | 3.6% | 3.2% | 6 |
|  | 15 | 137 | ATK 36 | 12 | 17 | 22 | 88.8% | 6.4% | 8.8% | 6 |
|  | 25 (promoted) | 202 | ATK 55 | 15 | 22 | 35 | 94.0% | 9.0% | 14.0% | 6 |
| Archer | 1 | 54 | ATK 14 | 11 | 10 | 6 | 83.2% | 3.6% | 2.4% | 5 |
|  | 15 | 158 | ATK 36 | 20 | 17 | 14 | 88.8% | 6.4% | 5.6% | 5 |
|  | 25 (promoted) | 234 | ATK 55 | 26 | 22 | 20 | 94.0% | 9.0% | 8.0% | 5 |
| Bard | 1 | 47 | Charm 16 | 8 | 12 | 6 | 82.4% | 3.2% | 2.4% | 5 |
|  | 15 | 137 | Charm 44 | 12 | 22 | 14 | 85.6% | 4.8% | 5.6% | 5 |
|  | 25 (promoted) | 202 | Charm 70 | 15 | 29 | 20 | 88.0% | 6.0% | 8.0% | 5 |
| Fire Mage | 1 | 51 | MAG 16 | 9 | 14 | 6 | 82.4% | 3.2% | 2.4% | 4 |
|  | 15 | 150 | MAG 44 | 16 | 28 | 14 | 85.6% | 4.8% | 5.6% | 4 |
|  | 25 (promoted) | 221 | MAG 70 | 22 | 41 | 20 | 88.0% | 6.0% | 8.0% | 4 |
| Water Mage | 1 | 51 | MAG 16 | 9 | 15 | 4 | 82.4% | 3.2% | 1.6% | 4 |
|  | 15 | 150 | MAG 44 | 16 | 33 | 8 | 85.6% | 4.8% | 3.2% | 4 |
|  | 25 (promoted) | 221 | MAG 70 | 22 | 48 | 11 | 88.0% | 6.0% | 4.4% | 4 |
| Earth Mage | 1 | 61 | MAG 16 | 12 | 14 | 4 | 82.4% | 3.2% | 1.6% | 4 |
|  | 15 | 187 | MAG 44 | 27 | 28 | 8 | 85.6% | 4.8% | 3.2% | 4 |
|  | 25 (promoted) | 288 | MAG 70 | 40 | 41 | 11 | 88.0% | 6.0% | 4.4% | 4 |
| Wind Mage | 1 | 44 | MAG 16 | 7 | 14 | 8 | 82.4% | 3.2% | 3.2% | 5 |
|  | 15 | 129 | MAG 44 | 11 | 28 | 22 | 85.6% | 4.8% | 8.8% | 5 |
|  | 25 (promoted) | 190 | MAG 70 | 14 | 41 | 35 | 88.0% | 6.0% | 14.0% | 5 |
| Lightning Mage | 1 | 44 | MAG 16 | 7 | 14 | 8 | 82.4% | 3.2% | 3.2% | 4 |
|  | 15 | 129 | MAG 44 | 11 | 28 | 22 | 85.6% | 4.8% | 8.8% | 4 |
|  | 25 (promoted) | 190 | MAG 70 | 14 | 41 | 35 | 88.0% | 6.0% | 14.0% | 4 |
| Verdant Mage | 1 | 51 | MAG 16 | 9 | 15 | 4 | 82.4% | 3.2% | 1.6% | 4 |
|  | 15 | 150 | MAG 44 | 16 | 33 | 8 | 85.6% | 4.8% | 3.2% | 4 |
|  | 25 (promoted) | 221 | MAG 70 | 22 | 48 | 11 | 88.0% | 6.0% | 4.4% | 4 |
| Ice Mage | 1 | 51 | MAG 16 | 9 | 14 | 6 | 82.4% | 3.2% | 2.4% | 4 |
|  | 15 | 150 | MAG 44 | 16 | 28 | 14 | 85.6% | 4.8% | 5.6% | 4 |
|  | 25 (promoted) | 221 | MAG 70 | 22 | 41 | 20 | 88.0% | 6.0% | 8.0% | 4 |
| Priest | 1 | 57 | Faith 16 | 10 | 15 | 6 | 81.6% | 2.8% | 2.4% | 4 |
|  | 15 | 167 | Faith 44 | 19 | 33 | 14 | 83.2% | 3.6% | 5.6% | 4 |
|  | 25 (promoted) | 247 | Faith 70 | 25 | 48 | 20 | 84.4% | 4.2% | 8.0% | 4 |
| Shaman | 1 | 47 | Faith 16 | 8 | 15 | 6 | 82.4% | 3.2% | 2.4% | 4 |
|  | 15 | 137 | Faith 44 | 12 | 33 | 14 | 85.6% | 4.8% | 5.6% | 4 |
|  | 25 (promoted) | 202 | Faith 70 | 15 | 48 | 20 | 88.0% | 6.0% | 8.0% | 4 |

Weapon Power adds to Offense on top of these. For example, a Level 25 Warrior with an Epic Greatsword has ATK 70 + 35 = 105 before skill power, and a Level 25 Swordsman with Masamune has ATK 55 + 30 = 85 (plus a much higher Crit Rate and Accuracy).

### 7.1 Examples with race and promotion

| Recruit | Race / Class | Lv | HP | Offense | DEF | MR | SPD | Acc / Crit / Eva | Move |
|---|---|---|---|---|---|---|---|---|---|
| Bran Ironhand | Dwarf Warrior | 3 | 110 | ATK 24 / MAG 10 | 23 | 12 | 2 | 82.0% / 3.0% / 0.8% | 3 |
| Isolde Verne | Human Swordsman | 9 | 128 | ATK 27 / MAG 12 | 18 | 14 | 11 | 86.4% / 5.2% / 4.4% | 5 |
| Sable Quickfingers | Beastkin Thief | 16 | 142 | ATK 43 / MAG 12 | 12 | 14 | 29 | 91.2% / 7.6% / 11.6% | 6 |
| Cassian Frostmere | Elf Ice Mage | 24 | 206 | ATK 18 / MAG 74 | 19 | 42 | 20 | 88.8% / 6.4% / 8.0% | 4 |

---

## 8. Equipment and Passives

- Item values (WP, DEF, MR) come from `Equipment_and_Consumables.md` and **add** to the derived stats.
- Percent bonuses from gear, passives, traits, and mastery combine **additively** and follow the caps in `Equipment_and_Consumables.md` §2 (Crit 75%, Evasion 60%, and so on).
- Equipment does not change attributes. The attribute pass does not grow from items.

---

## 9. Enemy Calibration

Enemies use a **standard enemy** that already includes typical gear, so a squad of players with matching equipment finds fair fights. The formulas replace the earlier placeholders in `NPC_System.md`.

| Stat | Reference player (Mid in everything, no gear) | Typical gear at that level | **Standard enemy** |
|---|---|---|---|
| HP | 52 + 8.4 × L | none | **50 + 8.5 × L** |
| Offense (primary stat, High growth) | 14 + 2 × L | WP about 10 + 0.8 × L | **24 + 2.8 × L** |
| DEF | 11.5 + 0.72 × L | about 8 + 0.8 × L | **19.5 + 1.5 × L** |
| MR | 12.6 + 0.96 × L | about 4 + 0.4 × L | **16.6 + 1.4 × L** |
| SPD | 6 + 0.6 × (L − 1) | none | **5.4 + 0.6 × L** |

At Level 10 a standard enemy has HP 135, Offense 52, DEF 34.5, MR 31, SPD 11.4. A Level 10 Warrior with a Rare Greatsword deals a Heavy Cleave (150%) for about 60 damage and needs about 2–3 hits on a normal enemy. A normal enemy's basic attack hits that Warrior (DEF about 60 with a Rare Heavy set) for about 32 of his roughly 175 HP.

---

## 10. Open Items

| Topic | Status |
|---|---|
| Whether any items or consumables grant permanent attribute points | **[OPEN]** (not planned) |
| Flank and rear damage bonuses | **Drafted** in `Battle_System.md` §6 |
| Counterattack rules | **Drafted** in `Battle_System.md` §7.5 |
| Difficulty modes (stat multipliers) | **[OPEN]** |
| Movement costs for terrain types | **Drafted** in `Battle_System.md` §5 |

---

**End of Document**
