// PEOPLE IN 3D, WHAT THE SCREEN DRAWS WITH ITS SHADERS, AS PLAIN TRIANGLES (INK, Dec 24). PURE. A garment is a shell the screen cuts as it draws it (hem, sleeve, neck, trim), a hair is a ribbon the screen
// turns to the eye, an eye's colors are worked out on the screen: here each is made once, as real triangles with their colors, for a file.
import type { GlbMesh } from './glb';

export interface Soup { positions: number[]; normals: number[]; colors: number[]; indices: number[]; seen: Map<string, number> }
export const soup = (): Soup => ({ positions: [], normals: [], colors: [], indices: [], seen: new Map() });
type RGB = readonly number[];
const unit = (x: number, y: number, z: number): [number, number, number] => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** a place, taken once however many triangles meet there */
function place(s: Soup, p: ArrayLike<number>, n: ArrayLike<number>, c: RGB): number {
  const key = `${p[0].toFixed(4)},${p[1].toFixed(4)},${p[2].toFixed(4)},${c[0].toFixed(3)},${c[1].toFixed(3)},${c[2].toFixed(3)}`;
  const had = s.seen.get(key);
  if (had !== undefined) return had;
  // a shut toe or heel ends in a point, whose triangles have no way of their own: it faces forward
  const at = s.positions.length / 3, u = Math.hypot(n[0], n[1], n[2]) > 1e-9 ? unit(n[0], n[1], n[2]) : [0, 0, 1];
  s.positions.push(p[0], p[1], p[2]); s.normals.push(...u); s.colors.push(c[0], c[1], c[2]);
  s.seen.set(key, at);
  return at;
}
/** a corner with all that is known of it: where, which way, where it stood at rest (3), whether it is of an arm, and its own color where it has one */
export type Corner = number[];
/** the part of a many-sided piece where `d` is not below zero */
export function cutBy(poly: Corner[], d: (v: Corner) => number): Corner[] {
  const out: Corner[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], da = d(a), db = d(b);
    if (da >= 0) out.push(a);
    if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); out.push(a.map((v, k) => v + (b[k] - v) * t)); }
  }
  return out;
}
const fan = (s: Soup, poly: Corner[], color: (v: Corner) => RGB) => {
  if (poly.length < 3) return;
  const at = poly.map((v) => place(s, v, [v[3], v[4], v[5]], color(v)));
  for (let i = 1; i < at.length - 1; i++) if (at[0] !== at[i] && at[i] !== at[i + 1] && at[0] !== at[i + 1]) s.indices.push(at[0], at[i], at[i + 1]);
};
export interface Shell { P: ArrayLike<number>; N: ArrayLike<number>; rest: ArrayLike<number>; arm?: ArrayLike<number>; own?: ArrayLike<number>; I: ArrayLike<number> }
const corner = (g: Shell, i: number): Corner => [g.P[i * 3], g.P[i * 3 + 1], g.P[i * 3 + 2], g.N[i * 3], g.N[i * 3 + 1], g.N[i * 3 + 2], g.rest[i * 3], g.rest[i * 3 + 1], g.rest[i * 3 + 2], g.arm ? g.arm[i] : 0,
  ...(g.own ? [g.own[i * 3], g.own[i * 3 + 1], g.own[i * 3 + 2]] : [])];
/** triangles, kept where every one of `keep` is not below zero; the part where `other` is not below zero takes the second color */
export function cutSoup(s: Soup, g: Shell, keep: ((v: Corner) => number)[], color: (v: Corner) => RGB, other?: { where: (v: Corner) => number; color: RGB }): Soup {
  for (let t = 0; t < g.I.length; t += 3) {
    let poly: Corner[] = [corner(g, g.I[t]), corner(g, g.I[t + 1]), corner(g, g.I[t + 2])];
    for (const d of keep) { poly = cutBy(poly, d); if (poly.length < 3) break; }
    if (poly.length < 3) continue;
    if (!other) { fan(s, poly, color); continue; }
    fan(s, cutBy(poly, (v) => -other.where(v) - 1e-9), color);
    fan(s, cutBy(poly, other.where), () => other.color);
  }
  return s;
}

