// MORE LAND AT A SIDE OF HER MAP (Fable, Jan 1, 2027; Nick, Dec 31: "start with a map this size but add on additional plots of land as they expand their world"). Pure: no screen, no saving.
// A new strip lies along the whole side, as many plots as that side is long, so the map stays one whole sheet and has no hole in it. What comes there goes on from what she has: near the old edge the new land is the old
// one seen in a mirror, and farther out it is a land of its own, rolled from a number; between the two it passes from one to the other. So a coast crosses the edge where it crossed it, and a range goes on.
import { GH, MOST, sheetOf, type Sheet } from './measure';
import { dice, rivers, type AtlasLand, type AtlasLine, type RollShape } from './roll';

export type Side = 'north' | 'east' | 'south' | 'west';
export const SIDES: readonly Side[] = ['north', 'east', 'south', 'west'];
/** may the map grow there */
export const mayGrow = (S: Sheet, side: Side): boolean => (side === 'east' || side === 'west' ? S.cols : S.rows) < MOST;
/** the strip a side would get, as a sheet of its own */
export const stripOf = (S: Sheet, side: Side): Sheet => (side === 'east' ? sheetOf(S.i0 + S.cols, S.j0, 1, S.rows) : side === 'west' ? sheetOf(S.i0 - 1, S.j0, 1, S.rows) : side === 'north' ? sheetOf(S.i0, S.j0 + S.rows, S.cols, 1) : sheetOf(S.i0, S.j0 - 1, S.cols, 1));
/** the whole sheet with it */
export const grownSheet = (S: Sheet, side: Side): Sheet => (side === 'east' ? sheetOf(S.i0, S.j0, S.cols + 1, S.rows) : side === 'west' ? sheetOf(S.i0 - 1, S.j0, S.cols + 1, S.rows) : side === 'north' ? sheetOf(S.i0, S.j0, S.cols, S.rows + 1) : sheetOf(S.i0, S.j0 - 1, S.cols, S.rows + 1));

/** how much of the edge is dry, 0 to 1, and how high it runs on the whole */
function edge(d: Float32Array, S: Sheet, side: Side): { dry: number; high: number } {
  let n = 0, dry = 0, high = 0; const along = side === 'east' || side === 'west' ? S.gh : S.gw;
  for (let q = 0; q < along; q += 1) { const k = (side === 'east' ? q * S.gw + S.gw - 1 : side === 'west' ? q * S.gw : side === 'north' ? (S.gh - 1) * S.gw + q : q) * 4; n += 1; if (d[k] > 0) { dry += 1; high += d[k]; } }
  return { dry: dry / n, high: dry ? high / dry : 0 };
}
/** what kind of land fits there: where the edge is mostly sea, islands or a far coast; where it is mostly land, a coast or the middle of a country */
export function howNext(d: Float32Array, S: Sheet, side: Side, seed: number): { shape: RollShape; mountains: number; water: number; woods: number } {
  const e = edge(d, S, side), r = dice(seed + 77), t = r();
  const shape: RollShape = e.dry < 0.12 ? (t < 0.6 ? 'islands' : 'coast') : e.dry > 0.8 ? (t < 0.6 ? 'inland' : 'coast') : 'coast';
  return { shape, mountains: Math.min(1, 0.3 + e.high * 1.4 + r() * 0.3), water: Math.min(0.82, Math.max(0.24, 0.74 - e.dry * 0.46 + (r() - 0.5) * 0.14)), woods: 0.4 + r() * 0.3 };
}

const st = (v: number): number => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); };
/** how far into the new land the old one is still felt, in the map's own measure */
const REACH = 0.34;
/**
 * The map with a strip of land at a side. `next`: a land as large as the strip (roll.ts, on stripOf's sheet); null: open sea, for her to draw in.
 * Her old land does not change by one number.
 */
export function withStrip(land: AtlasLand, S: Sheet, side: Side, next: AtlasLand | null): { land: AtlasLand; sheet: Sheet } {
  const G = grownSheet(S, side), T = stripOf(S, side), d = new Float32Array(G.gw * G.gh * 4), ox = (S.i0 - G.i0) * (S.gw / S.cols), oy = (S.j0 - G.j0) * GH, tx = (T.i0 - G.i0) * (S.gw / S.cols), ty = (T.j0 - G.j0) * GH;
  for (let j = 0; j < S.gh; j += 1) d.set(land.d.subarray(j * S.gw * 4, (j + 1) * S.gw * 4), ((j + oy) * G.gw + ox) * 4);
  const far = REACH * GH;
  for (let j = 0; j < T.gh; j += 1) for (let i = 0; i < T.gw; i += 1) {
    const k = (j * T.gw + i) * 4, to = ((j + ty) * G.gw + i + tx) * 4, off = side === 'east' ? i : side === 'west' ? T.gw - 1 - i : side === 'north' ? j : T.gh - 1 - j;   // places from the old edge
    // the mirror's image of it in the old land
    const mi = side === 'east' ? S.gw - 1 - off : side === 'west' ? off : i, mj = side === 'north' ? S.gh - 1 - off : side === 'south' ? off : j;
    const near = 1 - st((off + 0.5) / far), old = mi >= 0 && mj >= 0 && mi < S.gw && mj < S.gh ? (mj * S.gw + mi) * 4 : -1;
    // open sea: the old land runs out into it within a short way, as a coast does
    const sea = 1 - st((off + 0.5) / (far * 0.5));
    for (let c = 0; c < 4; c += 1) {
      const fresh = next ? next.d[k + c] : c ? 0 : -0.32, was = old < 0 ? fresh : land.d[old + c], w = next ? near : sea;
      d[to + c] = fresh + (was - fresh) * w;
    }
    if (d[to] <= 0) { d[to + 1] = 0; d[to + 2] = 0; }
  }
  return { land: { d, lines: land.lines, from: null, sheet: G }, sheet: G };
}
/** the rivers of a strip, worked out on the land as it lies there now. One that would run over the old edge is left out: a river of hers that ends at it is hers to draw on */
export function stripRivers(d: Float32Array, G: Sheet, T: Sheet, seed: number): AtlasLine[] {
  const own = new Float32Array(T.gw * T.gh * 4), tx = (T.i0 - G.i0) * (T.gw / T.cols), ty = (T.j0 - G.j0) * GH;
  for (let j = 0; j < T.gh; j += 1) { const at = ((j + ty) * G.gw + tx) * 4; own.set(d.subarray(at, at + T.gw * 4), j * T.gw * 4); }
  const gap = 0.03;
  return rivers(own, dice(seed + 5), 4 * T.cols * T.rows, T).filter((l) => l.pts.length > 3 && l.pts.every(([x, y]) => x > T.x0 + gap && x < T.x0 + T.w - gap && y > T.y0 + gap && y < T.y0 + T.h - gap));
}
