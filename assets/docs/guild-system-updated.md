# Guild System

**Version:** 1.1 (draft)\
**Focus:** The Guild Hall, roster and deployment, Guild Rank and Reputation, dispatches (moved here from the Economy file), the Dispatch Quest board, camp morale, settlements, and the camp role of every subclass.\
**Status:** Structure is **\[PROPOSED\]** for approval. All numbers are first-pass defaults.\
**Depends on:** `Class_System.md`, `Stat_System.md`, `Materials_System.md`, `Economy_System.md`, `NPC_System.md`.

> **Prototype implementation status (2026-12-14):** The standalone Guild Hall implements the expanded battle-timed dispatches and Dispatch Quest board, recruit progression, blueprint-gated Rare equipment and its cataloged battle passives, and settlement Standing perks/deals. The selected M4 scope is Guild-only: most campaign maps and recruit nodes, campaign transitions, and deployment of new recruits on the existing prototype maps remain deferred. The class equipment locks in `Equipment_and_Consumables.md` remain authoritative; Priest and Shaman use books only, and only Warrior, Axeman, and Swordsman can use shields (Axeman/Swordsman are limited to bucklers and small shields). See `progress/2026-12-13-m4-guild-loop.md` for the M4 handoff.

---

## 1. Design Rules

1. **Camp life matters** (design pillar). Every subclass has something to do at camp and every idle unit has value.
2. **Dispatch is a timeline of battles, not days.** A dispatch finishes after a set number of battles, never longer than 4.
3. **Nothing is ever lost.** Dispatches cannot injure or kill units. Bad luck shrinks a reward, nothing more.
4. **One progression ladder.** Guild Rank, driven by Reputation, unlocks dispatch slots, squad size, longer dispatches, and better quests. There is no second rank system.
5. **Everything is data.** Dispatch types, quest templates, and quests are table rows, so new content never needs engine work.

---

## 2. The Guild Hall

The Guild Hall is the camp between battles. It offers:

| Service | What it does |
| --- | --- |
| **Roster** | View, equip, and assign units. Check stats and traits |
| **Squad** | Choose who deploys (limited by squad size, §3) |
| **Dispatch Board** | Send idle units on dispatches and quests (§5, §6) |
| **Crafting** | Crafters make gear, consumables, meals, and brews (`Materials_System.md`) |
| **Shop** | Buy and sell using Gold (`Economy_System.md`) |
| **Training** | Training dispatches grant mastery points (§5.3) |
| **Codex** | Enemy entries unlocked by Analyze and Research (§8) |

### Unit states