/** a shell cut to what is kept of it, with all a drawing needs: corners wholly kept are taken as they are, the edge's triangles are cut */
export interface Clipped { P: Float32Array; N: Float32Array; rest: Float32Array; arm: Float32Array; I: Uint32Array }
export function clipShell(g: Shell, keep: ((v: Corner) => number)[], known: Map<(v: Corner) => number, Float32Array> = new Map()): Clipped {
  // every sum reads only where a place stands at rest and whether it is an arm's, which all the shells share: each is worked out once for all of them
  const n = g.P.length / 3, corners: Corner[] = new Array(n), at = (i: number): Corner => (corners[i] ??= corner(g, i));
  const vals = keep.map((d) => {
    let out = known.get(d);
    if (!out) { out = new Float32Array(n); const v: Corner = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; for (let i = 0; i < n; i++) { v[6] = g.rest[i * 3]; v[7] = g.rest[i * 3 + 1]; v[8] = g.rest[i * 3 + 2]; v[9] = g.arm ? g.arm[i] : 0; out[i] = d(v); } known.set(d, out); }
    return out;
  });
  const P: number[] = [], N: number[] = [], rest: number[] = [], arm: number[] = [], I: number[] = [];
  const push = (v: Corner) => { const k = arm.length; P.push(v[0], v[1], v[2]); N.push(v[3], v[4], v[5]); rest.push(v[6], v[7], v[8]); arm.push(v[9]); return k; };
  const remap = new Int32Array(n).fill(-1), use = (i: number) => (remap[i] >= 0 ? remap[i] : (remap[i] = push(at(i))));
  const made = new Map<string, number>(), weld = (v: Corner) => { const k = `${v[0].toFixed(4)},${v[1].toFixed(4)},${v[2].toFixed(4)}`; let j = made.get(k); if (j === undefined) made.set(k, (j = push(v))); return j; };
  for (let t = 0; t < g.I.length; t += 3) {
    const a = g.I[t], b = g.I[t + 1], c = g.I[t + 2];
    let whole = true, gone = false;
    for (const val of vals) { const x = val[a] >= 0, y = val[b] >= 0, z = val[c] >= 0; if (!(x && y && z)) { whole = false; if (!x && !y && !z) { gone = true; break; } } }
    if (gone) continue;
    if (whole) { I.push(use(a), use(b), use(c)); continue; }
    let poly: Corner[] = [at(a), at(b), at(c)];
    for (const d of keep) { poly = cutBy(poly, d); if (poly.length < 3) break; }
    if (poly.length < 3) continue;
    const ids = poly.map((v) => (v === corners[a] ? use(a) : v === corners[b] ? use(b) : v === corners[c] ? use(c) : weld(v)));
    for (let k = 1; k < ids.length - 1; k++) I.push(ids[0], ids[k], ids[k + 1]);
  }
  return { P: Float32Array.from(P), N: Float32Array.from(N), rest: Float32Array.from(rest), arm: Float32Array.from(arm), I: Uint32Array.from(I) };
}
/** how much a garment covers a place: not below zero where it does (the least of its own sums) */
export const coverOf = (keep: ((v: Corner) => number)[]) => (v: Corner): number => { let m = Infinity; for (const d of keep) { const x = d(v); if (x < m) m = x; } return m; };

/** how a garment is cut, in the body's rest places: the same sums the screen's shader does (view.ts, the cloth material) */
export interface Cut { hem: number; waist: number; sleeve: number; noArms: boolean; neckY: number; neckW: number; neckH: number; trim: number; /** a V cut down the front, from the point (x, y) up and out; and a front left open, half its width */ vee?: { y: number; slope: number; x?: number }; open?: number }
const armAlong = (x: number, y: number) => { const sx = 1.55, sy = 5.15, wx = 4.25, wy = 2.75, l = Math.hypot(wx - sx, wy - sy), dx = (wx - sx) / l, dy = (wy - sy) / l; return ((Math.abs(x) - sx) * dx + (y - sy) * dy) / l; };
/** how far down an arm a place is, -1 on the trunk; with no step between the two, or a sliver is left at the armpit */
const armOf = (v: Corner) => -1 + (armAlong(v[6], v[7]) + 1) * smooth(0.35, 0.65, v[9]);
export function keptBy(cut: Cut): ((v: Corner) => number)[] {
  const inArm = (v: Corner) => v[9] >= 0.5;
  const arm = armOf;
  const wob = (v: Corner) => 0.012 * Math.sin(v[8] * 9 + v[6] * 7);
  const neck = (v: Corner) => Math.hypot(v[6] / cut.neckW, (v[7] - cut.neckY) / cut.neckH);
  return [
    (v) => v[7] + wob(v) - cut.hem,
    (v) => (inArm(v) ? 1 : cut.waist - v[7]),
    (v) => cut.sleeve - arm(v) - wob(v),
    ...(cut.noArms ? [(v: Corner) => 0.42 - v[9]] : []),
    (v) => Math.max(neck(v) - 1, (-0.2 - v[8]) * 10),   // the neck is cut at the front only; with no step between, or a sliver of what lies under shows at the nape
    (v) => 6.02 - (v[8] <= 0 ? 0.1 : 0) - v[7],
    ...(cut.vee ? [(v: Corner) => Math.max(cut.vee!.y + cut.vee!.slope * Math.abs(v[6] - (cut.vee!.x ?? 0)) - v[7], (-0.2 - v[8]) * 10)] : []),
    ...(cut.open ? [(v: Corner) => Math.max(Math.abs(v[6]) - cut.open!, (-0.2 - v[8]) * 10)] : []),
  ];
}
/** where its trim runs: at the sleeve's end and about the neck */
export const trimBy = (cut: Cut) => (v: Corner): number => Math.max(armOf(v) - (cut.sleeve - cut.trim), 1 + cut.trim * 2.2 - Math.hypot(v[6] / cut.neckW, (v[7] - cut.neckY) / cut.neckH));

