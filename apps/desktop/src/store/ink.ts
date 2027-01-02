// J9 — journal ink rendering. Pure, dependency-free, and isolated: ALL painting
// goes through renderStroke(), so perfect-freehand (or any smoother) can drop in
// here later without touching the capture/persist wiring.
//
// ITEM 121 (I1/I5) — J8's "one pen" is superseded, and the isolation J9
// promised is what paid for it: a stroke now names its own tip, nib and ink,
// and THIS FILE IS THE ONLY PLACE THAT KNOWS WHAT ANY OF THEM LOOK LIKE.
// Nothing outside computes a colour, a width, a cap or a composite mode.
// The three fields are optional and their absence is the entire migration —
// `pen · regular · the theme's default ink` is exactly what a J8 stroke has
// always rendered as, so no existing page moves a pixel. Unknown values coerce
// to those same defaults at paint time (the read boundary IS the validation —
// see the note above tipOf below).
import type { Letter, Stroke, StrokeInk, StrokeNib, StrokeShape, StrokeTip } from '../types';
import { isAlong, onName, paintAlong } from './inkAlong';
import { MAP_LINES, paintMapLine, type MapLine } from './mapLines';

export const INK_LINE_WIDTH = 1.4; // thin
export const ERASER_WIDTH = 22; // S25 pass tunes this

// the read-side defaults ARE the migration: a stroke with no tip/nib/ink renders as pen, regular, the theme's default ink - exactly as before; nothing is written to an old stroke [ink §1]
export const TIP_DEFAULT: StrokeTip = 'pen';
export const NIB_DEFAULT: StrokeNib = 'regular';
/** The brushes, in the five groups her Brushes row shows them in (Line, Paint, Dry, Tone, Letter). */
export const BRUSH_GROUPS: readonly (readonly StrokeTip[])[] = [['pen', 'fineliner', 'brushpen'], ['marker', 'flat', 'wash', 'airbrush'], ['pencil', 'charcoal', 'crayon'], ['dottone', 'hatching'], ['broadnib', 'signpen']];
export const TIPS: readonly StrokeTip[] = BRUSH_GROUPS.flat();
// the library's eleven are painted by inkBrushes.ts; the first three are painted here
const FIRST: readonly StrokeTip[] = ['pen', 'pencil', 'marker'];
export const inLibrary = (tip: StrokeTip): boolean => !FIRST.includes(tip);
// the brushes a pen's pressure shapes
export const PRESSABLE: readonly StrokeTip[] = ['pen', 'pencil', 'brushpen', 'charcoal', 'crayon'];
// painted dot by dot, with a layer or a grain: an SVG file takes each of these as a picture
export const RASTER_TIPS: readonly StrokeTip[] = ['flat', 'wash', 'airbrush', 'charcoal', 'crayon', 'dottone', 'hatching'];
export const NIBS: readonly StrokeNib[] = ['fine', 'regular', 'broad'];
// The desk's four inks, in the order they sit on the desk (item83-ink-pass.md
// §0.5). Order is the swatch order; the array IS the enum's roster, so a fifth
// ink is one entry here plus one token in index.css.
export const INKS: readonly StrokeInk[] = ['walnut', 'iron', 'oxblood', 'sea'];

// ITEM 121 I4 — the pen a page starts with: the defaults, which are also
// exactly what a stroke with no fields renders as, so the first stroke a
// writer ever draws is indistinguishable from every stroke drawn before this
// ticket. INKS[0] is walnut, whose token IS --ink-stroke's value.
export const INK_DEFAULT_PEN: { tip: StrokeTip; nib: StrokeNib; ink: StrokeInk } = {
  tip: TIP_DEFAULT,
  nib: NIB_DEFAULT,
  ink: INKS[0],
};

// ITEM 121 I1 — VALIDATION LIVES HERE, AT THE READ BOUNDARY, and this is a
// decision with a reason (S0 §2.3). The server does not re-validate a shape
// the client owns — its own stated law for this entire jsonb column family
// (apps/server/src/sync.ts) — so rejecting bad enums server-side would both
// contradict that law and turn a zero-schema wave into a server-behaviour
// ship. Coercing at PAINT time is strictly stronger for the property that
// actually matters: a value this build has never heard of (an older client, a
// newer one, a hand-edited row) can never mis-paint a page, it simply paints
// as the default. Every reader below goes through these three.
export function tipOf(stroke: Stroke): StrokeTip {
  return TIPS.includes(stroke.tip as StrokeTip) ? (stroke.tip as StrokeTip) : TIP_DEFAULT;
}
export function nibOf(stroke: Stroke): StrokeNib {
  return NIBS.includes(stroke.nib as StrokeNib) ? (stroke.nib as StrokeNib) : NIB_DEFAULT;
}

// VISUAL 1a.2 - the three richer fields, read the same way: what is not understood is not there, so it paints as the stroke would without it.
export const SIZE_MIN = 0.5;
export const SIZE_MAX = 40;   // the widest the tab sets; the read allows up to SIZE_CEIL, so a later brush is not clipped by this build
const SIZE_CEIL = 64;
export const ALPHA_MIN = 0.05;
export function sizeOf(stroke: Stroke): number | null {
  const v: unknown = stroke.size;
  return typeof v === 'number' && v >= SIZE_MIN && v <= SIZE_CEIL ? v : null;
}
export function hexOf(stroke: Stroke): string | null {
  const v: unknown = stroke.hex;
  return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : null;
}
export function alphaOf(stroke: Stroke): number {
  const v: unknown = stroke.alpha;
  return typeof v === 'number' && v >= ALPHA_MIN && v <= 1 ? v : 1;
}

