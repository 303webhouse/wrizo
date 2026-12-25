// STORAGE-FULL STEP 2 — a thin IndexedDB adapter, ONE ROW PER RECORD (Fable's ruling, item 3: "so a write costs what
// changed," not a whole-collection blob rewrite every time). One database, one object store per collection, each
// row keyed by the record's own `id` — `getAll()` on a store is the bulk read persistence.ts's hydrate needs; `put`
// and `delete` are the per-record writes flush() needs. Nothing here knows what a "collection" means in product
// terms; it takes store names as plain strings, so persistence.ts stays the only module that knows CollectionName.
//
// PORTED (FIX, Dec 24) onto store/persistence/*: the store names are the six collections plus the two that moved with them (Fable: the sync base and the set-aside).
// A put may be RESOLVED inside its own transaction: `resolve` sees the row the store holds NOW (another window may have written since we last agreed) and returns what to write.
// FEATURE-DETECTED, NEVER ASSUMED. A device with no IndexedDB (very old browsers; some locked-down/private
// contexts) gets `indexedDbAvailable() === false` and persistence.ts falls all the way back to the pre-step-2
// whole-blob localStorage path — this module is never touched in that case.
const DB_NAME = 'wrizo-store-v1';
const DB_VERSION = 2;   // 2: the marks and the device record (Fable, Dec 24)

/** One row a mark: `id` is collection:recordId, `at` the row's updatedAt when it was marked. */
export interface Mark { id: string; at: string }

export function indexedDbAvailable(): boolean {
  try { return typeof indexedDB !== 'undefined' && indexedDB !== null; } catch { return false; }
}

let dbPromise: Promise<IDBDatabase> | null = null;

/** Opens (or returns the already-open) database, creating one object store per name on first open. Memoised per
 *  module instance — a fresh module (a fresh import, as every harness in this repo already relies on for isolation)
 *  gets a fresh promise, never a stale handle from a previous test. */
function openDb(storeNames: readonly string[]): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    let req: IDBOpenDBRequest;
    try { req = indexedDB.open(DB_NAME, DB_VERSION); } catch (e) { reject(e); return; }
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const name of storeNames) if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: 'id' });
    };
    req.onsuccess = () => {
      // something asks to delete or upgrade the database (the harness's fresh start; a later build): let it go, and open again at the next use
      req.result.onversionchange = () => { req.result.close(); dbPromise = null; };
      resolve(req.result);
    };
    req.onerror = () => reject(req.error ?? new Error('indexedDB.open failed'));
    req.onblocked = () => reject(new Error('indexedDB.open blocked (another tab holds an older version open)'));
  });
  return dbPromise;
}

// A ROW KEEPS ITS PLACE (Fable, Dec 24). The database hands rows back by their id; the old keys kept them in the order they were made, and the app leans on that wherever two things carry one instant (a preset's three Boards,
// an import's Sections). So a number stands beside the record in its row, one more than the highest this device has given in that store, from its first write on. It is put on here and taken off here: never in the record, never sent.
const PLACE = '#place';
type Placed<T> = T & { [PLACE]?: number };
const given = new Map<string, { of: Map<string, number>; top: number }>();
function seat(name: string, id: string, stored?: number): number {
  let p = given.get(name);
  if (!p) { p = { of: new Map(), top: 0 }; given.set(name, p); }
  const at = stored ?? p.of.get(id) ?? p.top + 1;
  p.of.set(id, at);
  if (at > p.top) p.top = at;
  return at;
}
function bare<T>(row: T): T {
  if (!row || typeof row !== 'object' || !(PLACE in row)) return row;
  const out = { ...row } as Record<string, unknown>;
  delete out[PLACE];
  return out as T;
}

