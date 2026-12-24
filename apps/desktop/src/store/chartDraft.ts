// THE CHART SHE IS MAKING IN THE FIGURES TAB (Figures tip 4, FIX; figures-build-brief-dec23.md). The rows in the tab's boxes, and the block of words they make. A half-typed row is held here and never reaches the
// page: the block holds only rows with a name and a plain number ("$", "," and "%" are taken off by themselves). Pure; the tab (reorg/ChartTools.tsx) puts the block on the page through INK's door.
import { colsOf, colsValue, makeChart, readFigures, type Attr, type ChartKind, type Figure } from './figures';

export interface ChartDraft { kind: ChartKind; name: string; number: string; rows: [string, string][]; caption: string; note: string; colour: string | null }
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

/** Always one empty row after the last she has begun, and never fewer than four. */
export function withSpare(rows: readonly [string, string][]): [string, string][] {
  const out = rows.map((r) => [r[0], r[1]] as [string, string]);
  while (out.length > 4 && !out[out.length - 1]![0] && !out[out.length - 1]![1] && !out[out.length - 2]![0] && !out[out.length - 2]![1]) out.pop();
  const last = out[out.length - 1];
  if (!last || last[0] || last[1] || out.length < 4) out.push(['', '']);
  while (out.length < 4) out.push(['', '']);
  return out;
}

/** The block of words for this chart, or null while no row is whole. */
export function chartBlock(d: ChartDraft): string | null {
  const attrs: Attr[] = [];
  if (d.note.trim()) attrs.push(['note', d.note.trim()]);
  if (d.name.trim() || d.number.trim()) attrs.push(['cols', colsValue(d.name.trim(), d.number.trim())]);
  if (d.colour) attrs.push(['colour', d.colour]);
  return makeChart(d.kind, wholeRows(d.rows), d.caption, attrs);
}

const attr = (f: Figure, k: string): string => f.attrs.find(([x]) => x === k)?.[1] ?? '';

/** A chart on the page, as the tab's boxes hold it. */
export function draftOf(f: Figure): ChartDraft {
  const rows = ((f.rows ?? []) as DrawRow[]).map((r) => [r.label, r.text] as [string, string]);
  const cols = colsOf(f);
  return { kind: f.chart ?? 'bars', name: cols?.[0] ?? '', number: cols?.[1] ?? '', rows: withSpare(rows), caption: f.caption, note: attr(f, 'note'), colour: attr(f, 'colour') || null };
}

export const chartsIn = (text: string): Figure[] => readFigures(text).filter((f) => f.kind === 'chart');
