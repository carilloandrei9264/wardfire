# Skill Values

**Version:** 1.0 (numeric pass)  
**Companion to:** `Skill_System.md` and `Class_System.md`  
**Status:** Numbers are **[PROPOSED]** defaults; the decisions listed above are confirmed. Every number below is a first-pass default, built from a few tier tables so it can be rebalanced by changing one constant. Nothing here overrides a **[LOCKED]** item.  
**Decisions applied:** mastery rebalanced (see Skill System §4), hard-disable immunity adopted, healing and barriers scale with FTH, hybrid weapon skills are physical unless imbued.

---

## 1. How the numbers work

Every skill is assigned a **Tier (T1–T5)**. Tier sets Stamina/Mana cost and default cooldown. Power is a percentage multiplier on the relevant offensive stat (ATK for weapon skills, MAG for spells, FTH for Holy/Dark where noted).

### 1.1 Cost and cooldown by tier

| Tier | Typical use | STM cost | MP cost | Hybrid cost (STM + MP) | Default cooldown | Power guide |
|---|---|---|---|---|---|---|
| **T1** | Signature, cheap filler | 18 | 12 | 11 + 7 | 0 (every turn) | ~100–110% |
| **T2** | Basic skills, early Advanced | 28 | 20 | 17 + 12 | 1 | ~110–140% |
| **T3** | Mid Advanced, upgraded Signatures | 38 | 30 | 23 + 18 | 2 | ~140–180% |
| **T4** | Late Advanced, strong Exclusives | 50 | 42 | 30 + 25 | 3 | ~150–220% |
| **T5** | Capstones / Techniques | 70 | 60 | 42 + 36 | 1/Battle | ~280–500% |

- **Cooldown rule:** a cooldown of *N* means the skill cannot be used on the next *N* turns of its owner. The counter decreases at the end of each of those turns, including turns skipped due to a status, after the action window, and does not decrease on the turn the skill was used. Cooldown 1 skips the owner's next turn and is ready on the following one.
- **Buffs, stances and debuffs** use cooldown = duration + 1, so a buff cannot be permanently active unless the skill says so. Imbue (3 turns on, cooldown 3) is the one deliberate exception.
- **Which pool pays:** Physical classes pay STM. Bard, all Mages, Priest, and Shaman pay MP. Path kit skills pay MP, except weapon-strike skills which are **hybrid** and pay both.
- **Charge: 1 Turn** skills pay their cost on cast, resolve at the start of next turn, and carry about 40% more power than a plain capstone to justify the delay and the interrupt risk.
- **Rank II (Specialist, Lv 15):** Signature and the three Basics get **+20% power and +10% cost (rounded up)**. The rider is generic: +15% status chance if the skill has a status; otherwise +1 tile of range or radius; otherwise +1 turn of duration.

### 1.2 Resource regeneration

Target: over an 8-turn battle a unit can spend roughly what it would use with a normal rotation, without being able to spam its best skill.

| Pool | Max STM | STM regen / turn | Max MP | MP regen / turn |
|---|---|---|---|---|
| Physical | 120 | 18 | 40 | 2 |
| Support (Bard) | 80 | 12 | 100 | 6 |
| Caster | 50 | 8 | 130 | 8 |
| Path | 100 | 15 | 90 | 5 |

- **Guard / Wait:** doubles the **next turn's** regen. Guard also gives DEF +30% and MR +15% until your next turn (`Battle_System.md` §9).
- **Basic attack:** 5 STM, 100% power. **Follow-up** attack: 5 STM, 100% power. Mages' staff strike: 5 STM, 60% power.
- **Sanity check, spendable per turn over 8 turns** (max + 8 × regen, divided by 8):

| Pool | Main resource | Spendable per turn | Equivalent |
|---|---|---|---|
| Physical | STM | 33 | one T2 plus a basic attack, or a T3 every turn |
| Support | MP | 18 | about one T2 every turn, with mana support tools |
| Caster | MP | 24 | one T2 every turn, or a T3 most turns |
| Path | STM / MP | 27 STM, 16 MP | one physical skill plus a small elemental/holy/dark skill |

### 1.3 Status and buff magnitudes

| Term in Skill System | Value used here |
|---|---|
| Minor / standard / major / huge buff | +10% / +20% / +30% / +50% |
| Weak / standard / strong debuff | −15% / −20% to −25% / −30% |
| "Low / medium / high / very high" status chance | 20–25% / 35–40% / 50–60% / 75–100% |
| "Guaranteed" | 100% |
| Crit multiplier (baseline) | ×1.5 |
| Heal (small / moderate / potent / mass) | 15% / 25% / 45% / 30% max HP |
| Barrier (light / standard / strong) | 15% / 25% / 30–35% max HP |
| Regen | 8–10% max HP per turn |

| Status | Duration | Numbers |
|---|---|---|
| **Burn** | 3 turns | 5% max HP at end of each turn |
| **Poison** | 4 turns | 4% max HP at end of each turn; healing received −30% |
| **Bleed** | 4 turns | 4% max HP per stack, once per turn if the unit moves or acts; stacks to 6 |
| **Wet** | 3 turns | Lightning and Ice damage taken +25% |
| **Shock** | 2 turns | At turn start, 30% chance to lose the main action (can still move); 30% chance to fail a counter or interrupt a Charge |
| **Chill** | 2 turns | Movement −1, Evasion −15% |
| **Blind** | 2 turns | Accuracy −40% |
| **Stun** | 1 turn | Skips next turn |
| **Silence** | 2 turns | Cannot use MP skills |
| **Sleep** | up to 2 turns | Wakes when damaged |
| **Fear** | 2 turns | 50% chance to lose the action at turn start |
| **Paralysis** (Wet + Shock) | 1 turn | Skips next turn |
| **Freeze** (Wet + Chill) | 1 turn | Skips next turn; target takes +25% physical damage |
| **Combo bonus** (Wet + Lightning / Ice) | n/a | +30% damage on the hit that triggers it; Paralysis / Freeze chance 75% |

**Hard-disable immunity, per status [LOCKED]:** hard disables are Stun, Sleep, Paralysis, and Freeze. After a unit recovers from one (expires, is cleansed, or Sleep ends from damage), it is **immune to that same status for 2 turns**. A *different* hard disable can still land, so chaining different disables is a valid lockdown strategy. Applies to player units too.

- **Lockdown math to keep in mind:** most hard disables last 1 turn, so with a 2-turn immunity, **three different hard disables can in theory loop one unit forever** (e.g. Stun, then Sleep, then Paralysis, then Stun again). In practice this costs several units' actions every round, needs Wet + Shock for Paralysis, and Sleep breaks on damage, so it is a real investment rather than a free win. If it proves too strong in testing, the first lever is lengthening the immunity to 3 turns.
- **Slice 1 policy [LOCKED FOR SLICE 1]:** keep the current separate immunity per hard-disable status and the rank-based disable decay. Track disable chains in playtests before considering a shared immunity rule.
- **Boss / sub-boss resistance** is drafted in `NPC_System.md` §4; its proposed multipliers should be tested in the vertical slice.

### 1.4 Healing and barrier scaling (FTH)

All healing, Regen, and barrier values in this document are **% of the target's max HP at baseline power**, then multiplied by the caster's heal modifier:

`Final = Listed % × heal modifier × passives`, where `heal modifier = 0.5 + FTH ÷ 40`, clamped to 0.5–1.6 (see `Stat_System.md` §2.3).

