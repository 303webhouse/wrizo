// MAP LOOKS: THE HANDS HER MAP IS LAID ON HER PAGE WITH (from pageMap.ts; Fable, Jan 1, 2027): shapes, rings, names, her own drawing and the title's strap, for the engraved map and for the whole one (pageWhole.ts).
import { renderStroke, strokeWidth } from '../../../store/ink';
import type { Stroke } from '../../../types';
import type { Win } from '../field';
import type { Op } from './pageFrame';
import { strapOps } from './pageFrame';
import { PAGE_INK, type Placed } from './pagePlan';

export const FACE = "'EB Garamond Variable', Georgia, serif";
export const sheet = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!]; };
/** the two colours everything on the map is laid in: the one ink and the page's white, or a look's own */
export interface Inks { ink: string; paper: string; /** the strap's curls, which lie on the sea: the paper's colour over a deep one */ curl?: string }
export const PAGE_INKS: Inks = { ink: PAGE_INK, paper: '#FFFFFF' };

export function layOps(ctx: CanvasRenderingContext2D, ops: readonly Op[], inks: Inks = PAGE_INKS): void {
  const of = (c: string): string => (c === PAGE_INK ? inks.ink : c === '#FFFFFF' ? inks.paper : c);
  for (const op of ops) {
    const path = new Path2D(op.d);
    if (op.fill) { ctx.globalAlpha = op.alpha ?? 1; ctx.fillStyle = of(op.fill); ctx.fill(path); ctx.globalAlpha = 1; }
    if (op.stroke) { ctx.strokeStyle = op.round && inks.curl ? inks.curl : of(op.stroke); ctx.lineWidth = op.width ?? 1; ctx.lineCap = op.round ? 'round' : 'butt'; ctx.lineJoin = 'round'; ctx.stroke(path); }
  }
}
/** her drawing, on a sheet of its own, so that an erase takes only her ink; then all of it in the one ink. Her pen is as wide as it was on a 2560 screen (the sheet 1619 across) */
export function layDrawing(ctx: CanvasRenderingContext2D, drawing: readonly Stroke[], win: Win): void {
  if (!drawing.length) return;
  const [layer, l] = sheet(win.w, win.h), across = 1600 * win.k, per = across / 1619;
  l.translate(-win.x0 * win.k, -win.y0 * win.k);
  for (const s of drawing) renderStroke(l, s, across, PAGE_INK, strokeWidth(s) * per);
  l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-in'; l.fillStyle = PAGE_INK; l.fillRect(0, 0, win.w, win.h);
  ctx.drawImage(layer, 0, 0);
}
/** a place is a plain ring, on ground left clear round it */
export function layRing(ctx: CanvasRenderingContext2D, d: { x: number; y: number }, u: number): void {
  const dot = (r: number, fill: string) => { ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); };
  dot(9 * u, '#FFFFFF');
  ctx.beginPath(); ctx.arc(d.x, d.y, 6.2 * u, 0, Math.PI * 2); ctx.strokeStyle = PAGE_INK; ctx.lineWidth = 1.4 * u; ctx.stroke();
  dot(2.2 * u, PAGE_INK);
}
/** every line stops short of her words: the white set round them on white paper shows nothing but the gap */
export function layWords(ctx: CanvasRenderingContext2D, text: string, at: Placed, font: string, u: number): void {
  ctx.font = font; ctx.textAlign = at.align; ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5 * u; ctx.strokeText(text, at.x, at.y);
  ctx.fillStyle = PAGE_INK; ctx.fillText(text, at.x, at.y);
}
/** her title on its strap, in spaced capitals, letter by letter so that every browser spaces it the same */
export function layTitle(ctx: CanvasRenderingContext2D, at: { x: number; y: number }, title: { half: number; size: number }, caps: string, u: number, inks: Inks = PAGE_INKS): void {
  ctx.save();
  ctx.translate(at.x, at.y);
  layOps(ctx, strapOps(title.half, u), inks);
  ctx.font = `600 ${title.size}px ${FACE}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = inks.ink;
  const gap = title.size * 0.095, letters = [...caps], steps = letters.map((c) => ctx.measureText(c).width);
  let x = -(steps.reduce((a, b) => a + b, 0) + gap * (letters.length - 1)) / 2;
  letters.forEach((c, i) => { ctx.fillText(c, x, title.size * 0.34); x += steps[i] + gap; });
  ctx.restore();
}
/** the edge outside the border comes off; turned, the whole goes round a quarter and reads from the bottom up */
export async function cutAndTurn(canvas: HTMLCanvasElement, cut: number, w: number, h: number, turned: boolean | undefined): Promise<{ png: Blob; width: number; height: number } | null> {
  const [out, o] = sheet(turned ? h : w, turned ? w : h);
  if (turned) { o.translate(0, w); o.rotate(-Math.PI / 2); }
  o.drawImage(canvas, cut, cut, w, h, 0, 0, w, h);
  const png = await new Promise<Blob | null>((done) => out.toBlob(done, 'image/png'));
  return png ? { png, width: out.width, height: out.height } : null;
}
