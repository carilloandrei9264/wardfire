# M0 Handoff — Static Chapter 1 Map

**Date:** 2026-12-13  
**Status:** Complete  
**Scope:** Vertical Slice Plan milestone M0 only

## Done

- Set up the Vite, TypeScript, and Vitest project with strict type checking and standard `dev`, `test`, and `build` commands.
- Transcribed Chapter 1, **A Quiet Road**, into `src/data/ch01.json`: 12×9 terrain grid, 8 deployment tiles, the four test-squad recruits at their documented join levels, and all 6 planned enemy placements.
- Added runtime map-data validation for dimensions, terrain codes, deployment count, unit placement, bounds, and overlaps.
- Built a Canvas 2D map view using the existing 16×16 terrain tiles, deployment overlay, and race sprites. Enemy tokens use their documented family colors and role glyphs.
- Added a responsive preview with party/enemy lists, a terrain legend, 1×–3× zoom controls, wheel zoom, drag panning, and keyboard camera controls.
- Updated the project README and vertical-slice plan to reflect the actual M0 implementation.

## Changed files

- `package.json`, `package-lock.json`, `.gitignore`, `tsconfig.json`, `vite.config.ts`
- `index.html`
- `src/app.ts`, `src/main.ts`, `src/styles.css`
- `src/data/ch01.json`
- `src/engine/map.ts`, `src/engine/map.test.ts`
- `src/render/assets.ts`, `src/render/battle-map.ts`, `src/render/camera.ts`, `src/render/camera.test.ts`
- `README.md`, `assets/docs/Vertical_Slice_Plan.md`

## Validation

- `npm test` — 2 test files, 6 tests passed.
- `npm run build` — TypeScript check and Vite production build passed.
- Browser check — map assets loaded and camera controls changed/restored zoom; desktop (1024px) and mobile (390px) layouts had no horizontal overflow or browser errors.
- Checked all 47 tile, sprite, and deployment-overlay source images; each is 16×16 pixels.
- `npm install` reported 0 dependency vulnerabilities.

## Not included yet

This is a static map prototype. It does not yet have unit selection, movement, attacks, damage, turn phases, AI, rewards, or saves. The roster and map are displayed but cannot be played.

## Next

**M1 — Movement and attacks:** implement unit selection, terrain-aware movement ranges and movement, basic attacks, hit/damage calculations, HP changes, and focused tests. Recheck the relevant battle, stat, terrain, and NPC rules against the design documents before implementing them; keep proposed values provisional.

## Reporting convention

Add a new dated Markdown handoff for each completed milestone. Keep earlier reports as history rather than overwriting them.
