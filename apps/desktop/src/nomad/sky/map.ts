// THE MAP OF ONE GOAL (Nick, Dec 26, 6:02 pm: "stars of various brightnesses and hues begin appearing anywhere in the sky as the writer makes progress toward their goal. What's embedded, though, are certain stars that will end up making up the final
// constellation, but they are intermingled with stars that will have nothing to do with the constellation"). So nothing tells her which are which: the figure's stars and the strays are drawn by one hand, from one range of light and hue, and come out in one
// shuffled order, spread evenly over her goal. Everything here comes from the goal's own seed and the window: it never moves while she writes, and it is the same after a reload. Pure: no document, no store. nomad-sky-map.mjs
import type { Drawn } from './choose';

export type Pt = [number, number];
/** One star as it is drawn: where on the window, its light (0..1) and its hue (HUES). */
export interface Sky { x: number; y: number; f: number; h: number }
export interface Box { l: number; t: number; r: number; b: number }
/** The window as the sky sees it: its size, where the land begins, her column of words, and what stands on it (the rail, the names, the modes). */
export interface Ground { w: number; h: number; low: number; /** her column at rest, as in Draft */ page: Box | null; /** her words at Free Write's size, the widest they get */ far?: Box | null; signs: readonly Box[]; /** her floating sign stood when it was measured (nomad/OneSign.tsx) */ signed?: boolean }

