// NEW LAND: WHAT A THEME DRAWS (TUTOR-B; the brief's linesOf). Lines only, no colour and no look, in places 0..1 across and 0..1 down. All of it is worked out from the heights in land.ts, so it is never kept, and two
// devices holding the same heights draw the same lines. Coasts and lakes are closed rings; a segment marked `edge` runs along the sheet's own edge and is for filling, not for drawing. Rivers run from source to mouth with a
// width at each point (1, 2, 3). Ridges run along high ground. The app names nothing.
import { W, H, SEA, chance, type Land } from './land';

export type Point = [number, number];
export interface Ring { points: Point[]; edge: boolean[] }
export interface River { points: Point[]; widths: number[]; cells: number[]; end: 'sea' | 'lake' | 'river' }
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

/** the closed rings around everything at or above a level: a walk round each square of four heights, with a ring of low ground set round the sheet so every line closes */
function rings(values: ArrayLike<number>, level: number): Ring[] {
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
  const out: Ring[] = [], used = new Uint8Array(next.length);
  for (let start = 0; start < next.length; start += 1) {
    if (next[start] < 0 || used[start]) continue;
    const pts: Point[] = [];
    for (let e = start; !used[e]; e = next[e]) {
      used[e] = 1;
      const k = e >> 1, i = k % PW, j = (k - i) / PW, down = e & 1;
      const a = val(i, j), b = down ? val(i, j + 1) : val(i + 1, j), t = (level - a) / (b - a);
      const p = place(down ? i - 1 : i - 1 + t, down ? j - 1 + t : j - 1), last = pts[pts.length - 1];
      if (!last || last[0] !== p[0] || last[1] !== p[1]) pts.push(p);
    }
    while (pts.length > 1 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) pts.pop();
    if (pts.length < 3) continue;
    // each corner is cut a quarter of the way to its neighbours; a point on the sheet's edge stays where it is
    const soft: Point[] = [];
    pts.forEach((p, n) => {
      if (bordered(p)) { soft.push(p); return; }
      for (const q of [pts[(n + pts.length - 1) % pts.length], pts[(n + 1) % pts.length]]) soft.push([round(p[0] + (q[0] - p[0]) / 4), round(p[1] + (q[1] - p[1]) / 4)]);
    });
    out.push({ points: soft, edge: soft.map((p, n) => onEdge(p, soft[(n + 1) % soft.length])) });
  }
  return out;
}

/** water runs off every piece of land: cells are taken lowest first from the shore, and each remembers which way it drains and how high its water must stand to get there */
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
  for (let c = 0; c < N; c += 1) if (z[c] >= SEA) { const wet = around(c, false).find((n) => z[n] < SEA); if (wet !== undefined) push(c, z[c], wet); }
  while (heap.length) {
    const c = pop();
    order[c] = taken.length; taken.push(c);
    for (const n of around(c, true)) if (z[n] >= SEA && to[n] < 0) push(n, Math.max(z[n], level[c]), c);
  }
  // two streams must not cross cornerwise inside one square: the later of the two turns into the earlier one's lower cell, which is beside it and no higher
  for (let j = 0; j < H - 1; j += 1) for (let i = 0; i < W - 1; i += 1) {
    const a = j * W + i, b = a + 1, c = a + W, d = c + 1;
    const one = to[a] === d ? [a, d] : to[d] === a ? [d, a] : null, two = to[b] === c ? [b, c] : to[c] === b ? [c, b] : null;
    if (!one || !two) continue;
    if (order[one[1]] < order[two[1]]) to[two[0]] = one[1]; else to[one[0]] = two[1];
  }
  const flow = new Float64Array(N);
  for (let k = taken.length - 1; k >= 0; k -= 1) { const c = taken[k]; flow[c] += 1; if (z[to[c]] >= SEA) flow[to[c]] += flow[c]; }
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
function shoreOf(z: Uint8Array, level: Int16Array, cells: number[]): Ring[] {
  const mine = new Set(cells), depth = new Int16Array(N);
  for (let c = 0; c < N; c += 1) depth[c] = mine.has(c) ? 100 + level[c] - z[c] : 0;
  for (const c of cells) for (const n of around(c, true)) if (!mine.has(n)) depth[n] = Math.max(60, 99 - Math.max(0, z[n] - level[c]) * 2);
  return rings(depth, 100);
}

