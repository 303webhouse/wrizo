// MAP LOOKS: THE FRAME OF HER MAP ON HER PAGE (MAPS; Fable, Dec 23, 11:19 pm). The border marked off as an old map's is, the compass rose with its lily, and the engraved strap for the title. The geometry is
// Arbor's own (VISUAL-B's arbor/Frame.tsx, from the Wrizors' arbormap.py), at the size it prints and in one ink and white. Path words only, so it is drawn onto a canvas and can be read by a check.
import { ARBOR_MARGIN } from '../arbor/spots';
import { PAGE_INK } from './pagePlan';

const WHITE = '#FFFFFF';
/** one shape: filled (`alpha` lightens the fill), then stroked `width` wide; `box`, what a border piece reaches */
export interface Op { d: string; fill?: string; stroke?: string; width?: number; alpha?: number; box?: [number, number, number, number]; inner?: true; round?: true }
type Pt = readonly [number, number];
const f = (v: number): string => v.toFixed(2);
const poly = (p: Pt[], close = false): string => `M${p.map((q) => `${f(q[0])} ${f(q[1])}`).join('L')}${close ? 'Z' : ''}`;
const rect = (x: number, y: number, w: number, h: number): string => `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`;
const circle = (x: number, y: number, r: number): string => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;

/** the border of a picture `w` × `h`, drawn inside the margin the land leaves (36 points): degrees marked off, counting nothing. `k`: points to a map unit */
export function borderOps(w: number, h: number, u: number, k: number): Op[] {
  const e = Math.round(ARBOR_MARGIN * u), a = e - 14 * u, b = e - 6 * u, q = 40 * k;
  let bar = '', tick = '';
  for (const horiz of [true, false]) {
    const long = horiz ? w : h, far = horiz ? h : w, n = Math.max(2, Math.round((long - 2 * b) / q)), st = (long - 2 * b) / n;
    for (let i = 0; i < n; i += 1) {
      const p0 = b + i * st;
      if (i % 2 === 0) for (const z of [a, far - b]) bar += horiz ? rect(p0, z + 1.6 * u, st, 4.8 * u) : rect(z + 1.6 * u, p0, 4.8 * u, st);
      for (let j = 0; j < 4; j += 1) {
        const t = p0 + (st * j) / 4, l = (j === 0 ? 5 : 3) * u;
        tick += horiz ? `M${f(t)} ${f(a - l)}v${f(l)}M${f(t)} ${f(far - a)}v${f(l)}` : `M${f(a - l)} ${f(t)}h${f(l)}M${f(far - a)} ${f(t)}h${f(l)}`;
      }
    }
  }
  const frame = (d: number, width: number): Op => ({ d: rect(d, d, w - 2 * d, h - 2 * d), stroke: PAGE_INK, width: width * u, box: [d - (width * u) / 2, d - (width * u) / 2, w - d + (width * u) / 2, h - d + (width * u) / 2] });
  const corners = [a, w - b].flatMap((x) => [a, h - b].map((y): Op => ({ d: rect(x, y, b - a, b - a), fill: WHITE, stroke: PAGE_INK, width: u, box: [x - u / 2, y - u / 2, x + b - a + u / 2, y + b - a + u / 2] })));
  return [
    { d: bar, fill: PAGE_INK, box: [a, a, w - a, h - a] },
    { d: tick, stroke: PAGE_INK, width: 0.8 * u, box: [a - 5 * u, a - 5 * u, w - a + 5 * u, h - a + 5 * u] },
    frame(a - 5 * u, 0.9), frame(a, 1), frame(b, 1), ...corners,
    { ...frame(e - 1.4 * u, 2.4), inner: true },
  ];
}

