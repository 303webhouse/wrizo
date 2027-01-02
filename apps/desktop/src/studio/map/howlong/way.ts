// HOW LONG DOES IT TAKE? THE WAY AND ITS DAYS (MAPS; Fable, Dec 24, how-long-does-it-take-brief-dec24.md). Pure: it reads a land, her woods and marshes and her roads and rivers, and finds the quickest way from
// one place to the next. Nothing is saved, moved or dated. Points are in map units, 1600 across, as the land and her strokes have them.
import { heightAt, W, H, type Land } from '../../land/land';
import { linesOf } from '../../land/lines';
import { grow, readCover, streamsLeft, WOODS, MARSH } from '../../land/cover';
import type { Town } from '../worlds/scene';

export const MODES = ['foot', 'horse', 'cart', 'ship'] as const;
export type Mode = (typeof MODES)[number];
export interface Pt { x: number; y: number }
/** `length`: the way as drawn; `effort`: what of it goes her own way, as so much open ground; `sea`: what of it a ship takes a traveller on (all in map units); `fords`: rivers crossed where no road crosses them;
 *  `boarded`: how often she goes aboard and ashore again; `parts`: the way in its stretches, by land and by water */
export interface Way { points: Pt[]; length: number; effort: number; fords: number; sea: number; boarded: number; parts: { points: Pt[]; water: boolean }[] }

// ---- the cost of ground (the table Fable read): the share of her day's march that each covers in a day; 0: cannot go
export const SHARE = {
  foot: { road: 1.25, open: 1, woods: 0.6, marsh: 0.4, steep: 0.5 },
  horse: { road: 1.25, open: 1, woods: 0.5, marsh: 1 / 3, steep: 0.4 },
  cart: { road: 1.25, open: 0.75, woods: 0, marsh: 0, steep: 0 },
} as const;
/** a ford takes this much of a day (a cart crosses only by road); a ship up a river she drew makes this share of its day; going aboard and landing again together take this much */
export const FORD_DAYS = 0.25, UPRIVER = 2 / 3, BOARD_DAYS = 0.5;
/** how a way is weighed: a ford in open ground; a unit of sea in open ground (her march over the ship's); going aboard or ashore; going aboard or ashore away from a place of hers; her places */
export interface Weights { ford: number; sea: number; boarding: number; away: number; places: readonly Pt[] }
export const WEIGHTS: Weights = { ford: 80, sea: 0.2, boarding: 80, away: 160, places: [] };

// ---- the ground as a way sees it: a grid twice as fine as the land's
/** how many squares across: a map of one plot has 192. A larger one has more (Wider), and each thing asked of a ground sets this to that ground's own before it looks (one ask at a time, so none sees another's) */
let NW = 192;
const PLOT = 192, CELL = 1600 / (PLOT - 1);
/** how many squares down a sheet `down` map units tall takes (a land's sheet is 1000) */
const squaresDown = (down: number): number => Math.max(2, Math.min(512, Math.round(down / CELL) + 1));
const SEA = 1, WOOD = 2, BOG = 4, STEEP = 8, ROAD = 16, RIVER = 32;
const STEPS: readonly (readonly [number, number])[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

export interface Country { flags: Uint8Array; ford: Uint8Array; on: Float32Array; nh: number; /** its squares across, and where its top left lies, for a map with land added at its sides */ nw: number; ox: number; oy: number }
/** A MAP OF SEVERAL PLOTS (studio/atlas/more.ts): where its top left lies from the first plot's, how large it is, and what stands at a point of it, all in map units from the first plot's top left */
export interface Wider { ox: number; oy: number; w: number; h: number; heightAt: (x: number, y: number) => number; coverAt: (x: number, y: number) => number }
export interface Hers { roads: readonly (readonly Pt[])[]; rivers: readonly (readonly Pt[])[] }

/** every square within `reach` of her line, with the nearest point of the line to it */
function beside(line: readonly Pt[], reach: number, NH: number, f: (k: number, x: number, y: number, far: number) => void): void {
  for (let s = 0; s + 1 < line.length || (s === 0 && line.length === 1); s += 1) {
    const a = line[s], b = line[s + 1] ?? a, dx = b.x - a.x, dy = b.y - a.y, len = dx * dx + dy * dy;
    for (let j = Math.max(0, Math.floor((Math.min(a.y, b.y) - reach) / CELL)); j <= Math.min(NH - 1, Math.ceil((Math.max(a.y, b.y) + reach) / CELL)); j += 1) {
      for (let i = Math.max(0, Math.floor((Math.min(a.x, b.x) - reach) / CELL)); i <= Math.min(NW - 1, Math.ceil((Math.max(a.x, b.x) + reach) / CELL)); i += 1) {
        const x = i * CELL, y = j * CELL, q = len ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / len)) : 0, px = a.x + q * dx, py = a.y + q * dy, far = Math.hypot(x - px, y - py);
        if (far <= reach) f(j * NW + i, px, py, far);
      }
    }
  }
}

