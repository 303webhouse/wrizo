import { noteSyncBase, setBoardBase, useBaseRows, useCursorRows } from './syncBase';
import { cloneJson } from './cloneJson';
import type { Project, StoryPlan, SessionLog, Draft, JournalEntry, Drawer } from '../../types';
import { reportFlushFailed, reportFlushOk, reportStorageUsage, reportStorageUsageFraction } from '../storageHealth';
import { isSignedOutHere } from '../signedOutHere';
import { isStaleClient } from '../staleClient';
import { indexedDbAvailable, idbGetAll, idbCommit, idbClear, idbMarks, type Mark } from '../idbStore';
import { journalPut, journalDelete, journalClearId, journalReadAll, journalClearAll, journalToken } from '../writeAheadJournal';
import { migrateLegacyStorageOnce, getMigrationState, markMoved } from '../storageMigration';

// ---------------------------------------------------------------------------
// Storage adapter (A2)
//
// Persistence is now a thin adapter over an in-memory cache:
//   - The cache is hydrated from localStorage once, at module init.
//   - Every getter reads the cache synchronously, so call sites stay unchanged
//     and no longer parse JSON on every read.
//   - Every setter mutates the cache, stamps `updatedAt` (and an id if new),
//     marks the record dirty for the future sync engine, and schedules a
//     coalesced localStorage write (~300ms) per collection.
//
// This is the local half of offline-first sync: the dirty registry and
// subscribe() exist for the sync engine (W2) and reactive screens, but no
// network code lives here.
// ---------------------------------------------------------------------------

export const KEYS = {
  projects: 'writer-studio-projects',
  storyPlans: 'writer-studio-story-plans',
  sessions: 'writer-studio-sessions',
  drafts: 'writer-studio-drafts',
  journalEntries: 'writer-studio-journal-entries',
  drawers: 'writer-studio-drawers',
} as const;

export type CollectionName = keyof typeof KEYS;
export type DirtyCollection = CollectionName;

interface Cache {
  projects: Project[];
  storyPlans: StoryPlan[];
  sessions: SessionLog[];
  drafts: Draft[];
  journalEntries: JournalEntry[];
  drawers: Drawer[];
}

// #76 part 3: the raw string each collection key held when this window last agreed with the store (boot, its own write, another window's write). flush() compares it with what the store holds NOW: a difference means another window wrote since.
export const lastRaw: Record<string, string | null | undefined> = {};

function hydrate<T>(key: string): T[] {
  try {
    const data = localStorage.getItem(key);
    lastRaw[key] = data;
    return data ? (JSON.parse(data) as T[]) : [];
  } catch {
    // Corrupt or unavailable storage must never crash boot — start empty.
    return [];
  }
}

// STORAGE STEP 2 (TOOLS' design, FIX's port; Fable's go, Dec 24): where the browser has IndexedDB, the device's copy lives there, one row a record; the cache stays the only thing anyone reads. It is filled by
// `storageReady` (below), which the app waits for before it draws anything (main.tsx): the first boot after the move must never show an empty app. Without IndexedDB, the old whole-key path, unchanged.
let idbOn = indexedDbAvailable();
/** Every store the device database holds: the six collections, the two that moved with them, and what speaks of the rows (the marks, whose device this is, how far the sync has read). */
export const STORES = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers', 'syncBases', 'aside', 'marks', 'device'] as const;

export const cache: Cache = idbOn ? { projects: [], storyPlans: [], sessions: [], drafts: [], journalEntries: [], drawers: [] } : {
  projects: hydrate<Project>(KEYS.projects),
  storyPlans: hydrate<StoryPlan>(KEYS.storyPlans),
  sessions: hydrate<SessionLog>(KEYS.sessions),
  drafts: hydrate<Draft>(KEYS.drafts),
  journalEntries: hydrate<JournalEntry>(KEYS.journalEntries),
  drawers: hydrate<Drawer>(KEYS.drawers),
};

// #76 PART 1 - WHAT THE BROWSER'S STORE HOLDS FOR EACH RECORD, as far as this window knows: the record's `updatedAt` the last time this window's cache and the store agreed on it (at boot, after this window wrote it, or after it took
// another window's copy). A record whose `updatedAt` differs from that has been changed HERE and not yet written ("unflushed", at most the 300 ms of the debounce); a record whose `updatedAt` matches has nothing in it
// the store does not already have, so another window's newer copy may replace it. (The sync registry's "dirty" is a different thing: it means not yet pushed to the account, and stays set for as long as a device is offline.)
export const onDisk: Record<'projects' | 'storyPlans' | 'sessions' | 'drafts' | 'journalEntries' | 'drawers', Map<string, string>> = {
  projects: new Map(), storyPlans: new Map(), sessions: new Map(), drafts: new Map(), journalEntries: new Map(), drawers: new Map(),
};
// and, for the pages, the TEXT the store held then: the starting point of a three-way merge of two windows' words (store/textMerge.ts). Memory only; the strings are the cache's own, not copies.
export const onDiskText = new Map<string, string>();
export function noteOnDisk(name: keyof typeof onDisk): void {
  const m = onDisk[name];
  m.clear();
  for (const r of cache[name] as Array<{ id: string; updatedAt: string }>) if (r && r.id) m.set(r.id, r.updatedAt);
  if (name === 'journalEntries') { onDiskText.clear(); for (const e of cache.journalEntries) if (e && e.id && typeof e.text === 'string') onDiskText.set(e.id, e.text); }
}
// registered by syncApply.ts (which imports this file): what to do with another window's write that this window finds in the store just before its own write
let preFlush: ((name: CollectionName, raw: string | null) => void) | null = null;
export function setPreFlush(fn: (name: CollectionName, raw: string | null) => void): void { preFlush = fn; }
export function isUnflushed(name: keyof typeof onDisk, rec: { id: string; updatedAt: string }): boolean { return onDisk[name].get(rec.id) !== rec.updatedAt; }
if (!idbOn) (Object.keys(onDisk) as Array<keyof typeof onDisk>).forEach(noteOnDisk);

