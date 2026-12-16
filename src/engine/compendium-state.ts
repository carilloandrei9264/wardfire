export interface CompendiumDiscoveries {
  bestiary: string[];
  classes: string[];
  subclasses: string[];
  skills: string[];
  equipment: string[];
}

export const COMPENDIUM_STORAGE_KEY = "wardfire-global-compendium";

export function emptyCompendiumDiscoveries(): CompendiumDiscoveries {
  return {
    bestiary: [],
    classes: [],
    subclasses: [],
    skills: [],
    equipment: [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readIds(value: unknown, key: keyof CompendiumDiscoveries): string[] {
  if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) {
    throw new Error(`Invalid compendium discoveries for "${key}".`);
  }
  return [...new Set(value)];
}

export function parseCompendiumDiscoveries(value: unknown): CompendiumDiscoveries {
  if (!isRecord(value) || value.version !== 1) {
    throw new Error("Unsupported compendium discovery data.");
  }
  return {
    bestiary: readIds(value.bestiary, "bestiary"),
    classes: readIds(value.classes, "classes"),
    subclasses: readIds(value.subclasses, "subclasses"),
    skills: readIds(value.skills, "skills"),
    equipment: readIds(value.equipment, "equipment"),
  };
}

export function mergeCompendiumDiscoveries(
  current: CompendiumDiscoveries,
  additions: Partial<CompendiumDiscoveries>,
): CompendiumDiscoveries {
  return {
    bestiary: [...new Set([...current.bestiary, ...(additions.bestiary ?? [])])],
    classes: [...new Set([...current.classes, ...(additions.classes ?? [])])],
    subclasses: [...new Set([...current.subclasses, ...(additions.subclasses ?? [])])],
    skills: [...new Set([...current.skills, ...(additions.skills ?? [])])],
    equipment: [...new Set([...current.equipment, ...(additions.equipment ?? [])])],
  };
}

export function readGlobalCompendiumDiscoveries(): CompendiumDiscoveries {
  try {
    const stored = globalThis.localStorage.getItem(COMPENDIUM_STORAGE_KEY);
    return stored ? parseCompendiumDiscoveries(JSON.parse(stored) as unknown) : emptyCompendiumDiscoveries();
  } catch (error: unknown) {
    console.error("Wardfire could not read global compendium discoveries.", error);
    return emptyCompendiumDiscoveries();
  }
}

export function writeGlobalCompendiumDiscoveries(
  discoveries: CompendiumDiscoveries,
): boolean {
  try {
    globalThis.localStorage.setItem(
      COMPENDIUM_STORAGE_KEY,
      JSON.stringify({ version: 1, ...discoveries }),
    );
    return true;
  } catch (error: unknown) {
    console.error("Wardfire could not save global compendium discoveries.", error);
    return false;
  }
}
