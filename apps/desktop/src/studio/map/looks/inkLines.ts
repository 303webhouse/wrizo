// HER RIVERS, ROADS AND BORDERS IN INK AND WASH (MAPS; Fable, Dec 24, 2:12 am; the road and the river are the Wrizors' 8-looks/how-they-were-drawn/inkwash.py). Plain strokes, nothing blurred and nothing random, so a line
// under her pen is drawn at once and the same line is the same line. This look's sheet is light by day and by night, so its lines do not turn with the room.
//   a river   two ink banks and a little of the sea's wash between them, wider as it goes, open at its mouth
//   a road    short round dashes in a red-brown ink
//   a border  a dash and a dot in ink on a band of soft rose wash, as a colourist edged a country
import type { LineHand } from '../../../store/mapLines';

type Pt = { readonly x: number; readonly y: number };

export function run(ctx: CanvasRenderingContext2D, P: readonly Pt[], from: number, to: number): void {
  ctx.beginPath();
  ctx.moveTo(P[from].x, P[from].y);
  for (let i = from + 1; i <= to; i += 1) ctx.lineTo(P[i].x, P[i].y);
  ctx.stroke();
}

const REACHES = 8;   // a river widens in this many steps

/** two banks and the water between them, from `w0` wide at its source to `w1` at its mouth (map units of `s` pixels). All the banks first, then all the water, so no reach's bank crosses another's water; the last
 * bank is cut square and the water runs a little past it, so the mouth stands open. The banks are solid: a see-through one would bead where two reaches meet */
export function banked(ctx: CanvasRenderingContext2D, P: readonly Pt[], s: number, w0: number, w1: number, bank: string, water: string): void {
  const last = P.length - 1, steps = Math.min(REACHES, last);
  const at = (n: number) => Math.round((n * last) / steps), wide = (n: number) => w0 + ((w1 - w0) * (n + 0.5)) / steps;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = bank;
  for (let n = 0; n < steps; n += 1) { ctx.lineCap = n === steps - 1 ? 'butt' : 'round'; ctx.lineWidth = (wide(n) + 1.3) * s; run(ctx, P, at(n), at(n + 1)); }
  ctx.strokeStyle = water;
  ctx.lineCap = 'round';
  for (let n = 0; n < steps; n += 1) { ctx.lineWidth = (wide(n) - 0.2) * s; run(ctx, P, at(n), at(n + 1)); }
}

export const inkLine: LineHand = (ctx, line, P, sheetW) => {
  const s = Math.max(0.75, sheetW / 1600), last = P.length - 1;
  if (line === 'river') { banked(ctx, P, s, 1.4, 6.4, '#433B37', '#B8C9C6'); return; }   // the wash is #8FB0B4 six parts to the paper's four
  ctx.lineJoin = 'round';
  if (line === 'road') {
    ctx.strokeStyle = '#6B2A1C';
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.7 * s;
    ctx.setLineDash([9 * s, 7.5 * s]);
    run(ctx, P, 0, last);
    return;
  }
  ctx.lineCap = 'butt';
  ctx.strokeStyle = 'rgba(178,90,74,.32)';
  ctx.lineWidth = 8 * s;
  run(ctx, P, 0, last);
  ctx.strokeStyle = '#2B2320';
  ctx.lineWidth = 1.5 * s;
  ctx.setLineDash([11 * s, 4 * s, 1.5 * s, 4 * s]);
  run(ctx, P, 0, last);
};
