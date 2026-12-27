// REPLACE IS NOT SILENT ABOUT WHAT IT LEAVES (Fable, Dec 27, on the walk of a novel's hundredth day: a name replaced through 40 chapters stood on a person's Card and in her Notes, and nothing said so). Replace
// is about her Pages and stays so. This finds where the same word still stands on the Project's Cards and in the notes she made in it, and renames them when she asks, with one Undo. Nothing new is saved.
import { flushNow, getJournalEntry, saveBoardBoxes } from '../../store/persistence';
import { liveBoxes } from '../../store/boxTombstones';
import { getNotes } from '../../store/notes';
import { sameWord } from '../../store/plainQuotes';
import { listOf, projectOfEntry } from '../railData';
import { findAll } from './searchFind';
import { keepCapital } from './replace';
import type { Box, JournalEntry } from '../../types';

export interface Place { boardId: string; boxId: string; /** a note of hers, not a Card on a Board */ note: boolean; text: string; title: string; n: number }

const starts = (text: string, q: string): number[] => findAll(text, q).filter((at) => sameWord(text.slice(at, at + q.length), q));

/** Where `q` still stands on the Cards of this Page's Project, and in the notes she made from its Pages. A Page in no Project has none. */
export function placesLeft(entry: JournalEntry, q: string): Place[] {
  const project = projectOfEntry(entry);
  if (!q.trim() || project == null) return [];
  const list = listOf(project);
  const boards = [...list.docs.flatMap((d) => d.boards), ...list.boards.map((b) => b.board)];
  const out: Place[] = [];
  const take = (boardId: string, box: Box, note: boolean) => {
    if (box.kind !== 'text') return;
    const text = box.text ?? '', title = (box as Box & { title?: string }).title ?? '';
    const n = starts(text, q).length + starts(title, q).length;
    if (n) out.push({ boardId, boxId: box.id, note, text, title, n });
  };
  for (const b of new Map(boards.map((x) => [x.id, x])).values()) for (const box of liveBoxes(b.boxes) as Box[]) take(b.id, box, false);
  for (const note of getNotes()) {
    const from = note.box.fromPage ? getJournalEntry(note.box.fromPage) : null;
    if (from && !from.deletedAt && projectOfEntry(from) === project) take(note.boardId, note.box, true);
  }
  return out;
}

export const countLeft = (places: readonly Place[]): number => places.reduce((s, p) => s + p.n, 0);

const renamed = (text: string, q: string, put: string): string => starts(text, q).reverse().reduce((s, at) => s.slice(0, at) + keepCapital(s.slice(at, at + q.length), put) + s.slice(at + q.length), text);

function write(boardId: string, changes: Map<string, { text: string; title: string }>): void {
  const board = getJournalEntry(boardId);
  if (!board) return;
  const now = new Date().toISOString();
  saveBoardBoxes(boardId, (liveBoxes(board.boxes) as Box[]).map((box) => {
    const to = changes.get(box.id);
    return to ? { ...box, text: to.text, ...(to.title ? { title: to.title } : {}), updatedAt: now } as Box : box;
  }));
}

/** Rename them all. Returns how many, and the way back: a Card she has written on since keeps her words and is left. */
export function renamePlaces(places: readonly Place[], q: string, put: string): { n: number; undo: () => void } {
  flushNow();
  const boards = [...new Set(places.map((p) => p.boardId))];
  for (const id of boards) write(id, new Map(places.filter((p) => p.boardId === id).map((p) => [p.boxId, { text: renamed(p.text, q, put), title: renamed(p.title, q, put) }])));
  flushNow();
  const undo = () => {
    flushNow();
    for (const id of boards) {
      const now = new Map((liveBoxes(getJournalEntry(id)?.boxes) as Box[]).map((b) => [b.id, b]));
      const back = places.filter((p) => p.boardId === id && (now.get(p.boxId)?.text ?? '') === renamed(p.text, q, put));
      write(id, new Map(back.map((p) => [p.boxId, { text: p.text, title: p.title }])));
    }
    flushNow();
  };
  return { n: countLeft(places), undo };
}
