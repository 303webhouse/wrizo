// "+ New" asked for by a door (PRESETS-B; the menu review, piece F, Nick's yes of Dec 25, 12:41 am: one window behind every + New). The window is mounted once, beside the routes (App.tsx), so a door's
// panel closing under it cannot take the window with it. In memory only; nothing is kept.
import { useSyncExternalStore, type ComponentType } from 'react';
import type { DeckDefinition, DeckRoom } from '../../decks/types';
import type { VisualRow } from '../../decks/visual';
import type { KindsRow } from '../../decks/people';
import type { BoardDoor } from '../../components/BoardPresets';

export interface NewAsk {
  /** the Project (a Drawer's id) the new thing goes in; null: on its own; absent: where she is now */
  place?: string | null;
  /** a Board asks for its presets: the window shows Every Preset with what makes this Board (BoardNew.tsx), and makes nothing new of its own */
  board?: BoardAsk;
}

/** WHAT A BOARD TAKES (PRESETS-B; Fable, Dec 25, 7:49 am: "One window for presets, everywhere"). The Board says what it can be given and does the giving. */
export interface BoardAsk {
  boardId: string;
  /** what she had pressed, when the window comes back to her: the keyboard returns to it */
  back?: string;
  /** the view that shows them (BoardNew.tsx). It comes with the Board's own code, so it is there with no network: a view fetched when first asked for would not open offline */
  View: ComponentType<{ board: BoardAsk }>;
  decks: readonly DeckDefinition[];
  visual?: readonly VisualRow[];
  kinds: readonly KindsRow[];
  /** what this Board's kind offers first */
  firstDoor?: BoardDoor;
  leadRoom?: DeckRoom;
  /** a deck, a Visual preset or a set of Card kinds, by its id */
  onPick: (id: string) => void;
  onGuide?: () => void;
  mine?: { count: number; open: () => void };
  onSave?: () => void;
}

let asked: NewAsk | null = null;
const listeners = new Set<() => void>();
const set = (next: NewAsk | null): void => { asked = next; listeners.forEach((l) => l()); };
const subscribe = (l: () => void): (() => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export const askNew = (ask: NewAsk = {}): void => set(ask);
export const closeNew = (): void => set(null);
/** the Board that asked is going away: its window goes with it */
export const closeBoardAsk = (boardId: string): void => { if (asked?.board?.boardId === boardId) set(null); };
export const useNewAsk = (): NewAsk | null => useSyncExternalStore(subscribe, () => asked);
