// HER INDEX AS WORD'S OWN (EXPORT; Fable, Dec 24, 1:26 pm: "an Index in Word with page numbers that Word fills in itself"). PURE: no store, no React.
// Each mention her Index counts gets Word's own XE mark right after it, and the Index Section becomes Word's own INDEX field (store/proseDocx.ts writes both). No page number is typed by the app.
// What Word does its own way, seen in Word itself: it does not join 3, 4, 5 into 3–5; "See also" follows the numbers after a comma; an entry with no place reads "word."; a ";" in her word would cut it
// short, so it goes as ",". A mark formatted as hidden is DROPPED by Word's index, so the marks carry no format.
import { closeMark, readLead, readMarks } from './markRuns';
import { CM_TAGS, xeChar, type XeMark } from './proseDoc';

export type { WordIndexPlan, XeMark } from './proseDoc';

const plain = (s: string): string => s.replace(/[\u0000-\u001f\\\[\]]/g, '').trim();
/** Her word as an entry: a quote and a colon are escaped (a colon would make a sub-entry of it). */
export const xeEntry = (s: string): string => plain(s).replace(/;/g, ',').replace(/"/g, '\\"').replace(/:/g, '\\:');
/** Her word after "See": the text of a switch, where only a quote needs its escape. */
export const xeSee = (s: string): string => plain(s).replace(/"/g, '\\"');

/** A copy of her words with a mark at each place. Places are counted in HER characters: a Comment's two ends already written in (store/commentAnchors.ts) are not counted. */
export function putMarks(text: string, puts: ReadonlyArray<{ at: number; n: number }>): string {
  if (!puts.length) return text;
  const sorted = [...puts].sort((a, b) => a.at - b.at || a.n - b.n);
  let own = 0, k = 0, out = '';
  for (const piece of text.split(new RegExp(`(${CM_TAGS.source})`))) {
    if (piece.length === 2 && piece.replace(CM_TAGS, '') === '') { out += piece; continue; }
    let from = 0;
    while (k < sorted.length && sorted[k].at <= own + piece.length) {
      const cut = Math.max(from, sorted[k].at - own);
      out += piece.slice(from, cut) + xeChar(sorted[k].n);
      from = cut; k += 1;
    }
    out += piece.slice(from);
    own += piece.length;
  }
  return out;
}

/** Is this place inside her hidden formatting (a highlight's marks, a font or size span's `]{.font-…}`, a picture's `){…}`, a list's `#a. ` at the head of a line)? A mark written there would break what the file reads. */
export function inFormat(text: string): (at: number) => boolean {
  const spans: Array<[number, number]> = [];
  let start = 0;
  for (const line of text.split('\n')) {
    for (const r of readMarks(line)) spans.push([start + r.open, start + r.open + r.mark.length], [start + r.close, start + r.close + closeMark(r).length]);
    for (const t of readLead(line, { lists: true }).tokens) spans.push([start + t.start, start + t.end]);
    for (const m of line.matchAll(/\)\{[^}\n]*\}/g)) spans.push([start + m.index! + 1, start + m.index! + m[0].length]);
    start += line.length + 1;
  }
  return (at) => spans.some(([from, to]) => at >= from && at < to);
}
