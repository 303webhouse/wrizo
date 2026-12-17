import { useEffect } from 'react';
import type { CSSProperties } from 'react';
import '../styles/nomad-splash.css';
import { FINAL } from './glyphs';
import { NOMAD_MARK_PATH } from './NomadMark';

// NOMAD'S SPLASH, plan 2d (Nick, Dec 16: "Much better" to 2b and 2c, then "let's scrap the constellations altogether because the path is kind of already doing that work. I think we could move forward
// after that"; the moving mockup is reports/NOMAD-splash-plan-2/nomad-splash-plan-2d.html). One camera, one vanishing point on the horizon. His WRIZO mark lies on the sand at the near left; a brass spark at
// the tip of the O's tail; the path leaves it and climbs the dune in twelve uneven switchbacks that narrow toward the horizon by the camera alone, his five path glyphs (Ideas, Text, Feedback, Page, Final
// Draft) at five of the turns, Final Draft far out under the horizon with "for humans who write" beside it as his four glyphs; then his two door glyphs. Every glyph and the mark are laid on the ground point by
// point through the camera: his shapes are never redrawn. Nothing flashes. One drawing, three places: `splash` plays it; `door` is its finished frame on the front door, the doors live; `still` is the
// finished frame behind the sign-in panel. Fetched only by a gated device wearing Nomad (components/SplashMark NomadSplash). All of its motion is the stylesheet's, one pass each: no frame loop, one timer.
// No colour here: styles/nomad-splash.css gives it day or night.
const CX = 683;
const HZ = 300;
const F = 600;
const CH = 2.9;
// the window cut from the 1366 x 900 picture, at the splash box's own 5 : 4
const CROP_X = 233;
const CROP_Y = 160;
const CROP_W = 900;
const CROP_H = 720;
// seconds from the start: the mark 0.15 to 0.8, the spark 0.82, the path T0 to T1 (an even pace on the ground, so it slows on the screen as it goes far), the tagline from TAG_AT, the doors from DOORS_AT;
// the app is told at FLOOR_MS
const FLOOR_MS = 6100;
const T0 = 1.0;
const T1 = 4.9;
const TAG_AT = 4.8;
const DOORS_AT = 5.25;
const STEPS = 90;   // each leg is drawn in ninety steps; every loop below is counted by it or by a fixed table

type Pt = [number, number];
/** A place on the ground: X across, z away from her. */
interface Ground { X: number; z: number }
const proj = ({ X, z }: Ground): Pt => [CX + (F * X) / z, HZ + (F * CH) / z];
const zAt = (y: number) => (F * CH) / (y - HZ);
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const one = (v: number) => Math.round(v * 10) / 10;
const ms = (v: number) => Math.round(v * 1000) / 1000;

/** Where the path starts: the tip of the O's tail. */
const S0: Ground = { X: -0.6, z: 3.9 };
/** The way up the dune (Nick, Dec 16: "too uniform, and too wide as they go toward the horizon ... a great distance being traveled"). Twelve turns, uneven: long legs and short, one that runs on past a bend. */
export const SPLASH_TURNS: readonly (Ground & { glyph?: string; name?: string })[] = [
  { X: -2.6, z: 4.8, glyph: '01-ideas', name: 'Ideas' },
  { X: 3.1, z: 5.9 },
  { X: -0.9, z: 7.0 },
  { X: 3.6, z: 8.6, glyph: '02-text', name: 'Text' },
  { X: -2.8, z: 10.8 },
  { X: 1.2, z: 13.0, glyph: '03-feedback', name: 'Feedback' },
  { X: -3.4, z: 16.5 },
  { X: 2.6, z: 20.0 },
  { X: -1.5, z: 24.0, glyph: '04-page', name: 'Page' },
  { X: 3.8, z: 30.0 },
  { X: 0.4, z: 36.0 },
  { X: -2.6, z: 43.0 },
  { X: 1.4, z: 52.0, glyph: '05-final-draft', name: 'Final Draft' },
];

