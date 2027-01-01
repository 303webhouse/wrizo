import { cache } from './persistence/core';
import {
  copyCardToBoard, flushNow, generateId, getJournalEntry, getPairedPageId, getSystemKind, restoreDeletedBox, saveBoardBoxes, stashDeletedBoxes,
} from './persistence';
import { flushAll } from './flushRegistry';
import { liveBoxes } from './boxTombstones';
import { graftTo } from './grafts';
import { escapeTyped } from './hiddenMarks';
import { cardsWithTag } from './cardTags';
import { rewriteCards, undoTag, withTag } from './tagOps';
import { addPlanRow } from '../reorg/backMenu/planOps';
import type { Box, JournalEntry } from '../types';

// WHAT SHE CAN DO WITH SELECTED CARDS IN A TAG'S VIEW (T4; the notes brief of Dec 9, and Fable's rulings of 4:53 pm). Each is an act the app already has: a Card's copy, the Trash, a graft, a Plan row,
// her own words. Looking moves nothing. Copy, Move, Make Plan Rows, Add a Tag and Remove each give one Undo, and an Undo that finds the made thing changed since refuses and writes nothing.

export interface CardAt { boardId: string; boxId: string }
/** How many Cards the act reached, and its Undo (false: refused, nothing written). */
export interface Done { n: number; undo?: () => boolean }

const boxAt = (at: CardAt): Box | undefined => liveBoxes(getJournalEntry(at.boardId)?.boxes).find((b) => b.id === at.boxId);

/** Take away what an act made on a Board, only while every one of them still reads as it was made. */
function takeBack(boardId: string, made: Map<string, string>): boolean {
  flushAll();
  const live = liveBoxes(getJournalEntry(boardId)?.boxes);
  for (const [id, words] of made) if ((live.find((b) => b.id === id)?.text ?? null) !== words) return false;
  saveBoardBoxes(boardId, live.filter((b) => !made.has(b.id) && !(b.kind === 'connection' && (made.has(b.connA ?? '') || made.has(b.connB ?? '')))));
  flushNow();
  return true;
}

/** Copy each Card to the Board. The app's copy takes the words and the face; its bold and italic are carried too. */
function copies(cards: readonly CardAt[], target: string): { made: Map<string, string>; from: CardAt[] } {
  const made = new Map<string, string>();
  const from: CardAt[] = [];
  const marked: Box[] = [];
  for (const at of cards) {
    if (at.boardId === target) continue;
    const source = boxAt(at);
    const copy = source && copyCardToBoard(at.boardId, at.boxId, target);
    if (!source || !copy) continue;
    made.set(copy.id, copy.text ?? '');
    from.push(at);
    if (source.textMarks) marked.push({ ...copy, textMarks: source.textMarks });
  }
  if (marked.length) saveBoardBoxes(target, liveBoxes(getJournalEntry(target)?.boxes).map((b) => marked.find((m) => m.id === b.id) ?? b));
  flushNow();
  return { made, from };
}

export function copyCards(cards: readonly CardAt[], target: string): Done {
  flushAll();
  const { made } = copies(cards, target);
  return { n: made.size, undo: made.size ? () => takeBack(target, made) : undefined };
}

/** A Card on a built-in Board is not moved, but for a note: Notes is hers to sort (Fable, Dec 9 until the Notes mark was built; Dec 17, slice 2). */
export const canMove = (at: CardAt): boolean => { const kind = getSystemKind(getJournalEntry(at.boardId)); return !kind || kind === 'notes'; };

/** Move: a copy there, then the Card to the Trash; one Undo puts both back. */
export function moveCards(cards: readonly CardAt[], target: string): Done {
  flushAll();
  const { made, from } = copies(cards.filter(canMove), target);
  // a note that leaves Notes for a Board is still listed in Notes, with the Board's name as its door (store/noteMoves.ts)
  const ids = [...made.keys()], kept = new Set(from.map((at, i) => (getSystemKind(getJournalEntry(at.boardId)) === 'notes' ? ids[i] : '')).filter(Boolean));
  // one that stands on several Boards goes on being that one note (store/sameNote.ts)
  const one = new Map(from.map((at, i) => [ids[i], boxAt(at)?.same] as const));
  if (kept.size || [...one.values()].some(Boolean)) saveBoardBoxes(target, liveBoxes(getJournalEntry(target)?.boxes).map((b) => (kept.has(b.id) || one.get(b.id) ? { ...b, ...(kept.has(b.id) ? { inNotes: true as const } : {}), ...(one.get(b.id) ? { same: one.get(b.id) } : {}) } : b)));
  const trashed: CardAt[] = [];
  for (const at of from) if (stashDeletedBoxes(at.boardId, [at.boxId], true).length) trashed.push(at);
  flushNow();
  return {
    n: trashed.length,
    undo: trashed.length ? () => {
      if (!takeBack(target, made)) return false;
      for (const at of trashed) restoreDeletedBox(at.boardId, at.boxId);
      flushNow();
      return true;
    } : undefined,
  };
}

