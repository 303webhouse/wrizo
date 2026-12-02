import { deskTerm } from '../../store/deskLexicon';
import { rowY } from '../layout';
import { guidedStep } from '../guided';
import { rowSlots, rowH } from './rowSlots';
import type { DeckDefinition, DealtCardSpec } from '../types';

// PRESETS-B, the second wave (load-sheet-wave-2.md section 3.4; content decks/content.ts): Image Bank (The Fiction Room): one Image card for each the writer says (Three / Five / Seven), in one row. A dealt card is named "Image (1)", "Image (2)" (the live decks' own numbering)
// so each can be named in the rail; she renames it. Every card is a QUESTION: its body is empty, the question rides as `prompt` and `deckStep` names the step (decks/guided.ts).
const TITLE = deskTerm('deckImageBankImageTitle');

function count(answers: Record<string, string>): number {
  if (answers.count === 'five') return 5;
  if (answers.count === 'seven') return 7;
  return 3; // default AND the explicit 'three' answer
}

function layout(n: number): DealtCardSpec[] {
  return rowSlots(n).map((s, i) => ({
    key: `image-${i}`,
    ...guidedStep('image-bank', 'image', `${TITLE} (${i + 1})`),
    x: s.x, y: rowY(0), w: s.w, h: rowH(n),
  }));
}

export const imageBankDeck: DeckDefinition = {
  id: 'image-bank',
  room: 'fiction',
  nameTerm: 'deckNameImageBank',
  questions: [
    {
      id: 'count',
      promptTerm: 'deckImageBankQPrompt',
      options: [
        { id: 'three', labelTerm: 'deckImageBankOptThree' },
        { id: 'five', labelTerm: 'deckImageBankOptFive' },
        { id: 'seven', labelTerm: 'deckImageBankOptSeven' },
      ],
    },
  ],
  deal: (answers) => layout(count(answers)),
};
