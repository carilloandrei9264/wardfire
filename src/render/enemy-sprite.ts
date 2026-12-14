import type { EnemyUnit } from "../engine/map";

export function resolveEnemySprite<T>(
  enemy: Pick<EnemyUnit, "typeId" | "name">,
  sprites: Readonly<Record<string, T>>,
): T | undefined {
  const typeSprite = enemy.typeId ? sprites[enemy.typeId] : undefined;
  if (typeSprite) {
    return typeSprite;
  }

  const nameSpriteId = enemy.name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
  return sprites[nameSpriteId];
}
