// WHAT IMPORT REFERENCES WRITES BESIDE HER LIST (PRESETS-B; Fable accepted the plan Dec 2, 11:14 pm, item 11: "Become Sources" with no new field). One ordinary Board, a card for each entry she added (its title first,
// its details under it), linked to the Page as a Source through the app's own paths. The files are not stored (there is no file store yet); what each gave is kept in the Card's own boxes, in the
// Source kind (Cite step 2, Nick's yes to S2; store/sourceKind.ts). No new saved field: a Card's values are saved, synced and downloaded as any Card's are.

import { CARD_H, colWidth, colX, rowY } from '../decks/layout';
import { addDocAsset, hasMadeDoc } from '../reorg/docSettings';
import type { Box } from '../types';
import { liveBoxes } from './boxTombstones';
import { withCardKind, withCardValue } from './cardKinds';
import type { DeskTermId } from './lexicon/terms';
import type { Reference } from './references';
import { SOURCE_KIND_ID, sourceValues, withSourceKind } from './sourceKind';
import { graftTo } from './grafts';
import { createJournalPage, flushNow, generateId, getJournalEntry, saveJournalEntry } from './persistence';

const COLS = 3;

/** One empty Source Card for her to fill: on her sources Board where she has one, else on a new Board linked to the Page as Import links its own. */
export function addBlankSource(pageId: string, boardId: string | null, name: string, say: (k: DeskTermId) => string): { boardId: string; boxId: string } | null {
  const board = boardId ? getJournalEntry(boardId) : null;
  if (!board) {
    const made = addReferenceBoard(pageId, [{ text: '', ref: null }], name, say);
    const box = made ? liveBoxes(getJournalEntry(made)?.boxes).find((b) => b.cardKind === SOURCE_KIND_ID) : null;
    return made && box ? { boardId: made, boxId: box.id } : null;
  }
  const n = liveBoxes(board.boxes).filter((b) => b.kind === 'text').length;   // a deleted Card takes up no place
  const card: Box = { id: generateId(), kind: 'text', x: colX(n % COLS, COLS), y: rowY(Math.floor(n / COLS)), w: colWidth(COLS), h: CARD_H, z: n + 1, text: '' };
  saveJournalEntry({ ...board, boxes: withCardKind(withSourceKind([...(board.boxes ?? []), card], say, new Date().toISOString()), card.id, SOURCE_KIND_ID) });
  flushNow();
  return { boardId: board.id, boxId: card.id };
}

/** What a sources Card is made from: its words, the reference that came with it (a Source Card's boxes), or a picture's own file, which leaves it a Photo Card and no source. */
export interface NewSourceCard { text: string; ref: Reference | null; file?: string; w?: number; h?: number }

/** One more Card on her sources Board, under what stands there. */
export function addSourceCard(boardId: string, card: NewSourceCard, say: (k: DeskTermId) => string): string | null {
  const board = getJournalEntry(boardId);
  if (!board || board.pageType !== 'board') return null;
  const standing = liveBoxes(board.boxes);
  const box: Box = { id: generateId(), kind: 'text', x: colX(0, COLS), y: standing.reduce((m, b) => Math.max(m, b.y + b.h), 0) + 0.02, w: card.w ?? colWidth(COLS), h: card.h ?? CARD_H, z: standing.reduce((m, b) => Math.max(m, b.z), 0) + 1, text: card.text, ...(card.file ? { file: card.file } : {}), updatedAt: new Date().toISOString() };
  let boxes: Box[] = [...(board.boxes ?? []), box];
  if (!card.file) {
    boxes = withCardKind(withSourceKind(boxes, say, new Date().toISOString()), box.id, SOURCE_KIND_ID);
    for (const [field, value] of Object.entries(card.ref ? sourceValues(card.ref) : {})) boxes = withCardValue(boxes, box.id, field, value);
  }
  saveJournalEntry({ ...board, boxes });
  flushNow();
  return box.id;
}

export function addReferenceBoard(pageId: string, cards: readonly NewSourceCard[], name: string, say: (k: DeskTermId) => string): string | null {
  const page = getJournalEntry(pageId);
  if (!page || !cards.length) return null;
  const made: Box[] = cards.map((c, i) => ({ id: generateId(), kind: 'text', x: colX(i % COLS, COLS), y: rowY(Math.floor(i / COLS)), w: c.w ?? colWidth(COLS), h: c.h ?? CARD_H, z: i + 1, text: c.ref ? c.text.split('\n')[0] : c.text, ...(c.file ? { file: c.file } : {}) }));   // filled boxes say the rest: the words are the title (Fable, Dec 23, 7:22 am)
  // each is a Source Card: what the file gave goes in its boxes; a line she pasted has none, and nothing is guessed into them (store/sourceKind.ts)
  let boxes = withSourceKind(made, say, new Date().toISOString());
  cards.forEach((c, i) => {
    if (c.file) return;
    boxes = withCardKind(boxes, made[i].id, SOURCE_KIND_ID);
    for (const [field, value] of Object.entries(c.ref ? sourceValues(c.ref) : {})) boxes = withCardValue(boxes, made[i].id, field, value);
  });
  const board = createJournalPage({ pageType: 'board', projectId: page.projectId ?? null, origin: page.projectId ? 'project' : 'loose', text: name, boxes });
  if (hasMadeDoc(pageId)) addDocAsset(pageId, { entryId: board.id });
  else graftTo({ entryId: pageId }, { entryId: board.id });
  flushNow();
  return board.id;
}
