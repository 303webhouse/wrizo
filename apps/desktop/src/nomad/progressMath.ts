// THE ARITHMETIC OF HER PROGRESS (S3b). Pure, no imports: the browserless check loads it as is.
//   With a goal (the app's own writing goal, in its own unit): which goal this is on this Page (0 for the first) and how far she is into it.
//   With no goal: a figure completes at nine stars, one every 50 words, so every 450 words is the next one (sky spec §3).
//   THE GOAL MOMENT is a goal number that grew, on the same Page, between two readings of this session: opening a long Page is no moment, nor is cutting.
export const WORDS_PER_FIGURE = 450;   // nine stars of fifty words

export interface GoalState { number: number; frac: number | null; wordsInFigure: number }

export function goalState({ count, goal, words }: { count: number; goal: number | null; words: number }): GoalState {
  if (goal !== null && goal > 0) {
    const number = Math.floor(count / goal);
    return { number, frac: (count - number * goal) / goal, wordsInFigure: words };
  }
  const number = Math.floor(words / WORDS_PER_FIGURE);
  return { number, frac: null, wordsInFigure: words - number * WORDS_PER_FIGURE };
}

/** The number of the goal just finished (to be joined and shown), or null when this reading is no moment. */
export function reached(was: { pageId: string; number: number } | null, next: { pageId: string; number: number }): number | null {
  if (!was || was.pageId !== next.pageId) return null;
  return next.number > was.number ? next.number - 1 : null;
}
