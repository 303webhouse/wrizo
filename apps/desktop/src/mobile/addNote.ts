// MOBILE slice 1, item 2 - ADD: NOTE, the receiving end. Fable, Nov 30, 5:07 pm: AN UNFILED PHONE NOTE IS A NEW JOURNAL PAGE (origin 'journal'), and the Page's id IS the note's id (made on the phone, see noteQueue.ts). A Board she picks herself still gets a Card, with that id.
// A note whose Board is gone becomes a Journal Page too, so nothing is ever held back for want of a place. "A note is never added twice": a row with that id (live or deleted), or any Board already holding a box with it (live, a tombstone, or a marker),
// means the note has arrived before, so nothing is added and what she deleted is never brought back by a second arrival. No new saved field: the Page carries only what a Page born in the Journal at the desk carries.
// A DRAWING (Sketch; Fable, Dec 3) is always a Journal Page: its strokes in `strokes`, as the desk saves them, and no words.
// A PHOTO (Fable, Dec 3, 4:22 am) is always a Card: `file` names it and the words are its caption. With no Board picked, or its Board gone, it goes to her Mobile Board (Fable, Dec 3, 3:25 pm; mobileBoard.ts): a Journal Page has no place for it.
// WHAT SHE WRITES THROUGH WRITE IS A PAGE (Fable, Dec 26, 7:13 am, from the walk of a new writer): loose, on her Shelf, as New Page makes one at the desk, with the note's id. A note stays what goes to Notes.
// On a Board nothing else is touched: the new Card goes below the lowest live one, with its own updatedAt (the per-box merge key).
import type { Box, JournalEntry, Stroke } from '../types';
import { getJournalEntries, getJournalEntry, getJournalEntryIncludingDeleted, saveJournalEntry } from '../store/persistence';
import { bornPageSettings } from '../store/pageDefaults';
import { liveBoxes } from '../store/boxTombstones';
import { lowestEdge } from '../store/cardShape';
import type { NoteTarget } from './noteQueue';
import { homeForPhoto } from './mobileBoard';
import { addNote as keepNote } from '../store/notes';

export interface NoteToAdd { id: string; text: string; strokes?: Stroke[]; file?: string; tall?: number; madeAt: string; to: NoteTarget }
export type AddResult = 'added' | 'already' | 'no-place';

const CARD_X = 0.05;
const CARD_W = 0.3;
const CARD_H = 0.12;
const GAP = 0.02;
const CAPTION_H = 0.06;

/** A photo's Card is as tall as the photo at the card's width, with room under it for her words. */
const photoCardH = (note: NoteToAdd): number => CARD_W * (note.tall ?? 0.75) + (note.text.trim() ? CAPTION_H : GAP);

export type Delivery = { result: 'added' | 'already'; entryId: string; rerouted: boolean };

/** The live Board on this phone that already has a box with this id (a live Card, or one deleted in place), or null. */
function boardHolding(id: string): string | null {
  return getJournalEntries().find((e) => e.pageType === 'board' && !e.deletedAt && !e.purgedAt && (e.boxes ?? []).some((b) => b.id === id))?.id ?? null;
}

/** A drawing, or what she wrote through Write, as a loose Page on her Shelf, with the note's id and the time she made it. */
function drawingPage(note: NoteToAdd): JournalEntry {
  return { id: note.id, text: note.text, ...(note.strokes?.length ? { strokes: note.strokes } : {}), projectId: null, source: 'page', origin: 'loose', pageSettings: bornPageSettings(), createdAt: note.madeAt, updatedAt: note.madeAt };
}

/** Deliver a note to its place: the Board she picked, else her Notes (a drawing: a Page on the Shelf). */
export function deliverNote(note: NoteToAdd): Delivery {
  const toBoard = note.to.kind === 'board' && !note.strokes?.length ? note.to.id : null;
  const has = boardHolding(note.id);
  if (has) return { result: 'already', entryId: has, rerouted: toBoard !== has };
  if (getJournalEntryIncludingDeleted(note.id)) return { result: 'already', entryId: note.id, rerouted: toBoard !== null };
  if (note.to.kind === 'page') { saveJournalEntry(drawingPage(note)); return { result: 'added', entryId: note.id, rerouted: false }; }
  if (toBoard) {
    const r = addNote(note);
    if (r !== 'no-place') return { result: r, entryId: toBoard, rerouted: false };
  }
  if (note.file) {
    const home = homeForPhoto();
    const r = addNote({ ...note, to: { kind: 'board', id: home } });
    if (r === 'no-place') throw new Error('no Board for the photo');
    return { result: r, entryId: home, rerouted: true };
  }
  if (!note.strokes?.length) {
    const kept = keepNote(note.text, { id: note.id, at: note.madeAt });
    if (kept) return { result: 'added', entryId: kept.boardId, rerouted: toBoard !== null };
  }
  saveJournalEntry(drawingPage(note));
  return { result: 'added', entryId: note.id, rerouted: toBoard !== null };
}

export function addNote(note: NoteToAdd): AddResult {
  if (note.to.kind !== 'board') return 'no-place';
  const board = getJournalEntry(note.to.id);
  if (!board || board.pageType !== 'board' || board.deletedAt || board.purgedAt) return 'no-place';
  const all: Box[] = board.boxes ?? [];
  if (all.some((b) => b.id === note.id)) return 'already';
  const cards = liveBoxes(all).filter((b) => b.kind === 'text' || b.kind === 'ink' || b.kind === 'page-pin');
  const lowest = cards.reduce((m, c) => Math.max(m, lowestEdge(c)), 0.05);
  const maxZ = all.reduce((m, b) => Math.max(m, b.z), 0);
  const card: Box = { id: note.id, kind: 'text', x: CARD_X, y: lowest + GAP, w: CARD_W, h: note.file ? photoCardH(note) : CARD_H, z: maxZ + 1, text: note.text, ...(note.file ? { file: note.file } : {}), updatedAt: new Date().toISOString() };
  saveJournalEntry({ ...board, boxes: all.concat([card]) });
  return 'added';
}