// Records returned to callers are cloned so the cache is never mutated by
// reference, and so each read yields a fresh object (screens that re-fetch
// after a write and feed the result to setState rely on a new reference to
// re-render — this matches the previous JSON.parse-per-read behavior).
// HER DRAWING IS COPIED ONLY WHEN SOMEBODY ASKS FOR IT, AND CHEAPLY (Fable, Dec 25, 4:13). A Page of 3,000 strokes was copied point by point at every read of it, hundreds of reads as it opened and three at every
// key: her words waited three seconds. The copy is a new list, new strokes and new lists of points. A point, once her pen has put it down, is never changed (an edit makes new ones), so the points are shared:
// a few thousandths for 3,000 strokes, and only for a reader who looks at the drawing.
const COPY_LATER = 64;   // fewer strokes than this are quicker copied than put off
const copyStroke = (one: unknown): unknown => {
  const points = (one as { points?: unknown } | null)?.points;
  return Array.isArray(points) ? { ...(one as object), points: points.slice() } : cloneJson(one);
};
export function clone<T>(value: T): T {
  const strokes = (value as { strokes?: unknown } | null | undefined)?.strokes;
  if (!Array.isArray(strokes) || strokes.length < COPY_LATER) return cloneJson(value);
  const bare: Record<string, unknown> = {};
  for (const k of Object.keys(value as object)) bare[k] = k === 'strokes' ? [] : (value as Record<string, unknown>)[k];   // the same keys in the same order
  const out = cloneJson(bare);
  const held = strokes.slice();   // the list as it stands now, whatever its giver does with it afterwards
  let copy: unknown;
  Object.defineProperty(out, 'strokes', { enumerable: true, configurable: true, get: () => (copy ??= held.map(copyStroke)), set: (next: unknown) => { copy = next; } });
  return out as T;
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

// the dirty registry is PERSISTED: getDirtyRecords() filters the cache by this set, so a memory-only set lost every pending row on reload, invisibly [persistence §2]

export const DIRTY_KEY = 'writer-studio-dirty-v1';

export const COLLECTIONS = Object.keys(KEYS) as CollectionName[];

function emptyDirty(): Record<CollectionName, Set<string>> {
  return {
    projects: new Set(),
    storyPlans: new Set(),
    sessions: new Set(),
    drafts: new Set(),
    journalEntries: new Set(),
    drawers: new Set(),
  };
}

function hydrateDirty(): Record<CollectionName, Set<string>> {
  const sets = emptyDirty();
  try {
    const raw = localStorage.getItem(DIRTY_KEY);
    if (!raw) return sets;
    const parsed = JSON.parse(raw) as Partial<Record<CollectionName, unknown>>;
    for (const name of COLLECTIONS) {
      const ids = parsed?.[name];
      if (!Array.isArray(ids)) continue;
      // Prune to ids that still have a record in the cache. A persisted id
      // whose row never reached disk — the tab died inside the 300ms write
      // window — would otherwise be a phantom that pushes nothing (there is no
      // record to send) while `applyCollection()` skips that id as "a local
      // unsynced edit" forever, so the server's own copy could never land.
      // Pruning at the one moment both halves are on the table makes the
      // restore self-healing instead of a new way to strand a row.
      const live = new Set((cache[name] as { id: string }[]).map(r => r.id));
      for (const id of ids) {
        if (typeof id === 'string' && (idbOn || live.has(id))) sets[name].add(id);   // (on IndexedDB the rows are not read yet: pruned once they are, below)
      }
    }
  } catch {
    // Corrupt or unavailable storage must never crash boot — start empty.
  }
  return sets;
}

// the id journal is written from flush(), in the same moment as the collection; its own write failure is reported under its own name (dirtyJournal), since a saved-but-unmarked row would never push [persistence §3]
const DIRTY_JOURNAL_REPORT_NAME = 'dirtyJournal';

// B10.1 - A STALE TAB IS READ-ONLY. Every tab on this origin shares one localStorage and flushes its WHOLE cache over the
// collection keys, so an old tab that kept saving would overwrite what the live tab wrote. While the stale-client flag is
// set the automatic writes below are held (the edits stay in memory, and the dirty set with them); the single exception is
// flushForReload(), the writer's own Reload, which MERGES its unsent edits into storage once (see below) so they survive into
// the new build.
function writesHeld(): boolean { return isStaleClient() || claimedElsewhere; }
// TRUST, piece D: another window moved the records off this device's working store (store/deviceWords.ts); this one holds its writes until it has reloaded
let claimedElsewhere = false;
export function holdWritesForClaim(): void { claimedElsewhere = true; }

export function persistDirty(): void {
  if (writesHeld()) return;
  try {
    const out: Record<string, string[]> = {};
    for (const name of COLLECTIONS) out[name] = [...dirty[name]];
    localStorage.setItem(DIRTY_KEY, JSON.stringify(out));
    reportFlushOk(DIRTY_JOURNAL_REPORT_NAME);
  } catch {
    // Storage full/unavailable — never throw into a write path.
    reportFlushFailed(DIRTY_JOURNAL_REPORT_NAME);
  }
  keepMarks();
}

export const dirty: Record<CollectionName, Set<string>> = hydrateDirty();

export interface DirtyRecords {
  projects: Project[];
  storyPlans: StoryPlan[];
  sessions: SessionLog[];
  drafts: Draft[];
  journalEntries: JournalEntry[];
  drawers: Drawer[];
}

export function getDirtyRecords(): DirtyRecords {
  return {
    projects: cache.projects.filter(r => dirty.projects.has(r.id)).map(clone),
    storyPlans: cache.storyPlans.filter(r => dirty.storyPlans.has(r.id)).map(clone),
    sessions: cache.sessions.filter(r => dirty.sessions.has(r.id)).map(clone),
    drafts: cache.drafts.filter(r => dirty.drafts.has(r.id)).map(clone),
    journalEntries: cache.journalEntries.filter(r => dirty.journalEntries.has(r.id)).map(clone),
    drawers: cache.drawers.filter(r => dirty.drawers.has(r.id)).map(clone),
  };
}

// DRAFTS INTEGRITY - AN ID IS ONLY UNIQUE WITHIN ITS COLLECTION. A project draft is stored under its project's id, so project P and
// draft P are two different records that share one id. This used to take bare ids and clear each from ALL SIX dirty sets, so landing
// project P also cleared draft P's dirty mark: if the draft's own request then failed (or the draft was edited meanwhile) the edit was
// no longer dirty, was never retried, and stayed on this device only. A record is now cleaned in ITS OWN collection and no other.
export function markClean(items: ReadonlyArray<{ collection: DirtyCollection; id: string }>): void {
  for (const { collection, id } of items) dirty[collection].delete(id);
  persistDirty();
  // STORAGE-FULL STEP 1 — a successful push is the one thing that can move the sync notice from "changes not yet in
  // the account" to "safe in the account" while storage stays failed; nothing previously told a reactive listener
  // that dirty state had changed here (only a collection write or a subscribe-worthy read did). This was the one
  // real gap: every other mutator already calls notify() (see upsert()); this is the one that did not.
  notify();
}

// STORAGE-FULL STEP 1 — true while ANY collection still has a record the account does not have yet. Cheap: reads
// each dirty Set's own size, no cloning (unlike getDirtyRecords(), built for pushing the records themselves, not
// for answering "is there anything to push").
export function hasDirtyRecords(): boolean {
  return COLLECTIONS.some((name) => dirty[name].size > 0);
}

// LOGOUT SAFETY — how many records the account does not have yet. Rejected records stay dirty, so they count here too.
export function countDirtyRecords(): number {
  return COLLECTIONS.reduce((n, name) => n + dirty[name].size, 0);
}

// Item 89 — test/inspection seam (this file's own established pattern; see
// `window.wrizoCreateJournalPage` below). The registry is module-private and
// the whole defect was that its survival across a reload could not be
// observed, so the harness needs to read it the way sync does: after the
// bundle re-hydrates, not through the localStorage key it happens to use.
// Never read by app code.
if (typeof window !== 'undefined') {
  (window as unknown as { wrizoDirty?: unknown }).wrizoDirty = {
    key: DIRTY_KEY,
    ids: (): Record<string, string[]> => {
      const out: Record<string, string[]> = {};
      for (const name of COLLECTIONS) out[name] = [...dirty[name]];
      return out;
    },
    records: (): DirtyRecords => getDirtyRecords(),
  };
}

// One-time journal backfill (journal-resync patch). Pre-D2, the client pushed
// journal entries and marked them clean even though the old server silently
// dropped them — so every pre-existing entry sits in localStorage flagged
// "synced" while the server never stored it. Re-flag ALL entries dirty (include
// soft-deleted, so tombstones travel) so they push once against the new server.
// Touches neither the cache nor updatedAt — LWW + stable ids make a re-push of an
// entry the server already has a no-op. The sync loop fires this exactly once,
// gated on the new server's response shape + a localStorage flag.
export function markAllJournalEntriesDirty(): void {
  for (const e of cache.journalEntries) dirty.journalEntries.add(e.id);
  // Touches no collection, so no flush would carry the journal — write it here.
  persistDirty();
}

// --- Subscriptions --------------------------------------------------------
// The sync engine and reactive screens subscribe to cache changes.

type Listener = () => void;
const listeners = new Set<Listener>();

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notify(): void {
  listeners.forEach(listener => {
    try {
      listener();
    } catch {
      // A misbehaving listener must never break a write path.
    }
  });
}

// --- Debounced writes -----------------------------------------------------
// One timer per collection. The first dirtying write in a window schedules a
// flush; further writes within that ~300ms window coalesce into it. This caps
// localStorage at ~3 writes/sec even under continuous typing while still
// guaranteeing words reach disk within 300ms (no debounce starvation).

const FLUSH_DELAY = 300;
export const flushTimers: Record<CollectionName, ReturnType<typeof setTimeout> | null> = {
  projects: null,
  storyPlans: null,
  sessions: null,
  drafts: null,
  journalEntries: null,
  drawers: null,
};

// STORAGE-FULL STEP 1 — each collection's own last-known SERIALIZED LENGTH (characters, not bytes yet — doubled below
// for a UTF-16 estimate), updated the moment `flush()` re-stringifies it. Summing these is the app's whole footprint
// without re-reading anything from disk a second time; seeded from the RAW on-disk string at boot so a session with
// no edits at all still reports an accurate figure the first time `maybeReportStorageUsage()` runs.
const lastFlushedChars: Partial<Record<CollectionName, number>> = {};
if (!idbOn) for (const name of COLLECTIONS) {
  try { lastFlushedChars[name] = localStorage.getItem(KEYS[name])?.length ?? 0; } catch { lastFlushedChars[name] = 0; }
}
let lastUsageCheckAt = 0;
const USAGE_CHECK_MIN_INTERVAL_MS = 4000; // a fill this app can warn "before" never needs sub-second resolution
function maybeReportStorageUsage(): void {
  const now = Date.now();
  if (now - lastUsageCheckAt < USAGE_CHECK_MIN_INTERVAL_MS) return;
  lastUsageCheckAt = now;
  let totalChars = 0;
  for (const name of COLLECTIONS) totalChars += lastFlushedChars[name] ?? 0;
  try { totalChars += localStorage.getItem(DIRTY_KEY)?.length ?? 0; } catch { /* ignore */ }
  reportStorageUsage(totalChars * 2); // UTF-16: 2 bytes/char, the same estimate every localStorage-quota discussion uses
}
// One check at boot (unthrottled — lastUsageCheckAt starts at 0), so a writer who opens a near-full device and only
// READS this session still gets the warning, not only one who happens to type first.
if (!idbOn) maybeReportStorageUsage();

// the browser's own estimate, for the warning (Fable, Dec 24): throttled as the old count is
function maybeReportQuota(): void {
  const now = Date.now();
  if (now - lastUsageCheckAt < USAGE_CHECK_MIN_INTERVAL_MS) return;
  lastUsageCheckAt = now;
  const store = typeof navigator === 'undefined' ? undefined : (navigator as Navigator).storage;
  void store?.estimate?.().then((r) => { if (r.usage !== undefined && r.quota) reportStorageUsageFraction(r.usage / r.quota); }).catch(() => {});
}

// WHAT THE DEVICE STORE HOLDS, as far as this window knows: each record's own stored words. A flush writes only the records whose words differ (changed in place or anew), and removes what the cache no longer has.
type Row = { id: string; updatedAt: string };
const held: Record<CollectionName, Map<string, string>> = { projects: new Map(), storyPlans: new Map(), sessions: new Map(), drafts: new Map(), journalEntries: new Map(), drawers: new Map() };
// a logout moves the epoch: a commit queued before it says nothing about the account that follows
let epoch = 0;

// THE HARNESS READS WHAT REACHED THE DEVICE (Fable's shim, Dec 24): when it asks (window.__wzMirror), the rows of each collection are kept under the old key's name, and its getItem answers from them. A row is
// there once flush() has put it on the device (journaled, and on its way into the database), exactly when the old key used to hold it - 75 checks flush and read in one step. A commit that fails takes its rows
// back out and says so on the console, and the harness fails the file.
const mirror = (): Record<string, unknown> | undefined => (typeof window === 'undefined' ? undefined : (window as unknown as { __wzMirror?: Record<string, unknown> }).__wzMirror);
const committed: Record<CollectionName, Map<string, string>> = { projects: new Map(), storyPlans: new Map(), sessions: new Map(), drafts: new Map(), journalEntries: new Map(), drawers: new Map() };
function showCommitted(name: CollectionName): void {
  const m = mirror();
  if (!m) return;
  const list = (filling[name] as Row[]).flatMap((r) => { const json = committed[name].get(r.id); return json ? [json] : []; });
  m[KEYS[name]] = list.length ? `[${list.join(',')}]` : undefined;
}

// ANOTHER WINDOW (#76, row by row; Fable, Dec 24). IndexedDB raises no `storage` event: each window tells the others what it has committed over a BroadcastChannel, and they take it in by the same rules as before
// (persistence/syncApply.ts applyOtherWindowWrite, the hook preFlush). A write that has not been heard yet is met inside the write itself: the stored row is read first, and merged when it is not the one we knew.
const channel: BroadcastChannel | null = idbOn && typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('wrizo-store') : null;
(channel as unknown as { unref?: () => void } | null)?.unref?.();

// A SAVED COPY IS BIG, AND IS ONLY EVER WRITTEN WHOLE (persistence/copies.ts): whether the store still holds the one this window knows is told by its time and
// length, so neither a start nor a flush serialises a novel for every copy (twenty of them cost a start some 45 ms). Every other row is told by its whole
// serialisation, as ever.
const isCopy = (name: CollectionName, id: string): boolean => name === 'drafts' && id.startsWith('copy-');
const heldForm = (name: CollectionName, r: Row): string => (isCopy(name, r.id) ? `${r.updatedAt} ${(r as { text?: string }).text?.length ?? 0}` : JSON.stringify(r));

function meetStored(name: CollectionName, known: ReadonlyMap<string, string | undefined>, stored: Row | undefined, mine: Row): Row {
  const before = known.get(mine.id);
  if (!stored || before === undefined || !preFlush) return mine;
  if (heldForm(name, stored) === before) return mine;
  const theirs = JSON.stringify(stored);
  if (theirs === JSON.stringify(mine)) return mine;
  const was = (isCopy(name, mine.id) ? { id: mine.id, updatedAt: before.split(' ')[0] } : JSON.parse(before)) as Row & { text?: string };
  onDisk[name].set(mine.id, was.updatedAt);   // ours counts as not yet written, so the two are merged, never one over the other
  if (name === 'journalEntries' && typeof was.text === 'string') onDiskText.set(mine.id, was.text);
  preFlush(name, `[${theirs}]`);
  const merged = (filling[name] as Row[]).find((r) => r.id === mine.id);
  if (!merged) return mine;
  held[name].set(merged.id, heldForm(name, merged));
  return JSON.parse(JSON.stringify(merged)) as Row;
}

if (channel) channel.onmessage = (e: MessageEvent): void => {
  const msg = e.data as { name?: CollectionName | Side; rows?: string[]; dels?: string[] } | null;
  if (!msg || !msg.name) return;
  if (isSide(msg.name)) {
    for (const json of msg.rows ?? []) { const r = JSON.parse(json) as SideRow; side[msg.name].set(r.id, r); }
    for (const id of msg.dels ?? []) side[msg.name].delete(id);
    return;
  }
  if (!(msg.name in KEYS) || isSignedOutHere() || claimedElsewhere) return;
  const name = msg.name, rows = Array.isArray(msg.rows) ? msg.rows : [];
  if (rows.length && preFlush) preFlush(name, `[${rows.join(',')}]`);
  // (`held` names only records this window has: one it did not take in is never taken for one it removed)
  const have = new Set((cache[name] as Row[]).map((r) => r.id));
  for (const json of rows) { const r = JSON.parse(json) as Row; if (have.has(r.id)) held[name].set(r.id, isCopy(name, r.id) ? heldForm(name, r) : json); if (mirror()) committed[name].set(r.id, json); }
  for (const id of msg.dels ?? []) {
    const list = cache[name] as Row[], i = list.findIndex((r) => r.id === id);
    held[name].delete(id); committed[name].delete(id);
    if (i >= 0 && !isUnflushed(name, list[i])) { list.splice(i, 1); onDisk[name].delete(id); notify(); }
  }
  showCommitted(name);
  // where ours differs from what the store now holds, ours goes back to it (the newer of the two, or the merge)
  if ((cache[name] as Row[]).some((r) => held[name].get(r.id) !== heldForm(name, r))) scheduleFlush(name);
};

function flushRows(name: CollectionName): void {
  const known = held[name], live = new Set<string>(), puts: Array<[Row, string, string]> = [];
  for (const r of cache[name] as Row[]) {
    if (!r || !r.id) continue;
    live.add(r.id);
    const form = heldForm(name, r);
    if (known.get(r.id) !== form) puts.push([r, isCopy(name, r.id) ? JSON.stringify(r) : form, form]);
  }
  const dels = [...known.keys()].filter((id) => !live.has(id));
  if (puts.length === 0 && dels.length === 0) { persistDirty(); return; }
  // THE JOURNAL FIRST, synchronously: by the time flush() returns, what changed is safe, whatever the commit below does
  const token = journalToken(), at = epoch;
  const before = new Map(puts.map(([r]) => [r.id, known.get(r.id)]));   // what this window last knew the store to hold
  const unsent = new Set(puts.filter(([r]) => dirty[name].has(r.id)).map(([r]) => r.id));
  for (const [r] of puts) if (unsent.has(r.id)) marked.set(`${name}:${r.id}`, r.updatedAt);
  for (const id of dels) marked.delete(`${name}:${id}`);
  for (const [r, , form] of puts) { if (journalPut(name, r, token)) onlyInMemory.delete(`${name}:${r.id}`); else onlyInMemory.add(`${name}:${r.id}`); known.set(r.id, form); }
  for (const id of dels) { journalDelete(name, id, token); known.delete(id); onlyInMemory.delete(`${name}:${id}`); }
  if (mirror()) { for (const [r, json] of puts) committed[name].set(r.id, json); for (const id of dels) committed[name].delete(id); showCommitted(name); }
  noteOnDisk(name);   // #76: what this window changed is now kept
  const written: string[] = [];
  const landing: Promise<boolean> = intoEmptied(() => idbCommit(STORES, name, puts.map(([, json]) => JSON.parse(json) as Row), dels, (stored, mine) => { const out = meetStored(name, before, stored, mine); written.push(JSON.stringify(out)); return out; }, unsent)).then(() => {
    if (at !== epoch) return false;
    unwritten.delete(name);
    channel?.postMessage({ name, rows: written, dels });
    for (const [r] of puts) { journalClearId(name, r.id, token); confirmed[name].add(r.id); onlyInMemory.delete(`${name}:${r.id}`); }
    for (const id of dels) { journalClearId(name, id, token); confirmed[name].delete(id); }
    reportFlushOk(name);
    return true;
  }).catch(() => {
    if (at !== epoch) return false;
    unwritten.add(name);
    for (const [r, , form] of puts) if (known.get(r.id) === form) known.delete(r.id);   // written again at the next flush; the journal still holds it
    for (const id of unsent) marked.delete(`${name}:${id}`);
    if (mirror()) { for (const [r] of puts) committed[name].delete(r.id); showCommitted(name); console.error(`WZ-STORE-COMMIT-FAILED ${name}`); }
    reportFlushFailed(name);   // the edit stays in the journal and the cache
    return false;
  }).finally(() => { onTheWay.delete(landing); });
  onTheWay.add(landing);
  persistDirty();
  maybeReportQuota();
}

function flush(name: CollectionName): void {
  if (writesHeld()) return;
  if (idbOn) { flushRows(name); return; }
  // #76 part 3: a flush writes the whole collection, so before it does, look at what the store holds. If another window has written since this one last looked (and its storage event has not been heard yet), take its records in first:
  // a record this window has changed and not yet written is MERGED with the other window's copy (their words and ours), never written over it.
  if (preFlush) {
    try {
      const now = localStorage.getItem(KEYS[name]);
      if (now !== lastRaw[KEYS[name]]) { lastRaw[KEYS[name]] = now; preFlush(name, now); }
    } catch { /* an unreadable store is flushed as it always was */ }
  }
  const json = JSON.stringify(cache[name]);
  try {
    localStorage.setItem(KEYS[name], json);
    lastRaw[KEYS[name]] = json;
    noteOnDisk(name);   // #76: the store now holds every record as this window has it
    // STORAGE-FULL STEP 1 — the OTHER half of the catch below: a write that succeeds after a device WAS failing
    // (the writer freed space, or the browser recovered) clears that collection's failed flag. See storageHealth.ts.
    reportFlushOk(name);
  } catch {
    // Storage full/unavailable — never throw into a write path. NO LONGER SILENT past this function, though:
    // reportFlushFailed tells the writer (via the sync notice) and, on the edge into failure, asks sync.ts to push
    // the in-memory copy at once — the cache above still holds the edit; only THIS DEVICE'S OWN COPY of it could not
    // be written. See storageHealth.ts's own header for the reasoning and the three things this now does.
    reportFlushFailed(name);
  }
  // the id journal rides with the data: whenever a record reaches disk, the fact that it is unpushed does too [persistence §4]
  persistDirty();
  // STORAGE-FULL STEP 1 — throttled so continuous typing (this fires up to ~3x/sec) never turns a usage check into
  // its own cost. `json.length` is what THIS collection just attempted to write; combined with the other
  // collections' own last-known sizes below it is the whole app's footprint, without re-reading anything from disk.
  lastFlushedChars[name] = json.length;
  maybeReportStorageUsage();
}

export function scheduleFlush(name: CollectionName): void {
  if (flushTimers[name] !== null) return;
  flushTimers[name] = setTimeout(() => {
    flushTimers[name] = null;
    flush(name);
  }, FLUSH_DELAY);
}

// Force every pending debounced write to localStorage synchronously. Call this
// when the page is about to be torn down (tab hide, route change) — a scheduled
// 300ms write would otherwise be lost if the page dies first. localStorage
// writes are synchronous, so the data is durable before the handler returns.
export function flushNow(): void {
  (Object.keys(KEYS) as CollectionName[]).forEach(name => {
    if (flushTimers[name] !== null) {
      clearTimeout(flushTimers[name]!);
      flushTimers[name] = null;
    }
    flush(name);
  });
}

// every mutating test seam flushes, made true here for the whole file and enforced by seed-guard.mjs: a write is debounced, and a fixture that reloads first loses it; product code keeps its own debounced cadence [persistence §5]
export function durableSeam<A extends unknown[], R>(fn: (...args: A) => R): (...args: A) => R {
  return (...args: A): R => { const out = fn(...args); flushNow(); return out; };
}

// Generic upsert: stamp updatedAt, replace-or-insert in the cache, mark dirty,
// schedule a write, and notify subscribers.
export function upsert<T extends { id: string; updatedAt: string }>(
  name: CollectionName,
  collection: T[],
  record: T,
): void {
  // THE BELT (logout flush) — a device that has signed out keeps nothing of the writer's. From the moment the
  // signed-out flag is set, no record is written: a late timer or an editor's unmount flush that runs after the wipe
  // can no longer recreate a row (saveDraft is an upsert and WOULD create one) that the next account would then push.
  // Pulled records do not come through here (applyCollection writes them), and a sign-in clears the flag first.
  if (isSignedOutHere()) return;
  const index = collection.findIndex(r => r.id === record.id);
  // HER CHANGE IS ALWAYS LATER THAN THE COPY IT STARTED FROM: that copy may come from a device whose clock is ahead of this one's, and the account takes only a newer stamp (Fable, Dec 24)
  const now = new Date().toISOString(), was = index >= 0 ? Date.parse(collection[index].updatedAt) : NaN;
  record.updatedAt = Date.parse(now) > was || Number.isNaN(was) ? now : new Date(was + 1).toISOString();
  // #79: the page is about to go dirty for the first time since its last sync: keep the text it has NOW (the server's, as this device last saw it) as the base of a later merge (persistence/syncBase.ts)
  if (name === 'journalEntries' && index >= 0 && !dirty[name].has(record.id)) {
    noteSyncBase(record.id, (collection[index] as unknown as { text?: unknown }).text, (collection[index] as unknown as { updatedAt: string }).updatedAt);
    setBoardBase(collection[index] as unknown as JournalEntry);
  }
  if (index >= 0) {
    collection[index] = record;
  } else {
    collection.push(record);
  }
  dirty[name].add(record.id);
  scheduleFlush(name);
  notify();
}

// ---- boot: the device's copy read into the cache -------------------------------------------------------------------

/** Whether this device keeps its copy in IndexedDB (reload.ts journals by it). */
export const onIndexedDb = (): boolean => idbOn;

const hasUnsent = (): boolean => COLLECTIONS.some((name) => dirty[name].size > 0);
// signed in: this browser has synced and has not signed out since (the account is then the floor under the old copy)
const signedInHere = (): boolean => { try { return !isSignedOutHere() && localStorage.getItem('writer-studio-last-sync') !== null; } catch { return false; } };

// the lists as load() fills them (the watched getters below are for everyone else)
const lists = (): Record<CollectionName, unknown[]> => Object.fromEntries(COLLECTIONS.map((n) => [n, filling[n]])) as Record<CollectionName, unknown[]>;
const filling = Object.fromEntries(COLLECTIONS.map((n) => [n, cache[n] as unknown[]])) as Record<CollectionName, unknown[]>;

// on with the old keys, as before the move
function toOldKeys(): void {
  idbOn = false;
  useBaseRows(null);
  unwatch();
  for (const name of COLLECTIONS) { const list = lists()[name]; list.length = 0; list.push(...hydrate<unknown>(KEYS[name])); noteOnDisk(name); }
}

// A DATABASE THAT NEVER ANSWERS (Safari has done this; Fable, Dec 24) would leave a blank screen for ever. After eight seconds the app either goes on or says so. A late answer then changes nothing here.
// THE OLD KEYS MAY BE TAKEN ONLY WHILE NOTHING HAS MOVED (Fable, 7:22): once rows are in the database, the old keys are a photograph of that first boot - what she wrote since is only in the database, and
// writing on the old words would lose it at the next boot. Then it is the unreadable page, with its Reload.
const nothingMoved = (): boolean => getMigrationState() === 'not-started';
let gaveUp = false;
const answerWithin = (): number => (typeof window === 'undefined' ? undefined : (window as unknown as { __wzStoreWaitMs?: number }).__wzStoreWaitMs) ?? 8000;
// (where rows have moved, the page goes up and the start WAITS: an answer that comes late starts the app - Fable, 8:32)
const slowly: Array<() => void> = [];
let slow = false;
/** Told when the wait is over and the database, which holds her rows, has not answered. */
export function onStoreSlow(fn: () => void): void { if (slow) fn(); else slowly.push(fn); }
function within(run: Promise<void>): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (nothingMoved()) { gaveUp = true; toOldKeys(); resolve(); }
      else { slow = true; slowly.splice(0).forEach((fn) => fn()); }
    }, answerWithin());
    run.then(() => { clearTimeout(timer); resolve(); }, (e) => { clearTimeout(timer); reject(e); });
  });
}