const turns = (a: Pt, b: Pt, c: Pt): number => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
/** marks every step between two squares that her river or the land's stream runs across */
function across(line: readonly Pt[], ford: Uint8Array, NH: number): void {
  for (let s = 0; s + 1 < line.length; s += 1) {
    const a = line[s], b = line[s + 1];
    for (let j = Math.max(0, Math.floor(Math.min(a.y, b.y) / CELL) - 1); j <= Math.min(NH - 1, Math.ceil(Math.max(a.y, b.y) / CELL) + 1); j += 1) {
      for (let i = Math.max(0, Math.floor(Math.min(a.x, b.x) / CELL) - 1); i <= Math.min(NW - 1, Math.ceil(Math.max(a.x, b.x) / CELL) + 1); i += 1) {
        const p = { x: i * CELL, y: j * CELL };
        for (let d = 0; d < 4; d += 1) {
          const ni = i + STEPS[d][0], nj = j + STEPS[d][1];
          if (ni < 0 || ni >= NW || nj < 0 || nj >= NH) continue;
          const q = { x: ni * CELL, y: nj * CELL };
          if (turns(a, b, p) * turns(a, b, q) <= 0 && turns(p, q, a) * turns(p, q, b) <= 0) { ford[j * NW + i] |= 1 << d; ford[nj * NW + ni] |= 1 << (d + 4); }
        }
      }
    }
  }
}

/** `land` null: a Map with no land of its own, all open ground. `kept`: her woods and marshes as the land record holds them (absent: the land's own, none on a land she drew). `down`: the sheet's height */
export function countryOf(land: Land | null, kept: string | undefined, lines_: Hers, down = 1000, wider?: Wider): Country {
  const ox = wider?.ox ?? 0, oy = wider?.oy ?? 0, from = (L: Hers['roads']) => (ox || oy ? L.map((l) => l.map((p) => ({ x: p.x - ox, y: p.y - oy }))) : L), hers: Hers = { roads: from(lines_.roads), rivers: from(lines_.rivers) };
  NW = wider ? Math.round(wider.w / CELL) + 1 : PLOT;
  const NH = squaresDown(wider?.h ?? down), flags = new Uint8Array(NW * NH), ford = new Uint8Array(NW * NH), on = new Float32Array(NW * NH * 2), nearest = new Float32Array(NW * NH).fill(1e9);
  for (let j = 0; j < NH; j += 1) for (let i = 0; i < NW; i += 1) { on[2 * (j * NW + i)] = i * CELL; on[2 * (j * NW + i) + 1] = j * CELL; }
  const drawn = !land || land.shape === 'drawn', cover = !land ? null : kept === undefined ? (drawn ? null : grow(land)) : readCover(kept), lines = land && !wider ? linesOf(land, { streams: !drawn }) : null;
  if (land) {
    const high = (x: number, y: number): number => (wider ? wider.heightAt(x + ox, y + oy) : heightAt(land, x / 1600, y / 1000)), dry = (x: number, y: number): number => Math.max(0, high(x, y));
    for (let j = 0; j < NH; j += 1) for (let i = 0; i < NW; i += 1) {
      const x = i * CELL, y = j * CELL, k = j * NW + i, h = high(x, y);
      if (h < 0) { flags[k] = SEA; continue; }
      // hills and mountains: the highest ground, or a slope that is steep over a land square each way (the sea's depth is no slope: a low shore is not steep)
      if (h > 0.6 || Math.hypot(dry(x + 16.8, y) - dry(x - 16.8, y), dry(x, y + 16.8) - dry(x, y - 16.8)) / 2 > 0.11) flags[k] |= STEEP;
      const c = wider ? wider.coverAt(x + ox, y + oy) : cover ? cover[Math.min(H - 1, Math.round((y / 1000) * (H - 1))) * W + Math.round((x / 1600) * (W - 1))] : 0;
      if (c === WOODS) flags[k] |= WOOD; else if (c === MARSH) flags[k] |= BOG;
    }
  }
  // lakes are water too
  for (const ring of lines?.lakes ?? []) {
    const P = ring.points.map(([x, y]) => ({ x: x * 1600, y: y * 1000 }));
    for (let j = 0; j < NH; j += 1) {
      const y = j * CELL, cuts: number[] = [];
      for (let n = 0; n < P.length; n += 1) { const a = P[n], b = P[(n + 1) % P.length]; if ((a.y > y) !== (b.y > y)) cuts.push(a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x)); }
      cuts.sort((a, b) => a - b);
      for (let c = 0; c + 1 < cuts.length; c += 2) for (let i = Math.max(0, Math.ceil(cuts[c] / CELL)); i <= Math.min(NW - 1, Math.floor(cuts[c + 1] / CELL)); i += 1) flags[j * NW + i] = SEA;
    }
  }
  // the land's wide streams that she has not cleared, then her rivers: all are crossed, only hers are sailed
  for (const r of lines ? streamsLeft(lines.rivers, cover ?? new Uint8Array(W * H), drawn) : []) if (Math.max(...r.widths) >= 2) across(r.points.map(([x, y]) => ({ x: x * 1600, y: y * 1000 })), ford, NH);
  for (const river of hers.rivers) {
    across(river, ford, NH);
    beside(river, CELL, NH, (k, x, y, far) => { flags[k] |= RIVER; if (far < nearest[k] && !(flags[k] & SEA)) { nearest[k] = far; on[2 * k] = x; on[2 * k + 1] = y; } });
  }
  nearest.fill(1e9);
  for (const road of hers.roads) beside(road, CELL * 0.85, NH, (k, x, y, far) => { if (flags[k] & SEA) return; flags[k] |= ROAD; if (far < nearest[k]) { nearest[k] = far; on[2 * k] = x; on[2 * k + 1] = y; } });
  return { flags, ford, on, nh: NH, nw: NW, ox, oy };
}

