// FREE WRITE ON A SCREENPLAY (item 17a; Fable, Dec 1, 12:32 pm: "Nothing new is saved; struck words stay out of the script"). The open line of the script writes
// forward: typing is added at its end, Backspace STRIKES (the runway of store/forwardOnly.ts, read here and not changed), and what the script keeps is only the
// unstruck words (derivedText). Pure and immutable, like the engine under it, so the rules can be proved without a DOM. The struck letters are the open line's
// own history for as long as the line is open: they are never put in the script, never saved, and the line closes (Enter, Tab, leaving Free Write) without them.
import type { Run } from '../types';
import { append, derivedText, eraseTail, seedContent, strikeStep } from './forwardOnly';

// the open line's runs at the moment Free Write takes it: its words so far, one unstruck run
export const forwardSeed = (text: string): Run[] => seedContent(text);

// what the script keeps of the line: the unstruck runs
export const forwardText = (runs: readonly Run[]): string => derivedText(runs as Run[]);

// typing goes in at the end
export const forwardType = (runs: Run[], text: string): Run[] => append(runs, text);

// one Backspace. `step` counts consecutive presses (typing resets it to 0): 1 and 2 strike a letter, 3 the rest of the word, 4 the word before, 5 the sentence, 6 and on are locked.
// With the forward lock off (Settings; store/forwardLock.ts) a Backspace erases a letter, as it does on a prose page.
export function forwardBackspace(runs: Run[], step: number, lock: boolean): { runs: Run[]; step: number; changed: boolean } {
  if (!lock) {
    const next = eraseTail(runs, 1);
    return { runs: next, step, changed: next !== runs };
  }
  const nextStep = step + 1;
  const r = strikeStep(runs, nextStep);
  return { runs: r.content, step: nextStep, changed: r.changed };
}