const firstWords = (words: string): string => words.split('\n').find((line) => line.trim()) ?? '';

/** Each Card's first line becomes a row of the Plan she picked; the Card stays. */
export function planRows(cards: readonly CardAt[], planBoardId: string): Done {
  flushAll();
  const board = getJournalEntry(planBoardId);
  if (!board) return { n: 0 };
  let boxes = liveBoxes(board.boxes);
  const made = new Map<string, string>();
  for (const at of cards) {
    const next = addPlanRow(boxes, firstWords(boxAt(at)?.text ?? ''), generateId);
    if (next === boxes) continue;
    const row = next[next.length - 1];
    made.set(row.id, row.text ?? '');
    boxes = next;
  }
  if (made.size) saveBoardBoxes(planBoardId, boxes);
  flushNow();
  return { n: made.size, undo: made.size ? () => takeBack(planBoardId, made) : undefined };
}

/** Write "#name" at the end of each Card that does not say it yet. */
export function addTag(cards: readonly CardAt[], name: string): Done {
  const done = rewriteCards(cards, (box) => {
    const words = box.text ?? '';
    if (withTag(words, name, '') !== words) return words;
    const gap = !words || /\s$/.test(words) ? '' : ' ';
    return words + gap + escapeTyped(`#${name}`, words + gap, words.length + gap.length);
  });
  return done ? { n: done.cards.length, undo: () => undoTag(done) } : { n: 0 };
}

/** Take this tag out of each Card's words. */
export function removeTag(cards: readonly CardAt[], tag: string): Done {
  const done = rewriteCards(cards, (box) => withTag(box.text ?? '', tag, ''));
  return done ? { n: done.cards.length, undo: () => undoTag(done) } : { n: 0 };
}

/** Graft each Card to the Page she picked (the app's "place on a Page"): nothing of the Card or the Page changes. */
export function placeOnPage(cards: readonly CardAt[], pageId: string): Done {
  flushAll();
  let n = 0;
  for (const at of cards) {
    const board = getJournalEntry(at.boardId);
    if (!board) continue;
    const live = liveBoxes(board.boxes);
    const made = graftTo({ entryId: at.boardId, boxId: at.boxId }, { entryId: pageId }, live);
    if (!made) continue;
    if (made.made === 'connection') {
      const z = live.reduce((m, b) => Math.max(m, b.z), 0) + 1;
      saveBoardBoxes(at.boardId, [...live, { id: generateId(), kind: 'connection', x: 0, y: 0, w: 0, h: 0, z, connA: made.a, connB: made.b }]);
    }
    n += 1;
  }
  flushNow();
  return { n };
}

// ── WHERE AN ACT CAN LAND ────────────────────────────────────────────────

export interface Place { id: string; text: string; pageText?: string }
const alive = (e: JournalEntry): boolean => !e.deletedAt;
const newest = (a: JournalEntry, b: JournalEntry): number => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '');

/** Her own Boards, the most recently changed first. */
export const boardPlaces = (): Place[] => cache.journalEntries.filter((e) => alive(e) && e.pageType === 'board' && !getSystemKind(e)).sort(newest).map((e) => ({ id: e.id, text: e.text }));

/** The Plans: the Boards a Page plans on, each with its Page's words. */
export const planPlaces = (): Place[] => cache.journalEntries.filter((e) => alive(e) && e.pageType === 'board' && !!getPairedPageId(e.id)).sort(newest)
  .map((e) => ({ id: e.id, text: e.text, pageText: cache.journalEntries.find((p) => p.id === getPairedPageId(e.id))?.text }));

/** Her Pages. */
export const pagePlaces = (): Place[] => cache.journalEntries.filter((e) => alive(e) && e.pageType !== 'board' && e.source === 'page').sort(newest).map((e) => ({ id: e.id, text: e.text }));

// ── WHAT THE VIEW SHOWS ──────────────────────────────────────────────────

export interface ViewCard extends CardAt { box: Box; boardText: string }

/** Every Card that says the tag, with its Board's name line, read in place. */
export function viewCards(tag: string): ViewCard[] {
  // each Board is read once, however many of its Cards say the tag
  const boards = new Map<string, { text: string; live: Map<string, Box> } | null>();
  return cardsWithTag(tag).flatMap(({ boardId, boxId }) => {
    let board = boards.get(boardId);
    if (board === undefined) {
      const entry = cache.journalEntries.find((e) => e.id === boardId);
      board = entry ? { text: entry.text, live: new Map(liveBoxes(entry.boxes).map((b) => [b.id, b])) } : null;
      boards.set(boardId, board);
    }
    const box = board?.live.get(boxId);
    return board && box ? [{ boardId, boxId, box, boardText: board.text }] : [];
  });
}
