// WORDS ON THIS DEVICE THAT ARE NOT THE ACCOUNT'S (TRUST, piece D; Nick's yes, Dec 5, 5:56 pm; Fable, Dec 5, 6:36 pm). Two rules: nothing written signed out enters an account without a yes; an account's words never
// go to, or show for, another account. The decisions are store/deviceClaim.ts; this file keeps what they decide. Four keys, all of this device only, none of them in a synced collection, none cleared by sign-out:
//   wz.owner   whose account this device last held (the account's id, nothing else)
//   wz.aside   what is set aside: for an account, its unsent words until it signs in again; for nobody, signed-out words until an account says "Add them"
//   wz.intake  the intake's kept words and theme, before there is an account
//   wz.claim   a stamp telling this browser's other windows that the records moved (they reload and write nothing)
// Nothing here deletes writing: what leaves the working store is written to wz.aside FIRST, and if the browser has no room for it, nothing moves.
import { COLLECTIONS, DIRTY_KEY, cache, dirty, flushNow, holdWritesForClaim, notify, persistDirty, scheduleFlush, type CollectionName, onIndexedDb, storageReady, sideRows, sideWrite, storedNow, isKept, oldRows, keepDevice, keepCursor, storedMarks } from './persistence/core';
import { clearWorkingStore } from './persistence/syncApply';
import { isCopyRow } from './persistence/copies';
import { getSyncBase, setSyncBase } from './persistence/syncBase';
import { createJournalPage } from './persistence/journal';
import { getStorageFailedCollections } from './storageHealth';
import { isStaleClient } from './staleClient';
import { getSystemKind } from './persistence/systemBoards';
import { PREFS_LOCAL_KEY, RAIL_KEY, restoreRailLocal } from '../reorg/railSavedKey';
import { PROOFING_KEY, isProofingRecord, mergeRemote } from './proofing';
import { isSignedOutHere } from './signedOutHere';
import { setTheme, type ThemeId } from './theme';
import { newPageSize } from '../arbor2/newPageSize';
import { decideClaim, intakeGoesStraightIn, isWriting, seamOpenFor, type Road } from './deviceClaim';
import type { JournalEntry } from '../types';

export type { Road } from './deviceClaim';

const OWNER_KEY = 'wz.owner';
const ASIDE_KEY = 'wz.aside';
const INTAKE_KEY = 'wz.intake';
const CLAIM_KEY = 'wz.claim';
const LAST_SYNC_KEY = 'writer-studio-last-sync';   // store/sync.ts writes it

type Row = { id: string; createdAt?: string; updatedAt: string };
type Records = Partial<Record<CollectionName, Row[]>>;
interface Aside {
  key: string;
  owner: string | null;
  at: string;
  /** accounts that answered "Not mine": they are not asked about this again */
  declined: string[];
  records: Records;
  bases?: Record<string, string>;
  proofing?: string;
  rail?: string;
  prefs?: string;
  theme?: string;
}

const read = (key: string): string | null => { try { return localStorage.getItem(key); } catch { return null; } };

// what was on this device when this page loaded: writing that is not in it was written on this page
const keyOf = (collection: string, id: string): string => collection + ':' + id;
const atLoad = new Set<string>();
// (read once the device's copy is in the cache: at once on the old path, else when storageReady answers, before anything of the app runs)
const noteAtLoad = (): void => { for (const c of COLLECTIONS) for (const r of cache[c] as Row[]) atLoad.add(keyOf(c, r.id)); };
if (onIndexedDb()) void storageReady.then(noteAtLoad, () => {}); else noteAtLoad();

export function readOwner(): string | null { return read(OWNER_KEY); }
function writeOwner(user: string): void { try { localStorage.setItem(OWNER_KEY, user); } catch { /* blocked: the device simply does not remember */ } keepDevice({ owner: user }); }

/** "Has signed in before" (Start Writing's two roads): an account has been used in this browser and its marks are still here. Cleared storage, a private window or another address: never. */
export function hasSignedInBefore(): boolean {
  return readOwner() !== null || isSignedOutHere() || read(LAST_SYNC_KEY) !== null;
}

/** A device that never signed in and already holds writing of hers, made before the intake was in front of Write. She keeps her doors: the 100-word screen is for someone with nothing here yet. */
export function hasSignedOutWriting(): boolean {
  return writingIn(unsentRecords()).length > 0;
}

// ---- what is set aside --------------------------------------------------------------------------------------------------