| State | Meaning |
| --- | --- |
| **Deployed** | In the squad for the next battle |
| **Idle** | At camp, available for anything |
| **On dispatch** | Away for a set number of battles. Cannot deploy |
| **Wounded** | Cannot deploy in the next battle (after a unit's Death Countdown ends). Can still be sent on dispatches. See `Battle_System.md` §10 |

Units that are not deployed earn **50% of battle XP** (`Stat_System.md`), so idle and dispatched units stay close to the squad's level.

---

## 3. Guild Rank and Reputation

### 3.1 Reputation (Rep)

| Source | Rep |
| --- | --- |
| Completing a battle (story) | +10 |
| Completing a side mission | +5 |
| First defeat of a mini-boss | +40 |
| First defeat of a region boss | +150 |
| Completing a dispatch quest | Standard $15 \times \text{duration}$, Notable $25 \times \text{duration}$, Elite $40 \times \text{duration}$, Legendary $60 \times \text{duration}$ (duration in battles) |

### 3.2 Guild Rank

| Rank | Rep needed | Dispatch slots | Squad size | Dispatch lengths | Quest tiers | Quest board size |
| --- | --- | --- | --- | --- | --- | --- |
| **1** | 0 | 2 | 4 | Quick (1), Standard (2) | Standard | 5 |
| **2** | 300 | 3 | 5 | \+ Long (3) | \+ Notable | 6 |
| **3** | 800 | 4 | 6 | \+ Expedition (4) | \+ Elite | 7 |
| **4** | 1,400 | 5 | 7 | all | \+ Legendary | 8 |
| **5** | 2,100 | 5 | 8 | all | all | 9 |

Pacing: a player who completes every story battle and boss and a normal share of quests reaches Rank 2 near the end of Act I, Rank 3 midway through Act II, Rank 4 early in Act III, and Rank 5 early in Act IV (`Campaign_Structure.md` §9).

**Squad size is a \[PROPOSED\] value.** It lives here because it depends on Guild Rank; the Battle Layer can adjust it. Standard battles field about **squad size + 2** enemies.

---

## 4. Roster

* The roster holds **1 custom lead plus up to 24 recruits** (`NPC_System.md`), for **25 units total**. Because there are 24 subclasses (§10), a full roster lets the player cover every camp role with 1 slot to spare—or specialize and leave gaps. *(Note: test during the vertical slice whether 24 recruits feels like a healthy constraint or needs +2–4 slots.)*
* **Equipment, trait effects, and mastery** stay with the unit regardless of state.
* A unit on dispatch **cannot be equipped or changed** until it returns.
* Subclass passive camp bonuses use the **best single unit** of each subclass (see `Economy_System.md` §2), except dispatch bonuses, which apply per matching unit.

---

## 5. Dispatch System

*Moved from the old Economy file and expanded.*

### 5.1 Core rules

* A dispatch sends **1–3 idle units** away from camp.
* **Duration is counted in battles.** Every battle the party completes (story or side mission, win or lose) reduces each active dispatch by **1**. Camp and world-map visits do not count.
* **Maximum duration is 4 battles.** No dispatch may be longer.
* When the timer hits 0 the dispatch is **ready to collect** at the next camp visit.
* Dispatches **cannot be cancelled** once sent.
* **Dispatch slots** are set by Guild Rank (§3.2).

### 5.2 Durations

| Name | Battles | Unlocks at | Used for |
| --- | --- | --- | --- |
| **Quick** | 1 | Rank 1 | Basic gathering, Training, Performance, Recon |
| **Standard** | 2 | Rank 1 | Most dispatches. Unlocks T2 materials |
| **Long** | 3 | Rank 2 | Higher yield, Diplomacy, Research |
| **Expedition** | 4 | Rank 3 | Highest yield and best tier chances (Mining, Hunting, Foraging, Fishing) |

Longer dispatches give better **yield per battle**, but the units are away longer.

### 5.3 Dispatch catalog

| Dispatch | Best subclass | Durations | Rewards |
| --- | --- | --- | --- |
| **Mining** | Miner | 1, 2, 3, 4 | Ores, gems, crystals, shards (§5.4) |
| **Hunting** | Hunter | 1, 2, 3, 4 | Hides, sinews, parts, meat (§5.4) |
| **Foraging** | Herbalist, Scout | 1, 2, 3, 4 | Herbs, honey, mushrooms, timber, cotton (§5.4) |
| **Fishing** | Fisher | 1, 2, 3, 4 | Fish, scales, pearls, driftwood (§5.4) |
| **Training** | Any (Scholar bonus) | 1 | **+1 mastery point** to a chosen school (locked). Units earn **full** battle XP instead of 50%. With a Scholar, +20% XP |
| **Trade** | Merchant | 2 | Gold (§5.5) |
| **Performance** | Entertainer | 1, 2 | Gold (§5.5) and **+10 morale** |
| **Gambling Den** | Gambler | 2, 3 | Random Gold (§5.5) |
| **Diplomacy** | Diplomat (required) | 3 | 1 Favor with a settlement (§9) |
| **Recon** | Scout | 1, 2 | Lifts fog and reveals the next battle in a region (§8.1) |
| **Research** | Scholar | 2, 3 | Codex entries for enemy tags (§8.2) |
| **Appraisal** | Appraiser | 2 | Opens Curios (§8.3) |

**Farmer** does not need a dispatch. It produces **4 T1 materials per camp visit** (see `Materials_System.md`).

### 5.4 Gathering yield

**Base yield** assumes one unit of any class.

| Duration | Base yield | Per-battle |
| --- | --- | --- |
| 1 battle | 3 | 3.0 |
| 2 battles | 7 | 3.5 |
| 3 battles | 12 | 4.0 |
| 4 battles | 16 | 4.0 |

**Extra units:** each extra unit (up to 3 total) adds $\lceil \text{duration} \div 2 \rceil$ materials. A unit with the **matching subclass** adds another $\lceil \text{duration} \div 2 \rceil$ and improves the tier roll. Example: a 2-battle Mining dispatch with 1 Miner and 2 other units yields $7 + 1 \text{ (match)} + 2 \text{ (extra units)} = 10$.

**Tier roll (per material):**

| Duration | T1 | T2 | T3 | Notes |
| --- | --- | --- | --- | --- |
| 1 battle | 100% | 0% | 0% | Quick runs only find basics |
| 2 battles | 78% | 22% | 0% | Deep nodes unlock T2 |
| 3 battles | 68% | 30% | 2% | T3 only in regions whose boss has been defeated |
| 4 battles | 55% | 38% | 7% | At least 1 T2 guaranteed. T3 only in cleared regions |

* A matching subclass shifts **+10%** from T1 to T2 and **+2%** from T1 to T3 (T3 still needs a cleared region and 3+ battles).
* If T3 is not allowed, its chance is added to T2.
* The material is chosen from the dispatch's region pool (`Materials_System.md` §5).

### 5.5 Gold dispatches

$$
\text{Base Gold} = G \times 0.5 \times \text{duration} \times (1 + 0.1 \times \text{extra units})
$$

where $G$ is the region's battle reward (`Economy_System.md` §1.1).

| Dispatch | Modifier |
| --- | --- |
| **Trade** (Merchant) | Merchant present: $\times 1.25$ |
| **Performance** (Entertainer) | $\times 0.8$ base, plus $+10$ morale |
| **Gambling Den** (Gambler) | Base Gold times a random multiplier (below) |

CHA adds **+1% Gold per 5 CHA** of the highest-CHA unit on the dispatch (Trade, Performance, Gambling).

**Gambling Den multiplier:**

| Outcome | Multiplier | No Gambler | Gambler present |
| --- | --- | --- | --- |
| Bust | $\times 0.25$ | 40% | 30% |
| Even | $\times 1.0$ | 40% | 40% |
| Win | $\times 2.5$ | 15% | 22% |
| Jackpot | $\times 5.0$ | 5% | 8% |
| **Expected value** |  | **$\times 1.13$** | **$\times 1.43$** |

Example: a 2-battle Trade in the Sunken Dungeon ($G = 450$) with one unit pays 450 Gold (563 Gold with a Merchant).

### 5.6 Risk: Ambush

When a gathering dispatch finishes it rolls an **ambush**. On an ambush the yield is halved (rounded down) and nothing else is lost. Units are never hurt.

| Region | Base chance | +5 points per battle beyond the first |
| --- | --- | --- |
| Whispering Forest | 10% | Yes |
| Sunken Dungeon | 15% | Yes |
| Ember Caverns | 20% | Yes |
| Fallen Citadel | 25% | Yes |

A **Scout** in the party reduces the chance by **10 points** (minimum 0%). Recon, Training, and Research never roll ambush.

### 5.7 Subclass dispatch bonuses

| Subclass | Dispatch bonus |
| --- | --- |
| **Miner** | Matching bonus on Mining. +5% extra T2 chance on rare ore |
| **Fisher** | Matching bonus on Fishing. +5% chance of a Pearl or Black Pearl (if T3 allowed) |
| **Hunter** | Matching bonus on Hunting. Ambush $-5$ points on Hunting |
| **Herbalist** | Matching bonus on Foraging for herbs and mushrooms |
| **Scout** | Matching bonus on Foraging for timber and essences. $-10$ points ambush on any dispatch in the party |
| **Caretaker** | Reduces a 3- or 4-battle dispatch by 1 battle (once per dispatch, minimum 2 battles). Mounts and companions are **\[OPEN\]** |
| **Merchant / Entertainer / Gambler** | See §5.5 and `Economy_System.md` §2 |
| **Scholar** | Matching bonus on Training and Research |
| **Appraiser** | Matching bonus on Appraisal |
| **Diplomat** | Required for Diplomacy |

---

## 6. Dispatch Quests (Quest Board)

Dispatch Quests are errands posted on the Dispatch Board. They are dispatches with **fixed goals and bonus rewards**. A dispatch you send freely (§5) is always available; a quest adds structure and Reputation.

### 6.1 Quest board rules **\[PROPOSED\]**

* The board shows quests for any **unlocked region**. Board size depends on Guild Rank (§3.2).
* **Refresh & Expiry visibility:** Each posted quest displays its remaining **battles until expiry** (starts at **6 battles**). After every 2 battles, the 2 oldest unaccepted quests are replaced with new ones; any unaccepted quest reaching 0 expires. Once accepted, a quest stays until completed.
* A quest takes a **dispatch slot** and uses the units you assign.
* **Requirements** gate acceptance. They are minimum average level and, for some quests, a required subclass. A **preferred subclass** adds **+25%** (rounded up, minimum +1) to the quest's bonus rewards if present.
* Quests are **always completed**. An ambush on a gathering quest halves the base yield but never the bonus rewards or Reputation.

### 6.2 Quest tiers

| Tier | Needs Rank | Min avg level | Gold multiplier | Bonus rewards (on top of the dispatch's normal yield) | Rep |
| --- | --- | --- | --- | --- | --- |
| **Standard** | 1 | Region band low | $\times 1.0$ | 2 named T1 materials | $15 \times \text{duration}$ |
| **Notable** | 2 | Band low + 2 | $\times 1.25$ | 2 named T2 materials | $25 \times \text{duration}$ |
| **Elite** | 3 | Band low + 4 | $\times 1.5$ | 1 named T3 material (if the region's boss is defeated, otherwise 2 T2) | $40 \times \text{duration}$ |
| **Legendary** | 4 | Band low + 6 | $\times 2.0$ | 1 named T3 material, plus a Blueprint (50% Rare, 20% Epic) | $60 \times \text{duration}$ |

Gold for a quest uses the dispatch's normal Gold formula (§5.5) times the tier multiplier. Gathering quests pay **materials** instead of Gold (plus the bonus), while commerce quests pay **Gold**.

**Worked Quest Example (*Pelts for the Winter*, §6.4):**

* **Setup:** Notable Hunt Contract (2 battles, 1–3 slots, preferred: Hunter). The player sends **1 Hunter + 1 other unit** (2 units total).
* **Base Gathering Yield (§5.4):** $7 \text{ (base)} + 1 \text{ (Hunter match)} + 1 \text{ (1 extra unit)} = 9$ Hunting materials rolled from Whispering Forest's pool.
* **Bonus Reward + Preferred Subclass:** Base bonus is `Wolf Pelt ×2`. With a Hunter present (+25%, rounded up), bonus becomes `Wolf Pelt ×3`.
* **Reputation:** Notable tier ($25 \times 2 \text{ battles}) = \mathbf{+50\text{ Rep}}$.

### 6.3 Quest templates

New quests are generated from templates. A template names the dispatch, durations, slots, preferred subclass, and reward type.

| Template | Dispatch | Durations | Slots | Preferred | Reward type |
| --- | --- | --- | --- | --- | --- |
| **Ore Contract** | Mining | 1–4 | 1–3 | Miner | Region ores + bonus |
| **Hunt Contract** | Hunting | 1–4 | 1–3 | Hunter | Region parts + bonus |
| **Herb Order** | Foraging | 1–4 | 1–3 | Herbalist, Scout | Region herbs + bonus |
| **Catch of the Day** | Fishing | 1–4 | 1–3 | Fisher | Fish and finds + bonus |
| **Harvest Drive** | Farm (any 1–2 units) | 2 | 1–2 | Farmer | 8 T1 food or fiber materials + bonus |
| **Caravan Run** | Trade | 2 | 1–2 | Merchant | Gold |
| **Festival Tour** | Performance | 1–2 | 1–2 | Entertainer | Gold and +10 morale |
| **High-Stakes Table** | Gambling Den | 2–3 | 1–2 | Gambler | Random Gold |
| **Envoy Mission** | Diplomacy | 3 | 1–3 | Diplomat (required) | 1 Favor and bonus |
| **Path Survey** | Recon | 1–2 | 1–2 | Scout | Recon of the next battle |
| **Field Study** | Research | 2–3 | 1–2 | Scholar | Codex entries |
| **Sealed Crate** | Appraisal | 2 | 1–2 | Appraiser | 3 Curios to open |
| **Drill Camp** | Training | 1 | 1–3 | Any | +1 mastery point each |

### 6.4 Named quests

Working titles. Each uses a template, with specific bonus materials.

| Quest | Region | Tier | Template | Duration | Slots | Bonus reward |
| --- | --- | --- | --- | --- | --- | --- |
| **Herbalist's Request** | Whispering Forest | Standard | Herb Order | 2 | 1–2 | Field Herb ×2, Spore Cap ×2 |
| **Pelts for the Winter** | Whispering Forest | Notable | Hunt Contract | 2 | 1–3 | Wolf Pelt ×2 |
| **Heart of the Grove** | Whispering Forest | Elite | Herb Order | 3 | 1–3 | Elder Leaf ×1 |
| **The Old Grove's Secret** | Whispering Forest | Legendary | Herb Order | 4 | 2–3 | Spiritwood ×1, Blueprint |
| **Fish for the Harbor** | Sunken Dungeon | Standard | Catch of the Day | 2 | 1–2 | Fresh Fish ×2, Salt ×2 |
| **Pearl Divers** | Sunken Dungeon | Notable | Catch of the Day | 3 | 1–3 | Pearl ×2 |
| **The Drowned Archive** | Sunken Dungeon | Elite | Field Study | 3 | 1–2 | Codex: Undead and Construct, Arcane Ink ×2 |
| **Treasure of the Deep** | Sunken Dungeon | Legendary | Catch of the Day | 4 | 2–3 | Black Pearl ×1, 2 Curios |
| **Coal Run** | Ember Caverns | Standard | Ore Contract | 2 | 1–2 | Coal ×2, Sulfur ×2 |
| **Ruby Vein** | Ember Caverns | Notable | Ore Contract | 3 | 1–3 | Ruby ×2 |
| **Dragonbone Salvage** | Ember Caverns | Elite | Hunt Contract | 3 | 1–3 | Dragon Scale ×1 |
| **Wyrm's Hoard** | Ember Caverns | Legendary | Ore Contract | 4 | 2–3 | Adamantite Ore ×2, Blueprint |
| **Relic Tax** | Fallen Citadel | Standard | Caravan Run | 2 | 1–2 | Gold only |
| **Pilgrim's Gift** | Fallen Citadel | Notable | Envoy Mission | 3 | 1–2 | Sacred Ash ×2, 1 Favor |
| **Tomb Appraisal** | Fallen Citadel | Elite | Sealed Crate | 2 | 1–2 | 3 Curios, Moonstone ×1 |
| **The Hollow Treasury** | Fallen Citadel | Legendary | Sealed Crate | 2 | 1–2 | Starstone ×1, Blueprint |

---

## 7. Camp Morale

A simple party-wide value that rewards active camp upkeep.

### 7.1 Rules **\[PROPOSED\]**

* **Morale** is a number from **0 to 100**. It starts at **50**.
* At the start of a battle, morale gives a state:

| Morale | State | Effect for the whole squad |
| --- | --- | --- |
| 75–100 | **Inspired** | +5% damage dealt and +5% DEF |
| 25–74 | **Steady** | None |
| 0–24 | **Weary** | $-5\%$ damage dealt and $-5\%$ DEF |

### 7.2 Gains, losses, and decay

| Event | Morale |
| --- | --- |
| Victory (story or side mission) | +5 |
| Boss victory | +10 |
| Performance dispatch completes | +10 |
| Chef meal served for the next battle | +5 |
| Maid / Butler: each camp visit | +5 |
| Defeat | $-10$ |
| A unit enters Death Countdown | $-2$ per unit (`Battle_System.md` §10) |

**Order of operations after each battle:**

1. Apply battle result and Death Countdown gains/losses first.
2. Then apply **decay of 3 points toward 50** (so a single standard victory at 50 leaves morale at $50 + 5 - 3 = 52$, letting winning streaks build momentum toward **Inspired** while still fading if camp upkeep is neglected).

---

## 8. Support Dispatches

### 8.1 Recon (Scout)

A completed Recon on a region applies to the **next battle in that region**:

* The map is **fully revealed** (fog of war lifted on maps that have it).
* The **enemy composition** (types and numbers) is shown before deployment.
* Ambush maps are marked so the squad can avoid them.

Duration 1 reveals one battle. Duration 2 reveals the next two battles.

### 8.2 Research (Scholar) and the Codex

The **Codex** records enemy knowledge. By default, **Analyze** (General skill) reveals an enemy's affinities, resistances, and reaction gear in battle. **Research** makes that permanent:

* A Research dispatch unlocks the **full Codex entry for one enemy tag** (affinities, immunities, abilities, drops) for every enemy carrying that tag.
* Duration 2 unlocks **1 tag**. Duration 3 unlocks **2 tags**. A Scholar on the dispatch adds **+1 tag**.
* The Codex shows an enemy's drop list at the time of Research.

### 8.3 Appraisal (Appraiser) and Curios

A **Curio** is a sealed relic found as a rare extra on gathering dispatches (5% per dispatch) and on elite and mini-boss drops (5%). It sells for **100 Gold unopened** (guaranteed quick cash), or can be opened for crafting materials and Blueprints:

| Result | Opened at camp (no Appraiser) | Appraisal dispatch (Appraiser) |
| --- | --- | --- |
| Fake (sells for 15 Gold) | 30% | 5% |
| T2 material bundle (3 items) | 35% | 35% |
| T3 material (1 item) | 20% | 35% |
| Rare Blueprint | 10% | 15% |
| Epic Blueprint | 5% | 10% |

An **Appraisal** dispatch (2 battles) processes up to **3 Curios per Appraiser** on the dispatch (up to 9 Curios if 3 Appraisers are sent) and grants each Appraiser **full battle XP** during the dispatch.

---

## 9. Settlements and Standing

Each region has one **settlement** (a camp town). Standing with it is raised by **Diplomacy** dispatches (3 battles, Diplomat required) and by **Envoy Mission** quests.

| Region | Settlement |
| --- | --- |
| Whispering Forest | Hollow Brook |
| Sunken Dungeon | Tidewatch Harbor |
| Ember Caverns | Emberhold Outpost |
| Fallen Citadel | Dawnrest Chapel |

| Standing | Favors needed (total) | Perk |
| --- | --- | --- |
| **1** | 1 | $-5\%$ shop buy prices (counts toward the $-25\%$ cap) |
| **2** | 3 | +1 limited-stock slot for Rare goods and one **Settlement Deal** per visit (a discounted Rare item) |
| **3** | 6 | Unlocks that region's **Legendary quest line** (§6.4) one Rank earlier, and $-10\%$ buy prices at that settlement |

Standing never decreases.

---

## 10. Camp Role of Every Subclass

| Subclass | Category | Camp role |
| --- | --- | --- |
| **Blacksmith** | Crafting | Crafts metal gear; upgrade bonus |
| **Carpenter** | Crafting | Crafts bows, instruments, staves, Medium and Light Shields |
| **Tailor** | Crafting | Crafts Light armor, robes, gloves, shoes |
| **Jeweler** | Crafting | Crafts pendants and rings |
| **Enchanter** | Crafting | Places temporary infusions on party gear |
| **Alchemist** | Consumables | Crafts potions, buffs, bombs, revives |
| **Herbalist** | Consumables | Crafts remedies; Foraging best match |
| **Brewer** | Consumables | Crafts brews |
| **Chef** | Provisions | Serves a meal before battle (+5 morale) |
| **Farmer** | Provisions | 4 T1 materials per camp visit; Harvest Drive quests |
| **Maid / Butler** | Provisions | +5 morale per camp visit; once per camp visit, instantly cures one **Wounded** unit (`Battle_System.md` §10) |
| **Miner** | Gathering | Mining dispatches |
| **Fisher** | Gathering | Fishing dispatches |
| **Hunter** | Gathering | Hunting dispatches |
| **Scout** | Gathering | Recon; lowers ambush; Foraging for timber and essences |
| **Scribe** | Knowledge | Copies scrolls and Blueprints; crafts Books |
| **Scholar** | Knowledge | Research dispatches; +5% squad XP (best Scholar) |
| **Appraiser** | Knowledge | Appraisal dispatches; better sell prices |
| **Merchant** | Commerce | Trade dispatches; shop prices; +2 pouch slots |
| **Gambler** | Commerce | Gambling Den dispatches; extra T2 chance on chests |
| **Entertainer** | Commerce | Performance dispatches; passive Gold |
| **Diplomat** | Commerce | Diplomacy dispatches and settlement Standing |
| **Tactician** | Command | Formation bonus (§11) |
| **Caretaker** | Command | Shortens long dispatches; mounts and companions **\[OPEN\]** |

---

## 11. Formations (Tactician)

Before each battle the player picks one **Formation**. It gives a small bonus to the whole squad for the **first 2 turns**. A **Tactician** on the roster doubles the bonus and widens the deployment zone by 2 tiles.

| Formation | Bonus | With Tactician |
| --- | --- | --- |
| **Vanguard** | +5% damage dealt | +10% |
| **Bulwark** | +5% DEF | +10% |
| **Swift** | +5% Evasion | +10% |

---

## 12. Open Items

| Topic | Status |
| --- | --- |
| Death Countdown length and consequences | **Drafted** in `Battle_System.md` §10 |
| Mounts and companions (Caretaker) | **\[OPEN\]** — align with `Class_System.md` and `Battle_System.md` before finalizing Caretaker combat/camp overlap |
| Exact tile layouts and deployment zones per map | Rule drafted in `Campaign_Structure.md` §3; layouts are production work |
| Balance of Rep thresholds against actual story battle counts | To test in the vertical slice |
| Roster cap (24 recruits vs. 24 subclasses) | To test in the vertical slice (§4) |

---

**End of Document**