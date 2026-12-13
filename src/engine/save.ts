import type { SliceBattleState } from "./slice-battle";
import { isGuildRegion, type GuildState } from "./guild";

const DATABASE_NAME = "wardfire-slice1";
const DATABASE_VERSION = 2;
const STORE_NAME = "battle-saves";
const GUILD_STORE_NAME = "guild-saves";
const BATTLE_SCHEMA_VERSION = 1;

function isGuildDispatchType(
  value: string,
): value is GuildState["dispatches"][number]["type"] {
  return ["mining", "hunting", "foraging", "fishing", "training", "trade"].includes(value);
}

function saveKeyForChapter(chapterId: string): string {
  return chapterId === "ch01" ? "chapter-1" : `chapter-${chapterId}`;
}

export interface SavedBattle {
  state: SliceBattleState;
  savedAt: number;
}

interface StoredBattle extends SavedBattle {
  key: string;
  schemaVersion: number;
}

function openDatabase(): Promise<IDBDatabase> {
  if (!("indexedDB" in globalThis)) {
    return Promise.reject(new Error("This browser does not support IndexedDB saves."));
  }
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: "key" });
      }
      if (!database.objectStoreNames.contains(GUILD_STORE_NAME)) {
        database.createObjectStore(GUILD_STORE_NAME, { keyPath: "key" });
      }
    };
    request.onsuccess = () => {
      const database = request.result;
      database.onversionchange = () => database.close();
      resolve(database);
    };
    request.onerror = () => {
      reject(request.error ?? new Error("Unable to open the battle save database."));
    };
    request.onblocked = () => {
      reject(new Error("The battle save database is blocked by another tab."));
    };
  });
}

function isBattleState(value: unknown): value is SliceBattleState {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    record.schemaVersion === 1 &&
    typeof record.turn === "number" &&
    typeof record.level === "number" &&
    ["player", "enemy", "victory", "defeat"].includes(String(record.phase)) &&
    Array.isArray(record.players) &&
    Array.isArray(record.enemies) &&
    typeof record.inventory === "object" &&
    record.inventory !== null &&
    Array.isArray(record.materials) &&
    Array.isArray(record.log)
  );
}

export function parseSavedBattle(
  value: unknown,
  expectedChapterId = "ch01",
): SavedBattle {
  if (typeof value !== "object" || value === null) {
    throw new Error("The saved battle record is malformed.");
  }
  const record = value as Partial<StoredBattle>;
  if (
    record.schemaVersion !== BATTLE_SCHEMA_VERSION ||
    record.key !== saveKeyForChapter(expectedChapterId) ||
    typeof record.savedAt !== "number" ||
    !isBattleState(record.state)
  ) {
    throw new Error("The saved battle is invalid or uses an unsupported version.");
  }
  const legacyState = record.state as SliceBattleState & {
    chapterId?: string;
    objectiveType?: SliceBattleState["objectiveType"];
    objectivePosition?: SliceBattleState["objectivePosition"];
    objectiveTargetId?: string | null;
    surviveTurns?: number | null;
    turnLimit?: number | null;
    fog?: boolean;
    pendingWaves?: SliceBattleState["pendingWaves"];
    ambushFirstPhasePending?: boolean;
  };
  if (legacyState.chapterId && legacyState.chapterId !== expectedChapterId) {
    throw new Error("The saved battle belongs to a different chapter.");
  }
  const state: SliceBattleState = {
    ...legacyState,
    chapterId: legacyState.chapterId ?? expectedChapterId,
    battleId: legacyState.battleId ?? `battle-${expectedChapterId}-${record.savedAt}`,
    usesGuildInventory: legacyState.usesGuildInventory ?? false,
    objectiveType: legacyState.objectiveType ?? "rout",
    objectivePosition: legacyState.objectivePosition ?? null,
    objectiveTargetId: legacyState.objectiveTargetId ?? null,
    surviveTurns: legacyState.surviveTurns ?? null,
    turnLimit: legacyState.turnLimit ?? null,
    fog: legacyState.fog ?? false,
    pendingWaves: legacyState.pendingWaves ?? [],
    ambushFirstPhasePending: legacyState.ambushFirstPhasePending ?? false,
    players: legacyState.players.map((player) => ({
      ...player,
      skillUses: player.skillUses ?? {},
      barrier: player.barrier ?? 0,
      pendingCharge: player.pendingCharge ?? null,
      spiritPact: player.spiritPact ?? null,
    })),
    enemies: legacyState.enemies.map((enemy) => ({
      ...enemy,
      rank: enemy.rank ?? "normal",
      barrier: enemy.barrier ?? 0,
      pendingCharge: enemy.pendingCharge ?? null,
      spiritPact: enemy.spiritPact ?? null,
    })),
  };
  return { state, savedAt: record.savedAt };
}

export async function saveBattle(state: SliceBattleState): Promise<void> {
  const chapterId = state.chapterId || "ch01";
  const key = saveKeyForChapter(chapterId);
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put({
      key,
      schemaVersion: BATTLE_SCHEMA_VERSION,
      savedAt: Date.now(),
      state,
    } satisfies StoredBattle);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => {
      reject(transaction.error ?? new Error("Unable to save the battle."));
    };
    transaction.onabort = () => {
      reject(transaction.error ?? new Error("The battle save was aborted."));
    };
  }).finally(() => database.close());
}