/** the share of her day's march that a square takes in a day, or 0 */
function shareOf(flags: number, mode: Mode): number {
  if (mode === 'ship') return flags & SEA ? 1 : flags & RIVER ? UPRIVER : 0;
  if (flags & SEA) return 0;
  const s = SHARE[mode];
  if (flags & ROAD) return s.road;
  const ground = flags & BOG ? s.marsh : flags & WOOD ? s.woods : s.open;
  return flags & STEEP ? ground * s.steep : ground;
}

/** the nearest square this traveller can stand on to a place: 40 map units for a walker, 80 for a ship, which may lie off a town */
function nearestSquare(c: Country, p: Pt, mode: Mode): number {
  const NH = c.nh, reach = mode === 'ship' ? 80 : 40;
  let best = -1, far = reach;
  for (let j = Math.max(0, Math.floor((p.y - reach) / CELL)); j <= Math.min(NH - 1, Math.ceil((p.y + reach) / CELL)); j += 1) for (let i = Math.max(0, Math.floor((p.x - reach) / CELL)); i <= Math.min(NW - 1, Math.ceil((p.x + reach) / CELL)); i += 1) {
    const d = Math.hypot(i * CELL - p.x, j * CELL - p.y);
    if (d <= far && shareOf(c.flags[j * NW + i], mode) > 0) { far = d; best = j * NW + i; }
  }
  return best;
}

/** a small heap of squares by what they cost */
function heap() {
  const at: number[] = [], by: number[] = [];
  const swap = (i: number, j: number) => { [at[i], at[j]] = [at[j], at[i]]; [by[i], by[j]] = [by[j], by[i]]; };
  return {
    get size() { return at.length; },
    push(k: number, cost: number) { at.push(k); by.push(cost); for (let i = at.length - 1; i > 0 && by[(i - 1) >> 1] > by[i]; i = (i - 1) >> 1) swap(i, (i - 1) >> 1); },
    pop(): number {
      const top = at[0], k = at.pop()!, cost = by.pop()!;
      if (at.length) {
        at[0] = k; by[0] = cost;
        for (let i = 0; ;) {
          let m = i; const l = 2 * i + 1, r = l + 1;
          if (l < at.length && by[l] < by[m]) m = l;
          if (r < at.length && by[r] < by[m]) m = r;
          if (m === i) break;
          swap(i, m); i = m;
        }
      }
      return top;
    },
  };
}

