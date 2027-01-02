// MAP LOOKS: HER MAP IN PAGE INK, FOR HER PAGE (MAPS; Fable, Dec 23, 11:19 pm: tip 5 of world-sections-build-brief-dec23.md; arbor-map-recipe-dec23.md, "On her Page"). This file: the picture's sizes, what of
// her drawing goes on it, and where her names and the title stand. The land is VISUAL-B's Arbor drawing with every colour off (arbor.ts, `page`), drawn in the worker; the frame's shapes are pageFrame.ts;
// pageMap.ts lays them together. Pure: numbers in, numbers out.
import type { Land } from '../../land/land';
import type { Lines } from '../../land/lines';
import type { Stroke } from '../../../types';
import type { Win } from '../field';
import { ARBOR_MARGIN, ROSE_R, arborRose, arborTitle, type Box, type Spot } from '../arbor/spots';

/** the one ink, on the page's own white */
export const PAGE_INK = '#1B1E21';
export const DPI = 300;
const SHEET_W = 1600;

/** the picture for a map printed `inches` long its longer side: `w` × `h` as kept; drawn `wr` × `hr`, with `cut` taken off each side outside the border; `u`, a point of the recipe at the size it prints */
export function pageSize(inches: number): { w: number; h: number; wr: number; hr: number; cut: number; u: number } {
  const w = Math.max(300, Math.round((inches || 6.5) * DPI)), u = w / 1200, cut = Math.round(15 * u), wr = w + 2 * cut, hr = Math.round(wr / 1.6);
  return { w, h: hr - 2 * cut, wr, hr, cut, u };
}

/** how long the map is printed, its longer side, in a text block of `textW` × `textH` inches: upright, as wide as her words; turned, its long side up the page */
export function pageMapInches(textW: number, textH: number, turned: boolean, ratio = 1.6): number {
  return turned ? Math.min(textH, textW * ratio) : Math.min(textW, textH * ratio);   // `ratio`: how wide the map is for its height, where she has added land at a side
}

/** her drawing as it goes on the Page: as it is, but for lettering, which is words she typed (a label, let in or not) */
export function inkStrokes(drawing: readonly Stroke[] | undefined, letters = false): Stroke[] {
  return (drawing ?? []).filter((s) => letters || !s.letter);
}

/** her title as the strap holds it: capitals of `size`, smaller for a long one and then cut short; `half`, half the strap's panel (Arbor's own rule, arbor/Frame.tsx). `w`: the picture's width */
export function titleWords(name: string, w: number, u: number): { shown: string; size: number; half: number } {
  let size = 22 * u, shown = name.trim();
  const runs = (s: string, at: number): number => [...s].length * at * 0.77, room = Math.max(196 * u, w / 3);
  if (runs(shown, size) > room) size = Math.max(14 * u, room / ([...shown].length * 0.77));
  if (runs(shown, size) > room) shown = `${[...shown].slice(0, Math.floor(room / (size * 0.77)) - 1).join('').trimEnd()}…`;
  return { shown, size, half: shown ? Math.max(112 * u, runs(shown, size) / 2 + 14 * u) : 0 };
}

export interface PageAsk {
  u: number;
  /** her places let in: x, y as her Card stands (fractions of the Board's width); w, the name's width in picture points (0: a ring with no name) */
  places: readonly { x: number; y: number; w: number }[];
  /** her labels let in, each centred where it stands */
  labels: readonly { x: number; y: number; w: number }[];
  /** points along her drawing (fractions of the Board's width), for the title to keep off */
  ink: readonly { x: number; y: number }[];
  /** half the title's panel in picture points; 0: no title */
  title: number;
}
/** words to draw: at (x, y) on their baseline, aligned as said; `box` is the room they take */
export interface Placed { x: number; y: number; align: 'left' | 'right' | 'center'; box: Box }
export interface PagePlan { rose: Spot; dots: Spot[]; names: (Placed | null)[]; labels: Placed[]; title: Spot | null }

const overlaps = (a: Box, b: Box): boolean => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