function readAside(): Aside[] {
  // on IndexedDB what is set aside is rows of the device database, oldest first (persistence/core.ts)
  if (onIndexedDb()) return sideRows('aside').sort((a, b) => a.updatedAt.localeCompare(b.updatedAt)).map(({ id: _id, updatedAt: _at, ...a }) => a as unknown as Aside);
  const raw = read(ASIDE_KEY);
  if (!raw) return [];
  try {
    const list = JSON.parse(raw) as unknown;
    if (Array.isArray(list)) return list as Aside[];
  } catch { /* below */ }
  // unreadable: kept under another name rather than written over
  try { localStorage.setItem(ASIDE_KEY + '.unreadable-' + Date.now().toString(36), raw); localStorage.removeItem(ASIDE_KEY); } catch { /* storage refused: writeAside will fail too */ }
  return [];
}

/** Throws when the browser has no room: the caller must then move nothing. */
function writeAside(list: Aside[]): void {
  if (onIndexedDb()) { void putAside(list); return; }
  if (list.length === 0) localStorage.removeItem(ASIDE_KEY);
  else localStorage.setItem(ASIDE_KEY, JSON.stringify(list));
}

// the whole list as it should stand: true once the database holds it
function putAside(list: Aside[]): Promise<boolean> {
  const keep = new Set(list.map((a) => a.key));
  return sideWrite('aside', list.map((a) => ({ ...a, id: a.key, updatedAt: a.at })), sideRows('aside').map((r) => r.id).filter((id) => !keep.has(id)));
}
/** Set one more aside, and answer only when it is held: nothing may be cleared before. Throws where the browser has no room. */
async function addAside(one: Aside): Promise<void> {
  if (!onIndexedDb()) { writeAside(readAside().concat([one])); return; }
  if (!(await putAside(readAside().concat([one])))) throw new Error('no room to set her words aside');
}

const entry = (owner: string | null, records: Records): Aside => ({ key: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), owner, at: new Date().toISOString(), declined: [], records });

const writingIn = (records: Records): Array<{ collection: CollectionName; record: Row }> => COLLECTIONS.flatMap((collection) => (records[collection] ?? [])
  .filter((record) => isWriting(collection, collection === 'journalEntries' ? { ...(record as unknown as JournalEntry), systemKind: getSystemKind(record as unknown as JournalEntry) } : (record as unknown as object)))
  .map((record) => ({ collection, record })));

const stored = <T,>(key: string, none: T): T => { try { return (JSON.parse(read(key) ?? 'null') as T | null) ?? none; } catch { return none; } };

/** This window's rows and the store's, the newer copy of each: another window may have written what this one has not heard (a locked window takes nothing in). */
const rowsOf = (collection: CollectionName, now?: Partial<Record<CollectionName, Row[]>>): Row[] => {
  const byId = new Map((cache[collection] as Row[]).map((r) => [r.id, r]));
  for (const r of now?.[collection] ?? (oldRows(collection) as Row[])) { const mine = byId.get(r.id); if (!mine || mine.updatedAt < r.updatedAt) byId.set(r.id, r); }
  return [...byId.values()];
};

/** What no server may hold: the records either registry lists as unsent; on a device that never finished a sync, every record (nothing there is known to be anywhere else). */
const unsentRecords = (now?: Partial<Record<CollectionName, Row[]>>, marks?: Partial<Record<CollectionName, string[]>>): Records => {
  const everSynced = read(LAST_SYNC_KEY) !== null;
  // on the database the marks are the list (the small store's can be a minute old, and each window writes only its own over it)
  const listed = onIndexedDb() ? marks ?? {} : stored<Partial<Record<CollectionName, string[]>>>(DIRTY_KEY, {});
  return Object.fromEntries(COLLECTIONS.map((c) => {
    const ids = new Set(listed[c] ?? []);
    return [c, rowsOf(c, now).filter((r) => !everSynced || dirty[c].has(r.id) || ids.has(r.id)).map((r) => ({ ...r }))];
  })) as Records;
};

/** Everything unsent, with what goes with it, is written aside; only then is the working store cleared. */
async function setAsideWorkingStore(owner: string | null): Promise<void> {
  const records = unsentRecords(onIndexedDb() ? await storedNow() as Partial<Record<CollectionName, Row[]>> : undefined, await storedMarks().catch(() => ({})));
  const bases: Record<string, string> = {};
  for (const e of records.journalEntries ?? []) { const base = getSyncBase(e.id); if (base !== null) bases[e.id] = base; }
  const proofing = read(PROOFING_KEY) ?? undefined;
  const rail = read(RAIL_KEY) ?? undefined;
  const prefs = read(PREFS_LOCAL_KEY) ?? undefined;
  const unsent = COLLECTIONS.some((c) => (records[c] ?? []).length > 0);
  if (unsent || proofing || rail || prefs) await addAside({ ...entry(owner, records), bases, proofing, rail, prefs });
  try { localStorage.setItem(CLAIM_KEY, Date.now().toString(36)); } catch { /* a second window is then not told */ }
  clearWorkingStore();
  try { localStorage.removeItem(LAST_SYNC_KEY); } catch { /* ignore */ }
  keepCursor(null);
  notify();
}

