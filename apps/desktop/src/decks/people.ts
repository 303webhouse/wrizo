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

// PLACES (place-card-brief-dec22.md): one kind, Find Places' own, with its fields; no Card (store/peopleKinds.ts withPlaces)
export const PLACES_PRESET: KindsRow = {
  id: 'places', room: 'speculative', nameTerm: 'placesPresetName', lineTerm: 'placesPresetLine', makesTerm: 'placesPresetMakes',
  questions: [], deal: () => [],
  map: { boxes: [[12, 8, 40, 30]], threads: [], lines: [[[16, 34], [28, 24], [36, 30], [48, 18]]] },
};

export const PEOPLE_PRESET: KindsRow = {
  id: 'people-and-houses', room: 'speculative', nameTerm: 'peoplePresetName', lineTerm: 'peoplePresetLine', makesTerm: 'peoplePresetMakes',
  questions: [], deal: () => [],
  map: { boxes: [[6, 6, 18, 12], [40, 6, 18, 12], [23, 27, 18, 12]], threads: [[24, 12, 40, 12], [32, 12, 32, 27]], lines: [] },
};
