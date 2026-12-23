// THE CHART DRAWER (Figures tip 0; figures-build-brief-dec23.md, sections 1 and 2). Rows in, a drawing out, four kinds, for her page, for print and for Word's image. It reads no page, writes
// nothing and nothing reads it yet. The drawings it follows are the Wrizors' third set (sheets 16 and 17), in colour (Nick's F1). Her words are only ever text; her numbers are never changed. [chartDraw §1]
//   ZERO    a chart is measured from zero; a number below it hangs below the zero line
//   LABELS  the highest and the lowest carry their number (all do when there are six or fewer); names too long for their bar lay the bars on their side, each numbered
//   COLOUR  bars, a line and dots are the first colour; a pie takes the eight in order, never shuffled and never round again; her words are in the page's own ink
//   PIE     more than eight slices, a number below zero, or nothing but zero: no pie (the drawing is bars, and `refused` says why)
//   ROOM    where the labels need more height than was asked, the drawing is taller (`height` says how tall); no label stands on another
// the engine's four kinds (store/figures.ts), written here too so this file reads nothing of it; its check holds the two lists together
export type ChartKind = 'bars' | 'line' | 'pie' | 'dots';

export interface ChartRow { label: string; value: number; text?: string }
export interface ChartData { kind: ChartKind; rows: readonly ChartRow[]; xName?: string; yName?: string }
export type ChartTarget = 'light' | 'dark' | 'print' | 'word';
export interface ChartInks { ink: string; soft: string; grid: string; axis: string; paper: string }
export interface ChartSize { width: number; height: number; fontSize: number; target?: ChartTarget; inks?: ChartInks; xName?: string; yName?: string }
export type PieRefusal = 'many' | 'negative' | 'zero';
export interface Drawing { svg: string; width: number; height: number; alt: string; ok: boolean; refused: PieRefusal | null }

/** The eight, in the order a pie takes them (the brief's, run for a colour-blind reader and for white paper; the Wrizors' own drop in here). */
export const CHART_COLOURS: readonly string[] = ['#257DE0', '#F47230', '#00B894', '#F2A600', '#EE7FAC', '#008A17', '#6A4CE2', '#EC4647'];
export const CHART_COLOURS_DARK: readonly string[] = ['#338CED', '#E76624', '#00A888', '#D28E05', '#E24D8B', '#0AAC23', '#9887EF', '#EB6263'];

/** A pie's colours for `count` slices. A pie closes on itself, so its last slice stands beside its first: of three to eight only seven fails (violet beside blue), and takes violet sixth, green seventh. */
export function pieColours(count: number, dark = false): string[] {
  const base = dark ? CHART_COLOURS_DARK : CHART_COLOURS;
  const order = count === 7 ? [0, 1, 2, 3, 4, 6, 5] : [...base.keys()].slice(0, count); /*SEVEN*/ /* mut: const order = [...base.keys()].slice(0, count); */
  return order.map((i) => base[i]!);
}

export const CHART_INKS: Record<ChartTarget, ChartInks> = {
  light: { ink: '#1B1E21', soft: '#5E6871', grid: '#DDE1E5', axis: '#8A949D', paper: '#FBFBFA' },
  dark: { ink: '#E6E9EC', soft: '#A3ABB3', grid: '#2E343A', axis: '#6B747D', paper: '#161A1D' },
  print: { ink: '#1B1E21', soft: '#5E6871', grid: '#DDE1E5', axis: '#8A949D', paper: '#FFFFFF' },
  word: { ink: '#1B1E21', soft: '#5E6871', grid: '#DDE1E5', axis: '#8A949D', paper: '#FFFFFF' },
};

const FONT = "'Source Sans 3 Variable','Source Sans 3','Source Sans Pro',sans-serif";

// how much the real face may run over the estimate
const SPARE = 1.08;