// VISUAL 2.4 - SHAPES, at the same read boundary: a `shape` that is not understood is not there, and the stroke is plain ink (store/inkShape.ts makes and changes them).
const isPlace = (v: unknown): boolean => { const p = v as { x?: unknown; y?: unknown } | null; return !!p && Number.isFinite(p.x) && Number.isFinite(p.y); };
export function shapeOf(stroke: Stroke): StrokeShape | null {
  const v = stroke.shape;
  return v && ['line', 'arrow', 'box', 'circle', 'frame'].includes(v.kind) && isPlace(v.a) && isPlace(v.b) ? v : null;
}
// VISUAL 2.3 - LETTERING, at the same read boundary: a `letter` that is not understood is not there, and the stroke is its plain outline (store/inkLetter.ts makes and changes them).
export function letterOf(stroke: Stroke): Letter | null {
  const v = stroke.letter;
  return v && !stroke.eraser && ['text', 'speech', 'thought', 'caption', 'sound', 'label'].includes(v.kind) && isPlace(v.a) && isPlace(v.b) && typeof v.text === 'string' && v.size > 0 ? v : null;
}
/** Every act that moves ink moves a shape's two ends, and lettering's corners and tail, with its points, so they never disagree; lettering resized or ported takes its letters' size with it. */
export function mapStroke(stroke: Stroke, at: (p: { x: number; y: number }) => { x: number; y: number }): Stroke {
  const out: Stroke = { ...stroke, points: stroke.points.map((p) => ({ ...p, ...at(p) })) };
  const v = stroke.shape;
  if (v && isPlace(v.a) && isPlace(v.b)) out.shape = { ...v, a: at(v.a), b: at(v.b) };
  const l = stroke.letter;
  if (l && isPlace(l.a) && isPlace(l.b)) {
    const grown = Math.abs(at({ x: 1, y: 0 }).x - at({ x: 0, y: 0 }).x) || 1;
    out.letter = { ...l, a: at(l.a), b: at(l.b), size: l.size * grown };
    if (l.tail && isPlace(l.tail)) out.letter.tail = at(l.tail);
  }
  return out;
}

// VISUAL 2.3 - HOW HER WORDS STAND in a place `maxW` by `maxH`: wrapped at the spaces and made smaller when they are many (never under a third of their size), a sound effect as large as its place takes,
// upright text in columns of letters from the left. Her own line breaks stay.
type Measure = (text: string, size: number) => number;
const LEAD = 1.15;
const STACK = 1.1;
const SMALLEST = 0.35;
const wrapped = (text: string, maxW: number, size: number, measure: Measure): string[] => text.split('\n').flatMap((line) => {
  const out: string[] = [];
  let now = '';
  for (const word of line.split(' ')) {
    const next = now ? `${now} ${word}` : word;
    if (now && measure(next, size) > maxW) { out.push(now); now = word; } else now = next;
  }
  return [...out, now];
});
const stacked = (text: string, most: number): string[] => text.split('\n').flatMap((line) => {
  const out: string[] = [];
  let rest = Array.from(line);
  while (rest.length > most) {
    const space = rest.slice(0, most + 1).lastIndexOf(' ');
    const take = space > 0 ? space : most;
    out.push(rest.slice(0, take).join(''));
    rest = rest.slice(space > 0 ? take + 1 : take);
  }
  return [...out, rest.join('')];
});
export function letterLayout({ kind, text, upright }: { kind: Letter['kind']; text: string; upright?: boolean }, maxW: number, maxH: number, size: number, measure: Measure): { size: number; lines: string[]; columns: string[] } {
  if (kind === 'sound') {
    const lines = text.split('\n');
    if (upright) {
      const longest = Math.max(1, ...lines.map((l) => Array.from(l).length));
      return { size: Math.min(maxW / (lines.length * STACK), maxH / (longest * STACK)), lines: [], columns: lines };
    }
    const widest = Math.max(1, ...lines.map((l) => measure(l, 100))) / 100;
    return { size: Math.min(maxW / widest, maxH / (lines.length * STACK)), lines, columns: [] };
  }
  for (let s = size; ; s *= 0.92) {
    const last = s * 0.92 < size * SMALLEST;
    if (upright) {
      const columns = stacked(text, Math.max(1, Math.floor(maxH / (s * STACK))));
      if (last || (columns.length * s * STACK <= maxW && s * STACK <= maxH)) return { size: s, lines: [], columns };
    } else {
      const lines = wrapped(text, maxW, s, measure);
      if (last || (lines.length * s * LEAD <= maxH && lines.every((l) => measure(l, s) <= maxW))) return { size: s, lines, columns: [] };
    }
  }
}

// the paper a balloon is filled with and the face her words are set in: named for a canvas nothing styles (Export), otherwise read from the styles where the canvas stands
interface LetterLook { paper?: string; family?: string }
const looks = new WeakMap<object, LetterLook>();
export function setLetterLook(ctx: CanvasRenderingContext2D, look: LetterLook): void { looks.set(ctx, look); }
function lookOf(ctx: CanvasRenderingContext2D): { paper: string; family: string } {
  const named = looks.get(ctx) ?? {};
  const el = ctx.canvas as HTMLCanvasElement | undefined;
  const css = typeof getComputedStyle !== 'undefined' && el?.isConnected ? getComputedStyle(el) : null;
  return {
    paper: named.paper || css?.getPropertyValue('--ink-letter-paper').trim() || '#ffffff',
    family: named.family || css?.getPropertyValue('--ink-letter-face').trim() || 'serif',
  };
}