// ---- HIS DRAWINGS, AS SHAPES: each file's circles, rectangles and paths written as plain outlines (M, L, C, Z), so that every point can be laid on the ground. Nothing is smoothed or moved.
interface Part { d: Pt[][]; closed: boolean[]; filled: boolean }
const K = 0.5523;
function arcToCubics(x1: number, y1: number, rx: number, ry: number, large: boolean, sweep: boolean, x2: number, y2: number): number[][] {
  // the SVG arc (no rotation in his files) as cubics of a quarter turn or less
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
  const s = Math.max(1, Math.sqrt((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry)));
  rx *= s; ry *= s;
  const num = rx * rx * ry * ry - rx * rx * dy * dy - ry * ry * dx * dx;
  const co = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / (rx * rx * dy * dy + ry * ry * dx * dx)));
  const cx = co * ((rx * dy) / ry) + (x1 + x2) / 2, cy = co * (-(ry * dx) / rx) + (y1 + y2) / 2;
  const ang = (ux: number, uy: number, vx: number, vy: number) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const a1 = ang(1, 0, (dx - co * ((rx * dy) / ry) + 0) / rx, (dy + co * ((ry * dx) / rx)) / ry);
  let da = ang((dx - co * ((rx * dy) / ry)) / rx, (dy + co * ((ry * dx) / rx)) / ry, (-dx - co * ((rx * dy) / ry)) / rx, (-dy + co * ((ry * dx) / rx)) / ry);
  if (!sweep && da > 0) da -= 2 * Math.PI;
  if (sweep && da < 0) da += 2 * Math.PI;
  const n = Math.min(4, Math.max(1, Math.ceil(Math.abs(da) / (Math.PI / 2))));
  const out: number[][] = [];
  const t = (4 / 3) * Math.tan(da / n / 4);
  for (let i = 0; i < n; i += 1) {
    const b1 = a1 + (da * i) / n, b2 = a1 + (da * (i + 1)) / n;
    const p1 = [cx + rx * Math.cos(b1), cy + ry * Math.sin(b1)], p2 = [cx + rx * Math.cos(b2), cy + ry * Math.sin(b2)];
    out.push([p1[0] - t * rx * Math.sin(b1), p1[1] + t * ry * Math.cos(b1), p2[0] + t * rx * Math.sin(b2), p2[1] - t * ry * Math.cos(b2), p2[0], p2[1]]);
  }
  return out;
}
/** One file's drawing as outlines: each sub-path a list of points, cubic segments as their three points after the first. */
function shapes(markup: string): Part[] {
  const parts: Part[] = [];
  const attr = (tag: string, name: string) => Number((new RegExp(`\\s${name}="([-\\d.]+)"`).exec(tag) ?? [])[1] ?? 0);
  const filled = (tag: string) => /fill="currentColor"/.test(tag);
  for (const tag of markup.match(/<(circle|rect|path)\b[^>]*>/g) ?? []) {
    if (tag.startsWith('<circle')) {
      const cx = attr(tag, 'cx'), cy = attr(tag, 'cy'), r = attr(tag, 'r'), k = K * r;
      parts.push({ d: [[[cx + r, cy], [cx + r, cy + k], [cx + k, cy + r], [cx, cy + r], [cx - k, cy + r], [cx - r, cy + k], [cx - r, cy], [cx - r, cy - k], [cx - k, cy - r], [cx, cy - r], [cx + k, cy - r], [cx + r, cy - k], [cx + r, cy]]], closed: [true], filled: filled(tag) });
    } else if (tag.startsWith('<rect')) {
      const x = attr(tag, 'x'), y = attr(tag, 'y'), w = attr(tag, 'width'), h = attr(tag, 'height');
      const L = (a: Pt, b: Pt): Pt[] => [[a[0] + (b[0] - a[0]) / 3, a[1] + (b[1] - a[1]) / 3], [a[0] + (2 * (b[0] - a[0])) / 3, a[1] + (2 * (b[1] - a[1])) / 3], b];
      const c: Pt[] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
      parts.push({ d: [[c[0], ...L(c[0], c[1]), ...L(c[1], c[2]), ...L(c[2], c[3]), ...L(c[3], c[4])]], closed: [true], filled: filled(tag) });
    } else {
      const tk = (/\sd="([^"]+)"/.exec(tag)?.[1] ?? '').match(/[MLCSAZ]|-?[\d.]+(?:e-?\d+)?/g) ?? [];
      const subs: Pt[][] = [], closed: boolean[] = [];
      let i = 0, cmd = '', x = 0, y = 0, c2: Pt | null = null, run: Pt[] = [];
      const num = () => Number(tk[i++]);
      const line = (bx: number, by: number) => { run.push([x + (bx - x) / 3, y + (by - y) / 3], [x + (2 * (bx - x)) / 3, y + (2 * (by - y)) / 3], [bx, by]); x = bx; y = by; c2 = null; };
      for (let guard = 0; i < tk.length && guard < 400; guard += 1) {
        if (/[A-Z]/.test(tk[i])) cmd = tk[i++];
        if (cmd === 'M') { if (run.length > 1) { subs.push(run); closed.push(false); } x = num(); y = num(); run = [[x, y]]; c2 = null; cmd = 'L'; }
        else if (cmd === 'L') line(num(), num());
        else if (cmd === 'C' || cmd === 'S') {
          const a: Pt = cmd === 'C' ? [num(), num()] : (c2 ? [2 * x - c2[0], 2 * y - c2[1]] : [x, y]);
          const b: Pt = [num(), num()], e: Pt = [num(), num()];
          run.push(a, b, e); x = e[0]; y = e[1]; c2 = b;
        } else if (cmd === 'A') {
          const rx = num(), ry = num(); num(); const large = num() === 1, sweep = num() === 1, ex = num(), ey = num();
          for (const q of arcToCubics(x, y, rx, ry, large, sweep, ex, ey)) run.push([q[0], q[1]], [q[2], q[3]], [q[4], q[5]]);
          x = ex; y = ey; c2 = null;
        } else if (cmd === 'Z') { if (run.length > 1) { subs.push(run); closed.push(true); } run = [[x, y]]; cmd = ''; }
        else i += 1;
      }
      if (run.length > 1) { subs.push(run); closed.push(false); }
      parts.push({ d: subs, closed, filled: filled(tag) });
    }
  }
  return parts;
}
/** A part with every point moved by `to`, as an outline. */
const outline = (p: Part, to: (u: number, v: number) => Pt) => p.d.map((sub, s) => {
  const q = sub.map(([u, v]) => to(u, v).map((n) => n.toFixed(2)).join(' '));
  let d = `M${q[0]}`;
  for (let k = 1; k + 2 < q.length + 1; k += 3) d += `C${q[k]} ${q[k + 1]} ${q[k + 2]}`;
  return p.closed[s] ? `${d}Z` : d;
}).join('');

