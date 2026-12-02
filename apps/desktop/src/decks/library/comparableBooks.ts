import { deskTerm } from '../../store/deskLexicon';
import { rowY } from '../layout';
import { guidedStep } from '../guided';
import { rowSlots, rowH } from './rowSlots';
import type { DeckDefinition, DealtCardSpec } from '../types';

// PRESETS-B, the second wave (load-sheet-wave-2.md section 3.5; content decks/content.ts): Comparable Books (The Business Desk): one Book card for each the writer says (Three / Four / Five), in one row. A dealt card is named "Book (1)", "Book (2)" (the live decks' own numbering)
// so each can be named in the rail; she renames it. Every card is a QUESTION: its body is empty, the question rides as `prompt` and `deckStep` names the step (decks/guided.ts).
const TITLE = deskTerm('deckComparableBooksBookTitle');

function count(answers: Record<string, string>): number {
  if (answers.count === 'four') return 4;
  if (answers.count === 'five') return 5;
  return 3; // default AND the explicit 'three' answer
}

function layout(n: number): DealtCardSpec[] {
  return rowSlots(n).map((s, i) => ({
    key: `book-${i}`,
    ...guidedStep('comparable-books', 'book', `${TITLE} (${i + 1})`),
    x: s.x, y: rowY(0), w: s.w, h: rowH(n),
  }));
}

export const comparableBooksDeck: DeckDefinition = {
  id: 'comparable-books',
  room: 'business',
  nameTerm: 'deckNameComparableBooks',
  questions: [
    {
      id: 'count',
      promptTerm: 'deckComparableBooksQPrompt',
      options: [
        { id: 'three', labelTerm: 'deckComparableBooksOptThree' },
        { id: 'four', labelTerm: 'deckComparableBooksOptFour' },
        { id: 'five', labelTerm: 'deckComparableBooksOptFive' },
      ],
    },
  ],
  deal: (answers) => layout(count(answers)),
};
