// HER LAND ON A GRID OF POINTS (MAPS): its ground's height in map units, row by row from the top left, the sea marked and how far from shore each sea point is. One gathering for the 3D file (save3d.ts) and for
// Stand Here (stand/walk.ts). Pure.
import type { Land } from '../../land/land';
import { sampleAt } from '../field';
import { groundOf, windowOf, type Field } from '../ground';

export interface LandGrid { nx: number; ny: number; height: Float32Array; sea: Uint8Array; out: Float32Array }
/** a point every 5 map units: 64,521 of them, which 16 bits can count */
export const NX = 321, NY = 201;

export function landGrid(land: Land, nx = NX, ny = NY): LandGrid {
  const win = windowOf(400, 250), g = groundOf(land, win), n = nx * ny;
  const at = (f: Field, x: number, y: number): number => sampleAt(f, win.w, win.h, (x - win.x0) * win.k - 0.5, (y - win.y0) * win.k - 0.5);
  const height = new Float32Array(n), sea = new Uint8Array(n), out = new Float32Array(n);
  for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) {
    const p = j * nx + i, x = (i * 1600) / (nx - 1), y = (j * 1000) / (ny - 1), far = at(g.sea, x, y);
    if (far > 0) { sea[p] = 1; out[p] = far / win.k; } else height[p] = Math.max(0, at(g.height, x, y));
  }
  return { nx, ny, height, sea, out };
}
