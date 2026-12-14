# Improved Documents and Enemy Art Import

Date: 2026-12-14

## Imported

- Updated Battle, Guild, and Game Master documents moved into `assets/docs/`.
- Enemy Art document moved to `assets/docs/Enemy_Art.md`.
- 78 normal enemy sprites moved to `assets/arts/enemy-art/sprites/`.
- 78 4x enemy preview sprites moved to `assets/arts/enemy-art/sprites/x4/`.
- Four region preview sheets moved to `assets/arts/enemy-art/previews/`.

## Documentation Updates

- README design-document links and project asset layout were corrected.
- Game Master and Vertical Slice placeholder-art references now point to Enemy Art.
- Character Art references the Enemy Art document.
- Guild implementation-status notes were preserved after the updated document import.

## Runtime Integration

- Battle map asset loading now resolves enemy `typeId` values to the imported 16, 20, and 24 px enemy sprites.
- Elite units draw double rank rings; mini-bosses and bosses draw gold rings.
- Unknown generated enemy IDs retain the existing colored fallback square.