- A Level 25 Priest (FTH about 32) heals at about ×1.3. A Level 1 Priest (FTH 8) heals at about ×0.7. A Fire Mage (FTH about 12) heals at about ×0.8. Units with little FTH heal less automatically, so a Water Mage's Soothing Current is weaker than a Priest's Mend. That is intended.
- Grace of Light (+20%) multiplies on top.
- Life drain (Nosferatu, Soul Siphon, Siphon Strike) heals a % of damage dealt, not % max HP, and does not use this formula.

### 1.5 Damage type and scaling for hybrid and path skills

- **Weapon strikes are physical and scale with ATK** unless the weapon is imbued. A non-imbued Warrior, Rune Knight, or Paladin strike is physical damage.
- **Imbued attacks** (from the Imbue skill, or from an Elemental hybrid skill that imbues as part of its text) keep ATK scaling but change damage type to the Attuned element, and apply its status. This is what interacts with Wet, resistances, and elemental reactions.
- **Stand-alone elemental skills** (Elemental Bolt, Elemental Ward, songs like Elemental Verse) scale with **MAG**.
- **Light and Dark path skills:** the strike portion is ATK-scaled; bonus-vs-Undead, barriers, heals, and curses use **FTH** (Holy and Dark scale with FTH, per the Class System).
- Other elements imbue at 70% potency (power, status chance).

### 1.6 Mastery pacing (numbers from Skill System §4)

| Rank | Points | Human (−20%) | Battles to reach* | Human battles* |
|---|---|---|---|---|
| D | 10 | 8 | ~6 | ~5 |
| C | 25 | 20 | ~15 | ~12 |
| B | 45 | 36 | ~27 | ~21 |
| A | 70 | 56 | ~41 | ~33 |
| S | 100 | 80 | ~59 | ~47 |

*Assumes the unit uses that school in every battle it is deployed in, earning 1.7 points per battle (mix of +1 and +2 results). Training Dispatches add +1 each on top, so a unit that rests between battles still progresses. A campaign of roughly 50–60 deployments gets a main-school unit to S near the end, with A reachable in the late middle. Rank only grants the *right* to learn a scroll; the scroll must still be found.

---

## 2. Passive Values

### 2.1 Racial passives

| Race | Passive | Values |
|---|---|---|
| Human | Versatile | −20% mastery points (already defined in Skill System) |
| Elf | Arcane Precision | +8% Accuracy and +8% Crit Rate with spells and bows |
| Dwarf | Sturdy | −10% physical damage taken; Stun resistance +30%; +10% success/quality for Blacksmith and Miner |
| Beastkin | Predator's Instinct | +10% Crit Rate, +10% Evasion, +1 Movement |

### 2.2 Class passives

| Class | Passive | Values |
|---|---|---|
| Warrior | Ironclad | −15% physical damage taken while adjacent to 2+ enemies |
| Axeman | Momentum | +10 STM when you defeat a unit or hit 2+ units with one attack |
| Swordsman | Blade Tempo | After landing a hit, +15% Crit Rate on your next turn |
| Lancer | Polearm Reach | +20% damage vs targets 2+ tiles away |
| Monk | Flowing Ki | +8 STM on basic attack or Guard (on top of normal regen) |
| Thief | Shadowstep | +15% Evasion; +20% damage when attacking from flank or rear |
| Archer | Hawkeye | +10% Accuracy and +15% damage vs targets 2+ tiles away |
| Bard | Resonant Pulse | Adjacent allies gain +5 STM and +5 MP at the start of their turn |
| Fire Mage | Kindling | +15% Burn chance |
| Water Mage | Tidal Flow | +15% Wet chance; ignore shallow-water movement cost |
| Earth Mage | Terra Firmness | +40% resistance to Stun and Movement-reducing effects |
| Wind Mage | Zephyr | +1 Movement on turn 1; +20% Evasion vs ranged attacks |
| Lightning Mage | Conductive | +15% Shock chance; +20% damage vs Wet targets |
| Verdant Mage | Overgrowth | Verdant Regen +25% stronger; Poison lasts +1 turn |
| Ice Mage | Frostbite | +15% Chill chance; Chilled targets take +10% physical damage |
| Priest | Grace of Light | Healing and barriers +20% potency |
| Shaman | Dread Aura | Adjacent enemies: Accuracy −10% and Resistance −10% during their own turn |

---

## 3. Spirit Pact Values

Cast cost is the T4 MP cost (42), cooldown 6. The pact lasts 3 of the summoner's turns after the cast turn. After each skill the summoner uses (not Guard / Wait), the spirit echoes at **50% of that skill's power**. Echoes cannot crit or trigger further echoes or Equipment Reactions.

| Spirit | Echo status / rider values |
|---|---|
| Salamander | Splash on target and adjacent tiles; Burn 25% |
| Undine | Heals lowest-HP ally in range for 8% max HP; applies Wet to the target (60%) |
| Gnome | Nearest ally DEF +15% for 1 turn; target Stun 15% |
| Sylph | Nearest ally Movement +1 for 1 turn; target Accuracy −15% for 1 turn |
| Raiju | Bolt jumps to 1 adjacent enemy at 50%; Shock 25% |
| Dryad | Nearest ally gets Regen 5% for 2 turns; Poison 25% on target |
| Rimewolf | Chill 25% on target; nearest ally gains a barrier of 8% max HP |

Why 42 MP and an echo of 50%: if the Summon turn costs you one attack (about 140% power) and the echoes follow skills averaging about 160%, three echoes return about 240% plus riders. That is a modest, real gain for a 6-turn cooldown.

---

## 4. Base Class Skills

Column key: **Cost** is paid on use. **CD** is cooldown in turns. **Power** is % of the relevant stat. Slots follow the Skill System (Sig = Signature, B1–B3 = Basics at Lv 2/5/9, D/C/B/A/S = Advanced scroll by Mastery Rank).

### Warrior

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig | **War Cry** | 1 | 18 STM | 4 | — | Self, radius 2 | Self ATK +20% for 3 turns. Enemies within 2 tiles must target the Warrior for 3 turns. |
| B1 | **Heavy Cleave** | 2 | 28 STM | 1 | 150% | 1 tile | Single-target overhead strike. |
| B2 | **Shield Slam** | 2 | 28 STM | 2 | 90% | 1 tile | Stun 50% (1 turn). |
| B3 | **Whirlwind** | 2 | 28 STM | 1 | 100% | All adjacent | Hits every adjacent enemy. |
| D | **Sunder Armor** | 2 | 28 STM | 2 | 120% | 1 tile | DEF −20% for 2 turns. |
| C | **Taunting Roar** | 2 | 28 STM | 3 | — | Radius 2 | Nearby enemies must target the Warrior for 2 turns. |
| B | **Bastion** | 3 | 38 STM | 3 | — | Self + adjacent allies | DEF +25% for 2 turns. |
| A | **Unstoppable** | 3 | 38 STM | 4 | — | Self | Cleanse all debuffs; immune to new debuffs for 1 turn. |
| S | **Cataclysm** | 5 | 70 STM | 1/Battle | 320% | 1 tile + splash | Adjacent foes of the target take 160%. |

