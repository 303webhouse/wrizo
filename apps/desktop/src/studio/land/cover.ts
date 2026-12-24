// WOODS, MARSHES, AND A LINE THAT IS A RIVER (MOBILE-B; Fable, Dec 23, terrain-build-brief-dec23.md part E; Nick, 7:18 pm: "Yes to all"). The pure half: no screen, no saving. What may be saved is where her woods and
// marshes grow and which of her lines are rivers, roads or borders, and nothing else; this gives the shape of the first and the rules of the second.
//   THE COVER: one small number for each of the 96 by 60 squares: nothing, woods, marsh, no stream. Held as text (`holdCover`): an empty one is nothing at all, a full one under 2 KB. A land kept before has none, which reads as
//   nothing everywhere; one written in a later way reads as null, so the caller leaves it as it is and never writes over it.
//   A RANDOM LAND grows its own: woods on sheltered low ground away from the shore and the high ground, never one tree alone; marshes on flat ground by a river's mouth or a lake. The same land, the same woods, and a small
//   lift or cut of the land moves them only a little (the noise is laid by the land's shape and side, which Sea and Hills do not change).
//   THE APP'S STREAMS go where the cover says "no stream" (her Clear); a land she drew has none. `lines.ts` still works them out; this only says which are left.
//   HER LINES (a river, a road, a border) are her pen's own strokes: a river widens as it goes and stops at the shore; a road's end catches on a place.
// Points are in map units, 1600 across and 1000 down, as `hand.ts` has them.
import { W, H, SEA, noise, heightAt, type Land } from './land';
import { linesOf, type River } from './lines';

export const NOTHING = 0, WOODS = 1, MARSH = 2, NO_STREAM = 3;
export type Cover = Uint8Array;
export type P = [number, number];
const N = W * H;
const CELL = 1600 / (W - 1), CY = (H - 1) / 1000;
const HIGH = 0.55;      // no trees above this share of the way from the sea to the peaks
const LOW_WET = 0.085;  // nor a marsh above this
const SHARE = 0.21;     // of the dry ground, at the Woods slider's middle

export const emptyCover = (): Cover => new Uint8Array(N);

// only sums every device does alike (new-land-unit N0a): a length by its square root, and e to the minus t by squaring ten times
const length = (x: number, y: number): number => Math.sqrt(x * x + y * y);
const fade = (t: number): number => { let x = Math.max(0, 1 - t / 1024); for (let i = 0; i < 10; i += 1) x *= x; return x; };

const PREFIX = 'c1:';
/** the cover as text: two bits a square */
export function holdCover(c: Cover): string {
  if (c.every((v) => v === NOTHING)) return '';
  const bytes = new Uint8Array(Math.ceil(N / 4));
  for (let i = 0; i < N; i += 1) bytes[i >> 2] |= (c[i] & 3) << ((i & 3) * 2);
  let text = '';
  for (let i = 0; i < bytes.length; i += 1) text += String.fromCharCode(bytes[i]);
  return PREFIX + btoa(text);
}
/** null: it is written in a way this copy cannot read, so leave it as it is */
export function readCover(text: unknown): Cover | null {
  if (text === undefined || text === null || text === '') return emptyCover();
  if (typeof text !== 'string' || !text.startsWith(PREFIX)) return null;
  try {
    const bytes = atob(text.slice(PREFIX.length));
    if (bytes.length !== Math.ceil(N / 4)) return null;
    const c = emptyCover();
    for (let i = 0; i < N; i += 1) c[i] = (bytes.charCodeAt(i >> 2) >> ((i & 3) * 2)) & 3;
    return c;
  } catch { return null; }
}

/** how far each square is from the nearest one that is `from`, in squares (two passes) */
function away(from: (k: number) => boolean): Float32Array {
  const d = new Float32Array(N).fill(1e6);
  for (let k = 0; k < N; k += 1) if (from(k)) d[k] = 0;
  const DIAG = Math.SQRT2;
  const lean = (k: number, j: number, step: number) => { if (d[j] + step < d[k]) d[k] = d[j] + step; };
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
    const k = y * W + x;
    if (x > 0) lean(k, k - 1, 1);
    if (y > 0) { lean(k, k - W, 1); if (x > 0) lean(k, k - W - 1, DIAG); if (x < W - 1) lean(k, k - W + 1, DIAG); }
  }
  for (let y = H - 1; y >= 0; y -= 1) for (let x = W - 1; x >= 0; x -= 1) {
    const k = y * W + x;
    if (x < W - 1) lean(k, k + 1, 1);
    if (y < H - 1) { lean(k, k + W, 1); if (x < W - 1) lean(k, k + W + 1, DIAG); if (x > 0) lean(k, k + W - 1, DIAG); }
  }
  return d;
}

