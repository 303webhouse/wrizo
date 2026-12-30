// THE MARKS OF A PAGE THAT IS OPEN (INK, Dec 23; Marks tip 1, Fable's brief 8:53 am). One slot per entry id: her marks, where each stands in the words now, the eye, and the highlights her last cut took (for Undo and a paste).
// WHO CALLS: the editor (components/ForwardOnlyEditor.tsx) draws from it and takes her presses; usePageAutosave calls `markTextChanged` on every change of her words; the Feedback tab's list (reorg/backMenu/MarksList.tsx) reads `markView` and asks through events, never holding the editor (A13).
// THE KEY: `markTextChanged` on a page with NO marks is one string assignment. On a page with marks it is the engine's `afterEdit`: sums over at most 200 places (marks.ts), no words are read except by the marks the edit touched.
// THE SAVE: a mark's act is written at once into the entry's `pageSettings` (`marksPatch`), by the entry's own `saveJournalEntry`, and a typed key's hints ride the next text save. Marks join across devices by id in the carry (store/carryMarks.ts), so a write here can never drop another device's.
import { afterEdit, locate, mergeMarks, revive, withHints, type Mark, type Placed, type Stored } from './marks';
import { applyMarkStep, type MarkAct, type MarkStep } from './markActs';
import { bin as binOp, isComment, noteAct, numbers, paint as paintOp, recolour as recolourOp, runOrder, setNote, type MarkColour, type Pressed } from './markOps';
import { marksOfSettings, marksPatch } from './partMarks';
import { editScript, onTheirLines, placeScript, scriptText, type Line } from './scriptMarks';
import { getJournalEntry, peekJournalEntry, saveJournalEntry } from './persistence';
import type { Piece } from './markDraw';

export type MarkCause = 'text' | 'pause' | 'press' | 'undo' | 'eye' | 'remote' | 'load' | 'sel' | 'note' | 'box' | 'lit';
interface Slot { text: string; marks: Stored[]; placed: Placed; cut: Mark[]; cutAt: number; saved: Stored[]; /** a screenplay's lines, where the Page is one: her marks keep their line (store/scriptMarks.ts) */ lines?: readonly Line[] }
const placeIn = (s: Pick<Slot, 'lines'>, text: string, marks: readonly Stored[]): Placed => (s.lines ? placeScript(s.lines, marks) : locate(text, marks));
const slots = new Map<string, Slot>();
const eyes = new Map<string, boolean>();            // the eye, per Page, for this session: open unless she shut it
const listeners = new Map<string, Set<(cause: MarkCause) => void>>();
const CUT_KEEP_MS = 10 * 60 * 1000;