// worked in a thousandth of the sheet's width, so the letters are a real size to the canvas whatever the sheet is painted at (a thumbnail paints a sheet 1 wide)
function paintLetter(ctx: CanvasRenderingContext2D, letter: Letter, points: Stroke['points'], sheetW: number, paint: string, lineWidth: number): void {
  const U = 1000, k = sheetW / U;
  const { paper, family } = lookOf(ctx);
  const { kind } = letter;
  ctx.scale(k, k);
  ctx.globalCompositeOperation = 'source-over';
  ctx.lineWidth = lineWidth / (k || 1);
  const edged = kind === 'speech' || kind === 'thought' || kind === 'caption';
  const filled = edged || kind === 'label';
  const x0 = letter.a.x * U, y0 = letter.a.y * U, w = letter.b.x * U - x0, h = letter.b.y * U - y0, cx = x0 + w / 2, cy = y0 + h / 2;
  const shut = () => { ctx.fillStyle = paper; ctx.fill(); if (edged) ctx.stroke(); };
  if (filled && points.length > 1) {
    const P = points.map((p) => ({ x: p.x * U, y: p.y * U }));
    ctx.beginPath();
    ctx.moveTo(P[0].x, P[0].y);
    for (let i = 1; i < P.length - 1; i++) ctx.quadraticCurveTo(P[i].x, P[i].y, (P[i].x + P[i + 1].x) / 2, (P[i].y + P[i + 1].y) / 2);
    ctx.lineTo(P[P.length - 1].x, P[P.length - 1].y);
    shut();
  }
  // a thought's trail of bubbles, from the cloud's edge to its tail
  if (kind === 'thought' && letter.tail && w > 0 && h > 0) {
    const tx = letter.tail.x * U, ty = letter.tail.y * U;
    const way = Math.atan2((ty - cy) / (h / 2), (tx - cx) / (w / 2));
    const ex = cx + (w / 2) * Math.cos(way), ey = cy + (h / 2) * Math.sin(way);
    for (const [far, round] of [[0.2, 0.14], [0.55, 0.1], [0.9, 0.06]]) {
      ctx.beginPath();
      ctx.arc(ex + (tx - ex) * far, ey + (ty - ey) * far, (Math.min(w, h) / 2) * round, 0, Math.PI * 2);
      shut();
    }
  }
  if (!letter.text) return;
  const base = letter.size * U;
  const font = (s: number) => `${kind === 'sound' ? 900 : 400} ${s}px ${family}`;
  const measure: Measure = (text, s) => { ctx.font = font(s); return ctx.measureText(text).width; };
  const pad = kind === 'caption' || kind === 'label' ? base * 0.45 : 0;
  const share = kind === 'speech' || kind === 'thought' ? 0.74 : 1;
  const lay = letterLayout(letter, Math.max(1, w * share - pad * 2), Math.max(1, h * share - pad * 2), base, measure);
  const s = lay.size;
  ctx.font = font(s);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = paint;
  const put = (text: string, x: number, y: number) => {
    // a sound effect lies over the art: a rim of paper keeps it readable
    if (kind === 'sound') { ctx.strokeStyle = paper; ctx.lineWidth = s * 0.1; ctx.lineJoin = 'round'; ctx.strokeText(text, x, y); }
    ctx.fillText(text, x, y);
  };
  lay.lines.forEach((line, i) => { if (line) put(line, cx, cy + (i - (lay.lines.length - 1) / 2) * s * LEAD); });
  const tall = Math.max(0, ...lay.columns.map((c) => Array.from(c).length));
  lay.columns.forEach((column, i) => {
    const x = cx + (i - (lay.columns.length - 1) / 2) * s * STACK;
    Array.from(column).forEach((letterOfIt, j) => { if (letterOfIt !== ' ') put(letterOfIt, x, cy + (j + 0.5 - tall / 2) * s * STACK); });
  });
}

