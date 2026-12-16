# Vertical Slice Plan (Web)

**Version:** 1.2 (implementation update, 2026-12-16)
**Focus:** The web platform decision, the placeholder art direction (pixel sprites and emblems), the technical architecture, the data formats, the scope of the first playable slice, and milestones.  
**Status:** The platform is **[LOCKED]**: **Web**. The Slice 1 stack, Markdown source of truth, hard-disable policy, and save policy are **[LOCKED FOR SLICE 1]**; other proposed rules remain provisional and do not finalize the full game.  
**Depends on:** every system document. This file turns them into a build plan.

**Implementation status (2026-12-16):** Milestones M0–M7 are complete. The browser prototype has the full 32-chapter catalog, both route branches, 19 side missions, a world map, city services, a Guild Hall, a limited Field Camp, campaign saves, and playable procedural late-campaign encounters. The current UI also has a title/home flow, game modes, a three-slot save manager, live character-creation preview, discovery-based Extras, and a categorized Field Guide. Fine-authored late maps, exact named enemy abilities, trait effects, detailed character/terrain references, pinch-to-zoom, and physical-device mobile validation remain follow-up work. This document preserves the original slice plan and milestone history; §6.1–6.2 summarize current battle UI behavior, while other scope tables remain historical planning context.

---

## 1. Platform Decision

| Topic | Decision | Status |
|---|---|---|
| Platform | **Web** (runs in any modern browser, desktop and mobile) | **[LOCKED]** |
| Language | TypeScript | **[LOCKED FOR SLICE 1]** |
| Rendering | HTML5 Canvas 2D for the battle grid; HTML and CSS for menus and panels | **[LOCKED FOR SLICE 1]** |
| Build tooling | Vite plus Vitest (tests). No game engine or UI framework in Slice 1 | **[LOCKED FOR SLICE 1]** |
| Backend | None. Saves are local (`localStorage` for settings, `IndexedDB` for saves and the roster) | **[LOCKED]** (from the plan) |
| Hosting | Any static host (GitHub Pages, itch.io, Netlify) | **[PROPOSED]** |
| Offline | Installable as a PWA with a service worker, later | **[OPEN]** |
| Desktop browser | **Primary target.** Mouse and keyboard, landscape window | **[LOCKED]** |
| Phone and tablet | Secondary: touch controls (tap to select and move) in **landscape**. A native wrapper (for example Capacitor) is **[OPEN]** for later | **[PROPOSED]** |
| Audio | Placeholder sound effects later. Not in the first slice | **[OPEN]** |
| UI framework | Plain HTML and CSS for Slice 1 menus; no component framework | **[LOCKED FOR SLICE 1]** |

**Why this stack fits the pillars:** no backend means nothing to host or secure, a pure TypeScript rules engine can be tested without a screen, and JSON runtime data keeps content separate from engine code. Markdown remains the source of truth for Slice 1 data.

---

## 2. Placeholder Art Direction

The first versions use **simple pixel sprites** for players (4 race sprites) and the reusable enemy sprite set documented in `Enemy_Art.md`. This keeps art cost low while making every system readable.

### 2.1 Player units: 4 sprites and 17 emblems **[LOCKED]**

Player units use **one pixel sprite per race (4 sprites), reused for every class**. **Class is shown by an emblem** on the character card, and optionally as a small badge on the map. The full spec, files, and card layout are in `Character_Art.md`.

| Layer on the map | Meaning |
|---|---|
| **Faction base** | Ellipse under the feet: blue for the player, red for enemies |
| **Race sprite** | Human plain, Elf pointy ears, Dwarf beard, Beastkin ears and tail (16 × 16, scaled by whole numbers) |
| **HP bar and barrier** | Thin bar under the base |
| **Name label** | First name (setting on or off) |
| **Facing mark** | Small triangle on the base edge |
| **Status dots** | Up to 4 tiny dots above the sprite (§2.5) |
| **Class badge** | The class emblem, small, top right (setting on or off) |

