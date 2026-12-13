# M1 Handoff — Movement and Basic Attacks

**Date:** 2026-12-13  
**Status:** Complete  
**Scope:** Vertical Slice Plan milestone M1

## Done

- Added combat-stat derivation and Chapter 1 combat profiles transcribed from the design documents.
- Implemented orthogonal, terrain-cost movement. Allies may be crossed but not occupied; enemies and walls block paths.
- Implemented player-phase movement, waiting, test-phase resets, weapon attack forecasts, hit/critical rolls, damage, HP, and defeat state.
- Added interactive selection, movement and attack overlays, attack confirmation, unit HP, terrain display, and battle log.
- Limited M1 basic attacks to the Warrior and Archer. All four recruits can move; caster attacks and skills are deferred, as agreed.
- Added a clear no-target message when a weapon user has no enemies in range.
- Updated the README and vertical-slice plan to show M1 complete and M2 next.

## Changed files

- `src/data/ch01.json`, `src/data/combat.json`
- `src/engine/map.ts`, `src/engine/combat.ts`, `src/engine/movement.ts`, `src/engine/battle.ts`
- `src/engine/combat.test.ts`, `src/engine/movement.test.ts`, `src/engine/battle.test.ts`
- `src/render/assets.ts`, `src/render/battle-map.ts`
- `src/app.ts`, `src/styles.css`
- `README.md`, `assets/docs/Vertical_Slice_Plan.md`

## Validation

- `npm test` — 5 test files, 19 tests passed.
- `npm run build` — TypeScript check and Vite production build passed.
- Browser check — moved Bran, previewed an attack, and defeated a wolf; the no-enemies-in-range state displays a clear message and can be cancelled.
- Mobile viewport check — at 375 CSS pixels, page width matched viewport width with no horizontal overflow. Earlier desktop and mobile interaction checks also passed.

## M1 limitations

- Enemy turns are idle. “Next test turn” resets player action allowances without running enemy AI.
- No skills, items, resource regeneration, status effects, counters, flank/rear bonuses, actual follow-up attacks, death countdown, rewards, or saves.
- Mages and the Priest have no basic weapon attack in this milestone.
- Fractional damage is floored to an integer as a provisional implementation convention; the design documents do not yet specify its rounding rule.
- Values marked proposed in the design remain provisional.

## Next

**M2 — Complete Slice 1:** implement the remaining rules and actions in the vertical-slice scope, including enemy Aggressive and Pack AI, then play Chapter 1 from deployment through victory with rewards and autosave.

## Reporting convention

Keep this handoff as milestone history. Add a new dated Markdown handoff when M2 is complete rather than overwriting earlier reports.
