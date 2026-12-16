# Game Master Plan

**Working title:** Wardfire\
**Genre:** Solo, turn-based, grid tactical RPG\
**Last updated:** December 16, 2026\
**Status:** The browser prototype has completed milestones M0–M7, including the 32-chapter catalog, both route branches, 19 side missions, world map, city services, Guild Hall, and Field Camp. The current interface also includes campaign save management, a live character-creation preview, discovery-based Extras references, and a categorized Field Guide. Late-campaign encounters remain procedural prototypes; detailed content and other deferred work are listed in `Vertical_Slice_Plan.md`. See `UI_System_Specification.md` for implemented screen flows and the distinction between current behavior and proposed UI.

---

## How to Use This File

Attach this file at the start of every chat so the game does not need to be re-explained.

**Instructions for the AI assistant:**

* Treat everything marked **\[LOCKED\]** as decided. Do not reopen it unless the user asks.
* Everything marked **\[PROPOSED\]** was suggested and not yet confirmed. Use it as a default and say so when you rely on it.
* Everything marked **\[OPEN\]** is undecided. Ask before assuming.
* The user prefers **simple systems**. When something starts to feel complicated, suggest cutting or merging rather than adding rules.
* Keep rules in **data**, not hard-coded, so adding content never needs engine changes.
* If a request conflicts with this file, point out the conflict first.

---

## 1. The Pitch

A **solo tactical RPG** that plays like **Final Fantasy Tactics** and is structured like **Fire Emblem: The Sacred Stones**.

You lead a customizable hero and a growing roster through grid-based, turn-based battles. Between battles you run a **guild**: recruit NPCs, send idle units on dispatch missions, craft, cook, and prepare.

Every unit has a **combat class** that promotes into one of several paths, plus a **Log Horizon-style lifestyle subclass** (Chef, Blacksmith, Maid, etc.) that makes camp life matter.

---

## 2. Design Pillars

1. **Simple to read, deep to master.** Few rules, strong identities. When in doubt, cut a rule.
2. **Every class feels different.** Roles are clear and skills are named and distinct.
3. **Meaningful promotion choice.** At Level 15 the player picks a permanent path (and permanent Attunement/element). The screen is simple (2–4 options).
4. **Camp life matters.** Subclasses, crafting, cooking, and guild dispatch give non-combat units value.
5. **Everything is data.** Classes, skills, items, and enemies live in data files so content can grow without rewriting the engine.
6. **Small and finishable.** Free tools, no backend, one-developer-friendly scope.

---

## 3. Format & Platform

| Topic | Decision | Status |
| --- | --- | --- |
| Player count | Solo only. No multiplayer, lobbies, or accounts. | **\[LOCKED\]** |
| Perspective | Grid-based, turn-based tactics | **\[LOCKED\]** |
| Backend | None. Saves are local to the device. | **\[LOCKED\]** |
| Platform | **Web, desktop first** (landscape; phones in landscape are secondary). TypeScript, Canvas 2D for the grid, HTML/CSS for menus. See `Vertical_Slice_Plan.md` | **\[LOCKED\]** |
| Placeholder art | **4 pixel race sprites reused for every class; class shown by an emblem** on the character card (17 emblems). The enemy placeholder sprite set is documented in `Enemy_Art.md` (`Character_Art.md`) | **\[LOCKED\]** (sprites and emblems) |
| Rules portability | Keep the rules engine pure and data-driven so it can be ported later. | **\[PROPOSED\]** |

---

## 4. Game Structure (Campaign Loop)

```
World map → City services or wilderness camp → Mission → Battle → Rewards → Return to world map
```

* **Chapters:** Series of story beats, each usually one battle map. Boss and story maps are hand-authored.
* **World map:** A fixed authored map of named cities and wilderness places joined by set routes. Players choose destinations; they do not place or connect locations (`Campaign_Structure.md` §4).
* **City services:** A city menu offers the Adventure Guild (playable missions, occasional recruitment, and its guild shop), the player's Guild Hall, local shops, and occasional events.
* **Guild Hall and Field Camp:** The Guild Hall is a city service for full-roster, shared-inventory, and dispatch management. Wilderness Field Camps serve only the expedition party and a small number of support roles; they do not expose the full roster.
* **Route splits:** Two small forks (Ember Caverns: Hidden Trail or Main Pass; Fallen Citadel: Forgotten Stair or Front Gate). Both rejoin before the region boss.
* **Length:** 4 acts, 8 story chapters each (32 total), plus 19 side missions. Detailed in `Campaign_Structure.md`.

