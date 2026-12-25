// THE BRUSH LIBRARY (VISUAL's list, Nick's yes of Nov 23; Fable, Dec 24, next wave four, part 1): the eleven brushes, painted. Fetched the first time one is wanted (ink.ts loadBrushes), so a page with none of them
// loads none of this. GRAIN IS WORKED OUT FROM WHERE ON THE SHEET IT FALLS, never from chance or the clock: the Sheet, the small picture on a Board, PNG, PDF and her other computer draw the same marks. `unit`
// is one sheet px in the caller's own units (a thumbnail draws the sheet 1 wide), so every size here is in sheet px times it. No library in here; an offscreen canvas where a brush needs a layer of its own.
import { fillDots } from './ink';
import type { Stroke, StrokeTip } from '../types';

export interface Pt { x: number; y: number }
export interface BrushJob { ctx: CanvasRenderingContext2D; stroke: Stroke; tip: StrokeTip; P: Pt[]; paint: string; width: number; unit: number; alpha: number; pressed: boolean }

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// the stroke's own curve, as renderStroke draws it
function path(ctx: CanvasRenderingContext2D, P: Pt[]): void {
  ctx.beginPath();
  ctx.moveTo(P[0].x, P[0].y);
  for (let i = 1; i < P.length - 1; i++) ctx.quadraticCurveTo(P[i].x, P[i].y, (P[i].x + P[i + 1].x) / 2, (P[i].y + P[i + 1].y) / 2);
  ctx.lineTo(P[P.length - 1].x, P[P.length - 1].y);
}
// places along that curve, evenly enough, each with where it stands among her points (`at`: a place between two) and how far along it is
interface On extends Pt { at: number; far: number }
export function along(P: Pt[], step: number): On[] {
  const out: On[] = [{ x: P[0].x, y: P[0].y, at: 0, far: 0 }];
  const curve = (c: Pt, e: Pt, a0: number, a1: number) => {
    const s = out[out.length - 1];
    const n = clamp(Math.ceil((Math.hypot(c.x - s.x, c.y - s.y) + Math.hypot(e.x - c.x, e.y - c.y)) / step), 1, 400);
    for (let k = 1; k <= n; k++) {
      const t = k / n, u = 1 - t, x = u * u * s.x + 2 * u * t * c.x + t * t * e.x, y = u * u * s.y + 2 * u * t * c.y + t * t * e.y, was = out[out.length - 1];
      out.push({ x, y, at: a0 + (a1 - a0) * t, far: was.far + Math.hypot(x - was.x, y - was.y) });
    }
  };
  for (let i = 1; i < P.length - 1; i++) curve(P[i], { x: (P[i].x + P[i + 1].x) / 2, y: (P[i].y + P[i + 1].y) / 2 }, i - 0.5, i + 0.5);
  if (P.length > 1) { const end = P[P.length - 1], from = out[out.length - 1]; curve({ x: (from.x + end.x) / 2, y: (from.y + end.y) / 2 }, end, from.at, P.length - 1); }
  return out;
}
const mix = (list: number[], at: number) => { const i = Math.floor(at), f = at - i; return list[i] * (1 - f) + (list[Math.min(list.length - 1, i + 1)] ?? list[i]) * f; };
const pressures = (stroke: Stroke) => stroke.points.map((p) => (typeof p.p === 'number' && p.p >= 0 && p.p <= 1 ? p.p : 0.5));

interface Box { x0: number; y0: number; x1: number; y1: number }
const boxOf = (P: Pt[], pad: number): Box => P.reduce((b, p) => ({ x0: Math.min(b.x0, p.x - pad), y0: Math.min(b.y0, p.y - pad), x1: Math.max(b.x1, p.x + pad), y1: Math.max(b.y1, p.y + pad) }), { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity });

// A LAYER OF THE STROKE'S OWN, at the caller's own dots: what is rubbed or cut there touches this stroke alone, and it is laid down once, so a stroke crossing itself does not darken and two strokes do
let scratch: HTMLCanvasElement | null = null;
function layered(ctx: CanvasRenderingContext2D, box: Box, draw: (g: CanvasRenderingContext2D) => void): void {
  const m = typeof ctx.getTransform === 'function' ? ctx.getTransform() : null;
  const doc = (ctx.canvas as HTMLCanvasElement | undefined)?.ownerDocument ?? (typeof document === 'undefined' ? null : document);
  if (!m || !doc || m.b || m.c) { draw(ctx); return; }
  const ox = Math.floor(box.x0 * m.a + m.e) - 1, oy = Math.floor(box.y0 * m.d + m.f) - 1;
  const w = Math.ceil(box.x1 * m.a + m.e) - ox + 2, h = Math.ceil(box.y1 * m.d + m.f) - oy + 2;
  if (w < 1 || h < 1 || w * h > 16_000_000) return;
  scratch ??= doc.createElement('canvas');
  if (scratch.width < w) scratch.width = w;
  if (scratch.height < h) scratch.height = h;
  const g = scratch.getContext('2d');
  if (!g) { draw(ctx); return; }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.setLineDash([]);
  g.clearRect(0, 0, w, h);
  g.setTransform(m.a, 0, 0, m.d, m.e - ox, m.f - oy);
  draw(g);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(scratch, 0, 0, w, h, ox, oy, w, h);
  ctx.restore();
}

// a number from 0 to 1 that a square of the sheet always has
export const grainAt = (ix: number, iy: number): number => { let n = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
// THE PAPER'S TOOTH (Fable, Dec 24, 4:01 pm: hard squares of one size read as a printed code): smooth noise at two sizes, about 2 and 5 sheet px, cut with a soft step, laid from the Sheet's own corner and drawn
// smoothed. Charcoal's runs a little longer along one slant, as paper's laid lines do. Three rubbings from one field: a hard one the stroke's edge keeps (ragged, not a clean line), a middling one inside it, and the body's own.
const SIDE = 200, FINE = 2;   // the tile: 200 sheet px square, two dots of it to a sheet px; every square of the noise divides it, so it repeats with no seam
const soft = (from: number, to: number, v: number) => { const x = clamp((v - from) / (to - from)); return x * x * (3 - 2 * x); };
/** noise that changes smoothly, its squares `a` by `b` sheet px, the same again every SIDE */
function noise(u: number, v: number, a: number, b: number, seed: number): number {
  const nu = SIDE / a, nv = SIDE / b, x = u / a, y = v / b, ix = Math.floor(x), iy = Math.floor(y), sx = soft(0, 1, x - ix), sy = soft(0, 1, y - iy);
  const at = (i: number, j: number) => grainAt((((i % nu) + nu) % nu) + seed, (((j % nv) + nv) % nv) + seed * 7);
  const top = at(ix, iy) * (1 - sx) + at(ix + 1, iy) * sx, low = at(ix, iy + 1) * (1 - sx) + at(ix + 1, iy + 1) * sx;
  return top * (1 - sy) + low * sy;
}
export type Grain = 'charcoal' | 'crayon';
/** the paper at a place (sheet px), 0 to 1 */
export function paperAt(kind: Grain, x: number, y: number): number {
  if (kind === 'crayon') return 0.55 * noise(x, y, 2, 2, 131) + 0.45 * noise(x, y, 5, 5, 409);
  const u = x + y, v = x - y;   // across the slant and along it
  return 0.55 * noise(u, v, 2.5, 5, 11) + 0.45 * noise(u, v, 8, 20, 257);
}
/** how much of the stroke the paper takes back there: in the body, at the very edge, and between them */
export const rubAt = (kind: Grain, n: number): [number, number, number] => (kind === 'charcoal' ? [0.9 * soft(0.4, 0.74, n), soft(0.32, 0.54, n), 0.9 * soft(0.4, 0.64, n)] : [soft(0.52, 0.64, n), soft(0.38, 0.52, n), soft(0.47, 0.6, n)]);

const tiles = new Map<Grain, HTMLCanvasElement[]>();
function tilesOf(doc: Document, kind: Grain): HTMLCanvasElement[] | null {
  const made = tiles.get(kind);
  if (made) return made;
  const size = SIDE * FINE, three = [0, 1, 2].map(() => doc.createElement('canvas'));
  const pens = three.map((c) => { c.width = c.height = size; return c.getContext('2d'); });
  if (pens.some((g) => !g)) return null;
  const imgs = pens.map((g) => g!.createImageData(size, size));
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const rub = rubAt(kind, paperAt(kind, x / FINE, y / FINE)), at = (y * size + x) * 4 + 3;
    for (let i = 0; i < 3; i++) imgs[i].data[at] = Math.round(255 * rub[i]);
  }
  pens.forEach((g, i) => g!.putImageData(imgs[i], 0, 0));
  tiles.set(kind, three);
  return three;
}
function tooth(g: CanvasRenderingContext2D, kind: Grain, which: 0 | 1 | 2, box: Box, unit: number): void {
  const doc = (g.canvas as HTMLCanvasElement | undefined)?.ownerDocument;
  if (!doc || typeof DOMMatrix === 'undefined') return;
  const tile = tilesOf(doc, kind)?.[which];
  const pattern = tile ? g.createPattern(tile, 'repeat') : null;
  if (!pattern) return;
  pattern.setTransform(new DOMMatrix().scaleSelf(unit / FINE, unit / FINE));
  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.globalAlpha = 1;
  g.imageSmoothingEnabled = true;
  g.fillStyle = pattern;
  g.fillRect(box.x0, box.y0, box.x1 - box.x0, box.y1 - box.y0);
  g.restore();
}
/** a grainy stroke: all of it rubbed hard, laid back a little way in and rubbed less, laid back again in its body and rubbed as the body is: the paper bites harder toward the edge */
function grainy(g: CanvasRenderingContext2D, kind: Grain, box: Box, unit: number, lay: (wide: number) => void): void {
  lay(1);
  tooth(g, kind, 1, box, unit);
  lay(0.8);
  tooth(g, kind, 2, box, unit);
  lay(0.55);
  tooth(g, kind, 0, box, unit);
}