### Axeman

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig | **Reckless Swing** | 1 | 18 STM | — | 140% | 1 tile | Self DEF −20% for 1 turn. |
| B1 | **Hewing Arc** | 2 | 28 STM | 1 | 100% | 3 adjacent tiles (arc) | Wide frontal arc. |
| B2 | **Maim** | 2 | 28 STM | 2 | 100% | 1 tile | Movement −2 for 2 turns; Bleed 40%. |
| B3 | **Hurl Axe** | 2 | 28 STM | 1 | 110% | Range 2–3 | Thrown hand axe. |
| D | **Rend Plate** | 2 | 28 STM | 2 | 120% | 1 tile | DEF −30% for 2 turns. |
| C | **Bloodied Fury** | 2 | 28 STM | 4 | — | Self | 3 turns: ATK +1% per 1% missing HP (max +50%). |
| B | **Shoulder Charge** | 3 | 38 STM | 2 | 120–180 | Move up to 3 tiles in a line, then hit | +20% power per tile moved (max 3 tiles). |
| A | **Rampage** | 4 | 50 STM | 3 | 3×70 (210) | Adjacent | Three chops split freely among adjacent enemies. |
| S | **Executioner's Fall** | 5 | 70 STM | 1/Battle | 300% | 1 tile | Ignores 30% DEF; +50% damage vs targets under 40% HP. |

### Swordsman

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig | **Keen Edge** | 1 | 18 STM | — | 110% | 1 tile | Crit Rate +25% on this attack. |
| B1 | **Twin Fang** | 2 | 28 STM | 1 | 2×65 (130) | 1 tile | Two strikes (each rolls crit). |
| B2 | **Pommel Strike** | 2 | 28 STM | 2 | 80% | 1 tile | Stun 40% (1 turn). |
| B3 | **Iai Slash** | 2 | 28 STM | 1 | 140% | 1 tile | Accuracy +20%; +25% damage from flank/rear. |
| D | **Counter-Tempo** | 2 | 28 STM | 3 | — | Self | 1-turn stance: evading a melee hit triggers a 100% counter. |
| C | **Arterial Cut** | 3 | 38 STM | 2 | 130% | 1 tile | Crit Rate +30%; Bleed 75%. |
| B | **Mirage Step** | 3 | 38 STM | 3 | 100 + 60 | 1 tile | Afterimage adds a 60% follow-up slash. |
| A | **Nullify Guard** | 4 | 50 STM | 3 | 180% | 1 tile | Ignores Evasion and barriers. |
| S | **Four-Fold Edge** | 5 | 70 STM | 1/Battle | 4 hits: 50/65/80/105 (300) | 1 tile | Escalating slashes. |

### Lancer

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig | **Vanguard Jab** | 1 | 18 STM | — | 110% | Range 1–2 | Ignores 20% of target DEF. |
| B1 | **Crescent Sweep** | 2 | 28 STM | 1 | 100% | 2-tile line or arc | Hits all enemies in the pattern. |
| B2 | **Aegis Brace** | 2 | 28 STM | 3 | — | Self | DEF +25% and Stun immunity until next turn. |
| B3 | **Skyward Vault** | 2 | 28 STM | 2 | 120% | Leap to tile within 3, strike target within 2 | Ignores terrain and units while leaping. |
| D | **Skewer** | 2 | 28 STM | 2 | 120% | Range 1–2, pierces | Also hits the tile behind at 80%. |
| C | **Hamstring** | 3 | 38 STM | 3 | 100% | 1 tile | Movement 0 for 2 turns. |
| B | **Phalanx Breaker** | 3 | 38 STM | 3 | 140% | 3-tile line | DEF −20% for 2 turns. |
| A | **Dragoon's Descent** | 4 | 50 STM | 3 | 200% | Leap up to 4 tiles | Ignores terrain penalties. |
| S | **Mercy Stroke** | 5 | 70 STM | 1/Battle | 220 (400 vs <50% HP) | 1 tile | Finisher. |

### Monk

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig | **Inner Focus** | 1 | 18 STM | 4 | — | Self | ATK +20% and SPD +20% for 3 turns. |
| B1 | **Palm Thrust** | 2 | 28 STM | 1 | 110% | 1 tile | DEF −15% for 1 turn. |
| B2 | **Flurry of Blows** | 2 | 28 STM | 1 | 3×45 (135) | 1 tile | Three unarmed strikes. |
| B3 | **Chakra Breath** | 2 | 28 STM | 3 | Heal 20% max HP | Self | Cleanses one minor debuff. |
| D | **Meridian Strike** | 2 | 28 STM | 2 | 100% | 1 tile | Silence 40% or SPD −20% for 2 turns (random). |
| C | **Wave Fist** | 3 | 38 STM | 2 | 130% | Line 3 (ranged) | Projected ki. |
| B | **Diamond Body** | 3 | 38 STM | 4 | — | Self | 3 turns: DEF +25%, reflect 25% of melee damage taken. |
| A | **Purifying Mantra** | 3 | 38 STM | 4 | Heal 35% max HP | Self | Removes all negative statuses. |
| S | **Asura Fist** | 5 | 70 STM | 1/Battle | 320% | 1 tile | Bypasses 50% DEF. |

### Thief

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig | **Steal** | 1 | 18 STM | 1 | 60% | 1 tile | Steal gold or an unequipped item (50% base; rarer items lower it). |
| B1 | **Backstab** | 2 | 28 STM | 1 | 120% | 1 tile | Flank/rear: +40% Crit Rate and +30% damage. |
| B2 | **Dirt Toss** | 1 | 18 STM | 2 | 40% | 1 tile | Accuracy −30% for 2 turns. |
| B3 | **Smoke Vial** | 2 | 28 STM | 3 | — | Range 3, cross (radius 1) | Enemy Accuracy −25% for 2 turns. |
| D | **Sleight of Hand** | 2 | 28 STM | 2 | 50% | Range 2 | Steal chance 75%. |
| C | **Vanish** | 2 | 28 STM | 4 | — | Self | Stealth for 1 turn (untargetable by single-target attacks). |
| B | **Ambush** | 3 | 38 STM | 2 | 170% | 1 tile | +50% damage if the target has not acted this round. |
| A | **Blinding Haze** | 3 | 38 STM | 4 | — | Range 3, radius 2 | Blind 60% for 2 turns. |
| S | **Lethality** | 5 | 70 STM | 1/Battle | 200% | 1 tile (flank/rear only) | Guaranteed crit with ×3.0 multiplier (normal ×1.5). |

### Archer

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig | **Hunter's Mark** | 1 | 18 STM | 4 | — | Range 5 | 3 turns: all allies deal +20% damage to the target. |
| B1 | **Deadeye** | 2 | 28 STM | 1 | 140% | Range 2–5 | Accuracy +25%. |
| B2 | **Arrow Volley** | 2 | 28 STM | 1 | 90% | Range 2–5, cross (radius 1) | Small area. |
| B3 | **Crippling Shot** | 2 | 28 STM | 2 | 80% | Range 2–5 | Movement −2 for 1 turn. |
| D | **Longshot** | 2 | 28 STM | 1 | 130% | Range 2–7 | +2 tiles beyond normal bow range. |
| C | **Suppressing Hail** | 3 | 38 STM | 2 | 100% | Range 2–5, radius 1 | Accuracy −20% for 2 turns. |
| B | **Intercept** | 3 | 38 STM | 3 | 100 (counter) | Self, overwatch 1 turn | Counter-shot when an adjacent ally is attacked (max 2 triggers). |
| A | **Arrow Storm** | 4 | 50 STM | 3 | 160% | Range 2–5, radius 2 | Heavy area barrage. |
| S | **Sure Strike** | 5 | 70 STM | 1/Battle | 300% | Range 2–6 | Cannot miss; guaranteed crit. |

