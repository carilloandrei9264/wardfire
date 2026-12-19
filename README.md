# Wardfire

Wardfire is a solo, turn-based tactical RPG. The browser prototype includes a full 32-chapter campaign catalog, both route branches, 19 side missions, standalone Chapter battles, a Guild Hall, promotions, boss fights, and a clearly labeled M3 Mechanics Lab. New campaigns begin with a custom Guild leader, four starter companions, and a five-unit squad; recruits generated from story milestones and Adventure Guild offers can use all four races, 17 documented base classes, 24 subclasses, and randomized traits.

The compact battle heading and squad selector leave more room for the map. Chapter 1 uses a 24×12 battlefield; procedural campaign maps range up to 22×15, with 5–10 generated enemies. Selecting a unit shows blue movement and red attack-range tiles. After moving, choose **Attack**, **Skills**, **Defend**, **Item**, or **Wait**; switching units undoes a pending move until an action is chosen. Wait prepares a Speed-based counter when a nearby enemy lands a hit, at a cost of 5 STM. The map opens at a fit-to-view zoom; use **Fit map** to reframe it after zooming or panning, and **Enemy Threat** to preview enemy danger zones. The selected-unit action panel closes when you click another map unit or terrain; selecting the current unit again or using its squad card reopens it. It stays open while targeting an action so you can confirm.

Hover over map tiles for live unit and terrain summaries. Press **R** to inspect a tile; right-click a unit for its stats, mastery, inventory, and status sheet, or right-click open terrain for field options. The in-battle toolbar provides **Field Options**, map controls, the legend, and battle supplies; **Battle Log** is available from the turn controls. Directional facing is shown beneath standing units, and a prominent phase banner stays over the map.

The app opens on a title page, then a home menu with **Resume Chapter**, **New Game**, **Load Game**, **Settings**, **Field Guide**, **Extras**, and **Quit**. Save-slot actions (load, restart, copy, and erase) live under **Load Game**; there are three independent campaign slots. New Game leads to the campaign-mode selector and a character-creation form with a live race-art, class-emblem, and leader-name preview. Extras contains discovery-based Bestiary, Equipment, Classes, and Subclasses references. The Field Guide keeps its topics in a left-hand list with the selected instructions on the right.

The fixed authored world map and hub loop are implemented: cities and wilderness stops, a separate Adventure Guild for missions and optional recruits, a city-based Guild Hall, and limited wilderness Field Camps. The Aldermere terrain-and-roads artwork in `new-files/world_map_v2_chapters/layers/worldmap_base.png` is used as the map backdrop, with the existing travel locations positioned over it; the proposed chapter-node graph remains reference data. Generated campaign encounters scale up to 22×15 with up to 10 enemies; later Guild ranks unlock squads of up to nine. Trait names are stored and displayed, while their gameplay effects remain future work. Reference material informs broad interaction ideas only; Wardfire uses original layouts and visual design.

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
- [Guild System](assets/docs/Guild_System.md) — city Guild Hall, Adventure Guild, Field Camps, roster, dispatches, and morale
- [Battle System](assets/docs/Battle_System.md) — turns, movement, combat, and objectives
- [NPC System](assets/docs/NPC_System.md) — enemies, bosses, recruits, and traits
- [Campaign Structure](assets/docs/Campaign_Structure.md) — fixed world map, cities, wilderness, acts, routes, and missions
- [UI System Specification](assets/docs/UI_System_Specification.md) — battle HUD, world-map interactions, city services, and Field Camp screens
- [Vertical Slice Plan](assets/docs/Vertical_Slice_Plan.md) — web platform, architecture, and milestones
- [Character Art](assets/docs/Character_Art.md) — placeholder character sprites and class emblems
- [Terrain Art](assets/docs/Terrain_Art.md) — terrain, overlays, and map specifications
- [Enemy Art](assets/docs/Enemy_Art.md) — reusable enemy sprites, ranks, previews, and scale

## Project layout

- `src/data/` — chapter maps and combat runtime data
- `src/engine/` — map validation, combat formulas, movement, battle state, and tests
- `src/render/` — Canvas map renderer, camera, and assets
- `src/` — HTML controls and application styling
- `assets/docs/` — system, campaign, art, and UI design documents
- `assets/arts/character-art/` — race sprites, class emblems, and previews
- `assets/arts/terrain-art/` — terrain tiles, overlays, and previews
- `assets/arts/enemy-art/` — 78 enemy sprites, 4x previews, and region sheets
- `progress/` — dated implementation handoffs; a new report is added at each completed milestone

Chapter 1 runtime data follows the design documents. M3 map layouts, Chapter 6 reinforcement timings, and the Mechanics Lab are provisional prototype content; see the M3 handoff and Campaign Structure notes. Update the Markdown first when changing campaign rules, and keep runtime data in sync.

## Current milestone

**M3 — Slice 2: complete (2026-12-13).** Chapters 3, 6, and 7 are playable as standalone battles, with Seize, Survive, and Defeat Boss objectives; turn limits; fog and enemy visibility; a Chapter 6 opening ambush and scheduled reinforcements; Charge telegraphs and interruption; Spirit Pact echoes and riders; and enemy healing, regeneration, and support abilities.

**M4–M6: complete.** The Guild Hall, promotions, Chapter 8 boss fight, world map, Act I progression, persistent route choices, and IndexedDB campaign saves are implemented. See [M5 completion](progress/2026-12-14-m5-complete.md) and [M6 progress](progress/2026-12-14-m6-progress.md).

**M7 — Full campaign prototype: complete (2026-12-14).** Chapters 9–32, both route branches, all 19 side missions, and the full campaign world map are registered with playable procedural battle maps. Fine-authored late-campaign maps and exact enemy ability sets remain content work. See [M7 full campaign handoff](progress/2026-12-14-m7-full-campaign.md).

Full character dossiers, detailed terrain reference pages, pinch-to-zoom, and physical-device mobile validation remain deferred. The older `battle.ts` remains as the M1 engine; the app uses `slice-battle.ts`. See the [M3 completion handoff](progress/2026-12-13-m3-complete.md), [M2 completion handoff](progress/2026-12-13-m2-complete.md), [M2 implementation checkpoint](progress/2026-12-13-m2-combat-and-ui.md), [M1 handoff](progress/2026-12-13-m1-movement-attacks.md), and [M0 handoff](progress/2026-12-13-m0-static-map.md).
