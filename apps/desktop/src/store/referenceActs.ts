// WHAT IMPORT REFERENCES WRITES BESIDE HER LIST (PRESETS-B; Fable accepted the plan Dec 2, 11:14 pm, item 11: "Become Sources" with no new field). One ordinary Board, a card for each entry she added (its title first,
// its details under it), linked to the Page as a Source through the app's own paths. Nothing else is kept: the files are not stored (there is no file store yet) and no new field is written.

import { CARD_H, colWidth, colX, rowY } from '../decks/layout';
import { addDocAsset, hasMadeDoc } from '../reorg/docSettings';
import type { Box } from '../types';
import { graftTo } from './grafts';
import { createJournalPage, flushNow, generateId, getJournalEntry } from './persistence';

const COLS = 3;

export function addReferenceBoard(pageId: string, cards: readonly string[], name: string): string | null {
  const page = getJournalEntry(pageId);
  if (!page || !cards.length) return null;
  const boxes: Box[] = cards.map((text, i) => ({ id: generateId(), kind: 'text', x: colX(i % COLS, COLS), y: rowY(Math.floor(i / COLS)), w: colWidth(COLS), h: CARD_H, z: i + 1, text }));
  const board = createJournalPage({ pageType: 'board', projectId: page.projectId ?? null, origin: page.projectId ? 'project' : 'loose', text: name, boxes });
  if (hasMadeDoc(pageId)) addDocAsset(pageId, { entryId: board.id });
  else graftTo({ entryId: pageId }, { entryId: board.id });
  flushNow();
  return board.id;
}