/** points a straight line says as well are dropped, so that a way reads as a line and not as a staircase */
export function straighten(P: readonly Pt[], by: number): Pt[] {
  if (P.length < 3) return [...P];
  const a = P[0], b = P[P.length - 1], dx = b.x - a.x, dy = b.y - a.y, len = dx * dx + dy * dy;
  let worst = 0, at = 0;
  for (let n = 1; n + 1 < P.length; n += 1) {
    const q = len ? Math.max(0, Math.min(1, ((P[n].x - a.x) * dx + (P[n].y - a.y) * dy) / len)) : 0, far = Math.hypot(P[n].x - a.x - q * dx, P[n].y - a.y - q * dy);
    if (far > worst) { worst = far; at = n; }
  }
  return worst <= by ? [a, b] : [...straighten(P.slice(0, at + 1), by).slice(0, -1), ...straighten(P.slice(at), by)];
}
const lengthOf = (P: readonly Pt[]): number => P.reduce((sum, p, i) => (i ? sum + Math.hypot(p.x - P[i - 1].x, p.y - P[i - 1].y) : 0), 0);

const oneStretch = (points: Pt[], length: number, effort: number, fords: number, water: boolean): Way => ({ points, length, effort, fords, sea: 0, boarded: 0, parts: [{ points, water }] });

/** the square a point lies on */
const under = (x: number, y: number, NH: number): number => Math.max(0, Math.min(NH - 1, Math.round(y / CELL))) * NW + Math.max(0, Math.min(NW - 1, Math.round(x / CELL)));
/** whether the straight line from `a` to `b` lies wholly on squares that cost `share`, crossing no river she would have to ford; the ground within a square of the way's two `ends` is theirs */
function sees(c: Country, a: Pt, b: Pt, mode: Mode, share: number, ends: readonly Pt[]): boolean {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (CELL / 4));
  let last = -1;
  for (let s = 0; s <= n; s += 1) {
    const x = a.x + ((b.x - a.x) * s) / (n || 1), y = a.y + ((b.y - a.y) * s) / (n || 1), k = under(x, y, c.nh);
    if (!ends.some((e) => Math.hypot(e.x - x, e.y - y) < CELL)) {
      if (shareOf(c.flags[k], mode) !== share) return false;
      if (last >= 0 && last !== k) {
        const dx = (k % NW) - (last % NW), dy = Math.floor(k / NW) - Math.floor(last / NW), d = STEPS.findIndex(([px, py]) => px === dx && py === dy);
        if (mode !== 'ship' && d >= 0 && c.ford[last] & (1 << d)) return false;
        if (dx && dy && !shareOf(c.flags[last + dx], mode) && !shareOf(c.flags[k - dx], mode)) return false;
      }
    }
    last = k;
  }
  return true;
}
/** THE GRID'S OWN HAND IS TAKEN OUT (Fable, Dec 24: a ship sails straight, and so does a walker over open ground): from each point of a way, straight to the farthest one it can see over squares that cost the
 *  same. What runs along her road, or up her river, keeps that line's own shape. `P`: the way's points; `on`: the square of each */
function pull(c: Country, P: readonly Pt[], on: readonly number[], mode: Mode): Pt[] {
  const kind = on.map((k) => (c.flags[k] & ROAD || (mode === 'ship' && !(c.flags[k] & SEA)) ? 0 : shareOf(c.flags[k], mode))), ends = [P[0], P[P.length - 1]], out: Pt[] = [P[0]];
  for (let a = 0; a < P.length - 1;) {
    let b = a + 1;
    for (let j = a + 1, missed = 0; kind[a] && j < P.length && kind[j] === kind[a] && missed < 12; j += 1) {
      const d = STEPS.findIndex(([px, py]) => on[j - 1] + px + py * NW === on[j]);
      if (mode !== 'ship' && d >= 0 && fords(c, on[j - 1], on[j], d)) break;
      if (sees(c, P[a], P[j], mode, kind[a], ends)) { b = j; missed = 0; } else missed += 1;
    }
    out.push(P[b]);
    a = b;
  }
  return straighten(out, 2);
}
/** what a drawn way costs as so much open ground: each bit of it by the square it lies on; a bit no traveller of this kind can stand on (a place a little way into the sea) counts as what led to it */
function costOf(c: Country, P: readonly Pt[], mode: Mode): number {
  let effort = 0, share = 1;
  for (let i = 1; i < P.length; i += 1) {
    const a = P[i - 1], b = P[i], far = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(far / (CELL / 4));
    for (let s = 0; s < n; s += 1) {
      share = shareOf(c.flags[under(a.x + ((b.x - a.x) * (s + 0.5)) / n, a.y + ((b.y - a.y) * (s + 0.5)) / n, c.nh)], mode) || share;
      effort += far / n / share;
    }
  }
  return effort;
}

