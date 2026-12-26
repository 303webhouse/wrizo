// HER MARKS GO WITH HER WORDS (Fable's yes, Dec 26, 1:10). A mark that touches words belongs to those words and moves with the paragraph it lies on; one that touches none stays where she drew it.
// Up and down only, by whole lines, never in size; a mark over two paragraphs goes with the upper one. Where her words stand is noted before they change (holdMarks) and settled after (followMarks).
// Nothing new is saved: her strokes are moved. What a mark belongs to is worked out from what lies under it, and remembered only while the app is open:
//   - one with no words under it when first seen is a drawing, and stays one (so words that run into it can't carry it off, and Undo puts everything back exactly);
//   - one whose own words she takes out stays where it is, until those words are under it again (her Ctrl + Z).
import type { Stroke } from '../types';
import { strokeBox, translateGroup } from './ink';

interface Box { x0: number; y0: number; x1: number; y1: number }
/** Strokes that are one thing to her: they touch, or she grouped them. */
interface Mark { box: Box; of: number[] }
interface Held { of: number[]; /** where its line begins in her words, and how long it is */ at: number; len: number; /** that line's top on the sheet, in widths of the sheet */ top: number }
export interface Holding { text: string; strokes: Stroke[]; width: number; height: number; marks: Held[] }

const drawing = new WeakSet<Stroke>(), belongs = new WeakSet<Stroke>(), lost = new WeakMap<Stroke, string>();
const made = new WeakMap<Stroke[], Mark[]>();

const meet = (a: Box, b: Box): boolean => a.x0 <= b.x1 && b.x0 <= a.x1 && a.y0 <= b.y1 && b.y0 <= a.y1;
const join = (a: Box, b: Box): Box => ({ x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) });
const widened = (b: Box, pad: number): Box => ({ x0: b.x0 - pad, y0: b.y0 - pad, x1: b.x1 + pad, y1: b.y1 + pad });

function marksIn(strokes: Stroke[]): Mark[] {
  const had = made.get(strokes);
  if (had) return had;
  let out: (Mark & { groups: string[] })[] = [];
  strokes.forEach((s, i) => {
    const b = s.eraser ? null : strokeBox(s);
    if (!b) return;
    let one = { box: widened(b, 0.004), of: [i], groups: s.group ? [s.group] : [] };
    for (let grew = true; grew;) {
      grew = false;
      out = out.filter((m) => {
        if (!meet(m.box, one.box) && !m.groups.some((g) => one.groups.includes(g))) return true;
        one = { box: join(m.box, one.box), of: [...m.of, ...one.of], groups: [...m.groups, ...one.groups] };
        grew = true;
        return false;
      });
    }
    out.push(one);
  });
  // what she rubbed out of a mark goes wherever the mark goes
  strokes.forEach((s, i) => { if (!s.eraser) return; const b = strokeBox(s); if (b) out.find((m) => meet(widened(b, 0.008), m.box))?.of.push(i); });
  made.set(strokes, out);
  return out;
}

const lineStart = (text: string, line: number): number => { let at = 0; for (let k = 0; k < line; k += 1) at = text.indexOf('\n', at) + 1; return at; };
const lineOfOffset = (text: string, at: number): number => { let line = 0; for (let k = text.indexOf('\n'); k >= 0 && k < at; k = text.indexOf('\n', k + 1)) line += 1; return line; };

/** Whether what was noted still stands: the same words and strokes, laid out in the same room. */
export const stillHolds = (h: Holding | null, editor: HTMLElement, strokes: Stroke[], text: string): boolean =>
  !!h && h.strokes === strokes && h.text === text && h.width === editor.offsetWidth && h.height === editor.offsetHeight;