/** A glyph lying on the ground: its middle at (X, z), Wg across. Seen from here it lies long, like lettering on a road, so the far ones can still be read. */
interface Laid { slug: string; X: number; z: number; x: number; y: number; w: number; h: number; to: (u: number, v: number) => Pt }
function lay(slug: string, X: number, z: number, Wg: number): Laid {
  const [x, y] = proj({ X, z });
  const w = (F * Wg) / z, h = w * (0.62 - 0.2 * clamp((z - 4.8) / 40));
  const zNear = zAt(y + h / 2), zFar = zAt(y - h / 2), X0 = X - Wg / 2;
  // a flat square on the ground: u across, v toward her, seen through the camera
  return { slug, X, z, x, y, w, h, to: (u, v) => proj({ X: X0 + (u / 24) * Wg, z: zFar - (v / 24) * (zFar - zNear) }) };
}
// A far glyph is a little larger on the ground than a near one, or Page and Final Draft would vanish; its shape is his, laid down by the camera alone.
const STAGES = SPLASH_TURNS.filter((t) => t.glyph).map((t) => ({ name: t.name ?? '', ...lay(t.glyph ?? '', t.X, t.z, 0.8 * (t.z / 4.8) ** 0.45) }));
const TAGLINE = ['08-for', '09-humans', '10-who', '11-write'].map((slug, i) => lay(slug, 3.7 + i * 2.15, 47, 1.85));

