import { colX, colWidth, rowY, CARD_H } from '../layout';
import { titleOf } from './fromMyPages';
import type { DeckDefinition, DealtCardSpec } from '../types';

// PRESETS-B, the second wave (load-sheet-wave-2.md section 3.3, W3): COLLECTION ORDER (The Fiction Room), the live From My Pages deck under a poet's name, with a "?" of its own. The writer PICKS her poems, in her order (From My Pages' own question),
// and the deck deals ONE CARD PER POEM, in that order, on the same places, each grafted to its page. It SHOWS the order and never changes it: a card only points at its page, so moving the cards writes nothing to the Page. A poem's card carries
// NO question and no guided step (the poet's rule); the question, "Which poem opens, and which one closes?", is in the deck's "?" note and on no card (deckNoteCollectionOrderQuestion).
const COLS = 3;
const W = colWidth(COLS);

function layout(ids: string[]): DealtCardSpec[] {
  return ids.map((id, i) => ({
    key: `page-${i}`,
    title: titleOf(id), body: '',   // a plain card: no question and no step (the poet's rule); the deck's "?" is its note
    x: colX(i % COLS, COLS), y: rowY(Math.floor(i / COLS)), w: W, h: CARD_H,
    graftTo: id,
  }));
}

export const collectionOrderDeck: DeckDefinition = {
  id: 'collection-order',
  room: 'fiction',
  nameTerm: 'deckNameCollectionOrder',
  questions: [
    { id: 'pages', promptTerm: 'deckFromMyPagesQPrompt', options: [], kind: 'pages' },
  ],
  deal: (answers) => layout((answers.pages ?? '').split(',').filter(Boolean)),
};