// SIGN OUT, A WINDOW CLOSED AT ONCE (Fable, 8:32): the emptying is noted in the small store first, and a start that finds the note finishes it before anything is read
const EMPTYING = 'writer-studio-idb-emptying';
const empty = (): Promise<unknown> => Promise.all(STORES.filter((s) => s !== 'aside').map((s) => idbClear(STORES, s)));
// WHILE THE NOTE STANDS the next start empties the store, so nothing is written into it before it is empty (Fable, Dec 24): a write empties first, then writes. Where that fails too, the write fails and the journal keeps it.
let emptying: Promise<void> | null = null;
const noted = (): boolean => { try { return localStorage.getItem(EMPTYING) !== null; } catch { return false; } };
function emptyNow(): Promise<void> {
  const run: Promise<void> = empty().then(() => { if (emptying === run) localStorage.removeItem(EMPTYING); }).finally(() => { if (emptying === run) emptying = null; });
  return (emptying = run);
}
// (writes held back this way go in the order they were made: a later one never overtakes an earlier one, or the older copy would land on top)
let tail: Promise<void> | null = null;
function intoEmptied(write: () => Promise<void>): Promise<void> {
  if (!tail && !noted()) return write();
  const at = epoch;   // a write still waiting when she signs out again is dropped with the account that made it
  const run = (tail ?? Promise.resolve()).then(() => (noted() ? emptying ?? emptyNow() : undefined)).then(() => (at === epoch ? write() : undefined));
  const next: Promise<void> = run.then(() => {}, () => {}).then(() => { if (tail === next) tail = null; });
  tail = next;
  return run;
}
const oldKeysHold = (): boolean => Object.values(KEYS).some((k) => { try { return localStorage.getItem(k) !== null; } catch { return false; } });

