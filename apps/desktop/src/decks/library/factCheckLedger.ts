import { deskTerm } from '../../store/deskLexicon';
import { rowY } from '../layout';
import { guidedStep } from '../guided';
import { rowSlots, rowH } from './rowSlots';
import type { DeckDefinition, DealtCardSpec } from '../types';

// PRESETS-B, the second wave (load-sheet-wave-2.md section 3.2; content decks/content.ts): Fact-Check Ledger (The Newsroom): one Claim card for each the writer says (Three / Five / Seven), in one row. A dealt card is named "Claim (1)", "Claim (2)" (the live decks' own numbering)
// so each can be named in the rail; she renames it. Every card is a QUESTION: its body is empty, the question rides as `prompt` and `deckStep` names the step (decks/guided.ts).
const TITLE = deskTerm('deckFactCheckLedgerClaimTitle');

function count(answers: Record<string, string>): number {
  if (answers.count === 'five') return 5;
  if (answers.count === 'seven') return 7;
  return 3; // default AND the explicit 'three' answer
}

function layout(n: number): DealtCardSpec[] {
  return rowSlots(n).map((s, i) => ({
    key: `claim-${i}`,
    ...guidedStep('fact-check-ledger', 'claim', `${TITLE} (${i + 1})`),
    x: s.x, y: rowY(0), w: s.w, h: rowH(n),
  }));
}

export const factCheckLedgerDeck: DeckDefinition = {
  id: 'fact-check-ledger',
  room: 'newsroom',
  nameTerm: 'deckNameFactCheckLedger',
  questions: [
    {
      id: 'count',
      promptTerm: 'deckFactCheckLedgerQPrompt',
      options: [
        { id: 'three', labelTerm: 'deckFactCheckLedgerOptThree' },
        { id: 'five', labelTerm: 'deckFactCheckLedgerOptFive' },
        { id: 'seven', labelTerm: 'deckFactCheckLedgerOptSeven' },
      ],
    },
  ],
  deal: (answers) => layout(count(answers)),
};
