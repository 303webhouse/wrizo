import { namedCards, nameKey } from './cardNames';
import { kindsOn } from './cardKinds';
import { liveBoxes } from './boxTombstones';
import { wordsOf } from './firstNames';
import { findNames } from './storyNames';
import { SOURCE_KIND_ID } from './sourceKind';
import type { BibleBoard } from './storyBible';

// LINKING A NAME AS SHE TYPES, THE PURE HALF (MOBILE-B; Fable, Dec 24, links-web-index-brief-dec24.md B). Pure: nothing is read from the store and nothing is written.
// Which Cards the words at her caret name, by the app's one way of finding a name (store/storyNames.ts `findNames`); it has no rule of its own about what a name is. A Card here is one with a kind, never a Source
// Card. The names are gathered once (`offerIndex`, when the Page opens or a Card changes) and a key only looks at the word before the caret (`mayName`).

export interface OfferCard { board: string; boardName: string; card: string; name: string; kind: string; forms: string[] }
export interface OfferIndex { cards: OfferCard[]; byLast: Map<string, OfferCard[]> }

// a word as it is compared: the app's rule (store/cardNames.ts), with no punctuation at either end
const wordKey = (w: string): string => nameKey(w).replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, '');

export function offerIndex(boards: readonly BibleBoard[]): OfferIndex {
  const cards: OfferCard[] = [];
  const byLast = new Map<string, OfferCard[]>();
  for (const board of boards) {
    const kinds = new Map(kindsOn(liveBoxes(board.boxes)).map((k) => [k.id, k.name]));
    for (const { card, name, also } of namedCards([board])) {
      if (!card.cardKind || card.cardKind === SOURCE_KIND_ID) continue;
      const row: OfferCard = { board: board.id, boardName: board.name, card: card.id, name, kind: kinds.get(card.cardKind) ?? '', forms: [name, ...also] };
      cards.push(row);
      for (const form of row.forms) {
        const words = wordsOf(form);
        const last = wordKey(words[words.length - 1] ?? '');
        if (!last) continue;
        const list = byLast.get(last);
        if (!list) byLast.set(last, [row]);
        else if (list[list.length - 1] !== row) list.push(row);
      }
    }
  }
  return { cards, byLast };
}

// her line up to the caret, without the spaces and marks that may stand after a name (a stop, a closing quote, the hidden marks of bold and italic). A new line ends the line
const lineAt = (before: string): string => before.slice(before.lastIndexOf('\n') + 1).replace(/[\s.,;:!?…'’‘"”“)\]}»«*_~—–-]+$/u, '');

/** The word before her caret, as it is compared; '' where there is none. This is all a key looks at. */
export function lastWord(before: string): string {
  const word = /[\p{L}\p{M}\p{N}'’‘ʼ′-]+$/u.exec(lineAt(before.slice(-80)))?.[0] ?? '';
  return wordKey(word).replace(/'s$/, '');
}

/** Whether the word before her caret ends any name: asked at a key, and nothing more is done at a key. */
export const mayName = (ix: OfferIndex, before: string): boolean => ix.byLast.has(lastWord(before));

/** The Cards whose whole name, or a name they are Also Called, ends her words at the caret: those whose own name it is first. The longer name wins. */
export function namedAtCaret(ix: OfferIndex, before: string): { key: string; cards: OfferCard[] } | null {
  const line = lineAt(before);
  const could = ix.byLast.get(lastWord(before));
  if (!line || !could) return null;
  const found = findNames(line, could.flatMap((c) => c.forms));
  const here = found[found.length - 1];
  if (!here || !/^(?:['’‘ʼ′]s?)?$/.test(line.slice(here.end))) return null;
  const own = could.filter((c) => nameKey(c.name) === here.key);
  const also = could.filter((c) => !own.includes(c) && c.forms.some((f) => nameKey(f) === here.key));
  return own.length || also.length ? { key: here.key, cards: own.concat(also) } : null;
}