### 2.2 Class emblems

The 17 class emblems (colors, symbols, sizes, and the gold promotion ring) are listed in `Character_Art.md` §3.

### 2.3 Enemy tokens

Enemies use the reusable placeholder forms and rank sizes in `Enemy_Art.md`. Fill color follows the enemy's **first tag**; the center glyph follows its **role** when glyph art is unavailable.

| Tag family | Fill color | | Role | Glyph |
|---|---|---|---|---|
| Beast | Tan | | Brute | B |
| Plant | Green | | Soldier | S |
| Insect | Olive | | Skirmisher | K |
| Slime | Light green | | Tank | T |
| Humanoid | Beige | | Archer | A |
| Construct | Gray | | Caster | C |
| Undead | Purple | | Support | + |
| Aquatic | Blue | | Swarm | w |
| Fire / Dragon | Dark red | | | |
| Demon | Magenta | | | |
| Holy | Pale gold | | | |
| Elemental | The element's color (Fire orange, Water blue, and so on) | | | |

### 2.4 Rank markers

| Rank | Look |
|---|---|
| Normal | Standard square |
| Elite | Double border |
| Mini-boss | Thick gold border, drawn at 1.2× size |
| Boss | Thick gold border, 1.3× size, a crown glyph above the role letter. Bosses occupy **one tile** in the slice (larger footprints are **[OPEN]**) |

### 2.5 Status dots

| Status | Dot color | | Status | Dot color |
|---|---|---|---|---|
| Burn | Orange | | Stun / Paralysis | White star |
| Poison | Green | | Sleep | Blue "Z" |
| Bleed | Red | | Fear | Purple |
| Wet | Blue | | Silence | Gray |
| Shock | Yellow | | Blind | Black |
| Chill / Freeze | Cyan | | Buff / Debuff | Up or down arrow |

### 2.6 Tiles and overlays

Terrain uses **16 × 16 pixel tiles** (14 terrain types with 3 variants each) and 9 overlay tiles (movement, attack, skill, heal, deployment, charge telegraph, fog, selected, danger). The full spec, region looks, and map sizes are in `Terrain_Art.md`.

| Terrain | Look | Overlay | Look |
|---|---|---|---|
| Plain / Road / Floor | Light gray-green | Movement range | Translucent blue |
| Forest | Dark green with tree dots | Attack range | Translucent red |
| Rough | Brown with speckles | Skill range / area | Translucent orange |
| Shallow Water | Light blue | Charge telegraph | Orange hatch |
| Deep Water | Dark blue | Selected unit | White outline |
| Ruins | Mid gray with blocks | Ally heal / buff area | Translucent green |
| Fort / Gate | Tan with a banner | Fog | Black at 70% |
| Magma | Red-orange | Danger tile (enemy attack range) | Red outline |
| Consecrated Ground | Pale gold | | |
| Wall / Cliff | Black | | |

---

## 3. Scope of the First Slice

### 3.1 Goal

A player can play **one complete, fun battle** (Chapter 1, **A Quiet Road**) from deployment to the victory screen, using real data and the real formulas, in a browser.

### 3.2 Included in Slice 1