export const seedOf = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export function rng(seed: number): () => number { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** A line stops short of a star, as on a star chart; where it only bends (`gapA`, `gapB` 0) it runs on. */
export function between(a: Pt, b: Pt, gapA: number, gapB = gapA): [number, number, number, number] {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, g = Math.min(gapA, d * 0.3), h = Math.min(gapB, d * 0.3), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
  return [a[0] + ux * g, a[1] + uy * g, b[0] - ux * h, b[1] - uy * h];
}
/** How far a point is from the line between two others. */
export function offLine(x: number, y: number, a: Pt, b: Pt): number {
  const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
}

/** From ember to ice, as stars are: most of them white, gold or pale blue. */
export const HUES = ['#FF9E6B', '#FFC58F', '#FFE6BF', '#FFF9F0', '#D6E6FF', '#A6C8FF', '#FFB9C4'] as const;
const HUE_OF = [0, 1, 1, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 5, 5, 6];
export const STRAYS = 54;   // beside the figure's own; a small window has fewer
export const TOP = 74;   // under the names in the top row

const dist = (a: Pt, b: Pt): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
const near = (x: number, y: number, b: Box, by: number): boolean => x > b.l - by && x < b.r + by && y > b.t - by && y < b.b + by;
/** May a star stand here? Not on her words, not on what stands on the window, not in the glow over the land. */
export const clear = (g: Ground, x: number, y: number, by = 12): boolean => x > 6 && x < g.w - 6 && y > 8 && y < g.low && !(g.page && near(x, y, g.page, by + 14)) && !g.signs.some((s) => near(x, y, s, by));
/** The clear strips of sky left and right of her words, from the rail to the window's side. */
export function strips(g: Ground): Box[] {
  const rail = Math.max(0, ...g.signs.filter((s) => s.l < g.w * 0.06 && s.r < g.w * 0.12).map((s) => s.r)), whole: Box = { l: rail + 20, t: TOP, r: g.w - 24, b: g.low - 8 };
  if (!g.page) return [whole];
  return [{ ...whole, r: g.page.l - 28 }, { ...whole, l: g.page.r + 28 }].filter((s) => s.r - s.l > 96);
}

/** WHERE A CONSTELLATION MAY STAND: clear of her words at the widest they get (Free Write's), so that it is in the same place in every mode (Nick, Dec 30, 10:48 pm: "I moved from Free Write to Draft in Nomad, and now I can't click on bring back the 'Castle'
 *  constellation": the sky was laid anew with the Page's width, and her hand looked for it where it was not seen). A side too narrow for that (a laptop's) takes the room her Page leaves in Draft; what her words lie on in Free Write is put out until she is back. */
const WIDE = 210;
export function rooms(g: Ground): Box[] {
  const rest = strips(g); if (!g.page || !g.far) return rest;
  const wide = strips({ ...g, page: g.far }), of = (all: Box[], left: boolean): Box | undefined => all.find((s) => ((s.l + s.r) / 2 < g.w / 2) === left);
  return [true, false].map((left) => { const w = of(wide, left); return w && w.r - w.l >= WIDE ? w : of(rest, left); }).filter((s): s is Box => !!s);
}

const ONE_WAY = new Set(['question', 'clock', 'calendar', 'computer', 'dipper', 'note', 'bulb']);   // turned about, these would be wrong
/** How a figure lies in its box: a little turned, and as often as not facing the other way. */
function lay(f: Drawn, seed: string, x: number, y: number, size: number): Pt[] {
  const r = rng(seedOf(`lie|${seed}`)), turn = (r() - 0.5) * 0.34, flip = r() < 0.5 && !ONE_WAY.has(f.name) ? -1 : 1, c = Math.cos(turn), s = Math.sin(turn);
  return f.stars.map(([a, b]) => { const u = (a - 0.5) * flip * size, v = (b - 0.5) * size; return [x + u * c - v * s, y + u * s + v * c]; });
}
/** `pts`: every point of its drawing; `at`: its stars alone. */
export interface Placed { seed: string; f: Drawn; pts: Pt[]; at: Pt[]; mid: Pt; size: number }
/** How large the first ones are, of the window's shorter side, and the later ones, that all may find room ("the stars that make up a constellation don't necessarily have to be tightly clustered"): each keeps the size it was earned at. */
const LARGE = [0.4, 0.4, 0.38, 0.35, 0.32, 0.29], LATER = 0.26;
/** Where each figure stands, in the order they were earned: each one in the clearest place the ones before it have left. Null where no sky is clear (a narrow window with her Page across it). */
export function place(g: Ground, figures: readonly { seed: string; f: Drawn }[]): (Placed | null)[] {
  const free = rooms(g), out: (Placed | null)[] = [];
  for (const [nth, { seed, f }] of figures.entries()) {
    const r = rng(seedOf(`place|${seed}`)), k = (LARGE[nth] ?? LATER) * (0.86 + 0.24 * r()); let best: Placed | null = null, cost = Infinity;
    for (let n = 0; n < 48 && free.length; n += 1) {
      const wide = free.map((s) => s.r - s.l), all = wide.reduce((a, b) => a + b, 0); let pick = r() * all, i = 0; while (i < free.length - 1 && pick > wide[i]!) { pick -= wide[i]!; i += 1; }
      const room = free[i]!, size = Math.min(Math.min(g.w, g.h) * k, (room.r - room.l) * 0.94, (room.b - room.t) * 0.6), half = size * 0.54;
      const x = room.l + half + r() * Math.max(0, room.r - room.l - 2 * half), y = room.t + half + r() ** 1.15 * Math.max(0, room.b - room.t - 2 * half);
      let c = n * 0.004; for (const p of out) if (p) c += Math.max(0, 1.12 - dist([x, y], p.mid) / ((size + p.size) / 2)) ** 2;
      if (c < cost) { const pts = lay(f, seed, x, y, size), at = f.lit.map((q) => pts[q]!), off = at.filter(([a, b]) => !clear(g, a, b, 4)).length + pts.filter(([a, b]) => !clear(g, a, b, 0)).length * 0.3; c += off * 0.5; if (c < cost) { cost = c; best = { seed, f, pts, at, mid: [x, y], size }; } }
      if (cost < 0.05) break;
    }
    out.push(best);
  }
  return out;
}

const light = (r: () => number): number => 0.12 + 0.88 * r() ** 2.7;   // many faint, few bright
const hue = (r: () => number): number => HUE_OF[Math.floor(r() * HUE_OF.length)]!;
/** The figure's own stars: the same range as every other, but never so faint that she could not find one again. */
export const figureStars = (p: Placed): Sky[] => { const r = rng(seedOf(`stars|${p.seed}`)); return p.at.map(([x, y]) => ({ x, y, f: Math.max(0.24, light(r)), h: hue(r) })); };

export interface MapStar extends Sky { /** which of the figure's stars, or -1 for a stray */ i: number }
/** Every star this goal brings, in the order they come out. */
export function mapOf(g: Ground, seed: string, figure: Placed | null, others: readonly Pt[]): MapStar[] {
  const r = rng(seedOf(`map|${seed}`)), own: MapStar[] = figure ? figureStars(figure).map((s, i) => ({ ...s, i })) : [], stand: Pt[] = [...others, ...own.map((s): Pt => [s.x, s.y])];
  const sky = strips(g).reduce((a, s) => a + (s.r - s.l) * (s.b - s.t), 0), many = Math.round(Math.max(14, Math.min(STRAYS, sky / 15000))), strays: MapStar[] = [];
  for (let n = 0; n < many; n += 1) {
    for (let t = 0; t < 14; t += 1) {
      const x = r() * g.w, y = 10 + r() ** 1.08 * (g.low - 18), gap = t < 8 ? 30 : 16;
      if (!clear(g, x, y) || stand.some((p) => Math.abs(p[0] - x) < gap && Math.abs(p[1] - y) < gap)) continue;
      stand.push([x, y]); strays.push({ x, y, f: light(r), h: hue(r), i: -1 }); break;
    }
  }
  // one shuffled order for all: a figure's star is no likelier to come first or last
  const all = [...own, ...strays]; for (let i = all.length - 1; i > 0; i -= 1) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j]!, all[i]!]; }
  return all;
}
/** How many of them are out: one with her first words, the last just short of the goal. */
export const outBy = (many: number, frac: number): number => (frac <= 0 ? 0 : Math.min(many, Math.max(1, Math.floor(Math.min(1, frac) * (many + 1)))));
