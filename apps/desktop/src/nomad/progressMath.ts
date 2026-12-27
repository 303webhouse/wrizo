// THE ARITHMETIC OF HER PROGRESS (S3b). Pure, no imports: the browserless check loads it as is.
//   With a goal (the app's own writing goal, in its own unit): which goal this is on this Page (0 for the first) and how far she is into it.
//   With no goal: a figure completes at nine stars, one every 50 words, so every 450 words is the next one (sky spec §3).
//   THE GOAL MOMENT is a goal number that grew, on the same Page, between two readings of this session: opening a long Page is no moment, nor is cutting.
export const WORDS_PER_FIGURE = 450;   // nine stars of fifty words

// ON THE LAND DRAWN AGAIN (Nick, Dec 26, 6:02 pm: "a minimum number goal that can be set in Nomad like 250 words") a constellation takes at least a page of words: her goal where it is larger, a page where it is smaller or she has none.
export const LEAST_WORDS = 250, LEAST_LINES = 24;
export function skyGoal(goal: { n: number; unit: 'lines' | 'words' } | null): { n: number; unit: 'lines' | 'words' } {
  return goal === null ? { n: LEAST_WORDS, unit: 'words' } : { ...goal, n: Math.max(goal.n, goal.unit === 'lines' ? LEAST_LINES : LEAST_WORDS) };
}

export interface GoalState { number: number; frac: number | null; wordsInFigure: number }

export function goalState({ count, goal, words }: { count: number; goal: number | null; words: number }): GoalState {
  if (goal !== null && goal > 0) {
    const number = Math.floor(count / goal);
    return { number, frac: (count - number * goal) / goal, wordsInFigure: words };
  }
  const number = Math.floor(words / WORDS_PER_FIGURE);
  return { number, frac: null, wordsInFigure: words - number * WORDS_PER_FIGURE };
}

/** The number of the goal just finished (to be joined, shown and kept), or null when this reading is no moment. `goalKey` is the goal's size: a goal she changed renumbers the Page and finishes nothing. */
export function reached(was: { pageId: string; number: number; goalKey?: string } | null, next: { pageId: string; number: number; goalKey?: string }): number | null {
  if (!was || was.pageId !== next.pageId || was.goalKey !== next.goalKey) return null;
  return next.number > was.number ? next.number - 1 : null;
}

/** A goal's own name, the same on every device: its Page, its number on that Page and the goal's size. It places the figure in the sky and shapes the walk, and it is what two copies are matched by. */
export const goalSeed = (pageId: string, k: number, goalKey: string): string => `${pageId}|${k}|${goalKey}`;
export function seedParts(seed: string): { pageId: string; k: number } {
  const parts = seed.split('|');
  return { pageId: parts.slice(0, -2).join('|'), k: Number(parts[parts.length - 2]) || 0 };
}
