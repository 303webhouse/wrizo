import type { CardValue } from '../types';
import { nameKey } from './cardNames';
import { rowsOfCard } from './cardKinds';
import { liveBoxes } from './boxTombstones';
import { cardForms, linesOf, mentionsOf, type Line, type MentionPage } from './mentions';
import { withoutFontMarks } from './markRuns';
import { SOURCE_KIND_ID } from './sourceKind';
import type { BibleBoard } from './storyBible';

// MENTIONED IN IS WHERE DID I SAY THAT?, GROWN (MOBILE-B; Fable, Dec 24, links-web-index-brief-dec24.md C): which of her Cards say a Card's name in their own words. Pure: nothing is read from the store and nothing is written.
// A Card is read as her Pages are read (store/mentions.ts, one rule): its words and the words in its fields. Not read: the Card itself, a Source Card (its boxes are a reference's, not her words), another Card's Also Called
// (that is its own name), the first line of a Card of the same name (likewise), a drawing, a Card she took away.

export interface CardSaid { board: string; boardName: string; card: string; name: string; lines: Line[] }

const ALSO = 'alsocalled';

export function cardsSaying(boards: readonly BibleBoard[], boardId: string, cardId: string): CardSaid[] {
  const found = cardForms(boards, boardId, cardId);
  if (!found) return [];
  const self = nameKey(found.card.name);
  const pages: MentionPage[] = [];
  const who = new Map<string, Omit<CardSaid, 'lines'>>();
  for (const board of boards) {
    const boxes = liveBoxes(board.boxes);
    for (const card of boxes) {
      if (card.kind !== 'text' || card.cardKind === SOURCE_KIND_ID || (board.id === boardId && card.id === cardId)) continue;
      let words = withoutFontMarks(card.text ?? '').replace(/^\s+/, '');
      const name = words.split('\n')[0].trim();
      if (nameKey(name) === self) words = words.slice(words.indexOf('\n') + 1 || words.length);
      const fields = rowsOfCard(boxes, card).filter((f) => f.id !== ALSO && f.name?.trim().toLowerCase() !== 'also called' && typeof f.value === 'string');
      const id = `${board.id} ${card.id}`;
      // linesOf tells her lines apart by section and place (store/mentions.ts), so each section carries its Card's own id: two Cards that say the name at the same place are two lines
      pages.push({ id, sections: [{ id: `${id} words`, text: words }, ...fields.map((f) => ({ id: `${id} ${f.id}`, text: f.value as string }))] });
      who.set(id, { board: board.id, boardName: board.name, card: card.id, name: name.slice(0, 60) });
    }
  }
  // as her Pages' list counts: her Card's name and Also Called; a first name alone is looked for, so a longer name keeps its own, and is not counted
  const lines = linesOf(mentionsOf({ name: found.card.name, also: found.card.also }, pages, [...found.others, ...(found.card.parts ?? [])]));
  const out = new Map<string, CardSaid>();
  for (const line of lines) {
    const row = out.get(line.page) ?? { ...who.get(line.page)!, lines: [] };
    row.lines.push(line);
    out.set(line.page, row);
  }
  return [...out.values()];
}

/** Whether a field of either Card holds the other (a parent, a partner, a House, a Home): a tie she already made. */
export function fieldTied(boards: readonly BibleBoard[], a: readonly [string, string], b: readonly [string, string]): boolean {
  const holds = (from: readonly [string, string], to: readonly [string, string]): boolean => {
    const boxes = liveBoxes(boards.find((x) => x.id === from[0])?.boxes);
    const card = boxes.find((x) => x.id === from[1]);
    return !!card && rowsOfCard(boxes, card).some((f) => { const v = f.value as CardValue | null; return !!v && typeof v === 'object' && v.e === to[0] && v.b === to[1]; });
  };
  return holds(a, b) || holds(b, a);
}
