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

## Validation

- `npm test` — 8 test files, 52 tests passed.
- `npm run build` — TypeScript check and Vite production build passed.
- Browser smoke check loaded the M4 build, confirmed the M4 prototype tag and Guild Hall button, opened a victory screen, entered the Guild Hall, and confirmed gold, reputation, roster, materials, shop, crafting, and dispatch UI render.
- Development server verified at `http://127.0.0.1:5173/`.

## Remaining M4 work

- Expand the roster beyond the Chapter 1 test squad and add persistent wound/recovery states.
- Add broader equipment and inventory screens with unit-specific loadouts.
- Expand shop stock, crafting recipes, and sale prices toward the economy tables.
- Add longer dispatch types, subclass bonuses, quest boards, dispatch rewards, and timers in all completed battle paths.
- Validate the squad filter and guild reward loop across retries and chapter changes.
