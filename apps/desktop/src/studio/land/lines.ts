// NEW LAND: WHAT A THEME DRAWS (TUTOR-B; the brief's linesOf). Lines only, no colour and no look, in places 0..1 across and 0..1 down. All of it is worked out from the heights in land.ts, so it is never kept, and two
// devices holding the same heights draw the same lines. Coasts and lakes are closed rings; a segment marked `edge` runs along the sheet's own edge and is for filling, not for drawing. Rivers run from source to mouth with a
// width at each point (1, 2, 3). Ridges run along high ground. The app names nothing.
import { W, H, SEA, chance, noise, type Land } from './land';

export type Point = [number, number];
export interface Ring { points: Point[]; edge: boolean[] }
export interface River { points: Point[]; widths: number[]; cells: number[]; end: 'sea' | 'lake' | 'river' | 'edge' }
export interface Ridge { points: Point[]; cells: number[] }
export interface Peak { x: number; y: number; cell: number }
export interface Lines { coasts: Ring[]; lakes: Ring[]; rivers: River[]; ridges: Ridge[]; peaks: Peak[] }

const N = W * H;
const round = (v: number): number => Math.round(v * 10000) / 10000;
/** a place in cells to a place on the sheet */
const place = (px: number, py: number): Point => [round(Math.max(0, Math.min(1, px / (W - 1)))), round(Math.max(0, Math.min(1, py / (H - 1))))];
const around = (i: number, eight: boolean): number[] => {
  const x = i % W, y = (i - x) / W, out: number[] = [];
  for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) if ((dx || dy) && (eight || !dx || !dy) && x + dx >= 0 && y + dy >= 0 && x + dx < W && y + dy < H) out.push((y + dy) * W + x + dx);
  return out;
};
const onEdge = (a: Point, b: Point): boolean => (a[0] === 0 && b[0] === 0) || (a[0] === 1 && b[0] === 1) || (a[1] === 0 && b[1] === 0) || (a[1] === 1 && b[1] === 1);
const bordered = (p: Point): boolean => p[0] === 0 || p[0] === 1 || p[1] === 0 || p[1] === 1;

/**
 * The grid does not show (Fable, Dec 23): every line is pulled by one gentle, smooth sway before it is drawn, the same pull for a shore, a stream and a ridge, so they still meet where they met. It is slight enough that it
 * can fold nothing over, so no two lines can be made to cross by it; on the sheet's edge it runs only along the edge.
 */
export const swayed = (px: number, py: number): Point => {
  const x = px + (noise(41, px * 0.45, py * 0.45) - 0.5) * 0.8 * Math.max(0, Math.min(1, Math.min(px, W - 1 - px) / 2));
  const y = py + (noise(43, px * 0.45, py * 0.45) - 0.5) * 0.8 * Math.max(0, Math.min(1, Math.min(py, H - 1 - py) / 2));
  return place(x, y);
};

/** and streams meander a little more, by a finer sway of their own: more where the water is small */
const wound = (px: number, py: number, width: number, part: number): Point => {
  const much = part * [0, 0.55, 0.4, 0.26][width], edge = (v: number, last: number) => Math.max(0, Math.min(1, Math.min(v, last - v) / 2));
  return swayed(px + (noise(61, px * 0.6, py * 0.6) - 0.5) * much * edge(px, W - 1), py + (noise(67, px * 0.6, py * 0.6) - 0.5) * much * edge(py, H - 1));
};

/** how far from a toward b a level falls, kept off both ends: a shore is never drawn so close to a point that its neck there has no width */
const between = (level: number, a: number, b: number): number => Math.max(0.22, Math.min(0.78, (level - a) / (b - a)));

