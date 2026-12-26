// HER CONSTELLATIONS ON THE NEW LAND (Nick, Nov 28, 1:53 am: "just have the specific stars that will be a part of a growing constellation stand out as extra bright from a few dim stars... Then, when the full constellation is finished as
// progress is reached, then the lines are connected, flashing brass, and then fading back out"; Dec 25, 7:10 pm: "I'd like to see the constellation progress system"). The land drawn again had left them out: what she finished was counted and
// kept, and nothing of it stood in the sky. This file says WHERE each figure stands and nothing else. Its place comes from its goal's own seed and the window, so it never moves while she writes, and the goal's lines join the very stars she has
// been watching. Her figures take turns: right and left of her words, high and low, the next one always somewhere else. duneRoom.ts paints the stars; SkyLayer.tsx and goalMoment.tsx draw the lines.
import type { Figure } from './figures';
import { seedParts } from './progressMath';

export type Pt = [number, number];
const part = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
const box = (sel: string): DOMRect | null => { const r = document.querySelector(sel)?.getBoundingClientRect(); return r && r.width > 0 && r.height > 0 ? r : null; };
interface Strip { from: number; to: number }
const wide = (s: Strip): number => s.to - s.from;

/** The two clear strips of sky beside her words, left and right, as far in as a star keeps its light. `menus`: right up to her words, but short of a menu or a list that stands open (where the lines alone may be drawn). Null where there
 *  is no Page of words (a Board, a room). */
export function strips(w: number, menus = false): [Strip, Strip] | null {
  const words = box('.forward-only-editor') ?? box('.desk-frame-stage--screenplay .mode-pagecol') ?? box('.mode-page');
  if (!words) return null;
  const page = box('.mode-page, .desk-frame-stage--screenplay .mode-pagecol') ?? words, soft = menus ? -w : page.width * 0.07;   // the sky pales toward her Page (dunes.ts, keeper): none of these stands where it does
  const lists = menus ? [box(".wz-sliver-panel[data-open='true']")?.right ?? 0, box(".wz-cascade-panel[data-visible='true']")?.right ?? 0] : [];
  const beside = box('.wz-split-asset, .wz-workshop-side, [data-workshop-side]')?.left ?? w;   // what stands beside her Page (the Workshop, a Board) has the right side
  const left = Math.max(box('.wz-reorg-rail')?.right ?? 0, ...lists) + 24, right = Math.min(w, beside, menus ? box(".wz-tutor-panel[data-open='true']")?.left ?? w : w) - 24;
  return [{ from: left, to: Math.min(words.left - 28, page.left - soft) }, { from: Math.max(words.right + 28, page.right + soft), to: right }];
}

const HIGH = 118, LOW = 0.72;   // under the names in the top row; above the crest
/** Where this goal's figure stands. `menus`: for the moment itself, which is never drawn under an open menu: with one over its own place it is shown on the clearer side. */
export function figureAt(f: Figure, seed: string, w: number, h: number, menus = false): Pt[] | null {
  const own = strips(w); if (!own) return null;
  const { pageId, k } = seedParts(seed), turn = (Math.floor(part(`turn|${pageId}`) * 4) + k) % 4;
  let side = turn % 2 ? 0 : 1, room = own[side]!, low = turn > 1;
  if (Math.min(wide(own[0]), wide(own[1])) < 150) { side = wide(own[0]) > wide(own[1]) ? 0 : 1; room = own[side]!; low = turn % 2 === 1; }   // one side alone has room (a laptop): they take turns high and low there
  if (menus) { const now = strips(w, true)!; if (now[side]!.from > room.from + 8 || now[side]!.to < room.to - 8) room = wide(now[0]) > wide(now[1]) ? now[0] : now[1]; }
  if (wide(room) < 90) return null;   // no clear sky to stand in (both menus open on a small window): it is not drawn over anything
  const size = Math.min(Math.min(w, h) * 0.34, wide(room) * 0.94) * (0.86 + 0.14 * part(`size|${seed}`)), over = wide(room) - size, tall = h * LOW - HIGH - size;
  const x0 = room.from + over * (0.16 + 0.68 * part(`across|${seed}`)), y0 = HIGH + Math.max(0, tall) * (low ? 0.62 + 0.38 * part(`high|${seed}`) : 0.38 * part(`high|${seed}`));
  return f.stars.map(([x, y]) => [x0 + x * size, y0 + y * size]);
}

/** A star of a figure as the sky paints it: x and y on the window, its light (one that is out for her goal stands out; one of a finished figure is an ordinary star) and how warm. */
export interface FigStar { x: number; y: number; f: number; t: number; glow: number }
export const bright = (at: Pt, seed: string, i: number): FigStar => ({ x: at[0], y: at[1], f: 0.66 + 0.36 * part(`light|${seed}|${i}`), t: 0.26 + 0.34 * part(`warm|${seed}|${i}`), glow: 1.7 + 1.3 * part(`light|${seed}|${i}`) });
export const settled = (at: Pt, seed: string, i: number): FigStar => ({ x: at[0], y: at[1], f: 0.15 + 0.2 * part(`light|${seed}|${i}`), t: part(`warm|${seed}|${i}`), glow: 1 });

/** One star of a figure, as the painter asks for it: `at` gives the figure's nine places (asked once a painting: it measures the window). */
export interface FigAsk { seed: string; i: number; at: () => Pt[] | null; how: (at: Pt, seed: string, i: number) => FigStar }

/** A line between two stars stops short of both, as on a star chart. */
export function between(a: Pt, b: Pt, gap = 9): [number, number, number, number] {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, g = Math.min(gap, d * 0.3), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
  return [a[0] + ux * g, a[1] + uy * g, b[0] - ux * g, b[1] - uy * g];
}
