// THE LAND'S DRAWING (TUTOR-B; Fable, Dec 23, 9:31 am): heights in, lines out. Pure: no canvas, no screen, nothing of the app's. One door for every look: a look and "2D or 3D" are its two choices, and each theme's two
// ways are to drop in here without the room changing. Today it draws one, Machina's 2D, as the Wrizors drew it (wrizors-dec23-world-b, picture 01): contours thinner and thicker, the coast with its three lines into the
// sea, rivers that widen with their small streams rounded, and the sheet's own edge with its letters, numbers and north. It draws no names, roads, woods or marks: those are hers, and lie over it.
import { W, H, SEA, noise, type Land } from '../land/land';
import { grow, readCover, streamsLeft, MARSH, WOODS, type Cover } from '../land/cover';
import { linesOf, swayed, type Ring, type River } from '../land/lines';

export type Pt = [number, number];
export interface Label { x: number; y: number; text: string; size: number }
/** drawn in order. `fill` fills its paths, leaving a hole wherever one lies inside another; `line` strokes them; `text` writes its labels */
export interface Layer { what: 'fill' | 'line' | 'text' | 'own'; name: string; color: string; opacity?: number; width?: number; dash?: number[]; paths?: Pt[][]; labels?: Label[];
  /** `own`: a star chart or a town as it is held, which paint.ts draws by its own lines (worlds/, MAPS); and whether by night */ scene?: string; night?: boolean }
export interface Drawing { w: number; h: number; layers: Layer[] }
/** `name`: the look she picked, absent for the theme's own; `view`: '3d' when raised. One this copy cannot draw is drawn as the plain one. */
export interface Look { name?: string; view?: '3d'; night?: boolean; /** her woods and marshes as the land keeps them; left out, a rolled land grows its own and a drawn one has none */ cover?: string }

/** by day as the Wrizors drew it; `night` for a dark page, where her ink is light and would not show on a light sheet */
const BY_DAY = { ink: '#1B1E21', thin: '#B4BBC1', thick: '#8B959D', blue: '#5C86A4', paper: '#FBFBFA', water: '#EEF3F6', figures: '#6B757E', tree: '#758A70', leaf: '#EEF2EA' };
const BY_NIGHT: typeof BY_DAY = { ink: '#AEB8C0', thin: '#3A444D', thick: '#56626D', blue: '#5F8CAE', paper: '#20262C', water: '#19222A', figures: '#838E98', tree: '#64806A', leaf: '#232D28' };
/** the heights are read this many times finer than they are kept, so that a contour bends and does not step */
const FINE = 4, FW = (W - 1) * FINE + 1, FH = (H - 1) * FINE + 1;
/** the heights a contour is drawn at, over the sea: far apart on low ground, so a plain reads as a plain, and close up high, where a range should */
const CONTOURS = [12, 27, 43, 57, 69, 79, 88, 96, 103, 110, 117, 123, 129, 135, 141, 147].map((v) => SEA + v);

/** the heights on the finer grid, through a cubic spline, which also takes the grain off them */
function finer(z: Uint8Array): Float32Array {
  const spline = (t: number): number[] => [((1 - t) ** 3) / 6, (3 * t * t * t - 6 * t * t + 4) / 6, (-3 * t * t * t + 3 * t * t + 3 * t + 1) / 6, (t * t * t) / 6];
  const weights = Array.from({ length: FINE }, (_, k) => spline(k / FINE));
  const across = new Float32Array(FW * H), out = new Float32Array(FW * FH);
  for (let y = 0; y < H; y += 1) for (let fx = 0; fx < FW; fx += 1) {
    const x = (fx / FINE) | 0, w = weights[fx % FINE], row = y * W;
    across[y * FW + fx] = w[0] * z[row + Math.max(0, x - 1)] + w[1] * z[row + x] + w[2] * z[row + Math.min(W - 1, x + 1)] + w[3] * z[row + Math.min(W - 1, x + 2)];
  }
  for (let fy = 0; fy < FH; fy += 1) {
    const y = (fy / FINE) | 0, w = weights[fy % FINE];
    const a = Math.max(0, y - 1) * FW, b = y * FW, c = Math.min(H - 1, y + 1) * FW, d = Math.min(H - 1, y + 2) * FW;
    for (let fx = 0; fx < FW; fx += 1) out[fy * FW + fx] = w[0] * across[a + fx] + w[1] * across[b + fx] + w[2] * across[c + fx] + w[3] * across[d + fx];
  }
  return out;
}