/** A word's width at size `fs`, near enough to lay labels out with no page to measure on. */
export function textWidth(s: string, fs: number): number {
  let w = 0;
  for (const c of s) w += 'iljtfr.,’\'| '.includes(c) ? 0.3 : 'MWmw'.includes(c) ? 0.78 : c.charCodeAt(0) > 0x2e7f ? 1 : c !== c.toLowerCase() ? 0.6 : 0.5;
  return w * fs;
}

const clean = (s: string): string => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '').replace(/\s+/g, ' ').trim();
const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); /*ESC*/ /* mut: const esc = (s: string): string => s; */
const f = (v: number): string => (Math.round(v * 100) / 100).toString();

// a number below zero wears a true minus, never a hyphen
const MINUS = '−';

/** A number set off in thousands, with the decimals she typed (or the ones it has). */
export function formatValue(value: number, text?: string): string {
  const typed = text && /^-?\d+(\.\d+)?$/.test(text) ? (text.split('.')[1]?.length ?? 0) : null;
  const places = Math.min(6, typed ?? (Number.isInteger(value) ? 0 : Math.max(1, (String(value).split('.')[1]?.length ?? 2))));
  const [whole, part] = Math.abs(value).toFixed(places).split('.');
  const set = whole!.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (value < 0 ? MINUS : '') + set + (part ? '.' + part : '');
}

/** Why these rows make no pie, or null. */
export function pieRefusal(rows: readonly ChartRow[]): PieRefusal | null {
  if (rows.some((r) => r.value < 0)) return 'negative';
  const n = rows.filter((r) => r.value > 0).length;
  if (n === 0) return 'zero';
  return n > 8 ? 'many' : null; /*NINE*/ /* mut: return n > 9 ? 'many' : null; */
}

// the scale's top and step for a largest magnitude: 142 reads 0, 50, 100, 150
function nice(m: number): [number, number] {
  if (!(m > 0)) return [1, 1];
  const p = 10 ** Math.floor(Math.log10(m));
  const tops = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10], steps = [0.25, 0.5, 0.5, 0.5, 1, 1, 1, 2, 2, 2];
  const i = tops.findIndex((t) => m / p <= t + 1e-9);
  return [tops[i]! * p, steps[i]! * p];
}

// her name in at most `max` lines no wider than `width`; a word longer than the line, and whatever will not fit, ends in an ellipsis
function wrap(name: string, width: number, fs: number, max: number): string[] {
  const wide = (s: string) => textWidth(s, fs) * SPARE;
  const cut = (s: string): string => {
    let t = s;
    while (t.length > 1 && wide(t + '…') > width) t = t.slice(0, -1);
    return t.trimEnd() + '…';
  };
  const lines: string[] = [];
  let line = '';
  const words = name.split(' ');
  for (let i = 0; i < words.length; i++) {
    const next = line ? `${line} ${words[i]}` : words[i]!;
    if (wide(next) <= width) { line = next; continue; }
    if (line) { lines.push(line); line = ''; }
    if (lines.length === max) { lines[max - 1] = cut(`${lines[max - 1]} ${words.slice(i).join(' ')}`); return lines; }
    line = wide(words[i]!) <= width ? words[i]! : cut(words[i]!);
  }
  if (line) lines.push(line);
  if (lines.length > max) { lines.length = max; lines[max - 1] = cut(`${lines[max - 1]} ${line}`); }
  return lines;
}