/** False: the browser did not take them all; the set-aside copy must then stay. */
function putBack(held: Aside): boolean {
  for (const collection of COLLECTIONS) {
    const incoming = held.records[collection] ?? [];
    if (incoming.length === 0) continue;
    const list = cache[collection] as unknown as Row[];
    for (const record of incoming) {
      const i = list.findIndex((r) => r.id === record.id);
      if (i < 0) list.push(record);
      else if (list[i].updatedAt < record.updatedAt) list[i] = record;
      else continue;
      dirty[collection].add(record.id);
    }
    scheduleFlush(collection);
  }
  for (const [id, text] of Object.entries(held.bases ?? {})) setSyncBase(id, text);
  if (held.proofing) {
    try { const rec = JSON.parse(held.proofing) as unknown; if (isProofingRecord(rec)) mergeRemote(rec); } catch { /* an unreadable mirror is left */ }
  }
  restoreRailLocal({ rail: held.rail, prefs: held.prefs });
  persistDirty();
  flushNow();
  notify();
  return !isStaleClient() && getStorageFailedCollections().length === 0;
}

// ---- the intake's kept words (the record is D's; the screen that fills it is E's) ---------------------------------------

export interface IntakeRecord { id: string; text: string; theme: string | null; startedAt: string }
let intakeBornHere = false;

export function readIntake(): IntakeRecord | null {
  try {
    const rec = JSON.parse(read(INTAKE_KEY) ?? 'null') as IntakeRecord | null;
    return rec && typeof rec.id === 'string' && typeof rec.text === 'string' ? rec : null;
  } catch { return null; }
}

/** Her words and theme, kept here only: never in a synced collection, so nothing sends them, and written on a signed-out device too. False: the browser would not keep them. */
export function writeIntake({ text, theme }: { text: string; theme: string | null }): boolean {
  const had = readIntake();
  const rec: IntakeRecord = had ? { ...had, text, theme } : { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 11), text, theme, startedAt: new Date().toISOString() };
  try { localStorage.setItem(INTAKE_KEY, JSON.stringify(rec)); } catch { return false; }
  if (!had) intakeBornHere = true;
  return true;
}

/** "Start fresh" (and the end of the record's life once its Page is saved). */
export function clearIntake(): void {
  intakeBornHere = false;
  try { localStorage.removeItem(INTAKE_KEY); } catch { /* ignore */ }
}

// ---- signing in -----------------------------------------------------------------------------------------------------

let lastRoad: Road = 'boot';

/**
 * BEFORE anything of the account is loaded or sent: move off the working store what must not go to this account.
 * False: the browser had no room to set it aside; nothing moved, and she must not be signed in.
 */
export async function claimDevice(user: string, road: Road): Promise<boolean> {
  const writing = writingIn(unsentRecords(undefined, await storedMarks().catch(() => ({}))));
  const claim = decideClaim({
    owner: readOwner(), user, road,
    syncedBefore: read(LAST_SYNC_KEY) !== null,
    writing: writing.length > 0,
    writingAllFromThisPage: writing.every((w) => !atLoad.has(keyOf(w.collection, w.record.id))),
  });
  try {
    if (claim.move) await setAsideWorkingStore(claim.owner);
    // the intake's words, on any road but its own step on the page that took them: they wait for the question like any other signed-out words
    const kept = readIntake();
    if (road !== 'boot' && kept && !intakeGoesStraightIn(road, intakeBornHere)) {
      if (kept.text.trim()) {
        const page = { id: kept.id, text: kept.text, projectId: null, source: 'page', origin: 'loose', createdAt: kept.startedAt, updatedAt: new Date().toISOString() } as JournalEntry;
        newPageSize(page);
        await addAside({ ...entry(null, { journalEntries: [page] }), theme: kept.theme ?? undefined });
      }
      clearIntake();
    }
  } catch {
    return false;
  }
  lastRoad = road;
  return true;
}