// ---- THE PATH: a smooth way through the turns on the ground (centripetal Catmull-Rom), with a small wander that grows with distance, seen through the camera
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function route(nodes: Ground[], wander: number, phase: number): { ground: Pt[]; at: number[] } {
  const P: Pt[] = nodes.map((n) => [n.X, n.z]);
  const n = P.length;
  const pts: Pt[] = [[2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]], ...P, [2 * P[n - 1][0] - P[n - 2][0], 2 * P[n - 1][1] - P[n - 2][1]]];
  const d = (a: Pt, b: Pt) => Math.sqrt(Math.hypot(b[0] - a[0], (b[1] - a[1]) * 0.5)) || 1e-4;
  const out: Pt[] = [], at: number[] = [];
  for (let i = 1; i + 2 < pts.length; i += 1) {
    const [p0, p1, p2, p3] = [pts[i - 1], pts[i], pts[i + 1], pts[i + 2]];
    const t0 = 0, t1 = d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
    for (let k = i === 1 ? 0 : 1; k <= STEPS; k += 1) {
      const t = t1 + ((t2 - t1) * k) / STEPS;
      const L = (a: Pt, b: Pt, ta: number, tb: number): Pt => [((tb - t) * a[0] + (t - ta) * b[0]) / (tb - ta), ((tb - t) * a[1] + (t - ta) * b[1]) / (tb - ta)];
      const A1 = L(p0, p1, t0, t1), A2 = L(p1, p2, t1, t2), A3 = L(p2, p3, t2, t3);
      const g = L(L(A1, A2, t0, t2), L(A2, A3, t1, t3), t1, t2);
      const env = Math.sin((Math.PI * k) / STEPS), s = out.length * 0.06 + phase;
      g[0] += env * wander * Math.sqrt(g[1]) * (Math.sin(s * 1.7) + 0.5 * Math.sin(s * 4.1 + 1.3));
      out.push(g);
    }
    at.push(out.length - 1);
  }
  return { ground: out, at };
}
const screen = (g: Pt) => proj({ X: g[0], z: g[1] });
// the far sand is fainter, so the eye reads distance
const haze = (y: number) => 0.38 + 0.62 * clamp((y - HZ) / 240);

const WAY = route([S0, ...SPLASH_TURNS], 0.045, 0.4);
// time runs with distance on the ground: a short start and stop, an even pace between
const LEN: number[] = [0];
for (let i = 1; i < WAY.ground.length; i += 1) LEN.push(LEN[i - 1] + Math.hypot(WAY.ground[i][0] - WAY.ground[i - 1][0], (WAY.ground[i][1] - WAY.ground[i - 1][1]) * 0.6));
const TOTAL = LEN[LEN.length - 1];
const EASE = 0.1, EDGE = EASE / (2 * (1 - EASE));
const timeAt = (len: number) => {
  const s = len / TOTAL;
  const k = s < EDGE ? Math.sqrt(s * 2 * EASE * (1 - EASE)) : s > 1 - EDGE ? 1 - Math.sqrt((1 - s) * 2 * EASE * (1 - EASE)) : s * (1 - EASE) + EASE / 2;
  return ms(T0 + k * (T1 - T0));
};
// the brass path in fours of steps, nearer is wider, each appearing when the walk reaches it
const lit: { d: string; w: number; o: number; at: number }[] = [];
for (let i = 0; i + 1 < WAY.ground.length; i += 4) {
  const part = WAY.ground.slice(i, i + 5);
  const depth = part.reduce((sum, p) => sum + p[1], 0) / part.length;
  const pts = part.map(screen);
  lit.push({ d: pts.map((p, k) => `${k ? 'L' : 'M'}${one(p[0])} ${one(p[1])}`).join(' '), w: one(Math.max(0.6, 11 / depth)), o: ms(0.85 * haze(pts[0][1])), at: timeAt(LEN[i]) });
}
const stageAt = SPLASH_TURNS.map((t, i) => (t.glyph ? timeAt(LEN[WAY.at[i]]) : -1)).filter((v) => v >= 0);

