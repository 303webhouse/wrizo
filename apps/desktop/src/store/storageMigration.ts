// STORAGE-FULL STEP 2 — MIGRATION, ONCE, VERIFIED BY READ-BACK (TOOLS built it; FIX ports it). Each collection's old whole-blob key is written into its IndexedDB store and
// READ BACK and counted - a resolved promise is never trusted. A collection that does not verify leaves every old key where it was, and the next boot tries again.
// WHEN THE OLD COPY GOES (Fable, Oct 22 and Dec 24): signed in with nothing unsent, at once (the account is the floor). Anything else - edits the account has not taken, or
// signed out, where this device holds the only copy there is - only after a SECOND verified boot.
import { idbGetAll, idbCommit } from './idbStore';

const FLAG_KEY = 'writer-studio-idb-migration-v1';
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
/** Logout: the next account's first boot must look again, never inherit this one's "done". */
export function clearMigrationState(): void {
  try { localStorage.removeItem(FLAG_KEY); } catch { /* ignore */ }
}

export interface MigrationPlan {
  storeNames: readonly string[];
  /** collection name -> its old whole-blob key. */
  legacyKeys: Readonly<Record<string, string>>;
  signedIn: boolean;
  /** records the account has not taken yet (the dirty registry) */
  unsent?: boolean;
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
function clearLegacyKeys(keys: Iterable<string>): string[] {
  const cleared: string[] = [];
  for (const key of keys) { try { localStorage.removeItem(key); cleared.push(key); } catch { /* best-effort */ } }
  return cleared;
}
/** Every old record is in its store. */
async function landed(plan: MigrationPlan, collection: string, records: readonly { id: string }[]): Promise<boolean> {
  const ids = new Set((await idbGetAll<{ id: string }>(plan.storeNames, collection)).map((r) => r.id));
  return records.every((r) => ids.has(r.id));
}

/** Safe to call every boot; a no-op once 'done'. */
export async function migrateLegacyStorageOnce(plan: MigrationPlan): Promise<MigrationResult> {
  const state = getMigrationState();
  const lists = Object.entries(plan.legacyKeys).map(([collection, key]) => [collection, readLegacyArray(key)] as const).filter(([, records]) => records.length > 0);
  // OLD KEYS AFTER THE MOVE: an older build ran here again (a rollback, then forward) and wrote them. Its newer copies join the store; nothing is lost.
  if (state === 'done') {
    for (const [collection, records] of lists) {
      await idbCommit(plan.storeNames, collection, records as Array<{ id: string; updatedAt?: string }>, [], (held, mine) => (held && (held.updatedAt ?? '') >= (mine.updatedAt ?? '') ? held : mine));
      if (!(await landed(plan, collection, records))) return { state, migratedCollections: [], clearedKeys: [] };
    }
    return { state, migratedCollections: lists.map(([c]) => c), clearedKeys: lists.length ? clearLegacyKeys(lists.map(([c]) => plan.legacyKeys[c])) : [] };
  }

  if (state === 'not-started') {
    const migratedCollections: string[] = [];
    for (const [collection, records] of lists) {
      await idbCommit(plan.storeNames, collection, records);
      if (!(await landed(plan, collection, records))) return { state, migratedCollections, clearedKeys: [] };
      migratedCollections.push(collection);
    }
    const atOnce = plan.signedIn && !plan.unsent;
    setMigrationState(atOnce ? 'done' : 'migrated-pending-clear');
    return { state: atOnce ? 'done' : 'migrated-pending-clear', migratedCollections, clearedKeys: atOnce ? clearLegacyKeys(Object.values(plan.legacyKeys)) : [] };
  }

  // the second, independent boot: the store still holds everything the old copy does
  for (const [collection, records] of lists) if (!(await landed(plan, collection, records))) return { state, migratedCollections: [], clearedKeys: [] };
  setMigrationState('done');
  return { state: 'done', migratedCollections: [], clearedKeys: clearLegacyKeys(Object.values(plan.legacyKeys)) };
}