/** each point the average of its neighbours, so a contour keeps to the lie of the ground and drops its wrinkles (a sum carried along each row, then each column) */
function calm(f: Float32Array, r: number): Float32Array {
  const half = new Float32Array(f.length), out = new Float32Array(f.length);
  const run = (from: Float32Array, to: Float32Array, start: number, step: number, n: number) => {
    const at = (k: number) => from[start + Math.max(0, Math.min(n - 1, k)) * step];
    let sum = 0;
    for (let k = -r; k <= r; k += 1) sum += at(k);
    for (let i = 0; i < n; i += 1) { to[start + i * step] = sum / (2 * r + 1); sum += at(i + r + 1) - at(i - r); }
  };
  for (let y = 0; y < FH; y += 1) run(f, half, y * FW, 1, FW);
  for (let x = 0; x < FW; x += 1) run(half, out, x, FW, FH);
  return out;
}

/** every other point, and both ends: on a calmed field the line between is the same, and it is half the work to draw */
const thinned = (line: Pt[]): Pt[] => line.filter((_, i) => i % 2 === 0 || i === line.length - 1);

/** the lines where a field on the fine grid passes each level, in grid places; each either closes on itself or runs to the grid's edge */
function isolines(f: Float32Array, levels: readonly number[]): Pt[][][] {
  // a crossing is named by the grid edge it lies on: 2k for the edge running right from point k, 2k+1 for the one running down
  const links: Map<number, number[]>[] = levels.map(() => new Map());
  const join = (m: Map<number, number[]>, a: number, b: number) => { const p = m.get(a); if (p) p.push(b); else m.set(a, [b]); const q = m.get(b); if (q) q.push(a); else m.set(b, [a]); };
  for (let y = 0; y < FH - 1; y += 1) for (let x = 0; x < FW - 1; x += 1) {
    const k = y * FW + x, a = f[k], b = f[k + 1], c = f[k + FW + 1], d = f[k + FW];
    const low = Math.min(a, b, c, d), high = Math.max(a, b, c, d);
    for (let n = 0; n < levels.length; n += 1) {
      const L = levels[n];
      if (high < L || low >= L) continue;
      const A = a >= L, B = b >= L, C = c >= L, D = d >= L, found: number[] = [];
      if (A !== B) found.push(2 * k);
      if (B !== C) found.push(2 * (k + 1) + 1);
      if (C !== D) found.push(2 * (k + FW));
      if (D !== A) found.push(2 * k + 1);
      if (found.length === 2) join(links[n], found[0], found[1]);
      else if (found.length === 4) { const swap = ((a + b + c + d) / 4 >= L) !== A; join(links[n], found[0], found[swap ? 3 : 1]); join(links[n], found[2], found[swap ? 1 : 3]); }
    }
  }
  return levels.map((L, n) => {
    const m = links[n], seen = new Set<number>(), lines: Pt[][] = [];
    const where = (e: number): Pt => { const k = e >> 1, x = k % FW, y = (k - x) / FW, a = f[k], b = f[e & 1 ? k + FW : k + 1], t = (L - a) / (b - a); return e & 1 ? [x, y + t] : [x + t, y]; };
    const walk = (start: number) => {
      const line: Pt[] = [];
      let at: number | undefined = start;
      while (at !== undefined) { seen.add(at); line.push(where(at)); at = m.get(at)!.find((q) => !seen.has(q)); }
      if (m.get(start)!.length === 2 && line.length > 2) line.push(line[0]);   // it came round
      lines.push(line);
    };
    for (const [e, to] of m) if (to.length === 1 && !seen.has(e)) walk(e);
    for (const e of m.keys()) if (!seen.has(e)) walk(e);
    return lines;
  });
}

/** each point drawn toward its neighbours, `passes` times; the ends, and the points named, stay */
function eased(line: Pt[], passes: number, held?: (p: Pt) => boolean): Pt[] {
  const round = line.length > 3 && line[0][0] === line[line.length - 1][0] && line[0][1] === line[line.length - 1][1];
  let from = line;
  for (let pass = 0; pass < passes; pass += 1) {
    from = from.map((p, i): Pt => {
      if (held?.(p)) return p;
      const before = i > 0 ? from[i - 1] : round ? from[from.length - 2] : null, after = i < from.length - 1 ? from[i + 1] : round ? from[1] : null;
      return before && after ? [(before[0] + 2 * p[0] + after[0]) / 4, (before[1] + 2 * p[1] + after[1]) / 4] : p;
    });
  }
  return from;
}