/** After claimDevice, with the signed-out flag lifted: the device is hers now. Her own set-aside words come back; the intake's go in as her first Page on its own step. */
export function settleDevice(user: string, road: Road): void {
  writeOwner(user);
  const hers = readAside().filter((a) => a.owner === user);
  if (hers.length) {
    const back = new Set(hers.filter(putBack).map((a) => a.key));
    try { writeAside(readAside().filter((a) => !back.has(a.key))); } catch { /* shrinking never needs room; kept twice at worst */ }
  }
  const kept = readIntake();
  if (kept && kept.text.trim() && intakeGoesStraightIn(road, intakeBornHere)) {
    // one id from the first word, so a retry cannot make two Pages; the record goes only once the Page is written
    if (!cache.journalEntries.some((e) => e.id === kept.id)) createJournalPage({ id: kept.id, text: kept.text, projectId: null, origin: 'loose', source: 'page', createdAt: kept.startedAt });
    flushNow();
    if (isKept('journalEntries', kept.id)) {   // the store is asked, never the old key (Fable, 8:32)
      if (kept.theme) setTheme(kept.theme as ThemeId);
      clearIntake();
    }
  }
  announce();
}

// ---- the one question ----------------------------------------------------------------------------------------------

const listeners = new Set<() => void>();
const announce = (): void => listeners.forEach((fn) => { try { fn(); } catch { /* a listener never breaks sign-in */ } });
export function subscribeKeptWords(fn: () => void): () => void { listeners.add(fn); return () => { listeners.delete(fn); }; }

const unasked = (user: string): Aside[] => readAside().filter((a) => a.owner === null && !a.declined.includes(user));

/** What there is to ask this account about: how many pages and when. Never the words. */
export function keptWordsFor(user: string): { pages: number; from: string; to: string } | null {
  const seen = new Map<string, { collection: CollectionName; record: Row }>();
  for (const a of unasked(user)) for (const w of writingIn(a.records)) seen.set(keyOf(w.collection, w.record.id), w);
  if (seen.size === 0) return null;
  const all = [...seen.values()];
  const pages = all.filter((w) => w.collection === 'journalEntries' || (w.collection === 'drafts' && !isCopyRow(w.record.id))).length || all.length;   // a saved copy is no Page of its own
  const times = all.map((w) => w.record.createdAt ?? w.record.updatedAt).filter(Boolean).sort();
  return { pages, from: times[0] ?? '', to: times[times.length - 1] ?? '' };
}

// "no answer": Esc puts the question away for now (this page only: it is asked again at the next load or sign-in)
const putAway = new Set<string>();
export function putAwayKeptWords(user: string): void { putAway.add(user); announce(); }
export const keptWordsPutAway = (user: string): boolean => putAway.has(user);
const open = (user: string): boolean => !putAway.has(user) && keptWordsFor(user) !== null;

/** Resolves once there is no question standing for this account: it was answered, or put away. For a hand-off that leaves this page (the phone's Sign In goes on to /m/). */
export function whenKeptWordsSettled(user: string): Promise<void> {
  if (!open(user)) return Promise.resolve();
  return new Promise((resolve) => {
    const off = subscribeKeptWords(() => { if (!open(user)) { off(); resolve(); } });
  });
}

/** "Add them to this account" or "Not mine". */
export function answerKeptWords(user: string, add: boolean): boolean {
  const mine = new Set(unasked(user).filter((a) => writingIn(a.records).length > 0).map((a) => a.key));
  try {
    if (add) {
      for (const a of readAside().filter((x) => mine.has(x.key))) {
        if (!putBack(a)) return false;
        if (a.theme && lastRoad === 'register') setTheme(a.theme as ThemeId);
      }
      writeAside(readAside().filter((a) => !mine.has(a.key)));
    } else {
      writeAside(readAside().map((a) => (mine.has(a.key) ? { ...a, declined: a.declined.concat([user]) } : a)));
    }
  } catch {
    return false;
  }
  announce();
  return true;
}

// another window of this browser moved the records: this one must not write its old copy back
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('storage', (e: StorageEvent) => {
    if (e.key !== CLAIM_KEY || e.newValue === null) return;
    holdWritesForClaim();
    window.location.reload();
  });
  // test seam: the intake's record through its own calls (the screen is piece E). Open where the app's other test seams open, never on the live site.
  const dev = (import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV === true;
  if (seamOpenFor(dev, typeof location === 'undefined' ? '' : location.hostname)) {
    (window as unknown as { wrizoIntake?: unknown }).wrizoIntake = { read: readIntake, write: writeIntake, clear: clearIntake };
  }
}
