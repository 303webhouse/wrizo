import type { Box } from '../types';
import { generateId, saveJournalEntry, createJournalPage, getJournalEntry, getOrCreatePlanBoard, addPageLink } from './persistence';
import { BOARD_STACK_GAP, BOARD_TEXT_W, MAX_PORTED_TEXT_H, estimateTextBoxHeight } from './persistence/boards';
import { liveBoxes } from './boxTombstones';
import { lowestEdge } from './cardShape';

// THE AI'S HISTORY (TUTOR-B; Nick, Dec 1, 3:26 pm; Fable, Dec 2, 5:03 am): the three acts on the Tutor's talk that write to her record. Each is her press, and each goes through the seam that already
// makes the thing; none adds a field. What is kept and what is held is store/tutorTalk.ts's rule.

/** Delete kept feedback by message id (a kept ask and its reply, as tutorTalk.exchangeIds names them). A thread left with no message and no read cursor goes back to absent, as it was before any talk. */
export function removeTutorMessages(entryId: string, ids: string[]): void {
  const e = getJournalEntry(entryId);
  if (!e?.tutor) return;
  const drop = new Set(ids);
  const messages = e.tutor.messages.filter((m) => !drop.has(m.id));
  if (messages.length === e.tutor.messages.length) return;
  saveJournalEntry({ ...e, tutor: messages.length > 0 || e.tutor.lastRead ? { ...e.tutor, messages } : undefined });
}

/** Her press: this talk becomes a card on the Page's own Plan Board (stacked below what is there, as a port is). Returns false when the Page has no Plan Board to make. */
export function saveTalkToPlan(pageId: string, text: string): boolean {
  const board = getOrCreatePlanBoard(pageId);
  if (!board || !text.trim()) return false;
  const existing = board.boxes ?? [];
  saveJournalEntry({ ...board, boxes: [...existing, talkCard(text, liveBoxes(existing))] });
  return true;
}

/** The talk as one text card, stacked below the live cards already on a Board. */
function talkCard(text: string, live: Box[]): Box {
  return {
    id: generateId(), kind: 'text', x: 0.05, y: live.reduce((m, b) => Math.max(m, lowestEdge(b)), 0) + BOARD_STACK_GAP, w: BOARD_TEXT_W,
    h: Math.min(estimateTextBoxHeight(text), MAX_PORTED_TEXT_H), z: live.reduce((m, b) => Math.max(m, b.z), 0) + 1, text,
    talk: true,   // the Tutor's words: a copy from this Card is not recorded as hers
  };
}

/** Her press: this talk becomes a Source of her Page, a Board of its own with the exchange on one card. It is a Board, not a Page, because the Tutor's words are not hers: the server counts the text of every Page it
 *  accepts (theme unlocks), and never a Board card's, so no word of the talk reaches her totals, with no new field to say so. */
export function saveTalkToSources(pageId: string, text: string): boolean {
  if (!getJournalEntry(pageId) || !text.trim()) return false;
  const doc = createJournalPage({ text: '', origin: 'loose', pageType: 'board', boxes: [talkCard(text, [])] });
  return addPageLink(pageId, { bEntryId: doc.id }) !== null;
}
