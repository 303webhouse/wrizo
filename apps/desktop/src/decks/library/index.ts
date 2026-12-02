import { threeActDeck } from './threeAct';
import { worldbuildingDeck } from './worldbuilding';
import { featureScreenplayDeck } from './featureScreenplay';
import { thesisDeck } from './thesis';
import { grantDeck } from './grant';
import { featureStoryDeck } from './featureStory';
import { characterStudyDeck } from './characterStudy';
import { heroJourneyDeck } from './heroJourney';
import { storyCircleDeck } from './storyCircle';
import { sceneSequelDeck } from './sceneSequel';
import { argumentEssayDeck } from './argumentEssay';
import { researchPaperDeck } from './researchPaper';
import { businessProposalDeck } from './businessProposal';
import { fromMyPagesDeck } from './fromMyPages';
import { relationshipMapDeck } from './relationshipMap';
import { timelineDeck } from './timeline';
import { literatureMapDeck } from './literatureMap';
import { narrowMyQuestionDeck } from './narrowMyQuestion';
import { pitchStoryDeck } from './pitchStory';
import { logicModelDeck } from './logicModel';
import { interviewNotesDeck } from './interviewNotes';
import { memoryMapDeck } from './memoryMap';
import { sourceMapDeck } from './sourceMap';
import { factCheckLedgerDeck } from './factCheckLedger';
import { collectionOrderDeck } from './collectionOrder';
import { imageBankDeck } from './imageBank';
import { comparableBooksDeck } from './comparableBooks';
import { stakeholderMapDeck } from './stakeholderMap';
import type { DeckDefinition, DeckRoom } from '../types';

// the ship set: the six flagships plus Character Study, the threads demonstration. This array is the ONE place the set lives; every door (CreateProject.tsx, BoardEditor.tsx) reads it, never a hand-copied list. [index §1]
export const DECKS: DeckDefinition[] = [
  threeActDeck,
  worldbuildingDeck,
  featureScreenplayDeck,
  thesisDeck,
  grantDeck,
  featureStoryDeck,
  characterStudyDeck,
  // W3 - the new Tier 1 decks (Wrizors' game plan, wave 1); From my pages deals one grafted card per page the writer picks, in her order.
  heroJourneyDeck,
  storyCircleDeck,
  sceneSequelDeck,
  argumentEssayDeck,
  researchPaperDeck,
  businessProposalDeck,
  fromMyPagesDeck,
  // PRESETS-B item 4 (load sheet v2): the eight new decks
  relationshipMapDeck,
  timelineDeck,
  literatureMapDeck,
  narrowMyQuestionDeck,
  pitchStoryDeck,
  logicModelDeck,
  interviewNotesDeck,
  memoryMapDeck,
  // PRESETS-B, the second wave (load-sheet-wave-2.md section 3): the six new decks
  sourceMapDeck,
  factCheckLedgerDeck,
  collectionOrderDeck,
  imageBankDeck,
  comparableBooksDeck,
  stakeholderMapDeck,
];

// The catalog's own room order (fiction -> speculative -> screen -> academy
// -> business -> newsroom) — the library's own grouped-by-room roster reads
// in this fixed order regardless of DECKS' own array order above.
export const ROOM_ORDER: DeckRoom[] = ['fiction', 'speculative', 'screen', 'academy', 'business', 'newsroom', 'every'];

export function decksByRoom(decks: DeckDefinition[] = DECKS): Map<DeckRoom, DeckDefinition[]> {
  const map = new Map<DeckRoom, DeckDefinition[]>();
  for (const room of ROOM_ORDER) map.set(room, []);
  for (const deck of decks) {
    const list = map.get(deck.room);
    if (list) list.push(deck);
  }
  return map;
}

// b3.mjs's own test/inspection seam — the SAME convention window.wrizoBoard
// (BoardEditor.tsx) / window.wrizoDeskLexicon (deskLexicon.ts) already
// establish. `dealCount`/`defaultAnswers` let the harness's own "definitions
// sweep" (S4) run all seven decks and confirm each deals its declared card
// count with ZERO DOM interaction — cheap, loop-friendly, exactly the
// brief's own words. Never used by product code itself.
if (typeof window !== 'undefined') {
  (window as unknown as { wrizoDecks?: unknown }).wrizoDecks = {
    ids: () => DECKS.map(d => d.id),
    defaultAnswers: (deckId: string): Record<string, string> => {
      const deck = DECKS.find(d => d.id === deckId);
      if (!deck) return {};
      const answers: Record<string, string> = {};
      for (const q of deck.questions) answers[q.id] = q.kind === 'pages' ? '' : q.options[0].id;   // W3: a page step has no options - its default is no pages, which deals nothing
      return answers;
    },
    dealCount: (deckId: string, answers: Record<string, string>): number => {
      const deck = DECKS.find(d => d.id === deckId);
      return deck ? deck.deal(answers).length : -1;
    },
  };
}
