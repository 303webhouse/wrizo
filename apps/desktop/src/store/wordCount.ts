import { withoutFontMarks, withoutListMarkers } from './markRuns';
import { noteStart, stripMarkers, wordsOnly } from '../reorg/footnotes';
import { colsOf, readFigures, type Figure } from './figures';

// the ONE word counter: text is read through withoutFontMarks first (a span's inner space would count); the server counts the same way (polish10-wordcount.mjs holds them equal) [wordCount §1]
// a footnote's marker and its note line are not her words (Nick, Nov 21): wordsOnly leaves them out, and the server's twin does the same
// #85: the page asks for its word count several times in one render (the instrument, the stage, the strip), each time over the whole page text; the answer for the text just counted is kept, so the repeats cost nothing (still one counter: this one)
let lastText: string | null = null;
let lastCount = 0;
export function wordCount(text: string): number {
  if (text === lastText) return lastCount;
  const n = text && text.length > LONG ? byLine(text) : wholePage(text);
  lastText = text;
  lastCount = n;
  return n;
}
const words = (t: string): number => { const s = t.trim(); return s ? s.split(/\s+/).length : 0; };
/** A passage as it reads on her screen (its marks are not in it): counted by the same rule, apart from the page's own kept answer (store/chosenWords.ts). */
export const wordsIn = (seen: string): number => words(withoutListMarkers(wordsOnly(seen)));
const wholePage = (text: string): number => words(withoutListMarkers(wordsOnly(withoutFontMarks(text ?? '')))) + figureShift(text ?? '');   // and a list's marker (a bullet, a number, a letter) is not one of her words either [wordCount §2]

// A FIGURE'S MARKS ARE NOT HER WORDS (Fable, Dec 24: one count everywhere - her words in cells and captions count, the marks that draw a figure never). What she wrote in a figure (its caption, its cells, a chart's column names, the note
// printed under it) is counted; the fences, the pipes, the file's name and its size are not. Only the app's own forms (store/figures.ts): a pasted pipe table is words, as before. A page with no figure pays two searches for a figure's opening
// (readFigures' own first line) when it is short, and one look at the first letter of the changed line when it is long. The server's twin: server/src/wordCount.ts (scripts/harness/figures-count-dec24.mjs holds the two equal).
const inHers = (s: string): number => words(stripMarkers(withoutFontMarks(s)));
function hersOf(f: Figure): string[] {
  const rows = (f.rows ?? []) as (string[] | { label: string; text: string })[];
  return [f.caption, ...(f.header ?? []), ...rows.flatMap((r) => (Array.isArray(r) ? r : [r.label, r.text])), ...(colsOf(f) ?? []), f.attrs.find(([k]) => k === 'note')?.[1] ?? ''];
}
const herWords = (f: Figure): number => hersOf(f).reduce((n, s) => n + inHers(s), 0);
/** A text with each figure's block replaced by her words in it, on one line. The Goal counts by its own rule (a lone mark is not a word there) and reads this, so it leaves a figure's marks out too. */
export const withFigureWords = (text: string): string => readFigures(text).reverse().reduce((out, f) => out.slice(0, f.start) + hersOf(f).join(' ') + out.slice(f.end), text);
/** The words she wrote inside the figures of a text (Export lifts the figures out of its words before it counts them, and adds these). */
export const wordsInFigures = (text: string): number => readFigures(text).reduce((n, f) => n + herWords(f), 0);
// what a figure changes in a count that took its lines as prose
const asProse = (block: string): number => words(withoutListMarkers(stripMarkers(withoutFontMarks(block))));
const figureShift = (text: string): number => readFigures(text).reduce((n, f) => n + herWords(f) - asProse(text.slice(f.start, f.end)), 0);
const mayOpen = (line: string): boolean => { const c = line.charCodeAt(0); return c === 96 ? line.startsWith('```figure:') : c === 33 && line.startsWith('!['); };

// A LONG PAGE IS COUNTED LINE BY LINE, AND ONLY THE LINES THAT CHANGED ARE LOOKED AT AGAIN (Fable, Dec 23: "Counting only the paragraph she is in"; 2 ms of every key at 50,000 words). The same count: each of the three readings above
// takes one line at a time (a style span, a marker and a list's marker never cross a line), words never join across a line, and the one thing that reads more than a line, the note block at the end, is found over the lines as
// wordsOnly finds it (scripts/harness/fix-word-count-lines-unit-dec23.mjs holds the two equal). A few long texts are kept, so the page as typed and as last saved do not throw each other's lines away.
const LONG = 4000;
interface Kept { raw: string[]; plain: string[]; n: number[]; sum: number; may: boolean[]; figs: number }
const kept: Kept[] = [];
let looked = 0;
/** How many lines the counter has looked at (the check reads it: one key on a long page is one line). */
export const countedLines = (): number => looked;
function byLine(text: string): number {
  const raw = text.split('\n');
  let was: Kept | null = null, head = 0, tail = 0;
  for (const k of kept) {
    const most = Math.min(raw.length, k.raw.length);
    let a = 0; while (a < most && raw[a] === k.raw[a]) a += 1;
    let b = 0; while (b < most - a && raw[raw.length - 1 - b] === k.raw[k.raw.length - 1 - b]) b += 1;
    if (a + b > head + tail) { was = k; head = a; tail = b; }
  }
  const plain = was ? was.plain.slice(0, head) : [];
  const n = was ? was.n.slice(0, head) : [];
  const may = was ? was.may.slice(0, head) : [];
  let sum = was ? was.sum : 0, figs = was ? was.figs : 0;
  if (was) for (let i = head; i < was.raw.length; i += 1) { sum -= was.n[i]; if (was.may[i]) figs -= 1; }
  for (let i = head; i < raw.length - tail; i += 1) {
    const line = withoutFontMarks(raw[i]);
    const count = words(withoutListMarkers(stripMarkers(line)));
    plain.push(line); n.push(count); sum += count; looked += 1;
    const opens = mayOpen(raw[i]); may.push(opens); if (opens) figs += 1;
  }
  if (was) for (let i = was.raw.length - tail; i < was.raw.length; i += 1) { plain.push(was.plain[i]); n.push(was.n[i]); sum += was.n[i]; may.push(was.may[i]); if (was.may[i]) figs += 1; }
  // the same page a moment later takes its own place; another page stands beside it, the oldest of three leaving
  if (was && head + tail > raw.length / 2) kept.splice(kept.indexOf(was), 1);
  kept.unshift({ raw, plain, n, sum, may, figs });
  if (kept.length > 3) kept.pop();
  let total = sum;
  for (let i = noteStart(plain); i < n.length; i += 1) total -= n[i];
  // a long page with a figure: each is read from its own lines, never the whole page again
  if (figs > 0) for (let i = 0; i < raw.length; i += 1) {
    if (!may[i]) continue;
    const end = raw[i].charCodeAt(0) === 96 ? raw.indexOf('```', i + 1) : i;
    const f = end < 0 ? undefined : readFigures(raw.slice(i, end + 1).join('\n'))[0];
    if (!f || f.start !== 0) continue;   // a figure found further in is its own line's to take, not this one's (an opener above a whole block is words)
    total += herWords(f);
    for (; i < end; i += 1) total -= n[i];
    total -= n[end];
  }
  return total;
}
