// THE CHART SHE IS MAKING IN THE FIGURES TAB (Figures tip 4, FIX; figures-build-brief-dec23.md). The rows in the tab's boxes, and the block of words they make. The rows that DRAW are those with a name and a
// plain number ("$", "," and "%" are taken off by themselves). SHE TYPED IT, SO IT IS KEPT (Fable, Dec 24): a row with only one of the two is written on the chart's own line under `half`, with its place among
// her rows - never drawn, numbered, counted, sent or in a file - and stands as a row again when the other is typed. Pure; the tab (reorg/ChartTools.tsx) puts the block on the page through INK's door.
import { colsOf, colsValue, makeChart, readFigures, type Attr, type ChartKind, type Figure } from './figures';

export interface ChartDraft { kind: ChartKind; name: string; number: string; rows: [string, string][]; caption: string; note: string; colour: string | null; /** what else the chart's line holds: the tab writes it back as it stands */ keep?: Attr[] }
const HELD = ['note', 'cols', 'colour', 'half'];
export interface DrawRow { label: string; value: number; text: string }

export const emptyDraft = (): ChartDraft => ({ kind: 'bars', name: '', number: '', rows: [['', ''], ['', ''], ['', ''], ['', '']], caption: '', note: '', colour: null });

/** Her number as she means it, or null while it is not one yet. */
export function cleanNumber(s: string): string | null {
  const v = s.replace(/[,$%\s]/g, '');
  return /^-?\d+(\.\d+)?$/.test(v) ? v : null;
}

/** The rows that are whole: a name and a number. */
export const wholeRows = (rows: readonly [string, string][]): DrawRow[] => rows.flatMap(([n, v]) => {
  const num = cleanNumber(v);
  return n.trim() && num !== null ? [{ label: n.trim(), value: Number(num), text: num }] : [];
});

// her begun rows that do not draw, each as [its place among the begun rows, name, number]
type Half = [number, string, string];
const halfRows = (rows: readonly [string, string][]): Half[] => rows.filter(([n, v]) => n.trim() || v.trim()).flatMap(([n, v], i): Half[] => (n.trim() && cleanNumber(v) !== null ? [] : [[i, n.trim(), v.trim()]]));
const halfOf = (src: string): Half[] => {
  try {
    const list: unknown = JSON.parse(src);
    return Array.isArray(list) ? list.filter((h): h is Half => Array.isArray(h) && Number.isInteger(h[0]) && h[0] >= 0 && typeof h[1] === 'string' && typeof h[2] === 'string').sort((a, b) => a[0] - b[0]) : [];
  } catch { return []; }
};

/** Always one empty row after the last she has begun, and never fewer than four. */
export function withSpare(rows: readonly [string, string][]): [string, string][] {
  const out = rows.map((r) => [r[0], r[1]] as [string, string]);
  while (out.length > 4 && !out[out.length - 1]![0] && !out[out.length - 1]![1] && !out[out.length - 2]![0] && !out[out.length - 2]![1]) out.pop();
  const last = out[out.length - 1];
  if (!last || last[0] || last[1] || out.length < 4) out.push(['', '']);
  while (out.length < 4) out.push(['', '']);
  return out;
}

/** The block of words for this chart, or null while no row is whole (a new chart with only half rows has no block yet to keep them). */
export function chartBlock(d: ChartDraft): string | null {
  const attrs: Attr[] = [];
  if (d.note.trim()) attrs.push(['note', d.note.trim()]);
  if (d.name.trim() || d.number.trim()) attrs.push(['cols', colsValue(d.name.trim(), d.number.trim())]);
  if (d.colour) attrs.push(['colour', d.colour]);
  const half = halfRows(d.rows);
  if (half.length) attrs.push(['half', JSON.stringify(half)]);
  attrs.push(...(d.keep ?? []));
  return makeChart(d.kind, wholeRows(d.rows), d.caption, attrs);
}

const attr = (f: Figure, k: string): string => f.attrs.find(([x]) => x === k)?.[1] ?? '';

/** A chart on the page, as the tab's boxes hold it. */
export function draftOf(f: Figure): ChartDraft {
  const rows = ((f.rows ?? []) as DrawRow[]).map((r) => [r.label, r.text] as [string, string]);
  for (const [at, n, v] of halfOf(attr(f, 'half'))) rows.splice(Math.min(at, rows.length), 0, [n, v]);
  const cols = colsOf(f);
  return { kind: f.chart ?? 'bars', name: cols?.[0] ?? '', number: cols?.[1] ?? '', rows: withSpare(rows), caption: f.caption, note: attr(f, 'note'), colour: attr(f, 'colour') || null, keep: f.attrs.filter(([k]) => !HELD.includes(k)) };
}

export const chartsIn = (text: string): Figure[] => readFigures(text).filter((f) => f.kind === 'chart');
