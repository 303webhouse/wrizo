// A FILTER ON A BOARD (the notes build brief, T5; Fable's GO, Dec 9, 4:03 pm): which Cards match what she picked. Pure: it reads a Card and writes nothing. The filter itself lives in memory while the Board
// stands (BoardEditor.tsx), and is never saved. Tags are read by TRUST's one reader (T1, store/cardTags.ts), and only while the filter's row is open; there is no second reader here.
import { tagKey, tagsIn, type TagAt } from './cardTags';
import type { Box } from '../types/board';
import { isColourSlot, type ColourSlot } from '../reorg/colourSlots';

export interface BoardFilter { colours: ColourSlot[]; tags: string[]; noWords: boolean }   // tags: as she spells them, without the "#"

export const NO_FILTER: BoardFilter = { colours: [], tags: [], noWords: false };

export const filtering = (f: BoardFilter): boolean => f.colours.length > 0 || f.tags.length > 0 || f.noWords;

/** The things on a Board that can be filtered: what stands on the canvas, never a link or the Board's own record. */
export const isCard = (b: Box): boolean => b.kind === 'text' || b.kind === 'ink' || b.kind === 'page-pin';

/** The tags one Card says. Text Cards only: a ported Card is a copy of a Page's words and says none of its own. */
const tagsOfCard = (b: Box): TagAt[] => (b.kind === 'text' && !b.sourceEntryId && b.text ? tagsIn(b.text) : []);

/** The tags these Cards say, most used first (a Card counts once), each spelled as the first Card that says it. */
export function tagsOnCards(cards: Box[]): { key: string; tag: string; count: number }[] {
  const found = new Map<string, { tag: string; count: number }>();
  for (const card of cards) {
    for (const [key, tag] of new Map(tagsOfCard(card).map((t) => [t.key, t.tag]))) found.set(key, { tag: found.get(key)?.tag ?? tag, count: (found.get(key)?.count ?? 0) + 1 });
  }
  return [...found].map(([key, v]) => ({ key, ...v })).sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
}

/** Any picked colour, any picked tag, and (when asked) a text Card with no words of her own yet: each kind picked must hold. A tag is the whole tag ("#place" is not "#place/gate"). A drawing or a Page card has no words of its own, so "no words yet" never picks it. */
export function cardMatches(box: Box, f: BoardFilter): boolean {
  if (f.colours.length > 0 && !(isColourSlot(box.color) && f.colours.includes(box.color))) return false;
  if (f.tags.length > 0) {
    const wanted = f.tags.map(tagKey);
    if (!tagsOfCard(box).some((t) => wanted.includes(t.key))) return false;
  }
  if (f.noWords && !(box.kind === 'text' && !(box.text ?? '').trim())) return false;
  return true;
}