/** the compass rose, `R` to its ring: four long points, four short, eight finer; north has its lily */
export function roseOps(cx: number, cy: number, R: number, u: number): Op[] {
  const pt = (a: number, r: number): Pt => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  const ring = (r: number, width: number): Op => ({ d: circle(cx, cy, R * r), stroke: PAGE_INK, width: width * u });
  let ticks = '';
  for (let i = 0; i < 72; i += 1) { const a = (i * Math.PI) / 36; ticks += poly([pt(a, R * (i % 2 ? 0.9 : 0.87)), pt(a, R * 0.98)]); }
  // each point in two halves, one white and one in the ink (the lesser points lighter, as on the Wrizors' Page)
  const star = (n: number, off: number, long: number, wide: number, dark: number, sw: number): Op[] => Array.from({ length: n }, (_, i) => {
    const a = off + (i * 2 * Math.PI) / n, tip = pt(a, long), l = pt(a - (Math.PI / n) * 0.98, wide), r = pt(a + (Math.PI / n) * 0.98, wide);
    return [
      { d: poly([[cx, cy], l, tip], true), fill: WHITE, stroke: PAGE_INK, width: sw * u },
      { d: poly([[cx, cy], r, tip], true), fill: PAGE_INK, alpha: dark, stroke: PAGE_INK, width: sw * u },
    ];
  }).flat();
  const y = cy - R * 1.1, v = R * 0.26;
  const petal = (s: number): Op => ({ d: `M${f(cx + s * v * 0.1)} ${f(y - v * 0.22)}c${f(s * v * 0.12)} ${f(-v * 0.4)} ${f(s * v * 0.52)} ${f(-v * 0.8)} ${f(s * v * 0.74)} ${f(-v * 0.42)}c${f(s * v * 0.1)} ${f(v * 0.22)} ${f(-s * v * 0.16)} ${f(v * 0.36)} ${f(-s * v * 0.28)} ${f(v * 0.16)}`, stroke: PAGE_INK, width: 1.5 * u, round: true });
  return [
    { d: circle(cx, cy, R * 0.98), fill: WHITE, alpha: 0.62 },
    ring(0.98, 1.1), ring(0.86, 0.7), ring(0.6, 0.6), ring(0.565, 0.5),
    { d: ticks, stroke: PAGE_INK, width: 0.7 * u },
    ...star(8, Math.PI / 8, R * 0.56, R * 0.19, 0.35, 0.7),
    ...star(4, Math.PI / 4, R * 0.8, R * 0.17, 0.55, 0.8),
    ...star(4, 0, R * 1.06, R * 0.155, 1, 0.9),
    { d: circle(cx, cy, R * 0.075), fill: WHITE, stroke: PAGE_INK, width: 0.9 * u },
    { d: `M${f(cx)} ${f(y - v * 1.35)}c${f(v * 0.34)} ${f(v * 0.42)} ${f(v * 0.32)} ${f(v * 0.72)} 0 ${f(v * 1.18)}c${f(-v * 0.32)} ${f(-v * 0.46)} ${f(-v * 0.34)} ${f(-v * 0.76)} 0 ${f(-v * 1.18)}Z`, fill: PAGE_INK },
    petal(1), petal(-1),
    { d: `M${f(cx - v * 0.42)} ${f(y - v * 0.16)}h${f(v * 0.84)}`, stroke: PAGE_INK, width: 1.3 * u },
  ];
}

// ---- the title's strap: four curls, a palmette over it and a drop under it ----
const volute = (cx: number, cy: number, R: number, a0: number, turns: number, sgn: number, n = 48): Pt[] => Array.from({ length: n }, (_, i) => {
  const t = i / (n - 1), r = R * (1 - 0.86 * t) ** 1.12, a = a0 + sgn * t * turns * 2 * Math.PI;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
});
const bez = (p0: Pt, p1: Pt, p2: Pt, p3: Pt, n = 32): Pt[] => Array.from({ length: n }, (_, i) => {
  const t = i / (n - 1), s = 1 - t, at = (j: 0 | 1) => s * s * s * p0[j] + 3 * s * s * t * p1[j] + 3 * s * t * t * p2[j] + t * t * t * p3[j];
  return [at(0), at(1)] as const;
});
/** the panel's outline, its corners cut in, `q` inside the outer line */
const panel = (w: number, h: number, c: number, q: number): string => {
  const W = w - q, H = h - q, corner = (sx: number, sy: number, from: boolean): Pt[] => {
    const arc = Array.from({ length: 14 }, (_, i) => { const a = ((i / 13) * Math.PI) / 2; return [sx * (W - c + c * (1 - Math.cos(a))), sy * (H - c * Math.sin(a))] as const; });
    return from ? arc : arc.reverse();
  };
  return poly([...corner(1, -1, true), ...corner(1, 1, false), ...corner(-1, 1, true), ...corner(-1, -1, false)], true);
};