/** Empties one store entirely (logout: the next account must never inherit a prior one's rows). */
export async function idbClear(storeNames: readonly string[], name: string): Promise<void> {
  const db = await openDb(storeNames);
  return new Promise((resolve, reject) => {
    const tx = db.transaction(name, 'readwrite');
    tx.objectStore(name).clear();
    tx.oncomplete = () => { given.delete(name); resolve(); };
    tx.onerror = () => reject(tx.error ?? new Error('clear failed'));
  });
}

export async function idbGetAll<T>(storeNames: readonly string[], name: string): Promise<T[]> {
  const db = await openDb(storeNames);
  return new Promise((resolve, reject) => {
    const tx = db.transaction(name, 'readonly');
    const req = tx.objectStore(name).getAll();
    req.onsuccess = () => {
      const rows = (req.result ?? []) as Array<Placed<T & { id?: string; createdAt?: string }>>;
      // in their places; one from before there were places stands first, by when it was made
      rows.sort((a, b) => (a[PLACE] ?? 0) - (b[PLACE] ?? 0) || (a.createdAt ?? '').localeCompare(b.createdAt ?? ''));
      for (const r of rows) if (typeof r.id === 'string') seat(name, r.id, r[PLACE]);
      resolve(rows.map((r) => bare<T>(r)));
    };
    req.onerror = () => reject(req.error ?? new Error('getAll failed'));
  });
}

/** WHAT SPEAKS OF A ROW IS WRITTEN IN THE ROW'S OWN TRANSACTION (Fable, Dec 24): the rows of `marked` are marked unsent with them, a deleted row takes its mark along. */
/** Writes and deletes in ONE transaction (so a flush that both upserts some ids and removes others — a hard delete
 *  alongside an edit, same collection, same debounce tick — commits or fails together, never half-landed). */
export async function idbCommit<T extends { id: string }>(
  storeNames: readonly string[],
  name: string,
  puts: readonly T[],
  deletes: readonly string[] = [],
  resolveRow?: (held: T | undefined, mine: T) => T,
  marked?: ReadonlySet<string>,
): Promise<void> {
  if (puts.length === 0 && deletes.length === 0) return;
  const db = await openDb(storeNames);
  return new Promise((resolve, reject) => {
    const tx = db.transaction(marked ? [name, 'marks'] : name, 'readwrite');
    const store = tx.objectStore(name);
    const put = (row: T, stored?: number) => { store.put({ ...row, [PLACE]: seat(name, row.id, stored) }); if (marked?.has(row.id)) tx.objectStore('marks').put({ id: `${name}:${row.id}`, at: (row as { updatedAt?: string }).updatedAt ?? '' }); };
    for (const r of puts) {
      if (!resolveRow) { put(r); continue; }
      const held = store.get(r.id);
      held.onsuccess = () => { const was = held.result as Placed<T> | undefined; put(resolveRow(was && bare<T>(was), r), was?.[PLACE]); };
    }
    for (const id of deletes) { store.delete(id); given.get(name)?.of.delete(id); if (marked) tx.objectStore('marks').delete(`${name}:${id}`); }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('transaction failed'));
    tx.onabort = () => reject(tx.error ?? new Error('transaction aborted'));
  });
}

/** Marks alone: rows already written, and marks a landed push takes out. A mark newer than `upTo` is another window's later edit and stays. */
export async function idbMarks(storeNames: readonly string[], puts: readonly Mark[], drops: ReadonlyArray<{ id: string; upTo?: string }>): Promise<void> {
  const db = await openDb(storeNames);
  return new Promise((resolve, reject) => {
    const tx = db.transaction('marks', 'readwrite');
    const store = tx.objectStore('marks');
    for (const m of puts) store.put(m);
    for (const d of drops) {
      if (d.upTo === undefined) { store.delete(d.id); continue; }
      const held = store.get(d.id);
      held.onsuccess = () => { const m = held.result as Mark | undefined; if (m && m.at <= d.upTo!) store.delete(d.id); };
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('transaction failed'));
    tx.onabort = () => reject(tx.error ?? new Error('transaction aborted'));
  });
}