/** where her names stand, whoever draws the land under them: rings, names and labels, each clear of the others and of `also`; `taken`: the room all of it takes */
export function planWords(ask: PageAsk, win: Win, also: readonly Box[]): { dots: Spot[]; names: (Placed | null)[]; labels: Placed[]; taken: Box[] } {
  const { u } = ask, s = 22 * u, e = Math.round(ARBOR_MARGIN * u);
  const frame: Box = { x0: e + 2 * u, y0: e + 2 * u, x1: win.w - e - 2 * u, y1: win.h - e - 2 * u };
  const at = (p: { x: number; y: number }): Spot => ({ x: (p.x * SHEET_W - win.x0) * win.k, y: (p.y * SHEET_W - win.y0) * win.k });
  const dots = ask.places.map(at);
  const taken: Box[] = dots.map((d) => ({ x0: d.x - 8 * u, y0: d.y - 8 * u, x1: d.x + 8 * u, y1: d.y + 8 * u }));
  taken.push(...also);
  const inFrame = (b: Box): boolean => b.x0 >= frame.x0 && b.y0 >= frame.y0 && b.x1 <= frame.x1 && b.y1 <= frame.y1;
  const free = (box: Box): boolean => inFrame(box) && !taken.some((t) => overlaps(box, t));
  const words = (x: number, y: number, w: number, align: Placed['align']): Placed => {
    const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    return { x, y, align, box: { x0: x0 - 2 * u, y0: y - 0.72 * s, x1: x0 + w + 2 * u, y1: y + 0.26 * s } };
  };
  /** moved in from the edge, when nothing else will hold it */
  const kept = (p: Placed): Placed => {
    const dx = Math.max(0, frame.x0 - p.box.x0) - Math.max(0, p.box.x1 - frame.x1), dy = Math.max(0, frame.y0 - p.box.y0) - Math.max(0, p.box.y1 - frame.y1);
    return { x: p.x + dx, y: p.y + dy, align: p.align, box: { x0: p.box.x0 + dx, y0: p.box.y0 + dy, x1: p.box.x1 + dx, y1: p.box.y1 + dy } };
  };
  // each name to the right of its ring, else to the left, under it, over it
  const names = ask.places.map(({ w }, i): Placed | null => {
    if (!w) return null;
    const d = dots[i];
    const sides = [words(d.x + 11 * u, d.y + 0.32 * s, w, 'left'), words(d.x - 11 * u, d.y + 0.32 * s, w, 'right'), words(d.x, d.y + 9 * u + 0.72 * s, w, 'center'), words(d.x, d.y - 9 * u - 0.26 * s, w, 'center')];
    const spot = sides.find((p) => free(p.box)) ?? sides.find((p) => inFrame(p.box)) ?? kept(sides[0]);
    taken.push(spot.box);
    return spot;
  });
  const labels = ask.labels.map((l): Placed => {
    const c = at(l), p = kept(words(c.x, c.y + 0.3 * s, l.w, 'center'));
    taken.push(p.box);
    return p;
  });
  return { dots, names, labels, taken };
}

/** the room a rose takes, `rr` to its ring: its lily stands well over it */
export const roseBox = (rose: Spot, rr: number): Box => ({ x0: rose.x - rr * 1.1, y0: rose.y - rr * 1.5, x1: rose.x + rr * 1.1, y1: rose.y + rr * 1.1 });
/** what the title keeps off: her words, her drawing, and the border, its strap's flourishes standing higher than the panel */
export function titleKeeps(ask: PageAsk, win: Win, taken: readonly Box[]): Box[] {
  const { u } = ask, e = Math.round(ARBOR_MARGIN * u), band = e + 22 * u, at = (p: { x: number; y: number }): Spot => ({ x: (p.x * SHEET_W - win.x0) * win.k, y: (p.y * SHEET_W - win.y0) * win.k });
  return [...taken, ...ask.ink.map(at).map((p) => ({ x0: p.x - 6 * u, y0: p.y - 6 * u, x1: p.x + 6 * u, y1: p.y + 6 * u })),
    { x0: 0, y0: 0, x1: win.w, y1: band }, { x0: 0, y0: win.h - band, x1: win.w, y1: win.h }, { x0: 0, y0: 0, x1: e + 12 * u, y1: win.h }, { x0: win.w - e - 12 * u, y0: 0, x1: win.w, y1: win.h }];
}

/** where everything that is not the land stands, in the picture's points */
export function planPage(ask: PageAsk, land: Land, lines: Lines, win: Win): PagePlan {
  // the rose stands where the picture's compass lines meet (arbor.ts draws them from the same place)
  const rose = arborRose(lines, win), uw = win.k / 1.012, { dots, names, labels, taken } = planWords(ask, win, [roseBox(rose, ROSE_R * uw)]);
  let title: Spot | null = null;
  if (ask.title > 0) title = arborTitle(land, lines, win, rose, ask.title / uw + 16, titleKeeps(ask, win, taken));
  return { rose, dots, names, labels, title };
}
