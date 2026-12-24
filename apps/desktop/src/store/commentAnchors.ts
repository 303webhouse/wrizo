// HER COMMENTS, CARRIED INTO A WORD FILE (EXPORT; Fable, Dec 23, 11:19 pm: "In Word they are Word's own comments, each at her words"). A pair of characters is put into a COPY of a Page's words at the two
// ends of each Comment BEFORE the words go through every step they go through on their way to a file (citations printed, notes taken out, figures lifted, lines read), so each end arrives where her words
// arrive; the writer turns them into Word's own comment marks (store/proseDoc.ts, proseDocx.ts). Her stored words are not touched. Pure: no store, no React.
// An end never splits what the file reads as one thing: a line's front (its tabs, bullet, number or heading mark), a hidden mark or its escape, a note's mark, a citation with its gap and its stop, or a
// figure's own lines. A Comment on a note's words stands at that note's mark, since Word keeps a note apart from the page.
import { locate, readPageMarks } from './marks';
import { isComment, runOrder } from './markOps';
import { closeMark, readEscapes, readLead, readMarks } from './markRuns';
import { readFigures } from './figures';
import { citesIn } from './citeMarks';
import { noteStart } from '../reorg/footnotes';
import { commentTag, CM_OPEN, CM_TAGS } from './proseDoc';
import type { JournalEntry } from '../types';

interface Put { start: number; end: number; k: number }
/** A stretch no end may stand inside: an end that would is moved to `from` (a start) or `to` (an end). */
interface Hole { x: number; y: number; from: number; to: number }

/** Her Comments that have words to stand at, in the order they run down the Page. THIS FILE IS THE ONE DOOR her Comments leave by (the egress census, E5): it is handed the Page and reads them itself. */
function standing(page: JournalEntry) {
  const list = readPageMarks(page.pageSettings?.marks);
  if (!list.some(isComment)) return [];
  const placed = locate(page.text ?? '', list);
  return runOrder(list, placed).filter((m) => isComment(m) && !!placed[m.id]).map((m) => ({ note: m.note as string, at: placed[m.id]! }));
}

/** How many of her Comments would go out with these words. */
export const commentCount = (page: JournalEntry): number => standing(page).length;

/** A line as it is seen: its hidden marks and escapes taken out. */
function seen(line: string): string {
  const cut = new Set<number>();
  for (const r of readMarks(line)) {
    for (let i = 0; i < r.mark.length; i += 1) cut.add(r.open + i);
    for (let i = 0; i < closeMark(r).length; i += 1) cut.add(r.close + i);
  }
  for (const e of readEscapes(line)) cut.add(e);
  return cut.size ? Array.from({ length: line.length }, (_, i) => (cut.has(i) ? '' : line[i])).join('') : line;
}

/**
 * A copy of the Page's words with each of her Comments' two ends written in. `add` takes a Comment's words and gives the number its ends carry. No Comment to carry: the words as they are.
 */
