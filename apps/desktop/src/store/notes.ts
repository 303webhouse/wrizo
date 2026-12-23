import type { Box, JournalEntry } from '../types';
import { cache, clone, generateId, flushNow } from './persistence/core';
import { saveJournalEntry } from './persistence/journal';
import { getSystemKind } from './persistence/systemBoards';
import { restoreEntry } from './persistence/restore';
import { BOARD_STACK_GAP, BOARD_TEXT_W, MAX_PORTED_TEXT_H, estimateTextBoxHeight } from './persistence/boards';
import { liveBoxes, purgeMarker } from './boxTombstones';
import { lowestEdge } from './cardShape';
import { deskTerm } from './deskLexicon';

// NOTES (TRUST, slice 1; Fable, Dec 16, 6:29 pm). A note is a text Card on a system Board marked `systemKind: 'notes'`, made on first use and listed nowhere among her Boards. Two devices offline can each make one: her notes are the
// Cards of EVERY Board with the mark and a new note goes to the oldest; nothing is merged or deleted here. A note carries when it was made and the Page she was on (Nick, Dec 16, 6:54 pm), stamped at birth so no note is without them.

const metaOf = (e: JournalEntry): Box | undefined => (e.boxes ?? []).find((b) => b.kind === 'board-meta');

function notesRows(): JournalEntry[] {
  return cache.journalEntries
    .filter((e) => !e.deletedAt && !e.purgedAt && getSystemKind(e) === 'notes')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
}

/** The Board a new note goes on, if she has one yet. */
export function findNotesBoard(): JournalEntry | null {
  const first = notesRows()[0];
  return first ? clone(first) : null;
}