// Read one CSS custom property off the root, with a hard fallback for the
// no-DOM case (harness helpers, any future SSR). Shared by both readers below
// so there is exactly one place that knows how a token becomes a colour.
function token(name: string, fallback: string): string {
  if (typeof getComputedStyle === 'undefined' || typeof document === 'undefined') return fallback;
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

const DEFAULT_INK_HEX = '#1A1206';

// VISUAL (Fable, Nov 25: a stand-in until the Wrizors give light ink values) - a sheet is DARK when its own text colour is light, whatever the theme or the page tone made it; then the default ink is
// that text colour. Read per sheet (the page tone never darkens a Board, so the root cannot answer). Nothing is saved: a stroke still says 'walnut'.
export function darkSheetInk(sheet: Element | null): string | null {
  if (!sheet || typeof getComputedStyle === 'undefined') return null;
  const v = getComputedStyle(sheet).getPropertyValue('--ink-on-paper').trim();
  const hex = /^#([0-9a-f]{6})$/i.exec(v);
  const rgb = hex ? [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)) : (/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(v)?.slice(1).map(Number) ?? null);
  return rgb && (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255 > 0.5 ? v : null;
}

// the default pen reads the ink-stroke token, then the text ink, then a hard default; unchanged, so no old page moves a pixel [ink §2]
export function inkColor(): string {
  if (typeof getComputedStyle === 'undefined') return '#1A1206';
  const root = getComputedStyle(document.documentElement);
  const v = root.getPropertyValue('--ink-stroke').trim() || root.getPropertyValue('--ink-on-paper').trim();
  return v || '#1A1206';
}

// ITEM 121 I1 — one named ink to a colour. The NAME is what pages store; this
// is the only place a name becomes a value, so a theme pack re-pointing the
// four tokens re-colours every stroke ever drawn, with no data touched.
export function inkColorOf(ink: StrokeInk): string {
  return token(`--ink-${ink}`, DEFAULT_INK_HEX);
}

/** The four inks as they are on light paper, whatever room the app is in: in Fugue by night, and on a phone in the dark, --ink-walnut is a light ink, and a drawing that goes out on white, or stands on its own paper, was painted light on light (Fable, Jan 1, 2027). */
const PAPER_INKS: Record<StrokeInk, string> = { walnut: DEFAULT_INK_HEX, iron: '#39414A', oxblood: '#6B1F1C', sea: '#17454E' };
/** the same strokes with their color said outright; one she chose herself stays */
export const inkedAs = (strokes: readonly Stroke[], inks: Record<StrokeInk, string> = PAPER_INKS): Stroke[] => strokes.map((s) => (s.eraser || hexOf(s) ? s : { ...s, hex: inks[s.ink as StrokeInk] ?? inks.walnut }));

// The colour a given stroke paints in: its own ink when it named one this
// build recognises, otherwise the theme's default pen (`fallback`, which every
// caller supplies as inkColor()). An unrecognised name falls to the default
// rather than to transparent — see the read-boundary note above.
export function strokeColor(stroke: Stroke, fallback: string, darkInk?: string | null): string {
  const hex = hexOf(stroke);
  if (hex) return hex;
  // on a dark sheet the default ink (walnut, or none named) paints in the page's text colour (darkSheetInk below)
  if (darkInk && (stroke.ink === undefined || stroke.ink === INKS[0] || !INKS.includes(stroke.ink as StrokeInk))) return darkInk;
  return INKS.includes(stroke.ink as StrokeInk) ? inkColorOf(stroke.ink as StrokeInk) : fallback;
}

// nib widths are per tip; `pen · regular` must stay INK_LINE_WIDTH, the width every older stroke renders at [ink §3]
const NIB_WIDTHS: Record<StrokeTip, Record<StrokeNib, number>> = {
  //                fine   regular             broad
  pen:    { fine: 0.9, regular: INK_LINE_WIDTH, broad: 2.4 },
  pencil: { fine: 0.8, regular: 1.15,           broad: 2.0 },
  marker: { fine: 3.2, regular: 5.4,            broad: 8.6 },
  fineliner: { fine: 0.8, regular: 1.2, broad: 2 }, brushpen: { fine: 3, regular: 6, broad: 12 }, flat: { fine: 6, regular: 12, broad: 20 }, wash: { fine: 14, regular: 24, broad: 36 },
  airbrush: { fine: 16, regular: 28, broad: 40 }, charcoal: { fine: 6, regular: 12, broad: 22 }, crayon: { fine: 5, regular: 9, broad: 14 }, dottone: { fine: 10, regular: 18, broad: 28 },
  hatching: { fine: 10, regular: 18, broad: 28 }, broadnib: { fine: 3, regular: 5, broad: 9 }, signpen: { fine: 4, regular: 7, broad: 11 },
};

// How each tip lays its ink down. Alpha and composite only — the COLOUR is
// always the stroke's own ink, never the tip's, so a pencil in oxblood is
// oxblood, lighter. Nothing outside this file knows any of these numbers.
export const TIP_ALPHA: Record<StrokeTip, number> = {
  pen: 1,
  // Graphite sits lighter on paper than ink does. This is also what makes
  // pencil and pen distinguishable at a glance (and samplable in the harness)
  // when their widths are close.
  pencil: 0.62,
  // A marker is translucent by nature — that translucency IS the overlap.
  marker: 0.4,
  fineliner: 1, brushpen: 1, flat: 0.92, wash: 0.35, airbrush: 0.9, charcoal: 0.85, crayon: 0.95, dottone: 1, hatching: 1, broadnib: 1, signpen: 1,
};

/**
 * ITEM 121 I5 — the painted width of a stroke, tip and nib resolved through
 * the read-boundary defaults. Exported because the thumbnail renderer needs
 * the same number, and two places computing a width independently is exactly
 * how a marker ends up thin in browse and broad on the page.
 */
export function strokeWidth(stroke: Stroke): number {
  // the eraser ignores tip and nib. VISUAL 1b.3: it carries a width only once Select has RESIZED the drawing it rubbed (the gap grows with the ink); an erase as drawn has none
  if (stroke.eraser) { const own: unknown = stroke.size; return typeof own === 'number' && own >= 4 && own <= 512 ? own : ERASER_WIDTH; }
  return sizeOf(stroke) ?? NIB_WIDTHS[tipOf(stroke)][nibOf(stroke)];
}

/** A nib stop as a width, and the stop nearest a width (what a stroke of any size carries for a client that reads only the nib). */
export const nibWidth = (tip: StrokeTip, nib: StrokeNib): number => NIB_WIDTHS[tip][nib];
export const nearestNib = (tip: StrokeTip, width: number): StrokeNib => NIBS.reduce((best, nib) => (Math.abs(nibWidth(tip, nib) - width) < Math.abs(nibWidth(tip, best) - width) ? nib : best), NIBS[0]);

// VISUAL 1b.1 - PEN PRESSURE (data D1). A stroke with `press` was drawn with a real pen: half pressure is the tip's own width, a feather touch about 0.4 of it, the hardest 1.6. A marker is a flat nib
// and an eraser a flat rubber, whatever a row says.
export const pressedOf = (stroke: Stroke): boolean => stroke.press === true && !stroke.eraser && PRESSABLE.includes(tipOf(stroke));
const pressWidth = (width: number, p: number | undefined): number => width * (0.4 + 1.2 * (typeof p === 'number' && p >= 0 && p <= 1 ? p : 0.5));

// one filled shape (a round end at every sample, joined by quads, all wound the same way), so a see-through ink never paints a joint twice. It follows the same curve the flat line does.
function fillPressed(ctx: CanvasRenderingContext2D, P: { x: number; y: number }[], points: Stroke['points'], width: number): void {
  const r = points.map((q) => pressWidth(width, q.p) / 2);
  const dots: { x: number; y: number; r: number }[] = [{ x: P[0].x, y: P[0].y, r: r[0] }];
  const step = Math.max(width * 0.5, 1e-6);
  const curve = (c: { x: number; y: number }, e: { x: number; y: number }, er: number) => {
    const s = dots[dots.length - 1];
    const n = Math.min(64, Math.max(1, Math.ceil((Math.hypot(c.x - s.x, c.y - s.y) + Math.hypot(e.x - c.x, e.y - c.y)) / step)));
    for (let k = 1; k <= n; k++) {
      const t = k / n, u = 1 - t;
      dots.push({ x: u * u * s.x + 2 * u * t * c.x + t * t * e.x, y: u * u * s.y + 2 * u * t * c.y + t * t * e.y, r: s.r + (er - s.r) * t });
    }
  };
  for (let i = 1; i < P.length - 1; i++) curve(P[i], { x: (P[i].x + P[i + 1].x) / 2, y: (P[i].y + P[i + 1].y) / 2 }, (r[i] + r[i + 1]) / 2);
  const end = P[P.length - 1], from = dots[dots.length - 1];
  if (P.length > 1) curve({ x: (from.x + end.x) / 2, y: (from.y + end.y) / 2 }, end, r[r.length - 1]);
  fillDots(ctx, dots);
}

/** One filled shape through round places of their own widths (a pressed line; the Brush Pen and Charcoal). */
export function fillDots(ctx: CanvasRenderingContext2D, dots: readonly { x: number; y: number; r: number }[]): void {
  ctx.beginPath();
  for (let i = 0; i < dots.length; i++) {
    const b = dots[i];
    ctx.moveTo(b.x + b.r, b.y);
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    const a = dots[i - 1];
    const len = a ? Math.hypot(b.x - a.x, b.y - a.y) : 0;
    if (!a || len === 0) continue;
    const nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len;
    ctx.moveTo(a.x - nx * a.r, a.y - ny * a.r);
    ctx.lineTo(b.x - nx * b.r, b.y - ny * b.r);
    ctx.lineTo(b.x + nx * b.r, b.y + ny * b.r);
    ctx.lineTo(a.x + nx * a.r, a.y + ny * a.r);
    ctx.closePath();
  }
  ctx.fill();
}

// FEWER POINTS ON STRAIGHT RUNS (Fable's note on D1), done once as a pen stroke is finished. A run is straight while every point in it lies within STRAIGHT_PX of its chord and its pressure
// follows the chord's. A run keeps its ends and the point beside each end (so the curve drawn through a corner is the same), and one point at least every STRAIGHT_GAP_PX.
const STRAIGHT_PX = 0.35;
const STRAIGHT_P = 0.06;
const STRAIGHT_GAP_PX = 24;
export function thinStraight(points: Stroke['points'], sheetW: number): Stroke['points'] {
  const n = points.length;
  if (n < 5 || !(sheetW > 0)) return points;
  const straight = (a: number, c: number): boolean => {
    const A = points[a], C = points[c];
    const vx = (C.x - A.x) * sheetW, vy = (C.y - A.y) * sheetW, len2 = vx * vx + vy * vy;
    const pa = A.p ?? 0.5, pc = C.p ?? 0.5;
    for (let i = a + 1; i < c; i++) {
      const wx = (points[i].x - A.x) * sheetW, wy = (points[i].y - A.y) * sheetW;
      const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, (wx * vx + wy * vy) / len2));
      if (Math.hypot(wx - t * vx, wy - t * vy) > STRAIGHT_PX) return false;
      if (Math.abs((points[i].p ?? 0.5) - (pa + (pc - pa) * t)) > STRAIGHT_P) return false;
    }
    return true;
  };
  const apart = (i: number, j: number) => Math.hypot(points[j].x - points[i].x, points[j].y - points[i].y) * sheetW;
  const keep = new Array<boolean>(n).fill(false);
  for (let a = 0; a < n - 1;) {
    let b = a + 1;
    while (b + 1 < n && straight(a, b + 1)) b++;
    keep[a] = keep[b] = true;
    if (b - a > 1) keep[a + 1] = keep[b - 1] = true;
    for (let i = a + 2, last = a + 1; i < b - 1; i++) {
      if (apart(last, i + 1) > STRAIGHT_GAP_PX) { keep[i] = true; last = i; }
    }
    a = b;
  }
  return points.filter((_, i) => keep[i]);
}

