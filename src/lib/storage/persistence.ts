import {
  ActiveCookSession,
  CookingTimer,
  GroceryItem,
  PantryCategory,
  PantryItem,
  Recipe,
  ThemeMode,
  UnitSystem,
} from '@/types/recipe';

const DB_NAME = 'cooking-idol-db';
const DB_VERSION = 1;
const STORE_NAME = 'kv';
const LOCAL_PREFIX = 'cooking-idol:';

export interface PersistedState {
  recipes: Recipe[];
  groceryList: GroceryItem[];
  pantryItems: PantryItem[];
  pantryCategories: PantryCategory[];
  cookSessions: ActiveCookSession[];
  activeCookRecipeId: string | null;
  timers: CookingTimer[];
  theme: ThemeMode;
  unitSystem: UnitSystem;
}

// Keep heavy payloads (especially compressed uploaded recipe photos) strictly in IndexedDB
// so localStorage never hits 5MB quota limits.
const LIGHTWEIGHT_KEYS = new Set<keyof PersistedState>([
  'theme',
  'unitSystem',
  'activeCookRecipeId',
]);

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB open error'));
  });
}

async function idbGet<T>(key: string): Promise<T | null> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(value, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Gracefully ignore when IndexedDB is blocked (e.g. strict private browsing)
  }
}

function lsGet<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`${LOCAL_PREFIX}${key}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function lsSet<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${LOCAL_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export async function loadPersistedValue<T>(key: keyof PersistedState): Promise<T | null> {
  const fromIdb = await idbGet<T>(key);
  if (fromIdb !== null && fromIdb !== undefined) return fromIdb;
  // Seamless fallback to legacy localStorage entries during upgrades
  return lsGet<T>(key);
}

export async function savePersistedValue<T>(key: keyof PersistedState, value: T): Promise<void> {
  if (LIGHTWEIGHT_KEYS.has(key)) {
    lsSet(key, value);
  }
  await idbSet(key, value);
}