// the dry channels: other ways up the same dune, some cut short, some running on to the horizon; one that runs out of the window fades before its side and is not drawn past it
const dryRoutes: Pt[][] = [];
for (let j = 0; j < 7; j += 1) {
  const nodes: Ground[] = [S0];
  SPLASH_TURNS.forEach((t) => { if (!t.glyph && rnd() < 0.3) return; nodes.push({ X: t.X + (rnd() - 0.5) * (1.2 + t.z * 0.06), z: t.z * (1 + (rnd() - 0.5) * 0.14) }); });
  if (j < 3) nodes.push({ X: (rnd() - 0.5) * 4, z: 75 + rnd() * 30 }, { X: (rnd() - 0.5) * 3, z: 140 + rnd() * 60 });
  const cut = j >= 5 ? 0.35 + rnd() * 0.4 : 1;
  const g = route(nodes, 0.06, rnd() * 9).ground;
  dryRoutes.push(g.slice(0, Math.floor(g.length * cut)));
}
const T = SPLASH_TURNS;
const SIDE: [Ground, Ground][] = [[S0, { X: -7, z: 4.6 }], [S0, { X: 6, z: 4.4 }], [T[1], { X: 9, z: 7.5 }], [T[0], { X: -8, z: 6.5 }], [T[4], { X: -11, z: 14 }], [T[7], { X: 12, z: 28 }], [T[9], { X: 14, z: 48 }]];
for (const [a, b] of SIDE) dryRoutes.push(route([a, { X: (a.X + b.X) / 2 + (rnd() - 0.5) * 1.5, z: (a.z + b.z) / 2 }, b], 0.06, rnd() * 9).ground);
const dry: { d: string; w: number; o: number }[] = [];
for (const g of dryRoutes) {
  let run: Pt[] = [], look = '', w = 0, o = 0;
  const close = () => { if (run.length > 1) dry.push({ d: run.map((p, k) => `${k ? 'L' : 'M'}${one(p[0])} ${one(p[1])}`).join(' '), w, o }); run = []; };
  for (let i = 1; i < g.length; i += 1) {
    const a = screen(g[i - 1]), b = screen(g[i]);
    const inside = [a, b].every(([x, y]) => x >= CROP_X + 2 && x <= CROP_X + CROP_W - 2 && y <= CROP_Y + CROP_H - 2);
    const edge = Math.min(a[0], b[0]) - CROP_X, far = CROP_X + CROP_W - Math.max(a[0], b[0]);
    const nw = Math.round(Math.max(0.5, 4.8 / ((g[i - 1][1] + g[i][1]) / 2)) * 5) / 5;
    const no = Math.round(Math.max(0, Math.min(1, Math.min(edge, far) / 90)) * haze(a[1]) * 10) / 10;
    if (!inside) { close(); look = ''; continue; }
    if (`${nw}/${no}` !== look) { close(); run = [a]; look = `${nw}/${no}`; w = nw; o = no; }
    run.push(b);
  }
  close();
}

// ---- THE MARK LIES ON THE SAND (Nick, Dec 5): every point of its outline is put on the ground and seen through the same camera
/** An outline (absolute M H V L C Q Z only: the mark gives nothing else) with every point moved by `to`. */
function mapPath(d: string, to: (u: number, v: number) => Pt): string {
  const tk = d.match(/[MLHVCQZz]|-?[\d.]+(?:e-?\d+)?/g) ?? [];
  let i = 0, cx = 0, cy = 0, cmd = '', out = '';
  const at = (u: number, v: number) => { const [x, y] = to(u, v); return `${x.toFixed(2)} ${y.toFixed(2)}`; };
  const next = () => parseFloat(tk[i++]);
  while (i < tk.length) {
    if (/[A-Za-z]/.test(tk[i])) cmd = tk[i++];
    if (cmd === 'M' || cmd === 'L') { cx = next(); cy = next(); out += cmd + at(cx, cy); }
    else if (cmd === 'H') { cx = next(); out += `L${at(cx, cy)}`; }
    else if (cmd === 'V') { cy = next(); out += `L${at(cx, cy)}`; }
    else if (cmd === 'C') { const a: Pt = [next(), next()], b: Pt = [next(), next()]; cx = next(); cy = next(); out += `C${at(...a)} ${at(...b)} ${at(cx, cy)}`; }
    else if (cmd === 'Q') { const a: Pt = [next(), next()]; cx = next(); cy = next(); out += `Q${at(...a)} ${at(cx, cy)}`; }
    else if (cmd === 'Z' || cmd === 'z') { out += 'Z'; cmd = ''; }
    else i += 1;
  }
  return out;
}
// the mark: 1.6 units across the sand, its depth in proportion; the tip of the O's tail lands on the path's start
const MWG = 1.6;
const MDG = (MWG * 545) / 1079;
const TIP: Pt = [1061, 39];
const mxL = S0.X - (TIP[0] / 1079) * MWG;
const mzFar = S0.z + (TIP[1] / 545) * MDG;
const markD = mapPath(NOMAD_MARK_PATH, (u, v) => proj({ X: mxL + (u / 1079) * MWG, z: mzFar - (v / 545) * MDG }));
const [sparkX, sparkY] = proj(S0);

