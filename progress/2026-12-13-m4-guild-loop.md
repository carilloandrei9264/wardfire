# M4 Guild Loop — Implementation Checkpoint

**Date:** 2026-12-13
**Status:** In progress
**Scope:** Vertical Slice Plan milestone M4

## Done

- Added a persistent Guild Hall saved through the existing IndexedDB save database.
- Added rank and reputation foundations, with a Rank 1 guild, 4-unit squad limit, and 2 dispatch slots.
- Added roster and squad management with at least one squad member enforced.
- Added class-compatible equipment: Iron Sword, Oak Bow, Healing Staff, and Ember Staff.
- Applied equipped attack, magic, and defense bonuses to battle combat derivation.
- Added shop purchases for Potions and Phoenix Downs.
- Added material selling and Potion crafting from Herb and Clean Water.
- Added battle-timed Mining and Training dispatch foundations with return timers.
- Connected battle victories to guild gold, reputation, and material drops.
- Added a top-bar Guild Hall entry point and victory-screen camp entry.
- Added focused Guild Hall unit tests and preserved the existing M3 save compatibility.
- Connected guild inventory and unit experience to campaign battle creation; used items and earned XP persist back to the guild.
- Added equipped-stat application and purchase-based ownership for the prototype weapons.
- Made victory/retreat processing idempotent by battle ID, and atomically saves terminal battle state with guild rewards.
- Fixed battle-save record versioning after the IndexedDB database version increase.
- Added Training and Trade dispatch actions, including mastery-point, gold, and gathered-material rewards.
- Added Hunting, Foraging, and Fishing dispatches, rank-locked gathering durations, and yield scaling from duration, party size, and matching specialists.
- Added Whispering Forest ambush risk to gathering returns, reduced by Scouts and further reduced for Hunting by Hunters; ambushes halve the material yield with floor rounding.
- Added recent dispatch return messages for gathering, Trade, and Training; existing saves default the new history to empty.
- Added legacy save migration from the earlier generic gathering dispatch type.
- Added the initial persistent Wounded state: a wounded unit is excluded from the next battle and recovers after a completed battle.
- Kept the M3 Mechanics Lab outside the campaign guild economy.

## Validation

- `npm test` — 8 test files, 66 tests passed.
- `npm run build` — TypeScript check and Vite production build passed.
- Earlier browser smoke check loaded the M4 build without runtime errors, opened the Guild Hall, removed a unit from the squad, and confirmed the idle unit exposes dispatch actions. The new recent-returns display has not yet been smoke-checked in a browser.

## Remaining M4 work

- Expand the roster beyond the Chapter 1 test squad and add persistent wound/recovery states.
- Add broader equipment and inventory screens with unit-specific loadouts.
- Expand shop stock, crafting recipes, and sale prices toward the economy tables.
- Add Performance, Gambling Den, Diplomacy, Recon, Research, and Appraisal dispatches, plus quest-board behavior and region-specific material pools and ambush values.
- Expand the recruit roster and add the remaining Wounded recovery/camp services.
- Add more equipment, crafting recipes, and economy-table stock/price rules.
- Validate the battle → camp → next battle loop across retries, reloads, dispatches, and chapter changes.
- Smoke-check dispatch return history in the Guild Hall UI.