interface Pen { inks: ChartInks; fs: number }
type TextOpts = { anchor?: 'start' | 'middle' | 'end'; weight?: number; soft?: boolean; halo?: boolean; data?: string; extra?: string };
function text(pen: Pen, x: number, y: number, words: string, o: TextOpts = {}): string {
  const halo = o.halo ? ` stroke="${pen.inks.paper}" stroke-width="${f(pen.fs * 0.34)}" stroke-linejoin="round" paint-order="stroke"` : '';
  return `<text x="${f(x)}" y="${f(y)}" font-family="${FONT}" font-size="${f(pen.fs)}" font-weight="${o.weight ?? 400}" fill="${o.soft ? pen.inks.soft : pen.inks.ink}" text-anchor="${o.anchor ?? 'start'}"${halo}${o.data ? ' ' + o.data : ''}>${esc(words)}${o.extra ?? ''}</text>`;
}
const hline = (x0: number, x1: number, y: number, colour: string, w = 1) => `<path d="M${f(x0)} ${f(y)}H${f(x1)}" stroke="${colour}" stroke-width="${w}"/>`;
const vline = (x: number, y0: number, y1: number, colour: string, w = 1) => `<path d="M${f(x)} ${f(y0)}V${f(y1)}" stroke="${colour}" stroke-width="${w}"/>`;
const bar = (x: number, y: number, w: number, h: number, colour: string) => `<rect data-mark="" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${colour}"/>`;
const turned = (pen: Pen, x: number, y: number, words: string) => `<g transform="translate(${f(x)} ${f(y)}) rotate(-90)">${text(pen, 0, 0, words, { anchor: 'middle', weight: 600, data: 'data-turned=""' })}</g>`;

// which rows carry their number: all of six or fewer, else the first highest and the first lowest
function named(rows: readonly ChartRow[]): Set<number> {
  if (rows.length <= 6) return new Set(rows.map((_, i) => i));
  const v = rows.map((r) => r.value);
  return new Set([v.indexOf(Math.max(...v)), v.indexOf(Math.min(...v))]);
}
// the scale that holds zero and every number
function scaleOf(rows: readonly ChartRow[]): { lo: number; hi: number; step: number } {
  const max = Math.max(0, ...rows.map((r) => r.value)), min = Math.min(0, ...rows.map((r) => r.value));
  const [big, step] = nice(Math.max(max, -min));
  const up = (m: number) => (m > 0 ? Math.min(big, Math.ceil(m / step - 1e-9) * step) : 0);
  return { hi: max > 0 || min === 0 ? (max > 0 ? up(max) : big) : 0, lo: min < 0 ? -up(-min) : 0, step }; /*ZERO*/ /* mut: return { hi: big, lo: Math.min(...rows.map((r) => r.value)) * 0.8, step }; */
}

interface Frame { body: string; height: number }

function upright(pen: Pen, rows: readonly ChartRow[], w: number, h: number, c: string, xName: string, yName: string): Frame {
  const fs = pen.fs;
  if (Math.max(...rows.map((r) => textWidth(r.label, fs))) > Math.min(((w - 60) / rows.length) * 0.92, fs * 5.5)) return sideways(pen, rows, w, h, c, xName, yName);
  const few = rows.length <= 6;
  const { lo, hi, step } = scaleOf(rows);
  const L = few ? (yName ? fs * 1.6 : 0) : Math.max(textWidth(formatValue(hi), fs), textWidth(formatValue(lo), fs)) + fs * (yName ? 2.5 : 0.9);
  const under = lo < 0 ? fs * 1.2 : 0;
  const B = fs * (xName ? 3.3 : 1.8) + under, t0 = fs * 1.4, ph = h - B - t0, pw = w - L;
  const y = (v: number) => t0 + (ph * (hi - v)) / (hi - lo || 1);
  let o = '';
  if (!few) for (let v = lo; v <= hi + 1e-9; v += step) {
    if (Math.abs(v) > 1e-9) o += hline(L, w, y(v), pen.inks.grid);
    o += text(pen, L - fs * 0.55, y(v) + fs * 0.34, formatValue(Math.round(v * 1e6) / 1e6), { anchor: 'end', soft: true });
  }
  const s = pw / rows.length, bw = Math.min(s * 0.56, fs * 1.75), lab = named(rows);
  rows.forEach((r, i) => {
    const c0 = L + s * (i + 0.5);
    o += bar(c0 - bw / 2, y(Math.max(r.value, 0)), bw, Math.abs(y(r.value) - y(0)), c) + text(pen, c0, h - fs * (xName ? 1.95 : 0.45), r.label, { anchor: 'middle', soft: true });
    if (lab.has(i)) o += text(pen, c0, r.value < 0 ? y(r.value) + fs * 1.1 : y(r.value) - fs * 0.42, formatValue(r.value, r.text), { anchor: 'middle', weight: 600, halo: true, data: 'data-value=""' });
  });
  o += hline(L, w, y(0), pen.inks.axis, 1.2);
  if (xName) o += text(pen, L + pw / 2, h - fs * 0.25, xName, { anchor: 'middle', weight: 600 });
  if (yName) o += turned(pen, fs * 0.9, t0 + ph / 2, yName);
  return { body: o, height: h };
}