export function getOrCreateNotesBoard(): JournalEntry {
  const found = findNotesBoard();
  if (found) return found;
  const now = new Date().toISOString();
  const entry: JournalEntry = {
    id: generateId(), text: deskTerm('drawerPlaceNotes'), projectId: null, pageType: 'board',
    boxes: [{ id: generateId(), kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes' }],
    source: 'page', origin: 'system', createdAt: now, updatedAt: now,
  };
  saveJournalEntry(entry);
  return entry;
}

export interface Note { boardId: string; box: Box }
const madeOf = (n: Note): string => n.box.madeAt ?? n.box.updatedAt ?? '';

/** Her notes, newest first, from every Board with the mark. */
export function getNotes(): Note[] {
  const out: Note[] = [];
  for (const e of notesRows()) {
    for (const b of liveBoxes(e.boxes)) if (b.kind === 'text') out.push({ boardId: e.id, box: clone(b) });
  }
  return out.sort((a, b) => madeOf(b).localeCompare(madeOf(a)) || b.box.z - a.box.z);
}

export interface NoteAt { boardId: string; boxId: string }

/** Keep a note. Null when there are no words. `from`: the Page she was on. `id` and `at`: a phone note's own id and the time she wrote it there. */
export function addNote(text: string, opts: { from?: string | null; id?: string; at?: string } = {}): NoteAt | null {
  const words = text.trim();
  if (!words) return null;
  const board = getOrCreateNotesBoard();
  const all = board.boxes ?? [];
  const live = liveBoxes(all).filter((b) => b.kind !== 'board-meta' && b.kind !== 'connection');
  const now = new Date().toISOString();
  const box: Box = {
    id: opts.id ?? generateId(), kind: 'text', x: 0.05, y: live.reduce((m, b) => Math.max(m, lowestEdge(b)), 0) + BOARD_STACK_GAP, w: BOARD_TEXT_W,
    h: Math.min(estimateTextBoxHeight(words), MAX_PORTED_TEXT_H), z: all.reduce((m, b) => Math.max(m, b.z), 0) + 1, text: opts.id ? text : words,   // a phone note's words are kept exactly as she typed them
    updatedAt: now, madeAt: opts.at ?? now, ...(opts.from ? { fromPage: opts.from } : {}),
  };
  saveJournalEntry({ ...board, boxes: [...all, box] });
  return { boardId: board.id, boxId: box.id };
}

/** Undo, straight after Keep: the Card goes without passing through the Trash. False (and nothing done) once its words are not the ones she kept. */
export function undoNote(at: NoteAt, text: string): boolean {
  const e = cache.journalEntries.find((x) => x.id === at.boardId);
  if (!e || e.deletedAt || getSystemKind(e) !== 'notes') return false;
  const board = clone(e);
  const boxes = board.boxes ?? [];
  const b = liveBoxes(boxes).find((x) => x.id === at.boxId);
  if (!b || b.text !== text.trim()) return false;
  const now = new Date().toISOString();
  saveJournalEntry({ ...board, boxes: boxes.map((x) => (x.id === b.id ? purgeMarker(x, now) : x)) });
  return true;
}

// ---- THE MOVE: her unfiled Journal Pages to the Trash, once per account. The mark that it happened is on a Notes Board, so it travels; the Pages it took are the ones whose deleted-at IS that stamp.

const moveStamps = (): string[] => notesRows().map((e) => metaOf(e)?.journalMoved).filter((s): s is string => !!s).sort();

function pinnedOnHerBoard(id: string): boolean {
  return cache.journalEntries.some((e) => !e.deletedAt && e.pageType === 'board' && getSystemKind(e) === undefined
    && liveBoxes(e.boxes).some((b) => b.kind === 'page-pin' && b.entryId === id));
}

/** Returns how many Pages went. Nothing at all once any Notes Board says it is done. `openId`: the Page on her screen, which is never taken from under her. */
export function moveJournalToTrash(openId: string | null = null): number {
  if (moveStamps().length > 0) return 0;
  const stamp = new Date().toISOString();
  const take = cache.journalEntries.filter((e) => !e.deletedAt && !e.purgedAt && e.origin === 'journal' && e.projectId == null && e.pageType !== 'board'
    && getSystemKind(e) === undefined && e.id !== openId && !pinnedOnHerBoard(e.id)).map(clone);
  for (const e of take) saveJournalEntry({ ...e, deletedAt: stamp });
  // the mark last: a device closed half way through finishes the job next time
  const board = getOrCreateNotesBoard();
  saveJournalEntry({ ...board, boxes: (board.boxes ?? []).map((b) => (b.kind === 'board-meta' ? { ...b, journalMoved: stamp, updatedAt: stamp } : b)) });
  return take.length;
}

function movedIds(): string[] {
  const stamps = new Set(moveStamps());
  return cache.journalEntries.filter((e) => !!e.deletedAt && !e.purgedAt && e.origin === 'journal' && stamps.has(e.deletedAt)).map((e) => e.id);
}

// "Told once" is this device's own, like any other notice she has closed.
const TOLD_KEY = 'wrizo-notes-journal-told';

/** Null until the move has happened. `count`: how many of the Pages it took are still in the Trash. */
export function journalMove(): { count: number; told: boolean } | null {
  if (moveStamps().length === 0) return null;
  let told = false;
  try { told = localStorage.getItem(TOLD_KEY) !== null; } catch { /* storage refused: she is told again */ }
  return { count: movedIds().length, told };
}

export function markJournalTold(): void {
  try { localStorage.setItem(TOLD_KEY, '1'); } catch { /* storage refused: she is told again */ }
}

/** Put Them Back. Returns how many came back. */
export function putJournalBack(): number {
  const ids = movedIds();
  for (const id of ids) restoreEntry(id);
  return ids.length;
}

// Harness door: read her notes, and run the move (which in the app waits for a signed-in first pull).
if (typeof window !== 'undefined') {
  (window as unknown as { wrizoNotes?: unknown }).wrizoNotes = {
    list: getNotes,
    add: (text: string) => { addNote(text); flushNow(); },
    move: () => { const n = moveJournalToTrash(); flushNow(); return n; },
    told: () => journalMove()?.told ?? false,
    // as if this account had not been moved yet: the harness is signed in, so the move has already run by the time it can seed anything
    unmark: () => {
      for (const e of notesRows()) saveJournalEntry({ ...clone(e), boxes: (clone(e).boxes ?? []).map((b) => { if (b.kind !== 'board-meta') return b; const { journalMoved: _was, ...rest } = b; return rest; }) });
      flushNow();
    },
  };
}