function line(g: CanvasRenderingContext2D, job: BrushJob, cap: CanvasLineCap, join: CanvasLineJoin): void {
  const { P, width, paint } = job;
  g.strokeStyle = paint;
  g.fillStyle = paint;
  g.lineWidth = width;
  g.lineCap = cap;
  g.lineJoin = join;
  if (P.length === 1) { g.beginPath(); g.arc(P[0].x, P[0].y, width / 2, 0, Math.PI * 2); g.fill(); return; }
  path(g, P);
  g.stroke();
}

/** The Brush Pen's half widths along her stroke: by how hard she pressed with a pen, by how fast she went with a mouse (her points stand further apart), six to one, both ends drawn out to a point. */
export function brushPenDots(job: BrushJob): { x: number; y: number; r: number }[] {
  const { P, width, unit, stroke } = job;
  const p = pressures(stroke);
  const speed = P.map((q, i) => {
    const near = [P[i - 1], P[i + 1]].filter(Boolean).map((o) => Math.hypot(o.x - q.x, o.y - q.y) / unit);
    const s = near.length ? near.reduce((a, b) => a + b, 0) / near.length : 0;
    return 1 - clamp((s - 3) / 22);
  });
  const soft = speed.map((_, i) => { const around = speed.slice(Math.max(0, i - 2), i + 3); return around.reduce((a, b) => a + b, 0) / around.length; });
  const how = job.pressed ? p : stroke.shape ? p.map(() => 0.7) : soft;
  const dots = along(P, Math.max(width * 0.2, 0.6 * unit));
  const whole = dots[dots.length - 1].far, taper = Math.min(whole * 0.3, width * 2.5);
  return dots.map((d) => {
    const end = taper > 0 ? Math.min(1, d.far / taper, (whole - d.far) / taper) : 1;
    return { x: d.x, y: d.y, r: (width / 2) * (1 / 6 + (5 / 6) * mix(how, d.at)) * (1 / 6 + (5 / 6) * clamp(end)) };
  });
}