/** the quickest way from one place to another by one manner alone, or null where there is none */
function alone(c: Country, from: Pt, to: Pt, mode: Mode, ford: number): Way | null {
  const NH = c.nh, start = nearestSquare(c, from, mode), goal = nearestSquare(c, to, mode);
  if (start < 0 || goal < 0) return null;
  const cost = new Float64Array(NW * NH).fill(Infinity), back = new Int32Array(NW * NH).fill(-1), done = new Uint8Array(NW * NH), open = heap();
  const gx = goal % NW, gy = (goal - gx) / NW, quickest = mode === 'ship' ? 1 : SHARE[mode].road;
  const ahead = (k: number): number => { const x = k % NW; return (Math.hypot(x - gx, (k - x) / NW - gy) * CELL) / quickest; };
  cost[start] = 0; open.push(start, ahead(start));
  while (open.size) {
    const k = open.pop();
    if (done[k]) continue;
    done[k] = 1;
    if (k === goal) break;
    const x = k % NW, y = (k - x) / NW, here = shareOf(c.flags[k], mode);
    for (let d = 0; d < 8; d += 1) {
      const nx = x + STEPS[d][0], ny = y + STEPS[d][1];
      if (nx < 0 || nx >= NW || ny < 0 || ny >= NH) continue;
      const n = ny * NW + nx, there = shareOf(c.flags[n], mode);
      if (done[n] || !there) continue;
      // no slipping between two squares of sea (or of land) at a corner
      if (d & 1 && !shareOf(c.flags[y * NW + nx], mode) && !shareOf(c.flags[ny * NW + x], mode)) continue;
      let step = (CELL * (d & 1 ? Math.SQRT2 : 1) * (1 / here + 1 / there)) / 2;
      if (mode !== 'ship' && fords(c, k, n, d)) { if (mode === 'cart') continue; step += ford; }
      if (cost[k] + step < cost[n]) { cost[n] = cost[k] + step; back[n] = k; open.push(n, cost[n] + ahead(n)); }
    }
  }
  if (!done[goal]) return null;
  const path: number[] = [];
  for (let k = goal; k >= 0; k = back[k]) path.unshift(k);
  // eight ways of stepping overstate a slanting way by up to a twelfth: the way is pulled straight where it may be, and its length and effort are the drawn line's own
  const points = pull(c, [from, ...path.map((k) => ({ x: c.on[2 * k], y: c.on[2 * k + 1] })), to], [start, ...path, goal], mode);
  return oneStretch(points, lengthOf(points), costOf(c, points, mode), fordsOn(c, path, mode), mode === 'ship');
}

const squareAt = (k: number): Pt => ({ x: (k % NW) * CELL, y: Math.floor(k / NW) * CELL });
/** a river (or the land's stream) runs between two squares, and no road goes over it */
const fords = (c: Country, k: number, n: number, d: number): boolean => !!(c.ford[k] & (1 << d)) && !(c.flags[k] & ROAD && c.flags[n] & ROAD);
/** the rivers a run of squares fords on foot, on a horse or by cart */
function fordsOn(c: Country, path: readonly number[], mode: Mode): number {
  let count = 0;
  for (let s = 1; mode !== 'ship' && s < path.length; s += 1) if (fords(c, path[s - 1], path[s], STEPS.findIndex(([dx, dy]) => path[s - 1] + dx + dy * NW === path[s]))) count += 1;
  return count;
}

