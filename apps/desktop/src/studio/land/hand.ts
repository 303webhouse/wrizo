// THE HANDS: WHAT SHE DRAWS BECOMES THE APP'S OWN LAND (MOBILE-B; Fable, Dec 23, terrain-build-brief-dec23.md part B; the Wrizors' trial, 10-draw-terrain). Pure: no screen, no saving, no AI, no clock and no chance
// (`noise` in ./land.ts gives the same number for a place every time). Her strokes are pressed into the same 96 by 60 heights a random land has, so what comes out is an ordinary land that everything else already draws
// and saves. A path is points in map units, 1600 across and 1000 down, and a brush's radius is in the same units. Every function gives back a new land and never changes the one it was given.
//   land   ground comes up to just over the sea, no higher (a hand-drawn plain stays under 112, so the app draws no contour she didn't raise)
//   fill   an outline whose ends have met: everything inside it is land
//   water  takes land away: bays, lakes, straits
//   raise  and lower, along a drag, so one stroke makes a range. A place moves once a stroke, however long she stays on it; only land moves and the shore never does
// A STROKE IS A MOMENT AT A TIME (`begin`, `add`): what a place does is worked from its nearest distance to the line drawn so far, so the whole stroke worked at once and worked a point at a time are the same land, and
// each moment works only the cells near the new piece of line.
import { W, H, SEA, noise, type Land } from './land';

export type P = [number, number];
export type Tool = 'land' | 'water' | 'raise' | 'lower';

/** the highest a hand-drawn plain reaches */
export const PLAIN = 111;
/** how low Lower takes a hill: to the top of a plain, never to the sea */
const FLOOR = SEA + 10;
const CX = (W - 1) / 1600, CY = (H - 1) / 1000, CELL = 1600 / (W - 1);
const DEFAULT_MUCH = 60, DEFAULT_SEED = 5;
/** Water's thinnest brush is 20 units across (Fable, Dec 23, 7:41 pm): thinner, a strait could fall between two rows of cells and be lost */
export const WATER_LEAST = 10;

/** a sheet of open sea */
export const blank = (): Land => ({ shape: 'coast', side: 'west', z: new Uint8Array(W * H).fill(SEA - 40) });
const copyOf = (l: Land): Land => ({ shape: l.shape, side: l.side, z: l.z.slice() });
const finite = (p: P): boolean => Number.isFinite(p[0]) && Number.isFinite(p[1]);
const byte = (v: number): number => (v < 0 ? 0 : v > 255 ? 255 : v);

/** a height from how far inside the shore a place is (in cells; under 0 is out at sea): steep at the shore, so the shore can lie between two heights; nearly flat inland, so no contour is drawn that she didn't raise */
const enc = (sd: number): number => (sd >= 0 ? SEA + (sd < 0.45 ? sd * 10 : 4.5 + Math.min(5.4, (sd - 0.45) * 0.42)) : SEA - Math.min(40, -sd * 10));
const fbm = (s: number, x: number, y: number): number => (noise(s, x, y) + 0.5 * noise(s + 17, x * 2, y * 2) + 0.25 * noise(s + 34, x * 4, y * 4)) / 1.75;
/** plain arithmetic, so that every device draws the same hand (a land's arithmetic may not use Math.hypot, which can differ in its last bit) */
const length = (x: number, y: number): number => Math.sqrt(x * x + y * y);
/** how far a point is from a piece of line, in cells */
function cellsFrom(x: number, y: number, a: P, b: P): number {
  const dx = b[0] - a[0], dy = b[1] - a[1], q = dx || dy ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))) : 0;
  return length(x - a[0] - q * dx, y - a[1] - q * dy) / CELL;
}
/** the cells whose centres may stand within `reach` map units of a box */
function box(x0: number, x1: number, y0: number, y1: number, reach: number): [number, number, number, number] {
  return [Math.max(0, Math.floor((x0 - reach) * CX)), Math.min(W - 1, Math.ceil((x1 + reach) * CX)), Math.max(0, Math.floor((y0 - reach) * CY)), Math.min(H - 1, Math.ceil((y1 + reach) * CY))];
}

/** A stroke in her hand. */
export interface Stroke { tool: Tool; base: Land; r: number; much: number; seed: number; z: Uint8Array; near: Float32Array; path: P[] }

export function begin(tool: Tool, base: Land, r: number, opts: { much?: number; seed?: number } = {}): Stroke {
  return { tool, base, r: Math.max(tool === 'water' ? WATER_LEAST : 0, r), much: opts.much ?? DEFAULT_MUCH, seed: opts.seed ?? DEFAULT_SEED, z: base.z.slice(), near: new Float32Array(W * H).fill(Infinity), path: [] };
}

/** what a cell's nearest distance (in cells) makes of it */
function settle(s: Stroke, k: number, d: number, i: number, j: number): void {
  const h = s.base.z[k], rc = s.r / CELL;
  if (s.tool === 'land') { const sd = rc - d; if (sd > -4) s.z[k] = byte(Math.max(h, Math.round(enc(sd)))); return; }
  if (s.tool === 'water') { const sd = d - rc; if (sd < 1) s.z[k] = byte(Math.min(h, Math.round(enc(sd)))); return; }
  if (h < SEA || rc <= 0) return;
  const dd = d / rc;
  if (dd >= 1) return;
  const near = (1 - dd * dd) * (1 - dd * dd), by = near * s.much * (0.45 + 1.1 * fbm(s.seed, i * 0.2, j * 0.2));
  s.z[k] = s.tool === 'raise' ? byte(Math.min(250, Math.round(h + by))) : byte(Math.max(Math.min(h, FLOOR), Math.round(h - by)));
}

