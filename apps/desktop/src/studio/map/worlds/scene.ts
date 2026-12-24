// STAR CHARTS AND TOWNS AS THEY ARE HELD (MAPS; Fable, Dec 24, 1:59 pm: "beside the lands in Randomize Terrain; saved the way a land is, with one word for its kind"). Like a land, a scene is kept as what it
// is, never as the seed that rolled it: every sun and lane, every wall, gate, street and great building, in whole sheet units, so that a town she keeps today is the same town after the roller changes. Only its
// texture (a town's houses, fields and trees; a sky's dust of small stars) is worked out from what is held, each time, as a land's rivers and woods come from its heights (grow.ts). Held under 8 KB. Pure: no
// screen, no saving, nothing of hers.
import { fbm, inside, lineDist, segDist, spline, type Pt, SHEET_H, SHEET_W } from './geo';

export const STAR_SHAPES = ['cluster', 'arm', 'rift', 'chain', 'ring'] as const;
export const TOWN_SHAPES = ['harbor', 'river', 'crossroads', 'hill', 'castle'] as const;
export type StarShape = (typeof STAR_SHAPES)[number];
export type TownShape = (typeof TOWN_SHAPES)[number];
export type SceneShape = StarShape | TownShape;

export const SUN_KINDS = ['giant', 'sun', 'dwarf', 'binary'] as const;
export type SunKind = (typeof SUN_KINDS)[number];
/** a world round a sun: how far out, at what angle (degrees), how big */
export interface Planet { orbit: number; a: number; size: number; ringed: boolean; moon: boolean }
export interface Sun { x: number; y: number; kind: SunKind; belt: boolean; planets: Planet[] }
export interface Lane { a: number; b: number; main: boolean; gate: boolean }
export interface Cloud { x: number; y: number; rx: number; ry: number; seed: number }
export interface Stars {
  kind: 'stars'; shape: StarShape; seed: number; suns: Sun[]; lanes: Lane[]; clouds: Cloud[];
  rift?: { top: number; bot: number; sway: number }; hole?: { x: number; y: number; r: number };
}
export const sunR = (s: Sun): number => (s.kind === 'giant' ? 13 : s.kind === 'sun' ? 9 : s.kind === 'dwarf' ? 6.5 : 7);
/** the middle of a rift at a height: a leaning line, bowed, and ragged at its edge. The same arithmetic places the suns at the roll and draws the dark between them */
export const riftMid = (s: Stars): ((y: number) => number) => {
  const { top, bot, sway } = s.rift!;
  return (y) => { const t = y / SHEET_H; return top + (bot - top) * t + 4 * t * (1 - t) * sway + (fbm(s.seed + 5, y / 120, 1.3) - 0.5) * 90; };
};
/** how far a sun's own drawing reaches: its worlds, and its belt */
export const sunReach = (s: Sun): number => (s.planets.length ? s.planets[s.planets.length - 1].orbit : sunR(s) + 6) + (s.belt ? 16 : 6);

/** a street, a road, a river or a mole: the points it was drawn through (held), and the line run through them every `step` (0: the points are the line) */
export interface Way { pts: Pt[]; width: number; step: number; line: Pt[] }
export const way = (pts: Pt[], width: number, step: number): Way => ({ pts, width, step, line: step ? spline(pts, step) : pts });
export interface Gate { at: Pt; edge: number; along: Pt }
export interface Bridge { at: Pt; along: Pt; len: number; width: number }
export interface Pier { a: Pt; b: Pt; width: number }
export interface Boat { at: Pt; a: number; len: number; sail: boolean }
export interface Town {
  kind: 'town'; shape: TownShape; seed: number;
  wall: Pt[]; market: Pt[]; mid: Pt; gates: Gate[]; streets: Way[]; roads: Way[];
  river?: Way & { stream: boolean };
  /** the shore's x every 20 from y = -60, where there is a sea */
  coast?: number[];
  /** the middles the blocks of houses are worn around, and round places kept clear of houses (x, y, radius) */
  blocks: Pt[]; clear: [number, number, number][];
  church?: Pt[]; tower?: Pt[]; hall?: Pt[]; ward?: Pt[]; keep?: Pt[]; range?: Pt[]; well: Pt;
  stalls: Pt[][]; bridges: Bridge[]; piers: Pier[]; moles: Way[]; boats: Boat[];
}
export type Scene = Stars | Town;

