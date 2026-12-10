import { useSyncExternalStore } from 'react';
import type { UnbornDescriptor } from '../../store/unbornPage';

// "New Board" asked for by a door. The dialog is mounted once, beside the routes (App.tsx), so a door's pop-out closing under it cannot take the dialog with it. In memory only.
export interface NewBoardAsk {
  /** Where the Board is to be born, read at "Make Board": a door that has to make a place makes it only then. */
  where: () => Partial<UnbornDescriptor> | null;
  /** the router state the door would have navigated with (its way back) */
  state?: unknown;
}

let asked: NewBoardAsk | null = null;
const listeners = new Set<() => void>();
const set = (next: NewBoardAsk | null): void => { asked = next; listeners.forEach((l) => l()); };
const subscribe = (l: () => void): (() => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export const askNewBoard = (ask: NewBoardAsk): void => set(ask);
export const closeNewBoard = (): void => set(null);
export const useNewBoardAsk = (): NewBoardAsk | null => useSyncExternalStore(subscribe, () => asked);