// long names stand to the left of their bars, and every bar carries its number, so no scale is needed
function sideways(pen: Pen, rows: readonly ChartRow[], w: number, h: number, c: string, xName: string, yName: string): Frame {
  const fs = pen.fs;
  const room = Math.min(Math.max(...rows.map((r) => textWidth(r.label, fs))) * SPARE, w * 0.45);
  const names = rows.map((r) => wrap(r.label, room, fs, 2));
  const tall = names.some((n) => n.length > 1);
  const hd = yName ? fs * 1.7 : 0, foot = xName ? fs * 1.9 : 2;
  const s = Math.max(tall ? fs * 2.7 : fs * 1.6, Math.min((h - hd - foot) / rows.length, fs * 2.7));
  const max = Math.max(0, ...rows.map((r) => r.value)), min = Math.min(0, ...rows.map((r) => r.value));
  const widest = Math.max(...rows.map((r) => textWidth(formatValue(r.value, r.text), fs) * 1.08));
  const L = room + fs, left = L + (min < 0 ? widest + fs * 0.6 : 0), pw = Math.max(fs, w - left - widest - fs * 0.8);
  const X = (v: number) => left + (pw * (v - min)) / (max - min || 1);
  let o = yName ? text(pen, L, fs * 0.95, yName, { weight: 600 }) : '';
  rows.forEach((r, i) => {
    const y = hd + s * (i + 0.5), b = Math.min(s * 0.56, fs * 1.35), n = names[i]!;
    n.forEach((line, k) => { o += text(pen, L - fs * 0.8, y + fs * 0.34 + (k - (n.length - 1) / 2) * fs * 1.2, line, { anchor: 'end' }); });
    o += bar(Math.min(X(0), X(r.value)), y - b / 2, Math.abs(X(r.value) - X(0)), b, c);
    o += text(pen, r.value < 0 ? X(r.value) - fs * 0.4 : X(r.value) + fs * 0.5, y + fs * 0.34, formatValue(r.value, r.text), { anchor: r.value < 0 ? 'end' : 'start', weight: 600, data: 'data-value=""' });
  });
  const end = hd + s * rows.length;
  o += vline(X(0), hd, end, pen.inks.axis, 1.2);
  if (xName) o += text(pen, left + pw / 2, end + fs * 1.45, xName, { anchor: 'middle', weight: 600 });
  return { body: o, height: end + foot };
}