/** the next piece of her line, pressed into the stroke (`s.z`); a point that is no number is passed over */
function press(s: Stroke, p: P): void {
  if (!finite(p)) return;
  const a = s.path.length ? s.path[s.path.length - 1] : p;
  s.path.push(p);
  const tall = s.tool === 'raise' || s.tool === 'lower';
  if (tall && s.r <= 0) return;
  // a raised range is measured from a point pushed about by up to 0.45 r each way, so its cells may stand up to 1.7 r from her line; water and land end within a few cells of the brush
  const reach = tall ? s.r * 1.7 : s.r + (s.tool === 'land' ? 4 : 1) * CELL;
  const [i0, i1, j0, j1] = box(Math.min(a[0], p[0]), Math.max(a[0], p[0]), Math.min(a[1], p[1]), Math.max(a[1], p[1]), reach);
  for (let j = j0; j <= j1; j += 1) for (let i = i0; i <= i1; i += 1) {
    const k = j * W + i;
    let x = i / CX, y = j / CY;
    if (tall) {
      if (s.base.z[k] < SEA) continue;
      x += (noise(s.seed + 3, i * 0.22, j * 0.22) - 0.5) * s.r * 0.9;
      y += (noise(s.seed + 4, i * 0.22, j * 0.22) - 0.5) * s.r * 0.9;
    }
    const d = cellsFrom(x, y, a, p);
    if (d < s.near[k]) { s.near[k] = d; settle(s, k, d, i, j); }
  }
}

const landOf = (s: Stroke): Land => ({ shape: s.base.shape, side: s.base.side, z: s.z.slice() });
/** her next point; the land as it stands now */
export function add(s: Stroke, p: P): Land { press(s, p); return landOf(s); }

function whole(tool: Tool, l: Land, path: readonly P[], r: number, opts?: { much?: number; seed?: number }): Land {
  const s = begin(tool, l, r, opts);
  for (const p of path) press(s, p);
  return landOf(s);
}
export const land = (l: Land, path: readonly P[], r: number): Land => whole('land', l, path, r);
export const water = (l: Land, path: readonly P[], r: number): Land => whole('water', l, path, r);
export const raise = (l: Land, path: readonly P[], r: number, much?: number, seed?: number): Land => whole('raise', l, path, r, { much, seed });
export const lower = (l: Land, path: readonly P[], r: number, much?: number, seed?: number): Land => whole('lower', l, path, r, { much, seed });

/** an outline has closed when its ends have come back to each other: within the brush, or two cells */
export function closes(outline: readonly P[], r: number): boolean {
  const pts = outline.filter(finite);
  if (pts.length < 3) return false;
  const a = pts[0], b = pts[pts.length - 1];
  return length(a[0] - b[0], a[1] - b[1]) <= Math.max(r, 2 * CELL);
}

/** Everything inside a closed outline comes up, as her brush's land would: the shore lies where the brush's edge does. A loop that crosses itself is filled loop by loop (a point is inside where a line out of it crosses
 *  the outline an odd number of times). `part`, 0 to 1, is how far the filling has come in from the line, for a screen that shows it arriving; at 1 everything inside is filled. */
export function fill(l: Land, outline: readonly P[], r: number, part = 1): Land {
  const o = copyOf(l), pts = outline.filter(finite);
  if (!closes(pts, r)) return o;
  const DEEP = 26, reach = DEEP * CELL;
  const dist = new Float32Array(W * H).fill(Infinity);
  for (let e = 0; e < pts.length; e += 1) {
    const a = pts[e], b = pts[(e + 1) % pts.length];
    const [i0, i1, j0, j1] = box(Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1]), reach);
    for (let j = j0; j <= j1; j += 1) for (let i = i0; i <= i1; i += 1) {
      const d = cellsFrom(i / CX, j / CY, a, b), k = j * W + i;
      if (d < dist[k]) dist[k] = d;
    }
  }
  const upTo = part >= 1 ? Infinity : part * DEEP;
  for (let j = 0; j < H; j += 1) {
    const y = j / CY, xs: number[] = [];
    for (let e = 0; e < pts.length; e += 1) {
      const a = pts[e], b = pts[(e + 1) % pts.length];
      if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
    }
    if (!xs.length) continue;
    xs.sort((p, q) => p - q);
    let at = 0;
    for (let i = 0; i < W; i += 1) {
      const x = i / CX;
      while (at < xs.length && xs[at] < x) at += 1;
      if (at % 2 === 0) continue;
      const k = j * W + i, d = Math.min(dist[k], DEEP);
      if (d > upTo) continue;
      o.z[k] = byte(Math.max(o.z[k], Math.round(enc(d + r / CELL))));
    }
  }
  return o;
}

/** a land of plains: some ground, none of it above a plain. No rolled land is (its ground runs up to 250), so a land that is plain was drawn by hand and has no range in it */
export function isPlain(l: Land): boolean {
  let ground = false;
  for (let k = 0; k < l.z.length; k += 1) {
    const h = l.z[k];
    if (h > PLAIN) return false;
    if (h >= SEA) ground = true;
  }
  return ground;
}
