import type { JournalEntry } from '../../types';

// #79 - THE SYNC BASE. Two devices, one page, both edited since they last synced: neither saw the other's words, and a push replaced the server's whole text (last write wins), so one side's words vanished. To keep both, a pull merges
// THREE texts (store/textMerge.ts, the #76 whole-line merge), and a three-way merge needs the BASE: the page's text as of this device's last sync. The client kept no such copy, so this is it.
//   - written when a page FIRST goes dirty (the text it had before the edit: the clean copy is the server's state as this device last saw it)
//   - after a push that landed while the writer typed on, it is the text that was pushed (the server now holds that)
//   - dropped when the page is clean and synced; cleared at sign-out with every other local copy
//   - bounded: at most MAX_ENTRIES pages and MAX_CHARS characters; the oldest go first (a page without a base is merged the old way: this device's text wins)
// Device-local, in this browser's storage only: never sent to the server, never part of a record, never synced. A storage failure is never an error into a write: the merge then has no base for that page and the old rule applies.
//
// ONE KEY PER PAGE, and storage is the only copy (nothing is held in memory). Every window of the app on this computer shares one localStorage, and a map each window kept in memory and wrote WHOLE would overwrite what another window
// wrote, and could not drop a base another window had written (it did not know the page): a base left behind that no longer matched the last sync made the next merge show a false "both kept". So each page has its own key, each call reads and
// writes only that key, and the small index (page ids and their sizes, oldest first, for the bound) is read again before it is changed. A write is one page's text, never the whole store.
// ON INDEXEDDB (storage step 2) the bases are rows of the device database, under the same bounds; persistence/core.ts holds them and hands them in here (this file imports nothing of it: two checks read it alone)
type Row = { id: string; updatedAt: string } & Record<string, unknown>;
export interface BaseRows { get(id: string): Row | undefined; all(): Row[]; write(puts: Row[], dels?: string[]): void; stored(): Promise<Row[]> }
let db: BaseRows | null = null;
export function useBaseRows(rows: BaseRows | null): void { db = rows; }
// HOW FAR THE SYNC HAS READ is kept with the rows too (persistence/core.ts hands in how): it comes through here because the checks that stand in the rest of the store for store/sync.ts take this file as it is
let cursorRows: ((value: string | null) => void) | null = null;
export function useCursorRows(keep: (value: string | null) => void): void { cursorRows = keep; }
export function noteCursor(value: string | null): void { cursorRows?.(value); }

const PAGE = 'wrizo-sync-base:';
const INDEX = 'wrizo-sync-base-index-v1';
const MAX_ENTRIES = 100;
const MAX_CHARS = 1_500_000;

type Index = Array<[string, number]>;

function readIndex(): Index {
  try {
    const raw = localStorage.getItem(INDEX);
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    if (Array.isArray(parsed)) return parsed.filter((e): e is [string, number] => Array.isArray(e) && typeof e[0] === 'string' && typeof e[1] === 'number');
  } catch { /* an unreadable index is an empty one: the pages' own keys are still read directly */ }
  return [];
}

function writeIndex(ix: Index): void {
  try { localStorage.setItem(INDEX, JSON.stringify(ix)); } catch { /* the bound is best effort */ }
}

// THE STAMPS (Fable, Dec 24), kept beside the base: `from`, the updatedAt of the account's copy this device's change started from; `sent`, that of the last row it sent (a send whose answer was lost is then known as
// its own). Every window of the app reads them from the store, never from its own memory, at the moment it sends.
export interface Stamps { from?: string; sent?: string }
const STAMP = '#stamp';
const stampsIn = (r: Record<string, unknown> | null | undefined): Stamps => ({ ...(typeof r?.from === 'string' ? { from: r.from } : {}), ...(typeof r?.sent === 'string' ? { sent: r.sent } : {}) });
const oldStamps = (id: string): Stamps => { try { return stampsIn(JSON.parse(localStorage.getItem(PAGE + id + STAMP) ?? 'null') as Record<string, unknown> | null); } catch { return {}; } };