/** how steep the ground is at each height, 0 (flat) to 1 */
function steepnessOf(z: Uint8Array): Float32Array {
  const g = new Float32Array(N);
  for (let c = 0; c < N; c += 1) { const x = c % W, y = (c - x) / W, dx = z[y * W + Math.min(W - 1, x + 1)] - z[y * W + Math.max(0, x - 1)], dy = z[Math.min(H - 1, y + 1) * W + x] - z[Math.max(0, y - 1) * W + x]; g[c] = Math.max(0, Math.min(1, (Math.sqrt(dx * dx + dy * dy) / 2 - 2) / 10)); }
  return g;
}
/** a value kept one to a height, read between them; `px`, `py` in cells */
const among = (v: Float32Array, px: number, py: number): number => {
  const x = Math.max(0, Math.min(W - 2, Math.floor(px))), y = Math.max(0, Math.min(H - 2, Math.floor(py))), fx = Math.max(0, Math.min(1, px - x)), fy = Math.max(0, Math.min(1, py - y)), i = y * W + x;
  return (v[i] * (1 - fx) + v[i + 1] * fx) * (1 - fy) + (v[i + W] * (1 - fx) + v[i + W + 1] * fx) * fy;
};
/**
 * The shore's own wrinkle (Fable, Dec 23, 1:48 pm): a second, finer sway, made from the place and the lie of the ground, never from a look, so every theme draws the same shore; larger where the land is steep. It moves the
 * sheet itself, so what stood on a shore stands on it still: a shore takes all of it, a stream takes it where it runs by water. `ease` holds it back round any place where it would fold one line over another.
 */
type Wrinkle = (p: Point, much?: number) => Point;
const wrinkleOf = (steep: Float32Array, ease: Float32Array): Wrinkle => (p, much = 1) => {
  const px = p[0] * (W - 1), py = p[1] * (H - 1), a = (0.72 + 0.38 * among(steep, px, py)) * much * among(ease, px, py);
  if (!a) return p;
  let dx = a * (noise(71, px * 0.6, py * 0.6) - 0.5 + 0.34 * (noise(73, px * 1.4, py * 1.4) - 0.5)), dy = a * (noise(79, px * 0.6, py * 0.6) - 0.5 + 0.34 * (noise(83, px * 1.4, py * 1.4) - 0.5));
  // never more than two fifths of a height's width (7 px on a sheet 1600 wide)
  const far = Math.sqrt(dx * dx + dy * dy);
  if (far > 0.4) { dx *= 0.4 / far; dy *= 0.4 / far; }
  // on the sheet's edge it runs only along the edge
  return place(px + dx * Math.max(0, Math.min(1, Math.min(px, W - 1 - px) / 1.5)), py + dy * Math.max(0, Math.min(1, Math.min(py, H - 1 - py) / 1.5)));
};
/** a ring with a point at least every third of a cell, each moved by the wrinkle */
function shored(ring: Point[], wrinkle: Wrinkle): Ring {
  const out: Point[] = [];
  ring.forEach((p, n) => {
    const q = ring[(n + 1) % ring.length], dx = (q[0] - p[0]) * (W - 1), dy = (q[1] - p[1]) * (H - 1), parts = onEdge(p, q) ? 1 : Math.max(1, Math.ceil(Math.sqrt(dx * dx + dy * dy) / 0.3));
    for (let k = 0; k < parts; k += 1) {
      const moved = wrinkle(k ? [p[0] + ((q[0] - p[0]) * k) / parts, p[1] + ((q[1] - p[1]) * k) / parts] : p), last = out[out.length - 1];
      if (!last || last[0] !== moved[0] || last[1] !== moved[1]) out.push(moved);
    }
  });
  return { points: out, edge: out.map((p, n) => onEdge(p, out[(n + 1) % out.length])) };
}
/** the heights (nearest) where one line crosses another. A stream may cross a lake's shore, going in or out, and its coast right at a mouth */
function folds(coasts: Ring[], lakes: Ring[], rivers: River[]): number[] {
  const turn = (a: Point, b: Point, c: Point) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  const mouths = rivers.filter((r) => r.end === 'sea').map((r) => r.points[r.points.length - 1]);
  const atMouth = (p: Point) => mouths.some((m) => Math.abs(p[0] - m[0]) * (W - 1) < 1 && Math.abs(p[1] - m[1]) * (H - 1) < 1);
  const bins = new Map<number, { a: Point; b: Point; what: 'coast' | 'lake' | 'stream' }[]>(), found = new Set<number>();
  const put = (a: Point, b: Point, what: 'coast' | 'lake' | 'stream') => {
    for (let x = Math.floor(Math.min(a[0], b[0]) * 60); x <= Math.floor(Math.max(a[0], b[0]) * 60); x += 1) for (let y = Math.floor(Math.min(a[1], b[1]) * 38); y <= Math.floor(Math.max(a[1], b[1]) * 38); y += 1) {
      const at = x * 100 + y, here = bins.get(at) ?? [];
      for (const s of here) {
        if (turn(a, b, s.a) * turn(a, b, s.b) >= 0 || turn(s.a, s.b, a) * turn(s.a, s.b, b) >= 0) continue;
        if (what === 'stream' && (s.what === 'lake' || (s.what === 'coast' && atMouth(a)))) continue;
        found.add(Math.round(a[1] * (H - 1)) * W + Math.round(a[0] * (W - 1)));
      }
      here.push({ a, b, what }); bins.set(at, here);
    }
  };
  // shores first, then streams: each pair is asked once, the later line of the two against the earlier
  for (const [rings, what] of [[coasts, 'coast'], [lakes, 'lake']] as const) for (const ring of rings) ring.points.forEach((p, i) => { if (!ring.edge[i]) put(p, ring.points[(i + 1) % ring.points.length], what); });
  for (const r of rivers) for (let i = 0; i + 1 < r.points.length; i += 1) put(r.points[i], r.points[i + 1], 'stream');
  return [...found];
}

