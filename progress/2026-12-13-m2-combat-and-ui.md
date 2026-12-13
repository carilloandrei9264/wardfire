# M2 Progress — Combat and Battle UI

> Historical implementation checkpoint. M2 acceptance is complete; see the [M2 completion handoff](./2026-12-13-m2-complete.md) for the final browser, persistence, and touch results.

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
- Simplified tactical controls: selecting a ready ally previews reachable tiles and attack targets; selecting a tile moves, and selecting an enemy opens its forecast without separate Move/Attack buttons.
- Made phase changes automatic after all active allies finish, while retaining an optional early-end control. Player movement and enemy turns now play step by step with short delays and locked input.
- Split enemy phase resolution into presentation-friendly steps while preserving the existing synchronous engine entry point. Clear selection and targeting when phases change.
- Improved enemy turn messages so movement and fallback behavior remain visible instead of repeating the phase-start message.
- Added animated blue movement/red attack tiles and a toggleable red enemy danger-range preview. The map now fits its canvas responsively at a larger default scale, with 1×–5× zoom.
- Added persistent Undo Move before a unit's main action; movement-origin data is saved so undo remains available after reload. Undo is disabled if the original tile is occupied or the unit has acted.
- Added concise character and terrain inspection dialogs, enemy/party info buttons, an Inspect Map mode, and right-click tile inspection. Full character dossiers and terrain pages are deferred to a later UI/content milestone.
- Kept a visible latest-event log with expandable history and made the phase banner more prominent.
- Fixed the reported victory presentation: terminal outcomes now open in a modal with rewards and a clear next action instead of appearing below the visible page.

## Changed files

- `src/app.ts`, `src/styles.css`, `src/render/battle-map.ts`
- `src/data/combat.json`, `src/data/slice1.json`
- `src/engine/combat.ts`, `src/engine/slice-battle.ts`, `src/engine/slice-battle.test.ts`
- `src/engine/save.ts`, `src/engine/save.test.ts`
- `src/render/camera.ts`, `src/render/camera.test.ts`
- `README.md`, `assets/docs/Vertical_Slice_Plan.md`

## Validation

- `npm test` — 7 test files, 34 tests passed.
- `npm run build` — TypeScript check and Vite production build passed.
- Browser smoke checks — selected and activated a unit, used a self-targeted skill, moved a unit by clicking a highlighted map tile, previewed and resolved a map-targeted attack, and restored a saved battle after reload.
- Tactical UX check — selecting Bran showed 8 reachable tiles and no separate Move or Attack buttons. Finishing all four allies with Wait automatically showed each enemy's turn and movement, then advanced to Player Phase 2.
- New interaction checks — moved and undid Bran's movement, reloaded to verify undo persisted, inspected terrain and party/enemy details, toggled enemy danger tiles, and expanded the battle log.
- Victory UI check — loaded a terminal-state save fixture and verified the victory dialog and replay button were visible; cleared the fixture and confirmed a fresh Turn 1 battle.
- Browser outcome checks — restored victory/defeat save fixtures and verified reward display, retry, retreat, save clearing, and visible malformed-save errors. These validate the UI outcome paths, not a full player-controlled battle from start to victory.
- Final responsive-map check — confirmed the full 12×9 board is visible at the fitted 4× zoom and reloaded to Turn 1 with no unit selected.
- Mobile-width check — at a 375 CSS-pixel viewport, document width did not exceed the viewport. Touch interaction was not tested.

## Remaining work / known gaps

- Independently verify a full browser battle's actual rewards persist after reload. The user reports completing a battle; the victory flow itself now opens visibly, but this pass used a terminal-state fixture to verify the dialog.
- Test touch interaction on a mobile device/emulator; only the narrow-viewport layout has been checked.

## Next

1. Perform the complete browser acceptance pass with a full played battle and mobile touch.
2. Mark M2 complete and create a final milestone handoff only after those checks pass.

The M1 handoff remains unchanged; see [M1 movement and attacks](./2026-12-13-m1-movement-attacks.md).
