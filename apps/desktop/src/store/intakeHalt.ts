import { wordCount } from './wordCount';

// THE INTAKE'S STOP AT WORD 100 (FIX, piece E; Nick's rulings of Dec 5): she finishes word 100, and the space or full stop after it is the last thing that lands, by any road (typed, composed, dictated).
// Given the words already on the Page and what is arriving, this says how much of it may land, and whether the Page is now full.
const FINISHES = /[\s.!?…]/;

export function takeToWord(before: string, data: string, target: number): { take: string; full: boolean } {
  let now = before;
  let take = '';
  for (const ch of data) {
    now += ch;
    take += ch;
    if (FINISHES.test(ch) && wordCount(now) >= target) return { take, full: true };
  }
  return { take, full: false };
}

// the Page's words short of the target: what the rhizome is shown until the stop, so its brass comes at the stop and not at the first letter of the last word
export function shortOfWord(text: string, target: number): string {
  const head = new RegExp(`^\\s*(?:\\S+\\s+){${target - 1}}`).exec(text);
  return head ? head[0] : text;
}