| Area | Included |
|---|---|
| **Map** | 24×12 Chapter 1 map (§5.4), terrain costs and bonuses (Plain, Forest, Rough, Fort, Wall) |
| **Squad** | Four Chapter 1 units: **Warrior** (Bran, Lv. 3), **Archer** (Lirael, Lv. 3), **Priest** (Mira, Lv. 4), and **Fire Mage** (Tobias, Lv. 5) |
| **Enemies** | Forest Wolf (Pack), Wild Boar (Aggressive), Green Slime (Aggressive): 6 total |
| **Actions** | Move, Attack, Skill, Item (Potion), Guard, Wait |
| **Rules** | Hit, crit, damage pipeline, follow-ups, flank and rear, Guard, STM and MP regeneration, cooldowns, status timing, Death Countdown (fall, revive with Phoenix Down, Defeated), Wounded flag |
| **Skills** | Each class's Signature plus 2 Basics, using real costs and cooldowns from `Skill_Values.md` |
| **Statuses** | Exercise the status effects actually granted by Chapter 1 skills, enemies, and terrain. Burn is available in the current level-gated loadouts; statuses and combos without a Chapter 1 source are deferred. |
| **AI** | Aggressive and Pack (`NPC_System.md` §5.3) |
| **UI** | Grid, tokens, overlays, action menu, forecast panel, unit info, turn banner, victory and defeat screens |
| **Rewards** | XP, gold, drops shown on the victory screen. Level-up applies stats from `Stat_System.md` |
| **Save** | Autosave the battle and roster to IndexedDB after each completed action, phase/turn transition, battle-state change, and roster change; load restores the latest completed state |

### 3.3 Original Slice 1 exclusions (implemented in later milestones)

| Area | Planned for |
|---|---|
| Guild Hall (full roster, equipment, shared inventory, crafting, dispatch, member management) | Slice 3 |
| Fixed world map, city service menus, Adventure Guild missions/recruitment/shop | Slice 5 |
| Wilderness Field Camp with limited party and support access | Slice 5; slot count and portable services remain open |
| Charge spells and Spirit Pact | Slice 2 |
| Fog of war, Survive and Seize objectives | Slice 2 |
| Promotion, Elemental / Light / Dark paths | Slice 4 |
| Boss fight (Elder Treant) | Slice 4 |
| Route splits, world map, story scenes | Slice 5 |
| Status types and elemental/status combos with no source in the Chapter 1 loadouts or map | A later slice that adds the relevant skills, enemies, or terrain |
| Audio, animations beyond simple tweens | Later |

**Location-design update:** The current prototype separates the city-based Guild Hall from the Adventure Guild and provides a limited Field Camp in wilderness locations (`Campaign_Structure.md` §4 and `Guild_System.md` §2). Recruitment and event rates and fees are prototype defaults that still need playtesting.

---

## 4. Architecture

### 4.1 Layers

```
data/ (JSON)  →  engine/ (pure TypeScript)  →  render/ (Canvas)  +  ui/ (HTML)  →  save/ (IndexedDB)
```

| Layer | Responsibility | Rules |
|---|---|---|
| **data** | Classes, skills, items, enemies, maps, chapters, terrain, traits | JSON runtime data, manually transcribed from the Markdown source docs for Slice 1. No code |
| **engine** | Game state, rules, action validation, damage, statuses, AI, RNG | **Pure TypeScript.** No DOM, no canvas, no network. Runs in Node for tests |
| **render** | Draws the state: grid, tokens, overlays, simple tweens | Reads state. Never changes it |
| **ui** | Menus, forecasts, panels, input | Sends **actions** to the engine |
| **Save** | Serialize and restore state | Versioned JSON in IndexedDB; autosave after each completed action, phase/turn transition, battle-state change, and roster change. No manual save is required in Slice 1 |

### 4.2 Key technical decisions **[PROPOSED]**

