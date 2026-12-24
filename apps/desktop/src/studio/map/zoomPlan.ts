// THE MAP ZOOMED OUT: WHAT STAYS AND WHAT GOES (MOBILE-B; Fable, Dec 23, terrain-build-brief-dec23.md part C; the Wrizors' rules, 11-map-zoomed-out/zoomplan.py). Pure: no screen, no saving, nothing of the app's.
// From her places (a point in map units, 1600 across and 1000 down; the width of the name as it is drawn; the Size word; the order the Card was made) and the step she zooms to, which names stand and on which
// side of their sign, and which places are only dots.
//   names never shrink: the map is drawn smaller round them
//   at 64 hamlets, towers, bridges and ruins lose theirs; at 51 villages and places with no Size too. She never loses everything: her biggest sort keeps its names at every step
//   two names never touch: the bigger place speaks first (city, town, village and no Size, hamlet, then tower, bridge and ruin), and between equals the Card made first
//   a name keeps its side from step to step when it can: the sides chosen farther in are carried outward
// Not carried from the Wrizors' trial: it also steered a name away from coast, roads, rivers and woods, which this is not given. A side here is chosen by the order below and by what was chosen farther in.

export const STEPS = [100, 80, 64, 51, 41] as const;
export type Step = (typeof STEPS)[number];
const SCALE: Record<Step, number> = { 100: 1, 80: 0.8, 64: 0.64, 51: 0.512, 41: 0.4096 };
export type Look = 'machina' | 'arbor' | 'flux' | 'ink' | 'chart' | 'hex';

export interface ZoomPlace { id: string; x: number; y: number; width: number; size?: string | null; made: number }
/** A name that stands: where it is written (`x`, `y` on the picture at this step, held at `anchor`), which of the sides it took, and the room it has (`box`: left, top, right, bottom). */
export interface ZoomName { x: number; y: number; anchor: 'start' | 'middle' | 'end'; side: number; box: [number, number, number, number] }
export interface ZoomPlan { step: Step; names: Record<string, ZoomName>; dots: string[] }

type Size = 'city' | 'town' | 'village' | 'hamlet' | 'tower' | 'bridge' | 'ruin' | 'none';
const RANK: Record<Size, number> = { city: 0, town: 1, village: 2, none: 2, hamlet: 3, tower: 4, bridge: 4, ruin: 4 };
const sizeOf = (word: string | null | undefined): Size => { const w = (word ?? '').trim().toLowerCase(); return w !== 'none' && w in RANK ? (w as Size) : 'none'; };
// a sign's half width, its height above the point and below it
type Mark = [number, number, number];
const MARKS: Record<Look, Record<Size, Mark>> = {
  machina: { none: [6, 6, 6], hamlet: [8, 4, 4], village: [8, 8, 8], town: [12, 8, 8], city: [15, 15, 15], tower: [9, 9, 9], bridge: [13, 5, 5], ruin: [8, 8, 8] },
  arbor: { none: [4, 4, 4], hamlet: [8, 18, 3], village: [17, 29, 3], town: [26, 31, 3], city: [41, 32, 3], tower: [9, 35, 3], bridge: [23, 9, 3], ruin: [18, 26, 3] },
  // Flux's small wire buildings and points of light (VISUAL-B; studio/map/flux/Sign.tsx)
  flux: { none: [8, 12, 8], hamlet: [14, 15, 8], village: [19, 22, 8], town: [30, 35, 8], city: [29, 30, 10], tower: [7, 35, 5], bridge: [20, 10, 8], ruin: [16, 15, 6] },
  // Ink and Wash, the Sea Chart and Hex: the reach of MAPS's drawings (studio/map/looks/Sign.tsx; map-look-sign-unit measures them against these)
  ink: { none: [7, 7, 7], hamlet: [10, 18, 4], village: [18, 30, 4], town: [27, 32, 4], city: [41, 33, 4], tower: [10, 36, 4], bridge: [23, 15, 10], ruin: [19, 26, 4] },
  chart: { none: [6, 6, 6], hamlet: [8, 6, 5], village: [16, 8, 8], town: [20, 15, 12], city: [33, 26, 21], tower: [5, 22, 4], bridge: [20, 7, 7], ruin: [15, 11, 5] },
  hex: { none: [7, 7, 7], hamlet: [11, 10, 2], village: [15, 16, 4], town: [21, 20, 2], city: [25, 29, 29], tower: [6, 11, 9], bridge: [19, 9, 9], ruin: [15, 12, 9] },
};
const DOT: Mark = [3.2, 3.2, 3.2];
const FONT: Record<Look, number> = { machina: 16, arbor: 22, flux: 19, ink: 23, chart: 21, hex: 20 };
const grown = (look: Look, s: number): number => (look === 'arbor' ? 1.12 * Math.max(s, 0.55) : Math.max(s, 0.75));

type Box = [number, number, number, number];
const CELL = 64;
/** boxes by the squares of the picture they stand on, so a new one is tried only against its neighbours */
function shelf<T extends { box: Box }>() {
  const cells = new Map<number, T[]>();
  const each = (b: Box, f: (key: number) => boolean): boolean => {
    for (let i = Math.floor(b[0] / CELL); i <= Math.floor(b[2] / CELL); i++) for (let j = Math.floor(b[1] / CELL); j <= Math.floor(b[3] / CELL); j++) if (f(i * 4096 + j)) return true;
    return false;
  };
  return {
    put(item: T): void { each(item.box, (k) => { const at = cells.get(k); if (at) at.push(item); else cells.set(k, [item]); return false; }); },
    hits(a: Box, px: number, py: number, not?: (item: T) => boolean): boolean {
      return each([a[0] - px, a[1] - py, a[2] + px, a[3] + py], (k) => (cells.get(k) ?? []).some((it) => !not?.(it) && a[0] - px < it.box[2] && a[2] + px > it.box[0] && a[1] - py < it.box[3] && a[3] + py > it.box[1]));
    },
  };
}