function writeRow(id: string, text: string, stamps: Stamps = {}): void {
  if (text.length > MAX_CHARS) { dropSyncBase(id); return; }
  const kept = stampsIn((db as BaseRows).get(id));
  const rows = (db as BaseRows).all().filter((r) => r.id !== id).sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));
  let chars = rows.reduce((n, r) => n + String(r.text).length, 0) + text.length;
  const gone: string[] = [];
  while (rows.length && (rows.length + 1 > MAX_ENTRIES || chars > MAX_CHARS)) { const old = rows.shift() as Row; chars -= String(old.text).length; gone.push(old.id); }
  (db as BaseRows).write([{ id, text, ...kept, ...stamps, updatedAt: new Date().toISOString() }], gone);
}

function write(id: string, text: string, stamps: Stamps = {}): void {
  if (db) { writeRow(id, text, stamps); return; }
  try {
    if (text.length > MAX_CHARS) { dropSyncBase(id); return; }   // one page past the whole bound keeps no base: the old rule
    localStorage.setItem(PAGE + id, text);
    if (stamps.from || stamps.sent) localStorage.setItem(PAGE + id + STAMP, JSON.stringify({ ...oldStamps(id), ...stamps }));
    const ix = readIndex().filter((e) => e[0] !== id);
    ix.push([id, text.length]);
    let chars = ix.reduce((n, e) => n + e[1], 0);
    while (ix.length > 1 && (ix.length > MAX_ENTRIES || chars > MAX_CHARS)) {   // the oldest leave first; the page just written stays (it is within the bound on its own)
      const [old, n] = ix.shift() as [string, number];
      chars -= n;
      localStorage.removeItem(PAGE + old);
    }
    writeIndex(ix);
  } catch { /* no base is kept: the old rule applies for that page */ }
}

/** The page just went dirty: keep the text it had before this edit, unless a base is already kept (the older one is the one that matters). `from`: that copy's stamp. */
export function noteSyncBase(id: string, text: unknown, from?: string): void {
  if (typeof text !== 'string') return;
  if (db) { if (db.get(id)) return; }
  else { try { if (localStorage.getItem(PAGE + id) !== null) return; } catch { return; } }
  write(id, text, from ? { from } : {});
}

/** Replace the base (after a merge or a push that landed while the writer typed on); it is the newest now. `from`: the account's stamp of that text. */
export function setSyncBase(id: string, text: string, from?: string): void { write(id, text, from ? { from } : {}); }

/** Stamps of a Page that keeps a base (none is kept without one). `from` only moves forward. */
export function noteStamp(id: string, patch: Stamps): void {
  const base = getSyncBase(id);
  if (base === null) return;
  const had = stampsOf(id);
  const next: Stamps = { ...patch };
  if (next.from && had.from && next.from <= had.from) delete next.from;
  if ((next.from ?? had.from) !== had.from || (next.sent ?? had.sent) !== had.sent) write(id, base, next);
}
export function stampsOf(id: string): Stamps { return db ? stampsIn(db.get(id)) : oldStamps(id); }
/** As the store holds them now: another window's among them. */
export async function storedStamps(ids: readonly string[]): Promise<Map<string, Stamps>> {
  if (!db) return new Map(ids.map((id) => [id, oldStamps(id)]));
  const rows = new Map((await db.stored()).map((r) => [r.id, r]));
  return new Map(ids.map((id) => [id, stampsIn(rows.get(id) ?? db?.get(id))]));
}

export function getSyncBase(id: string): string | null {
  if (db) { const r = db.get(id); return r ? String(r.text) : null; }
  try { return localStorage.getItem(PAGE + id); } catch { return null; }
}

/** Dropped whoever wrote it: this window may never have seen the page's base (another window of the app wrote it), and it is still removed. */
export function dropSyncBase(id: string): void {
  if (db) { const gone = [id, id + '#board'].filter((k) => (db as BaseRows).get(k)); if (gone.length) db.write([], gone); return; }
  try {
    const ids = [id, id + '#board', id + STAMP];   // a Board's Card marks and the stamps go with its text base
    for (const k of ids) localStorage.removeItem(PAGE + k);
    const ix = readIndex();
    if (ix.some((e) => ids.includes(e[0]))) writeIndex(ix.filter((e) => !ids.includes(e[0])));
  } catch { /* ignore */ }
}

/** Sign-out: nothing of the writer's stays on the device. Every base key goes, listed or not. */
export function clearSyncBases(): void {
  if (db) { const all = db.all().map((r) => r.id); if (all.length) db.write([], all); }
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) { const k = localStorage.key(i); if (k && k.startsWith(PAGE)) keys.push(k); }
    for (const k of keys) localStorage.removeItem(k);
    localStorage.removeItem(INDEX);
  } catch { /* ignore */ }
}

