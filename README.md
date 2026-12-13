# Wardfire

Wardfire is a solo, turn-based tactical RPG. The Chapter 1 browser prototype now includes player and enemy turns, movement, weapon attacks, skills, items, statuses, rewards, and IndexedDB autosaves. Select a ready ally to preview reachable tiles and attack targets; select a tile to move or an enemy to review its attack forecast. The Enemy Phase starts automatically after all active allies finish and plays enemy turns one at a time. M2 is complete; see the next milestone below.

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

- `src/data/` — Chapter 1 and combat runtime data, transcribed from the design docs
- `src/engine/` — map validation, combat formulas, movement, battle state, and tests
- `src/render/` — Canvas map renderer, camera, and assets
- `src/` — HTML controls and application styling
- `assets/docs/` — authoritative design documents for Slice 1 data
- `assets/arts/character-art/` — race sprites, class emblems, and previews
- `assets/arts/terrain-art/` — terrain tiles, overlays, and previews
- `progress/` — dated implementation handoffs; a new report is added at each completed milestone

Runtime JSON is transcribed from the Markdown design documents for Slice 1. Update the Markdown first and keep the JSON in sync.

## Current milestone

**M2 — Complete Slice 1: complete (2026-12-13).** The expanded battle engine and UI support level-gated skills, items, Guard and Wait, end-of-owner-turn cooldowns and statuses, enemy AI, automatic stepwise phase changes, Death Countdown/revival, victory/defeat, rewards, level-ups, and IndexedDB save/restore. A full browser battle reached victory, and the saved rewards survived reload. Touch emulation verified unit selection, map movement, and undo at a landscape mobile viewport. The older `battle.ts` remains as the M1 engine; the app now uses `slice-battle.ts`.

Statuses and combos without a Chapter 1 gameplay source, full character dossiers, detailed terrain reference pages, and pinch-to-zoom remain deferred. Physical-device testing is recommended before a public mobile release. Next is **M3 — Slice 2**: charge spells, Spirit Pact, Seize and Survive objectives, and fog. See the [M2 completion handoff](progress/2026-12-13-m2-complete.md), [M2 implementation checkpoint](progress/2026-12-13-m2-combat-and-ui.md), [M1 handoff](progress/2026-12-13-m1-movement-attacks.md), and [M0 handoff](progress/2026-12-13-m0-static-map.md).