// ITEM 126 B3/B4 — HIT-TESTING AND GROUPING, and why they live in THIS file.
//
// Item 126 lets a writer grab ink in Draft and Revise. Grabbing needs an answer
// to "is there ink under this point, and what else belongs with it" — and that
// is a question about a stroke's SHAPE, which this file has been the sole owner
// of since J9 and which I5 relied on when tips gained their own widths. A hit
// test written in the component would be a second place that knows how wide a
// marker is, and the two would drift the first time a nib changed.
//
// EVERYTHING HERE IS PURE. No DOM, no canvas, no React — the sheet's width is
// passed in. That is what lets a check call these directly with known geometry
// instead of inferring them from painted pixels.

// Forgiveness, in CSS px, added to the stroke's own half-width. A fine pen is
// 0.9px wide; without slop the writer would have to be within half a pixel of it.
// Tuned so a broad marker is still easier to hit than a fine pen — which is also
// true of paper — rather than flattening both to one fat target.
export const HIT_SLOP_PX = 7;

// The gap, in NORMALIZED units (by sheet width), within which two strokes are
// "the same drawing" for the purposes of a move. ~0.04 of a 760px measure is
// ~30px, about one line-height — close enough that a sketch's own strokes join,
// far enough that a margin note and a diagram across the page do not.
// A WORKING VALUE, NOT A LAW: grouping is DERIVED at grab time and never stored,
// so this can be re-tuned forever without touching a single saved page.
export const GROUP_GAP = 0.04;