/** the squares whose middle stands inside one of these rings (a lake's shore, 0 to 1 across and down) */
function inRings(rings: readonly { points: readonly [number, number][] }[]): Uint8Array {
  const out = new Uint8Array(N);
  for (const ring of rings) {
    const pts = ring.points;
    for (let j = 0; j < H; j += 1) {
      const y = j / (H - 1), xs: number[] = [];
      for (let e = 0; e < pts.length; e += 1) {
        const a = pts[e], b = pts[(e + 1) % pts.length];
        if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0, at = 0; i < W; i += 1) {
        const x = i / (W - 1);
        while (at < xs.length && xs[at] < x) at += 1;
        if (at % 2) out[j * W + i] = 1;
      }
    }
  }
  return out;
}

/** no tree alone: a square stays only if it is one of a square of four, and then only in a wood of four or more */
function clumps(on: Uint8Array): Uint8Array {
  const block = new Uint8Array(N);
  for (let y = 0; y + 1 < H; y += 1) for (let x = 0; x + 1 < W; x += 1) {
    const k = y * W + x;
    if (on[k] && on[k + 1] && on[k + W] && on[k + W + 1]) block[k] = block[k + 1] = block[k + W] = block[k + W + 1] = 1;
  }
  const seen = new Uint8Array(N), out = new Uint8Array(N);
  for (let start = 0; start < N; start += 1) {
    if (!block[start] || seen[start]) continue;
    const cells = [start]; seen[start] = 1;
    for (let i = 0; i < cells.length; i += 1) {
      const k = cells[i], x = k % W;
      for (const j of [k - 1, k + 1, k - W, k + W]) if (j >= 0 && j < N && Math.abs((j % W) - x) <= 1 && block[j] && !seen[j]) { seen[j] = 1; cells.push(j); }
    }
    if (cells.length >= 4) for (const k of cells) out[k] = 1;
  }
  return out;
}

/** The woods and marshes of a random land. `amount` is the Woods slider: 0 none, 1 as it comes, 2 twice the woods. */
export function grow(land: Land, amount = 1): Cover {
  const z = land.z, c = emptyCover();
  const lines = linesOf(land);
  const lake = inRings(lines.lakes);
  const wet = (k: number): boolean => z[k] < SEA;
  const toSea = away(wet);
  const stream = new Uint8Array(N), mouths = new Uint8Array(N);
  for (const r of lines.rivers) {
    for (const k of r.cells) stream[k] = 1;
    if ((r.end === 'sea' || r.end === 'lake') && Math.max(...r.widths) >= 2) mouths[r.cells[r.cells.length - 1]] = 1;
  }
  const toStream = away((k) => stream[k] === 1), toMouth = away((k) => mouths[k] === 1), toLake = away((k) => lake[k] === 1);
  // the noise is laid by the land's shape and side, which Sea and Hills never change, so they move her woods only as far as they move her ground
  let lay = 0; for (const c of `${land.shape} ${land.side}`) lay = (lay * 31 + c.charCodeAt(0)) % 100003;
  const n = (k: number, size: number, seed: number): number => { const x = ((k % W) * CELL) / size, y = Math.floor(k / W) / CY / size; return (noise(seed + lay, x, y) + 0.5 * noise(seed + lay + 17, x * 2, y * 2) + 0.25 * noise(seed + lay + 34, x * 4, y * 4)) / 1.75; };
  const h = (k: number): number => (z[k] - SEA) / (255 - SEA);

  // marsh: flat wet ground by a mouth or round a lake
  for (let k = 0; k < N; k += 1) {
    if (wet(k) || lake[k] || h(k) >= LOW_WET || toSea[k] < 1) continue;
    const byMouth = toMouth[k] * CELL < 95 && n(k, 60, 67) > 0.3, byLake = toLake[k] * CELL < 60 && toLake[k] * CELL > 6 && n(k, 60, 67) > 0.45;
    if (byMouth || byLake) c[k] = MARSH;
  }

  // woods: the best of the sheltered middle ground, up to the slider's share of the dry land
  const score = new Float32Array(N), can: number[] = [];
  // how high a square stands among her dry squares (0 the lowest, 1 the highest): a lift or a stretch of the land leaves it as it was
  const heights = Array.from(z).filter((v) => v >= SEA).sort((a, b) => a - b);
  const rank = new Float32Array(256);
  for (let i = heights.length - 1; i >= 0; i -= 1) rank[heights[i]] = i / Math.max(1, heights.length - 1);
  const dry = heights.length;
  for (let k = 0; k < N; k += 1) {
    if (wet(k)) continue;
    const x = k % W, y = (k - x) / W;
    let steep = 0;
    if (x > 0 && x < W - 1 && y > 0 && y < H - 1) steep = length(h(k + 1) - h(k - 1), h(k + W) - h(k - W)) / 2;
    if (lake[k] || stream[k] || c[k] === MARSH || toSea[k] < 2 || toLake[k] * CELL <= 20 || h(k) > HIGH || steep > 0.09) continue;
    const rise = Math.max(0, Math.min(1, (rank[z[k]] - 0.1) / 0.25)) * Math.max(0, Math.min(1, (0.85 - rank[z[k]]) / 0.25));
    score[k] = n(k, 150, 61) * 1.15 + 0.22 * fade((toStream[k] * CELL) / 90) + 0.4 * rise - 0.22 * Math.max(0, Math.min(3, steep * 40 - 1.2));
    can.push(k);
  }
  const want = Math.min(can.length, Math.round(Math.max(0, Math.min(2, amount)) * SHARE * dry));
  const best = can.sort((a, b) => score[b] - score[a] || a - b).slice(0, want);
  const chosen = new Uint8Array(N); for (const k of best) chosen[k] = 1;
  const woods = clumps(chosen);
  for (let k = 0; k < N; k += 1) if (woods[k]) c[k] = WOODS;
  return c;
}

