# M2 Progress — Combat and Battle UI

**Date:** 2026-12-13  
**Status:** In progress  
**Scope:** Vertical Slice Plan milestone M2

## Done in this work session

- Added the M2 battle engine with player actions, turn-owner cooldown/status timing, enemy AI, resources, fall/revival, defeat/victory, rewards, drops, and level-ups.
- Replaced the M1-only app controls with the M2 battle UI: level-gated skills, items, movement, basic attacks and forecasts, Guard, Wait, facing, enemy-phase control, outcomes, and supplies.
- Updated the Canvas renderer for M2 units and visible fallen-unit countdown markers.
- Added IndexedDB autosave/restore integration; surfaced database errors in the UI and fixed malformed-save parsing so it rejects the load promise.
- Added battle-save parsing tests.
- Updated the README and Vertical Slice Plan to reflect M2 progress without marking the milestone complete.
- Clarified the status scope with the user: status types and combos that Chapter 1 cannot currently apply are deferred; acceptance covers effects with a real Chapter 1 source.

## Changed files

- `src/app.ts`, `src/styles.css`, `src/render/battle-map.ts`
- `src/data/combat.json`, `src/data/slice1.json`
- `src/engine/combat.ts`, `src/engine/slice-battle.ts`, `src/engine/slice-battle.test.ts`
- `src/engine/save.ts`, `src/engine/save.test.ts`
- `README.md`, `assets/docs/Vertical_Slice_Plan.md`

## Validation

- `npm test` — 7 test files, 31 tests passed.
- `npm run build` — TypeScript check and Vite production build passed.
- Browser smoke checks — selected and activated a unit, used a self-targeted skill, moved a unit by clicking a highlighted map tile, previewed and resolved a map-targeted attack, advanced through an enemy phase, and restored a saved battle after reload.
- Browser outcome checks — restored victory/defeat save fixtures and verified reward display, retry, retreat, save clearing, and visible malformed-save errors. These validate the UI outcome paths, not a full player-controlled battle from start to victory.
- Mobile-width check — at a 375 CSS-pixel viewport, document width did not exceed the viewport. Touch interaction was not tested.

## Remaining work / known gaps

- Play a full browser battle from a fresh start through victory and verify its actual rewards persist after reload; the current outcome-screen checks use saved fixtures.
- Test touch interaction on a mobile device/emulator; only the narrow-viewport layout has been checked.

## Next

1. Perform the complete browser acceptance pass with a full played battle and mobile touch.
2. Mark M2 complete and create a final milestone handoff only after those checks pass.

The M1 handoff remains unchanged; see [M1 movement and attacks](./2026-12-13-m1-movement-attacks.md).
