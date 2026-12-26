// HER MARKS ON A SCREENPLAY, THE PURE PART (Fable, Dec 25, 11:45: "A mark belongs to its words: it moves with the line, splits and joins with it, and goes when its words go; one Undo with the act that took it.
// It holds the line's id and the place in it, in the Page's own store of Marks"). The engine is the prose one (store/marks.ts) run over her script as one text, a line to a line, so `h` stays a place in that
// text; `line` is the line a mark's first word stands on and `col` its place in it. A line moved whole takes its marks with it by its id, with no reading of words. Pure: no store, no DOM.
import { afterEdit, locate, makeMark, revive, SIDE, type Mark, type Placed, type Span, type Stored } from './marks';

export interface Line { id: string; text: string }

export const scriptText = (lines: readonly Line[]): string => lines.map((l) => l.text).join('\n');
const startsOf = (lines: readonly Line[]): number[] => { const out: number[] = []; let n = 0; for (const l of lines) { out.push(n); n += l.text.length + 1; } return out; };
const lineOf = (starts: readonly number[], p: number): number => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= p) lo = mid; else hi = mid - 1; } return lo; };
const live = (m: Stored): m is Mark => !m.gone;

/** A mark as it is kept: its two sides read from the whole script, its line, and its place in that line. The same object back when nothing of it changed. */
function kept(m: Mark, text: string, lines: readonly Line[], starts: readonly number[], at: Span): Mark {
  const i = lineOf(starts, at.start), h = at.start, col = at.start - starts[i], line = lines[i].id;
  const pre = text.slice(Math.max(0, at.start - SIDE), at.start), post = text.slice(at.end, at.end + SIDE);
  return m.pre === pre && m.post === post && m.h === h && m.col === col && m.line === line ? m : { ...m, pre, post, h, col, line };
}

/** Every standing mark with its line and place in it, as it is saved. */
export function onTheirLines(lines: readonly Line[], marks: readonly Stored[], placed: Placed): Stored[] {
  const text = scriptText(lines), starts = startsOf(lines);
  return marks.map((m) => (live(m) && placed[m.id] ? kept(m, text, lines, starts, placed[m.id]!) : m));
}

/** A new mark over `from`..`to` of the whole script (null: nothing but space was chosen). */
export function markOnScript(lines: readonly Line[], from: number, to: number, c: number, id: string, at: string, note?: string): Mark | null {
  const text = scriptText(lines), m = makeMark(text, from, to, c, id, at, note);
  return m ? kept(m, text, lines, startsOf(lines), { start: Math.max(0, Math.min(from, to)), end: Math.min(text.length, Math.max(from, to)) }) : null;
}

/** Where each mark stands now, in the whole script: looked for by its words and their sides, from its line's place first. */
export function placeScript(lines: readonly Line[], marks: readonly Stored[]): Placed {
  const text = scriptText(lines), starts = startsOf(lines), at = new Map(lines.map((l, i) => [l.id, starts[i]]));
  return locate(text, marks.map((m) => (live(m) && typeof m.line === 'string' && at.has(m.line) ? { ...m, h: at.get(m.line)! + (typeof m.col === 'number' ? m.col : 0) } : m)));
}

export interface ScriptStep { marks: Stored[]; placed: Placed; cut: Mark[] }

/** Her marks after her lines went from `before` to `after`. `placed` is where they stood in `before`. */
export function editScript(before: readonly Line[], after: readonly Line[], marks: readonly Stored[], placed: Placed, at: string): ScriptStep {
  const oldText = scriptText(before), newText = scriptText(after);
  const oldStarts = startsOf(before), newStarts = startsOf(after), where = new Map(after.map((l, i) => [l.id, i]));
  // a mark whose lines all stand unchanged, together and in order, goes where they went (a line moved, or written above it): no words are read
  const carried: Placed = {}, rest: Stored[] = [];
  for (const m of marks) {
    const sp = live(m) ? placed[m.id] : null;
    if (!sp) { rest.push(m); continue; }
    const a = lineOf(oldStarts, sp.start), b = lineOf(oldStarts, sp.end - 1), j = where.get(before[a].id);
    let whole = j !== undefined;
    for (let k = 0; whole && k <= b - a; k += 1) whole = after[j! + k]?.id === before[a + k].id && after[j! + k].text === before[a + k].text;
    if (whole) carried[m.id] = { start: newStarts[j!] + sp.start - oldStarts[a], end: newStarts[j!] + sp.end - oldStarts[a] };
    else rest.push(m);
  }
  const done = rest.length ? afterEdit(oldText, newText, rest, placed, at) : { marks: [] as Stored[], placed: {} as Placed, cut: [] as Mark[] };
  const told = new Map(done.marks.map((m) => [m.id, m]));
  const out: Stored[] = [], next: Placed = {};
  for (const m of marks) {
    const sp = carried[m.id];
    if (sp) { next[m.id] = sp; out.push(kept(m as Mark, newText, after, newStarts, sp)); continue; }
    const got = told.get(m.id) ?? m, span = done.placed[m.id] ?? null;
    if (live(got)) next[got.id] = span;
    out.push(live(got) && span ? kept(got, newText, after, newStarts, span) : got);
  }
  return { marks: out, placed: next, cut: done.cut };
}

/** What a cut took comes back with the words (Undo). */
export function reviveScript(lines: readonly Line[], marks: readonly Stored[], cut: readonly Mark[], at: string): { marks: Stored[]; placed: Placed } {
  const text = scriptText(lines), back = revive(text, marks.map((m) => m), cut, at), starts = startsOf(lines);
  return { marks: back.marks.map((m) => (live(m) && back.placed[m.id] ? kept(m, text, lines, starts, back.placed[m.id]!) : m)), placed: back.placed };
}

/** A mark's words line by line, for drawing: each line it covers with the stretch of it. */
export function onLines(lines: readonly Line[], span: Span): { id: string; from: number; to: number }[] {
  const starts = startsOf(lines), out: { id: string; from: number; to: number }[] = [];
  for (let i = lineOf(starts, span.start); i < lines.length && starts[i] < span.end; i += 1) {
    const from = Math.max(0, span.start - starts[i]), to = Math.min(lines[i].text.length, span.end - starts[i]);
    if (to > from) out.push({ id: lines[i].id, from, to });
  }
  return out;
}