/** the closed rings around everything at or above a level: a walk round each square of four heights, with a ring of low ground set round the sheet so every line closes */
function rings(values: ArrayLike<number>, level: number): Point[][] {
  const PW = W + 2, PH = H + 2;
  const val = (i: number, j: number): number => (i > 0 && j > 0 && i <= W && j <= H ? values[(j - 1) * W + i - 1] : 0);
  // a crossing is named by the grid edge it lies on: 2k for the edge running right from point k, 2k+1 for the one running down
  const next = new Int32Array(PW * PH * 2).fill(-1);
  for (let j = 0; j < PH - 1; j += 1) for (let i = 0; i < PW - 1; i += 1) {
    const k = j * PW + i;
    const a = val(i, j) >= level, b = val(i + 1, j) >= level, c = val(i + 1, j + 1) >= level, d = val(i, j + 1) >= level;
    if (a === b && b === c && c === d) continue;
    const found: [number, boolean][] = [];   // clockwise: the edge crossed, and whether the walk leaves high ground there
    if (a !== b) found.push([2 * k, a]);
    if (b !== c) found.push([2 * (k + 1) + 1, b]);
    if (c !== d) found.push([2 * (k + PW), c]);
    if (d !== a) found.push([2 * k + 1, d]);
    const joined = found.length === 4 && (val(i, j) + val(i + 1, j) + val(i + 1, j + 1) + val(i, j + 1)) / 4 >= level;
    found.forEach(([edge, leaves], n) => { if (leaves) next[edge] = found[(n + (found.length === 4 && !joined ? found.length - 1 : 1)) % found.length][0]; });
  }
  const out: Point[][] = [], used = new Uint8Array(next.length);
  for (let start = 0; start < next.length; start += 1) {
    if (next[start] < 0 || used[start]) continue;
    const pts: Point[] = [];
    for (let e = start; !used[e]; e = next[e]) {
      used[e] = 1;
      const k = e >> 1, i = k % PW, j = (k - i) / PW, down = e & 1;
      const a = val(i, j), b = down ? val(i, j + 1) : val(i + 1, j), t = between(level, a, b);
      const p = swayed(Math.max(0, Math.min(W - 1, down ? i - 1 : i - 1 + t)), Math.max(0, Math.min(H - 1, down ? j - 1 + t : j - 1))), last = pts[pts.length - 1];
      if (!last || last[0] !== p[0] || last[1] !== p[1]) pts.push(p);
    }
    while (pts.length > 1 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) pts.pop();
    if (pts.length < 3) continue;
    // each corner is cut a quarter of the way to its neighbours; a point on the sheet's edge stays where it is
    let soft: Point[] = pts;
    for (let pass = 0; pass < 2; pass += 1) {
      const from = soft, to: Point[] = [];
      from.forEach((p, n) => {
        if (bordered(p)) { to.push(p); return; }
        for (const q of [from[(n + from.length - 1) % from.length], from[(n + 1) % from.length]]) to.push([round(p[0] + (q[0] - p[0]) / 4), round(p[1] + (q[1] - p[1]) / 4)]);
      });
      soft = to;
    }
    out.push(soft);
  }
  return out;
}

