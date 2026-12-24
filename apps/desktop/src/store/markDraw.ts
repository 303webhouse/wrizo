// HOW A MARK IS DRAWN (INK, Dec 23; Marks tip 1, brief section 3: "Draw it with the line, the way bold is drawn ... Not with a painted-highlight name of its own (`::highlight(...)`)"). PURE: no document, no store, no clock; it is a function of a row's html, the row's words and where the marks stand.
// The page is rows (store/lineRows.ts): one `wz-row` per line, each row's html made by `decorateLineForCard`. A mark is a span INSIDE that html, as bold is, so a keystroke that rewrites one row rewrites its marks with it and no name is worked out for the rest of the page.
//   PIECES   a mark's place [start, end) in the whole words is cut per line (`piecesOf`): a mark over two lines is two pieces, one in each row. A row with no piece is never touched.
//   TOP      where two marks share words the NEWER one is drawn on them (`at`, then id): the stretch is cut into runs, each run wearing one mark; both marks keep their rows in the list.
//   PAINT    `paintRow(html, pieces)`: walk the row's html, tags apart from text (an entity counts as one character, as the words do) and wrap each run of text in `<span class="wz-mk wz-mk-N" data-mk="id">`; the span is closed before every tag and opened again after it, so it never crosses a tag
//            and the nesting stays valid whatever bold, italic or font spans lie under it. The characters, in order, are the same with and without.
import type { Mark, Placed } from './marks';

export interface Piece { start: number; end: number; c: number; id: string; at: string }

const newer = (a: Piece, b: Piece): boolean => (a.at !== b.at ? a.at > b.at : a.id > b.id);

/** The marks cut per line. `starts[i]` is where line i begins in the whole words; `lengths[i]` how long it is. Returns a Map from line index to its pieces (line-relative, sorted by start); lines with no mark are absent. */
export function piecesOf(marks: readonly Mark[], placed: Placed, starts: readonly number[], lengths: readonly number[]): Map<number, Piece[]> {
  const out = new Map<number, Piece[]>();
  if (marks.length === 0 || starts.length === 0) return out;
  for (const m of marks) {
    const sp = placed[m.id];
    if (!sp || sp.end <= sp.start) continue;
    // the first line holding sp.start (binary search: a line's end belongs to it)
    let lo = 0, hi = starts.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= sp.start) lo = mid; else hi = mid - 1; }
    for (let i = lo; i < starts.length && starts[i] < sp.end; i += 1) {
      const a = Math.max(sp.start, starts[i]) - starts[i], b = Math.min(sp.end, starts[i] + lengths[i]) - starts[i];
      if (b <= a) continue;
      let arr = out.get(i);
      if (!arr) { arr = []; out.set(i, arr); }
      arr.push({ start: a, end: b, c: m.c, id: m.id, at: m.at });
    }
  }
  for (const arr of out.values()) arr.sort((p, q) => p.start - q.start || p.end - q.end);
  return out;
}

/** The pieces of one row cut into runs that do not overlap, each run wearing the NEWEST mark that covers it. Adjacent runs of the same mark are one. */
export function runsOf(pieces: readonly Piece[]): Piece[] {
  if (pieces.length === 0) return [];
  if (pieces.length === 1) return [pieces[0]];
  const cuts = [...new Set(pieces.flatMap((p) => [p.start, p.end]))].sort((a, b) => a - b);
  const runs: Piece[] = [];
  for (let k = 0; k + 1 < cuts.length; k += 1) {
    const a = cuts[k], b = cuts[k + 1];
    let top: Piece | null = null;
    for (const p of pieces) if (p.start <= a && p.end >= b && (!top || newer(p, top))) top = p;
    if (!top) continue;
    const last = runs[runs.length - 1];
    if (last && last.id === top.id && last.end === a) last.end = b;
    else runs.push({ start: a, end: b, c: top.c, id: top.id, at: top.at });
  }
  return runs;
}

const ENTITY = /^&(?:#\d+|#x[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/;

/** The row's html with each run of marked text wrapped in its span. The same html back when there are no pieces. */
export function paintRow(html: string, pieces: readonly Piece[]): string {
  const runs = runsOf(pieces);
  if (runs.length === 0) return html;
  let out = '', pos = 0, k = 0, open = false;
  const close = () => { if (open) { out += '</span>'; open = false; } };
  let i = 0;
  while (i < html.length) {
    const ch = html[i];
    if (ch === '<') {
      const e = html.indexOf('>', i);
      const end = e < 0 ? html.length : e + 1;
      close();
      out += html.slice(i, end);
      i = end;
      continue;
    }
    let len = 1;
    if (ch === '&') { const m = ENTITY.exec(html.slice(i, i + 12)); if (m) len = m[0].length; }
    while (k < runs.length && runs[k].end <= pos) { close(); k += 1; }
    const run = k < runs.length && runs[k].start <= pos ? runs[k] : null;
    if (run) {
      if (!open) { out += `<span class="wz-mk wz-mk-${run.c}" data-mk="${run.id.replace(/[^\w~-]/g, '')}">`; open = true; }
    } else close();
    out += html.slice(i, i + len);
    i += len;
    pos += 1;
    // a run ends between characters: close the moment the next character is not inside it
    if (open && k < runs.length && runs[k].end <= pos) { close(); k += 1; }
  }
  close();
  return out;
}

/** The stretch of the row's words a run of this row covers, for a check: the html's text with tags out and entities decoded, in order. */
export function textOfHtml(html: string): string {
  let out = '', i = 0;
  const dec = (e: string): string => ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ' } as Record<string, string>)[e] ?? e;
  while (i < html.length) {
    if (html[i] === '<') { const e = html.indexOf('>', i); i = e < 0 ? html.length : e + 1; continue; }
    if (html[i] === '&') { const m = ENTITY.exec(html.slice(i, i + 12)); if (m) { out += dec(m[0]); i += m[0].length; continue; } }
    out += html[i]; i += 1;
  }
  return out;
}
