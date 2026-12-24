// WHAT IS PRINTED ON THE SHEET, OVER MACHINA'S MODEL (MAPS; Fable, Dec 24, 6:14 am: "Everything printed on the sheet stays as in 2D: the grid, its letters and numbers, north"). Made by draw.ts itself, from a land that
// is all water, so it stands exactly where her lines have it. On the page: it sets type, which the worker does not.
import { H, SEA, W, type Land } from '../../land/land';
import { drawLand } from '../draw';
import { paint } from '../paint';

const PRINTED = new Set(['grid', 'margin', 'frame', 'ticks', 'letters', 'north', 'N']);
const NONE: Land = { shape: 'drawn', side: 'west', z: new Uint8Array(W * H).fill(SEA - 20) };

// kept for the last few sizes: working it out takes some milliseconds of the page's own thread
const kept = new Map<string, ReturnType<typeof drawLand>['layers']>();

/** lay the sheet's edge on a map `w` by `h` (her map's own measure, not the picture's dots: the context is scaled to it) */
export function printedOn(ctx: CanvasRenderingContext2D, w: number, h: number, night: boolean): void {
  const key = `${w} ${h} ${night}`;
  let layers = kept.get(key);
  if (!layers) {
    layers = drawLand(NONE, w, h, { night }).layers.filter((l) => PRINTED.has(l.name));
    if (kept.size >= 4) kept.delete(kept.keys().next().value!);
    kept.set(key, layers);
  }
  paint(ctx, { w, h, layers });
}