/** water runs off every piece of land: cells are taken lowest first from the shore, and each remembers which way it drains and how high its water must stand to get there */
/** `to` of a cell on the sheet's edge: its water leaves the sheet */
const OFF = -2;
function drain(z: Uint8Array): { to: Int32Array; level: Int16Array; taken: Int32Array; flow: Float64Array } {
  const to = new Int32Array(N).fill(-1), level = new Int16Array(N), order = new Int32Array(N).fill(-1), taken: number[] = [];
  const heap: number[] = [], rank = new Float64Array(N);
  const push = (c: number, lv: number, downhill: number) => {
    to[c] = downhill; level[c] = lv; rank[c] = lv + chance(9157, c, 0) * 0.99;
    heap.push(c);
    for (let k = heap.length - 1; k > 0;) { const up = (k - 1) >> 1; if (rank[heap[up]] <= rank[heap[k]]) break; [heap[up], heap[k]] = [heap[k], heap[up]]; k = up; }
  };
  const pop = (): number => {
    const top = heap[0], end = heap.pop() as number;
    if (heap.length) {
      heap[0] = end;
      for (let k = 0; ;) { let low = k; for (const c of [2 * k + 1, 2 * k + 2]) if (c < heap.length && rank[heap[c]] < rank[heap[low]]) low = c; if (low === k) break; [heap[low], heap[k]] = [heap[k], heap[low]]; k = low; }
    }
    return top;
  };
  // the last step into water is straight, never cornerwise, so a mouth sits on the coast line
  // and the sheet's edge drains like the sea (Fable, Dec 23): a stream that reaches it leaves the sheet, and none runs along it
  for (let c = 0; c < N; c += 1) if (z[c] >= SEA) { const wet = around(c, false).find((n) => z[n] < SEA), x = c % W; if (wet !== undefined) push(c, z[c], wet); else if (x === 0 || x === W - 1 || c < W || c >= N - W) push(c, z[c], OFF); }
  while (heap.length) {
    const c = pop();
    order[c] = taken.length; taken.push(c);
    for (const n of around(c, true)) if (z[n] >= SEA && to[n] === -1) push(n, Math.max(z[n], level[c]), c);
  }
  // two streams must not cross cornerwise inside one square: the later of the two turns into the earlier one's lower cell, which is beside it and no higher
  for (let j = 0; j < H - 1; j += 1) for (let i = 0; i < W - 1; i += 1) {
    const a = j * W + i, b = a + 1, c = a + W, d = c + 1;
    const one = to[a] === d ? [a, d] : to[d] === a ? [d, a] : null, two = to[b] === c ? [b, c] : to[c] === b ? [c, b] : null;
    if (!one || !two) continue;
    if (order[one[1]] < order[two[1]]) to[two[0]] = one[1]; else to[one[0]] = two[1];
  }
  // more rain falls on high ground, so a river rises in a range (Fable, Dec 23, 3:37 pm); the whole land gets as much as before
  const rain = new Float64Array(N);
  let fell = 0;
  for (const c of taken) { const high = (z[c] - SEA - 25) / 70; rain[c] = 0.35 + 4 * Math.max(0, Math.min(1, high)); fell += rain[c]; }
  const flow = new Float64Array(N);
  for (let k = taken.length - 1; k >= 0; k -= 1) { const c = taken[k]; flow[c] += (rain[c] * taken.length) / fell; if (to[c] >= 0 && z[to[c]] >= SEA) flow[to[c]] += flow[c]; }
  return { to, level, taken: Int32Array.from(taken), flow };
}