/** Squared distance from point p to segment ab, all in the same units. */
function distSqToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const vx = bx - ax, vy = by - ay;
  const wx = px - ax, wy = py - ay;
  const len2 = vx * vx + vy * vy;
  // A zero-length segment is a dot (a single-point stroke renders as one).
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, (wx * vx + wy * vy) / len2));
  const dx = px - (ax + t * vx), dy = py - (ay + t * vy);
  return dx * dx + dy * dy;
}

/**
 * ITEM 126 B3 — the index of the stroke under a point, or null.
 *
 * `x`/`y` are NORMALIZED (both by the sheet's WIDTH — J8's rule, and the one
 * that has already cost this lane a check that passed for the wrong reason);
 * `sheetW` converts to px so the tolerance can be expressed in px, where widths
 * and slop actually live.
 *
 * SEARCHED FROM THE TOP DOWN. Strokes paint in array order, so the LAST one is
 * the one the writer sees on top; grabbing must agree with the eyes.
 *
 * ERASERS ARE NEVER HIT. An erase carries no ink — it is a hole — and grabbing
 * a hole is not a gesture the writer can mean. They still TRAVEL with a group
 * (see strokeGroupAt), which is a different question.
 */
export function strokeAt(strokes: Stroke[], x: number, y: number, sheetW: number): number | null {
  const px = x * sheetW, py = y * sheetW;
  for (let i = strokes.length - 1; i >= 0; i--) {
    const st = strokes[i];
    if (st.eraser) continue;
    const pts = st.points;
    if (!pts || pts.length === 0) continue;
    // VISUAL 2.3: lettering is taken anywhere within it, not only on its outline
    if (letterOf(st)) {
      if (isAlong(st)) { if (onName(st, x, y)) return i; continue; }   // a name along a line is taken on its line, not anywhere in the box round it (MAPS)
      const b = strokeBox(st); if (b && x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) return i;
    }
    const tol = strokeWidth(st) / 2 + HIT_SLOP_PX;
    const tol2 = tol * tol;
    if (pts.length === 1) {
      const dx = px - pts[0].x * sheetW, dy = py - pts[0].y * sheetW;
      if (dx * dx + dy * dy <= tol2) return i;
      continue;
    }
    for (let j = 0; j < pts.length - 1; j++) {
      if (distSqToSegment(px, py, pts[j].x * sheetW, pts[j].y * sheetW,
                          pts[j + 1].x * sheetW, pts[j + 1].y * sheetW) <= tol2) return i;
    }
  }
  return null;
}

/** A stroke's bounding box in normalized units. Null for an empty stroke. */
export function strokeBox(stroke: Stroke): { x0: number; y0: number; x1: number; y1: number } | null {
  const pts = stroke.points;
  if (!pts || pts.length === 0) return null;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of pts) {
    if (p.x < x0) x0 = p.x;
    if (p.x > x1) x1 = p.x;
    if (p.y < y0) y0 = p.y;
    if (p.y > y1) y1 = p.y;
  }
  const tail = stroke.letter?.tail;   // VISUAL 2.3: a thought's bubbles trail to its tail, past its outline
  if (tail) { x0 = Math.min(x0, tail.x); x1 = Math.max(x1, tail.x); y0 = Math.min(y0, tail.y); y1 = Math.max(y1, tail.y); }
  return { x0, y0, x1, y1 };
}

/** Do two boxes come within `gap` of each other (in normalized units)? */
function boxesNear(a: { x0: number; y0: number; x1: number; y1: number },
                   b: { x0: number; y0: number; x1: number; y1: number }, gap: number): boolean {
  return a.x0 - gap <= b.x1 && b.x0 - gap <= a.x1 && a.y0 - gap <= b.y1 && b.y0 - gap <= a.y1;
}

/**
 * ITEM 126 B4 — THE STROKE GROUP: every index that should move together when
 * the writer grabs the stroke at (x, y). Null when nothing is there.
 *
 * A SPATIAL CLUSTER, grown transitively: the hit stroke, plus every ink stroke
 * whose box comes within GROUP_GAP of the growing group's, repeated until it
 * stops growing. This is what the eye calls "that drawing", and the three
 * alternatives lose for stated reasons — one-stroke-per-grab makes a sketch
 * thirty drags; all-ink-on-the-page makes a margin note unmovable; a temporal
 * run would move two annotations made in one sitting on opposite margins.
 *
 * ⚠ THE ERASER CLAUSE, and it is not optional. An erase is a stroke painted
 * `destination-out`, so it is a HOLE punched at a fixed place on the sheet. If
 * the ink moves and its erases stay behind, the rubbed-out parts REAPPEAR at the
 * old position while the ink lands at the new one — the page would grow marks
 * the writer had deliberately removed. So every erase whose box falls within the
 * assembled group's box travels WITH it. This is invisible to any check that
 * only counts strokes, which is exactly why it is written here in full.
 *
 * DERIVED, NEVER STORED. The group exists for the length of one gesture.
 */
export function strokeGroupAt(strokes: Stroke[], x: number, y: number, sheetW: number): number[] | null {
  const hit = strokeAt(strokes, x, y, sheetW);
  if (hit == null) return null;

  const boxes = strokes.map(strokeBox);
  const chosen = new Set<number>([hit]);

  // Grow over INK strokes only: an erase must not be able to bridge two
  // drawings that are otherwise strangers.
  let grew = true;
  while (grew) {
    grew = false;
    for (let i = 0; i < strokes.length; i++) {
      if (chosen.has(i) || strokes[i].eraser) continue;
      const bi = boxes[i];
      if (!bi) continue;
      for (const j of chosen) {
        if (strokes[j].eraser) continue;
        const bj = boxes[j];
        if (bj && boxesNear(bi, bj, GROUP_GAP)) { chosen.add(i); grew = true; break; }
      }
    }
  }

  // The assembled ink box, then the eraser clause.
  let gx0 = Infinity, gy0 = Infinity, gx1 = -Infinity, gy1 = -Infinity;
  for (const i of chosen) {
    const b = boxes[i];
    if (!b) continue;
    if (b.x0 < gx0) gx0 = b.x0;
    if (b.y0 < gy0) gy0 = b.y0;
    if (b.x1 > gx1) gx1 = b.x1;
    if (b.y1 > gy1) gy1 = b.y1;
  }
  const groupBox = { x0: gx0, y0: gy0, x1: gx1, y1: gy1 };
  for (let i = 0; i < strokes.length; i++) {
    if (!strokes[i].eraser || chosen.has(i)) continue;
    const b = boxes[i];
    if (b && boxesNear(b, groupBox, 0)) chosen.add(i);
  }

  return [...chosen].sort((a, b) => a - b);
}

