# Battle System

**Version:** 1.1 (draft)\
**Focus:** How a battle runs: setup, turn flow, movement and terrain, forecasting and display, facing, damage resolution, counters and follow-ups, charge spells, Guard, Death Countdown, statuses, support bonuses, objectives, and rewards.\
**Status:** The locked core from the Game Master Plan is kept. Everything else is **\[PROPOSED\]** for approval.\
**Depends on:** `Stat_System.md`, `Skill_System.md`, `Skill_Values.md`, `Equipment_and_Consumables.md`, `NPC_System.md`, `Guild_System.md`.

---

## 1. Design Rules

1. **Few rules, strong clarity.** Every rule here fits in one sentence on a tooltip.
2. **No hidden dice where one number will do.** Forecasts show hit chance, damage, and counters before the player commits.
3. **Position matters.** Facing, terrain, and adjacency reward good placement over raw stats.
4. **No forced movement, no tile conversion** (locked). Terrain is fixed for the whole battle.
5. **Death is a rescue puzzle, not a delete key** (Death Countdown, §10).
6. **Allies are never hurt by your own skills** (no friendly fire).
7. **No weapon triangle** (**\[PROPOSED\]**). Weapon types differ by range, Weapon Power, and traits, while elemental affinities provide counterplay.

### Locked core (from the Game Master Plan)

| Topic | Decision |
| --- | --- |
| Grid and turn-based | Yes |
| Turn structure | Player Phase, then Enemy Phase |
| Unit actions | Move + 1 main action (Attack, Skill, Item, Guard) |
| Speed and follow-ups | 1 basic attack follow-up when outspeeding the target on single-target attacks |
| Facing | Flank and back attacks grant bonuses |
| Terrain | Fire Emblem-style tiles, no visible height |
| Death | Death Countdown instead of instant removal |
| Charge-time spells | Cast now, resolve next turn |
| Resources | HP, STM, MP |
| Forced movement | None |
| Tile conversion | None |

---

## 2. Grid and Geometry

* **Adjacent** means the **4 orthogonal neighbors**. Diagonals are not adjacent.
* **Distance** is Manhattan distance (|dx| + |dy|). Basic melee attacks use 1 tile. Ranged basic attacks use 2–3 tiles.
* **Radius N** means every tile within distance N of the center (a diamond). Radius 1 is the center plus 4 neighbors.
* **Line N** is N tiles in a straight line from the user. **Cross** is the center plus its 4 neighbors. **Arc** is 3 tiles side by side directly in front of the user (the front tile and its two sideways neighbors).
* **Line of sight is not required.** Walls block movement, not attacks.
* **No height.** Terrain changes movement cost and defense, never reach.
* **No Zone of Control.** Units may move past enemies; they cannot pass through them.
* Allies can **pass through** allies but cannot stop on the same tile.
* **Map sizes:** Chapter 1 uses a 24 × 12 pilot map. Procedural campaign maps range from 16 × 11 to 22 × 15. Maps are **landscape**, written as width × height; see `Campaign_Structure.md` and `Terrain_Art.md` §6 for current ranges.

---

## 3. Before the Battle

1. **Choose the squad.** Up to **squad size** units (`Guild_System.md` §3.2). Wounded units cannot deploy (§10).
2. **Choose a Formation** (`Guild_System.md` §11): Vanguard, Bulwark, or Swift. A Tactician doubles it.
3. **Serve a meal** (Chef) and use consumables. Items are drawn from the battle pouch (3 slots per deployed unit).
4. **Morale applies** (`Guild_System.md` §7): Inspired +3% damage and DEF, Weary −3%.
5. **Place units** on deployment tiles. A Tactician widens the deployment zone by 2 tiles.
6. **Recon** (if completed) lifts fog and shows the enemy composition.
7. **Start.** The player normally moves first. On **ambush maps** (marked by Recon) the Enemy Phase goes first on turn 1.

---

## 4. Turn Flow

### 4.1 Phases

One **round** is a Player Phase followed by an Enemy Phase. The **turn counter** goes up by 1 at the start of every Player Phase.

* **Player Phase:** the player's units act once each, in any order. The phase ends when every unit has acted or the player ends it.
* **Enemy Phase:** enemies act in order of **SPD, highest first** (ties left to right). See `NPC_System.md` §5.

