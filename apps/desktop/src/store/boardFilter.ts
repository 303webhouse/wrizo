// A FILTER ON A BOARD (the notes build brief, T5; Fable's GO, Dec 9, 4:03 pm): which Cards match what she picked. Pure: it reads a Card and writes nothing. The filter itself lives in memory while the Board
// stands (BoardEditor.tsx), and is never saved. The tag field joins when TRUST's T1 names the one reader of tags (store/cardTags.ts); there is no second reader here.
import type { Box } from '../types/board';
import { isColourSlot, type ColourSlot } from '../reorg/colourSlots';

export interface BoardFilter { colours: ColourSlot[]; noWords: boolean }

export const NO_FILTER: BoardFilter = { colours: [], noWords: false };

export const filtering = (f: BoardFilter): boolean => f.colours.length > 0 || f.noWords;

/** The things on a Board that can be filtered: what stands on the canvas, never a link or the Board's own record. */
export const isCard = (b: Box): boolean => b.kind === 'text' || b.kind === 'ink' || b.kind === 'page-pin';

/** Any picked colour, and (when asked) a text Card with no words of her own yet. A drawing or a Page card has no words of its own, so "no words yet" never picks it. */
export function cardMatches(box: Box, f: BoardFilter): boolean {
  if (f.colours.length > 0 && !(isColourSlot(box.color) && f.colours.includes(box.color))) return false;
  if (f.noWords && !(box.kind === 'text' && !(box.text ?? '').trim())) return false;
  return true;
}