**Design status:** Campaign structure is documented in `Campaign_Structure.md`; its location and hub loop are implemented with prototype balance defaults. Late-campaign encounter content remains provisional.

---

## 5. Battle System (Locked Core)

| Topic | Decision | Status |
| --- | --- | --- |
| Grid and turn-based | Yes | **\[LOCKED\]** |
| Turn structure | Phases (Player Phase → Enemy Phase) | **\[LOCKED\]** |
| Unit actions | Move + 1 main action (Attack / Skill / Item / Guard) | **\[LOCKED\]** |
| Speed & follow-ups | 1 basic attack follow-up when outspeeding the target on single-target attacks | **\[LOCKED\]** |
| Facing | Flank and back attacks grant tactical bonuses | **\[LOCKED\]** |
| Terrain | Fire Emblem-style terrain tiles (no visible height) | **\[LOCKED\]** |
| Death | Death Countdown instead of instant permanent removal | **\[LOCKED\]** (values in `Battle_System.md`: starts at 4) |
| Charge-time spells | Heavy capstones cast now and resolve next turn | **\[LOCKED\]** |
| Resources | HP, Stamina (STM), Mana (MP) | **\[LOCKED\]** |
| Active skills | 4 equippable slots + 1 fixed Signature | **\[LOCKED\]** |
| Forced movement | None (no push, pull, swap, blink, knockback) | **\[LOCKED\]** |
| Tile conversion | None | **\[LOCKED\]** |
| Zodiac signs | Skipped for now | **\[LOCKED\]** |

**Drafted in `Battle_System.md`:** turn and timer rules, terrain table, hover/enemy inspection/Danger Zone/pre-action forecast spec (§5.3), facing and flank/rear bonuses, damage pipeline (including Warrior Greatsword + shield `×0.85` WP), counters (skill and gear only, no automatic counters), follow-ups (SPD +5), charge spells, Guard, Death Countdown (4, Wounded or Classic permadeath), status timing, adjacent-ally support bonus, objectives, fog, and rewards. No weapon triangle (**\[PROPOSED\]**).\
**Still OPEN:** bond conversations (optional), difficulty modes beyond Normal and Classic, per-map fog and objectives.

---

## 6. Class & Skill Systems

**Status: FINALIZED** (see dedicated documents)

* **Class System** → `Class_System.md`
* **Skill System** → `Skill_System.md`

### Summary of Locked Decisions

| Topic | Decision |
| --- | --- |
| Races | 4 (Human, Elf, Dwarf, Beastkin) — no class restrictions |
| Base Classes | 17 (8 Physical, 7 Elemental Mage, Priest, Shaman) |
| Promoted Classes | 44 |
| Subclasses | 24 (Log Horizon-style lifestyle professions) |
| Promotion | Level 15 — permanent Path choice |
| Attunement | Permanent one-time choice at promotion |
| Skill slots | 1 Signature + 4 Active |
| Mastery | +1 / +2 points per school per battle (capped), thresholds 10 / 25 / 45 / 70 / 100. Training Dispatch +1. |
| Scrolls | One-time use, no learning cap. Path Scrolls gated by class affinity. |
| Spirit Pact | 3-turn echo buff (Elemental Mage Rank S only) |
| Skill numbers | Tier-based costs, cooldowns, power in `Skill_Values.md` |
| Hard disables | 2-turn immunity to the same status after recovering from it. Different disables can chain. Boss resistance is drafted in `NPC_System.md` §4. |
| Healing / barriers | Scale with FTH |
| Holy / Dark | Exclusive to Priest / Shaman lines. Both scale with **FTH**. |

---

## 7. Equipment System

**Status: DRAFTED** (see `Equipment_and_Consumables.md` and `Materials_System.md`).

### Summary of Locked Decisions

| Topic | Decision |
| --- | --- |
| Slots | 7: Weapon (right hand), Shield (left hand), Helmet, Body Armor, 3 Accessories |
| Shields | Part of the armor category. Class locked: Warrior (Heavy), Swordsman (Medium), Priest (Light, Book only) |
| Two-handed rule | Greatsword, Axe, Polearm, Bow, Staff, and Knuckles cannot use a shield. Warrior may use Greatsword + shield at ×0.85 Weapon Power |
| Rarity | Common → Rare → Epic → Unique |
| Unique | One-of-a-kind story rewards. Cannot be sold or crafted |
| Class locks | Hard locks on weapon type, armor weight, and shield; follow the base class through promotion |
| Passives | Automatic, no action cost (effectively reactions) |
| Movement bonus | Capped at +2 total from all sources |
| Item use | Costs the main action. Battle pouch is 3 slots per deployed unit |

