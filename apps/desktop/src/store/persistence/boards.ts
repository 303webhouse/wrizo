import type { JournalEntry, Box, Stroke } from '../../types';
import { carryHiddenOnSave, tombstone, restoreBox, purgeMarker, isTombstoned, isHiddenSelf } from '../boxTombstones';
import { cache, clone, generateId } from './core';
import { saveJournalEntry } from './journal';
import { getJournalEntry } from './entries';
import { getSystemKind } from './systemBoards';
import { mapStroke } from '../ink';

// --- J4 — the Board + the port ---------------------------------------------
// The Board is a new page species (pageType 'board'): a canvas of positioned
// boxes, ported (copied, never moved) from the loose Journal. Layout constants
// are normalized to the page WIDTH (the Board's one coordinate unit); an ink
// box's h follows its re-normalized stroke bbox aspect so it never distorts.

export const BOARD_TEXT_W = 0.6;
export const BOARD_INK_MIN_W = 0.15;
export const BOARD_INK_MAX_W = 0.5;
export const BOARD_GROUP_GAP = 0.05;  // between a locked group's text box and its ink box
export const BOARD_STACK_GAP = 0.08;  // between successive ported pages
const BOARD_LINE_H = 0.045;    // one text line's height, normalized to page width
const BOARD_CHARS_PER_LINE = 70; // rough wrap estimate at BOARD_TEXT_W; Slice 3 corrects live
// FX5 S3 (b/c) — the "content-minimum trap" fix's OTHER half (see
// BoardEditor.tsx's own header comment on BoardTextBox for the full
// diagnosis): the reflow-as-minimum effect only ever GROWS a card's height,
// never shrinks it, so clamping the DISPLAY to a short excerpt alone
// doesn't help a card that already mounted with an absurd height (measured
// live at h=6.19 — over six page-widths tall — for a 60-line source page).
// A ported card's INITIAL height is capped here at port time, comfortably
// above what a title + badge + ~3-line excerpt actually needs (a small,
// deliberate safety margin — if the real rendered excerpt needs a hair
// more, the EXISTING reflow-as-minimum effect grows it the rest of the
// way, same as any other card; it never needs to shrink FROM this cap).
export const MAX_PORTED_TEXT_H = 0.18;

export function estimateTextBoxHeight(text: string): number {
  const lines = text.split('\n').reduce((n, para) => n + Math.max(1, Math.ceil(para.length / BOARD_CHARS_PER_LINE)), 0);
  return Math.max(1, lines) * BOARD_LINE_H + 0.02;
}

// Non-eraser bbox (J2's convention — an erase sweep must not distort the fit).
function strokesBBox(strokes: Stroke[]): { minX: number; minY: number; w: number; h: number } {
  const pts = strokes.filter(s => !s.eraser).flatMap(s => s.points);
  if (pts.length === 0) return { minX: 0, minY: 0, w: 1, h: 1 };
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of pts) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, minY, w: Math.max(maxX - minX, 0.001), h: Math.max(maxY - minY, 0.001) };
}

// Re-normalize a page's strokes for an ink Box (J4 invariant): bbox origin ->
// 0,0, scaled so bbox width = 1 — the box crop-fits its drawing and transforms
// losslessly with `w`. Returns the drawing's aspect ratio (h/w) AND its
// original bbox width (page-width fraction, pre-scale) so the box can land
// bbox-fit — the size the writer actually drew it at — rather than flat-maxed.
export function renormalizeStrokesForBox(strokes: Stroke[]): { strokes: Stroke[]; aspect: number; bboxW: number } {
  const bbox = strokesBBox(strokes);
  const scale = 1 / bbox.w;
  const normalized = strokes.map(s => mapStroke(s, p => ({ x: (p.x - bbox.minX) * scale, y: (p.y - bbox.minY) * scale })));   // a point keeps its pressure; a shape's ends go with its points
  return { strokes: normalized, aspect: bbox.h / bbox.w, bboxW: bbox.w };
}

