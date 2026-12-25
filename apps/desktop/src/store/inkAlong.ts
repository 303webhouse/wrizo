// A NAME ALONG A LINE (MAPS; Nick's yes of Dec 24; Fable, 1:59 pm: "one saved word on the stroke, along: 'look' (the map's capitals) or 'typed' (hers); nothing else new"). A piece of lettering whose points are the
// line she drew, straight or bent: her words stand along it, spaced out to its length, in the look's own lettering. It is read left to right however she drew it. Pure but for the canvas handed in.
import { LOOK_COLOURS, type LookName } from '../studio/map/looks/names';
import { paintAgain } from './mapLines';
import type { Letter, Stroke, StrokePoint } from '../types';

/** a name's letters as she draws it, in the sheet's pixels (as lettering's sizes are kept: inkLetter.ts) */
const NAME_PX = 34;
type Pt = { x: number; y: number };

export const isAlong = (stroke: Stroke): boolean => stroke.along === 'look' || stroke.along === 'typed';

/** the lettering her drawn line becomes: where it lies, no words yet, and their size */
export function alongLetter(points: readonly StrokePoint[], sheetW: number): Letter {
  const xs = points.map((p) => p.x), ys = points.map((p) => p.y);
  return { kind: 'text', a: { x: Math.min(...xs), y: Math.min(...ys) }, b: { x: Math.max(...xs), y: Math.max(...ys) }, text: '', size: NAME_PX / (sheetW || 1) };
}

/** the faces the looks set their names in (map-looks.css, 64-place-signs.css); a look not here takes the theme's label face */
const FACES: Partial<Record<LookName, { family: string; weight: number; italic?: true }>> = {
  ink: { family: "'EB Garamond Variable', Georgia, serif", weight: 500, italic: true },
  chart: { family: "'EB Garamond Variable', Georgia, serif", weight: 500 },
  hex: { family: "'Wrizo Hex Names', sans-serif", weight: 600 },
  arbor: { family: "'EB Garamond Variable', Georgia, serif", weight: 600 },
  flux: { family: "'Rajdhani', sans-serif", weight: 600 },
};

/** how far a point lies from the line, in the line's own units */
function awayFrom(P: readonly Pt[], x: number, y: number): number {
  let best = Infinity;
  for (let i = 1; i < P.length; i += 1) {
    const a = P[i - 1], b = P[i], dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(x - a.x - t * dx, y - a.y - t * dy));
  }
  return best;
}
/** whether a press at (x, y) is on the name: near its line, not merely inside the box round a slanting one */
export const onName = (stroke: Stroke, x: number, y: number): boolean => !!stroke.letter && awayFrom(stroke.points, x, y) <= stroke.letter.size;

export interface Set1 { ch: string; x: number; y: number; a: number }
/**
 * Where each letter of a name stands on its line: `P` in picture points, `widths` as the canvas measures them at `size`. Spread from end to end when the line is longer than the word, made smaller (never under
 * a third) when it is shorter, and turned to the line under it, taken over a letter's own length so that a hand's tremble does not shake them.
 */
export function standing(P: readonly Pt[], chars: readonly string[], widths: readonly number[], size: number): { size: number; set: Set1[] } {
  const line = P.length > 1 && P[P.length - 1].x < P[0].x ? [...P].reverse() : P;
  const run = [0];
  for (let i = 1; i < line.length; i += 1) run.push(run[i - 1] + Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y));
  const long = run[run.length - 1];
  const at = (d: number): Pt => {
    const s = Math.max(0, Math.min(long, d));
    let i = 1;
    while (i < run.length - 1 && run[i] < s) i += 1;
    const t = (s - run[i - 1]) / (run[i] - run[i - 1] || 1);
    return { x: line[i - 1].x + (line[i].x - line[i - 1].x) * t, y: line[i - 1].y + (line[i].y - line[i - 1].y) * t };
  };
  const n = chars.length, wide = widths.reduce((s, w) => s + w, 0), air = size * 0.08, need = wide + air * Math.max(0, n - 1);
  const k = need > long ? Math.max(1 / 3, long / need) : 1;
  const gap = n > 1 ? Math.max(air * k, (long - wide * k) / (n - 1)) : 0;
  let d = (long - (wide * k + gap * Math.max(0, n - 1))) / 2;
  const set = chars.map((ch, i) => {
    const mid = d + (widths[i] * k) / 2, p = at(mid), a = at(mid - size * k * 0.6), b = at(mid + size * k * 0.6);
    d += widths[i] * k + gap;
    return { ch, x: p.x, y: p.y, a: Math.atan2(b.y - a.y, b.x - a.x) };
  });
  return { size: size * k, set };
}

/** paint a name along its line: in the look's lettering, with a little of the look's paper round it where the look has its own */
export function paintAlong(ctx: CanvasRenderingContext2D, stroke: Stroke, sheetW: number, paint: string, look?: string): void {
  const letter = stroke.letter!, P = stroke.points.map((p) => ({ x: p.x * sheetW, y: p.y * sheetW }));
  if (P.length < 2) return;
  const words = letter.text.replace(/\s+/g, ' ').trim();
  if (!words) {
    // while her words are being typed her line stands, faint and broken; a line with no words is not kept
    ctx.globalAlpha *= 0.55; ctx.strokeStyle = paint; ctx.lineWidth = 1.5; ctx.setLineDash([5, 6]);
    ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); ctx.setLineDash([]);
    return;
  }
  const own = look ? FACES[look as LookName] : undefined;
  const el = ctx.canvas as HTMLCanvasElement | undefined;
  const worn = typeof getComputedStyle !== 'undefined' && el?.isConnected ? getComputedStyle(el).getPropertyValue('--font-chromeLabel').trim() : '';
  const family = own?.family ?? (worn || "'EB Garamond Variable', Georgia, serif");
  const chars = Array.from(stroke.along === 'look' ? words.toLocaleUpperCase() : words);
  const font = (s: number) => `${own?.italic ? 'italic ' : ''}${own?.weight ?? 600} ${s}px ${family}`;
  const base = letter.size * sheetW;
  ctx.font = font(base);
  // the look's face may not be here yet: the drawing is painted again when it has come
  const faces = typeof document !== 'undefined' ? document.fonts : undefined;
  if (faces && !faces.check(ctx.font, chars.join(''))) void faces.load(ctx.font, chars.join('')).then(paintAgain).catch(() => {});
  const { size, set } = standing(P, chars, chars.map((c) => ctx.measureText(c).width), base);
  ctx.font = font(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const halo = look ? LOOK_COLOURS[look as LookName]?.halo : undefined;
  const each = (lay: (ch: string) => void) => set.forEach((s) => { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.a); lay(s.ch); ctx.restore(); });
  if (halo) { ctx.strokeStyle = halo; ctx.lineWidth = size * 0.2; each((ch) => ctx.strokeText(ch, 0, 0)); }
  ctx.fillStyle = paint;
  each((ch) => ctx.fillText(ch, 0, 0));
}