### Still to design

Crafting, upgrades, subclass roles, and drop tags are drafted in `Materials_System.md`.

---

## 8. Guild, Roster & NPCs

| Topic | Status |
| --- | --- |
| Dispatch missions (FFT-style errands) | **\[LOCKED\]** |
| Guild Training Dispatch (grants 1 mastery point) | **\[LOCKED\]** |
| Dispatch duration counted in battles, maximum 4 | **\[PROPOSED\]** (`Guild_System.md`) |
| Guild Rank and Reputation (one ladder: slots, squad size, dispatch lengths, quest tiers) | **\[PROPOSED\]** (`Guild_System.md`) |
| Dispatch Quest board (templates, tiers, Rep, bonus rewards) | **\[PROPOSED\]** (`Guild_System.md`) |
| NPC Traits (personality/background) | **\[LOCKED\]** concept |
| Player creates one custom lead | **\[PROPOSED\]** |
| Disable resistance by enemy rank (decaying chance, boss disables last 1 turn) | **\[PROPOSED\]** (`NPC_System.md`) |
| Recruits have fixed race/class/path/subclass, plus 2 fixed traits | **\[PROPOSED\]** (24 recruits, one per subclass) |
| Death Countdown consequences (Normal: Wounded for 1 battle; Classic: permadeath for recruits) | **\[PROPOSED\]** (`Battle_System.md`) |
| Support bonuses between units (adjacent-ally bonus; bond conversations stay open) | **\[PROPOSED\]** (`Battle_System.md` §12) |
| Monster recruitment | **\[OPEN\]** (maybe later) |

---

## 9. World, Story & Enemies

Legacy locations kept as foundation:

| Location | Boss | Notes |
| --- | --- | --- |
| Whispering Forest | Elder Treant | Tutorial region |
| Sunken Dungeon | The Warden | Main road |
| Ember Caverns | Infernal Wyrm | Hidden Trail branch |
| Fallen Citadel | The Hollow King | Forgotten Stair branch |

* Route splits are drafted in `Campaign_Structure.md` §5
* A working story spine is drafted; the final script, characters' arcs, and title are still **\[OPEN\]**
* Enemy roster, AI, and bosses are drafted in `NPC_System.md`

---

## 10. Progress Checklist

| System | Status | Notes |
| --- | --- | --- |
| **Class System** | **DONE** | Clean tables in `Class_System.md` |
| **Skill System** | **DONE** | Clean tables + short skill explanations in `Skill_System.md` |
| **Equipment System** | **DRAFTED** | Items, stats, shields, consumables in `Equipment_and_Consumables.md`. Crafting and upgrades in `Materials_System.md` |
| **Battle System** | **DRAFTED** | Turn flow, terrain, forecasting (§5.3), facing, counters, charge, Death Countdown in `Battle_System.md` |
| **Economy** | **DRAFTED** | Prices, fees, income in `Economy_System.md` |
| **Stat System** | **DRAFTED** | 7 attributes, derived stats, class growth, XP in `Stat_System.md` |
| **Guild System** | **DRAFTED** | Rank, dispatches (max 4 battles), quests, morale in `Guild_System.md` |
| **Roster & Recruitment** | **DRAFTED** | 24 recruits, 17 traits in `NPC_System.md` |
| **World & Campaign structure** | **DRAFTED** | 32 chapters, 19 side missions, 2 route splits in `Campaign_Structure.md` |
| **Enemies & Drops** | **DRAFTED** | 74 enemies, 4 bosses, AI, drop tables in `NPC_System.md` |
| **Materials & Crafting** | **DRAFTED** | 118 materials, drop tags, gathering, recipes, upgrades in `Materials_System.md` |
| **Platform decision** | **DONE** | Web (`Vertical_Slice_Plan.md`) |
| **Prototype milestones M0–M7** | **COMPLETE** | Full campaign catalog, route branches, side missions, and playable procedural late-campaign encounters. See `Vertical_Slice_Plan.md` |

---

## 11. Current Follow-up Work