// Create a Board page (J4 Slice 1) — a binder page with pageType:'board' and
// empty boxes. `title` seeds entry.text (the same firstLine convention every
// page title reads from) — empty renders "Untitled" like any fresh page
// (F4's title-later law, reused rather than inventing a second naming field).
export function createBoardPage(binderId: string, title?: string): JournalEntry {
  const now = new Date().toISOString();
  const entry: JournalEntry = {
    id: generateId(),
    text: title?.trim() ?? '',
    projectId: binderId,
    pageType: 'board',
    boxes: [],
    source: 'page',
    createdAt: now,
    updatedAt: now,
  };
  saveJournalEntry(entry);
  return entry;
}

// Persist a Board's box array (Slice 3 autosave) — merges into the latest
// record so metadata written elsewhere is never clobbered.
//
// BOARD CONTEXT MENU - THE WRITE BOUNDARY FOR TOMBSTONES. `boxes` here is what an EDITOR holds: live boxes only. The stored board also carries the cards that were deleted (tombstones), the markers a
// permanent delete leaves, and the connections hanging off a tombstoned card; `carryHiddenOnSave` (store/boxTombstones.ts) re-attaches them so an ordinary autosave can never strip them, drops an
// incoming box that is purged in storage, and keeps a tombstone standing against a STALE view of the card unless the caller names the id in `restored` (an explicit Undo).
export function saveBoardBoxes(id: string, boxes: Box[], restored?: readonly string[]): void {
  const latest = getJournalEntry(id);
  if (!latest) return;
  const now = new Date().toISOString();
  const next = carryHiddenOnSave(latest.boxes, boxes, now, new Set(restored ?? []));
  saveJournalEntry({ ...latest, boxes: getSystemKind(latest) === 'notes' ? dated(next, latest.boxes, now) : next });
  if (next.some((b) => b.same)) carrySame(id, latest.boxes, next, now);
}

// ONE NOTE ON SEVERAL BOARDS (Nick, Jan 1, 2027; store/sameNote.ts has the rest of it): what is IN it is one. Where its words, its name, its drawing or its picture are changed on one Board, every other box that is the same note takes them.
// Where it stands and how it looks (place, size, color, shape, row) is each Board's own.
const IN_IT = ['text', 'textMarks', 'head', 'strokes', 'file', 'talk'] as const;
function carrySame(id: string, was: readonly Box[] | undefined, next: readonly Box[], now: string): void {
  for (const b of next) {
    const old = b.same && !isHiddenSelf(b) ? was?.find((x) => x.id === b.id) : undefined;
    if (!old || IN_IT.every((k) => old[k] === b[k] || JSON.stringify(old[k]) === JSON.stringify(b[k]))) continue;
    for (const e of cache.journalEntries) if (e.id !== id && e.boxes?.some((x) => x.same === b.same && !isHiddenSelf(x))) saveJournalEntry({ ...e, boxes: e.boxes.map((x) => {
      if (x.same !== b.same || isHiddenSelf(x)) return x;
      const out = { ...x, updatedAt: now } as unknown as Record<string, unknown>;
      for (const k of IN_IT) if (b[k] === undefined) delete out[k]; else out[k] = b[k];
      return out as unknown as Box;
    }) });
  }
}
/** The other boxes that are this same note: standing, or thrown away at that very moment. */
function sameElsewhere(boardId: string, b: Box, gone?: string): { board: JournalEntry; box: Box }[] {
  if (!b.same) return [];
  return cache.journalEntries.flatMap((e) => (e.id === boardId || e.deletedAt ? [] : (e.boxes ?? []).filter((x) => x.same === b.same && (gone ? isTombstoned(x) && x.deletedAt === gone : !isHiddenSelf(x))).map((box) => ({ board: e, box }))));
}
/** Where else this note stands. */
export const standsElsewhere = (boardId: string, b: Box): { board: JournalEntry; box: Box }[] => sameElsewhere(boardId, b);

// A Card she makes on the Notes Board itself is a note too, so it is dated as it is first saved; a later save keeps that time.
function dated(next: Box[], stored: Box[] | undefined, now: string): Box[] {
  const was = new Map((stored ?? []).map(b => [b.id, b.madeAt]));
  return next.map(b => (b.kind !== 'text' || b.madeAt || isHiddenSelf(b) ? b : { ...b, madeAt: was.get(b.id) ?? now }));
}

