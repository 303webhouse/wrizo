// STUDIO'S DICE: WHAT THE TRAY ASKS OF THE PLACE IT STANDS IN (TUTOR-B; the plan's "move without being rebuilt"). The tray imports no store, no Tutor and no Board: whoever draws it hands it this.
// The Board supplies it today (components/board/useDiceHost.ts); STUDIO's room can supply its own.
import type { DeskTermId } from '../../store/lexicon/terms';

/** an empty field's value is hers to fill; a filled one is never written over */
export interface DiceField { id: string; name: string; empty: boolean }
/** the one selected Card she writes on herself: `empty` when it has no words yet */
export interface DiceCard { id: string; empty: boolean; fields: DiceField[] }
/** takes back exactly what one press did; does nothing if she has changed it since */
export type DiceUndo = () => void;

export interface DiceHost {
  card: DiceCard | null;
  /** a pressed name: the first line of the empty selected Card, else a new Card of her own */
  name: (word: string) => DiceUndo;
  /** a pressed rolled word: into the selected Card's empty field of that name; null when there is none */
  fill: (field: string, word: string) => DiceUndo | null;
  t: (term: DeskTermId) => string;
  /** on a Map Board: the way back to Randomize Terrain (the tray's Terrain tab) */
  terrain?: () => void;
}
