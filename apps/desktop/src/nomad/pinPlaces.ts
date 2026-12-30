// WHAT A PINNED PROJECT'S CIRCLES NEED TO KNOW, FOR THIS SITTING ONLY (NOMAD, Dec 30; Nick, 7:14 am; Fable, n and p; nomad/PinCircles.tsx). Nothing here is kept: it goes with the tab.
//   where she last was in each Project: a Page and a Board. (Recent keeps what she CHANGED last, not where she was: that is what a circle shows for a Project she has not been in this sitting.)
//   the AI's answers that came while Feedback was not in front of her. (The app keeps an answer and its time, and nowhere whether she has seen it; and no reader can leave a comment in it yet. To know either from one sitting to the next something
//   new would have to be kept: that is Nick's to say.)
import { useSyncExternalStore } from 'react';

interface Last { page?: string; board?: string }
const last = new Map<string, Last>();
export function noteHere(project: string | null, entry: { id: string; pageType?: string }): void { if (project) last.set(project, { ...last.get(project), [entry.pageType === 'board' ? 'board' : 'page']: entry.id }); }
export const lastOn = (project: string): Last => last.get(project) ?? {};

let waits: readonly string[] = [];
const told = new Set<() => void>();
const put = (next: readonly string[]): void => { waits = next; told.forEach((fn) => fn()); };
/** An answer came for this Page or Board, and Feedback was not open on it. */
export const answerCame = (id: string): void => { if (!waits.includes(id)) put([id, ...waits]); };
/** Feedback stands open on it. */
export const answerSeen = (id: string): void => { if (waits.includes(id)) put(waits.filter((x) => x !== id)); };
export const useAnswersWaiting = (): readonly string[] => useSyncExternalStore((fn) => { told.add(fn); return () => { told.delete(fn); }; }, () => waits);
// for the checks, as theme.ts's wrizoTheme: an answer from the AI is not asked for by a check
if (typeof window !== 'undefined') (window as unknown as { __wrizoAnswerCame?: unknown }).__wrizoAnswerCame = answerCame;
