// STUDIO'S DICE: WHAT THE TRAY ASKS OF THE PLACE IT STANDS IN (TUTOR-B; the plan's "move without being rebuilt"). The tray imports no store, no Tutor and no Board: whoever draws it hands it this.
// The Board supplies it today (components/board/useDiceHost.ts); STUDIO's room can supply its own.
import type { DeskTermId } from '../../store/lexicon/terms';

/** an empty field's value is hers to fill; a filled one is never written over */
export interface DiceField { id: string; name: string; empty: boolean }
/** the one selected Card she writes on herself: `empty` when it has no words yet */
export interface DiceCard { id: string; empty: boolean; fields: DiceField[] }
/** takes back exactly what one press did; does nothing if she has changed it since. `show` (a Faces Keep as a New Person): open the Card it made, once the window over it is gone */
export type DiceUndo = (() => void) & { show?: () => void };

export interface DiceHost {
  card: DiceCard | null;
  /** a pressed name: the first line of the empty selected Card, else a new Card of her own */
  name: (word: string) => DiceUndo;
  /** a pressed rolled word: into the selected Card's empty field of that name; null when there is none */
  fill: (field: string, word: string) => DiceUndo | null;
  t: (term: DeskTermId) => string;
  /** on a Map Board: the way back to Randomize Terrain (the tray's Terrain tab) */
  terrain?: () => void;
  /** Silhouettes' Keep: the Board and the World room both supply it */
  keep?: DiceKeep;
}

/** KEEP (INK; Dec 24): what a press on Keep may do, so that the Silhouettes tray imports no Board and no store. `here`: a Person's Card is open, and the press fills its Portrait ("Keep"); otherwise the press makes a new Person ("Keep as a New Person"). The value is the kept person the tray made (studio/people/kept.ts keepValue): the host writes it whole and never reads it. */
export interface DiceKeep {
  here: boolean;
  /** the Person's Card the press would go to, where one is open: "Kept" stands for that Card and that person (Fable, Dec 24, 2:02 am) */
  card?: string | null;
  press: (value: import('../../types').CardValue) => DiceUndo;
}
