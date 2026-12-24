// HER RIVERS, ROADS AND BORDERS IN THE SAND (NOMAD; Fable, Dec 24, 1:26 am; the Wrizors' 2-both-ways/map-nomad-2d). The land's light comes from the upper left (looks/sand.ts), and so does this one: what is DUG is dark on
// its upper left side and lit on its lower right lip; what STANDS is the other way round.
//   a river   a bed dug in the sand, wider as it goes
//   a road    short tracks pressed one after the other, as the Timeline's marks are
//   a border  a row of small stones, a large one and a small one in turn
// A few passes of plain strokes, no picture and no blur, so a line under her pen is drawn at once. Nothing is random: the same line is the same line.
import type { LineHand } from '../../../store/mapLines';

interface Sand { lo: string; mid: string; hi: string; top: string }
type Pt = { x: number; y: number };
/** where another theme wears this look: the figures of looks/draws.ts */
const WORN: Record<'day' | 'night', Sand> = { day: { lo: '#A98D5E', mid: '#E6D5AE', hi: '#FAF1D8', top: '#FFFDF3' }, night: { lo: '#190809', mid: '#341413', hi: '#8C3A2D', top: '#D8735A' } };
function sandNow(night: boolean): Sand {
  const worn = WORN[night ? 'night' : 'day'];
  if (typeof document === 'undefined') return worn;
  const s = getComputedStyle(document.documentElement), at = (k: string) => s.getPropertyValue(`--nomad-sand-${k}`).trim(), live = { lo: at('lo'), mid: at('mid'), hi: at('hi'), top: at('top') };
  return Object.values(live).every(Boolean) ? live : worn;
}

const REACHES = 8;   // a river widens in this many steps, each a little over the last

function along(ctx: CanvasRenderingContext2D, P: readonly Pt[], from: number, to: number, off: number): void {
  ctx.beginPath();
  for (let i = from; i <= to; i += 1) { if (i === from) ctx.moveTo(P[i].x + off, P[i].y + off); else ctx.lineTo(P[i].x + off, P[i].y + off); }
  ctx.stroke();
}

/** points every `gap` along the line, the first half a gap in */
export function stones(P: readonly Pt[], gap: number): Pt[] {
  const out: Pt[] = [];
  let next = gap / 2, gone = 0;
  for (let i = 1; i < P.length; i += 1) {
    const dx = P[i].x - P[i - 1].x, dy = P[i].y - P[i - 1].y, len = Math.sqrt(dx * dx + dy * dy);
    while (len > 0 && next <= gone + len) { const u = (next - gone) / len; out.push({ x: P[i - 1].x + dx * u, y: P[i - 1].y + dy * u }); next += gap; }
    gone += len;
  }
  return out;
}

export function drawInSand(ctx: CanvasRenderingContext2D, line: 'river' | 'road' | 'border', P: readonly Pt[], sheetW: number, sand: Sand): void {
  const s = Math.max(0.95, sheetW / 1600), last = P.length - 1;
  ctx.lineJoin = 'round';
  if (line === 'river') {
    ctx.lineCap = 'round';
    const steps = Math.min(REACHES, last);
    // a dark rim all round first: where the bed runs along the light neither lip shows, and the river would be lost
    for (const [ink, off, more] of [[sand.lo, -0.4, 2.6], [sand.top, 1.35, 0.9], [sand.lo, -0.9, 0.8], [sand.mid, 0.3, -0.3]] as const) {
      ctx.strokeStyle = ink;
      for (let n = 0; n < steps; n += 1) { ctx.lineWidth = (2.6 + (4.6 * (n + 0.5)) / steps + more) * s; along(ctx, P, Math.floor((n * last) / steps), Math.floor(((n + 1) * last) / steps), off * s); }
    }
    return;
  }
  if (line === 'road') {
    ctx.lineCap = 'butt';
    ctx.setLineDash([11 * s, 6.5 * s]);
    for (const [ink, off, wide] of [[sand.top, 1.4, 3.2], [sand.lo, -1, 3.6], [sand.mid, 0.2, 2.6]] as const) { ctx.strokeStyle = ink; ctx.lineWidth = wide * s; along(ctx, P, 0, last, off * s); }
    return;
  }
  const row = stones(P, 11 * s), size = (i: number) => (i % 2 ? 1.9 : 2.9) * s;
  for (const [ink, off, part] of [[sand.lo, 1.2, 1.12], [sand.hi, 0, 1], [sand.top, -0.6, 0.55]] as const) {
    ctx.fillStyle = ink;
    ctx.beginPath();
    row.forEach((p, i) => { const r = size(i) * part, x = p.x + off * s, y = p.y + off * s; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 2 * Math.PI); });
    ctx.fill();
  }
}

export const sandLine: LineHand = (ctx, line, P, sheetW, night) => drawInSand(ctx, line, P, sheetW, sandNow(night));