export const COAST_FROM = -60, COAST_STEP = 20;
/** the shore's x at a height, between the held points */
export const coastAt = (coast: readonly number[], y: number): number => {
  const t = Math.max(0, Math.min(coast.length - 1.001, (y - COAST_FROM) / COAST_STEP)), i = Math.floor(t), f = t - i;
  return coast[i] * (1 - f) + coast[i + 1] * f;
};

// ---- as text ----
const flat = (pts: readonly Pt[]): number[] => pts.flatMap(([x, y]) => [Math.round(x), Math.round(y)]);
/** a unit vector, held in thousandths */
const unit = ([x, y]: Pt): number[] => [Math.round(x * 1000), Math.round(y * 1000)];
const wayOut = (w: Way): number[] => [Math.round(w.width), w.step, ...flat(w.pts)];

/** the scene as the Board keeps it. Its kind stands at the head (kind.ts reads it there). Holding what was read gives back the same words */
export function holdScene(s: Scene): string {
  const head = { v: 1, kind: s.kind, shape: s.shape, seed: s.seed };
  if (s.kind === 'stars') {
    return JSON.stringify({
      ...head,
      suns: s.suns.map((u) => [Math.round(u.x), Math.round(u.y), SUN_KINDS.indexOf(u.kind), u.belt ? 1 : 0, ...u.planets.flatMap((p) => [Math.round(p.orbit * 2), Math.round(p.a), Math.round(p.size * 10), (p.ringed ? 1 : 0) + (p.moon ? 2 : 0)])]),
      lanes: s.lanes.map((l) => [l.a, l.b, (l.main ? 1 : 0) + (l.gate ? 2 : 0)]),
      clouds: s.clouds.map((c) => [Math.round(c.x), Math.round(c.y), Math.round(c.rx), Math.round(c.ry), c.seed]),
      ...(s.rift ? { rift: [Math.round(s.rift.top), Math.round(s.rift.bot), Math.round(s.rift.sway)] } : {}),
      ...(s.hole ? { hole: [Math.round(s.hole.x), Math.round(s.hole.y), Math.round(s.hole.r)] } : {}),
    });
  }
  const optional = (name: 'church' | 'tower' | 'hall' | 'ward' | 'keep' | 'range') => (s[name] ? { [name]: flat(s[name]!) } : {});
  return JSON.stringify({
    ...head,
    wall: flat(s.wall), market: flat(s.market), mid: flat([s.mid]), well: flat([s.well]),
    gates: s.gates.map((g) => [...flat([g.at]), g.edge, ...unit(g.along)]),
    streets: s.streets.map(wayOut), roads: s.roads.map(wayOut),
    ...(s.river ? { river: [s.river.stream ? 1 : 0, ...wayOut(s.river)] } : {}),
    ...(s.coast ? { coast: s.coast.map(Math.round) } : {}),
    blocks: flat(s.blocks), clear: s.clear.flatMap((c) => c.map(Math.round)),
    ...optional('church'), ...optional('tower'), ...optional('hall'), ...optional('ward'), ...optional('keep'), ...optional('range'),
    stalls: s.stalls.map(flat),
    bridges: s.bridges.map((b) => [...flat([b.at]), ...unit(b.along), Math.round(b.len), Math.round(b.width)]),
    piers: s.piers.map((p) => [...flat([p.a, p.b]), Math.round(p.width)]),
    moles: s.moles.map(wayOut),
    boats: s.boats.map((b) => [...flat([b.at]), Math.round(b.a), Math.round(b.len), b.sail ? 1 : 0]),
  });
}