/** where no way goes by land: to the shore, a ship over the water, and ashore on the far side; at a place of hers on the shore where one is on the way or a short way off it */
function overWater(c: Country, from: Pt, to: Pt, mode: Exclude<Mode, 'ship'>, w: Weights): Way | null {
  const NH = c.nh, N = NW * NH;
  // an end out in open water, with no ground of hers within reach, is sailed to or from: the search starts, or ends, aboard
  const [start, goal] = [from, to].map((p) => { const dry = nearestSquare(c, p, mode), wetOne = dry < 0 ? nearestSquare(c, p, 'ship') : -1; return dry >= 0 ? dry : wetOne >= 0 ? N + wetOne : -1; });
  if (start < 0 || goal < 0) return null;
  const wet = (k: number): boolean => !!(c.flags[k] & SEA);
  // her places on the shore: the land about each of them
  const port = new Uint8Array(N);
  for (const p of w.places) {
    const near: number[] = [];
    let shore = false;
    for (let j = Math.max(0, Math.floor((p.y - 40) / CELL)); j <= Math.min(NH - 1, Math.ceil((p.y + 40) / CELL)); j += 1) for (let i = Math.max(0, Math.floor((p.x - 40) / CELL)); i <= Math.min(NW - 1, Math.ceil((p.x + 40) / CELL)); i += 1) {
      const far = Math.hypot(i * CELL - p.x, j * CELL - p.y), k = j * NW + i;
      if (far <= 40 && wet(k)) shore = true;
      if (far <= 32 && !wet(k)) near.push(k);
    }
    if (shore) for (const k of near) port[k] = 1;
  }
  // a square twice: ashore (k) and aboard (N + k)
  const cost = new Float64Array(2 * N).fill(Infinity), back = new Int32Array(2 * N).fill(-1), done = new Uint8Array(2 * N), open = heap();
  const gx = (goal % N) % NW, gy = ((goal % N) - gx) / NW, least = Math.min(1 / SHARE[mode].road, w.sea);
  const ahead = (s: number): number => { const k = s % N, x = k % NW; return Math.hypot(x - gx, (k - x) / NW - gy) * CELL * least; };
  const reach = (from: number, s: number, step: number) => { if (!done[s] && cost[from] + step < cost[s]) { cost[s] = cost[from] + step; back[s] = from; open.push(s, cost[s] + ahead(s)); } };
  cost[start] = 0; open.push(start, ahead(start));
  while (open.size) {
    const s = open.pop();
    if (done[s]) continue;
    done[s] = 1;
    if (s === goal) break;
    const aboard = s >= N, k = s % N, x = k % NW, y = (k - x) / NW, here = shareOf(c.flags[k], mode);
    for (let d = 0; d < 8; d += 1) {
      const nx = x + STEPS[d][0], ny = y + STEPS[d][1];
      if (nx < 0 || nx >= NW || ny < 0 || ny >= NH) continue;
      const n = ny * NW + nx, far = CELL * (d & 1 ? Math.SQRT2 : 1), there = shareOf(c.flags[n], mode);
      if (aboard) {
        if (wet(n)) { if (!(d & 1) || wet(y * NW + nx) || wet(ny * NW + x)) reach(s, N + n, far * w.sea); }
        else if (there) reach(s, n, far / there + w.boarding + (port[n] ? 0 : w.away));
      } else if (wet(n)) reach(s, N + n, far * w.sea + w.boarding + (port[k] ? 0 : w.away));
      else if (there && !(d & 1 && !shareOf(c.flags[y * NW + nx], mode) && !shareOf(c.flags[ny * NW + x], mode))) {
        const over = fords(c, k, n, d);
        if (!over || mode !== 'cart') reach(s, n, (far * (1 / here + 1 / there)) / 2 + (over ? w.ford : 0));
      }
    }
  }
  if (!done[goal]) return null;
  const path: number[] = [];
  for (let s = goal; s >= 0; s = back[s]) path.unshift(s);
  // in its stretches, ashore and aboard, the two meeting at the water's edge
  const runs: { water: boolean; squares: number[] }[] = [];
  for (const s of path) {
    const water = s >= N, last = runs[runs.length - 1];
    if (last && last.water === water) last.squares.push(s % N); else runs.push({ water, squares: [s % N] });
  }
  const edge = (a: number, b: number): Pt => ({ x: (squareAt(a).x + squareAt(b).x) / 2, y: (squareAt(a).y + squareAt(b).y) / 2 });
  let effort = 0, sea = 0, count = 0, boarded = 0;
  const parts = runs.map((run, i) => {
    const before = runs[i - 1], after = runs[i + 1];
    const head = before ? edge(before.squares[before.squares.length - 1], run.squares[0]) : from, tail = after ? edge(run.squares[run.squares.length - 1], after.squares[0]) : to;
    const by = run.water ? 'ship' : mode, points = pull(c, [head, ...run.squares.map((k) => (run.water ? squareAt(k) : { x: c.on[2 * k], y: c.on[2 * k + 1] })), tail], [run.squares[0], ...run.squares, run.squares[run.squares.length - 1]], by);
    if (run.water) { sea += lengthOf(points); if (before) boarded += 1; return { points, water: true }; }
    effort += costOf(c, points, mode); count += fordsOn(c, run.squares, mode);
    return { points, water: false };
  });
  const points = parts.flatMap((p, i) => (i ? p.points.slice(1) : p.points));
  return { points, length: lengthOf(points), effort, fords: count, sea, boarded, parts };
}