/** water that cannot run off stands: a deep, compact hollow well inside the frame is drawn as a lake, three at most. A wide low basin, or one that runs to the frame, is only low ground: its streams still pass through it */
function lakesOf(z: Uint8Array, level: Int16Array): number[][] {
  const seen = new Uint8Array(N), found: number[][] = [];
  const framed = (c: number) => { const x = c % W, y = (c - x) / W; return x < 4 || y < 4 || x >= W - 4 || y >= H - 4; };
  const hollow = (c: number) => z[c] >= SEA && level[c] - z[c] >= 7 && around(c, true).every((n) => z[n] >= SEA);
  for (let start = 0; start < N; start += 1) {
    if (seen[start] || !hollow(start)) continue;
    const cells = [start]; seen[start] = 1;
    for (let k = 0; k < cells.length; k += 1) for (const n of around(cells[k], true)) if (!seen[n] && hollow(n)) { seen[n] = 1; cells.push(n); }
    if (cells.length >= 12 && cells.length <= 80 && !cells.some(framed)) found.push(cells);
  }
  return found.sort((a, b) => b.length - a.length || a[0] - b[0]).slice(0, 3);
}
/** a lake's shore, read from how deep the water stands, so it bends as the ground does */
function shoreOf(z: Uint8Array, level: Int16Array, cells: number[]): Point[][] {
  const mine = new Set(cells), depth = new Int16Array(N);
  for (let c = 0; c < N; c += 1) depth[c] = mine.has(c) ? 100 + level[c] - z[c] : 0;
  for (const c of cells) for (const n of around(c, true)) if (!mine.has(n)) depth[n] = Math.max(60, 99 - Math.max(0, z[n] - level[c]) * 2);
  return rings(depth, 100);
}

const jittered = (c: number): [number, number] => [(c % W) + (chance(4111, c, 1) - 0.5) * 0.4, (c - (c % W)) / W + (chance(4111, c, 2) - 0.5) * 0.4];

/** do any two stretches cross? */
function crossed(rivers: River[]): boolean {
  const turn = (a: Point, b: Point, c: Point) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  const grid = new Map<number, [Point, Point][]>();
  for (const r of rivers) for (let i = 0; i + 1 < r.points.length; i += 1) {
    const a = r.points[i], b = r.points[i + 1];
    for (let x = Math.floor(Math.min(a[0], b[0]) * 30); x <= Math.floor(Math.max(a[0], b[0]) * 30); x += 1) for (let y = Math.floor(Math.min(a[1], b[1]) * 30); y <= Math.floor(Math.max(a[1], b[1]) * 30); y += 1) {
      const at = x * 1000 + y, here = grid.get(at) ?? [];
      for (const [c, d] of here) if (turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0) return true;
      here.push([a, b]); grid.set(at, here);
    }
  }
  return false;
}