/** The marks that lie on words, each with the line it lies on and where that line stands. */
export function holdMarks(editor: HTMLElement, strokes: Stroke[], text: string): Holding {
  const out: Holding = { text, strokes, width: editor.offsetWidth, height: editor.offsetHeight, marks: [] };
  const sheet = editor.closest<HTMLElement>('.wz-ink-sheet'), rows = editor.getElementsByClassName('wz-row') as HTMLCollectionOf<HTMLElement>;
  if (!sheet || !rows.length) return out;
  const frame = sheet.getBoundingClientRect(), W = frame.width;
  if (!W) return out;
  const seen: DOMRect[] = [], rectOf = (i: number): DOMRect => (seen[i] ??= rows[i]!.getBoundingClientRect());
  const range = document.createRange();
  const rowUnder = (box: Box): number => {
    // the first row that reaches down to it (rows stand in order; a hidden one is passed over)
    let lo = 0, hi = rows.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      let j = mid;
      while (j >= lo && !rectOf(j).height) j -= 1;
      if (j < lo || rectOf(j).bottom < box.y0 - 10) lo = mid + 1; else hi = j;
    }
    for (let i = lo; i < rows.length; i += 1) {
      const r = rectOf(i);
      if (!r.height) continue;
      if (r.top > box.y1) break;
      if (!rows[i]!.textContent?.trim()) continue;
      range.selectNodeContents(rows[i]!);
      // on a line's letters, or just under them (an underline): enough of it to mean that line, not a nick of the one above
      for (const t of range.getClientRects()) {
        if (t.width <= 0 || t.right < box.x0 || t.left > box.x1) continue;
        if (Math.min(t.bottom + 6, box.y1) - Math.max(t.top, box.y0) >= Math.min(t.height * 0.4, (box.y1 - box.y0) * 0.5)) return i;
      }
    }
    return -1;
  };
  for (const m of marksIn(strokes)) {
    if (m.of.some((k) => drawing.has(strokes[k]!))) continue;
    const i = rowUnder({ x0: frame.left + m.box.x0 * W, y0: frame.top + m.box.y0 * W, x1: frame.left + m.box.x1 * W, y1: frame.top + m.box.y1 * W });
    const at = i < 0 ? -1 : lineStart(text, i), end = i < 0 ? -1 : text.indexOf('\n', at), len = (end < 0 ? text.length : end) - at;
    const was = m.of.map((k) => lost.get(strokes[k]!)).find((w) => w !== undefined);
    if (was !== undefined) {
      if (i < 0 || text.slice(at, at + len) !== was) continue;
      m.of.forEach((k) => lost.delete(strokes[k]!));
    }
    if (i < 0) { if (!m.of.some((k) => belongs.has(strokes[k]!))) m.of.forEach((k) => drawing.add(strokes[k]!)); continue; }
    m.of.forEach((k) => belongs.add(strokes[k]!));
    out.marks.push({ of: m.of, at, len, top: (rectOf(i).top - frame.top) / W });
  }
  return out;
}

/** The strokes with each held mark moved as far as its line moved; null where none did. */
export function followMarks(editor: HTMLElement, was: Holding, after: string): Stroke[] | null {
  const before = was.text;
  const sheet = editor.closest<HTMLElement>('.wz-ink-sheet'), rows = editor.getElementsByClassName('wz-row') as HTMLCollectionOf<HTMLElement>;
  if (!was.marks.length || !sheet || before === after) return null;
  const frame = sheet.getBoundingClientRect(), W = frame.width;
  const tall = (parseFloat(getComputedStyle(editor).lineHeight) || 0) * (editor.offsetWidth ? editor.getBoundingClientRect().width / editor.offsetWidth : 1) / (W || 1);
  if (!W || tall <= 0) return null;
  // where her words changed: what stands before it is where it was, what stands after it moved by the difference
  const most = Math.min(before.length, after.length);
  let p = 0;
  while (p + 512 <= most && before.slice(p, p + 512) === after.slice(p, p + 512)) p += 512;
  while (p < most && before[p] === after[p]) p += 1;
  let s = 0;
  while (s + 512 <= most - p && before.slice(before.length - s - 512, before.length - s) === after.slice(after.length - s - 512, after.length - s)) s += 512;
  while (s < most - p && before[before.length - 1 - s] === after[after.length - 1 - s]) s += 1;
  const oldEnd = before.length - s, shift = after.length - before.length;
  let next = was.strokes;
  const went = new Map<number[], number>();
  for (const h of was.marks) {
    let at = h.at;
    if (at >= oldEnd) at += shift;
    else if (at > p || (at >= p && oldEnd >= at + h.len)) { h.of.forEach((k) => lost.set(was.strokes[k]!, before.slice(h.at, h.at + h.len))); continue; }   // her words under it were taken out
    const row = rows[lineOfOffset(after, at)];
    if (!row) continue;
    const dy = Math.round(((row.getBoundingClientRect().top - frame.top) / W - h.top) / tall) * tall;
    if (!dy) continue;
    next = translateGroup(next, h.of, 0, dy);
    went.set(h.of, dy);
  }
  if (next === was.strokes) return null;
  went.forEach((_dy, of) => of.forEach((k) => belongs.add(next[k]!)));
  // the same marks in new places: no need to work out again which strokes make each
  made.set(next, marksIn(was.strokes).map((m) => { const dy = went.get(m.of); return dy ? { of: m.of, box: { ...m.box, y0: m.box.y0 + dy, y1: m.box.y1 + dy } } : m; }));
  return next;
}