/** `across` (PRESETS-B; part F, the coast): whether a name's box, in map units, lies across what it should keep off. Such a side is taken only when no other has room */
/** `scale`: the screen's own, where a look's signs are drawn larger or smaller with the screen, as their names are (VISUAL-B) */
export interface ZoomView { look?: Look; frame?: { w: number; h: number }; font?: number; scale?: number; across?: (box: [number, number, number, number], place: ZoomPlace) => boolean }

/** The plan at a step (in per cent). A step between two of the five takes the one below. `frame` is the picture's size at 100. */
export function zoomPlan(places: readonly ZoomPlace[], step: number, view: ZoomView = {}): ZoomPlan {
  const look = view.look ?? 'machina';
  const frame = view.frame ?? { w: 1264, h: 790 };
  const font = view.font ?? FONT[look];
  const to: Step = STEPS.find((z) => z <= step + 0.001) ?? 41;
  const list = places.map((p) => ({ p, size: sizeOf(p.size) })).sort((a, b) => RANK[a.size] - RANK[b.size] || a.p.made - b.p.made || (a.p.id < b.p.id ? -1 : a.p.id > b.p.id ? 1 : 0));
  const top = list.length ? RANK[list[0].size] : 0;
  const side = new Map<string, number>();
  let out: ZoomPlan = { step: to, names: {}, dots: [] };
  // from the inside out, so that a name keeps its side while it can
  for (const at of STEPS) {
    const s = SCALE[at];
    const keeps = (size: Size): boolean => (s > 0.7 ? true : s > 0.55 ? RANK[size] <= Math.max(2, top) : RANK[size] <= Math.max(1, top));
    const k = (frame.w * s) / 1600, u = grown(look, s) * (view.scale ?? 1);
    const marks = shelf<{ box: Box; id: string }>(), taken = shelf<{ box: Box }>();
    const sign = new Map<string, Box>();
    for (const { p, size } of list) {
      const [half, up, down] = keeps(size) ? (MARKS[look][size].map((v) => v * u) as Mark) : DOT;
      const box: Box = [p.x * k - half, p.y * k - up, p.x * k + half, p.y * k + down];
      sign.set(p.id, box);
      marks.put({ box, id: p.id });
    }
    const names: Record<string, ZoomName> = {};
    const dots: string[] = [];
    const padx = 4 + 26 * (1 - s), pady = 1 + 10 * (1 - s), h = font * 0.74, gap = 6;
    const left = 34 * s, right = frame.w * s - 34 * s, roof = 30 * s, floor = frame.h * s - 30 * s;
    for (const { p, size } of list) {
      if (!keeps(size)) { dots.push(p.id); continue; }
      const m = sign.get(p.id) as Box, X = p.x * k, Y = p.y * k, w = p.width;
      // beside one of MAPS's drawings, level with its middle (they stand mostly above their point); beside the others as before
      const level = (look === 'ink' || look === 'chart' || look === 'hex' ? (m[1] + m[3]) / 2 : Y - (m[3] - m[1]) * (look === 'arbor' && size !== 'none' ? 0.32 : 0)) + h * 0.42;
      const over = m[1] - gap, under = m[3] + gap + h;
      const tries: [number, number, ZoomName['anchor']][] = [
        [m[2] + gap, level, 'start'], [m[0] - gap, level, 'end'], [X, over, 'middle'], [X, under, 'middle'],
        [m[2] - 2, m[1] + h * 0.1, 'start'], [m[0] + 2, m[1] + h * 0.1, 'end'], [m[2] - 2, m[3] + h * 0.95, 'start'], [m[0] + 2, m[3] + h * 0.95, 'end'],
        [X - 16, over, 'middle'], [X - 32, over, 'middle'], [X + 16, over, 'middle'], [X - 16, under, 'middle'], [X + 20, under, 'middle'],
      ];
      const was = side.get(p.id);
      let best: (ZoomName & { cost: number }) | null = null;
      for (let i = 0; i < tries.length; i++) {
        const cost = was === i ? -3 : i * 0.3;
        if (best && cost >= best.cost) continue;
        const [x, y, anchor] = tries[i];
        const x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
        const box: Box = [x0, y - h, x0 + w, y + h * 0.22];
        if (box[0] < left || box[2] > right || box[1] < roof || box[3] > floor) continue;
        if (taken.hits(box, padx, pady) || marks.hits(box, 2, 1, (it) => (it as { id: string }).id === p.id)) continue;
        const paid = view.across?.([box[0] / k, box[1] / k, box[2] / k, box[3] / k], p) ? cost + 6 : cost;
        if (best && paid >= best.cost) continue;
        best = { x, y, anchor, side: i, box, cost: paid };
      }
      if (!best) continue;   // no room that touches nothing: the sign stands without its name
      const { cost: _cost, ...name } = best;
      names[p.id] = name;
      taken.put({ box: name.box });
      side.set(p.id, name.side);
    }
    out = { step: at, names, dots };
    if (at === to) break;
  }
  return out;
}