function riversOf(z: Uint8Array, lake: Uint8Array, to: Int32Array, flow: Float64Array, winding: number): River[] {
  const wet = (c: number) => z[c] < SEA;
  // how much water makes a river, by the size of the land, so a small island has its streams and a wide one is not scribbled over
  let dry = 0; for (let c = 0; c < N; c += 1) if (!wet(c)) dry += 1;
  const STREAM = Math.max(11, Math.min(64, Math.round(dry / 74)));
  const river = (c: number) => !wet(c) && flow[c] >= STREAM;
  const feeders: number[][] = Array.from({ length: N }, () => []);
  for (let c = 0; c < N; c += 1) if (river(c) && to[c] >= 0 && !wet(to[c])) feeders[to[c]].push(c);
  for (const f of feeders) f.sort((a, b) => flow[b] - flow[a] || a - b);
  // where each cell is drawn: off its centre by a little of its own, so a run of cells on the slant is not a ruler's line
  const at: [number, number][] = new Array(N);
  // in a lake a cell is drawn at its very middle: the streams in and the stream out meet at one point, inside the lake's ring
  const seat = (c: number): [number, number] => (lake[c] ? [c % W, (c - (c % W)) / W] : jittered(c));
  for (let c = 0; c < N; c += 1) if (river(c)) {
    at[c] = seat(c);
  }
  const width = (c: number) => (flow[c] < STREAM * 3 ? 1 : flow[c] < STREAM * 8 ? 2 : 3);
  const out: River[] = [], held = new Set<number>();   // held: the cells other streams join at
  /** the stream that ends with `first`, walked upstream along its largest feeder; the others are streams of their own that join it */
  const walk = (first: number, mouth: { at: [number, number]; cell: number } | null, end: River['end']) => {
    const cells = [first];
    let c = first;
    const joins: [number, number][] = [];
    while (!lake[c]) {
      const [main, ...rest] = feeders[c];
      for (const r of rest) joins.push([r, c]);
      if (main === undefined) break;
      cells.push(main); c = main;
    }
    cells.reverse();
    const widths = cells.map(width);
    const path = cells.map((k): [number, number] => at[k]);
    if (mouth) { path.push(mouth.at); cells.push(mouth.cell); widths.push(widths[widths.length - 1]); }
    // a point half way along each stretch gives the sway below something to bend
    const r: River = { points: [], widths: [], cells: [], end };
    // where a stream joins another, its last point is wound as that stream's own point there, so the two still meet
    const wind = (n: number) => ((end !== 'river' && n === path.length - 1) ? 0 : end === 'river' && n === path.length - 1 ? width(cells[n]) : widths[n]);   // a mouth stays on its shore
    path.forEach(([x, y], n) => {
      r.points.push(wound(x, y, wind(n), winding)); r.widths.push(widths[n]); r.cells.push(cells[n]);
      if (n === path.length - 1) return;
      r.points.push(wound((x + path[n + 1][0]) / 2, (y + path[n + 1][1]) / 2, widths[n], winding)); r.widths.push(widths[n]); r.cells.push(cells[n]);
    });
    const before = out.length;
    for (const [feeder, joint] of joins) walk(feeder, { at: at[joint], cell: joint }, 'river');
    for (const [, joint] of joins) held.add(joint);
    // a twig of two or three cells that nothing runs into is not worth a line
    if (path.length >= (end === 'edge' ? 8 : 4) || out.length > before) out.push(r);
  };
  for (let c = 0; c < N; c += 1) {
    if (!river(c) || lake[c]) continue;
    const down = to[c], x = c % W, y = (c - x) / W;
    if (down === OFF) walk(c, { at: [x === 0 ? 0 : x === W - 1 ? W - 1 : at[c][0], y === 0 ? 0 : y === H - 1 ? H - 1 : at[c][1]], cell: c }, 'edge');
    else if (wet(down)) {
      const dx = down % W, dy = (down - dx) / W, t = between(SEA - 0.5, z[down], z[c]);
      walk(c, { at: [dx + (x - dx) * t, dy + (y - dy) * t], cell: down }, 'sea');
    } else if (lake[down]) walk(c, { at: at[down], cell: down }, 'lake');
  }
  return out.map((r) => smoothed(r, held));
}