// every piece wound the same way, so pieces lying over one another are one shape
function piece(g: CanvasRenderingContext2D, q: Pt[]): void {
  let area = 0;
  for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; area += a.x * b.y - b.x * a.y; }
  const way = area < 0 ? [...q].reverse() : q;
  g.moveTo(way[0].x, way[0].y);
  for (let i = 1; i < way.length; i++) g.lineTo(way[i].x, way[i].y);
  g.closePath();
}
// a flat edge held at a slant and drawn along her stroke: broad across it, thin along it
function edge(g: CanvasRenderingContext2D, job: BrushJob, degrees: number, thin: number, spots: On[]): Pt {
  const half = job.width / 2, rad = (degrees * Math.PI) / 180;
  const v = { x: Math.cos(rad) * half, y: -Math.sin(rad) * half };
  const t = job.width * thin;
  g.fillStyle = job.paint;
  g.beginPath();
  if (spots.length === 1) { const a = spots[0]; piece(g, [{ x: a.x - v.x, y: a.y - v.y }, { x: a.x - v.x + t / 2, y: a.y - v.y + t / 2 }, { x: a.x + v.x, y: a.y + v.y }, { x: a.x + v.x - t / 2, y: a.y + v.y - t / 2 }]); }
  for (let i = 1; i < spots.length; i++) {
    const a = spots[i - 1], b = spots[i], len = Math.hypot(b.x - a.x, b.y - a.y);
    if (!len) continue;
    piece(g, [{ x: a.x - v.x, y: a.y - v.y }, { x: b.x - v.x, y: b.y - v.y }, { x: b.x + v.x, y: b.y + v.y }, { x: a.x + v.x, y: a.y + v.y }]);
    const n = { x: (-(b.y - a.y) / len) * (t / 2), y: ((b.x - a.x) / len) * (t / 2) };
    piece(g, [{ x: a.x + n.x, y: a.y + n.y }, { x: b.x + n.x, y: b.y + n.y }, { x: b.x - n.x, y: b.y - n.y }, { x: a.x - n.x, y: a.y - n.y }]);
  }
  g.fill();
  return v;
}

// the airbrush's one soft dot, made once for each color
const dabs = new Map<string, HTMLCanvasElement>();
function dab(doc: Document, paint: string): HTMLCanvasElement | null {
  let c = dabs.get(paint);
  if (c) return c;
  c = doc.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  if (!g) return null;
  g.fillStyle = paint;
  g.fillRect(0, 0, 64, 64);
  g.globalCompositeOperation = 'destination-in';
  const fade = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, 'rgba(0,0,0,.2)');
  fade.addColorStop(0.55, 'rgba(0,0,0,.09)');
  fade.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, 64, 64);
  if (dabs.size > 40) dabs.clear();
  dabs.set(paint, c);
  return c;
}

// Printed tone: the dots (at 45 degrees) and the lines stand on one grid of the Sheet, not of the stroke, so two strokes side by side meet with no seam
export function toneDots(box: Box, unit: number): Pt[] {
  const h = (6 * unit) / Math.SQRT2, out: Pt[] = [];
  for (let i = Math.floor(box.x0 / h); i <= Math.ceil(box.x1 / h); i++) for (let j = Math.floor(box.y0 / h); j <= Math.ceil(box.y1 / h); j++) if (((i + j) & 1) === 0) out.push({ x: i * h, y: j * h });
  return out;
}