/** the quickest way from one place to another; where foot, horse or cart find none by land, over the water; null where there is no way at all */
export function wayOn(c: Country, from: Pt, to: Pt, mode: Mode, weights: Partial<Weights> = {}): Way | null {
  NW = c.nw;
  const w = { ...WEIGHTS, ...weights }, by = (p: Pt, k: number): Pt => ({ x: p.x + k * c.ox, y: p.y + k * c.oy });
  if (!c.ox && !c.oy) return alone(c, from, to, mode, w.ford) ?? (mode === 'ship' ? null : overWater(c, from, to, mode, w));
  const a = by(from, -1), b = by(to, -1), got = alone(c, a, b, mode, w.ford) ?? (mode === 'ship' ? null : overWater(c, a, b, mode, { ...w, places: w.places.map((p) => by(p, -1)) }));
  return got && { ...got, points: got.points.map((p) => by(p, 1)), parts: got.parts.map((q) => ({ ...q, points: q.points.map((p) => by(p, 1)) })) };
}

/** a town's way goes by its streets and the roads that leave it, and nowhere else */
export function townWay(t: Town, from: Pt, to: Pt): Way | null {
  const at: Pt[] = [], next: number[][] = [], wide: number[] = [], of: number[] = [];
  const cells = new Map<string, number[]>(), key = (x: number, y: number) => `${Math.floor(x / 24)} ${Math.floor(y / 24)}`;
  const join = (a: number, b: number) => { next[a].push(b); next[b].push(a); };
  [...t.streets, ...t.roads].forEach((way, n) => way.line.forEach(([x, y], i) => {
    const k = at.push({ x, y }) - 1;
    next.push([]); wide.push(way.width); of.push(n);
    if (i) join(k - 1, k);
    for (let dx = -1; dx <= 1; dx += 1) for (let dy = -1; dy <= 1; dy += 1) for (const other of cells.get(key(x + dx * 24, y + dy * 24)) ?? []) {
      if (of[other] !== n && Math.hypot(at[other].x - x, at[other].y - y) <= Math.max(wide[other], way.width) / 2 + 4) join(k, other);
    }
    const here = key(x, y);
    cells.set(here, [...(cells.get(here) ?? []), k]);
  }));
  const near = (p: Pt): number => { let best = -1, far = 80; at.forEach((q, k) => { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < far) { far = d; best = k; } }); return best; };
  const start = near(from), goal = near(to);
  if (start < 0 || goal < 0) return null;
  const cost = new Float64Array(at.length).fill(Infinity), back = new Int32Array(at.length).fill(-1), done = new Uint8Array(at.length), open = heap();
  cost[start] = 0; open.push(start, 0);
  while (open.size) {
    const k = open.pop();
    if (done[k]) continue;
    done[k] = 1;
    if (k === goal) break;
    for (const n of next[k]) { const step = Math.hypot(at[n].x - at[k].x, at[n].y - at[k].y); if (!done[n] && cost[k] + step < cost[n]) { cost[n] = cost[k] + step; back[n] = k; open.push(n, cost[n]); } }
  }
  if (!done[goal]) return null;
  const path: Pt[] = [];
  for (let k = goal; k >= 0; k = back[k]) path.unshift(at[k]);
  const points = straighten([from, ...path, to], 2), length = lengthOf(points);
  return oneStretch(points, length, length, 0, false);
}

