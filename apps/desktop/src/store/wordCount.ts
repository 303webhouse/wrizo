import { withoutFontMarks, withoutListMarkers } from './markRuns';
import { noteStart, stripMarkers, wordsOnly } from '../reorg/footnotes';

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
const wholePage = (text: string): number => words(withoutListMarkers(wordsOnly(withoutFontMarks(text ?? ''))));   // and a list's marker (a bullet, a number, a letter) is not one of her words either [wordCount §2]

// A LONG PAGE IS COUNTED LINE BY LINE, AND ONLY THE LINES THAT CHANGED ARE LOOKED AT AGAIN (Fable, Dec 23: "Counting only the paragraph she is in"; 2 ms of every key at 50,000 words). The same count: each of the three readings above
// takes one line at a time (a style span, a marker and a list's marker never cross a line), words never join across a line, and the one thing that reads more than a line, the note block at the end, is found over the lines as
// wordsOnly finds it (scripts/harness/fix-word-count-lines-unit-dec23.mjs holds the two equal). A few long texts are kept, so the page as typed and as last saved do not throw each other's lines away.
const LONG = 4000;
interface Kept { raw: string[]; plain: string[]; n: number[]; sum: number }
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
  let sum = was ? was.sum : 0;
  if (was) for (let i = head; i < was.raw.length; i += 1) sum -= was.n[i];
  for (let i = head; i < raw.length - tail; i += 1) {
    const line = withoutFontMarks(raw[i]);
    const count = words(withoutListMarkers(stripMarkers(line)));
    plain.push(line); n.push(count); sum += count; looked += 1;
  }
  if (was) for (let i = was.raw.length - tail; i < was.raw.length; i += 1) { plain.push(was.plain[i]); n.push(was.n[i]); sum += was.n[i]; }
  // the same page a moment later takes its own place; another page stands beside it, the oldest of three leaving
  if (was && head + tail > raw.length / 2) kept.splice(kept.indexOf(was), 1);
  kept.unshift({ raw, plain, n, sum });
  if (kept.length > 3) kept.pop();
  let total = sum;
  for (let i = noteStart(plain); i < n.length; i += 1) total -= n[i];
  return total;
}