/** corners taken off a stream, twice over; its ends and the points others join it at stay where they are */
function smoothed(r: River, held: ReadonlySet<number>): River {
  const last = r.points.length - 1;
  // every second point is a cell's own: those are the ones a joining stream ends on
  const fixed = new Set<Point>(r.points.filter((_, i) => i === 0 || i === last || (i % 2 === 0 && held.has(r.cells[i]))));
  let out = r;
  for (let pass = 0; pass < 2; pass += 1) {
    const from = out, to: River = { points: [], widths: [], cells: [], end: r.end };
    const put = (p: Point, w: number, c: number) => { to.points.push(p); to.widths.push(w); to.cells.push(c); };
    from.points.forEach((p, i) => {
      if (fixed.has(p) || i === 0 || i === from.points.length - 1) { put(p, from.widths[i], from.cells[i]); return; }
      for (const q of [from.points[i - 1], from.points[i + 1]]) put([round(p[0] + (q[0] - p[0]) / 4), round(p[1] + (q[1] - p[1]) / 4)], from.widths[i], from.cells[i]);
    });
    out = to;
  }
  return out;
}

function highGround(z: Uint8Array, taken: ReadonlySet<number>): { ridges: Ridge[]; peaks: Peak[] } {
  const land: number[] = []; for (let c = 0; c < N; c += 1) if (z[c] >= SEA) land.push(z[c]);
  if (!land.length) return { ridges: [], peaks: [] };
  land.sort((a, b) => a - b);
  const ridgeFrom = land[Math.floor(land.length * 0.7)], peakFrom = land[Math.floor(land.length * 0.88)];
  const tops: number[] = [];
  for (let c = 0; c < N; c += 1) if (z[c] >= peakFrom) tops.push(c);
  tops.sort((a, b) => z[b] - z[a] || a - b);
  const peaks: number[] = [];
  const apart = (a: number, b: number) => Math.max(Math.abs((a % W) - (b % W)), Math.abs((a - (a % W)) / W - (b - (b % W)) / W));
  for (const c of tops) {
    if (peaks.length >= 14) break;
    const x = c % W, y = (c - x) / W;
    let inland = x >= 2 && y >= 2 && x < W - 2 && y < H - 2;
    for (let dy = -2; inland && dy <= 2; dy += 1) for (let dx = -2; dx <= 2; dx += 1) { const n = (y + dy) * W + x + dx; if (z[n] < SEA || z[n] > z[c]) { inland = false; break; } }
    if (inland && peaks.every((p) => apart(p, c) >= 7)) peaks.push(c);
  }
  // from each peak, two walks along the crest: always to the highest neighbour that carries on the same way
  const used = new Set<number>(taken), ridged = new Set<number>(), ridges: Ridge[] = [];
  const step = (from: number, hx: number, hy: number, mine: Set<number>): number => {
    let best = -1;
    for (const n of around(from, true)) {
      const sx = (n % W) - (from % W), sy = (n - (n % W)) / W - (from - (from % W)) / W;
      if (z[n] < ridgeFrom || used.has(n) || mine.has(n) || ((hx || hy) && (sx * hx + sy * hy <= 0 || (sx * hx + sy * hy) * (sx * hx + sy * hy) < 0.3 * (sx * sx + sy * sy) * (hx * hx + hy * hy)))) continue;
      if (around(n, true).some((m) => (m !== from && mine.has(m)) || ridged.has(m))) continue;   // it may not come back alongside itself, nor run beside another
      if (best < 0 || z[n] > z[best]) best = n;
    }
    return best;
  };
  for (const p of peaks) {
    if (used.has(p)) continue;
    const mine = new Set([p]);
    const walk = (hx: number, hy: number): number[] => {
      const out: number[] = []; let c = p;
      for (let k = 0; k < 14; k += 1) {
        const n = step(c, hx, hy, mine); if (n < 0) break;
        hx = hx * 0.6 + ((n % W) - (c % W)) * 0.4; hy = hy * 0.6 + ((n - (n % W)) / W - (c - (c % W)) / W) * 0.4;
        out.push(n); mine.add(n); c = n;
      }
      return out;
    };
    const one = walk(0, 0);
    const back = one.length ? walk((p % W) - (one[0] % W), (p - (p % W)) / W - (one[0] - (one[0] % W)) / W) : [];
    const cells = [...back.reverse(), p, ...one];
    if (cells.length < 4) continue;
    for (const c of cells) { used.add(c); ridged.add(c); }
    const at = cells.map(jittered);
    ridges.push({ points: at.map(([x, y], n) => (n > 0 && n < at.length - 1 ? swayed((at[n - 1][0] + 2 * x + at[n + 1][0]) / 4, (at[n - 1][1] + 2 * y + at[n + 1][1]) / 4) : swayed(x, y))), cells });
  }
  return { ridges, peaks: peaks.map((c) => ({ x: place(c % W, 0)[0], y: place(0, (c - (c % W)) / W)[1], cell: c })) };
}