### 4.2 A unit's turn

1. **Start of turn:** the unit regains STM and MP (§4.3), Fort/Gate healing resolves (§5.1), and Fear or Shock rolls resolve (§11).
2. **Move** up to its Movement (optional).
3. **Main action** (optional): Attack, Skill, Item, Guard, or Interact (open a chest, use a door or lever).
4. **The turn ends** after the main action. A unit may Move then Wait (end the turn with no action).
5. At the end of the unit's own phase, timers tick (§4.4) and phase-end terrain effects resolve (§5.1).

Facing is automatic. Movement faces the direction of the last step, attacks face the target, and enemies face their movement or attack target. No separate facing button is required (§6).

### 4.3 Resource regeneration

* STM and MP regenerate at the **start of the unit's turn** by the amounts in `Skill_Values.md` §1.2 (Physical 18 STM and 2 MP, Support 12 and 6, Caster 8 STM and 8 MP, Path 15 and 5).
* If the unit chose **Guard or Wait on its previous turn**, that regeneration is **doubled**.
* Resources never exceed the maximum. HP does not regenerate by itself (outside Fort/Gate tiles and healing/Regen effects).

### 4.4 Timers

Everything with a duration or damage over time uses one rule:

* **Status durations, damage over time, Regen, and buffs tick at the end of the affected unit's own phase.** A status of duration N therefore lasts N of that unit's own turns, whether it was applied during that unit's phase or the other side's phase.
* **Burn** and **Poison** damage, and **Regen** healing, happen at that same moment, before the duration drops.
* **Cooldowns:** a skill with cooldown N is unavailable on your next N turns. The cooldown counter drops by 1 at the end of each of your turns **after** the turn you used it.
* **Charges:** resolve at the start of the caster's next phase (§8).

---

## 5. Movement, Terrain, and Forecasting

### 5.1 Terrain table

Movement cost is spent from the unit's Movement. Terrain combat modifiers apply to the unit **standing** on the tile. Region columns show where each terrain is most common.

| Terrain | Move cost | Effect | Common in |
| --- | --- | --- | --- |
| **Plain / Road / Floor** | 1 | None | Everywhere (tile art in `Terrain_Art.md`) |
| **Forest** | 2 | Targets in forest at 2+ tile range take −15% ranged accuracy | Whispering Forest |
| **Rough** (rocks, rubble) | 2 | DEF +10% | Dungeon, Caverns |
| **Shallow Water** | 2 | Evasion −5%. Units ending a turn here become **Wet** (3 turns) | Sunken Dungeon |
| **Ruins** (cover) | 2 | DEF +15%, Evasion +5% | Dungeon, Citadel |
| **Fort / Gate** | 1 | DEF +20%. The unit heals 10% max HP at the start of its turn | Any |
| **Mountain** | Impassable | Visual block only; no combat or defense bonus | Any, especially routes divided by mountain walls |
| **Magma** | 3 | At the end of the unit's phase: 10% max HP Fire damage and Burn chance 30%. \[FIRE\] units are immune | Ember Caverns |
| **Consecrated Ground** | 1 | At the end of the unit's phase: \[UNDEAD\] and \[DEMON\] units take 5% max HP Holy damage | Fallen Citadel |
| **Deep Water** | Impassable |  | Sunken Dungeon |
| **Wall / Cliff / Pillar** | Impassable |  | Everywhere |

### 5.2 Region Weather

The current battle weather is shown above the battlefield and is normally selected by the region:

| Region weather | Effect |
| --- | --- |
| Clear | No global modifier |
| Rain | All living units begin with Wet for 3 turns |
| Sandstorm | All attacks receive −10% Accuracy |
| Night | Vision radius is 3 tiles; attacks from 2+ tiles receive −10% Accuracy |

A map may explicitly set its own weather. Weather is saved with the battle state.

### 5.3 Movement rules