### Bard

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig | **Battle Hymn** | 1 | 12 MP | 3 | — | Radius 2 (allies) | ATK +20% for 2 turns. |
| B1 | **Dissonant Chord** | 2 | 20 MP | 1 | 110% | Range 1–3 | Silence 25% (2 turns). |
| B2 | **Soothing Ballad** | 2 | 20 MP | 3 | — | Range 3 (ally) | Regen 10% max HP/turn for 2 turns. |
| B3 | **Lullaby** | 2 | 20 MP | 3 | — | Range 3 | Sleep 50% (until damaged, max 2 turns). |
| D | **War March** | 3 | 30 MP | 4 | — | Radius 3 (allies) | ATK +15% and SPD +15% for 3 turns. |
| C | **Shatter Note** | 2 | 20 MP | 2 | 100% | Range 1–3 | Strips 1 buff; Silence 40%. |
| B | **Mana Refrain** | 3 | 30 MP | 4 | — | Radius 2 (allies, not self) | Restores 15 MP to each ally. |
| A | **Heroic Verse** | 4 | 42 MP | 4 | — | Range 3 (one ally) | All core stats +20% for 2 turns. |
| S | **Grand Finale** | 5 | 60 MP | 1/Battle | 200 +30 per active allied buff (max 5) | Radius 2 area | Max 350%. |

### Fire Mage

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig | **Cinder Bolt** | 1 | 12 MP | — | 110% | Range 4 | Burn 30%. |
| B1 | **Fireball** | 2 | 20 MP | 1 | 120% | Range 4, radius 1 | Burn 20%. |
| B2 | **Pyroclasm** | 2 | 20 MP | 2 | 110% | Line 3 | DEF −15% for 2 turns. |
| B3 | **Flashpoint** | 2 | 20 MP | 2 | 100 (+100 if Burning) | Range 4 | Consumes the target's Burn. |
| D | **Hellfire Lance** | 3 | 30 MP | 2 | 170% | Range 4 | Burn 60%. |
| C | **Cauterize** | 2 | 20 MP | 2 | 110% | Range 4 | Enemy: damage. Ally: removes Freeze/Chill. |
| B | **Inferno Ring** | 3 | 30 MP | 3 | 130% | Radius 1 around self | DEF −20% for 2 turns. |
| A | **Volcanic Burst** | 4 | 42 MP | 3 | 150% | Range 4, radius 2 | Burn 30%. |
| S | **Summon Salamander** | 4 | 42 MP | 6 | — | Self | Spirit Pact, 3 turns. See Spirit Pact table. |

### Water Mage

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig | **Hydro Jet** | 1 | 12 MP | — | 110% | Range 4 | Wet 40%. |
| B1 | **Tidal Surge** | 2 | 20 MP | 1 | 110% | Range 4, radius 1 | Wet 60%. |
| B2 | **Mist Veil** | 2 | 20 MP | 3 | Barrier 25% max HP | Self or ally, range 3 | Lasts 3 turns. |
| B3 | **Riptide** | 2 | 20 MP | 2 | 110% | Range 4 | Wet 100%; Movement −1 for 2 turns. |
| D | **Brine Piercer** | 3 | 30 MP | 2 | 170% | Range 4 | Wet 80%. |
| C | **Soothing Current** | 3 | 30 MP | 2 | Heal 30% + barrier 15% | Ally, range 4 | Barrier lasts 2 turns. |
| B | **Maelstrom** | 3 | 30 MP | 3 | 130% | Range 4, radius 1 | Wet 100%; Movement −1 for 2 turns. |
| A | **Deluge** | 4 | 42 MP | 3 | 150% | Range 4, radius 2 | Wet 100%. |
| S | **Summon Undine** | 4 | 42 MP | 6 | — | Self | Spirit Pact, 3 turns. |

### Earth Mage

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig | **Stone Shard** | 1 | 12 MP | — | 120% | Range 4 | No status; highest T1 damage. |
| B1 | **Tremor** | 2 | 20 MP | 1 | 110% | Range 3, radius 1 | Evasion −20% for 2 turns. |
| B2 | **Stone Skin** | 2 | 20 MP | 3 | — | Self or ally, range 3 | DEF +30% for 3 turns. |
| B3 | **Fissure** | 2 | 20 MP | 2 | 100% | Line 3 | Movement −1 for 2 turns. |
| D | **Crag Drop** | 3 | 30 MP | 2 | 180% | Range 4 | Stun 40%. |
| C | **Earthen Bulwark** | 3 | 30 MP | 4 | — | Self or ally, range 3 | 3 turns: DEF +40%, physical damage taken −15%. |
| B | **Quake** | 3 | 30 MP | 3 | 140% | Radius 2 around self | Grounded foes only. |
| A | **Obsidian Spire** | 4 | 42 MP | 3 | 220% | Range 4, single target | Highest single-target spell. |
| S | **Summon Gnome** | 4 | 42 MP | 6 | — | Self | Spirit Pact, 3 turns. |

### Wind Mage

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig | **Gale Cutter** | 1 | 12 MP | — | 110% | Range 4 | Accuracy +20%. |
| B1 | **Cyclone** | 2 | 20 MP | 1 | 110% | Range 4, radius 1 | Evasion −15% for 2 turns. |
| B2 | **Tailwind** | 2 | 20 MP | 3 | — | Self or ally, range 3 | SPD +20% and Movement +1 for 2 turns. |
| B3 | **Staggering Gust** | 2 | 20 MP | 2 | 90% | Range 4 | SPD −20% and Evasion −20% for 2 turns. |
| D | **Sonic Blade** | 3 | 30 MP | 2 | 160% | Range 4 | Crit Rate +30%. |
| C | **Zephyr Chorus** | 3 | 30 MP | 4 | — | Radius 3 (allies) | SPD +20% for 2 turns. |
| B | **Updraft** | 3 | 30 MP | 3 | 130% | Range 4, radius 2 | Evasion −20% for 2 turns. |
| A | **Tempest** | 4 | 42 MP | 3 | 170% | Range 4, radius 2 | Accuracy −20% for 2 turns. |
| S | **Summon Sylph** | 4 | 42 MP | 6 | — | Self | Spirit Pact, 3 turns. |

### Lightning Mage

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig | **Arc Bolt** | 1 | 12 MP | — | 100 (+50 to one adjacent enemy) | Range 4 | Jumps to 1 adjacent enemy at 50%. |
| B1 | **Static Burst** | 2 | 20 MP | 1 | 110% | Range 4, radius 1 | Shock 40%. |
| B2 | **Voltaic Ward** | 2 | 20 MP | 3 | — | Self or ally, range 3 | 3 turns: melee attackers hit the target risk Shock 35%. |
| B3 | **Bolt Line** | 2 | 20 MP | 2 | 110% | Line 3 | Hits every unit in the line. |
| D | **Overload** | 3 | 30 MP | 2 | 180% | Range 4 | Shock 60%. |
| C | **Charge Mark** | 2 | 20 MP | 3 | 60% | Range 4 | Mark for 3 turns: next Lightning hit chains to 2 more foes (consumed). |
| B | **Chain Lightning** | 3 | 30 MP | 3 | 140 (−20% per jump) | Range 4, up to 3 targets | Jumps through enemies. |
| A | **Thunderbolt Storm** | 4 | 42 MP | 4 | 150% | Range 4, radius 2 | Shock 50%. |
| S | **Summon Raiju** | 4 | 42 MP | 6 | — | Self | Spirit Pact, 3 turns. |

