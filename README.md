# Wardfire

Wardfire is a solo, turn-based tactical RPG. The browser prototype now includes standalone battles for Chapters 1, 3, 6, and 7, plus a clearly labeled M3 Mechanics Lab. It supports player and enemy turns, movement, weapon attacks, skills, items, objectives, fog, delayed Charge spells, Spirit Pacts, rewards, and per-chapter IndexedDB autosaves. Select a ready ally to preview reachable tiles and attack targets; select a tile to move or an enemy to review its forecast.

Blue movement and red attack tiles pulse on the map. Use **Enemy Threat** to preview enemy danger zones, **Undo Move** before a unit acts, and **Inspect Map** or an info button to open brief unit or terrain details. The current phase and latest battle event remain visible during play.

## Run and verify

```powershell
npm install
npm run dev
npm test
npm run build
```

## Design documents

- [Game Master Plan](assets/docs/Game_Master_Plan.md) — overall design and document index
- [Class System](assets/docs/Class_System.md) — races, classes, promotion paths, and subclasses
- [Skill System](assets/docs/Skill_System.md) — resources, statuses, mastery, and skills
- [Skill Values](assets/docs/Skill_Values.md) — proposed skill costs, cooldowns, and effects
- [Stat System](assets/docs/Stat_System.md) — attributes, derived stats, growth, and XP
- [Equipment and Consumables](assets/docs/Equipment_and_Consumables.md) — equipment, passives, and items
- [Materials System](assets/docs/Materials_System.md) — gathering, crafting, upgrades, and recipes
- [Economy System](assets/docs/Economy_System.md) — gold, prices, and fees
- [Guild System](assets/docs/Guild_System.md) — roster, dispatches, morale, and settlements
- [Battle System](assets/docs/Battle_System.md) — turns, movement, combat, and objectives
- [NPC System](assets/docs/NPC_System.md) — enemies, bosses, recruits, and traits
- [Campaign Structure](assets/docs/Campaign_Structure.md) — acts, chapters, routes, and missions
- [Vertical Slice Plan](assets/docs/Vertical_Slice_Plan.md) — web platform, architecture, and milestones
- [Character Art](assets/docs/Character_Art.md) — placeholder character sprites and class emblems
- [Terrain Art](assets/docs/Terrain_Art.md) — terrain, overlays, and map specifications

## Project layout

- `src/data/` — chapter maps and combat runtime data
- `src/engine/` — map validation, combat formulas, movement, battle state, and tests
- `src/render/` — Canvas map renderer, camera, and assets
- `src/` — HTML controls and application styling
- `assets/docs/` — authoritative design documents for Slice 1 data
- `assets/arts/character-art/` — race sprites, class emblems, and previews
- `assets/arts/terrain-art/` — terrain tiles, overlays, and previews
- `progress/` — dated implementation handoffs; a new report is added at each completed milestone

Chapter 1 runtime data follows the design documents. M3 map layouts, Chapter 6 reinforcement timings, and the Mechanics Lab are provisional prototype content; see the M3 handoff and Campaign Structure notes. Update the Markdown first when changing campaign rules, and keep runtime data in sync.

## Current milestone

**M3 — Slice 2: complete (2026-12-13).** Chapters 3, 6, and 7 are playable as standalone battles, with Seize, Survive, and Defeat Boss objectives; turn limits; fog and enemy visibility; a Chapter 6 opening ambush and scheduled reinforcements; Charge telegraphs and interruption; Spirit Pact echoes and riders; and enemy healing, regeneration, and support abilities. A standalone selector keeps per-chapter saves separate. The M3 Mechanics Lab provides explicitly test-only Charge and Spirit Pact loadouts.

**M4 — Slice 3: core exit complete; Guild System expansion in progress (2026-12-13).** The prototype includes a persistent Guild Hall with roster and squad management, class-compatible equipment, a shop with always-stocked T1 and limited per-visit T2 material purchases, basic potion crafting, material sales, and Mining, Hunting, Foraging, Fishing, Training, and Trade dispatches. Dispatch crews can include up to three idle units. Gathering durations unlock by Guild Rank, yield scales with dispatch length, party size, and matching specialists, and region-specific pools provide duration-based material tiers; T3 gathering requires a cleared region boss. Region-specific ambush risk ranges from 10% in the Whispering Forest to 25% in the Fallen Citadel, with Scout mitigation and an additional Hunting reduction for Hunters. Recent dispatch returns are shown in the Guild Hall. Campaign battles use guild supplies and equipped stat bonuses; battle rewards and XP update guild progression, and rewards are applied once per saved battle. Dispatch timers advance on completed victories and retreats, returning units and granting dispatch rewards. The battle → camp → battle loop is covered by an integration regression test. See the [M4 implementation handoff](progress/2026-12-13-m4-guild-loop.md) for remaining expansion work.

Full character dossiers, detailed terrain reference pages, pinch-to-zoom, and physical-device mobile validation remain deferred. The older `battle.ts` remains as the M1 engine; the app uses `slice-battle.ts`. See the [M3 completion handoff](progress/2026-12-13-m3-complete.md), [M2 completion handoff](progress/2026-12-13-m2-complete.md), [M2 implementation checkpoint](progress/2026-12-13-m2-combat-and-ui.md), [M1 handoff](progress/2026-12-13-m1-movement-attacks.md), and [M0 handoff](progress/2026-12-13-m0-static-map.md).
