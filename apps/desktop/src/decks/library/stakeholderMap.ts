import { deskTerm } from '../../store/deskLexicon';
import { rowY } from '../layout';
import { guidedStep } from '../guided';
import { rowSlots, rowH } from './rowSlots';
import type { DeckDefinition, DealtCardSpec } from '../types';

// PRESETS-B, the second wave (load-sheet-wave-2.md section 3.6; content decks/content.ts): Stakeholder Map (The Business Desk): one Stakeholder card for each the writer says (Three / Four / Five), in one row. A dealt card is named "Stakeholder (1)", "Stakeholder (2)" (the live decks' own numbering)
// so each can be named in the rail; she renames it. Every card is a QUESTION: its body is empty, the question rides as `prompt` and `deckStep` names the step (decks/guided.ts).
const TITLE = deskTerm('deckStakeholderMapStakeholderTitle');

function count(answers: Record<string, string>): number {
  if (answers.count === 'four') return 4;
  if (answers.count === 'five') return 5;
  return 3; // default AND the explicit 'three' answer
}

function layout(n: number): DealtCardSpec[] {
  return rowSlots(n).map((s, i) => ({
    key: `stakeholder-${i}`,
    ...guidedStep('stakeholder-map', 'stakeholder', `${TITLE} (${i + 1})`),
    x: s.x, y: rowY(0), w: s.w, h: rowH(n),
  }));
}

export const stakeholderMapDeck: DeckDefinition = {
  id: 'stakeholder-map',
  room: 'business',
  nameTerm: 'deckNameStakeholderMap',
  questions: [
    {
      id: 'count',
      promptTerm: 'deckStakeholderMapQPrompt',
      options: [
        { id: 'three', labelTerm: 'deckStakeholderMapOptThree' },
        { id: 'four', labelTerm: 'deckStakeholderMapOptFour' },
        { id: 'five', labelTerm: 'deckStakeholderMapOptFive' },
      ],
    },
  ],
  deal: (answers) => layout(count(answers)),
};