/** among the stars there is only the straight line, and only a ship */
export const starWay = (from: Pt, to: Pt): Way => { const length = Math.hypot(to.x - from.x, to.y - from.y); return oneStretch([from, to], length, length, 0, true); };

// ---- her words for distance, and her days
/** what her ruler's line stands for: `per` of `name`; `of` when the name is a measure the app knows a day's march in */
export interface Unit { per: number; name: string; of: 'mile' | 'km' | 'league' | null }
export function unitOf(words: string): Unit {
  const said = words.trim().replace(/[.]+$/, '');
  const counted = /^(\d+(?:[.,]\d+)?)(?:\s+|(?=\p{L}))(\S.*)$/u.exec(said) ?? /^(a|an|one)\s+(miles?|mi|kilomet(?:er|re)s?|km|leagues?)$/i.exec(said);
  const per = counted && /^\d/.test(counted[1]) ? Number(counted[1].replace(',', '.')) : 1, name = counted ? counted[2].trim() : said;
  const of = /^(miles?|mi)$/i.test(name) ? 'mile' : /^(kilomet(?:er|re)s?|km)$/i.test(name) ? 'km' : /^leagues?$/i.test(name) ? 'league' : null;
  // her own measure with no number is said as the ruler says it: "2.7 × a day's ride"
  return { per: per > 0 ? per : 1, name: of || counted ? name : `× ${name}`, of };
}
/** an ordinary day, in her measure, over open ground; null where the measure is her own, and she is asked */
export const MARCH: Record<NonNullable<Unit['of']>, Record<Mode, number>> = {
  mile: { foot: 20, horse: 30, cart: 15, ship: 100 },
  km: { foot: 32, horse: 48, cart: 24, ship: 160 },
  league: { foot: 7, horse: 10, cart: 5, ship: 33 },
};
/** one place under ten, whole from ten */
export const rounded = (n: number): string => (n < 9.95 ? String(Number(n.toFixed(1))) : String(Math.round(n)));
/** the distance in her words */
export function farSaid(distance: number, u: Unit): string {
  const n = rounded(distance);
  if (!u.of) return `${n} ${u.name}`;
  return `${n} ${u.of === 'km' ? 'km' : n === '1' ? u.of : `${u.of}s`}`;
}
/** her ways' days, in two: what goes by her own manner (with its fords), and what a ship takes her on (with the going aboard and ashore). `per`: her units to a unit of the sheet; `march`, `ship`: units a day */
export function daysOf(ways: readonly Way[], per: number, march: number, ship: number): { own: number; water: number } {
  let own = 0, water = 0;
  for (const w of ways) { own += (w.effort * per) / march + w.fords * FORD_DAYS; if (w.sea) water += (w.sea * per) / ship + w.boarded * BOARD_DAYS; }
  return { own, water };
}
/** whole days or halves, whole from ten */
export const halved = (days: number): number => (days < 9.75 ? Math.round(days * 2) / 2 : Math.round(days));
export const halvesSaid = (n: number): string => { const whole = Math.floor(n); return n !== whole ? `${whole || ''}½` : String(whole); };
/** in whole days and halves; under a quarter of a day, nothing */
export const inHalves = (n: number): number => (n < 0.25 ? 0 : n < 0.75 ? 0.5 : halved(n));
/** her days and the ship's as one number: where a ship takes her on, the two as she reads them add up */
export const together = (days: { own: number; water: number }): number => (days.water ? inHalves(days.own) + inHalves(days.water) : days.own);
/** how days are said: a few hours, half a day, or so many days (Fable: nobody travels 7.3 days) */
export type Said = { kind: 'few' | 'half' } | { kind: 'days'; n: string; one: boolean };
export function daysSaid(days: number): Said {
  if (days < 0.25) return { kind: 'few' };
  if (days < 0.75) return { kind: 'half' };
  const n = halved(days);
  return { kind: 'days', n: halvesSaid(n), one: n === 1 };
}
/** the days in her words: "2 days", "half a day", "a few hours" */
export function sayDays(days: number, t: (key: 'howDay' | 'howDays' | 'howHalf' | 'howFew') => string): string {
  const got = daysSaid(days);
  return got.kind === 'days' ? t(got.one ? 'howDay' : 'howDays').replace('{n}', got.n) : t(got.kind === 'few' ? 'howFew' : 'howHalf');
}