export function anchorComments(page: JournalEntry, add: (note: string) => number): string {
  const text = page.text ?? '', todo = standing(page);
  if (!todo.length) return text;

  const lines = text.split('\n');
  const starts: number[] = [];
  let at = 0;
  for (const l of lines) { starts.push(at); at += l.length + 1; }
  const figures = readFigures(text);
  const inFigure = (i: number) => figures.some((f) => starts[i] >= f.start && starts[i] < f.end);
  const noteFrom = noteStart(lines);
  const cited = new Set(Array.from(lines.slice(0, noteFrom).join('\n').matchAll(/(?<!\\)\[\^([\w-]+)\]/g), (m) => m[1]));

  // the stretches of words an end may stand in, a line at a time
  const spans: Array<[number, number]> = [];
  const holes: Hole[] = [];
  const hole = (x: number, y: number, from = x, to = y) => { holes.push({ x, y, from, to }); };
  const noteLines: Array<{ x: number; y: number; label: string }> = [];
  lines.forEach((line, i) => {
    const s = starts[i];
    if (inFigure(i)) return;
    const note = i >= noteFrom ? /^\[\^([\w-]+)\]: ?/.exec(line) : null;
    if (note && cited.has(note[1])) { noteLines.push({ x: s, y: s + line.length, label: note[1] }); return; }
    if (i >= noteFrom && !note) return;
    const lead = note ? note[0].length : readLead(line, { lists: true }).length;
    const end = line.replace(/\s+$/, '').length;
    if (end > lead) spans.push([s + lead, s + end]);
    for (const r of readMarks(line)) { hole(s + r.open, s + r.open + r.mark.length); hole(s + r.close, s + r.close + closeMark(r).length); }
    for (const e of readEscapes(line)) hole(s + e, s + e + 2);
  });
  for (const m of text.matchAll(/(?<!\\)\[\^[\w-]+\]/g)) hole(m.index!, m.index! + m[0].length);
  // a citation takes the gap before it and the stop after it with it (citeMarks.ts citesAsNotes moves the stop before the note's number)
  for (const c of citesIn(text)) {
    const gap = c.start > 0 && (text[c.start - 1] === ' ' || text[c.start - 1] === '\t') ? c.start - 1 : c.start;
    const stop = c.end + (/^[,.:;!?"”'’)\]]*/.exec(text.slice(c.end))?.[0].length ?? 0);
    hole(gap, stop);
  }
  for (const m of text.matchAll(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g)) hole(m.index!, m.index! + 2);

  const out = (p: number, end: boolean): number => {
    let q = p;
    for (let again = 0; again < 2; again += 1) for (const h of holes) if (q > h.x && q < h.y) q = end ? h.to : h.from;
    return q;
  };
  // a start clamped to a line's first word can land inside a stretch that began in the line's front (the gap before a citation is the front's own space): it goes past it
  const startIn = (p: number): number | null => {
    let q = p;
    for (let again = 0; again < 4; again += 1) {
      const s = spans.find(([, b]) => q < b);
      if (!s) return null;
      const c = Math.max(q, s[0]), h = holes.find((x) => c > x.x && c < x.y);
      if (!h) return c;
      q = h.to;
    }
    return null;
  };
  const endIn = (p: number): number | null => { for (let i = spans.length - 1; i >= 0; i -= 1) if (p > spans[i][0]) return Math.min(p, spans[i][1]); return null; };

  const puts: Put[] = [];
  for (const c of todo) {
    let { start, end } = c.at;
    const onNote = noteLines.find((n) => start >= n.x && end <= n.y);
    if (onNote) {
      const mark = text.indexOf(`[^${onNote.label}]`);
      start = mark; end = mark + onNote.label.length + 3;
    }
    const a = startIn(out(start, false)), b = endIn(out(end, true));
    // no words left between the two ends (the Comment was on a figure's own line, say): it stands at one place, after the words before it
    const from = a === null || b === null || a >= b ? (b ?? a) : a;
    const to = a === null || b === null || a >= b ? from : b;
    if (from === null || to === null) continue;
    puts.push({ start: from, end: to, k: add(c.note) });
  }

  // at one place: the ends that close there, then the ones that open, then the ones that open and close at the same place
  const tags: Array<{ p: number; rank: number; s: string }> = [];
  for (const u of puts) {
    tags.push({ p: u.start, rank: 1, s: commentTag(u.k, false) });
    tags.push({ p: u.end, rank: u.end === u.start ? 2 : 0, s: commentTag(u.k, true) });
  }
  tags.sort((x, y) => x.p - y.p || x.rank - y.rank);
  let made = '', from = 0;
  for (const g of tags) { made += text.slice(from, g.p) + g.s; from = g.p; }
  made += text.slice(from);

  // a last look, line by line: the words as they are seen must not have changed. Where they would, that line's ends go out to the ends of its words.
  const after = made.split('\n');
  return after.map((line, i) => {
    const hers = lines[i];
    const bare = line.replace(CM_TAGS, '');
    if (bare === hers && seen(line).replace(CM_TAGS, '') === seen(hers)) return line;
    const held = line.match(CM_TAGS) ?? [];
    const lead = readLead(hers, { lists: true }).length, end = Math.max(lead, hers.replace(/\s+$/, '').length);
    const opens = held.filter((g) => g[0] === CM_OPEN), closes = held.filter((g) => g[0] !== CM_OPEN);
    return hers.slice(0, lead) + opens.join('') + hers.slice(lead, end) + closes.join('') + hers.slice(end);
  }).join('\n');
}