/** The bounding box of a set of strokes, in normalized units. */
export function groupBox(strokes: Stroke[], indices: number[]): { x0: number; y0: number; x1: number; y1: number } | null {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  let any = false;
  for (const i of indices) {
    const b = strokeBox(strokes[i]);
    if (!b) continue;
    any = true;
    if (b.x0 < x0) x0 = b.x0;
    if (b.y0 < y0) y0 = b.y0;
    if (b.x1 > x1) x1 = b.x1;
    if (b.y1 > y1) y1 = b.y1;
  }
  return any ? { x0, y0, x1, y1 } : null;
}

// a move rewrites geometry and returns a new array; no per-group transform field, so the stored shape and every renderer stay unchanged (zero DDL) [ink §4]
export function translateGroup(strokes: Stroke[], indices: number[], dx: number, dy: number): Stroke[] {
  const set = new Set(indices);
  return strokes.map((st, i) => (set.has(i) ? mapStroke(st, (pt) => ({ x: pt.x + dx, y: pt.y + dy })) : st));
}

/**
 * ITEM 126 B4 — clamp a proposed delta so the group's box cannot leave the
 * sheet. The exact partner of FX17's bottom stop, and the same law: a limit
 * STOPS, it never relocates. `maxY` is the sheet's height in normalized units
 * (height / width), because y is normalized by WIDTH (J8).
 */
export function clampDelta(box: { x0: number; y0: number; x1: number; y1: number },
                           dx: number, dy: number, maxY: number, edge: { minX: number; maxX: number; minY: number } = { minX: 0, maxX: 1, minY: 0 }): { dx: number; dy: number } {
  let cx = dx, cy = dy;
  // `edge` is the paper's (a Page) or the sheet's own (the default). A group already past an edge is never pushed back by it: a limit stops, it never relocates.
  const minX = Math.min(edge.minX, box.x0), maxX = Math.max(edge.maxX, box.x1), minY = Math.min(edge.minY, box.y0), foot = Math.max(maxY, box.y1);
  if (box.x0 + cx < minX) cx = minX - box.x0;
  if (box.x1 + cx > maxX) cx = maxX - box.x1;
  if (box.y0 + cy < minY) cy = minY - box.y0;
  if (box.y1 + cy > foot) cy = foot - box.y1;
  return { dx: cx, dy: cy };
}

// THE BRUSH LIBRARY'S DOOR: its painting is a piece of its own, fetched when one of the eleven is first wanted (or the Ink tab first opens)
let brushes: ((job: import('./inkBrushes').BrushJob) => void) | null = null;
let coming: Promise<void> | null = null;
const painters = new Set<() => void>();
export function loadBrushes(): Promise<void> {
  coming ??= import('./inkBrushes').then((m) => { brushes = m.paintBrush; painters.forEach((paint) => paint()); }).catch(() => { coming = null; });
  return coming;
}
/** A painter that drew while the library was on its way paints again when it has come. */
export function onBrushes(paint: () => void): () => void { painters.add(paint); return () => { painters.delete(paint); }; }
/** Before a file is made: the library, if these strokes want it. */
export const brushesFor = (strokes: readonly Stroke[]): Promise<void> => (strokes.some((s) => !s.eraser && inLibrary(tipOf(s))) ? loadBrushes() : Promise.resolve());