async function load(): Promise<void> {
  const listed = COLLECTIONS.map((name) => [name, [...dirty[name]]] as const);   // what the small store listed, before anything here adds to it
  const brought = new Set<string>(), since = new Set<string>();   // came in from the old keys at this start; written while this loaded
  try {
    if (localStorage.getItem(EMPTYING) !== null) { await empty(); localStorage.removeItem(EMPTYING); }
    // ask before anything is written down: a database that will not answer, with nothing moved, leaves the old keys as today
    if (nothingMoved()) await idbGetAll(STORES, 'projects');
    if (gaveUp) return;
    const [kept] = await idbGetAll<Device>(STORES, 'device');
    if (gaveUp) return;
    if (kept) { device = kept; putBackSmall(kept); }
    for (const name of COLLECTIONS) for (const r of hydrate<Row>(KEYS[name])) if (r && r.id) brought.add(`${name}:${r.id}`);
    const moving = await migrateLegacyStorageOnce({ storeNames: STORES, legacyKeys: KEYS, signedIn: signedInHere(), unsent: hasUnsent(), stop: () => gaveUp });
    if (gaveUp) return;
    // a move that did not verify is no move: this start runs on the old keys, whole, and the next one tries again
    if (moving.state === 'not-started' && oldKeysHold()) { toOldKeys(); return; }
    await loadSides();
    if (gaveUp) return;
    for (const name of COLLECTIONS) {
      const rows = await idbGetAll<Row>(STORES, name);
      if (gaveUp) return;
      const list = filling[name] as Row[];
      // what was written while this loaded stays (the newer copy wins)
      const mine = new Map(list.map((r) => [r.id, r]));
      for (const r of rows) { held[name].set(r.id, heldForm(name, r)); confirmed[name].add(r.id); }
      if (mirror()) for (const r of rows) committed[name].set(r.id, JSON.stringify(r));
      list.length = 0;
      for (const r of rows) { const m = mine.get(r.id); if (m && m.updatedAt > r.updatedAt) since.add(`${name}:${r.id}`); list.push(m && m.updatedAt > r.updatedAt ? m : r); mine.delete(r.id); }
      for (const id of mine.keys()) since.add(`${name}:${id}`);
      list.push(...mine.values());
    }
    for (const m of await idbGetAll<Mark>(STORES, 'marks')) marked.set(m.id, m.at);
    if (gaveUp) return;
  } catch (error) {
    // the database will not answer. While nothing has moved the old keys hold everything: go on with them. After that, never an older or an empty app (Fable): the caller says so.
    if (gaveUp) return;
    if (!nothingMoved()) throw error;
    toOldKeys();
    return;
  }
  unwatch();
  const journaled = journalReadAll();
  // WHICH ARE UNSENT: the database's marks; the small store's list only adds what the journal holds, what the old keys just brought and what was written while this loaded - and counts alone before the first mark was ever kept
  if (device.marks) for (const [name, ids] of listed) for (const id of ids) { const key = `${name}:${id}`; if (!marked.has(key) && !journaled[name]?.[id] && !brought.has(key) && !since.has(key)) dirty[name].delete(id); }
  for (const key of marked.keys()) { const i = key.indexOf(':'), name = key.slice(0, i) as CollectionName; dirty[name]?.add(key.slice(i + 1)); }
  // REPLAY: what the journal still holds was never confirmed. The newer copy wins (the stale tab's Reload journals this way too: persistence/reload.ts); what it adds is written by the flush below and then cleared.
  for (const [collection, bucket] of Object.entries(journaled)) {
    if (isSide(collection)) {
      const puts = Object.values(bucket).flatMap((e) => ('record' in e ? [e.record as SideRow] : [])), dels = Object.entries(bucket).flatMap(([id, e]) => ('deleted' in e ? [id] : []));
      void sideWrite(collection, puts, dels);
      continue;
    }
    if (!(collection in KEYS)) continue;
    const name = collection as CollectionName, list = cache[name] as Row[];
    for (const [id, entry] of Object.entries(bucket)) {
      const i = list.findIndex((r) => r.id === id);
      if ('deleted' in entry) { if (i >= 0) list.splice(i, 1); else journalClearId(name, id); continue; }
      const record = entry.record as Row;
      if (i >= 0 && list[i].updatedAt > record.updatedAt) { journalClearId(name, id); continue; }
      if (i >= 0) list[i] = record; else list.push(record);
      if (held[name].get(id) === heldForm(name, record as Row)) journalClearId(name, id);
    }
  }
  const m = mirror();
  if (m) { for (const name of COLLECTIONS) showCommitted(name); m.ready = true; }
  for (const name of COLLECTIONS) {
    const live = new Set((cache[name] as Row[]).map((r) => r.id));
    for (const id of [...dirty[name]]) if (!live.has(id)) dirty[name].delete(id);
    noteOnDisk(name);
  }
  flushNow();
  if (!device.marks) keepDevice({ marks: true });   // (after the flush: the marks are in before the database's list is taken for the whole one)
  notify();
}