/** the squares within a brush of her stroke, in map units */
function under(path: readonly P[], r: number, f: (k: number) => void): void {
  const pts = path.filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]));
  if (!pts.length) return;
  const done = new Uint8Array(N);
  for (let s = 0; s < Math.max(1, pts.length - 1); s += 1) {
    const a = pts[s], b = pts[Math.min(pts.length - 1, s + 1)];
    const i0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - r) / CELL)), i1 = Math.min(W - 1, Math.ceil((Math.max(a[0], b[0]) + r) / CELL));
    const j0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) - r) * CY)), j1 = Math.min(H - 1, Math.ceil((Math.max(a[1], b[1]) + r) * CY));
    for (let j = j0; j <= j1; j += 1) for (let i = i0; i <= i1; i += 1) {
      const k = j * W + i;
      if (done[k]) continue;
      const x = i * CELL, y = j / CY, dx = b[0] - a[0], dy = b[1] - a[1], q = dx || dy ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))) : 0;
      if (length(x - a[0] - q * dx, y - a[1] - q * dy) <= r) { done[k] = 1; f(k); }
    }
  }
}

/** The Woods or Marsh brush: on dry land only. */
export function paint(c: Cover, land: Land, path: readonly P[], r: number, what: typeof WOODS | typeof MARSH): Cover {
  const out = c.slice();
  under(path, r, (k) => { if (land.z[k] >= SEA) out[k] = what; });
  return out;
}
/** Clear: woods and marsh come off. `streams` are the squares the app's streams run through: one the brush passes over says "no stream" from then on. */
export function clear(c: Cover, path: readonly P[], r: number, streams: ReadonlySet<number> = new Set()): Cover {
  const out = c.slice();
  under(path, r, (k) => { out[k] = streams.has(k) || c[k] === NO_STREAM ? NO_STREAM : NOTHING; });
  return out;
}

/** The app's streams that are left: a cleared one goes, and every stream that fed it. A land she drew (`drawn`) has none: the app adds nothing of its own. */
export function streamsLeft(rivers: readonly River[], c: Cover, drawn: boolean): River[] {
  if (drawn) return [];
  const gone = new Set<River>(rivers.filter((r) => r.cells.some((k) => c[k] === NO_STREAM)));
  for (let grew = gone.size > 0; grew;) {
    grew = false;
    for (const r of rivers) {
      if (gone.has(r) || r.end !== 'river') continue;
      const mouth = r.cells[r.cells.length - 1];
      for (const g of gone) if (g.cells.includes(mouth)) { gone.add(r); grew = true; break; }
    }
  }
  return rivers.filter((r) => !gone.has(r));
}

/** A river she draws: her line, a point every few units, ending where it meets the sea, 1 wide at its start and 3 at its end. */
export function riverLine(path: readonly P[], land: Land): { points: P[]; widths: number[] } {
  const points: P[] = [];
  const sea = (p: P): boolean => heightAt(land, p[0] / 1600, p[1] / 1000) < 0;
  walk: for (let s = 0; s < path.length; s += 1) {
    const a = path[Math.max(0, s - 1)], b = path[s], far = length(b[0] - a[0], b[1] - a[1]), steps = s ? Math.max(1, Math.ceil(far / (CELL / 2))) : 1;
    for (let i = 1; i <= steps; i += 1) {
      const p: P = [a[0] + ((b[0] - a[0]) * i) / steps, a[1] + ((b[1] - a[1]) * i) / steps];
      points.push(p);
      if (sea(p)) break walk;
    }
  }
  const n = points.length;
  return { points, widths: points.map((_, i) => (n < 2 ? 1 : 1 + Math.min(2, Math.floor((i / (n - 1)) * 2.999)))) };
}

/** A road she draws: either end that stops within `within` of a place is moved onto it. */
export function roadLine(path: readonly P[], places: readonly P[], within = 30): P[] {
  const out = path.map((p): P => [p[0], p[1]]);
  for (const end of [0, out.length - 1]) {
    if (end < 0) continue;
    let best: P | null = null, at = within;
    for (const place of places) { const d = length(place[0] - out[end][0], place[1] - out[end][1]); if (d <= at) { at = d; best = place; } }
    if (best) out[end] = [best[0], best[1]];
  }
  return out;
}