### Verdant Mage

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig | **Thorn Lash** | 1 | 12 MP | — | 100% | Range 3 | Poison 30%. |
| B1 | **Root Snare** | 2 | 20 MP | 2 | 60% | Range 4 | Movement 0 for 1 turn. |
| B2 | **Verdant Bloom** | 2 | 20 MP | 3 | — | Range 4 (ally) | Regen 10% max HP/turn for 3 turns. |
| B3 | **Spore Cloud** | 2 | 20 MP | 2 | 80% | Range 4, radius 1 | Poison 40%; Accuracy −15% for 2 turns. |
| D | **Venomous Barb** | 3 | 30 MP | 2 | 160% | Range 4 | Poison 100%. |
| C | **Lifebloom** | 3 | 30 MP | 2 | Heal 30% | Range 4 (ally) | Cleanses Poison. |
| B | **Strangling Vines** | 3 | 30 MP | 3 | 100% | Line 3, up to 3 enemies | Movement −2 for 2 turns. |
| A | **Wild Growth** | 4 | 42 MP | 4 | Heal 20% + Regen 8% (2 turns) | Range 4, radius 2 (allies) |  |
| S | **Summon Dryad** | 4 | 42 MP | 6 | — | Self | Spirit Pact, 3 turns. |

### Ice Mage

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig | **Frost Needle** | 1 | 12 MP | — | 105% | Range 4 | Chill 35%. |
| B1 | **Icicle Rain** | 2 | 20 MP | 1 | 110% | Range 4, radius 1 | Chill 35%. |
| B2 | **Frost Barrier** | 2 | 20 MP | 3 | Barrier 25% max HP | Self or ally, range 3 | 3 turns; attackers risk Chill 35%. |
| B3 | **Brittle Touch** | 2 | 20 MP | 1 | 110% | 1 tile | DEF −15% for 2 turns; Chill 35%. |
| D | **Glacier Spike** | 3 | 30 MP | 2 | 175% | Range 4 | Chill 60%. |
| C | **Cold Snap** | 2 | 20 MP | 2 | 110 (+60% vs Chilled) | Range 4 | Extends Chill by 1 turn. |
| B | **Deep Freeze** | 3 | 30 MP | 3 | 120% | Range 4 | Wet target: Freeze 100% (1 turn). Dry target: Chill 80%. |
| A | **Blizzard** | 4 | 42 MP | 3 | 150% | Range 4, radius 2 | Chill 60%. |
| S | **Summon Rimewolf** | 4 | 42 MP | 6 | — | Self | Spirit Pact, 3 turns. |

### Priest

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig | **Mend** | 1 | 12 MP | 1 | Heal 25% max HP | Range 3 (self or ally) |  |
| B1 | **Radiant Smite** | 2 | 20 MP | 1 | 120 (+50% vs Undead/Dark) | Range 4 | Holy. |
| B2 | **Ward of Faith** | 2 | 20 MP | 3 | — | Range 3 (ally) | DEF +20% and Magic Res +20% for 2 turns. |
| B3 | **Purify** | 2 | 20 MP | 2 | — | Range 3 (ally) | Cleanses all common status ailments. |
| D | **Divine Mend** | 3 | 30 MP | 2 | Heal 45% max HP | Range 3 | Potent single-target heal. |
| C | **Aegis Sanctuary** | 3 | 30 MP | 3 | Barrier 30% max HP | Range 3 (ally) | 3 turns; Status Resistance +30%. |
| B | **Holy Nova** | 3 | 30 MP | 3 | 140% | Range 4, radius 1 | Radiant burst. |
| A | **Mass Benediction** | 4 | 42 MP | 4 | Heal 30% max HP | Range 4, radius 2 (allies) | Removes 1 debuff each. |
| S | **Miracle** | 5 | 60 MP | 1/Battle | Revive at 50% HP | Adjacent tile | Works even after Death Countdown. 1/Battle. |

### Shaman

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig | **Hex** | 1 | 12 MP | 4 | — | Range 4 | ATK −20% and DEF −20% for 3 turns. |
| B1 | **Shadow Bolt** | 2 | 20 MP | 1 | 130% | Range 4 | Dark. |
| B2 | **Nosferatu** | 2 | 20 MP | 2 | 110% | Range 3 | Heals caster for 60% of damage dealt. |
| B3 | **Terrify** | 2 | 20 MP | 3 | — | Range 4 | Fear 60% for 2 turns. |
| D | **Void Spike** | 3 | 30 MP | 2 | 180% | Range 4 | Ignores 30% Magic Resistance. |
| C | **Wither** | 2 | 20 MP | 3 | — | Range 4 | ATK −25% and Movement −1 for 2 turns. |
| B | **Soul Siphon** | 3 | 30 MP | 2 | 140% | Range 3 | Heals caster for 80% of damage dealt; restores 8 MP. |
| A | **Nightmare Wave** | 4 | 42 MP | 4 | 110% | Range 4, radius 2 | Fear 40%. |
| S | **Blood Pact** | 5 | 60 MP | 1/Battle | — | Range 4 | 2 turns: 40% of damage the caster takes is mirrored to the linked enemy. 1/Battle. |

---

## 5. Specialist Path Skills (Lv 15–22)

Rank II rule from §1.1 applies to the upgraded Signature (shown as already upgraded) and to the three Basics.

### Knight

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig II | **Warlord's Roar** | 2 | 28 STM | 4 | — | Radius 3 | ATK +30% for 3 turns; enemies within 3 tiles must target the Knight. |
| Excl 1 | **Colossus Smash** | 4 | 50 STM | 3 | 220 (+110 splash) | 1 tile | Adjacent foes of the target take 110%. |
| Excl 2 | **Indomitable** | 5 | 70 STM | 1/Battle | — | Self | 3 turns: DEF +60%, Stun immune. |

### Berserker

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig II | **Blood Rage** | 2 | 28 STM | 4 | — | Self | 3 turns: ATK and SPD +10%, plus 0.5% per 1% missing HP (max +35%). |
| Excl 1 | **Savage Whirl** | 4 | 50 STM | 3 | 160% | All adjacent | Bleed 75%. |
| Excl 2 | **Undying Rage** | 5 | 70 STM | 1/Battle | — | Self | For 3 turns: first lethal hit leaves you at 1 HP, then ATK +50% for 2 turns. |

### Sword Saint

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig II | **Blade Trance** | 2 | 28 STM | 1 | 130% | 1 tile | Crit Rate +40%; a crit grants a free 60% follow-up slash. |
| Excl 1 | **Flash Draw** | 3 | 38 STM | 2 | 170% | 1 tile | Cannot be countered. |
| Excl 2 | **Cloudcutter** | 5 | 70 STM | 1/Battle | — | Self | 2 turns: counters every physical melee attack at 100%. |

