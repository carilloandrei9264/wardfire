# Wardfire

Wardfire is a solo, turn-based tactical RPG. The browser prototype now supports Chapter 1 unit selection, movement, and basic weapon attacks with forecasts and damage resolution. Enemy turns are still idle; this is an in-progress vertical slice, not a complete battle.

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

**M1 — Movement and basic attacks: complete.** The current build supports selecting units, terrain-aware movement, forecasts, basic weapon attacks for the Warrior and Archer, and HP/defeat updates. Mages and the Priest can move but cannot make basic attacks in this milestone. Enemy turns are explicitly idle; skills, enemy AI, rewards, and saves are not implemented yet.

See the [M1 handoff](progress/2026-12-13-m1-movement-attacks.md) for what changed, validation, limitations, and next steps. The [M0 handoff](progress/2026-12-13-m0-static-map.md) records the initial map milestone.
