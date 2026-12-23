import type { DeskTermId } from '../store/lexicon/terms';
import type { CardMapShape } from './cardMap';
import type { DeckDefinition } from './types';

// PEOPLE AND HOUSES, THE ROW IN A BOARD'S PRESETS (PRESETS-B; Fable, Dec 22, "go on B1"). BESIDE the deck library, not in it, as the Visual presets are (decks/visual.ts): it deals no Card, so the deck
// counts, Help Me Choose, the Project types and the Forms list are unchanged. A row has a deck's shape only so the one wizard can take the press. The press adds two kinds of Card (store/peopleKinds.ts).

export interface KindsRow extends DeckDefinition {
  lineTerm: DeskTermId;
  makesTerm: DeskTermId;
  map: CardMapShape;   // drawn: two joined above, one below
}

export const PEOPLE_PRESET: KindsRow = {
  id: 'people-and-houses', room: 'speculative', nameTerm: 'peoplePresetName', lineTerm: 'peoplePresetLine', makesTerm: 'peoplePresetMakes',
  questions: [], deal: () => [],
  map: { boxes: [[6, 6, 18, 12], [40, 6, 18, 12], [23, 27, 18, 12]], threads: [[24, 12, 40, 12], [32, 12, 32, 27]], lines: [] },
};
