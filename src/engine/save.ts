import type { SliceBattleState } from "./slice-battle";

const DATABASE_NAME = "wardfire-slice1";
const DATABASE_VERSION = 1;
const STORE_NAME = "battle-saves";
const SAVE_KEY = "chapter-1";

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

export function parseSavedBattle(value: unknown): SavedBattle {
  if (typeof value !== "object" || value === null) {
    throw new Error("The saved battle record is malformed.");
  }
  const record = value as Partial<StoredBattle>;
  if (
    record.schemaVersion !== DATABASE_VERSION ||
    record.key !== SAVE_KEY ||
    typeof record.savedAt !== "number" ||
    !isBattleState(record.state)
  ) {
    throw new Error("The saved battle is invalid or uses an unsupported version.");
  }
  return { state: record.state, savedAt: record.savedAt };
}

export async function saveBattle(state: SliceBattleState): Promise<void> {
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put({
      key: SAVE_KEY,
      schemaVersion: DATABASE_VERSION,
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

export async function loadBattle(): Promise<SavedBattle | null> {
  const database = await openDatabase();
  try {
    return await new Promise<SavedBattle | null>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).get(SAVE_KEY);
      request.onsuccess = () => {
        if (request.result === undefined) {
          resolve(null);
          return;
        }
        try {
          resolve(parseSavedBattle(request.result));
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

export async function deleteBattleSave(): Promise<void> {
  const database = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).delete(SAVE_KEY);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => {
      reject(transaction.error ?? new Error("Unable to delete the battle save."));
    };
    transaction.onabort = () => {
      reject(transaction.error ?? new Error("Deleting the battle save was aborted."));
    };
  }).finally(() => database.close());
}