/** `streams: false` leaves the rivers out: a plain she drew by hand has none, since the app adds nothing of its own (MOBILE-B; Fable, Dec 23, 7:41 pm; ./hand.ts `isPlain`). */
export function linesOf(land: Land, opts: { streams?: boolean } = {}): Lines {
  const z = land.z;
  const { to, level, flow } = drain(z);
  const hollows = lakesOf(z, level);
  const lake = new Uint8Array(N);
  for (const cells of hollows) for (const c of cells) lake[c] = 1;
  // streams are wound as far as they can be: a land on which that would cross two of them winds them less, and at the last not at all, which never does
  let rivers: River[] = [];
  if (opts.streams !== false) for (const part of [1, 0.6, 0.3, 0]) { rivers = riversOf(z, lake, to, flow, part); if (!crossed(rivers)) break; }
  const taken = new Set<number>();
  for (const r of rivers) for (const c of r.cells) taken.add(c);
  for (let c = 0; c < N; c += 1) if (lake[c]) taken.add(c);
  // the shores are wrinkled, and the streams with them where they run by water (a height beside the sea or a lake, and so at every shore); where that would fold a line over another it is held back there, and at the last everywhere
  const coast = rings(z, SEA - 0.5), shores = hollows.flatMap((cells) => shoreOf(z, level, cells));
  const steep = steepnessOf(z), watery = new Float32Array(N), ease = new Float32Array(N).fill(1);
  for (let c = 0; c < N; c += 1) if (z[c] < SEA || lake[c]) { watery[c] = 1; for (const n of around(c, true)) watery[n] = 1; }
  // a neck one height wide, of land or of water, keeps nearly still: a wrinkle there would leave a thread
  const wet = (c: number) => z[c] < SEA;
  for (let c = 0; c < N; c += 1) {
    const x = c % W, y = (c - x) / W;
    if (x < 1 || y < 1 || x > W - 2 || y > H - 2 || ![1, W, W + 1, W - 1].some((d) => wet(c - d) === wet(c + d) && wet(c + d) !== wet(c))) continue;
    ease[c] = 0;
  }
  for (let go = 0; ; go += 1) {
    if (go === 5) ease.fill(0);
    const wrinkle = wrinkleOf(steep, ease);
    const coasts = coast.map((r) => shored(r, wrinkle)), lakes = shores.map((r) => shored(r, wrinkle));
    const moved = rivers.map((r) => ({ ...r, points: r.points.map((p) => wrinkle(p, among(watery, p[0] * (W - 1), p[1] * (H - 1)))) }));
    const bad = go === 5 ? [] : folds(coasts, lakes, moved);
    if (bad.length) { for (const c of bad) ease[c] *= 0.3; continue; }
    return { coasts, lakes, rivers: moved, ...highGround(z, taken) };
  }
}
