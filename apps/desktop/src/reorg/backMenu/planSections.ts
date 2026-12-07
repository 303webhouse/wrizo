import type { Box } from '../../types';
import { generateId, getJournalEntry, saveBoardBoxes, addPageLink, removePageLink, stashDeletedBoxes, purgeDeletedBox } from '../../store/persistence';
import { getOrCreatePlanBoard } from '../../store/persistence/planPairing';
import { liveBoxes } from '../../store/boxTombstones';
import { cache } from '../../store/persistence/core';
import { partsOfDoc, type Part } from '../parts';
import { addPlanRow } from './planOps';
import { docOfPage } from './planPart';

// A PLAN FROM MY SECTIONS (the Plan's basics, slice S3; mockup B9). The model behind the dialog (PlanFromSections.tsx), with no screen in it.
//   - the Sections are the Page's own Doc's Parts (parts.ts), in the Doc's own order, read at draw and never written to;
//   - "Make the Plan" adds ONE ROW per Section to the Page's Plan Board (born by the act when it has none), each with the board's own link record to its Section (aBoxId = the new card,
//     bEntryId = the Section: the record partOfRow reads), so a Section with words ticks at once. NOTHING NEW IS SAVED but cards and the records the board already holds;
//   - a Section that already has a row (a live card of the board whose own record names it) gets no second one, so the act twice in a row makes nothing the second time;
//   - on a Plan that has rows, the new rows go after them;
//   - the act returns what it made, so ONE Undo takes back exactly those cards and those records and nothing else. Sections are never changed, moved or renamed.
//   - UNDO NEVER PURGES HER WORDS (Fable, Dec 7, 3:53 am): a made card still exactly as it was made is taken back whole (stamped deleted, then purged); a card she has changed since (its name, or anything on it) goes to the Trash as any removed card does.

export interface SectionLine { id: string; name: string; words: number; color: Part['color']; hex: Part['hex']; hasRow: boolean }

const liveRecordFor = (boardId: string | null, sectionId: string, live: Set<string>): boolean => {
  if (!boardId) return false;
  const board = cache.journalEntries.find((e) => e.id === boardId && !e.deletedAt);
  return (board?.pageLinks ?? []).some((l) => !l.deletedAt && !l.bBoxId && l.bEntryId === sectionId && !!l.aBoxId && live.has(l.aBoxId));
};

/** The Page's Sections as the dialog lists them, in their own order, each marked when the Plan already has a row for it. Empty when the Page has no Doc of its own. */
export function sectionsForPlan(pageId: string): SectionLine[] {
  const docId = docOfPage(pageId);
  if (!docId) return [];
  const page = cache.journalEntries.find((e) => e.id === pageId && !e.deletedAt);
  const boardId = page?.planBoardId ?? null;
  const board = boardId ? cache.journalEntries.find((e) => e.id === boardId && !e.deletedAt) : undefined;
  const live = new Set(liveBoxes(board?.boxes).map((b) => b.id));
  return partsOfDoc(docId).map((p) => ({ id: p.id, name: p.name, words: p.words, color: p.color, hex: p.hex, hasRow: liveRecordFor(board ? boardId : null, p.id, live) }));
}

/** What one act made: the cards (with how each was stored, so Undo can tell one she has since changed) and the records. */
export interface PlanMade { boardId: string; cardIds: string[]; linkIds: string[]; asMade: Record<string, string> }

/** Make the rows. Returns what it made (null when there is nothing to make: no Sections of her own, or every Section already has its row), for the one Undo. */
export function makePlanFromSections(pageId: string): PlanMade | null {
  const lines = sectionsForPlan(pageId).filter((s) => !s.hasRow);
  if (!lines.length) return null;
  const board = getOrCreatePlanBoard(pageId);
  if (!board) return null;
  let boxes: Box[] = liveBoxes(board.boxes);
  const made: { cardId: string; sectionId: string }[] = [];
  for (const s of lines) {
    let cardId = '';
    const next = addPlanRow(boxes, s.name, () => (cardId = generateId()));
    if (next === boxes || !cardId) continue;
    boxes = next;
    made.push({ cardId, sectionId: s.id });
  }
  if (!made.length) return null;
  saveBoardBoxes(board.id, boxes);
  const stored = new Map(liveBoxes(getJournalEntry(board.id)?.boxes).map((b) => [b.id, JSON.stringify(b)]));
  const asMade: Record<string, string> = {};
  for (const m of made) asMade[m.cardId] = stored.get(m.cardId) ?? '';
  const linkIds: string[] = [];
  for (const m of made) {
    const rec = addPageLink(board.id, { aBoxId: m.cardId, bEntryId: m.sectionId });
    if (rec) linkIds.push(rec.id);
  }
  return { boardId: board.id, cardIds: made.map((m) => m.cardId), linkIds, asMade };
}

/** Take back exactly what the act made: its records, then its cards. A card still exactly as made is stamped deleted and purged (a row she never kept does not wait in the Trash); a card she has changed since goes to the Trash, stamped deleted and kept. */
export function undoPlanFromSections(made: PlanMade): void {
  for (const id of made.linkIds) removePageLink(id);
  const board = getJournalEntry(made.boardId);
  if (!board) return;
  const now = new Map(liveBoxes(board.boxes).map((b) => [b.id, JSON.stringify(b)]));
  const unchanged = new Set(made.cardIds.filter((id) => !!made.asMade[id] && now.get(id) === made.asMade[id]));
  const gone = stashDeletedBoxes(made.boardId, made.cardIds);
  for (const id of gone) if (unchanged.has(id)) purgeDeletedBox(made.boardId, id);
}