// A READ BEFORE THE CACHE IS FILLED WOULD SEE AN EMPTY DEVICE, and could write over what is there: each is noted (window.wrizoEarlyReads), and a check holds the list empty.
const early: string[] = [];
function watch(): void {
  for (const name of COLLECTIONS) Object.defineProperty(cache, name, { configurable: true, enumerable: true, get: () => { early.push(`${name} ${new Error().stack?.split('\n')[2]?.trim() ?? ''}`); return filling[name]; } });
}
function unwatch(): void {
  for (const name of COLLECTIONS) Object.defineProperty(cache, name, { configurable: true, enumerable: true, writable: true, value: filling[name] });
}
if (typeof window !== 'undefined') (window as unknown as { wrizoEarlyReads?: string[] }).wrizoEarlyReads = early;

if (idbOn) useBaseRows({ get: (id) => sideGet('syncBases', id), all: () => sideRows('syncBases'), write: (puts, dels) => { void sideWrite('syncBases', puts, dels); }, stored: () => idbGetAll<SideRow>(STORES, 'syncBases') });

// no database at all, on a device whose rows have moved (a private window of another kind, a browser that switched it off): the same refusal, never the old words
function refused(): Promise<void> {
  const no = Promise.reject(new Error('this device has moved to the database and the browser offers none'));
  no.catch(() => { /* main.tsx shows the unreadable page */ });
  return no;
}