function path(pen: Pen, rows: readonly ChartRow[], w: number, h: number, c: string, xName: string, yName: string): Frame {
  const fs = pen.fs;
  const { lo, hi, step } = scaleOf(rows);
  const L = Math.max(textWidth(formatValue(hi), fs), textWidth(formatValue(lo), fs)) + fs * (yName ? 2.5 : 0.9);
  const B = fs * (xName ? 3.3 : 1.8), t0 = fs * 1.6, ph = h - B - t0, pw = w - L;
  const y = (v: number) => t0 + (ph * (hi - v)) / (hi - lo || 1);
  let o = '';
  for (let v = lo; v <= hi + 1e-9; v += step) {
    if (Math.abs(v) > 1e-9) o += hline(L, w, y(v), pen.inks.grid);
    o += text(pen, L - fs * 0.55, y(v) + fs * 0.34, formatValue(Math.round(v * 1e6) / 1e6), { anchor: 'end', soft: true });
  }
  const s = pw / rows.length;
  const P = rows.map((r, i) => [L + s * (i + 0.5), y(r.value)] as const);
  o += hline(L, w, y(0), pen.inks.axis, 1.2);
  o += `<path data-mark="" d="M${P.map(([a, b]) => `${f(a)} ${f(b)}`).join('L')}" fill="none" stroke="${c}" stroke-width="${f(Math.max(1.6, fs * 0.14))}" stroke-linejoin="round"/>`;
  // the names under the line: every one where they fit, else every k-th
  const every = Math.max(1, Math.ceil((Math.max(...rows.map((r) => textWidth(r.label, fs))) + fs * 0.6) / s));
  const lab = named(rows), low = Math.min(...rows.map((r) => r.value));
  rows.forEach((r, i) => {
    const [a, b] = P[i]!;
    if (i % every === 0) {
      const half = textWidth(r.label, fs) / 2;
      if (a + half <= w) o += text(pen, a, h - fs * (xName ? 1.95 : 0.45), r.label, { anchor: 'middle', soft: true });
    }
    if (lab.has(i)) {
      const words = formatValue(r.value, r.text), half = (textWidth(words, fs) * 1.08) / 2;
      const below = rows.length > 6 && r.value === low && b + fs * 2 < y(Math.max(lo, 0));
      o += `<circle cx="${f(a)}" cy="${f(b)}" r="${f(fs * 0.42)}" fill="${pen.inks.paper}"/><circle data-mark="" cx="${f(a)}" cy="${f(b)}" r="${f(fs * 0.29)}" fill="${c}"/>`;
      o += text(pen, Math.min(Math.max(a, L + half), w - half), below ? b + fs * 1.5 : b - fs * 0.65, words, { anchor: 'middle', weight: 600, halo: true, data: 'data-value=""' });
    }
  });
  if (xName) o += text(pen, L + pw / 2, h - fs * 0.25, xName, { anchor: 'middle', weight: 600 });
  if (yName) o += turned(pen, fs * 0.9, t0 + ph / 2, yName);
  return { body: o, height: h };
}

function dotted(pen: Pen, rows: readonly ChartRow[], w: number, h: number, c: string, _xName: string, yName: string): Frame {
  const fs = pen.fs;
  const { lo, hi, step } = scaleOf(rows);
  const room = Math.min(Math.max(...rows.map((r) => textWidth(r.label, fs))) * SPARE, w * 0.45);
  const names = rows.map((r) => wrap(r.label, room, fs, 2));
  const tall = names.some((n) => n.length > 1);
  const L = room + fs * 1.3, B = fs * (yName ? 3.3 : 1.8);
  const s = Math.max(tall ? fs * 2.5 : fs * 1.5, Math.min((h - B) / rows.length, fs * 1.95)), ph = s * rows.length;
  const widest = Math.max(...rows.map((r) => textWidth(formatValue(r.value, r.text), fs) * 1.08));
  const pw = Math.max(fs, w - L - widest - fs * 0.9);
  const X = (v: number) => L + (pw * (v - lo)) / (hi - lo || 1);
  let o = '';
  for (let v = lo; v <= hi + 1e-9; v += step) {
    const zero = Math.abs(v) < 1e-9;
    o += vline(X(v), 0, ph, zero ? pen.inks.axis : pen.inks.grid, zero ? 1.2 : 1);
    o += text(pen, X(v), ph + fs * 1.35, formatValue(Math.round(v * 1e6) / 1e6), { anchor: 'middle', soft: true });
  }
  const lab = named(rows);
  rows.forEach((r, i) => {
    const y = s * (i + 0.5), n = names[i]!;
    n.forEach((line, k) => { o += text(pen, L - fs * 0.9, y + fs * 0.34 + (k - (n.length - 1) / 2) * fs * 1.2, line, { anchor: 'end' }); });
    o += `<circle cx="${f(X(r.value))}" cy="${f(y)}" r="${f(fs * 0.5)}" fill="${pen.inks.paper}"/><circle data-mark="" cx="${f(X(r.value))}" cy="${f(y)}" r="${f(fs * 0.36)}" fill="${c}"/>`;
    if (lab.has(i)) o += text(pen, X(r.value) + fs * 0.85, y + fs * 0.34, formatValue(r.value, r.text), { weight: 600, halo: true, data: 'data-value=""' });
  });
  if (yName) o += text(pen, L + pw / 2, ph + fs * 2.95, yName, { anchor: 'middle', weight: 600 });
  return { body: o, height: ph + B };
}