- Replace procedural late-campaign maps with authored encounters and finalize named enemy ability sets.
- Implement gameplay effects for recruit traits; they are currently stored and displayed only.
- Complete the deferred character dossiers and detailed terrain reference pages.
- Validate pinch-to-zoom and the mobile experience on physical devices.
- Continue campaign and system balance playtesting. See `Vertical_Slice_Plan.md` for platform and scope notes.

---

## 12. Document Index

| File | Contents | Status |
| --- | --- | --- |
| `Game_Master_Plan.md` | This file — overall design bible | Current |
| `Class_System.md` | Races, Base Classes, Promoted Classes, Subclasses | **Finalized** |
| `Skill_System.md` | Resources, Spirit Pact, Statuses, Mastery, all Skills | **Finalized** |
| `Skill_Values.md` | Costs, cooldowns, power, passive and status numbers | **Proposed values** |
| `Equipment_and_Consumables.md` | Slots, shields, rarity, item stats, passives, consumables | **Drafted** |
| `Materials_System.md` | Materials, drop tags, gathering, recipes, upgrades | **Drafted** |
| `Economy_System.md` | Gold income, prices, crafting and upgrade fees, subclass economy bonuses | **Drafted** |
| `Stat_System.md` | Attributes, derived stats, class growth, races, promotion, XP, calibration | **Drafted** |
| `Guild_System.md` | Guild Rank, city Guild Hall, Adventure Guild, Field Camps, dispatches, quests, morale, and city Standing | **Drafted; location rules proposed** |
| `Battle_System.md` | Turn flow, terrain, forecasting, facing, damage, counters, charge, Death Countdown, objectives | **Drafted** |
| `NPC_System.md` | Enemies, bosses, AI, drops, disable resistance, recruits and traits | **Drafted** |
| `Campaign_Structure.md` | Acts, chapters, fixed world map, cities and wilderness, route splits, side missions, story spine | **Drafted; location rules proposed** |
| `Vertical_Slice_Plan.md` | Web platform, token art, architecture, data formats, slice scope, milestones | **Drafted** |
| `Terrain_Art.md` | 14 terrain pixel tiles, 9 overlays, region looks, map codes, landscape map sizes | **Made (placeholder art)** |
| `Character_Art.md` | 4 race sprites, 17 class emblems, map token and character card layouts | **Made (placeholder art)** |
| `Enemy_Art.md` | Enemy sprite families, ranks, previews, and scale | **Made (placeholder art)** |
| `UI_System_Specification.md` | Battle HUD, inspection, world map, city services, and Field Camp screen designs | **Draft; prototype status noted in document** |

---

## 13. Glossary (Quick Reference)

| Term | Meaning |
| --- | --- |
| **Base Class** | Class chosen at creation (17 options) |
| **Path** | Promotion choice at Level 15 |
| **Attunement** | Permanent element chosen on Elemental path |
| **Archmage** | Dual-path mage who permanently uses two elements |
| **Subclass** | Non-combat lifestyle profession |
| **School** | Skill family used for mastery |
| **Signature** | Fixed skill every unit gets at Level 1 |
| **WP** | Weapon Power, added to the matching offense stat |
| **Sprite** | One 16×16 pixel character per race, reused for every class |
| **Emblem** | The class symbol shown on the character card (17 total) |
| **Death Countdown** | 4 at 0 HP, drops each Enemy Phase; revive within 3 turns |
| **Wounded** | Cannot deploy next battle after a Countdown ends (Normal mode) |
| **Flank / Rear** | Attack angles that add +10% / +25% damage |
| **Attributes** | STR, DEX, SPD, CON, INT, FTH, CHA (see `Stat_System.md`) |
| **Guild Rank** | Progress ladder driven by Reputation: slots, squad size, dispatch lengths, quest tiers |
| **Dispatch Quest** | Board errand with fixed goals and bonus rewards |
| **Morale** | Party-wide 0–100 value that gives a small battle bonus or penalty |
| **Curio** | Sealed relic opened at camp or by an Appraiser |
| **Unique** | Top rarity tier: one-of-a-kind story reward |
| **Spirit Pact** | 3-turn echo buff (Elemental Mage Rank S) |
| **STM / MP** | Stamina / Mana |
| **Charge: 1 Turn** | Casts now, resolves at the start of the next turn |
| **FTH** | Faith — primary scaling for Holy and Dark magic |

---

**Current state:** M0–M7 are complete as a browser prototype. See the follow-up work above and implementation details in `Vertical_Slice_Plan.md`.