### Dragoon

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig II | **Armor Rend** | 2 | 28 STM | 1 | 140% | Range 1–2 | Ignores 50% of target DEF. |
| Excl 1 | **Gale Sweep** | 3 | 38 STM | 2 | 140% | Cross or line 3 | Evasion −20% for 2 turns. |
| Excl 2 | **Guardian Wall** | 5 | 70 STM | 1/Battle | — | Radius 2 (allies) | 3 turns: ally DEF +30%; single-target attacks on adjacent allies redirect to the Dragoon. |

### Grandmaster

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig II | **Inner Awakening** | 2 | 28 STM | 4 | — | Self | 3 turns: ATK +20%, DEF +20%, Movement +1. |
| Excl 1 | **Shockwave Palm** | 3 | 38 STM | 3 | 140% | Radius 1 around self | Strips 1 buff from each enemy hit. |
| Excl 2 | **Nirvana** | 5 | 70 STM | 1/Battle | — | Self | Full HP and STM restore; full status cleanse. |

### Rogue

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig II | **Mug** | 2 | 28 STM | 2 | 150% | 1 tile | Guaranteed steal of an item or gold. |
| Excl 1 | **Shadow Execution** | 4 | 50 STM | 3 | 220% | 1 tile (flank/rear only) | Silence 75%. |
| Excl 2 | **Phantom Veil** | 5 | 70 STM | 1/Battle | — | Self | Untargetable for 1 turn; Evasion +50% for 2 turns. |

### Sniper

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig II | **Death Mark** | 2 | 28 STM | 4 | — | Range 6 | 3 turns: target takes +35% damage and +30% Crit Rate from all sources. |
| Excl 1 | **Rail Arrow** | 4 | 50 STM | 3 | 180% | Line 5, pierces 3 enemies |  |
| Excl 2 | **Judgment Rain** | 5 | 70 STM | 1/Battle | 300% | Range 6, radius 2 | Movement −2 and SPD −30% for 2 turns. |

### Virtuoso

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig II | **Sovereign Anthem** | 2 | 20 MP | 4 | — | Radius 4 (allies) | 3 turns: ATK +25% and Evasion +20%. |
| Excl 1 | **Requiem of Ruin** | 4 | 42 MP | 3 | 150% | Range 3, radius 2 | Silence 60%. |
| Excl 2 | **Aria of Renewal** | 5 | 60 MP | 1/Battle | — | Radius 4 (allies) | 3 turns: Regen 10% max HP/turn; cleanses 1 debuff per turn. |

### Sage

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig II | **Salvation** | 3 | 30 MP | 2 | Heal 50% + barrier 20% | Range 3 (ally) | Barrier lasts 2 turns. |
| Excl 1 | **Divine Mirror** | 3 | 30 MP | 4 | Barrier 35% max HP | Range 3 (ally) | 3 turns; reflects 50% of magic damage taken. |
| Excl 2 | **Judgment Light** | 5 | 60 MP | 1/Battle | 450% | Range 4, radius 1 | Charge: 1 Turn. Silence 75%. |

### Necromancer

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig II | **Abyssal Curse** | 3 | 30 MP | 4 | — | Range 4 | 3 turns: ATK −25%, DEF −25%, Movement −1. |
| Excl 1 | **Soul Harvest** | 4 | 42 MP | 3 | 200% | Range 3 | Heals caster 70% of damage dealt; restores 20 MP. |
| Excl 2 | **Army of the Dead** | 5 | 60 MP | 1/Battle | 350% | Range 4, radius 2 | Charge: 1 Turn. Fear 75%; Movement −2 for 2 turns. |

### Pyromancer

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig II | **Solar Flare** | 3 | 30 MP | 2 | 200% | Range 4 | Burn 100%. |
| Excl 1 | **Chain Combustion** | 4 | 42 MP | 3 | 140% | Range 4, radius 2 | Every Burning enemy hit takes remaining Burn damage ×1.5 immediately; Burn consumed. |
| Excl 2 | **Inferno Cataclysm** | 5 | 60 MP | 1/Battle | 480% | Range 4, radius 3 | Charge: 1 Turn. |

### Hydromancer

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig II | **Abyssal Jet** | 3 | 30 MP | 2 | 200% | Range 4 | Wet 100%. |
| Excl 1 | **Tidal Prison** | 4 | 42 MP | 3 | 140% | Range 4, radius 2 | Wet 100%; Movement −2 for 2 turns. |
| Excl 2 | **Tidal Wave** | 5 | 60 MP | 1/Battle | 420% | Range 4, radius 3 | Charge: 1 Turn. Wet 100%; allies in area heal 25% max HP. |

### Geomancer

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig II | **Meteorite** | 3 | 30 MP | 2 | 220% | Range 4 | Stun 60%. |
| Excl 1 | **Tectonic Shift** | 4 | 42 MP | 3 | 130% | Range 4, radius 3 | Movement −2 and DEF −25% for 2 turns. |
| Excl 2 | **Worldbreaker** | 5 | 60 MP | 1/Battle | 500% | Range 4, radius 3 | Charge: 1 Turn. Stun 60%. |

### Aeromancer

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig II | **Gale Piercer** | 3 | 30 MP | 2 | 170% | Range 4 | Cannot miss; Crit Rate +40%. |
| Excl 1 | **Hurricane** | 4 | 42 MP | 3 | 140% | Range 4, radius 2 | Blind 60% for 2 turns. |
| Excl 2 | **Eye of the Storm** | 5 | 60 MP | 1/Battle | — | Radius 4 (allies) | 3 turns: Movement +2 and Evasion +30%. |

### Stormcaller

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig II | **Thunderlord's Strike** | 3 | 30 MP | 2 | 210% | Range 4 | Shock 100%. |
| Excl 1 | **Storm Surge** | 4 | 42 MP | 3 | 150% | Range 4, radius 2, chains | Paralysis 100% on Wet targets. |
| Excl 2 | **Heaven's Wrath** | 5 | 60 MP | 1/Battle | 450 primary, 300 to every other enemy | Whole map | Charge: 1 Turn. |

### Druid

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig II | **Wrath of the Wild** | 3 | 30 MP | 2 | 210% | Range 4 | Poison 100%. |
| Excl 1 | **Entwining Grove** | 4 | 42 MP | 3 | 120% | Range 4, radius 2 | Root (Movement 0) for 1 turn; Poison 60%. |
| Excl 2 | **World Tree's Blessing** | 5 | 60 MP | 1/Battle | — | Radius 4 | Allies: heal 30%, Regen 10% for 3 turns, cleanse Poison. Enemies: Poison 100%. |

### Cryomancer

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig II | **Glacial Lance** | 3 | 30 MP | 2 | 210% | Range 4 | Chill 100%. |
| Excl 1 | **Absolute Zero** | 4 | 42 MP | 3 | 140% | Range 4, radius 2 | Chill 80%; Freeze 100% on Wet targets. |
| Excl 2 | **Eternal Winter** | 5 | 60 MP | 1/Battle | 380% | Range 4, radius 4 | Charge: 1 Turn. Chill 100% on every enemy hit. |

---

## 6. Elemental Path (Physical Classes)

Attuned element = full strength. Other elements imbue at 70% potency (power, status chance, and healing ×0.7).  
**Scaling:** see §1.5. Weapon strikes use ATK; bolts, wards and songs use MAG.

