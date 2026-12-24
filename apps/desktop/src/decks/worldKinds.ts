import type { KindsRow } from './people';
import type { WorldWhich } from '../store/worldKinds';

// RULES, CANON, FACTIONS, THE ROWS IN A BOARD'S PRESETS (Fable, Dec 24, next-wave brief 1): beside People and Houses, and Places, and pressed the same way. Each adds its kind of Card and one Card of it.

export interface WorldRow extends KindsRow { which: WorldWhich }

export const WORLD_PRESETS: readonly WorldRow[] = [
  {
    id: 'rules', which: 'rules', room: 'speculative', nameTerm: 'rulesPresetName', lineTerm: 'rulesPresetLine', makesTerm: 'worldPresetMakes',
    questions: [], deal: () => [],
    map: { boxes: [[14, 4, 36, 36]], threads: [], lines: [[[19, 12], [45, 12]], [[19, 19], [45, 19]], [[19, 26], [45, 26]], [[19, 33], [36, 33]]] },
  },
  {
    id: 'canon', which: 'canon', room: 'speculative', nameTerm: 'canonPresetName', lineTerm: 'canonPresetLine', makesTerm: 'worldPresetMakes',
    questions: [], deal: () => [],
    map: { boxes: [[6, 10, 22, 24], [36, 10, 22, 24]], threads: [[28, 22, 36, 22]], lines: [[[10, 17], [24, 17]], [[10, 23], [22, 23]], [[40, 17], [54, 17]], [[40, 23], [52, 23]]] },
  },
  {
    id: 'factions', which: 'factions', room: 'speculative', nameTerm: 'factionsPresetName', lineTerm: 'factionsPresetLine', makesTerm: 'worldPresetMakes',
    questions: [], deal: () => [],
    map: { boxes: [[23, 3, 18, 12], [4, 29, 18, 12], [42, 29, 18, 12]], threads: [[27, 15, 15, 29], [37, 15, 49, 29], [22, 35, 42, 35]], lines: [] },
  },
  {
    id: 'words', which: 'words', room: 'speculative', nameTerm: 'wordsPresetName', lineTerm: 'wordsPresetLine', makesTerm: 'worldPresetMakes',
    questions: [], deal: () => [],
    map: { boxes: [[10, 8, 40, 30]], threads: [], lines: [[[16, 16], [34, 16]], [[16, 23], [44, 23]], [[16, 30], [40, 30]]] },
  },
];