/** how far each fine point outside the shapes is from them, in fine steps (nothing inside them): the shapes filled row by row, then the exact distance down and across */
function distanceFrom(rings: Ring[], inside: boolean): Float32Array {
  const rows: number[][] = Array.from({ length: FH }, () => []);
  for (const ring of rings) ring.points.forEach((p, i) => {
    const q = ring.points[(i + 1) % ring.points.length], ax = p[0] * (FW - 1), ay = p[1] * (FH - 1), bx = q[0] * (FW - 1), by = q[1] * (FH - 1);
    for (let y = Math.max(0, Math.ceil(Math.min(ay, by))); y <= Math.min(FH - 1, Math.floor(Math.max(ay, by))); y += 1) if ((ay <= y && by > y) || (by <= y && ay > y)) rows[y].push(ax + ((y - ay) * (bx - ax)) / (by - ay));
  });
  const BIG = 1e9, g = new Float32Array(FW * FH).fill(inside ? 0 : BIG);
  for (let y = 0; y < FH; y += 1) {
    const xs = rows[y].sort((a, b) => a - b);
    for (let n = 0; n + 1 < xs.length; n += 2) for (let x = Math.max(0, Math.ceil(xs[n])); x <= Math.min(FW - 1, Math.floor(xs[n + 1])); x += 1) g[y * FW + x] = inside ? BIG : 0;
  }
  // Felzenszwalb and Huttenlocher: the lower envelope of parabolas, along every column and then every row
  const long = Math.max(FW, FH), f = new Float64Array(long), v = new Int32Array(long), from = new Float64Array(long + 1);
  const sweep = (start: number, step: number, n: number) => {
    for (let q = 0; q < n; q += 1) f[q] = g[start + q * step];
    let k = 0; v[0] = 0; from[0] = -BIG; from[1] = BIG;
    for (let q = 1; q < n; q += 1) {
      let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= from[k]) { k -= 1; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      k += 1; v[k] = q; from[k] = s; from[k + 1] = BIG;
    }
    k = 0;
    for (let q = 0; q < n; q += 1) { while (from[k + 1] < q) k += 1; g[start + q * step] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
  };
  for (let x = 0; x < FW; x += 1) sweep(x, FW, FH);
  for (let y = 0; y < FH; y += 1) sweep(y * FW, 1, FW);
  for (let i = 0; i < g.length; i += 1) g[i] = Math.sqrt(g[i]);
  return g;
}

/** a ring's shore as lines, without the stretches that only run along the sheet's edge */
function shore(ring: Ring, place: (p: Pt) => Pt): Pt[][] {
  const n = ring.points.length, start = ring.edge.indexOf(true);
  if (start < 0) return [[...ring.points, ring.points[0]].map(place)];
  const out: Pt[][] = [];
  let line: Pt[] = [];
  for (let k = 1; k <= n; k += 1) {
    const i = (start + k) % n;
    if (ring.edge[i]) { if (line.length) out.push([...line, place(ring.points[i])]); line = []; } else line.push(place(ring.points[i]));
  }
  return out;
}

/** the streams as shapes to fill: rounded, and widening from where each rises */
function streams(rivers: River[], w: number, h: number, scale: number): Pt[][] {
  const key = (p: Pt) => `${Math.round(p[0] * 10)},${Math.round(p[1] * 10)}`;
  const at = (p: Pt): Pt => [p[0] * w, p[1] * h];
  // where one stream ends on another, both keep that point, so they still meet
  const joins = new Set(rivers.filter((r) => r.end === 'river').map((r) => key(at(r.points[r.points.length - 1]))));
  return rivers.map((r) => {
    const line = eased(r.points.map(at), 6, (p) => joins.has(key(p)));
    const last = line.length - 1;
    const wide = r.widths.map((v) => [0, 1.2, 2.2, 3.4][v] * scale);
    const soft = wide.map((_, i) => { let sum = 0, n = 0; for (let k = Math.max(0, i - 4); k <= Math.min(last, i + 4); k += 1) { sum += wide[k]; n += 1; } return (sum / n) * Math.min(1, 0.45 + i / 14); });
    const left: Pt[] = [], right: Pt[] = [];
    line.forEach((p, i) => {
      const a = line[Math.max(0, i - 1)], b = line[Math.min(last, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.sqrt(dx * dx + dy * dy) || 1;
      const nx = (-dy / d) * (soft[i] / 2), ny = (dx / d) * (soft[i] / 2);
      left.push([p[0] + nx, p[1] + ny]); right.push([p[0] - nx, p[1] - ny]);
    });
    return [...left, ...right.reverse()];
  });
}

/** the sheet's edge: a dotted grid under it, a margin with a neat line, ticks, letters across and numbers down, and north */
function sheet(w: number, h: number, scale: number, { ink: INK, thick: THICK, paper: PAPER, figures: FIGURES }: typeof BY_DAY): Layer[] {
  const s = Math.max(0.7, scale), edge = Math.round(26 * s), tick = 6 * s, step = w / 10;
  const grid: Pt[][] = [], ticks: Pt[][] = [], labels: Label[] = [];
  const size = Math.max(9, 11 * s);
  for (let i = 0; i < 10; i += 1) {
    const x = i * step, c = x + step / 2;
    if (i > 0) { grid.push([[x, edge], [x, h - edge]]); ticks.push([[x, edge - tick], [x, edge]], [[x, h - edge], [x, h - edge + tick]]); }
    labels.push({ x: c, y: edge / 2, text: 'ABCDEFGHJK'[i], size }, { x: c, y: h - edge / 2, text: 'ABCDEFGHJK'[i], size });
  }
  for (let j = 0; j * step < h - edge; j += 1) {
    const y = j * step, c = y + step / 2;
    if (j > 0) { grid.push([[edge, y], [w - edge, y]]); ticks.push([[edge - tick, y], [edge, y]], [[w - edge, y], [w - edge + tick, y]]); }
    if (c < h - edge) labels.push({ x: edge / 2, y: c, text: String(j + 1), size }, { x: w - edge / 2, y: c, text: String(j + 1), size });
  }
  const nx = w - edge - 34 * s, ny = edge + 24 * s;
  return [
    { what: 'line', name: 'grid', color: THICK, opacity: 0.34, width: 1, dash: [1, 5], paths: grid },
    { what: 'fill', name: 'margin', color: PAPER, paths: [[[0, 0], [w, 0], [w, h], [0, h]], [[edge, edge], [edge, h - edge], [w - edge, h - edge], [w - edge, edge]]] },
    { what: 'line', name: 'frame', color: INK, width: 1.2 * s, paths: [[[edge, edge], [w - edge, edge], [w - edge, h - edge], [edge, h - edge], [edge, edge]]] },
    { what: 'line', name: 'ticks', color: INK, width: 1, paths: ticks },
    { what: 'text', name: 'letters', color: FIGURES, labels },
    { what: 'line', name: 'north', color: INK, width: 1.6 * s, paths: [[[nx, ny + 44 * s], [nx, ny]], [[nx - 7 * s, ny + 15 * s], [nx, ny], [nx + 7 * s, ny + 15 * s]]] },
    { what: 'text', name: 'N', color: INK, labels: [{ x: nx, y: ny + 56 * s, text: 'N', size: Math.max(10, 13 * s) }] },
  ];
}

/** what grows on the land, as this drawing takes it: her kept woods and marshes, else the land's own (none on a land she drew, or one kept in a way this copy cannot read) */
export const coverOf = (land: Land, kept?: string): Cover | null => (kept === undefined ? (land.shape === 'drawn' ? null : grow(land)) : readCover(kept));

/** one mark to a square: a ring for a tree, a stroke over a line for marsh, each set a little off its square's middle, the same every time */
function marks(cover: Cover, w: number, h: number, scale: number): { trees: Pt[][]; rings: Pt[][]; tufts: Pt[][] } {
  const trees: Pt[][] = [], rings: Pt[][] = [], tufts: Pt[][] = [], s = Math.max(0.45, scale);
  for (let k = 0; k < cover.length; k += 1) {
    if (cover[k] !== WOODS && cover[k] !== MARSH) continue;
    const i = k % W, j = (k - i) / W;
    const x = ((i + (j % 2 ? 0.3 : -0.15) + (noise(11, i * 0.73, j * 0.91) - 0.5) * 0.5) * w) / (W - 1), y = ((j + (noise(23, i * 0.87, j * 0.69) - 0.5) * 0.5) * h) / (H - 1);
    if (cover[k] === MARSH) { tufts.push([[x - 5 * s, y + 2 * s], [x + 5 * s, y + 2 * s]], [[x, y + 2 * s], [x, y - 3 * s]]); continue; }
    const ring: Pt[] = Array.from({ length: 10 }, (_, n): Pt => [x + Math.cos((n / 10) * Math.PI * 2) * 5.4 * s, y + Math.sin((n / 10) * Math.PI * 2) * 5.4 * s]);
    trees.push(ring); rings.push([...ring, ring[0]]);
  }
  return { trees, rings, tufts };
}

/** the whole sheet of a land, `w` by `h` (a land is 1.6 wide for 1 high) */
export function drawLand(land: Land, w: number, h: number, look: Look = {}): Drawing {
  // one look so far: every choice is drawn as Machina's 2D, and kept as she chose it
  const { ink: INK, thin: THIN, thick: THICK, blue: BLUE, paper: PAPER, water: WATER, tree: TREE, leaf: LEAF } = look.night ? BY_NIGHT : BY_DAY;
  const scale = w / 1600, pen = Math.max(0.8, scale);
  // a star chart or a town (MAPS) is its own drawing, under the same edge, grid and north
  if (land.scene) return { w, h, layers: [{ what: 'own', name: 'scene', color: '', scene: land.scene, night: !!look.night }, ...sheet(w, h, scale, look.night ? BY_NIGHT : BY_DAY)] };
  // a land she drew has none of the app's streams, here as in every look: her River brush makes hers (Fable, Dec 24, 1:06 am)
  const { coasts, lakes, rivers } = linesOf(land, { streams: land.shape !== 'drawn' }), cover = coverOf(land, look.cover);
  const grown = cover ? marks(cover, w, h, scale) : null;
  const at = (p: Pt): Pt => [p[0] * w, p[1] * h];
  const onSheet = (p: Pt): Pt => at(swayed(p[0] / FINE, p[1] / FINE));
  const fromFine = (p: Pt): Pt => [(p[0] / (FW - 1)) * w, (p[1] / (FH - 1)) * h];
  const step = w / (FW - 1);
  // a ring of a few steps is a wrinkle, not a hill
  const heights = isolines(calm(finer(land.z), 2), CONTOURS).map((lines) => lines.filter((l) => l.length > 22).map((l) => thinned(eased(l.map(onSheet), 2))));
  const out = distanceFrom(coasts, false);
  const sea = isolines(out, [9, 20, 34].map((px) => Math.max(1, (px * scale) / step))).map((lines) => lines.filter((l) => l.length > 6).map((l) => eased(l.map(fromFine), 3)));
  const inner = lakes.length ? isolines(distanceFrom(lakes, true), [Math.max(1, (6 * scale) / step)])[0].filter((l) => l.length > 6).map((l) => eased(l.map(fromFine), 3)) : [];
  const shapes = coasts.map((r) => r.points.map(at)), water = lakes.map((r) => r.points.map(at));
  const all: Pt[] = [[0, 0], [w, 0], [w, h], [0, h]];
  const layers: Layer[] = [
    // the contours go down on bare paper, and the water, everything outside the land, is laid over them: nothing has to be clipped
    { what: 'fill', name: 'land', color: PAPER, paths: [all] },
    { what: 'line', name: 'contours', color: THIN, width: 0.85 * pen, paths: heights.filter((_, i) => i % 4 !== 3).flat() },
    { what: 'line', name: 'thick', color: THICK, width: 1.35 * pen, paths: heights.filter((_, i) => i % 4 === 3).flat() },
    { what: 'fill', name: 'sea', color: WATER, paths: [all, ...shapes] },
    ...[0.75, 0.48, 0.28].map((opacity, i): Layer => ({ what: 'line', name: `seaLine${i + 1}`, color: BLUE, opacity, width: pen, paths: sea[i] })),
    { what: 'fill', name: 'lakes', color: WATER, paths: water },
    { what: 'line', name: 'lakeLine', color: BLUE, opacity: 0.6, width: pen, paths: inner },
    ...(grown ? [
      { what: 'fill', name: 'trees', color: LEAF, paths: grown.trees } as Layer,
      { what: 'line', name: 'woods', color: TREE, width: 0.9 * pen, paths: grown.rings } as Layer,
      { what: 'line', name: 'marsh', color: BLUE, width: 1.1 * pen, paths: grown.tufts } as Layer,
    ] : []),
    { what: 'fill', name: 'streams', color: BLUE, paths: streams(cover ? streamsLeft(rivers, cover, false) : rivers, w, h, pen) },
    { what: 'line', name: 'shores', color: INK, width: 1.5 * pen, paths: lakes.flatMap((r) => shore(r, at)) },
    { what: 'line', name: 'coast', color: INK, width: 2.1 * pen, paths: coasts.flatMap((r) => shore(r, at)) },
    ...sheet(w, h, scale, look.night ? BY_NIGHT : BY_DAY),
  ];
  return { w, h, layers };
}
