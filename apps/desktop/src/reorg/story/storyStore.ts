import { useSyncExternalStore } from 'react';
import type { ChapterMade } from './sessionStory';

// WHAT SESSION TO STORY HOLDS FOR THE MOMENT, in this session only (nothing here is stored): the box that is open, and the chapter just made, which The Plan offers to undo while she is on it.

export interface StoryBox { sectionId: string; /** the control it was asked from: the box stands under it */ at: { right: number; bottom: number } }
interface State { box: StoryBox | null; made: ChapterMade | null; /** the new Page's menu has still to be opened on The Plan */ open: boolean }

let state: State = { box: null, made: null, open: false };
const listeners = new Set<() => void>();
const set = (next: Partial<State>): void => { state = { ...state, ...next }; listeners.forEach((l) => l()); };
const subscribe = (l: () => void): (() => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export const askStory = (sectionId: string, from: Element): void => { const r = from.getBoundingClientRect(); set({ box: { sectionId, at: { right: r.right, bottom: r.bottom } } }); };
export const closeStory = (): void => { if (state.box) set({ box: null }); };
export const storyMade = (made: ChapterMade): void => set({ box: null, made, open: true });
export const forgetMade = (): void => { if (state.made) set({ made: null, open: false }); };
export const useStoryBox = (): StoryBox | null => useSyncExternalStore(subscribe, () => state.box);
export const useStoryMade = (): ChapterMade | null => useSyncExternalStore(subscribe, () => state.made);
/** True once, for the Page just made: its menu opens on The Plan. */
export function takeStoryOpen(pageId: string): boolean {
  if (!state.open || state.made?.partId !== pageId) return false;
  state = { ...state, open: false };
  return true;
}