/** Resolves once the cache holds what this device keeps. The app draws nothing before it (main.tsx). */
export const storageReady: Promise<void> = idbOn ? (watch(), within(load())) : nothingMoved() ? Promise.resolve() : refused();

/** Sign-out: the device database is emptied with everything else (persistence/syncApply.ts clearWorkingStore) - all but what was set aside for another writer. */
export function forgetDeviceStore(): void {
  epoch += 1;
  for (const name of COLLECTIONS) { held[name].clear(); committed[name].clear(); confirmed[name].clear(); showCommitted(name); }
  side.syncBases.clear();
  journalClearAll();
  marked.clear(); unwritten.clear(); onTheWay.clear(); onlyInMemory.clear(); device = { id: 'device' };
  if (!idbOn) return;
  // THE MOVE STAYS DONE (Fable, 8:32): the next account's rows live in the database, and "not started" would hand it the empty old keys. What an older build writes later still joins under `done`.
  markMoved();
  try { localStorage.setItem(EMPTYING, '1'); } catch { /* no room for the note: the emptying below still runs */ }
  void emptyNow().catch(() => { /* the note stays: the next write, or the next start, empties first */ });
  keepDevice({ owner: smallGet(OWNER), lastSync: null, marks: true });   // (written once the emptying is done)
}