/** Test/inspection seam. */
export function syncBaseIds(): string[] { return db ? db.all().sort((a, b) => a.updatedAt.localeCompare(b.updatedAt)).map((r) => r.id) : readIndex().map((e) => e[0]); }

// A BOARD'S MERGE BASE. A Board is one record with its Cards inside it, so merging two devices' copies needs what the Board was when this device last synced it: otherwise "a Card she took off here" and "a Card the other device just
// made" look the same. Kept beside the Page's text base, above ( device-local, never sent, dropped when the Board is clean, cleared at sign-out) and as MARKS only, a short hash per Card and per field: none of her words.
// (Fable, Dec 24) `words`: a mark of each Card's words, so both sides changing them is known. A PAGE keeps marks too: of each field, each Page setting, each link and each stroke as it stood when her change began, so
// what she has not touched here can be taken from another copy (persistence/syncApply.ts).
export interface BoardBase { cards: Record<string, string>; fields: Record<string, string>; words?: Record<string, string>; settings?: Record<string, string>; links?: Record<string, string>; strokes?: string[]; notes?: Record<string, string> }

/** Fields the merge handles by name; every other field of the record is merged whole, by who changed it. */
export const BOARD_OWN: ReadonlySet<string> = new Set(['id', 'updatedAt', 'boxes', 'text']);

// keys sorted and empty fields dropped: the server keeps Cards as jsonb, which hands keys back in its own order
export function canon(v: unknown): string {
  if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    return '{' + Object.keys(o).filter((k) => o[k] !== undefined && o[k] !== null).sort().map((k) => JSON.stringify(k) + ':' + canon(o[k])).join(',') + '}';
  }
  return JSON.stringify(v) ?? 'null';
}

/** '' for a field that is not there. */
export function markOf(v: unknown): string {
  if (v === undefined || v === null) return '';
  const s = canon(v);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36) + '.' + s.length.toString(36);
}

const keyOf = (id: string): string => id + '#board';

/** A Page's fields that are merged by their own rules, not by one mark each. */
export const PAGE_OWN: ReadonlySet<string> = new Set(['id', 'updatedAt', 'createdAt', 'deletedAt', 'purgedAt', 'text', 'script', 'boxes', 'strokes', 'pageSettings', 'pageLinks']);
const marksOf = (o: object): Record<string, string> => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => [k, markOf(v)]));

/** This copy is what the account holds, as this device now knows it. */
export function setBoardBase(rec: JournalEntry | undefined): void {
  if (!rec) return;
  const own = rec.pageType === 'board' ? BOARD_OWN : PAGE_OWN;
  const cards: Record<string, string> = {}, fields: Record<string, string> = {}, words: Record<string, string> = {};
  for (const [k, v] of Object.entries(rec)) if (!own.has(k) && v !== undefined && v !== null) fields[k] = markOf(v);
  if (rec.pageType === 'board') {
    for (const b of rec.boxes ?? []) { cards[b.id] = markOf(b); words[b.id] = markOf(b.text); }
    setSyncBase(keyOf(rec.id), JSON.stringify({ cards, fields, words }));
    return;
  }
  const settings = marksOf(rec.pageSettings ?? {}), links = Object.fromEntries((rec.pageLinks ?? []).map((l) => [l.id, markOf(l)])), strokes = (rec.strokes ?? []).map(markOf);
  // each Comment's words as they stood (a mark of them, not the words): so a later join can tell which side changed them (store/marks.ts mergeMarks)
  const kept = (rec.pageSettings as { marks?: { id?: unknown; note?: unknown; gone?: unknown }[] } | null | undefined)?.marks;
  const notes = Object.fromEntries((Array.isArray(kept) ? kept : []).filter((m) => m && typeof m.id === 'string' && !m.gone).map((m) => [m.id as string, markOf(typeof m.note === 'string' ? m.note : '')]));
  setSyncBase(keyOf(rec.id), JSON.stringify({ cards, fields, settings, links, strokes, notes }));
}

export function getBoardBase(id: string): BoardBase | null {
  const raw = getSyncBase(keyOf(id));
  if (raw === null) return null;
  try {
    const v = JSON.parse(raw) as BoardBase;
    return v && typeof v.cards === 'object' && v.cards && typeof v.fields === 'object' && v.fields ? v : null;
  } catch { return null; }
}
