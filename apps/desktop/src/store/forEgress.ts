// THE ONE DOOR OUT OF A PAGE'S WORDS (M-0, Fable Dec 22, 12:45 pm; docs/plans/marks-and-figures-dec22.md, Rule A). Whatever sends or writes out a Page's words (the Tutor today; exports, Publish and Find as the slices that add something to the words move
// them) takes them through here, so there is one place to say what leaves. It takes the WHOLE words and, when only a stretch of them goes (the Tutor's new words by the Page's own cursor, a selection), the RANGE: a figure the range touches is one
// label counted from the whole Page, never a raw row (Fable, Dec 22, 2:06 pm). For every Page there is today (none has a figure, and nothing writes one yet) it gives back the same words. Pure: a string in, a string out, nothing written.
// scripts/harness/egress-census-dec22.mjs lists every road and fails on a new one.
import { forEgressText } from './figures';
import { citePrinted } from './citeMarks';
import { writeNumbersMapped } from './listFile';

export function forEgress(whole: string, range?: { start: number; end: number }): string {
  // N-2: a numbered line leaves as its counted number ("1. words": the count is the Page's whole, a stretch of it keeps its place in the list) and never as a "#"; a Page with no list is unchanged
  const w = writeNumbersMapped(whole, '\t');
  return citePrinted(forEgressText(w.text, range ? { start: w.at(range.start), end: w.at(range.end, true) } : undefined));   // a cite leaves as the open page prints it, never as its code
}
