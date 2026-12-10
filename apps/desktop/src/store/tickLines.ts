import { enterAt } from './hiddenMarks';
import { shownLine } from './shownWords';

// TICK LINES ARE HER WORDS (T6; the notes brief of Dec 9). A line that STARTS with "[ ]" is a line not yet done, "[x]" one that is. Typing stores each bracket behind a backslash ("\[ \]"); words from the
// phone or from older copies have none: both read. NOTHING ELSE IS SAVED: a tick rewrites the one character between the brackets.

/** `from`..`to` is the stored mark (a list's dash or star with it); `textFrom`..`textTo` the line's words after it. */
export interface Tick { line: number; from: number; to: number; done: boolean; textFrom: number; textTo: number }

// the mark, then a space or the line's end (so "[x](a link)" is no tick). Before it, optionally, a dash or a star and a space, as other note apps write a list (Fable, Dec 9, 6:00 pm).
const MARK = /^(?:\\?[-*][ \u00a0])?\\?\[([ \u00a0xX])\\?\](?=[ \u00a0\t]|$)/;

export function ticksIn(words: string): Tick[] {
  const out: Tick[] = [];
  if (!words.includes('[')) return out;
  let start = 0;
  words.split('\n').forEach((line, i) => {
    const m = MARK.exec(line);
    if (m) {
      const rest = line.slice(m[0].length);
      out.push({ line: i, from: start, to: start + m[0].length, done: m[1] === 'x' || m[1] === 'X', textFrom: start + m[0].length + (rest.length - rest.trimStart().length), textTo: start + line.length });
    }
    start += line.length + 1;
  });
  return out;
}

/** Her words with that line's mark turned over; any other line, and a line with no mark, stay as they are. */
export function toggleTick(words: string, line: number): string {
  const tick = ticksIn(words).find((t) => t.line === line);
  if (!tick) return words;
  const inner = words.indexOf('[', tick.from) + 1;
  return words.slice(0, inner) + (tick.done ? ' ' : 'x') + words.slice(inner + 1);
}

/** What a tick leaves behind, so an Undo can tell whether the line still reads that way. */
export interface Ticked { line: number; left: string }
export const tickedLine = (after: string, line: number): Ticked => ({ line, left: after.split('\n')[line] ?? '' });
/** Undo of a tick: only that line's mark goes back; words written since stay. The line is found where it was (as the tick left it, or with words added after), else as the one line that reads that way; else nothing is touched. */
export function untick(words: string, was: Ticked): string {
  const lines = words.split('\n');
  if (lines[was.line]?.startsWith(was.left)) return toggleTick(words, was.line);
  const same = lines.flatMap((l, i) => (l === was.left ? [i] : []));
  return same.length === 1 ? toggleTick(words, same[0]) : words;
}

/** ENTER ON A TICK LINE (Fable, Dec 10, 9:25 am). With no words on the line, the box goes and the line is plain. At the end of its words, the next line starts with a box of its own, not ticked, written
 *  the way this one is. Anywhere else, and on any other line: null, and Enter is what it was. */
export function tickEnter(words: string, caret: number): { text: string; caret: number } | null {
  const lineStart = words.slice(0, caret).lastIndexOf('\n') + 1;
  const tick = ticksIn(words).find((t) => t.from === lineStart);
  if (!tick) return null;
  const line = words.slice(lineStart, tick.textTo);
  const { shown, from } = shownLine(line);
  const wordsFrom = (at: number): string => shown.split('').filter((_, i) => from[i] >= at).join('').trim();
  if (!wordsFrom(tick.textFrom - lineStart)) return { text: words.slice(0, lineStart) + words.slice(tick.textTo), caret: lineStart };
  if (caret < tick.textFrom || wordsFrom(caret - lineStart)) return null;
  const mark = `${words.slice(tick.from, tick.to).replace(/\[[ \u00a0xX](\\?\])/, '[ $1')} `;
  const split = enterAt(words, caret, caret);
  const at = split.text.slice(0, split.caret).lastIndexOf('\n') + 1;
  return { text: split.text.slice(0, at) + mark + split.text.slice(at), caret: split.caret + mark.length };
}