// the doors (v5.1's places): his two door glyphs, side by side just past the mark, lying on the near sand. The first glyph's corner is 40 right of the mark as it lies (right edge 591.1) and 8% down it; the
// second is DOOR_STEP on. Drawn at 2.4, and laid down by the camera where they stand (FLAT: how much shorter than wide they look there).
const DOOR_X = 631.1, DOOR_Y = 750.9, DOOR_STEP = 84;
const FLAT = 0.6;
// ON A PHONE (Nick, Dec 10: 22 px): the wider glyph is never under GLYPH_PX on the screen, each grown about its own middle; where that would bring the two within GLYPH_GAP_PX, the second stands further right
// and where a grown glyph would come within GLYPH_OVER_PX of its name box (a 320 phone, where the box is lifted to stay in the picture), both stand higher
const GLYPH_PX = 22, GLYPH_GAP_PX = 5, GLYPH_OVER_PX = 3;
// each drawing's width, middle and lowest point, in its own units, as it lies
const GLYPH_SIZE = { start: { wide: 20, mid: [12, 12], foot: 12 + 2.75 * FLAT }, resume: { wide: 20, mid: [12, 12], foot: 12 + 2.75 * FLAT } };
// the mark's right edge at the height the doors' name boxes stand (798 units down and lower; higher up its pen tip reaches 591.1)
const MARK_FOOT = 546;
const DOOR_GLYPHS = { start: '06-start-writing', resume: '07-resume-writing' } as const;
/** A door glyph, in its own 24 units, laid on the ground where it stands: shorter than wide, and its far edge a little narrower (the camera's own ratio there). */
const doorTo = (u: number, v: number): Pt => {
  const yAt = (vv: number) => DOOR_Y + 2.4 * (12 + (vv - 12) * FLAT);
  const k = zAt(yAt(12)) / zAt(yAt(v));
  return [12 + (u - 12) * k, 12 + (v - 12) * FLAT];
};
// a press area is not drawn: a square at least this many screen px on a side, whatever size the picture is, so a phone's finger finds it; the two meet between the glyphs and never overlap
const PRESS_PX = 44;
// the words in a door's box are never smaller than this on the screen (the page's 13, in the picture's units, would be 9 px in a 1366 window and 4 on a phone)
const TIP_PX = 12;
const BOX_EDGE_PX = 1;   // the least clear screen px under a door's name box

/** The bare patch under a glyph: an oval drawn as four curves (not a glow; the round glow left the horizon in v5.1). */
const seat = (x: number, y: number, rx: number, ry: number) => {
  const kx = K * rx, ky = K * ry, f = (a: number, b: number) => `${one(a)} ${one(b)}`;
  return `M${f(x + rx, y)}C${f(x + rx, y + ky)} ${f(x + kx, y + ry)} ${f(x, y + ry)}C${f(x - kx, y + ry)} ${f(x - rx, y + ky)} ${f(x - rx, y)}C${f(x - rx, y - ky)} ${f(x - kx, y - ry)} ${f(x, y - ry)}C${f(x + kx, y - ry)} ${f(x + rx, y - ky)} ${f(x + rx, y)}Z`;
};
const at = (seconds: number) => ({ '--at': `${seconds}s` }) as CSSProperties;
/** One of his glyphs, laid: its filled parts filled, its lines at his own weight for the size it lies at. */
function Glyph({ parts, to, weight }: { parts: Part[]; to: (u: number, v: number) => Pt; weight: number }) {
  return <>{parts.map((p, i) => (p.filled
    ? <path key={i} d={outline(p, to)} fill="currentColor" stroke="none" />
    : <path key={i} d={outline(p, to)} stroke="currentColor" strokeWidth={weight} strokeLinecap="butt" strokeLinejoin="miter" />))}</>;
}
const drawn = (slug: string) => shapes(FINAL[slug] ?? '');

export interface BraidProps {
  reduced: boolean;
  width: number;
  height: number;
  onFloorReached: () => void;
  mode?: 'splash' | 'door' | 'still';
  /** signed in: the second door is Open (false or not yet answered: Sign in) */
  authed?: boolean | null;
  /** the two doors' words, from the caller (the lexicon's) */
  words: readonly [string, string];
  /** splash: the front door is under it, so the doors blow in (over a page there are none) */
  front?: boolean;
  /** door: the doors can be pressed */
  live?: boolean;
  onWrite?: () => void;
  onSecond?: () => void;
}

