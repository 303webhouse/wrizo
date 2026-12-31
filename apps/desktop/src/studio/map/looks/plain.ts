// THE PLAIN LAND IN A LOOK'S COLOURS (MAPS; map-looks-dec23.md: "Trying one on: the plain land in that look's colours stands at once, the finished picture fades in"). Its shore and its lakes, filled, and nothing more:
// drawn on the page in a moment, while the worker draws the picture.
import { read } from '../../land/land';
import { linesOf, type Ring } from '../../land/lines';
import { SHEET_H, SHEET_W, windowOf } from '../ground';
import type { LookName } from './names';

/** each look's land and water, near enough to its picture's own */
export const PLAIN: Partial<Record<LookName, { land: string; sea: string; night?: { land: string; sea: string } }>> = {
  ink: { land: '#F5EFE1', sea: '#E2E5DC' },
  arbor: { land: '#D5D3A6', sea: '#EADCBB' },
  flux: { land: '#12405C', sea: '#0B1B2A' },
  chart: { land: '#E9DAB2', sea: '#DDECEB' },
  hex: { land: '#EEE5C8', sea: '#C4DCDC' },
  sand: { land: '#E6D5AE', sea: '#D9C79F', night: { land: '#341413', sea: '#240D0E' } },
  fugue: { land: '#FFFFFF', sea: '#C6C8C6', night: { land: '#4A5158', sea: '#08090B' } },   // its picture is the new map's alone; in small it is just this, a tone on a tone
};

export function plainLand(held: string, w: number, h: number, look: LookName, night: boolean): HTMLCanvasElement | null {
  const land = read(held), colours = PLAIN[look];
  if (!land || !colours) return null;
  const { land: ground, sea } = (night && colours.night) || colours;
  const canvas = document.createElement('canvas'), { k, x0, y0 } = windowOf(w, h);
  canvas.width = w; canvas.height = h;
  // a star chart or a town (MAPS) has no shore to fill: its sheet's own ground, until its picture arrives
  if (land.scene) { const flat = canvas.getContext('2d')!; flat.fillStyle = look === 'flux' ? sea : ground; flat.fillRect(0, 0, w, h); return canvas; }
  const ctx = canvas.getContext('2d')!, lines = linesOf(land);
  const fill = (rings: Ring[], colour: string) => {
    ctx.beginPath();
    for (const ring of rings) { ring.points.forEach(([x, y], i) => { const px = (x * SHEET_W - x0) * k, py = (y * SHEET_H - y0) * k; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }); ctx.closePath(); }
    ctx.fillStyle = colour; ctx.fill('evenodd');
  };
  ctx.fillStyle = sea; ctx.fillRect(0, 0, w, h);
  fill(lines.coasts, ground);
  fill(lines.lakes, sea);
  return canvas;
}
