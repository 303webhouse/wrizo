// STORAGE-FULL STEP 2 — THE WRITE-AHEAD JOURNAL (TOOLS built it on Fable's ruling of Sep 30; FIX ports it). IndexedDB writes are asynchronous, and `flushNow()` promises that
// what was written is safe when it returns (every `visibilitychange: hidden` handler leans on that). So flush() writes, synchronously, the records not yet confirmed committed
// here, in the small store, and each leaves the moment its own commit succeeds. Small by construction: never a whole collection.
// PORTED CHANGE: ONE KEY PER RECORD, as the sync base does (persistence/syncBase.ts). Every window of the app shares this small store; a journal held in memory and written
// whole would let one window erase another's pending records. A writer's own token says whose commit may clear a key.
// A RECORD TOO LARGE FOR THE SMALL STORE (a dense drawing: the very thing this move is for) is not journaled, and says nothing: her words are kept by the commit, and she is told only if that fails too (the plan,
// section 3.2; core.ts reports the commit). A false "Storage full" over a device with room would be worse than the narrow window it names.

const PREFIX = 'wrizo-waj:';

export type PendingRecord<T> = { record: T; token?: string; n?: number } | { deleted: true; token?: string; n?: number };

let counter = 0;
const salt = Math.random().toString(36).slice(2, 8);
/** A token no other write anywhere holds: a commit clears only the entry it wrote itself. */
export const journalToken = (): string => `${salt}-${(counter += 1)}`;
// the order the entries were written in, across starts too: the small store lists its keys in no order, so five Boards made just before a reload came back shuffled (Fable, Dec 24)
let last = 0;
const nth = (): number => (last = Math.max(last + 1, Date.now() * 1000));

const keyOf = (collection: string, id: string): string => `${PREFIX}${collection}:${id}`;
const keys = (): string[] => {
  const out: string[] = [];
  try { for (let i = 0; i < localStorage.length; i += 1) { const k = localStorage.key(i); if (k && k.startsWith(PREFIX)) out.push(k); } } catch { /* unavailable */ }
  return out;
};
const read = (key: string): PendingRecord<unknown> | undefined => {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? 'null') as PendingRecord<unknown> | null;
    return v && typeof v === 'object' && ('record' in v || 'deleted' in v) ? v : undefined;
  } catch { return undefined; }
};
function write(key: string, value: PendingRecord<unknown>): boolean {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { try { localStorage.removeItem(key); } catch { /* unavailable */ } return false; }   // no older entry may stand for this record: a replay would bring it back over the newer copy
}

export const journalPut = <T extends { id: string }>(collection: string, record: T, token?: string): boolean => write(keyOf(collection, record.id), { record, ...(token ? { token, n: nth() } : {}) });
/** A hard delete must be journaled as such, or a crash before the commit would bring the row back. */
export const journalDelete = (collection: string, id: string, token?: string): boolean => write(keyOf(collection, id), { deleted: true, ...(token ? { token, n: nth() } : {}) });

/** Removes an entry once ITS commit is confirmed; with a token, only the entry that token wrote (a newer write of the same record stays). */
export function journalClearId(collection: string, id: string, token?: string): void {
  const key = keyOf(collection, id);
  if (token && read(key)?.token !== token) return;
  try { localStorage.removeItem(key); } catch { /* unavailable */ }
}

export const journalPeek = <T,>(collection: string, id: string): PendingRecord<T> | undefined => read(keyOf(collection, id)) as PendingRecord<T> | undefined;

/** Everything still pending, for boot replay, in the order it was written. */
export function journalReadAll(): Record<string, Record<string, PendingRecord<unknown>>> {
  const out: Record<string, Record<string, PendingRecord<unknown>>> = {};
  const all = keys().map((key) => ({ key, at: key.indexOf(':', PREFIX.length), v: read(key) })).sort((a, b) => (a.v?.n ?? 0) - (b.v?.n ?? 0));
  for (const { key, at, v } of all) {
    if (at < 0 || !v) continue;
    (out[key.slice(PREFIX.length, at)] ??= {})[key.slice(at + 1)] = v;
  }
  return out;
}
export const journalSize = (): number => keys().length;
export function journalClearAll(): void {
  for (const key of keys()) { try { localStorage.removeItem(key); } catch { /* unavailable */ } }
}