// reading back: a record this copy cannot make sense of is refused whole (and left where it is), never half drawn
class Bad extends Error {}
const must = (ok: boolean): void => { if (!ok) throw new Bad(); };
const num = (v: unknown): number => { must(typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 1e10); return v as number; };
const nums = (v: unknown, least = 0, most = 4000): number[] => { must(Array.isArray(v) && v.length >= least && v.length <= most); return (v as unknown[]).map(num); };
const rows = (v: unknown, most: number): unknown[] => { must(Array.isArray(v) && v.length <= most); return v as unknown[]; };
const pts = (v: unknown, least = 1, most = 1000): Pt[] => { const n = nums(v, least * 2, most * 2); must(n.length % 2 === 0); return Array.from({ length: n.length / 2 }, (_, i): Pt => [n[2 * i], n[2 * i + 1]]); };
const wayIn = (v: unknown): Way => { const n = nums(v, 4); must(n.length % 2 === 0 && n[1] >= 0 && n[1] <= 64); return way(pts(n.slice(2), 1), n[0], n[1] >= 1 ? n[1] : 0); };

/** the scene a held record's object says, or null: a kind, a shape or a part this copy does not know */
export function readScene(o: unknown): Scene | null {
  try {
    const d = o as Record<string, unknown>;
    must(!!d && typeof d === 'object' && d.v === 1);
    const seed = num(d.seed);
    if (d.kind === 'stars') {
      must((STAR_SHAPES as readonly string[]).includes(d.shape as string));
      const suns = rows(d.suns, 64).map((r): Sun => {
        const n = nums(r, 4, 4 + 4 * 6);
        must((n.length - 4) % 4 === 0 && !!SUN_KINDS[n[2]]);
        return { x: n[0], y: n[1], kind: SUN_KINDS[n[2]], belt: n[3] === 1, planets: Array.from({ length: (n.length - 4) / 4 }, (_, k) => ({ orbit: n[4 + 4 * k] / 2, a: n[5 + 4 * k], size: n[6 + 4 * k] / 10, ringed: !!(n[7 + 4 * k] & 1), moon: !!(n[7 + 4 * k] & 2) })) };
      });
      must(suns.length > 0);
      const lanes = rows(d.lanes, 256).map((r): Lane => { const n = nums(r, 3, 3); must(!!suns[n[0]] && !!suns[n[1]] && n[0] !== n[1]); return { a: n[0], b: n[1], main: !!(n[2] & 1), gate: !!(n[2] & 2) }; });
      const clouds = rows(d.clouds, 32).map((r): Cloud => { const n = nums(r, 5, 5); must(n[2] > 0 && n[3] > 0); return { x: n[0], y: n[1], rx: n[2], ry: n[3], seed: n[4] }; });
      const rift = d.rift === undefined ? undefined : nums(d.rift, 3, 3), hole = d.hole === undefined ? undefined : nums(d.hole, 3, 3);
      return { kind: 'stars', shape: d.shape as StarShape, seed, suns, lanes, clouds, ...(rift ? { rift: { top: rift[0], bot: rift[1], sway: rift[2] } } : {}), ...(hole ? { hole: { x: hole[0], y: hole[1], r: hole[2] } } : {}) };
    }
    must(d.kind === 'town' && (TOWN_SHAPES as readonly string[]).includes(d.shape as string));
    const one = (name: string): Pt | never => pts(d[name], 1, 1)[0];
    const optional = (name: string): Pt[] | undefined => (d[name] === undefined ? undefined : pts(d[name], 3, 32));
    const church = optional('church'), tower = optional('tower'), hall = optional('hall'), ward = optional('ward'), keep = optional('keep'), range = optional('range');
    const gates = rows(d.gates, 8).map((r): Gate => { const n = nums(r, 5, 5); return { at: [n[0], n[1]], edge: n[2], along: [n[3] / 1000, n[4] / 1000] }; });
    const river = d.river === undefined ? undefined : (() => { const n = nums(d.river, 5); return { ...wayIn(n.slice(1)), stream: n[0] === 1 }; })();
    const coast = d.coast === undefined ? undefined : nums(d.coast, 40, 80);
    const clear = nums(d.clear, 0, 48);
    must(clear.length % 3 === 0);
    return {
      kind: 'town', shape: d.shape as TownShape, seed,
      wall: pts(d.wall, 3, 64), market: pts(d.market, 3, 16), mid: one('mid'), well: one('well'), gates,
      streets: rows(d.streets, 24).map(wayIn), roads: rows(d.roads, 8).map(wayIn),
      ...(river ? { river } : {}), ...(coast ? { coast } : {}),
      blocks: pts(d.blocks, 0, 320), clear: Array.from({ length: clear.length / 3 }, (_, i) => [clear[3 * i], clear[3 * i + 1], clear[3 * i + 2]] as [number, number, number]),
      ...(church ? { church } : {}), ...(tower ? { tower } : {}), ...(hall ? { hall } : {}), ...(ward ? { ward } : {}), ...(keep ? { keep } : {}), ...(range ? { range } : {}),
      stalls: rows(d.stalls, 64).map((r) => pts(r, 3, 8)),
      bridges: rows(d.bridges, 32).map((r): Bridge => { const n = nums(r, 6, 6); return { at: [n[0], n[1]], along: [n[2] / 1000, n[3] / 1000], len: n[4], width: n[5] }; }),
      piers: rows(d.piers, 32).map((r): Pier => { const n = nums(r, 5, 5); return { a: [n[0], n[1]], b: [n[2], n[3]], width: n[4] }; }),
      moles: rows(d.moles, 4).map(wayIn),
      boats: rows(d.boats, 64).map((r): Boat => { const n = nums(r, 5, 5); return { at: [n[0], n[1]], a: n[2], len: n[3], sail: n[4] === 1 }; }),
    };
  } catch { return null; }
}

