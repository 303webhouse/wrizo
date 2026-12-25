// STORAGE-FULL STEP 2 — MIGRATION, ONCE, VERIFIED BY READ-BACK (TOOLS built it; FIX ports it). Each collection's old whole-blob key is written into its IndexedDB store and
// READ BACK and counted - a resolved promise is never trusted. A collection that does not verify leaves every old key where it was, and the next boot tries again.
// WHEN THE OLD COPY GOES (Fable, Oct 22 and Dec 24): signed in with nothing unsent, at once (the account is the floor). Anything else - edits the account has not taken, or
// signed out, where this device holds the only copy there is - only after a SECOND verified boot.
import { idbGetAll, idbCommit } from './idbStore';

const FLAG_KEY = 'writer-studio-idb-migration-v1';
const MOVED_AT = 'writer-studio-idb-moved-at';   // when the rows first went in: what the old keys hold from after it was written by something else
export type MigrationState = 'not-started' | 'migrated-pending-clear' | 'done';

export function getMigrationState(): MigrationState {
  try {
    const v = localStorage.getItem(FLAG_KEY);
    if (v === 'migrated-pending-clear' || v === 'done') return v;
  } catch { /* corrupt/unavailable: treat as not started */ }
  return 'not-started';
}
function setMigrationState(state: MigrationState): void {
  try { localStorage.setItem(FLAG_KEY, state); } catch { /* best-effort; this boot's own result still holds in memory */ }
}
/** Sign-out: the move stays done (the next account's rows are the database's); what older keys hold later joins it. */
export function markMoved(): void {
  setMigrationState('done');
  try { localStorage.removeItem(MOVED_AT); } catch { /* ignore */ }
}
export function clearMigrationState(): void {
  try { localStorage.removeItem(FLAG_KEY); localStorage.removeItem(MOVED_AT); } catch { /* ignore */ }
}

export interface MigrationPlan {
  storeNames: readonly string[];
  /** collection name -> its old whole-blob key. */
  legacyKeys: Readonly<Record<string, string>>;
  signedIn: boolean;
  /** records the account has not taken yet (the dirty registry) */
  unsent?: boolean;
  /** true once the app has stopped waiting and gone on with the old keys: nothing of them is then cleared */
  stop?: () => boolean;
}
export interface MigrationResult {
  state: MigrationState;
  migratedCollections: string[];
  clearedKeys: string[];
}

function readLegacyArray(key: string): Array<{ id: string }> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? (parsed as Array<{ id: string }>).filter((r) => r && typeof r.id === 'string') : [];
  } catch { return []; }
}
function clearLegacyKeys(keys: Iterable<string>, stop?: () => boolean): string[] {
  const cleared: string[] = [];
  if (stop?.()) return cleared;
  for (const key of keys) { try { localStorage.removeItem(key); cleared.push(key); } catch { /* best-effort */ } }
  return cleared;
}
/** Every old record is in its store. */
async function landed(plan: MigrationPlan, collection: string, records: readonly { id: string }[]): Promise<boolean> {
  const ids = new Set((await idbGetAll<{ id: string }>(plan.storeNames, collection)).map((r) => r.id));
  return records.every((r) => ids.has(r.id));
}

/** An older copy never goes over a newer row. */
const newerStays = <T extends { updatedAt?: string }>(held: T | undefined, mine: T): T => (held && (held.updatedAt ?? '') >= (mine.updatedAt ?? '') ? held : mine);

/** Safe to call every boot; a no-op once 'done'. */
export async function migrateLegacyStorageOnce(plan: MigrationPlan): Promise<MigrationResult> {
  const state = getMigrationState();
  const lists = Object.entries(plan.legacyKeys).map(([collection, key]) => [collection, readLegacyArray(key)] as const).filter(([, records]) => records.length > 0);
  // OLD KEYS WRITTEN AFTER THE MOVE: an older build ran here again (a rollback, then forward). Its newer copies join the store; nothing is lost.
  const joinNewer = async (list: typeof lists): Promise<boolean> => {
    for (const [collection, records] of list) {
      await idbCommit(plan.storeNames, collection, records as Array<{ id: string; updatedAt?: string }>, [], newerStays);
      if (!(await landed(plan, collection, records))) return false;
    }
    return true;
  };
  if (state === 'done') {
    if (!(await joinNewer(lists))) return { state, migratedCollections: [], clearedKeys: [] };
    return { state, migratedCollections: lists.map(([c]) => c), clearedKeys: lists.length ? clearLegacyKeys(lists.map(([c]) => plan.legacyKeys[c]), plan.stop) : [] };
  }

  if (state === 'not-started') {
    const migratedCollections: string[] = [];
    for (const [collection, records] of lists) {
      // (the flag of a move already made can be lost with a browser that dies: an older copy never goes over a newer row - Fable, Dec 24)
      await idbCommit(plan.storeNames, collection, records as Array<{ id: string; updatedAt?: string }>, [], newerStays);
      if (!(await landed(plan, collection, records))) return { state, migratedCollections, clearedKeys: [] };
      migratedCollections.push(collection);
    }
    if (plan.stop?.()) return { state, migratedCollections, clearedKeys: [] };
    try { localStorage.setItem(MOVED_AT, new Date().toISOString()); } catch { /* without it nothing old is brought back */ }
    const atOnce = plan.signedIn && !plan.unsent;
    setMigrationState(atOnce ? 'done' : 'migrated-pending-clear');
    return { state: atOnce ? 'done' : 'migrated-pending-clear', migratedCollections, clearedKeys: atOnce ? clearLegacyKeys(Object.values(plan.legacyKeys), plan.stop) : [] };
  }

  // the second, independent boot. The old copy was taken when the rows went in, and she may have deleted since (a draft is the one thing removed outright): only what it has from AFTER the move joins;
  // then the store must hold every other record the old copy does.
  let movedAt = ''; try { movedAt = localStorage.getItem(MOVED_AT) ?? ''; } catch { /* none */ }
  const later = lists.map(([c, records]) => [c, movedAt ? records.filter((r) => ((r as { updatedAt?: string }).updatedAt ?? '') > movedAt) : []] as const).filter(([, records]) => records.length > 0);
  if (!(await joinNewer(later))) return { state, migratedCollections: [], clearedKeys: [] };
  for (const [collection, records] of lists) if (collection !== 'drafts' && !(await landed(plan, collection, records))) return { state, migratedCollections: [], clearedKeys: [] };
  if (plan.stop?.()) return { state, migratedCollections: [], clearedKeys: [] };
  setMigrationState('done');
  return { state: 'done', migratedCollections: [], clearedKeys: clearLegacyKeys(Object.values(plan.legacyKeys), plan.stop) };
}