// ---- what speaks of the rows is kept with the rows (Fable, Dec 24, 10:15) -------------------------------------------
// Chrome puts the small store on the disk five seconds after its first change and then about once a minute; the database holds a write at once. A browser that dies would come back with her rows and a minute-old
// list of what is unsent, owner and cursor. So the database keeps them: one row a mark (two windows never rub out each other's), and one record for the device. The small store is filled from them at a start.
const marked = new Map<string, string>();   // collection:id -> at: the marks the database holds, as far as this window knows
function keepMarks(): void {
  if (!idbOn) return;
  const puts: Mark[] = [], drops: Array<{ id: string; upTo?: string }> = [];
  // (a record not yet written is left to the flush that writes it, which marks it in that transaction)
  for (const name of COLLECTIONS) for (const id of dirty[name]) { const key = `${name}:${id}`, at = onDisk[name].get(id); if (at !== undefined && !marked.has(key)) { puts.push({ id: key, at }); marked.set(key, at); } }
  for (const key of marked.keys()) { const i = key.indexOf(':'), name = key.slice(0, i) as CollectionName, id = key.slice(i + 1); if (!dirty[name]?.has(id)) { drops.push({ id: key, upTo: onDisk[name]?.get(id) }); marked.delete(key); } }
  if (puts.length === 0 && drops.length === 0) return;
  void intoEmptied(() => idbMarks(STORES, puts, drops)).catch(() => { for (const p of puts) marked.delete(p.id); });
}
/** The marks as the database holds them now: another window's among them. */
export async function storedMarks(): Promise<Partial<Record<CollectionName, string[]>>> {
  const out: Partial<Record<CollectionName, string[]>> = {};
  if (!idbOn) return out;
  for (const m of await idbGetAll<Mark>(STORES, 'marks')) { const i = m.id.indexOf(':'); (out[m.id.slice(0, i) as CollectionName] ??= []).push(m.id.slice(i + 1)); }
  return out;
}

interface Device { id: 'device'; owner?: string | null; lastSync?: string | null; marks?: boolean }
let device: Device = { id: 'device' };
const OWNER = 'wz.owner', LAST_SYNC = 'writer-studio-last-sync';   // (store/deviceWords.ts and store/sync.ts write and read them)
const smallGet = (key: string): string | null => { try { return localStorage.getItem(key); } catch { return null; } };
function putBackSmall(kept: Device): void {
  for (const [key, value] of [[OWNER, kept.owner], [LAST_SYNC, kept.lastSync]] as const) { if (value === undefined) continue; try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch { /* read-only: the database still says */ } }
}
export function keepDevice(patch: Omit<Device, 'id'>): void {
  if (!idbOn || writesHeld()) return;
  device = { ...device, ...patch };
  void intoEmptied(() => idbCommit<Device>(STORES, 'device', [{ id: 'device', ...patch }], [], (held, mine) => ({ ...held, ...mine }))).catch(() => { /* the next write of it carries it */ });
}
const onTheWay = new Set<Promise<boolean>>(), unwritten = new Set<CollectionName>();   // row writes not yet answered; collections whose last write failed
// a row the small store would not hold (too large, or the store is full) and the database has not answered for: until it does, nobody may say it is saved (store/saveHerWords.ts; Fable, Dec 24)
const onlyInMemory = new Set<string>();
export const keptNowhereYet = (): boolean => onlyInMemory.size > 0;
/** The sync's cursor moves only with, or after, the rows it covers: a cursor that ran ahead of them would never ask for them again. */
useCursorRows(keepCursor);
export function keepCursor(value: string | null): void {
  if (!idbOn) return;
  if (value === null) { keepDevice({ lastSync: null }); return; }
  for (const name of COLLECTIONS) if (flushTimers[name] !== null || unwritten.has(name)) { if (flushTimers[name] !== null) clearTimeout(flushTimers[name]!); flushTimers[name] = null; flush(name); }
  const at = epoch;
  void Promise.all([...onTheWay]).then((ok) => { if (at === epoch && ok.every(Boolean)) keepDevice({ lastSync: value }); });
}