* **Movement stat** comes from class, race, and bonuses (`Stat_System.md`), capped at **+2 total bonus** from all sources.
* A unit cannot end on an occupied tile or a tile with a **fallen unit**.
* **Leaps** (Skyward Vault, Dragoon's Descent) ignore terrain cost and units but must land on an open tile.
* **Tidal Flow** (Water Mage) ignores the Shallow Water cost.
* Skills that grant bonuses on terrain, such as Water Lurker's Submerge (+30% Evasion on Shallow Water), stack with the terrain bonus.
* Terrain bonuses and Adjacent Ally bonuses count toward the **Evasion cap (60%)** before hit-chance clamping (`20–100%`).

### 5.4 Information Display & Battle Forecast

* **Hover / Move Preview:** Hovering or selecting a destination tile shows movement cost, terrain modifiers or phase-end hazards on that tile, and the unit's 4-way facing preview.
* **Enemy Inspection & Danger Zone:** Selecting an enemy shows its stats, equipped weapon/skills, active statuses, and range; toggling **Danger Zone** highlights threatened tiles across the grid.
* **Pre-Action Forecast:** Before confirming an attack or skill, the forecast displays:
  * **Damage** per hit (after offense, affinity, angle, terrain/Guard, and damage reduction), with a `×2` indicator if a basic-attack follow-up triggers (`5 STM`).
  * **Hit %** (clamped `20–100%`) and **Crit %** (`×1.5`, capped `75%`).
  * **Angle Tag** (`Front`, `Flank`, `Rear`, or `Boss Half`) plus **Counter** and **Status/Elemental Combo** indicators (`Wet` + Lightning/Ice, etc.).
* **Charge & Countdown Markers:** Active 1-turn Charge target tiles remain visible until resolution; fallen allies show their remaining Death Countdown (`4 → 0`).

---

## 6. Facing and Positioning

### 6.1 Facing

* Every unit has a **facing** in one of 4 directions.
* Facing is automatic: movement faces the direction of the last step, attacks face the target, and enemy movement or attacks face the same target.
* Players do not select facing manually; the battlefield compass and forecasts communicate the resulting position.
* Enemies use the same rule. Their AI faces the nearest player unit at the end of its turn.

### 6.2 Attack angle

The attack angle depends on where the attacker stands relative to the target's facing. Use the dominant axis between the two tiles (the larger of |dx| and |dy|); on a tie, the attacker's angle is Front.

| Angle | Meaning | Bonus (normal enemy, any player) |
| --- | --- | --- |
| **Front** | Attacker is in front of the target | None |
| **Flank** | Attacker is to the left or right | +10% damage and +5% Accuracy |
| **Rear** | Attacker is behind the target | +25% damage and +10% Crit Rate |

* Ranged attacks use the direction from attacker to target, exactly like melee.
* **Mini-bosses and bosses** use **half** the bonuses (Flank +5%, Rear +12%) and no Accuracy or Crit bonus. They are large and turn fast.
* A **Guarding** unit halves the bonuses against it (§9).
* Skill bonuses (Backstab, Shadowstep, Lethality Edge, and so on) **add to** these bonuses.
* Area and Charge skills use the angle of the **center tile** only for single-target parts; area damage uses Front.

---

## 7. Resolving an Attack

### 7.1 Sequence

For one action (Attack or Skill):

1. **Declare and pay** the cost (STM, MP, item).
2. **For each target and hit:**
   1. **Hit check:** hit chance = Accuracy − target Evasion (and terrain, angle, and stat modifiers), clamped to 20–100%. "Cannot miss" skills skip this.
   2. **Crit check:** Crit Rate (capped at 75%). A crit deals ×1.5.
   3. **Damage** (§7.2).
   4. **Barrier first,** then HP (§7.3).
   5. **Statuses** roll if the hit landed (even if a barrier absorbed the damage).
   6. **On-hit effects** (passives, gear, traits).
3. **Follow-up** (§7.4), if eligible.
4. **Counter** (§7.5), if the target survives and has an active counter effect.
5. **End-of-action effects:** Spirit Pact echo, Momentum, and similar.
6. **Defeat check:** any unit at 0 HP falls (§10); enemies are removed.

If two effects trigger at the same time, the **attacker's** goes first, then the defender's.

### 7.2 Damage pipeline

`Damage = Skill Power % × Offense × (1 + Σ bonus %) × affinity × angle × crit × 100 ÷ (100 + DEF or MR)`

| Step | Detail |
| --- | --- |
| **Offense** | Derived stat plus matching Weapon Power (`Stat_System.md`); a Warrior pairing a Greatsword with a shield uses `×0.85` Weapon Power (`Game_Master_Plan.md` §7) |
| **Σ bonus %** | All additive "+X% damage" effects: passives, gear, traits, buffs, Formation, morale. Added together, not multiplied |
| **Affinity** | Weakness ×1.25, Resist ×0.75, Holy vs Undead ×1.5 (`NPC_System.md` §3) |
| **Angle** | Flank ×1.10, Rear ×1.25 (§6) |
| **Crit** | ×1.5 |
| **DEF or MR** | Physical uses DEF, magic uses MR. Terrain and Guard modify DEF first |
| **Damage reduction** | Then reduced by additive "−X% damage taken" effects, capped at 40% |
| **Minimum** | Every hit deals at least 1 damage |

**Example.** A Level 10 Warrior with a Rare Greatsword (ATK 34 + WP 23 = Offense 57) uses Heavy Cleave (150%) on a standard Level 10 enemy (DEF 34.5) from the flank: 57 × 1.5 × 1.10 = 94 before defense, then × 100 ÷ 134.5 = **70 damage** on a hit. The Warrior's hit chance is about 84% − 5% = 79%.

### 7.3 Barriers, healing, and overheal

* **Barriers** absorb damage before HP. A hit that is fully absorbed still applies its statuses.
* **Healing** cannot crit and cannot exceed max HP. Healing skills do **not** work on a unit in Death Countdown; only revives do.
* **Regen** and **life drain** healing follow the same cap.

### 7.4 Follow-up attacks (locked, with values)

* A **basic attack** on a single target triggers one **follow-up** if the attacker's SPD is **at least 5 higher** than the target's.
* The follow-up costs **5 STM** (it does not happen if STM is short), uses full basic-attack Power, rolls its own hit and crit, and happens immediately after the first attack if the target is alive.
* **Skills never follow up.** A follow-up does not trigger a counter by itself; counters resolve once after the whole action.
* Enemies use the same rule.

### 7.5 Counterattacks

There is **no automatic counterattack**. Counters exist only as a skill, stance, or gear effect. Rules for every counter:

| Rule | Detail |
| --- | --- |
| **Trigger** | A **melee attack** (adjacent attacker) hits or targets the unit. Spells, ranged attacks, and area effects do not trigger melee counters |
| **Exceptions** | **Intercept** (Archer) triggers when an adjacent **ally** is attacked, and fires a ranged counter |
| **Power** | As written on the effect (usually 100% of a basic attack) |
| **Cost** | Free. No STM or MP |
| **Limit** | One counter per attacker action; counters never trigger more counters |
| **Condition** | The defender must survive the attack and not be disabled (Stun, Sleep, Paralysis, Freeze) |
| **Shock** | A Shocked defender has a 30% chance for the counter to fail |
| **Can crit** | Yes. Counters roll hit and crit normally |
| **"Cannot be countered"** | Flash Draw and effects marked so skip this step |

Counters resolve **once after the whole action**, as shown in §7.1.

---

## 8. Charge Spells

Heavy capstones with **Charge: 1 Turn** work like this:

1. **Cast:** the caster chooses a **target tile or area** and pays the cost. The area is **marked and visible to everyone** (friendly and enemy). The caster is now **Charging**.
2. **Charging:** the caster cannot move or act on its remaining turn. It can still take damage and be healed.
3. **Resolve:** at the **start of the caster's next phase**, before any other unit acts, the effect **hits whatever is in the marked area at that moment**. Units can step out of the area.
4. **Interrupt:** Stun, Silence (for MP skills), Sleep, Paralysis, Freeze, or the caster falling to 0 HP **cancels** the charge. The cost is lost and the cooldown still starts.
5. **Enemy charges** (bosses and elites) use the same rules and show the marked tiles during the Player Phase, so the player can dodge.
6. Charge area skills **never harm allies**.

---

## 9. Guard and Wait

| Action | Effect |
| --- | --- |
| **Guard** | The unit's main action. **DEF +30% and MR +15% until its next turn**, flank and rear bonuses against it are **halved**, and next turn's STM and MP regeneration is **doubled** |
| **Wait** | Ends the unit's turn without an action. Next turn's regeneration is **doubled** |

Guard and Wait do not trigger Spirit Pact echoes or End-of-action effects that need a skill.

---

## 10. Death Countdown

This resolves the open **Death Countdown** item.

### 10.1 What happens at 0 HP

* A **player unit** at 0 HP **falls** and starts a **Countdown of 4**. It stays on its tile as a **fallen marker**: enemies ignore it, allies can pass through but not stop there, and it blocks enemy movement.
* Its statuses and buffs are removed. It takes no actions.
* At the **end of every Enemy Phase** the Countdown drops by 1. At 0 the unit is **Defeated**.
* This gives the player **3 turns** to revive a fallen unit.
* **Enemies at 0 HP are defeated at once** (no Countdown). Phoenix Fledgling and Cinder Phoenix revive as written in their abilities.
* Each fall costs **−2 morale** (`Guild_System.md` §7).

### 10.2 Reviving

| Source | Effect |
| --- | --- |
| **Phoenix Down** | Revives at 40% HP |
| **Phoenix Pinion** | Revives at 100% HP |
| **Miracle** (Priest Specialist, 1/Battle) | Revives at 50% HP, **even after the Countdown has ended** this battle |
| **Phoenix Heart** (Unique) | The wearer revives itself at 30% HP the first time it would fall, skipping the Countdown |

A revived unit may act on the same phase if it has not acted. Healing skills and potions cannot revive.

### 10.3 After the Countdown ends

The unit is **Defeated** for the rest of the battle.

| Mode | Consequence |
| --- | --- |
| **Normal** (default) | The unit is **Wounded**: it cannot deploy in the **next battle**, and then recovers. Wounded units can still be sent on dispatches. **Maid / Butler:** once per camp visit, cures one Wounded unit instantly |
| **Classic** (optional) | A recruit whose Countdown ends is **lost permanently**. The player's lead is never lost permanently; it is Wounded and the battle is lost (§13) |

Wounded units still earn 50% XP. Reviving a unit before it is Defeated avoids Wounded entirely.

---

## 11. Statuses in Battle

The status list and values are in `Skill_Values.md` §1.3. These rules fix their timing:

| Rule | Detail |
| --- | --- |
| **Stacking** | A status that is applied again **refreshes** its duration. Only **Bleed** stacks (up to 6) |
| **Stat buffs and debuffs** | Different effects on the same stat **add**, up to **+50% / −50%** total. The same skill does not stack with itself |
| **Cleanse** | Removes the status and starts the same-status immunity if it was a hard disable |
| **Immunity** | After recovering from Stun, Sleep, Paralysis, or Freeze, the unit is immune to *that status* for 2 turns (locked) |
| **Shock** | At the start of its turn, a Shocked unit has a **30% chance to lose its main action** (it can still move) |
| **Fear** | At the start of its turn, a Feared unit has a **50% chance to lose its main action** |
| **Bleed** | Once per turn, if the unit **moves or acts**: 4% max HP per stack (max 6 stacks) |
| **Burn** | 5% max HP at the end of the unit's phase, 3 turns |
| **Poison** | 4% max HP at the end of the unit's phase, 4 turns; healing received −30% |
| **Stun, Paralysis, Freeze** | The unit skips its next turn entirely (no move, no action) |
| **Sleep** | The unit skips turns until it takes damage (maximum 2 turns) |
| **Silence** | Cannot use Mana skills (a Charge is interrupted) |
| **Stealth** | Untargetable by single-target attacks (area attacks still hit). Ends when the unit attacks |
| **Disabled units** | Cannot counter, cannot Guard, cannot be healed past max HP, and are always hit from the **Rear** for angle purposes |

### Combos

| Combo | Result |
| --- | --- |
| **Wet + Lightning** | +30% damage and a 75% Paralysis chance |
| **Wet + Ice** | +30% damage and a 75% Freeze chance |
| **Burn + Water** | Extinguishes Burn |
| **Wet + Fire** | Evaporates Wet |
| **Burn + Wind** | Burn spreads to 1 adjacent unit |

Combos use **status at the moment of the hit**. Standing on **Shallow Water** makes a unit Wet and therefore vulnerable to these combos.

---

## 12. Support Bonuses

This resolves the open **support bonuses** item with one simple rule.

* **Adjacent Ally:** a unit with **1 adjacent ally** gains **+3% Evasion**. With **2 or more adjacent allies** it gains **+5% Evasion** and **+3% damage dealt**.
* This applies to both sides. It rewards formations without any menus or new stats.
* Traits and gear that boost adjacency (Guardian Spirit, Pack Hunter, Aegis Plate, Divine Protection) stack on top.
* **Bond conversations and ranks** are **\[OPEN\]** and optional for later.

---

## 13. Objectives, Vision, and Ending a Battle

### 13.1 Objectives

| Objective | Win when | Used for |
| --- | --- | --- |
| **Rout** | All enemies are defeated | Standard battles |
| **Defeat Boss** | The boss is defeated | Boss and mini-boss maps |
| **Seize** | A unit ends its turn on the goal tile | Some chapter maps |
| **Survive** | The party survives N turns | Defense and ambush maps |

* There are **no escort missions** (keep it simple).
* Some maps have a **turn limit** (usually 10–15). Reaching it without winning is a loss. Completing a win objective (such as reaching a Seize tile on the final allowed turn) counts as victory before turn-limit defeat is evaluated.

### 13.2 Losing

The battle is **lost** if any of these happens:

* The **player's lead** is Defeated (Countdown reaches 0).
* **All** player units are fallen or Defeated.
* A turn limit is reached without victory.

### 13.3 Vision (fog of war)

Some maps use fog. Each player unit sees **5 tiles** around it. Enemies outside vision are hidden. **Recon** lifts fog for the next battle in that region (`Guild_System.md` §8.1).

### 13.4 Rewards (victory)

| Reward | Source |
| --- | --- |
| **Gold** | G for the region (`Economy_System.md`); boss ×3; side mission ×0.6 |
| **XP** | `Stat_System.md` §6; boss ×1.5; non-deployed units get 50% |
| **Reputation** | `Guild_System.md` §3.1 |
| **Mastery points** | +1 per school used, +2 if used 3 or more times |
| **Drops** | Materials, Blueprints, and gear from defeated enemies go straight to the inventory (`NPC_System.md` §9) |
| **Morale** | Victory +5, boss victory +10 |
| **Dispatch timers** | Every active dispatch drops by 1 |

### 13.5 Defeat

On defeat the player may **Retry** (restart the battle with no cost) or **Retreat** to camp. Retreating gives no rewards, costs **10 morale**, and still counts as a completed battle for dispatch timers.

---

## 14. Quick Reference

| Topic | Value |
| --- | --- |
| Phases | Player Phase, Enemy Phase (enemies by SPD) |
| Unit turn | Move, then 1 main action, then facing |
| Adjacent | 4 orthogonal tiles |
| Hit chance | Accuracy − Evasion, 20–100% |
| Crit | ×1.5, cap 75% |
| Flank / Rear | +10% / +25% damage (halved for bosses) |
| Follow-up | Attacker SPD ≥ target SPD + 5, basic attacks, 5 STM |
| Counters | Only from skills, stances, or gear. Melee only. One per action |
| Charge | Marked tiles, resolves at next phase start, interruptible, no friendly fire |
| Guard | DEF +30%, MR +15%, halves flank and rear, doubles next regen |
| Death Countdown | 4, drops at the end of each Enemy Phase. 3 turns to revive |
| After Countdown | Normal: Wounded (skip next battle). Classic: permadeath for recruits |
| Statuses tick | End of the unit's own phase |
| Adjacent Ally | +3% Evasion (1 ally), +5% Evasion and +3% damage (2+) |
| Weapon triangle | None |

---

## 15. Open Items

| Topic | Status |
| --- | --- |
| Difficulty modes beyond Normal and Classic (enemy stat multipliers) | **\[OPEN\]** |
| Bond conversations and ranks | **\[OPEN\]** (optional, later) |
| Which maps use fog and which objectives each chapter uses | **Drafted** in `Campaign_Structure.md` §6 |
| Exact tile layouts and deployment zones per map | Rule drafted in `Campaign_Structure.md` §3; layouts are production work |
| Mounts and companions in battle (Caretaker) | **\[OPEN\]** |
| UI forecasts, tooltips, and animation timing | **Core forecast drafted** (§5.3); fine UI/animation polish is **\[OPEN\]** |

---

**End of Document**