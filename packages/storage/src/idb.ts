import { STORAGE_DB_NAME, STORAGE_SCHEMA_VERSION } from '@pahamin/contracts';

export type KeyValueStoreName = 'bundles' | 'preferences' | 'syncQueue';

export type KeyValueBackend = {
  readonly kind: 'indexeddb' | 'memory';
  readonly degraded: boolean;
  readonly degradedReason: string | null;
  get<T>(store: KeyValueStoreName, key: string): Promise<T | undefined>;
  put<T>(store: KeyValueStoreName, key: string, value: T): Promise<void>;
  delete(store: KeyValueStoreName, key: string): Promise<void>;
  keys(store: KeyValueStoreName): Promise<string[]>;
};

export function createMemoryBackend(degraded = false, degradedReason: string | null = null): KeyValueBackend {
  const stores: Record<KeyValueStoreName, Map<string, unknown>> = {
    bundles: new Map(),
    preferences: new Map(),
    syncQueue: new Map(),
  };

  return {
    kind: 'memory',
    degraded,
    degradedReason,
    async get<T>(store: KeyValueStoreName, key: string): Promise<T | undefined> {
      const value = stores[store].get(key);
      return value === undefined ? undefined : (structuredClone(value) as T);
    },
    async put<T>(store: KeyValueStoreName, key: string, value: T): Promise<void> {
      stores[store].set(key, structuredClone(value));
    },
    async delete(store: KeyValueStoreName, key: string): Promise<void> {
      stores[store].delete(key);
    },
    async keys(store: KeyValueStoreName): Promise<string[]> {
      return [...stores[store].keys()];
    },
  };
}

function openIndexedDb(factory: IDBFactory): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = factory.open(STORAGE_DB_NAME, STORAGE_SCHEMA_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      const names: KeyValueStoreName[] = ['bundles', 'preferences', 'syncQueue'];
      for (const name of names) {
        if (!db.objectStoreNames.contains(name)) {
          db.createObjectStore(name);
        }
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
    req.onblocked = () => reject(new Error('IndexedDB open blocked'));
  });
}

function runTx<T>(
  db: IDBDatabase,
  storeName: KeyValueStoreName,
  mode: IDBTransactionMode,
  op: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const req = op(tx.objectStore(storeName));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB request failed'));
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed'));
  });
}

export async function createStorageBackend(idbFactory?: IDBFactory): Promise<KeyValueBackend> {
  const factory = idbFactory ?? (typeof globalThis !== 'undefined' ? globalThis.indexedDB : undefined);
  if (!factory) {
    return createMemoryBackend(true, 'indexeddb_unavailable');
  }

  let db: IDBDatabase;
  try {
    db = await openIndexedDb(factory);
  } catch (err) {
    const reason = err instanceof Error ? err.message : 'indexeddb_open_failed';
    return createMemoryBackend(true, reason);
  }

  let fallback: KeyValueBackend | null = null;
  let degradedReason: string | null = null;

  async function withFallback<T>(op: () => Promise<T>, memOp: (m: KeyValueBackend) => Promise<T>): Promise<T> {
    if (fallback) return memOp(fallback);
    try {
      return await op();
    } catch (err) {
      degradedReason = err instanceof Error ? err.name || err.message : 'storage_write_failed';
      fallback = createMemoryBackend(true, degradedReason);
      return memOp(fallback);
    }
  }

  return {
    get kind() {
      return fallback ? 'memory' : 'indexeddb';
    },
    get degraded() {
      return fallback !== null;
    },
    get degradedReason() {
      return degradedReason;
    },
    get<T>(store: KeyValueStoreName, key: string) {
      return withFallback(
        () => runTx<T | undefined>(db, store, 'readonly', (s) => s.get(key) as IDBRequest<T | undefined>),
        (m) => m.get<T>(store, key),
      );
    },
    put<T>(store: KeyValueStoreName, key: string, value: T) {
      return withFallback(
        async () => {
          await runTx(db, store, 'readwrite', (s) => s.put(value, key));
        },
        (m) => m.put(store, key, value),
      );
    },
    delete(store: KeyValueStoreName, key: string) {
      return withFallback(
        async () => {
          await runTx(db, store, 'readwrite', (s) => s.delete(key));
        },
        (m) => m.delete(store, key),
      );
    },
    keys(store: KeyValueStoreName) {
      return withFallback(
        async () => {
          const raw = await runTx<IDBValidKey[]>(db, store, 'readonly', (s) => s.getAllKeys());
          return raw.map((k) => String(k));
        },
        (m) => m.keys(store),
      );
    },
  };
}