// Render one stroke. Points are stored normalized (0..1 by the sheet's width);
// denormalize by the current sheet width — the same scale on both axes — so a
// circle stays a circle at any width. Smoothing: quadratic midpoints through the
// polyline. A single-point stroke renders as a dot.
// J2 — an erase is a stroke with `eraser: true`, painted with the same geometry
// under `destination-out` at ERASER_WIDTH (color's hue is irrelevant, only its
// opacity is — inkColor() is always opaque). save/restore around the composite
// state because callers (paintCommitted, renderThumbnail) loop this over mixed
// ink/erase strokes without resetting context state between calls.
export function renderStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  sheetW: number,
  color: string,
  lineWidth: number = strokeWidth(stroke),
  darkInk?: string | null,
  /** the look on a map's sheet, for its rivers, roads and borders */
  look?: string,
): void {
  const pts = stroke.points;
  if (!pts || pts.length === 0) return;
  ctx.save();
  // the stroke's own ink when it named one; an erase skips this (destination-out: only alpha matters) [ink §5]
  const paint = stroke.eraser ? color : strokeColor(stroke, color, darkInk);
  const tip = tipOf(stroke);
  if (stroke.eraser) ctx.globalCompositeOperation = 'destination-out';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = paint;
  // an erase is exempt: it has no tip, and a reduced alpha would erase only partially [ink §6]
  if (!stroke.eraser) {
    ctx.globalAlpha = TIP_ALPHA[tip] * alphaOf(stroke);
    if (tip === 'marker') {
      // A square cap and mitred joins give the chisel end its flat edge, and
      // `multiply` is what makes two marker strokes DARKEN where they cross
      // instead of the later one simply covering the earlier. Both are state
      // the save/restore below returns, so the next stroke in the loop starts
      // clean — this file's callers paint mixed strokes without resetting.
      ctx.lineCap = 'square';
      ctx.lineJoin = 'miter';
      ctx.globalCompositeOperation = 'multiply';
    }
  }

  const letter = letterOf(stroke);   // VISUAL 2.3: lettering paints its balloon and her words
  if (letter && isAlong(stroke)) { paintAlong(ctx, stroke, sheetW, paint, look); ctx.restore(); return; }   // a name along its line (MAPS)
  if (letter) { paintLetter(ctx, letter, pts, sheetW, paint, lineWidth); ctx.restore(); return; }
  // the brush library: fetched the first time it is wanted, and every painter told to paint again when it has come; until then the stroke stands as a pen's
  if (!stroke.eraser && inLibrary(tip) && !(MAP_LINES.includes(stroke.line as MapLine))) {
    if (brushes) { brushes({ ctx, stroke, tip, P: pts.map((p) => ({ x: p.x * sheetW, y: p.y * sheetW })), paint, width: lineWidth, unit: lineWidth / (strokeWidth(stroke) || 1), alpha: alphaOf(stroke), pressed: pressedOf(stroke) }); ctx.restore(); return; }
    void loadBrushes();
  }
  // a map's river, road or border (TUTOR-B); an erase has no such mark
  if (!stroke.eraser && MAP_LINES.includes(stroke.line as MapLine)) { paintMapLine(ctx, stroke.line as MapLine, pts.map((p) => ({ x: p.x * sheetW, y: p.y * sheetW })), sheetW, paint, !!darkInk, look); ctx.restore(); return; }

  const P = pts.map(p => ({ x: p.x * sheetW, y: p.y * sheetW }));
  const pressed = pressedOf(stroke);
  if (P.length === 1) {
    ctx.beginPath();
    ctx.arc(P[0].x, P[0].y, (pressed ? pressWidth(lineWidth, pts[0].p) : lineWidth) / 2, 0, Math.PI * 2);
    ctx.fillStyle = paint;
    ctx.fill();
    ctx.restore();
    return;
  }
  // a pressed stroke's body is a filled shape of changing width; the path below is then only the pencil's grain
  if (pressed) { ctx.fillStyle = paint; fillPressed(ctx, P, pts, lineWidth); }
  ctx.beginPath();
  ctx.moveTo(P[0].x, P[0].y);
  for (let i = 1; i < P.length - 1; i++) {
    const mx = (P[i].x + P[i + 1].x) / 2;
    const my = (P[i].y + P[i + 1].y) / 2;
    ctx.quadraticCurveTo(P[i].x, P[i].y, mx, my);
  }
  const last = P[P.length - 1];
  ctx.lineTo(last.x, last.y);
  if (!pressed) ctx.stroke();
  // ITEM 121 I5 — PENCIL'S GRAIN, the brief's "a subtle grain IF cheap", and
  // it is cheap: one extra pass over a path already built. A dash ALONE would
  // read as a dotted line, not as graphite, so the solid pass above stays and
  // this lays a finer, broken pass on top of it — continuous line, mottled
  // core, which is what tooth actually looks like. Dash lengths scale with the
  // nib so a broad pencil is not a row of beads. `restore()` below returns
  // lineDash with the rest of the state, so nothing leaks into the next
  // stroke; a smoother dropping into this file later can replace the whole
  // pass without touching capture or persistence, exactly as J9 intended.
  if (!stroke.eraser && tip === 'pencil') {
    ctx.globalAlpha = TIP_ALPHA.pencil * 0.55 * alphaOf(stroke);
    ctx.lineWidth = lineWidth * 0.45;
    ctx.setLineDash([lineWidth * 1.9, lineWidth * 0.85]);
    ctx.stroke();
  }
  ctx.restore();
}

// Render an entry's strokes scaled to fit a small square thumbnail (J12 browse
// affordance for ink-bearing entries). Reuses renderStroke — normalized coords
// make the bbox-fit a simple transform. Cheap: one pass over the points.
export function renderThumbnail(canvas: HTMLCanvasElement, strokes: Stroke[], size: number, color?: string): void {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.round(size * dpr));
  canvas.height = Math.max(1, Math.round(size * dpr));
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size, size);

  // J2 — an erase sweep must not shrink the fit: exclude its points from the
  // bbox, but it still paints below (a fully-erased drawing renders as blank).
  const pts = strokes.filter(s => !s.eraser).flatMap(s => s.points);
  if (pts.length === 0) return;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of pts) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const bw = Math.max(maxX - minX, 0.02);
  const bh = Math.max(maxY - minY, 0.02);
  const pad = size * 0.14;
  const scale = Math.min((size - 2 * pad) / bw, (size - 2 * pad) / bh);
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const ink = color || inkColor();

  // Center the drawing's bbox in the box; line width kept ~constant after scale.
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.scale(scale, scale);
  ctx.translate(-cx, -cy);
  // ITEM 121 I5 — the two branches this used to have (eraser vs. ink) collapse
  // into one, because strokeWidth() already answers "how wide is this stroke"
  // for both. `1.3 / scale` is the thumbnail's own "one INK_LINE_WIDTH" unit
  // after the bbox fit, so every tip keeps its RELATIVE weight in browse: a
  // broad marker reads broad in a thumbnail exactly as it does on the page.
  // Alpha and composite come along for free — they are renderStroke's, not a
  // second copy of the profile table living out here.
  for (const stroke of strokes) {
    const lw = Math.max(0.4 / scale, (strokeWidth(stroke) / INK_LINE_WIDTH) * (1.3 / scale));   // the floor in screen px, not in units where the sheet is 1
    renderStroke(ctx, stroke, 1, ink, lw);
  }
  ctx.restore();
}
