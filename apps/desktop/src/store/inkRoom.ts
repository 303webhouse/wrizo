// ENTER TAKES HER UNDER HER DRAWING (Fable, Dec 26, 3:30): at the very end of her words, with a drawing standing wholly below her last line, her own Enter begins the next line under the drawing,
// as many line breaks as clear it, in one step. Nothing moves when she finishes drawing, and nothing is ever put in by itself. A drawing beside her words, or one she has begun to write over, changes
// nothing. Read only at that key; nothing is saved but her line breaks.
import type { Stroke } from '../types';
import { readFigures } from './figures';

interface Box { x0: number; y0: number; x1: number; y1: number }
const meet = (a: Box, b: Box): boolean => a.x0 <= b.x1 && b.x0 <= a.x1 && a.y0 <= b.y1 && b.y0 <= a.y1;
const both = (a: Box, b: Box): Box => ({ x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) });
const PAD = 0.008, SLACK = 0.004, ERASER = 18;   // in widths of her page; the eraser's own width in px where a stroke carries none

/** The points of a stroke no later rub of hers has taken. */
function standing(strokes: readonly Stroke[], i: number, width: number): Stroke['points'] {
  let left = strokes[i].points;
  for (let j = i + 1; j < strokes.length && left.length; j += 1) {
    const rub = strokes[j];
    if (!rub.eraser) continue;
    const r = (((rub as { size?: unknown }).size as number) || ERASER) / 2 / width;
    left = left.filter((p) => !rub.points.some((q) => Math.abs(p.x - q.x) <= r && Math.abs(p.y - q.y) <= r));
  }
  return left;
}

/**
 * How far down the drawing that stands wholly below `bottom` reaches, in widths of her page (`width` px wide); null where nothing does. A drawing is strokes that touch: one that reaches up into her
 * words is not below them, and one wholly outside her words' column (`left` to `right`) is beside them.
 */
export function drawingBelow(strokes: readonly Stroke[], width: number, left: number, right: number, bottom: number): number | null {
  let drawings: Box[] = [];
  strokes.forEach((s, i) => {
    if (s.eraser) return;
    const points = standing(strokes, i, width);
    if (!points.length) return;
    let one: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    for (const p of points) one = both(one, { x0: p.x - PAD, y0: p.y - PAD, x1: p.x + PAD, y1: p.y + PAD });
    for (let grew = true; grew;) {
      grew = false;
      drawings = drawings.filter((d) => { if (!meet(d, one)) return true; one = both(one, d); grew = true; return false; });
    }
    drawings.push(one);
  });
  let low: number | null = null;
  for (const d of drawings) if (d.y0 + PAD >= bottom - SLACK && d.x1 > left && d.x0 < right) low = Math.max(low ?? 0, d.y1 - PAD);
  return low;
}

/** The foot of her last words as they are seen: a table's or a chart's closing fence is a row of no height. */
function shown(rows: readonly HTMLElement[], last: number): DOMRect {
  let k = last;
  while (k > 0 && !rows[k].getBoundingClientRect().height) k -= 1;
  return rows[k].getBoundingClientRect();
}

/** A figure just made at the end of her words (a Table, a Chart, a Picture) goes under the drawing that stands below them, by Enter's rule (Fable, Dec 26, 5:21). One step with the figure: Ctrl+Z takes both. */
export function figureUnderDrawing(editor: HTMLElement, strokes: readonly Stroke[], before: string, after: { text: string; caret: number }): { text: string; caret: number } {
  if (!strokes.length) return after;
  const figures = readFigures(after.text);
  if (figures.length <= readFigures(before).length) return after;
  const made = figures[figures.length - 1], head = after.text.slice(0, made.start);
  if (after.text.slice(made.end).trim() || head.trimEnd() !== before.trimEnd()) return after;   // not at the end of her words
  const sheet = editor.closest<HTMLElement>('.wz-ink-sheet'), rows = Array.from(editor.querySelectorAll<HTMLElement>('.wz-row')), lines = before.split('\n');
  if (!sheet || rows.length < lines.length || lines.some((l) => /^\s*\[\^[^\]]+\]:/.test(l))) return after;
  let last = lines.length - 1;
  while (last >= 0 && !lines[last].trim()) last -= 1;
  if (last < 0) return after;
  // (the grey box where a new chart will stand is no word of hers: it is set aside while her words are measured)
  const ghosts = Array.from(editor.querySelectorAll<HTMLElement>('[data-chart-ghost]'), (g) => [g, g.getAttribute('data-chart-ghost') ?? ''] as const);
  ghosts.forEach(([g]) => g.removeAttribute('data-chart-ghost'));
  const frame = sheet.getBoundingClientRect(), column = editor.getBoundingClientRect(), words = shown(rows, last);
  ghosts.forEach(([g, said]) => g.setAttribute('data-chart-ghost', said));
  const tall = (parseFloat(getComputedStyle(editor).lineHeight) || 0) * (editor.offsetHeight ? column.height / editor.offsetHeight : 1);
  if (!frame.width || tall <= 0) return after;
  const low = drawingBelow(strokes, frame.width, (column.left - frame.left) / frame.width, (column.right - frame.left) / frame.width, (words.bottom - frame.top) / frame.width);
  if (low === null) return after;
  // the first line that starts under the drawing, and the line the figure was put on
  const clear = last + 1 + Math.ceil((frame.top + low * frame.width + 4 - words.bottom) / tall), extra = Math.min(clear - (head.split('\n').length - 1), 200);
  if (!(extra > 0)) return after;
  return { text: head + '\n'.repeat(extra) + after.text.slice(made.start), caret: after.caret >= made.start ? after.caret + extra : after.caret };
}

/** How many line breaks Enter puts in, to clear the drawing below her words: 0 where an ordinary Enter is right. `caret` is the end of her words (only blank lines may stand after it). */
export function breaksUnderDrawing(editor: HTMLElement, strokes: readonly Stroke[], text: string, caret: number): number {
  if (!strokes.length || text.slice(caret).trim()) return 0;
  const sheet = editor.closest<HTMLElement>('.wz-ink-sheet');
  const rows = Array.from(editor.querySelectorAll<HTMLElement>('.wz-row'));
  const lines = text.split('\n');
  if (!sheet || rows.length < lines.length || lines.some((l) => /^\s*\[\^[^\]]+\]:/.test(l))) return 0;   // (a page with note texts keeps them last: left as it is)
  let last = lines.length - 1;
  while (last >= 0 && !lines[last].trim()) last -= 1;
  if (last < 0) return 0;
  const here = text.slice(0, caret).split('\n').length - 1;
  const frame = sheet.getBoundingClientRect(), column = editor.getBoundingClientRect(), words = shown(rows, last), line = rows[here].getBoundingClientRect();
  if (!frame.width || !words.height) return 0;
  // one line's height as it is seen (a zoomed page draws it larger than its style says)
  const seen = rows[here].offsetHeight ? line.height / rows[here].offsetHeight : 1;
  const tall = (parseFloat(getComputedStyle(rows[here]).lineHeight) || rows[here].offsetHeight) * seen;
  const low = drawingBelow(strokes, frame.width, (column.left - frame.left) / frame.width, (column.right - frame.left) / frame.width, (words.bottom - frame.top) / frame.width);
  if (low === null || tall <= 0) return 0;
  // the new line's top clears the drawing's foot by a few dots
  const need = Math.ceil((frame.top + low * frame.width + 4 - (line.bottom - tall)) / tall);
  return need > 1 ? Math.min(need, 200) : 0;
}