const now = (): string => new Date().toISOString();
const newId = (): string => `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
// A KEY NEVER REBUILDS THE LIST (Dec 23, from the key-cost profile at 50,000 words with 200 marks: the page's own JavaScript per key was 11 ms with none and 20 ms with them, 5 to 6 of it a deep copy of the whole entry made by the list's "other Sections" line on every key, because every key made a new marks list and so a new snapshot). While she types the list holds the snapshot it has; her pause (and every press, undo, eye or arrival) lets go of it.
const typing = new Set<string>();
const emit = (id: string, cause: MarkCause) => { if (cause !== 'text') typing.delete(id); listeners.get(id)?.forEach((fn) => fn(cause)); };

export function markSubscribe(id: string, fn: (cause: MarkCause) => void): () => void {
  let set = listeners.get(id);
  if (!set) { set = new Set(); listeners.set(id, set); }
  set.add(fn);
  return () => { set!.delete(fn); };
}

/** The page's slot, read from the entry's saved marks the first time (and again when `text` is given and another writer has changed the saved list). */
export function markLoad(id: string, text: string): Slot {
  const entry = peekJournalEntry(id);
  const stored = entry ? marksOfSettings(entry.pageSettings) : [];
  let s = slots.get(id);
  if (!s) {
    s = { text, marks: stored, placed: stored.length ? locate(text, stored) : {}, cut: [], cutAt: 0, saved: stored };
    slots.set(id, s);
    return s;
  }
  if (s.text !== text) { s.text = text; s.placed = s.marks.length ? placeIn(s, text, s.marks) : {}; }
  return s;
}

/** A screenplay's marks, loaded on her lines. */
export function markScriptLoad(id: string, lines: readonly Line[]): void {
  const s = markLoad(id, scriptText(lines));
  s.lines = lines; s.text = scriptText(lines); s.placed = s.marks.length ? placeScript(lines, s.marks) : {};
  emit(id, 'load');
}
/** Her lines went to `next`: `markTextChanged` for a screenplay, where a line moved takes its marks by its id. */
export function markScriptChanged(id: string, next: readonly Line[]): void {
  const s = slots.get(id);
  if (!s?.lines) return;
  if (s.marks.length === 0) { s.lines = next; return; }   // nothing marked: a key costs one assignment, as on a Page
  const out = editScript(s.lines, next, s.marks, s.placed, now());
  s.lines = next; s.text = scriptText(next);
  s.marks = out.marks; s.placed = out.placed;
  typing.add(id);
  if (out.cut.length) { s.cut = out.cut; s.cutAt = Date.now(); }
  emit(id, 'text');
  pauseSoon(id);
}

/** A mark list another device (or window) wrote into the entry arrives: joined with ours by id, then placed in the words. True when it changed anything here. Never runs in a key; the caller waits for her pause. */
export function markRefresh(id: string, text: string): boolean {
  const s = markLoad(id, text);
  const entry = peekJournalEntry(id);
  const stored = entry ? marksOfSettings(entry.pageSettings) : [];
  if (stored === s.saved || JSON.stringify(stored) === JSON.stringify(s.saved)) { if (s.text !== text) { s.text = text; s.placed = s.marks.length ? placeIn(s, text, s.marks) : {}; } return false; }
  const joined = mergeMarks(s.marks, stored, text);
  s.saved = stored;
  if (JSON.stringify(joined) === JSON.stringify(s.marks)) return false;
  s.marks = joined; s.text = text; s.placed = placeIn(s, text, joined);
  emit(id, 'remote');
  return true;
}

/** Her words changed to `next`. */
export function markTextChanged(id: string, next: string): void {
  const s = slots.get(id);
  if (!s) return;
  if (s.marks.length === 0) { s.text = next; return; }
  const out = afterEdit(s.text, next, s.marks, s.placed, now());
  s.text = next;
  s.marks = out.marks; s.placed = out.placed;
  typing.add(id);
  if (out.cut.length) { s.cut = out.cut; s.cutAt = Date.now(); }
  emit(id, 'text');
  pauseSoon(id);
}

// the list and the numbers wait for her pause: one timer per Page, pushed back by every key (only a clock reset runs in the key)
const pauses = new Map<string, ReturnType<typeof setTimeout>>();
/** What her words did to her marks (a plain highlight whose words went is a stamp; a mark's hint moved) is written at her pause, never in a key. Nothing is written when nothing changed. */
export function markFlush(id: string): void {
  const s = slots.get(id);
  if (!s || s.marks === s.saved || s.marks.length === 0 && s.saved.length === 0) return;
  const list = withHints(s.marks, s.placed);
  if (JSON.stringify(list) === JSON.stringify(s.saved)) { s.saved = s.marks; return; }
  save(id, s);
}
function pauseSoon(id: string): void {
  const t = pauses.get(id);
  if (t) clearTimeout(t);
  pauses.set(id, setTimeout(() => { pauses.delete(id); markFlush(id); emit(id, 'pause'); }, 350));
}

/** A paste or an Undo put words back: the highlights her last cut took come back with them, once. */
export function markReviveLast(id: string): boolean {
  const s = slots.get(id);
  if (!s || s.cut.length === 0 || Date.now() - s.cutAt > CUT_KEEP_MS) return false;
  const r = revive(s.text, s.marks, s.cut, now());
  const back = r.marks.length !== s.marks.length || r.marks.some((m, i) => m !== s.marks[i]);
  if (!back) return false;
  s.marks = r.marks; s.placed = r.placed; s.cut = [];
  markRelocate(id);
  save(id, s);
  emit(id, 'undo');
  return true;
}

function save(id: string, s: Slot): void {
  const entry = getJournalEntry(id);
  if (!entry) return;
  const hinted = withHints(s.marks, s.placed);
  let list = s.lines ? onTheirLines(s.lines, hinted, s.placed) : hinted;
  if (s.lines) {
    // a mark gone to another line (a split, a join, a move) is a change of hers, and is stamped as one: at an equal stamp the save's own guard (store/carryMarks.ts) may keep the older line
    const was = new Map(s.saved.map((m) => [m.id, m]));
    list = list.map((m) => { const old = was.get(m.id); return !m.gone && old && !old.gone && (old as Mark).line !== (m as Mark).line ? { ...m, at: now() } : m; });
  }
  s.marks = list;
  const patch = marksPatch(entry.pageSettings, list);
  if (!('pageSettings' in patch)) { s.saved = list; return; }
  saveJournalEntry({ ...entry, ...patch });
  s.saved = list;
}

function commit(id: string, s: Slot, p: Pressed, cause: MarkCause): void {
  s.marks = p.marks; s.placed = p.placed;
  save(id, s);
  emit(id, cause);
}

/** A colour pressed over the words [start, end) of the page. The press says what it did (`refused`: the cap, nothing to mark, or a comment stands there) and the act, for the Undo step. */
export function markPaint(id: string, text: string, start: number, end: number, c: MarkColour): Pressed {
  const s = markLoad(id, text);
  if (s.text !== text) { s.text = text; s.placed = s.marks.length ? placeIn(s, text, s.marks) : {}; }
  const p = paintOp(text, s.marks, s.placed, start, end, c, newId(), now());
  if (p.act) { eyes.set(id, true); commit(id, s, p, 'press'); }
  return p;
}
export function markRecolour(id: string, markId: string, c: MarkColour): Pressed {
  const s = slots.get(id);
  if (!s) return { marks: [], placed: {}, act: null };
  const p = recolourOp(s.text, s.marks, markId, c, now());
  if (p.act) commit(id, s, p, 'press');
  return p;
}
export function markBin(id: string, markId: string): Pressed {
  const s = slots.get(id);
  if (!s) return { marks: [], placed: {}, act: null };
  const p = binOp(s.text, s.marks, markId, now());
  if (p.act) commit(id, s, p, 'press');
  return p;
}
/** Ctrl Z / Ctrl Shift Z walked over a mark act: that one mark is put as the step says, and nothing else. */
export function markStep(id: string, step: MarkStep): void {
  const s = slots.get(id);
  if (!s) return;
  const marks = applyMarkStep(s.marks, step, now());
  s.marks = marks; s.placed = placeIn(s, s.text, marks);
  save(id, s);
  emit(id, 'undo');
}

/** Where each standing mark is now, with its colour, straight from the slot (a screenplay draws from this at every key). */
export function markSpans(id: string): Array<[number, number, number]> {
  const s = slots.get(id);
  if (!s || s.marks.length === 0 || eyes.get(id) === false) return [];
  const out: Array<[number, number, number]> = [];
  for (const m of s.marks) { const sp = !m.gone ? s.placed[m.id] : null; if (sp && sp.end > sp.start) out.push([sp.start, sp.end, (m as Mark).c]); }
  return out;
}

export const markEye = (id: string): boolean => eyes.get(id) !== false;
export function markSetEye(id: string, open: boolean): void { eyes.set(id, open); emit(id, 'eye'); }

/** The pieces of this row [start, start + len) for the painter: line-relative, only when the eye is open. Allocation-free when no mark touches the row. */
export function markPieces(id: string, start: number, len: number): Piece[] {
  const s = slots.get(id);
  if (!s || s.marks.length === 0 || eyes.get(id) === false) return NO;
  let out: Piece[] | null = null;
  const end = start + len;
  for (const m of s.marks) {
    if (m.gone) continue;
    const sp = s.placed[m.id];
    if (!sp || sp.end <= start || sp.start > end || sp.end <= sp.start) continue;
    (out ??= []).push({ start: Math.max(sp.start, start) - start, end: Math.min(sp.end, end) - start, c: (m as Mark).c, id: m.id, at: m.at });
  }
  return out ?? NO;
}
const NO: Piece[] = [];

export interface MarkRow { id: string; c: MarkColour; words: string; gone: boolean; start: number | null; /** her words on it (a Comment), or null */ note: string | null; /** its number down the page (a Comment whose words stand), or null */ n: number | null }
export interface MarksSnapshot { count: number; show: boolean; rows: MarkRow[]; atCap: boolean; /** the mark whose box is open */ box: string | null; /** the marks the margin's "+2" lit in the list */ lit: readonly string[] }
const EMPTY: MarksSnapshot = { count: 0, show: true, rows: [], atCap: false, box: null, lit: [] };
const views = new Map<string, { marks: Stored[]; placed: Placed; show: boolean; box: string | null; lit: readonly string[]; snap: MarksSnapshot }>();
const NO_LIT: readonly string[] = [];
const lights = new Map<string, readonly string[]>();

/** The list, as rows in the order they run down the page. The same object back while nothing changed (a store the list can subscribe to). */
export function markView(id: string): MarksSnapshot {
  const s = slots.get(id);
  if (!s) return EMPTY;
  const show = eyes.get(id) !== false;
  const box = boxes.get(id)?.mark ?? null, lit = lights.get(id) ?? NO_LIT;
  const last = views.get(id);
  if (last && typing.has(id) && last.show === show && last.box === box && last.lit === lit) return last.snap;
  if (last && last.marks === s.marks && last.placed === s.placed && last.show === show && last.box === box && last.lit === lit) return last.snap;
  const live = runOrder(s.marks, s.placed);
  const nums = numbers(s.marks, s.placed);
  const rows: MarkRow[] = live.map((m) => ({ id: m.id, c: m.c as MarkColour, words: m.qe ? `${m.q} … ${m.qe}` : m.q, gone: !s.placed[m.id], start: s.placed[m.id]?.start ?? null, note: isComment(m) ? (m.note as string) : null, n: nums[m.id] ?? null }));
  const snap: MarksSnapshot = { count: rows.length, show, rows, atCap: rows.length >= 200, box, lit };
  views.set(id, { marks: s.marks, placed: s.placed, show, box, lit, snap });
  return snap;
}

/** Where every live mark stands, for the rows that must be drawn again. */
export function markPlaces(id: string): Array<[number, number]> {
  const s = slots.get(id);
  if (!s) return [];
  const out: Array<[number, number]> = [];
  for (const m of s.marks) { const sp = !m.gone ? s.placed[m.id] : null; if (sp) out.push([sp.start, sp.end]); }
  return out;
}

// whether words are selected on the page now (the colours are off with nothing selected, until tip 3): the editor says, the list and the bar read
const sels = new Map<string, boolean>();
export const markSelected = (id: string): boolean => sels.get(id) === true;
export function markSetSelected(id: string, on: boolean): void { if ((sels.get(id) === true) === on) return; sels.set(id, on); emit(id, 'sel'); }

/** The box of one mark: which mark, and what it was when the box opened (for its one Undo step). */
export interface BoxState { mark: string; before: Stored }
const boxes = new Map<string, BoxState>();
export const markBox = (id: string): BoxState | null => boxes.get(id) ?? null;
/** Open the box of one mark (a plain highlight becomes a Comment when she types in it). */
export function markOpenBox(id: string, markId: string): boolean {
  const s = slots.get(id);
  const m = s?.marks.find((x) => x.id === markId && !x.gone);
  if (!s || !m) return false;
  boxes.set(id, { mark: markId, before: m });
  emit(id, 'box');
  return true;
}
/** The box closes: the Undo step for what she did in it (one step for a burst of typing and recolouring), or null when the mark is as it was. */
export function markCloseBox(id: string): MarkAct | null {
  const b = boxes.get(id);
  if (!b) return null;
  boxes.delete(id);
  const now = slots.get(id)?.marks.find((x) => x.id === b.mark) ?? null;
  emit(id, 'box');
  if (!now || now.gone) return null;   // a bin (or an Undo) took the mark: that act is its own step
  return noteAct(b.mark, b.before, now);
}
/** The newest Comment whose words hold [start, end): the one a right-click there may delete (Fable, Dec 30). Null when there is none. */
export function markCommentAt(id: string, start: number, end: number): string | null {
  const s = slots.get(id);
  if (!s) return null;
  let best: Mark | null = null;
  for (const m of s.marks) {
    if (m.gone || !(m as Mark).note) continue;
    const p = s.placed[m.id];
    if (p && p.start <= start && p.end >= end && (!best || (m as Mark).at >= best.at)) best = m as Mark;
  }
  return best ? best.id : null;
}
/** Delete Comment: her words on the mark go. Comment lays a Blue mark of its own under the words, so a Blue one goes with them, or she would be left with a color she never chose; a highlight in another color is one she painted, and it stays.
 *  One act, so one Undo brings it all back (Fable, Dec 30). */
export function markUncomment(id: string, markId: string): MarkAct | null {
  const s = slots.get(id);
  const before = s?.marks.find((x) => x.id === markId) ?? null;
  if (!s || !before) return null;
  if (!before.gone && (before as Mark).c === 1) return markBin(id, markId).act;
  const p = setNote(s.text, s.marks, markId, '', now());
  if (p.marks === s.marks) return null;
  commit(id, s, p, 'press');
  return noteAct(markId, before, p.marks.find((x) => x.id === markId) ?? null);
}
/** The newest live mark whose words hold the words [start, end): the one a Comment button opens instead of making another. Null when there is none. */
export function markMarkAt(id: string, start: number, end: number): string | null {
  const s = slots.get(id);
  if (!s) return null;
  let best: Mark | null = null;
  for (const m of s.marks) {
    if (m.gone) continue;
    const p = s.placed[m.id];
    if (p && p.start <= start && p.end >= end && (!best || (m as Mark).at >= best.at)) best = m as Mark;
  }
  return best ? best.id : null;
}
/** The margin's "+2" lights these marks in the list (an empty list puts the light out). */
export function markLight(id: string, ids: readonly string[]): void {
  const was = lights.get(id) ?? NO_LIT;
  if (was.length === ids.length && was.every((x, i) => x === ids[i])) return;
  if (ids.length) lights.set(id, ids); else lights.delete(id);
  emit(id, 'lit');
}
/** Her words on a mark, as she types: written to the entry at once (the box debounces its own typing), no act (the box's close makes one). */
export function markNote(id: string, markId: string, note: string): void {
  const s = slots.get(id);
  if (!s) return;
  const p = setNote(s.text, s.marks, markId, note, now());
  if (p.marks === s.marks) return;
  s.marks = p.marks; s.placed = p.placed;
  save(id, s);
  emit(id, 'note');
}
/** Marks whose words were not found (cut away, then put back by Undo) are looked for again: only those, only at a pause or a step. */
export function markRelocate(id: string): boolean {
  const s = slots.get(id);
  if (!s) return false;
  const lost = s.marks.filter((m) => !m.gone && !s.placed[m.id]);
  if (lost.length === 0) return false;
  const found = locate(s.text, lost);
  const hit = lost.filter((m) => found[m.id]);
  if (hit.length === 0) return false;
  s.placed = { ...s.placed, ...Object.fromEntries(hit.map((m) => [m.id, found[m.id]])) };
  return true;
}

export const markOffset = (id: string, markId: string): number | null => slots.get(id)?.placed[markId]?.start ?? null;
export const markEnd = (id: string, markId: string): number | null => slots.get(id)?.placed[markId]?.end ?? null;
export function markForget(id: string): void { slots.delete(id); views.delete(id); boxes.delete(id); lights.delete(id); typing.delete(id); }
export type { MarkAct, MarkColour };