| Decision | Why |
|---|---|
| **Actions in, events out.** The UI sends an action (for example `{type:"attack", unit:"u1", target:"e3"}`). The engine validates it and returns a list of **events** (hit, damage, status applied, fell, level up) | The renderer animates events. Tests assert on events. Replays come free |
| **Serializable state.** The whole battle is a plain object | Save and load, undo within a turn, and network-free "replay from log" |
| **Seeded RNG.** One seed per battle (for example mulberry32) | Tests are repeatable and the forecast can be exact |
| **Forecasts are computed by the same engine** (a dry run with no randomness shown) | The preview always matches the real result |
| **Timers follow `Battle_System.md` §4.4** (tick at the end of the owner's phase) | One rule, one place in the code |
| **Everything in data.** Adding a class, skill, or enemy changes JSON only | Pillar 5 of the Plan |

### 4.3 Folder layout

```
/src
  /data       Chapter JSON, combat tables, campaign and prototype data
  /engine     Battle, campaign, guild, map, movement, save, recruit, and world-map rules
              Focused Vitest suites live beside their engine modules
  /render     Canvas map, camera, enemy sprites, and asset loading
  app.ts      Screen and application flow
  main.ts     Browser entry point
  styles.css  Application styles
/assets
  /docs       Design specifications and implementation notes
  /arts       Character, enemy, and terrain art plus previews
```

### 4.4 Testing

- **Formula tests from the documents.** Every worked example in the docs becomes a test (for example the Level 10 Warrior with Heavy Cleave: 70 damage on a flank hit, `Battle_System.md` §7.2).
- **Rule tests** for each rule in `Battle_System.md`: timer ticks, follow-up threshold, Death Countdown (4, drops each Enemy Phase), same-status immunity, disable decay, counters.
- **Balance simulator.** A Node script runs a battle thousands of times with a simple auto-player to flag unwinnable or trivial fights.

---

## 5. Data Formats

Examples use real values from the documents.

### 5.1 Class

```json
{
  "id": "warrior",
  "name": "Warrior",
  "attributes": { "STR":"H", "DEX":"M", "SPD":"L", "CON":"H", "INT":"L", "FTH":"L", "CHA":"L" },
  "hpMod": 1.10, "defMod": 1.10, "move": 4,
  "pool": "physical",
  "weapon": "greatsword", "armor": ["heavy"], "shield": "heavy",
  "passive": "ironclad",
  "signature": "war_cry",
  "skills": ["heavy_cleave", "shield_slam", "whirlwind"]
}
```

The attribute tiers match `Stat_System.md` §3.

### 5.2 Skill

```json
{
  "id": "heavy_cleave",
  "name": "Heavy Cleave",
  "tier": 2,
  "cost": { "stm": 28 },
  "cooldown": 1,
  "power": 1.5,
  "stat": "ATK",
  "range": { "min": 1, "max": 1 },
  "shape": "single",
  "effects": []
}
```

### 5.3 Enemy

```json
{
  "id": "forest_wolf",
  "name": "Forest Wolf",
  "rank": "normal",
  "role": "skirmisher",
  "tags": ["BEAST"],
  "ai": "pack",
  "abilities": ["bite", "pounce"],
  "drops": { "t1": ["beast_fang", "rawhide", "raw_meat"], "t2": [], "t3": [] }
}
```

### 5.4 Chapter 1 map

Chapter 1 runtime data is a 24×12 landscape map with 8 deployment tiles, four player units, and six enemies. The terrain grid, placements, and unit data are maintained in [`ch01.json`](../../src/data/ch01.json). The additional terrain codes are documented in `Terrain_Art.md` §5.

### 5.5 Where the data comes from

The design documents describe intended system rules and campaign content; runtime JSON in `src/data/` is what the prototype currently loads. A documented proposal is not implemented unless the implementation status says so. Keep specifications and runtime data aligned when changing shipped content.

---

## 6. User Interface

The layout below describes the current prototype. Proposed HUD details are in `UI_System_Specification.md`.

### 6.1 Battle layout

| Zone | Content |
|---|---|
| **Top bar** | Chapter title; current turn/phase and objective controls; Battle Log |
| **Squad strip** | Selectable unit cards with name, class, HP, STM, MP, and turn state |
| **Map toolbar** | Map size, zoom/Fit map, Enemy Threat, Field Options, legend, and battle supplies |
| **Map canvas** | Tactical grid and overlays; contextual unit actions and combat forecast appear over the map |
| **Map footer** | Map-art loading status and brief control hints |

### 6.2 Controls

- **Desktop:** select a ready unit to show blue movement tiles and red attack targets. Click a blue tile to move; click an in-range enemy to review its forecast, then confirm. Undo a move before taking the unit's main action. Use **Enemy Threat** to show enemy danger tiles. Right-click a map tile or press `R` to inspect a unit or terrain; the **Inspect Map** mode was removed. The selected-unit action panel dismisses on terrain or other-unit map clicks outside of action targeting; clicks on units beneath the panel are forwarded to map selection. Select the current unit again or use its squad card to reopen the panel.
- **Mobile (landscape):** tap the same controls. Use the on-screen zoom buttons and drag to pan; pinch-to-zoom is not implemented yet.
- **Forecast first:** attacks, skills, and items show a target forecast before confirmation.
- The phase banner identifies Player Phase and Enemy Phase; enemy actions animate one at a time. The recent-event log is opened from the **Battle Log** button in the turn controls.

### 6.3 Information rules

- Show **hit chance, damage, and whether a counter or follow-up occurs** before every attack.
- Show **enemy danger tiles** (a toggle).
- Show **charge telegraphs** as marked tiles for everyone.
- Show **Death Countdown** as a number on the fallen marker.

---

## 7. Milestones

| Slice | Goal | Done when |
|---|---|---|
| **M0: Skeleton** | Project, tooling, canvas grid, tokens drawn, camera | A static Chapter 1 map with tokens appears in the browser — **Complete (2026-12-13)** |
| **M1: Movement and attacks** | Selection, movement range, basic attacks, damage, HP | A unit can move and defeat another unit. Formula tests pass — **Complete (2026-12-13)** |
| **M2: Slice 1 complete** | Everything in §3.2 | Chapter 1 is playable from start to victory, with enemy AI — **Complete (2026-12-13)** |
| **M3: Slice 2** | Charge spells, Spirit Pact, Seize and Survive, fog | Chapters 3, 6, and 7 are playable — **Complete (2026-12-13)** |
| **M4: Slice 3** | Guild Hall prototype: roster, equipment, shop, crafting, dispatch | The prototype loop "battle, camp, battle" works — **Complete (2026-12-13)** |
| **M5: Slice 4** | Promotion, paths, a boss fight (Elder Treant) | Chapter 8 plays through — **Complete** |
| **M6: Slice 5** | World map, scenes, route splits, saves | Act I plays from Chapter 1 to 8 — **Complete** |
| **M7: Full Campaign** | Chapters 9–32, both route branches, side missions | Full campaign nodes and 19 side missions are selectable — **Complete (procedural prototype)** |

**Slice 1 acceptance tests**

1. A fresh game starts Chapter 1 with the four named units at the correct levels and stats from `Stat_System.md`.
2. Every damage number shown matches the formulas in `Battle_System.md` §7.2.
3. Enemy AI behaves as in `NPC_System.md` §5.3 (Pack flanks; Aggressive attacks the nearest unit).
4. A unit at 0 HP falls, shows a Countdown starting at 4, can be revived with Phoenix Down, and is Wounded if the Countdown ends (Normal mode). Status timing is exercised for effects that the Chapter 1 content can actually apply; other statuses and combos are deferred until their content sources are introduced.
5. Autosave runs after each completed action and phase/turn or battle-state transition; reloading restores the latest completed battle and roster state.
6. The battle works with the mouse on desktop and, as a secondary check, with touch emulation at a phone-sized landscape viewport. Physical-device testing is recommended before public mobile release.

**M2 implementation status (2026-12-13): Complete.** The M2 battle engine, player-action UI, Aggressive/Pack enemy turns, battle rewards, and IndexedDB autosave/restore are integrated. The UI includes movement undo, attack and enemy-danger overlays, animated tiles, concise info dialogs, a persistent phase indicator/event log, and a visible terminal outcome dialog. Build and unit tests pass. A full browser battle defeated all six enemies; its 250 gold, 55 XP per surviving unit, and material drops were verified in IndexedDB and restored after reload. Landscape touch emulation verified selecting a unit, moving on the map, and undoing movement without horizontal overflow. Unit tests cover owner-turn cooldown/status timing, revival, and related battle rules. Only status effects with an actual Chapter 1 source are required; remaining statuses and combos are deferred. Physical-device testing is recommended before public mobile release. See the [M2 completion handoff](../../progress/2026-12-13-m2-complete.md) for results and M3 next steps.

**M3 implementation status (2026-12-13): Complete.** The app offers standalone Chapter 1, 3, 6, and 7 battles with separate autosaves, plus a test-only Mechanics Lab. Chapter 3 uses a 15-turn Seize objective; Chapter 6 starts with an Enemy Phase, uses five-tile fog, schedules waves on turns 3 and 5, and has an eight-turn Survive objective; Chapter 7 ends when the Thornheart Guardian is defeated. Charge spells resolve at the caster's next phase, show marked tiles, avoid friendly fire, and can be interrupted. Shock follows its 30% action-loss and Charge-interruption rules. Spirit Pacts echo after skills and apply their elemental riders. Chapter 7 support behavior includes healing, Regen, and Tailwind. Map layouts and exact wave timings are provisional and documented in [Campaign Structure](./Campaign_Structure.md#m3-prototype-map-details-provisional).

M3 validation: **7 test files, 48 tests passed**; TypeScript check and Vite production build passed. Browser smoke checks loaded Chapters 3, 6, 7, and the Mechanics Lab; confirmed the Chapter 6 ambush resolves into Player Phase, confirmed the terminal-result dialog offers a path back to chapter selection, and confirmed the test-only Charge and Pact skills are exposed only in the lab. See the [M3 completion handoff](../../progress/2026-12-13-m3-complete.md). Full chapter playthrough and physical-device mobile testing remain recommended.

**M5 implementation status (2026-12-14): Complete.** Added the Level 15 promotion foundation to the Guild Hall: class-specific paths, permanent path selection, elemental attunement where required, save validation/migration, promoted skill-kit exposure, and the promoted unit-to-battle bridge. Chapter 8 is selectable with the Elder Treant's documented stats, delayed activation, Mossling summon waves, phase-two abilities, and Burn counterplay against Regen. Chapter 8 victory works without clearing summons and unlocks the existing Sylva recruit reward. The base class remains the combat/equipment identity. Validation: 126 unit tests, TypeScript check, and Vite production build pass.

**M6 implementation status (2026-12-14): Complete.** Added a world-map campaign shell for all eight Act I nodes, opening and closing chapter scenes, sequential unlock/replay support, and Act I progress tracking. Chapters 2, 4, and 5 are playable prototype maps with validated humanoid enemy data. Ember Caverns and Fallen Citadel choices are persistent and final per split through Guild state and IndexedDB save parsing. Validation: 133 unit tests, TypeScript check, and Vite production build pass.

**M7 implementation status (2026-12-14): Complete (procedural prototype).** The full 32-chapter story catalog is selectable through the world map, including both Ember Caverns and Fallen Citadel route branches and all 19 documented side missions. Late-campaign battles use generated playable maps with region tags, objectives, boss targets, and turn limits derived from the campaign plan. Existing save, recruit, route-choice, reward, and Guild systems remain shared. Fine-authored late-campaign maps and exact named enemy abilities remain content work rather than missing platform work.

---

## 8. Open Items

| Topic | Status |
|---|---|
| Whether to revisit the Canvas renderer or add a UI framework after Slice 1 | **[OPEN]** |
| Icon style: hand-drawn SVG, a free icon pack, or emoji | **[OPEN]** |
| Full character dossiers and detailed terrain reference pages beyond the concise M2 inspect dialogs | **[DEFERRED: later UI/content milestone]** |
| PWA and offline play | **[OPEN]** |
| Native wrapper for phones | **[OPEN]** |
| Audio plan | **[OPEN]** |
| Bosses larger than one tile | **[OPEN]** |
| Whether to add a Markdown-to-JSON data conversion script after Slice 1 | **[OPEN]** |
| Final title | **[OPEN]** |

---

**End of Document**