export function SplashBraid({ reduced, width, height, onFloorReached, mode = 'splash', authed = null, words, front = false, live = false, onWrite, onSecond }: BraidProps) {
  useEffect(() => {
    if (mode !== 'splash') return undefined;
    if (reduced) {
      onFloorReached();
      return undefined;
    }
    const floor = window.setTimeout(onFloorReached, FLOOR_MS);
    return () => window.clearTimeout(floor);
  }, [mode, reduced, onFloorReached]);

  const still = reduced || mode !== 'splash';
  const doors = mode === 'door' || (mode === 'splash' && front);
  const button = mode === 'door';
  const perUnit = width / CROP_W;   // screen px to a unit of the picture
  const side = Math.max(76, Math.ceil(PRESS_PX / perUnit) + 1);
  const font = one(Math.max(13, TIP_PX / perUnit));
  const grow = Math.max(1, GLYPH_PX / (GLYPH_SIZE.resume.wide * 2.4 * perUnit));
  const { start: a, resume: b } = GLYPH_SIZE;
  const between = DOOR_STEP + 2.4 * (b.mid[0] - a.mid[0]) - 2.4 * grow * (a.wide + b.wide) / 2;   // clear units between the two glyphs
  const further = grow > 1 ? Math.max(0, GLYPH_GAP_PX / perUnit - between) : 0;
  const foot = DOOR_Y + 2.4 * Math.max(...[a, b].map((g) => g.mid[1] + grow * (g.foot - g.mid[1])));   // the lower of the two grown glyphs' feet
  // the name boxes' top: the page's own place, or higher, so that a box ends BOX_EDGE_PX or more inside the picture (nearer than that on a phone, the edge cuts its bottom line off)
  const boxTop = one(Math.min(DOOR_Y + 64, CROP_Y + CROP_H - one(24 * (font / 13)) - Math.max(1, BOX_EDGE_PX / perUnit)));
  const lift = grow > 1 ? Math.max(0, foot + GLYPH_OVER_PX / perUnit - boxTop) : 0;
  const door = (i: number, id: string, glyph: keyof typeof DOOR_GLYPHS, word: string, press?: () => void) => {
    const x = one(DOOR_X + i * (DOOR_STEP + further));
    const [mx, my] = GLYPH_SIZE[glyph].mid;
    const grown = grow > 1 ? ` translate(${mx} ${ms(my - lift / 2.4)}) scale(${ms(grow)}) translate(${-mx} ${-my})` : '';
    const meet = DOOR_X + 70.4;   // between the two glyphs (where v5.1 put it)
    const box = { x: one(i === 0 ? meet - side : meet), y: one(DOOR_Y + 30 - side / 2), width: side, height: side };
    // the small box with the door's name, under the glyph; it grows with its words, and a grown one is lifted so it stays inside the picture
    const k = font / 13;
    const plate = { width: one((word.length * 8.2 + 20) * k), height: one(24 * k) };
    const top = boxTop;
    // centred under the glyph; a box grown wide for a phone starts just past the mark instead of lying over it
    const middle = one(Math.max(x + 29, MARK_FOOT + 6 + plate.width / 2));
    // on the front door the thing pressed is a real button (Tab reaches it; Enter and Space press it by themselves, so nothing here listens for a key); the splash's doors are only drawn
    return (
      <g key={id} className={live ? 'door live' : 'door'} data-nomad-door={id}>
        {button
          ? <foreignObject {...box}><button type="button" className="hit" aria-label={word} disabled={!live} onClick={press} /></foreignObject>
          : <rect className="hit" {...box} />}
        <g className="dg" data-glyph={DOOR_GLYPHS[glyph]} style={at(ms(DOORS_AT + i * 0.16))}>
          <g transform={`translate(${x} ${DOOR_Y}) scale(2.4)${grown}`}><Glyph parts={drawn(DOOR_GLYPHS[glyph])} to={doorTo} weight={1.3} /></g>
        </g>
        {/* the button already says the name to a screen reader */}
        <g className="tip" aria-hidden="true">
          <rect x={one(middle - plate.width / 2)} y={top} width={plate.width} height={plate.height} />
          <text x={middle} y={one(top + 16.5 * k)} textAnchor="middle" style={{ fontSize: `${font}px` }}>{word.toLowerCase()}</text>
        </g>
      </g>
    );
  };

  return (
    <svg className={still ? 'wz-nomad-splash still' : 'wz-nomad-splash'} width={width} height={height} viewBox={`${CROP_X} ${CROP_Y} ${CROP_W} ${CROP_H}`} role={button ? 'group' : 'img'} aria-label="Wrizo: for humans who write">
      <defs>
        {/* the afterglow on the horizon (v5.1): amber, rose and dusky violet going up, a faint reflection on the near sand, the whole wide and flat under one soft mask */}
        <linearGradient id={`ns-ag-${mode}`} gradientUnits="userSpaceOnUse" x1={0} y1={CROP_Y} x2={0} y2={HZ}>
          <stop offset="0" className="ag0" />
          <stop offset="0.42" className="ag1" />
          <stop offset="0.78" className="ag2" />
          <stop offset="0.97" className="ag3" />
          <stop offset="1" className="ag4" />
        </linearGradient>
        <linearGradient id={`ns-agr-${mode}`} gradientUnits="userSpaceOnUse" x1={0} y1={HZ} x2={0} y2={HZ + 70}>
          <stop offset="0" className="ag3r" />
          <stop offset="1" className="ag0" />
        </linearGradient>
        <radialGradient id={`ns-agm-${mode}`} gradientUnits="userSpaceOnUse" cx={700} cy={HZ} r={440} gradientTransform={`translate(700 ${HZ}) scale(1 .5) translate(-700 -${HZ})`}>
          <stop offset="0" className="agm0" />
          <stop offset="0.35" className="agm1" />
          <stop offset="0.75" className="agm2" />
          <stop offset="1" className="agm3" />
        </radialGradient>
        <mask id={`ns-agmask-${mode}`} maskUnits="userSpaceOnUse" x={CROP_X} y={CROP_Y} width={CROP_W} height={CROP_H}>
          <rect x={CROP_X} y={CROP_Y} width={CROP_W} height={CROP_H} fill={`url(#ns-agm-${mode})`} />
        </mask>
        <linearGradient id={`ns-line-${mode}`} gradientUnits="userSpaceOnUse" x1={CROP_X} y1={HZ} x2={CROP_X + CROP_W} y2={HZ}>
          <stop offset="0" className="line-end" />
          <stop offset="0.14" className="line-mid" />
          <stop offset="0.86" className="line-mid" />
          <stop offset="1" className="line-end" />
        </linearGradient>
      </defs>
      <g mask={`url(#ns-agmask-${mode})`}>
        <rect x={CROP_X} y={CROP_Y} width={CROP_W} height={HZ - CROP_Y} fill={`url(#ns-ag-${mode})`} />
        <rect x={CROP_X} y={HZ} width={CROP_W} height={70} fill={`url(#ns-agr-${mode})`} />
        <rect className="agline" x={CROP_X} y={HZ - 1.2} width={CROP_W} height={2} />
      </g>
      <path className="horizon" d={`M${CROP_X} ${HZ + 0.5} C 400 ${HZ - 1}, 900 ${HZ + 1.5}, ${CROP_X + CROP_W} ${HZ}`} stroke={`url(#ns-line-${mode})`} />
      {dry.map((s, i) => <path key={i} className="ch" d={s.d} strokeWidth={s.w} strokeOpacity={s.o} />)}
      {lit.map((s) => <path key={s.d} className="lit" d={s.d} strokeWidth={s.w} strokeOpacity={s.o} style={at(s.at)} />)}
      {/* a patch of bare sand under each glyph, so the channels do not run through it; outside the glyph's group, so its glow does not light the sand */}
      {STAGES.map((stage) => <path key={stage.slug} className="seat" d={seat(stage.x, stage.y, stage.w * 0.62, stage.h * 0.68)} />)}
      {STAGES.map((stage, i) => (
        <g key={stage.slug} className="stage" data-stage={stage.name} data-glyph={stage.slug} data-x={one(stage.x)} data-y={one(stage.y)} data-w={one(stage.w)} style={at(stageAt[i])}>
          <Glyph parts={drawn(stage.slug)} to={stage.to} weight={ms(Math.max(0.8, (2 * stage.w) / 24) * 0.8)} />
        </g>
      ))}
      <path className="mark" d={markD} fillRule="evenodd" />
      {TAGLINE.map((g, i) => (
        <g key={g.slug} className="tag" data-glyph={g.slug} data-x={one(g.x)} data-y={one(g.y)} style={at(ms(TAG_AT + i * 0.11))}>
          <Glyph parts={drawn(g.slug)} to={g.to} weight={ms(Math.max(0.7, (2 * g.w) / 24) * 0.8)} />
        </g>
      ))}
      <circle className="spark" cx={one(sparkX)} cy={one(sparkY)} r={5} />
      {doors && door(0, 'write', 'start', words[0], onWrite)}
      {doors && door(1, authed ? 'open' : 'signin', 'resume', words[1], onSecond)}
    </svg>
  );
}
