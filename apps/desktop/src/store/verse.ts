// THE VERSE PAGE (PRESETS 19; Fable's brief of Dec 24, next-wave-2 section 6; its ten lines approved at 2:04 pm): for a Page whose type is Poem, a number in the margin at every fifth line, counted from her
// words and never written into them, and a stanza kept whole on a page. Pure: the screen (store/lineRows.ts), Publish, the PDF and Word all count here, so they can never disagree.
import { readFigures } from './figures';

/** The switch in Page Settings: built and shut. Saving her choice is the one new thing kept (pageSettings.lineNumbers), and it waits for Nick's yes (Fable, Dec 24, 2:04 pm). */
export const VERSE_SWITCH = false;

/** Every how many of her lines a number stands. */
export const VERSE_EVERY = 5;
const HEADING = /^\s*#{1,6}\s/;
const RULE = /^\s*([*_•·~-])(\s*\1){2,}\s*$/;   // a divider between parts (* * *, ---) is not a line of verse

/** The lines a figure takes: a picture's one line, a table's or a chart's block. */
function figureLines(text: string): ReadonlySet<number> | null {
  const figures = readFigures(text);
  if (!figures.length) return null;
  const out = new Set<number>();
  let at = 0;
  text.split('\n').forEach((line, i) => {
    if (figures.some((f) => at >= f.start && at < f.end)) out.add(i);
    at += line.length + 1;
  });
  return out;
}

/** For each line of `text` (split at '\n'): the number that stands beside it, or null. A blank line, a heading, a divider and a figure are not counted; a line that wraps on a page is still one line. */
export function verseNumbers(text: string): (number | null)[] {
  const skip = figureLines(text);
  let n = 0;
  return text.split('\n').map((line, i) => {
    if (skip?.has(i) || line.trim() === '' || HEADING.test(line) || RULE.test(line)) return null;
    n += 1;
    return n % VERSE_EVERY === 0 ? n : null;
  });
}
