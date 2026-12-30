// "Import" asked for by a door (EXPORT; Fable, Dec 27, 12:16 am: Import is the Export window's sister). The window is mounted once, beside the routes (App.tsx), so it opens over the place she is in and nothing
// under it moves. In memory only; nothing is kept.
import { useSyncExternalStore } from 'react';

export interface ImportAsk {
  /** the Project (a Drawer's id) it goes in; null: on its own; absent: where she is */
  place?: string | null;
  /** or a Doc she chose (a set's id): the new Sections stand after the ones there */
  doc?: string;
  /** the folder of notes, at once (its old address) */
  start?: 'notes';
  /** which asking this is: a new one opens the window fresh */
  n?: number;
}

/** How far a window standing in the Import window's frame has got (a Scrivener Project, a folder of notes): while it is busy nothing closes it, and once it has made something its Project is not changed. */
export type PanelStage = 'open' | 'busy' | 'done';

let asked: ImportAsk | null = null;
const listeners = new Set<() => void>();
const set = (next: ImportAsk | null): void => { asked = next; listeners.forEach((l) => l()); };
const subscribe = (l: () => void): (() => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

let asks = 0;
export const askImport = (ask: ImportAsk = {}): void => set({ ...ask, n: (asks += 1) });
export const closeImport = (): void => set(null);
export const useImportAsk = (): ImportAsk | null => useSyncExternalStore(subscribe, () => asked);