export async function loadBattle(chapterId = "ch01"): Promise<SavedBattle | null> {
  const key = saveKeyForChapter(chapterId);
  const database = await openDatabase();
  try {
    return await new Promise<SavedBattle | null>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).get(key);
      request.onsuccess = () => {
        if (request.result === undefined) {
          resolve(null);
          return;
        }
        try {
          resolve(parseSavedBattle(request.result, chapterId));
        } catch (error: unknown) {
          reject(error);
        }
      };
      request.onerror = () => {
        reject(request.error ?? new Error("Unable to read the saved battle."));
      };
      transaction.onabort = () => {
        reject(transaction.error ?? new Error("Reading the battle save was aborted."));
      };
      transaction.onerror = () => {
        reject(transaction.error ?? new Error("Unable to read the saved battle."));
      };
    });
  } finally {
    database.close();
  }
}

export async function deleteBattleSave(chapterId = "ch01"): Promise<void> {
  const key = saveKeyForChapter(chapterId);
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).delete(key);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => {
      reject(transaction.error ?? new Error("Unable to delete the battle save."));
    };
    transaction.onabort = () => {
      reject(transaction.error ?? new Error("Deleting the battle save was aborted."));
    };
  }).finally(() => database.close());
}

export async function saveGuild(state: GuildState): Promise<void> {
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(GUILD_STORE_NAME, "readwrite");
    transaction.objectStore(GUILD_STORE_NAME).put({
      key: "guild",
      schemaVersion: 1,
      savedAt: Date.now(),
      state,
    });
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Unable to save the guild."));
  }).finally(() => database.close());
}

export async function saveBattleAndGuild(
  state: SliceBattleState,
  guild: GuildState,
): Promise<void> {
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME, GUILD_STORE_NAME], "readwrite");
    transaction.objectStore(STORE_NAME).put({
      key: saveKeyForChapter(state.chapterId),
      schemaVersion: BATTLE_SCHEMA_VERSION,
      savedAt: Date.now(),
      state,
    } satisfies StoredBattle);
    transaction.objectStore(GUILD_STORE_NAME).put({
      key: "guild",
      schemaVersion: 1,
      savedAt: Date.now(),
      state: guild,
    });
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Unable to save battle and guild progress."));
    transaction.onabort = () => reject(transaction.error ?? new Error("Saving battle and guild progress was aborted."));
  }).finally(() => database.close());
}

export function parseGuildState(value: unknown): GuildState {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("The guild save is malformed.");
  }
  const record = value as Partial<GuildState>;
  if (
    record.schemaVersion !== 1 ||
    typeof record.gold !== "number" ||
    typeof record.reputation !== "number" ||
    !Array.isArray(record.roster) ||
    !Array.isArray(record.squadIds) ||
    typeof record.inventory !== "object" ||
    record.inventory === null ||
    typeof record.materials !== "object" ||
    record.materials === null ||
    !Array.isArray(record.dispatches)
  ) {
    throw new Error("The guild save is invalid or uses an unsupported version.");
  }
  return {
    ...record,
    appliedBattleIds: Array.isArray(record.appliedBattleIds) ? record.appliedBattleIds : [],
    ownedEquipment: Array.isArray(record.ownedEquipment) ? record.ownedEquipment : [],
    dispatchLog: Array.isArray(record.dispatchLog) ? record.dispatchLog : [],
    completedBattles: typeof record.completedBattles === "number" ? record.completedBattles : 0,
    roster: record.roster.map((unit) => {
      if (typeof unit !== "object" || unit === null || typeof unit.id !== "string") {
        throw new Error("The guild roster contains a malformed unit.");
      }
      return {
        ...unit,
        experience: typeof unit.experience === "number" ? unit.experience : 0,
        masteryPoints: typeof unit.masteryPoints === "number" ? unit.masteryPoints : 0,
        equipment: Array.isArray(unit.equipment) ? unit.equipment : [],
      };
    }),
    dispatches: record.dispatches.map((dispatch) => {
      const savedType = String(dispatch.type);
      const type = savedType === "gathering" ? "mining" : savedType;
      if (!isGuildDispatchType(type)) {
        throw new Error(`The guild save contains an unsupported dispatch type "${savedType}".`);
      }
      const region = dispatch.region === undefined ? "whispering-forest" : dispatch.region;
      if (!isGuildRegion(region)) {
        throw new Error(`The guild save contains an unsupported dispatch region "${String(region)}".`);
      }
      return {
        ...dispatch,
        type,
        region,
        duration: typeof dispatch.duration === "number"
          ? dispatch.duration
          : dispatch.battlesRemaining,
      };
    }),
  } as GuildState;
}

export async function loadGuild(): Promise<GuildState | null> {
  const database = await openDatabase();
  try {
    return await new Promise<GuildState | null>((resolve, reject) => {
      const transaction = database.transaction(GUILD_STORE_NAME, "readonly");
      const request = transaction.objectStore(GUILD_STORE_NAME).get("guild");
      request.onsuccess = () => {
        const record = request.result as { key?: string; schemaVersion?: number; state?: unknown } | undefined;
        if (!record) {
          resolve(null);
          return;
        }
        if (record.key !== "guild" || record.schemaVersion !== 1 || !record.state) {
          reject(new Error("The guild save is invalid or uses an unsupported version."));
          return;
        }
        try {
          resolve(parseGuildState(record.state));
        } catch (error: unknown) {
          reject(error);
        }
      };
      request.onerror = () => reject(request.error ?? new Error("Unable to read the guild save."));
    });
  } finally {
    database.close();
  }
}
