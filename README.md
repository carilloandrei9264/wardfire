# Wardfire

Wardfire is a solo, turn-based tactical RPG. Slice 1 implementation has started: milestone M0 now displays the Chapter 1 map and placeholder units in a browser. This is a static map prototype, not a playable battle yet.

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

- `src/` — TypeScript app, map data, validation, renderer, and tests
- `assets/docs/` — authoritative design documents for Slice 1 data
- `assets/arts/character-art/` — race sprites, class emblems, and previews
- `assets/arts/terrain-art/` — terrain tiles, overlays, and previews
- `progress/` — dated implementation handoffs; a new report is added at each completed milestone

Runtime JSON is transcribed from the Markdown design documents for Slice 1. Update the Markdown first and keep the JSON in sync.

## Current milestone

**M0 — Static Chapter 1 map: complete.** The current build draws the 12×9 map, four player tokens, six enemies, and deployment spaces. The view supports zoom and panning. Battle rules and interactions are the next milestone; they are not implemented yet.

See the [M0 handoff](progress/2026-12-13-m0-static-map.md) for what changed, validation, limitations, and next steps.