/** hairs as flat ribbons lying along the head: every `step`th one, that much wider. `pos`, `tang`, `aux` are the screen's own: two places at each of `S` points of each of `n` hairs */
export function ribbons(s: Soup, hair: { pos: ArrayLike<number>; tang: ArrayLike<number>; aux: ArrayLike<number>; n: number; S: number }, o: { center: RGB; width: number; tip: number; color: RGB; grey: number; step: number }): Soup {
  const { pos, tang, aux, n, S } = hair;
  for (let k = 0; k < n; k += o.step) {
    let last: [number, number] | null = null;
    for (let i = 0; i < S; i++) {
      const at = (k * S + i) * 2, p = [pos[at * 3], pos[at * 3 + 1], pos[at * 3 + 2]], t = aux[at * 3], r = aux[at * 3 + 1];
      const out = unit(p[0] - o.center[0], p[1] - o.center[1], p[2] - o.center[2]);
      const T = [tang[at * 3], tang[at * 3 + 1], tang[at * 3 + 2]];
      let side = unit(T[1] * out[2] - T[2] * out[1], T[2] * out[0] - T[0] * out[2], T[0] * out[1] - T[1] * out[0]);
      if (!Number.isFinite(side[0]) || (!side[0] && !side[1] && !side[2])) side = [1, 0, 0];
      const w = o.width * o.step * (0.75 + 0.5 * r) * (1 - smooth(o.tip, 1.02, t) * 0.85);
      const frac = (v: number) => v - Math.floor(v);
      let c = o.color.map((v) => v * (0.72 + 0.6 * frac(r * 7.31)));
      if (frac(r * 13.7) < o.grey) { const g = [0.6, 0.58, 0.55].map((v) => v * (0.8 + 0.4 * r)), mix = 0.45 + 0.55 * o.grey; c = c.map((v, d) => v + (g[d] - v) * mix); }
      const root = 0.42 + 0.58 * smooth(0, 0.42, t);
      c = c.map((v) => v * root);
      const a = place(s, [p[0] - side[0] * w, p[1] - side[1] * w, p[2] - side[2] * w], out, c);
      const b = place(s, [p[0] + side[0] * w, p[1] + side[1] * w, p[2] + side[2] * w], out, c);
      if (last) s.indices.push(last[0], last[1], b, last[0], b, a);
      last = [a, b];
    }
  }
  return s;
}

/** one eye: a ball with its pupil, iris and white, its rings cut where the colors change; `m` places it (sixteen numbers, column by column, as three keeps them) */
export function eyeball(s: Soup, m: ArrayLike<number>, iris: RGB): Soup {
  const rings = [0, 0.09, 0.17, 0.21, 0.3, 0.41, 0.48, 0.535, 0.7, 0.95, 1.3, 1.8, 2.4, Math.PI], around = 32;
  const colorAt = (a: number): RGB => {
    if (a <= 0.18) return [0.012, 0.012, 0.012];
    if (a < 0.5) { const k = a >= 0.41 ? 0.45 : 1.45 - 0.65 * smooth(0.19, 0.5, a); return iris.map((v) => v * k); }
    const t = smooth(0.7, 1.3, a);
    return [0.66 + 0.08 * t, 0.62 - 0.07 * t, 0.58 - 0.1 * t];
  };
  const ids: number[][] = rings.map((a) => Array.from({ length: around }, (_, j) => {
    const b = (j / around) * Math.PI * 2, v = [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)];
    if (v[2] > 0.86) v[2] += (v[2] - 0.86) * 0.55;   // the cornea stands a little proud
    const p = [0, 1, 2].map((d) => m[d] * v[0] + m[4 + d] * v[1] + m[8 + d] * v[2] + m[12 + d]);
    const n = [0, 1, 2].map((d) => m[d] * v[0] + m[4 + d] * v[1] + m[8 + d] * v[2]);
    return place(s, p, n, colorAt(a));
  }));
  for (let r = 0; r < rings.length - 1; r++) for (let j = 0; j < around; j++) {
    const a = ids[r][j], b = ids[r][(j + 1) % around], c = ids[r + 1][(j + 1) % around], d = ids[r + 1][j];
    if (a !== b) s.indices.push(a, c, b);
    if (c !== d) s.indices.push(a, d, c);
  }
  return s;
}

/** a soup as a mesh for the file: in meters, its feet's `ground` at zero (the body's numbers are tenths of a meter) */
export function meshOf(s: Soup, name: string, ground: number, look: { color?: [number, number, number]; metal?: number; rough?: number; stuff?: string; painted?: boolean } = {}): GlbMesh {
  const positions = new Float32Array(s.positions.length);
  for (let i = 0; i < positions.length; i++) positions[i] = (s.positions[i] - (i % 3 === 1 ? ground : 0)) * 0.1;
  const painted = look.painted !== false;
  return { name, stuff: look.stuff ?? name, positions, normals: Float32Array.from(s.normals), colors: painted ? Float32Array.from(s.colors) : undefined, indices: Uint32Array.from(s.indices), color: painted ? [1, 1, 1] : look.color ?? [0.8, 0.8, 0.8], metal: look.metal ?? 0, rough: look.rough ?? 0.8 };
}
