// HOW A CAST IS DRAWN (INK; Fable, Dec 26, 10:44 pm): one word with the Project, so that the people of one story look as if one artist drew them; a Board outside a Project keeps it itself. Absent: the Graphic Novel.
// Changing it draws everybody again and nobody's parts change. NOT KEPT AND NOT ASKED until Nick says (facesGate.ts HAND_KEPT): every place that shows a kept face asks this one question.
import { useSyncExternalStore } from 'react';
import type { Box } from '../types';
import type { Hand } from '../people/cast';
import { keepDocCastHand } from '../reorg/docSettings';
import { liveBoxes } from './boxTombstones';
import { ANIME_OPEN, HAND_KEPT } from './facesGate';
import { generateId, getJournalEntry, isAutoSet, peekJournalEntry, peekProject, saveBoardBoxes, subscribe } from './persistence';

export const HANDS_OPEN: readonly Hand[] = ['novel', 'lino', ...(ANIME_OPEN ? ['anime' as const] : [])];
const isHand = (v: unknown): v is Hand => v === 'novel' || v === 'lino' || v === 'anime';

/** how the people of the Project (or the Board) `id` belongs to are drawn */
export function castHandOf(id: string | null | undefined): Hand {
  if (!HAND_KEPT || !id) return 'novel';
  // a look, not a copy: this is asked at every face's draw (docSettings.ts lookDocOf's own rule: a set she made, never the app's own)
  const e = peekJournalEntry(id), set = e?.projectId ? peekProject(e.projectId) : null, own = set && !isAutoSet(set) ? set.docSettings?.castHand : undefined;
  if (isHand(own)) return own;
  const meta = liveBoxes(e?.boxes as Box[] | undefined).find((b) => b.kind === 'board-meta');
  return isHand(meta?.castHand) ? meta.castHand : 'novel';
}

const none = () => () => {};
/** the same, for a face on the screen: drawn again when she changes it (no listening at all while nothing is kept) */
export const useCastHand = (id: string | null | undefined): Hand => useSyncExternalStore(HAND_KEPT ? subscribe : none, () => castHandOf(id));

/** the Board's own word, written into its meta box (made if it has none) */
export function withCastHand(boxes: Box[], hand: Hand): Box[] {
  const at = new Date().toISOString(), meta = boxes.find((b) => b.kind === 'board-meta' && !b.deletedAt);
  if (meta) return boxes.map((b) => (b !== meta ? b : hand === 'novel' ? (({ castHand: _was, ...rest }) => ({ ...rest, updatedAt: at }))(b) : { ...b, castHand: hand, updatedAt: at }));
  return hand === 'novel' ? boxes : boxes.concat({ id: generateId(), kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, castHand: hand, updatedAt: at } as Box);
}

/** whether there is somewhere to keep it: a Project of hers, or a Board */
export const canKeepHand = (id: string | null | undefined): boolean => HAND_KEPT && !!id && (keepDocCastHand(id, undefined) || peekJournalEntry(id)?.pageType === 'board');

/** keep it: with the Project; else with the Board, through the Board that stands open (`write`) where there is one */
export function keepCastHand(id: string, hand: Hand, write?: (change: (boxes: Box[]) => Box[]) => void): void {
  if (!HAND_KEPT || keepDocCastHand(id, hand === 'novel' ? null : hand)) return;
  if (write) { write((boxes) => withCastHand(boxes, hand)); return; }
  const e = getJournalEntry(id);
  if (e && e.pageType === 'board') saveBoardBoxes(id, withCastHand(liveBoxes(e.boxes as Box[] | undefined), hand));   // (the Board's own save keeps what she threw away)
}