const jittered = (c: number): [number, number] => [(c % W) + (chance(4111, c, 1) - 0.5) * 0.34, (c - (c % W)) / W + (chance(4111, c, 2) - 0.5) * 0.34];

function riversOf(z: Uint8Array, lake: Uint8Array, to: Int32Array, flow: Float64Array): River[] {
  const wet = (c: number) => z[c] < SEA;
  // how much water makes a river, by the size of the land, so a small island has its streams and a wide one is not scribbled over
  let dry = 0; for (let c = 0; c < N; c += 1) if (!wet(c)) dry += 1;
  const STREAM = Math.max(11, Math.min(64, Math.round(dry / 74)));
  const river = (c: number) => !wet(c) && flow[c] >= STREAM;
  const feeders: number[][] = Array.from({ length: N }, () => []);
  for (let c = 0; c < N; c += 1) if (river(c) && !wet(to[c])) feeders[to[c]].push(c);
  for (const f of feeders) f.sort((a, b) => flow[b] - flow[a] || a - b);
  // where each cell is drawn: a little off its centre, and eased toward its one neighbour up and down the stream so a straight run is not a ruler's line
  const at: [number, number][] = new Array(N);
  // in a lake a cell is drawn at its very middle: the streams in and the stream out meet at one point, inside the lake's ring
  const seat = (c: number): [number, number] => (lake[c] ? [c % W, (c - (c % W)) / W] : jittered(c));
  for (let c = 0; c < N; c += 1) if (river(c)) {
    const [x, y] = seat(c), up = feeders[c], down = to[c];
    if (up.length === 1 && !wet(down) && !lake[c]) { const [ux, uy] = seat(up[0]), [dx, dy] = seat(down); at[c] = [(ux + 2 * x + dx) / 4, (uy + 2 * y + dy) / 4]; } else at[c] = [x, y];
  }
  const width = (c: number) => (flow[c] < STREAM * 3 ? 1 : flow[c] < STREAM * 8 ? 2 : 3);
  const out: River[] = [];
  const spot = (c: number): Point => place(at[c][0], at[c][1]);
  /** the stream that ends with `first`, walked upstream along its largest feeder; the others are streams of their own that join it */
  const walk = (first: number, mouth: { point: Point; cell: number } | null, end: River['end']) => {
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
    const r: River = { points: cells.map(spot), widths: cells.map(width), cells, end };
    if (mouth) { r.points.push(mouth.point); r.cells.push(mouth.cell); r.widths.push(r.widths[r.widths.length - 1]); }
    const before = out.length;
    for (const [feeder, joint] of joins) walk(feeder, { point: spot(joint), cell: joint }, 'river');
    // a twig of two or three cells that nothing runs into is not worth a line
    if (r.points.length >= 4 || out.length > before) out.push(r);
  };
  for (let c = 0; c < N; c += 1) {
    if (!river(c) || lake[c]) continue;
    const down = to[c];
    if (wet(down)) {
      const t = (SEA - 0.5 - z[down]) / (z[c] - z[down]), x = c % W, y = (c - x) / W, dx = down % W, dy = (down - dx) / W;
      walk(c, { point: place(dx + (x - dx) * t, dy + (y - dy) * t), cell: down }, 'sea');
    } else if (lake[down]) walk(c, { point: spot(down), cell: down }, 'lake');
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
    ridges.push({ points: at.map(([x, y], n) => (n > 0 && n < at.length - 1 ? place((at[n - 1][0] + 2 * x + at[n + 1][0]) / 4, (at[n - 1][1] + 2 * y + at[n + 1][1]) / 4) : place(x, y))), cells });
  }
  return { ridges, peaks: peaks.map((c) => ({ x: place(c % W, 0)[0], y: place(0, (c - (c % W)) / W)[1], cell: c })) };
}

export function linesOf(land: Land): Lines {
  const z = land.z;
  const { to, level, flow } = drain(z);
  const hollows = lakesOf(z, level);
  const lake = new Uint8Array(N);
  for (const cells of hollows) for (const c of cells) lake[c] = 1;
  const rivers = riversOf(z, lake, to, flow);
  const taken = new Set<number>();
  for (const r of rivers) for (const c of r.cells) taken.add(c);
  for (let c = 0; c < N; c += 1) if (lake[c]) taken.add(c);
  return { coasts: rings(z, SEA - 0.5), lakes: hollows.flatMap((cells) => shoreOf(z, level, cells)), rivers, ...highGround(z, taken) };
}