// A card is deleted: STAMP IT IN PLACE (deletedAt + updatedAt), keep it in `boxes`. Connections and board-meta are never tombstoned - a connection is hidden by its endpoint and returns with it.
// Returns the ids actually tombstoned. A system board's cards are derived, so nothing is stashed there.
/** `here`: from this Board alone (a move); else a note that stands on other Boards too goes from them all, at the same moment, and comes back to them all. */
export function stashDeletedBoxes(boardId: string, ids: readonly string[], here = false): string[] {
  const board = getJournalEntry(boardId);
  if (!board || board.pageType !== 'board' || (getSystemKind(board) ?? 'notes') !== 'notes') return [];   // a note is deleted like any Card; the other system Boards' Cards are derived
  const now = new Date().toISOString();
  const want = new Set(ids);
  const done: string[] = [], also: { board: JournalEntry; box: Box }[] = [];
  const next = (board.boxes ?? []).map(b => {
    if (!want.has(b.id) || b.kind === 'connection' || b.kind === 'board-meta' || isHiddenSelf(b)) return b;
    done.push(b.id);
    if (!here) also.push(...sameElsewhere(boardId, b));
    return tombstone(b, now);
  });
  if (done.length) saveJournalEntry({ ...board, boxes: next });
  for (const a of also) saveJournalEntry({ ...a.board, boxes: (getJournalEntry(a.board.id)?.boxes ?? []).map((x) => (x.id === a.box.id ? tombstone(x, now) : x)) });
  return done;
}

// Restore from Trash: clear the flag, stamp the change time so it beats the older tombstone in any merge. The connections that hung off it come back with it (they were never touched).
export function restoreDeletedBox(boardId: string, boxId: string): boolean {
  const board = getJournalEntry(boardId);
  if (!board || board.deletedAt) return false;
  const boxes = board.boxes ?? [];
  const b = boxes.find(x => x.id === boxId);
  if (!b || !isTombstoned(b)) return false;
  const now = new Date().toISOString();
  saveJournalEntry({ ...board, boxes: boxes.map(x => (x.id === boxId ? restoreBox(x, now) : x)) });
  restoreSame(boardId, b);
  return true;
}

/** A note that was thrown away from several Boards at once comes back to them all. */
export function restoreSame(boardId: string, b: Box): void {
  const now = new Date().toISOString();
  for (const a of b.deletedAt ? sameElsewhere(boardId, b, b.deletedAt) : []) saveJournalEntry({ ...a.board, boxes: (getJournalEntry(a.board.id)?.boxes ?? []).map((x) => (x.id === a.box.id ? restoreBox(x, now) : x)) });
}

// Permanent delete from Trash: the box is replaced by an id-only marker, so a stale save can never bring the card back.
export function purgeDeletedBox(boardId: string, boxId: string): boolean {
  const board = getJournalEntry(boardId);
  if (!board) return false;
  const boxes = board.boxes ?? [];
  const b = boxes.find(x => x.id === boxId);
  if (!b || !isTombstoned(b)) return false;
  const now = new Date().toISOString();
  saveJournalEntry({ ...board, boxes: boxes.map(x => (x.id === boxId ? purgeMarker(x, now) : x)) });
  for (const a of sameElsewhere(boardId, b, b.deletedAt)) saveJournalEntry({ ...a.board, boxes: (getJournalEntry(a.board.id)?.boxes ?? []).map((x) => (x.id === a.box.id ? purgeMarker(x, now) : x)) });
  return true;
}

/** The tombstoned CARDS on every live, ordinary board - what the Trash board lists next to the deleted pages. A board that is itself in Trash keeps its cards (they return with the board). */
export function getTrashedCards(): { boardId: string; boardTitle: string; box: Box }[] {
  const out: { boardId: string; boardTitle: string; box: Box }[] = [];
  for (const e of cache.journalEntries) {
    if (e.deletedAt || e.pageType !== 'board' || (getSystemKind(e) ?? 'notes') !== 'notes') continue;
    for (const b of e.boxes ?? []) {
      if (isTombstoned(b) && b.kind !== 'connection' && b.kind !== 'board-meta') out.push({ boardId: e.id, boardTitle: e.text.trim() ? e.text.trim().split('\n')[0].slice(0, 60) : 'Untitled board', box: clone(b) });
    }
  }
  return out;
}