/** Her stroke, with one of the eleven. The caller has set the see-through (`globalAlpha`) and saves and restores around it. */
export function paintBrush(job: BrushJob): void {
  const { ctx, tip, P, paint, width, unit, alpha, stroke, pressed } = job;
  const box = boxOf(P, width + 2 * unit);
  if (tip === 'fineliner') { line(ctx, job, 'round', 'round'); return; }
  if (tip === 'signpen') { line(ctx, job, 'square', 'bevel'); return; }
  if (tip === 'brushpen') { ctx.fillStyle = paint; fillDots(ctx, brushPenDots(job)); return; }
  if (tip === 'broadnib') { edge(ctx, job, 40, 0.12, along(P, 1.5 * unit)); return; }
  if (tip === 'flat') {
    layered(ctx, box, (g) => {
      const spots = along(P, 1.5 * unit);
      const v = edge(g, job, 45, 0.16, spots);
      // a few dry streaks along it
      g.globalCompositeOperation = 'destination-out';
      g.globalAlpha = 0.6;
      g.lineWidth = 0.9 * unit;
      g.setLineDash([22 * unit, 7 * unit]);
      for (const off of [-0.62, 0.08, 0.55]) { g.beginPath(); spots.forEach((s, i) => (i ? g.lineTo(s.x + v.x * off, s.y + v.y * off) : g.moveTo(s.x + v.x * off, s.y + v.y * off))); g.stroke(); }
      g.setLineDash([]);
    });
    return;
  }
  if (tip === 'wash') {
    // broad and see-through, a little darker at its edge
    layered(ctx, box, (g) => {
      line(g, job, 'round', 'round');
      g.globalCompositeOperation = 'destination-out';
      g.globalAlpha = 0.35;
      line(g, { ...job, width: width * 0.68 }, 'round', 'round');
    });
    return;
  }
  if (tip === 'airbrush') {
    const doc = (ctx.canvas as HTMLCanvasElement | undefined)?.ownerDocument;
    const soft = doc ? dab(doc, paint) : null;
    const spots = P.length === 1 ? [{ ...P[0], at: 0, far: 0 }] : along(P, Math.max(width / 8, unit));
    for (const s of spots) {
      if (soft) ctx.drawImage(soft, s.x - width / 2, s.y - width / 2, width, width);
      else { ctx.fillStyle = paint; ctx.beginPath(); ctx.arc(s.x, s.y, width / 3, 0, Math.PI * 2); ctx.fill(); }
    }
    return;
  }
  if (tip === 'charcoal') {
    const p = pressures(stroke), hard = pressed ? p.reduce((a, b) => a + b, 0) / p.length : 0.5;
    ctx.globalAlpha *= 0.75 + 0.5 * hard;   // darker when pressed
    layered(ctx, box, (g) => {
      const dots = along(P, Math.max(width * 0.25, unit)).map((d) => ({ x: d.x, y: d.y, r: (width / 2) * (0.72 + 0.4 * (pressed ? mix(p, d.at) : 0.5)) }));
      grainy(g, 'charcoal', box, unit, (wide) => { g.fillStyle = paint; fillDots(g, dots.map((d) => ({ ...d, r: d.r * wide }))); });
    });
    return;
  }
  if (tip === 'crayon') { layered(ctx, box, (g) => grainy(g, 'crayon', box, unit, (wide) => line(g, { ...job, width: width * wide }, 'round', 'round'))); return; }
  if (tip === 'dottone' || tip === 'hatching') {
    // how see-through sets how big the dots are and how close the lines, not how faint
    ctx.globalAlpha = 1;
    layered(ctx, box, (g) => {
      line(g, job, 'round', 'round');
      g.globalCompositeOperation = 'destination-in';
      g.beginPath();
      if (tip === 'dottone') {
        const r = 6 * unit * (0.12 + 0.3 * alpha);
        g.fillStyle = paint;
        for (const d of toneDots(box, unit)) { g.moveTo(d.x + r, d.y); g.arc(d.x, d.y, r, 0, Math.PI * 2); }
        g.fill();
        return;
      }
      const gap = unit * (3.5 + (1 - alpha) * 10) * Math.SQRT2;
      g.strokeStyle = paint;
      g.lineWidth = 1.2 * unit;
      for (let k = Math.floor((box.x0 + box.y0) / gap); k <= Math.ceil((box.x1 + box.y1) / gap); k++) { g.moveTo(box.x0, k * gap - box.x0); g.lineTo(box.x1, k * gap - box.x1); }
      g.stroke();
    });
  }
}
