// "+ New" asked for by a door (PRESETS-B; the menu review, piece F, Nick's yes of Dec 25, 12:41 am: one window behind every + New). The window is mounted once, beside the routes (App.tsx), so a door's
// panel closing under it cannot take the window with it. In memory only; nothing is kept.
import { useSyncExternalStore } from 'react';

export interface NewAsk {
  /** the Project (a Drawer's id) the new thing goes in; null: on its own; absent: where she is now */
  place?: string | null;
}

let asked: NewAsk | null = null;
const listeners = new Set<() => void>();
const set = (next: NewAsk | null): void => { asked = next; listeners.forEach((l) => l()); };
const subscribe = (l: () => void): (() => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export const askNew = (ask: NewAsk = {}): void => set(ask);
export const closeNew = (): void => set(null);
export const useNewAsk = (): NewAsk | null => useSyncExternalStore(subscribe, () => asked);