/** the title's frame about its own middle, `hw` to half its panel; the words go on it after */
export function strapOps(hw: number, u: number): Op[] {
  const h = 27 * u, c = 9 * u, outline = panel(hw, h, c, 0);
  const out: Op[] = [{ d: outline, fill: WHITE, stroke: PAGE_INK, width: 1.25 * u }, { d: panel(hw, h, c, 3.2 * u), stroke: PAGE_INK, width: 0.55 * u }];
  const put = (p: Pt[], width: number) => out.push({ d: [1, -1].map((sx) => poly(p.map((q) => [sx * q[0], q[1]] as const))).join(''), stroke: PAGE_INK, width: width * u, round: true });
  for (const sy of [-1, 1]) {
    const y0 = sy * (h + 6 * u), x0 = hw + 6 * u, w = hw;
    put(bez([9 * u, y0], [w * 0.45, y0 + sy * u], [w * 0.7, y0 + sy * 7 * u], [w - 4 * u, y0 + sy * 5.5 * u]), 1.25);
    put(volute(w - 3 * u, y0 - sy * u, 6.6 * u, (sy * Math.PI) / 2, 1.55, -sy), 1.15);
    put(bez([9 * u, y0 + sy * 4 * u], [w * 0.4, y0 + sy * 5.4 * u], [w * 0.66, y0 + sy * 11.5 * u], [w - 1.5 * u, y0 + sy * 5.6 * u]), 0.7);
    put(bez([x0, 0], [x0 + u, sy * h * 0.34], [x0 + 8 * u, sy * h * 0.5], [x0 + 6 * u, sy * (h - 6 * u)]), 1.25);
    put(volute(x0 - 0.5 * u, sy * (h - 5.5 * u), 6.4 * u, 0, 1.55, sy), 1.15);
    put(bez([x0 + 4 * u, 0], [x0 + 5.4 * u, sy * h * 0.3], [x0 + 12.5 * u, sy * h * 0.46], [x0 + 6.2 * u, sy * (h - 4.5 * u)]), 0.7);
    for (let i = 0; i < 15; i += 1) { const t = i / 14, x = w * (0.22 + 0.6 * t), y = y0 + sy * (1.1 + 4.9 * t ** 1.5) * u; put([[x, y], [x + 1.4 * u, y + sy * (3.4 - 1.2 * t) * u]], 0.5); }
    for (let i = 0; i < 6; i += 1) { const t = i / 5, y = sy * h * (0.18 + 0.56 * t), x = x0 + (1.8 + 4.6 * t ** 1.4) * u; put([[x, y], [x + 3.6 * u, y + sy * 1.4 * u]], 0.45); }
  }
  const top = -(h + 6 * u), bot = h + 6 * u;
  const leaf = (base: number, up: number, deg: number, long: number, spread: number, width: number) => {
    const a = (deg * Math.PI) / 180, ux = Math.sin(a), uy = up * Math.cos(a), nx = -uy, ny = ux, b0: Pt = [ux * spread * u, base + uy * spread * u], tip: Pt = [ux * long * u, base + uy * long * u];
    for (const sd of [1, -1]) {
      const at = (t: number): Pt => [b0[0] + (ux * long * t + sd * nx * 3 * (long / 16)) * u, b0[1] + (uy * long * t + sd * ny * 3 * (long / 16)) * u];
      put(bez(b0, at(0.3), at(0.66), tip, 16), width);
    }
  };
  [0, 24, 48, 72].forEach((deg, i) => leaf(top, -1, deg, 17 - 2.4 * i, 3, 0.75));
  put(volute(0, top, 3.2 * u, 0, 1, 1, 24), 0.9);
  [[0, 13], [34, 10], [66, 8]].forEach(([deg, long]) => leaf(bot, 1, deg, long, 2, 0.65));
  return out;
}