### Shared kit

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Lv 16 | **Elemental Bolt** | M2 | 20 MP | 1 | 130% | Range 4 | Attuned element; applies its status at 35%. Scales with MAG. |
| Lv 18 | **Elemental Ward** | M2 | 20 MP | 3 | Barrier 20% max HP | Self or ally, range 3 | 2 turns; +30% resistance to the Attuned element. |
| Lv 20 | **Imbue** | M1 | 12 MP | 3 | — | Self | 3 turns: weapon attacks become the Attuned element (not physical), gain +15% damage and a 25% status chance. Still scales with ATK. |

### Hybrid Signatures and Techniques

Hybrid Signatures cost 11 STM + 7 MP with cooldown 1. Hybrid Techniques cost 42 STM + 36 MP, 1/Battle.

| Slot | Skill | Class | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|---|
| Sig II | **Runic Guard** | Rune Knight | H1 | 11 STM + 7 MP | 1 | 110% | 1 tile | Physical shield strike. Self gains an Attuned ward: barrier 15% max HP for 2 turns. |
| Tech | **Rune Bulwark** | Rune Knight | H5 | 42 STM + 36 MP | 1/Battle | — | Radius 3 (allies) | 3 turns: barrier 25% max HP; attackers take 60% ATK as Attuned damage. |
| Sig II | **Elemental Cleave** | Rune Reaver | H1 | 11 STM + 7 MP | 1 | 110% | 3-tile arc | Attuned status 30%. |
| Tech | **Runic Rampage** | Rune Reaver | H5 | 42 STM + 36 MP | 1/Battle | 3×110 (330) | Adjacent | Each hit: Attuned status 50%. |
| Sig II | **Arcane Edge** | Spellblade | H1 | 11 STM + 7 MP | 1 | 130% | 1 tile | Attuned element damage; status 40%. |
| Tech | **Elemental Flurry** | Spellblade | H5 | 42 STM + 36 MP | 1/Battle | 3×110 (330) | 1 tile | Status 50% per hit. |
| Sig II | **Stormlance** | Valkyrie | H1 | 11 STM + 7 MP | 1 | 120% | Range 1–3 | Attuned status 35%. |
| Tech | **Skyward Judgment** | Valkyrie | H5 | 42 STM + 36 MP | 1/Battle | 340% | Leap up to 4 tiles, 2×2 area | Burst applies Attuned status 60%. |
| Sig II | **Elemental Palm** | Mystic | H1 | 11 STM + 7 MP | 1 | 120% | 1 tile | Accuracy +20%; Attuned status 40%. |
| Tech | **Heptad Barrage** | Mystic | H5 | 42 STM + 36 MP | 1/Battle | 7×50 (350) | 1 tile | One hit per element; Attuned at 100%, others at 70%. |
| Sig II | **Umbral Edge** | Nightblade | H1 | 11 STM + 7 MP | 1 | 110 (+30% flank/rear) | 1 tile | Attuned status 35%. |
| Tech | **Shadowflare Assassination** | Nightblade | H5 | 42 STM + 36 MP | 1/Battle | 300% | 1 tile (flank/rear only) | +100% damage if target has an elemental status; consumes it. |
| Sig II | **Elemental Arrow** | Arcane Archer | H1 | 11 STM + 7 MP | 1 | 120% | Range 2–5 | Attuned status 35%. |
| Tech | **Prismatic Volley** | Arcane Archer | H5 | 42 STM + 36 MP | 1/Battle | 300% | Range 2–5, radius 2 | Each arrow a different element; Attuned at 100%, others at 70%. |
| Sig II | **Elemental Verse** | Spellchanter | M2 | 20 MP | 3 | — | Radius 3 (allies) | 3 turns: allies' weapon attacks become the Attuned element, +15% damage, status 25% (still ATK-scaled). Song skill scales with MAG. |
| Tech | **Symphony of Elements** | Spellchanter | M5 | 60 MP | 1/Battle | — | Radius 4 (allies) | Each ally's next attack within 3 turns deals +40% as Attuned damage and applies its status at 50%. |

---

## 7. Light Path (Physical Classes)

### Shared kit

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Lv 16 | **Radiant Strike** | H2 | 17 STM + 12 MP | 1 | 140 (+50% vs Undead/Dark) | 1 tile | Holy weapon strike. |
| Lv 18 | **Blessing** | M1 | 12 MP | 3 | — | Range 2 (ally) | 2 turns: ATK +10%, DEF +10%. |
| Lv 20 | **Lay Hands** | M1 | 12 MP | 1 | Heal 12% max HP | Adjacent ally |  |

### Hybrid Signatures and Techniques

| Slot | Skill | Class | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|---|
| Sig II | **Aegis Oath** | Paladin | H1 | 11 STM + 7 MP | 1 | 110% | 1 tile | Barrier 15% max HP on self or an adjacent ally (2 turns). |
| Tech | **Vow of Sanctuary** | Paladin | H5 | 42 STM + 36 MP | 1/Battle | — | Adjacent allies | Heal 25% max HP; for 2 turns 50% of damage they take is redirected to the Paladin. |
| Sig II | **Zealous Cleave** | Crusader | H1 | 11 STM + 7 MP | 1 | 110% | 3-tile arc | Heals adjacent allies for 30% of damage dealt. |
| Tech | **Crusade** | Crusader | H5 | 42 STM + 36 MP | 1/Battle | 280% | 3-tile arc | Allies in radius 3: ATK +25% for 2 turns. |
| Sig II | **Justice Edge** | Justicar | H1 | 11 STM + 7 MP | 1 | 120 (+50% vs Undead/Dark) | 1 tile | Self barrier 8% max HP on hit. |
| Tech | **Verdict** | Justicar | H5 | 42 STM + 36 MP | 1/Battle | 350 (+100% vs enemies that attacked an ally this round) | 1 tile | Execution strike. |
| Sig II | **Lance of Faith** | Templar | H1 | 11 STM + 7 MP | 1 | 110% | Line 2 | Barrier 12% max HP on the nearest ally. |
| Tech | **Sacred Charge** | Templar | H5 | 42 STM + 36 MP | 1/Battle | 260% | Rush up to 4 tiles in a line | Hits enemies on the path; allies beside it get ATK/DEF +15% for 2 turns. |
| Sig II | **Radiant Palm** | Ascetic | H1 | 11 STM + 7 MP | 1 | 110% | 1 tile | Heals self for 35% of damage dealt. |
| Tech | **Enlightened Flow** | Ascetic | H5 | 42 STM + 36 MP | 1/Battle | — | Self | Heal 30% max HP, restore 40 STM, cleanse all debuffs, ATK +20% for 2 turns. |
| Sig II | **Binding Strike** | Inquisitor | H1 | 11 STM + 7 MP | 1 | 110 (+30% flank/rear) | 1 tile | Silence 50%. |
| Tech | **Trial by Light** | Inquisitor | H5 | 42 STM + 36 MP | 1/Battle | 260 (+60% vs marked) | 1 tile (flank/rear) | Blind and Silence 100% for 2 turns. |
| Sig II | **Judgment Shot** | Arbiter | H1 | 11 STM + 7 MP | 1 | 120 (+40% vs marked) | Range 2–5 | Holy shot. |
| Tech | **Radiant Rain** | Arbiter | H5 | 42 STM + 36 MP | 1/Battle | 280% | Range 5, radius 2 | Allies in the inner 1-tile area heal 20% max HP. |
| Sig II | **Hymn of Mending** | Cantor | M2 | 20 MP | 3 | Heal 15% + Regen 6% (2 turns) | Adjacent allies |  |
| Tech | **Choir of Dawn** | Cantor | M5 | 60 MP | 1/Battle | Heal 30% max HP | Radius 4 (allies) | Cleanses all debuffs. |