const lately = new Map<string, Scene | null>();
/** the scene held in a record's words, or null for one this copy cannot make sense of; the last few are kept, since every size and look asks again */
export function sceneOf(held: string): Scene | null {
  let s = lately.get(held);
  if (s === undefined) {
    try { s = readScene(JSON.parse(held)); } catch { s = null; }
    lately.set(held, s);
    if (lately.size > 8) lately.delete(lately.keys().next().value as string);
  }
  return s;
}

// ---- where the drawing is busy ----
/**
 * A scene has no heights, but what lies over a map (Arbor's rose and title, the names on a printed map) keeps to open ground by reading them. So a scene gives heights that say only where its drawing is busy:
 * `sea` less one where it is open, well above it where a sun, a lane, a town or its ways stand. Never drawn as a land.
 */
export function busyOf(s: Scene, w: number, h: number, sea: number): Uint8Array {
  const z = new Uint8Array(w * h).fill(sea - 1);
  const rounds: [number, number, number][] = [], lines: [Pt[], number][] = [], polys: Pt[][] = [];
  if (s.kind === 'stars') {
    for (const u of s.suns) rounds.push([u.x, u.y, sunReach(u) + 14]);
    for (const l of s.lanes) lines.push([[[s.suns[l.a].x, s.suns[l.a].y], [s.suns[l.b].x, s.suns[l.b].y]], 10]);
    if (s.hole) rounds.push([s.hole.x, s.hole.y, s.hole.r * 2]);
  } else {
    polys.push(s.wall);
    if (s.river) lines.push([s.river.line, s.river.width / 2 + 8]);
    for (const r of s.roads) lines.push([r.line, 10]);
    for (const m of s.moles) lines.push([m.line, 18]);
    for (const p of s.piers) lines.push([[p.a, p.b], 12]);
    for (const b of s.boats) rounds.push([b.at[0], b.at[1], b.len]);
  }
  for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) {
    const p: Pt = [(i / (w - 1)) * SHEET_W, (j / (h - 1)) * SHEET_H];
    const busy = rounds.some(([x, y, r]) => (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y) < r * r)
      || polys.some((poly) => inside(p, poly) || poly.some((a, k) => segDist(p, a, poly[(k + 1) % poly.length]) < 26))
      || lines.some(([line, pad]) => lineDist(p, line) < pad);
    if (busy) z[j * w + i] = sea + 60;
  }
  return z;
}
