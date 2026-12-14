import { describe, expect, it } from "vitest";
import { resolveEnemySprite } from "./enemy-sprite";

describe("enemy sprite lookup", () => {
  it("uses the type ID when it matches an available sprite", () => {
    const typeSprite = { id: "giant_spider" };
    const sprites = {
      giant_spider: typeSprite,
      "giant spider": { id: "unused" },
    };

    expect(
      resolveEnemySprite(
        { typeId: "giant_spider", name: "Giant Spider" },
        sprites,
      ),
    ).toBe(typeSprite);
  });

  it("falls back to the normalized name for missing or unmatched type IDs", () => {
    const sprites = {
      forest_wolf: { id: "forest_wolf" },
      forest_bandit: { id: "forest_bandit" },
    };

    expect(
      resolveEnemySprite({ name: "Forest Wolf" }, sprites),
    ).toBe(sprites.forest_wolf);
    expect(
      resolveEnemySprite(
        { typeId: "bandit", name: "Forest Bandit" },
        sprites,
      ),
    ).toBe(sprites.forest_bandit);
  });

  it("returns no sprite when neither ID nor name has an asset", () => {
    expect(
      resolveEnemySprite(
        { typeId: "training_target", name: "Training Bulwark" },
        {},
      ),
    ).toBeUndefined();
  });
});