/** Whole percents that add to 100: each takes its whole part, and the largest remainders take what is left. */
export function percents(values: readonly number[]): number[] {
  const total = values.reduce((s, v) => s + v, 0);
  if (!(total > 0)) return values.map(() => 0);
  const raw = values.map((v) => (v / total) * 100);
  const out = raw.map(Math.floor);
  let left = 100 - out.reduce((s, v) => s + v, 0);
  for (const i of raw.map((_, i) => i).sort((a, b) => raw[b]! - out[b]! - (raw[a]! - out[a]!) || a - b)) { if (left <= 0) break; out[i]! += 1; left -= 1; }
  return out; /*SUM*/ /* mut: return raw.map(Math.round); */
}

// labels of one side, top to bottom: pushed down off one another, then back up off the foot
function part(side: { y: number; tall: number }[], height: number): void {
  side.sort((a, b) => a.y - b.y);
  let floor = 0;
  for (const s of side) { s.y = Math.max(s.y, floor + s.tall / 2); floor = s.y + s.tall / 2; }
  let ceil = height;
  for (let i = side.length - 1; i >= 0; i--) { const s = side[i]!; s.y = Math.min(s.y, ceil - s.tall / 2); ceil = s.y - s.tall / 2; }
}

function round(pen: Pen,rows: readonly ChartRow[], w: number, h: number, colours: readonly string[], edge: string): Frame {
  const fs = pen.fs, row = fs * 1.25;
  const total = rows.reduce((s, r) => s + r.value, 0);
  const pct = percents(rows.map((r) => r.value)).map((p, i) => (p === 0 && rows[i]!.value > 0 ? '<1%' : `${p}%`));
  const want = Math.max(...rows.map((r, i) => textWidth(`${r.label} ${pct[i]}`, fs) * SPARE));
  const R = Math.min(h / 2 - fs * 1.7, w * 0.28, Math.max((w / 2 - fs * 1.6 - Math.min(want, w * 0.32)) / 1.12, fs * 3));
  const room = Math.max(fs * 3, w / 2 - R * 1.12 - fs * 1.6);
  const cx = w / 2;
  // each slice's label: her name in up to three lines, the percent after the last (or under it)
  let turn = 0;
  const slices = rows.map((r, i) => {
    const from = turn, to = turn + r.value / total;
    turn = to;
    const lines = wrap(r.label, room, fs, 3);
    const last = lines[lines.length - 1]!;
    const beside = textWidth(last + ' ', fs) + textWidth(pct[i]!, fs) * 1.08 <= room;
    const mid = (from + to) * Math.PI;
    return { i, from, to, mid, right: Math.sin(mid) >= 0, lines, beside, tall: (lines.length + (beside ? 0 : 1)) * row, y: 0 };
  });
  // the labels keep their side, stand as near their slice as they can, and never on one another
  const sides = [slices.filter((s) => s.right), slices.filter((s) => !s.right)];
  const height = Math.max(h, ...sides.map((side) => side.reduce((sum, s) => sum + s.tall, 0) + row));
  const cy = height / 2;
  for (const side of sides) {
    side.forEach((s) => { s.y = cy - Math.cos(s.mid) * R * 1.12; });
    part(side, height); /*PART*/ /* mut: ; */
  }
  const at = (t: number, r: number) => [cx + r * Math.sin(t), cy - r * Math.cos(t)] as const;
  let o = '';
  const stroke = f(Math.max(1.4, fs * 0.16));
  for (const s of [...slices].sort((a, b) => a.i - b.i)) {
    const colour = colours[s.i]!;
    if (rows.length === 1) o += `<circle data-mark="" cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" fill="${colour}" stroke="${edge}" stroke-width="${stroke}"/>`;
    else {
      const [x1, y1] = at(s.from * 2 * Math.PI, R), [x2, y2] = at(s.to * 2 * Math.PI, R);
      o += `<path data-mark="" d="M${f(cx)} ${f(cy)}L${f(x1)} ${f(y1)}A${f(R)} ${f(R)} 0 ${s.to - s.from > 0.5 ? 1 : 0} 1 ${f(x2)} ${f(y2)}Z" fill="${colour}" stroke="${edge}" stroke-width="${stroke}" stroke-linejoin="round"/>`;
    }
  }
  for (const s of [...slices].sort((a, b) => a.i - b.i)) {
    const side = s.right ? 1 : -1;
    const [u1, v1] = at(s.mid, R * 1.015);
    const [u2] = at(s.mid, R * 1.12);
    const clear = Math.sqrt(Math.max(0, (R * 1.12) ** 2 - (s.y - cy) ** 2));
    const bend = cx + side * Math.max(Math.abs(u2 - cx), clear), end = bend + side * fs * 0.9;
    o += `<path d="M${f(u1)} ${f(v1)}L${f(bend)} ${f(s.y)}H${f(end)}" fill="none" stroke="${pen.inks.axis}" stroke-width="1"/>`;
    const x = end + side * fs * 0.35, anchor = s.right ? 'start' : 'end';
    const all = s.beside ? s.lines : [...s.lines, ''];
    all.forEach((line, k) => {
      const y = s.y + fs * 0.34 + (k - (all.length - 1) / 2) * row;
      const share = k === all.length - 1 ? `<tspan font-weight="600">${esc(pct[s.i]!)}</tspan>` : '';
      o += text(pen, x, y, share && line ? line + ' ' : line, { anchor, data: `data-slice="${s.i}"`, extra: share });
    });
  }
  return { body: o, height };
}