// ---- what only the store may say (Fable, 8:32: no product file outside the store reads the old keys) -------------
const confirmed: Record<CollectionName, Set<string>> = { projects: new Set(), storyPlans: new Set(), sessions: new Set(), drafts: new Set(), journalEntries: new Set(), drawers: new Set() };
/** Whether this record is on the device: in the journal or in its row (the old path: in its key). */
export function isKept(name: CollectionName, id: string): boolean {
  if (!idbOn) return (localStorage.getItem(KEYS[name]) ?? '').includes(id);
  return confirmed[name].has(id) || journalReadAll()[name]?.[id] !== undefined;
}
/** The old key's rows, on the old path only: another window may have written what this one has not heard. */
export function oldRows(name: CollectionName): Array<{ id: string; updatedAt: string }> {
  if (idbOn) return [];
  try { const v: unknown = JSON.parse(localStorage.getItem(KEYS[name]) ?? '[]'); return Array.isArray(v) ? (v as Array<{ id: string; updatedAt: string }>) : []; } catch { return []; }
}

// ---- the two that moved with the collections (Fable, Dec 24): the sync base and what is set aside -------------------
// Read at once from memory, written a row at a time, and told to the other windows. The callers keep their own rules (persistence/syncBase.ts, store/deviceWords.ts).

export type Side = 'syncBases' | 'aside';
export type SideRow = { id: string; updatedAt: string } & Record<string, unknown>;
const side: Record<Side, Map<string, SideRow>> = { syncBases: new Map(), aside: new Map() };
const isSide = (name: string): name is Side => name === 'syncBases' || name === 'aside';

export const sideRows = (s: Side): SideRow[] => [...side[s].values()];
export const sideGet = (s: Side, id: string): SideRow | undefined => side[s].get(id);

/** True once the database holds it. A sync base is journaled too (it is written just before the edit it belongs to); what is set aside is never cleared elsewhere until this answers. */
export function sideWrite(s: Side, puts: SideRow[], dels: string[] = []): Promise<boolean> {
  for (const r of puts) side[s].set(r.id, r);
  for (const id of dels) side[s].delete(id);
  if (s === 'aside') noteGone(dels);
  const token = journalToken(), journaled = s === 'syncBases';
  if (journaled) { for (const r of puts) journalPut(s, r, token); for (const id of dels) journalDelete(s, id, token); }
  return (s === 'aside' ? idbCommit(STORES, s, puts, dels) : intoEmptied(() => idbCommit(STORES, s, puts, dels))).then(() => {
    if (journaled) { for (const r of puts) journalClearId(s, r.id, token); for (const id of dels) journalClearId(s, id, token); }
    channel?.postMessage({ name: s, rows: puts.map((r) => JSON.stringify(r)), dels });
    return true;
  }, () => { if (!journaled) for (const r of puts) side[s].delete(r.id); reportFlushFailed('journalEntries'); return false; });
}

/** Every collection as the database holds it now (another window may have written what this one has not heard). */
export async function storedNow(): Promise<Record<CollectionName, Array<{ id: string; updatedAt: string }>>> {
  const out = {} as Record<CollectionName, Array<{ id: string; updatedAt: string }>>;
  for (const name of COLLECTIONS) out[name] = await idbGetAll<Row>(STORES, name);
  return out;
}

// the old small-store keys of the two: moved on one boot, removed on the next, once the database has shown it holds them
const SIDE_MOVED = 'wrizo-side-moved-v1';
const BASE_PREFIX = 'wrizo-sync-base:';
const BASE_INDEX = 'wrizo-sync-base-index-v1';
const ASIDE_KEY = 'wrizo-set-aside-v1';
const ASIDE_GONE = 'wrizo-aside-removed';   // what she has taken out since the move, while the old list still stands: never brought back
const oldBaseKeys = (): string[] => { const out: string[] = []; for (let i = 0; i < localStorage.length; i += 1) { const k = localStorage.key(i); if (k && k.startsWith(BASE_PREFIX)) out.push(k); } return out; };
const gone = (): Set<string> => { try { const v: unknown = JSON.parse(localStorage.getItem(ASIDE_GONE) ?? '[]'); return new Set(Array.isArray(v) ? (v as string[]) : []); } catch { return new Set(); } };
function noteGone(ids: readonly string[]): void {
  try { if (ids.length && localStorage.getItem(SIDE_MOVED) === 'pending') localStorage.setItem(ASIDE_GONE, JSON.stringify([...gone(), ...ids])); } catch { /* the old list then stays one boot longer */ }
}
/** The old set-aside list; null when it cannot be read (it is then left where it is). */
function oldAside(): SideRow[] | null {
  try {
    const list = JSON.parse(localStorage.getItem(ASIDE_KEY) ?? '[]') as Array<{ key: string; at?: string }>;
    return Array.isArray(list) ? list.filter((a) => a && typeof a.key === 'string').map((a) => ({ ...a, id: a.key, updatedAt: a.at ?? new Date(0).toISOString() })) : null;
  } catch { return null; }
}

// WHAT IS SET ASIDE IS THE ONLY COPY THERE IS (Fable, Dec 24): the old list goes only once the database itself shows every entry of it (or she took it out), and only on a later boot than the one that moved
// it. An older build that ran again (a rollback, then forward) may have written the old keys once more: what the database lacks goes in, at any boot.
async function loadSides(): Promise<void> {
  for (const s of ['syncBases', 'aside'] as const) for (const r of await idbGetAll<SideRow>(STORES, s)) side[s].set(r.id, r);
  const state = localStorage.getItem(SIDE_MOVED);
  const bases = oldBaseKeys().map((k, i): SideRow => ({ id: k.slice(BASE_PREFIX.length), text: localStorage.getItem(k) ?? '', updatedAt: new Date(i).toISOString() })).filter((r) => !side.syncBases.has(r.id));
  if (bases.length) { await idbCommit(STORES, 'syncBases', bases); for (const r of bases) side.syncBases.set(r.id, r); }
  const old = oldAside(), removed = gone();
  const missing = (old ?? []).filter((r) => !side.aside.has(r.id) && !removed.has(r.id));
  if (missing.length) { await idbCommit(STORES, 'aside', missing); for (const r of missing) side.aside.set(r.id, r); }
  if (state === null) { localStorage.setItem(SIDE_MOVED, 'pending'); return; }
  const held = new Set((await idbGetAll<SideRow>(STORES, 'aside')).map((r) => r.id));
  if (gaveUp || (old && !old.every((r) => held.has(r.id) || removed.has(r.id)))) return;   // the next boot asks again
  for (const k of oldBaseKeys()) localStorage.removeItem(k);
  localStorage.removeItem(BASE_INDEX);
  if (old) localStorage.removeItem(ASIDE_KEY);
  localStorage.removeItem(ASIDE_GONE);
  localStorage.setItem(SIDE_MOVED, 'done');
}