---

## 8. Dark Path (Physical Classes)

### Shared kit

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Lv 16 | **Siphon Strike** | H2 | 17 STM + 12 MP | 1 | 130% | 1 tile | Heals user for 40% of damage dealt. |
| Lv 18 | **Dread Brand** | M2 | 20 MP | 3 | — | Range 3 | DEF −20% for 2 turns. |
| Lv 20 | **Unnerve** | M2 | 20 MP | 3 | — | Radius 1 around self | Fear 40% for 2 turns. |

### Hybrid Signatures and Techniques

| Slot | Skill | Class | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|---|
| Sig II | **Soul Rend** | Death Knight | H1 | 11 STM + 7 MP | 1 | 130% | 1 tile | Heals self for 40% of damage dealt. |
| Tech | **Dread Presence** | Death Knight | H5 | 42 STM + 36 MP | 1/Battle | — | Radius 3 (enemies) | 3 turns: ATK −25%, Fear 40%. Heals 6% max HP per enemy affected. |
| Sig II | **Blood Chop** | Doomreaver | H1 | 11 STM + 7 MP | 1 | 120% | 1 tile | Bleed 75%; heals 30% of damage dealt. |
| Tech | **Harvest of Doom** | Doomreaver | H5 | 42 STM + 36 MP | 1/Battle | 280% | All adjacent | Heals 40% of damage dealt; Fear 40%. |
| Sig II | **Hexed Edge** | Dreadblade | H1 | 11 STM + 7 MP | 1 | 110% | 1 tile | DEF −15% for 2 turns; Bleed 60%. |
| Tech | **Thousand Cuts** | Dreadblade | H5 | 42 STM + 36 MP | 1/Battle | 6×55 (330) | 1 tile | Each hit stacks Bleed (max 6 stacks). |
| Sig II | **Reaping Hook** | Reaper | H1 | 11 STM + 7 MP | 1 | 110% | Range 1–2 | ATK −15% and Movement −1 for 2 turns. |
| Tech | **Grim Harvest** | Reaper | H5 | 42 STM + 36 MP | 1/Battle | 400% | 1 tile (target under 40% HP only) | Restores 25 MP. |
| Sig II | **Wrathful Palm** | Asura | H1 | 11 STM + 7 MP | 1 | 120% | 1 tile | Fear 35%. |
| Tech | **Asura's Wrath** | Asura | H5 | 42 STM + 36 MP | 1/Battle | 3×70 (210) each | All adjacent | Dark ki flurry on every adjacent enemy. |
| Sig II | **Shadow Kill** | Assassin | H1 | 11 STM + 7 MP | 1 | 110 (+60% vs targets under 50% HP) | 1 tile (flank/rear) | Execution bonus. |
| Tech | **Death's Mark** | Assassin | H5 | 42 STM + 36 MP | 1/Battle | — | Range 3 | Mark 2 turns: next flank strike deals +200% damage (consumed). |
| Sig II | **Hexing Arrow** | Hex Marksman | H1 | 11 STM + 7 MP | 1 | 110% | Range 2–5 | ATK −15% and DEF −15% for 2 turns. |
| Tech | **Curse Barrage** | Hex Marksman | H5 | 42 STM + 36 MP | 1/Battle | 250% | Range 2–5, radius 2 | Each enemy hit: ATK −20% and DEF −20% for 3 turns. |
| Sig II | **Dirge of Dread** | Dirgesinger | M2 | 20 MP | 3 | — | Range 3, radius 2 | Fear 35%; ATK −15% for 2 turns. |
| Tech | **Funeral March** | Dirgesinger | M5 | 60 MP | 1/Battle | 230% | Range 3, radius 2 | Fear 50%; Movement −1 for 2 turns. |

---

## 9. Dual Path (Archmage)

All costs use the Caster pool (MP). The second element's three Basics use the same numbers as that element's Basics in §4.

| Slot | Skill | Tier | Cost | CD | Power | Range / Area | Effect |
|---|---|---|---|---|---|---|---|
| Sig II | **Twin Surge** | 2 | 20 MP | 1 | 130% | Range 4 | Applies both elements' statuses, each at 60% of its normal chance. |
| Lv 22 | **Elemental Convergence** | 5 | 60 MP | 1/Battle | 400% | Range 4, radius 2 | Charge: 1 Turn. Both statuses at 60%; triggers elemental reactions. |

## 10. Priest / Shaman Elemental Path (Theurge, Warlock)

- Keep all Holy / Dark skills at full strength with the numbers in §4.
- The bound element's three Basics and five Advanced scrolls use the numbers in §4 with **power, status chance, and healing ×0.7**. Costs and cooldowns stay at 100%.
- Spirit Pacts and Specialist Exclusives are not available (as defined in the Skill System).

---

## 11. General Skills

Cost is paid from the unit's main pool (STM for Physical classes, MP for everyone else). Analyze is a half-cost utility (9 STM / 6 MP).

| Skill | Req Lv | Cost | CD | Power / Heal | Range / Area | Effect |
|---|---|---|---|---|---|---|
| **First Aid** | 4 | 18 STM / 12 MP | 2 | Heal 15% max HP | Self or adjacent ally | Small heal. |
| **Sharpen Focus** | 5 | 18 STM / 12 MP | 4 | — | Self | 3 turns: Accuracy +20%, Crit Rate +15%. |
| **Brace Impact** | 6 | 18 STM / 12 MP | 4 | — | Self | 2 turns: DEF +20%, Status Resistance +30%. |
| **Fleet Foot** | 7 | 18 STM / 12 MP | 3 | — | Self | Movement +1 for 2 turns. |
| **Field Medic** | 8 | Passive | — | — | Passive | Healing items +30% potency; can use potions on adjacent allies. |
| **Analyze** | 9 | 9 STM / 6 MP | — | — | Range 5 | Reveals stats, affinities, resistances, reaction gear. |
| **Second Wind** | 10 | 28 STM / 20 MP | 1/Battle | Heal 30% max HP | Self | Also restores 30 STM or 30 MP (main pool). Usable below 50% HP only. 1/Battle. |
| **Last Stand** | 12 | 28 STM / 20 MP | 1/Battle | — | Self | Usable below 30% HP: ATK +30% and DEF +30% for 2 turns. 1/Battle. |

---

## 12. Decision Log and Remaining Open Items

**Decided**

| Topic | Decision |
|---|---|
| Mastery balance | Rebalanced: capped per-battle gains, thresholds 10 / 25 / 45 / 70 / 100 (Skill System §4) |
| Hard disables | 2-turn immunity to the *same* status after recovering from it (Stun, Sleep, Paralysis, Freeze). Different disables can still chain. |
| Healing and barriers | Scale with FTH (§1.4) |
| Hybrid skills | Weapon strikes are physical (ATK) unless imbued (§1.5) |

**Still open**

- Confirm the proposed stat baselines and formulas in `Stat_System.md` through playtesting.
- Test Beastkin's +1 Movement (which counts toward the +2 movement cap) for balance.
- Revisit imbued-attack scaling if Elemental-path physical classes feel weak in playtesting.