const KIND_WORD: Record<ChartKind, string> = { bars: 'Bar chart', line: 'Line chart', pie: 'Pie chart', dots: 'Dot chart' };

/** Draw a chart. `size.height` is what was asked; the drawing may be taller (`height`) where its names need the room. */
export function drawChart(data: ChartData, size: ChartSize): Drawing {
  const target = size.target ?? 'light';
  const inks = size.inks ?? CHART_INKS[target];
  const dark = target === 'dark';
  const fs = size.fontSize, w = size.width;
  const xName = clean(data.xName ?? size.xName ?? ''), yName = clean(data.yName ?? size.yName ?? '');
  const rows = data.rows.filter((r) => Number.isFinite(r.value)).map((r) => ({ label: clean(r.label), value: r.value, text: r.text }));
  const refused = data.kind === 'pie' && rows.length ? pieRefusal(rows) : null;
  const kind: ChartKind = refused ? 'bars' : data.kind;
  const colour = (dark ? CHART_COLOURS_DARK : CHART_COLOURS)[0]!;
  const pen: Pen = { inks, fs };
  let frame: Frame = { body: '', height: size.height };
  if (rows.length) {
    if (kind === 'pie') {
      const shown = rows.filter((r) => r.value > 0);
      frame = round(pen, shown, w, size.height, pieColours(shown.length, dark), target === 'print' || target === 'word' ? '#FFFFFF' : inks.paper);
    } else frame = (kind === 'line' ? path : kind === 'dots' ? dotted : upright)(pen, rows, w, size.height, colour, xName, yName);
  }
  const shares = kind === 'pie' ? percents(rows.map((r) => Math.max(0, r.value))) : null;
  const names = yName || xName ? `: ${yName || 'numbers'} by ${xName || 'name'}` : '';
  const alt = `${KIND_WORD[kind]}${names}. ${rows.map((r, i) => `${r.label} ${String(r.text ?? r.value).replace(/^-/, MINUS)}${shares ? ` (${shares[i]}%)` : ''}`).join('; ')}`;
  const height = Math.ceil(frame.height);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${f(w)}" height="${height}" viewBox="0 0 ${f(w)} ${height}" role="img" aria-label="${esc(alt)}">${frame.body}</svg>`;
  return { svg, width: w, height, alt, ok: rows.length > 0, refused };
}
