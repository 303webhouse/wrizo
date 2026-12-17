// THE ARBOR SPLASH, v2.1: THE RHIZOME (Nick approved it Dec 16, from the Wrizors' arbor-splash-rhizome-v2-1.html; Fable, Dec 16, 4:19 am). Arbor's redesign only.
// Vines grow where the arrows were, each stage's outline turns brass as its first vine arrives, two runners reach for the logo's corner and the doors', and when they get there the whole rhizome flashes brass
// while the logo, the tagline and the doors come in (those are frontLayer.tsx's). The network, its seed, its walks and its times are the approved mockup's, in the mockup's own units (960 x 768, the whole canvas).
// One clock (frontLayer.tsx's arborRunAt) drives the splash and the front door's copy of this drawing, so the hand-over is the same frame and the flash runs on past it.
// Checked by scripts/harness/arbor-splash-rhizome-dec16.mjs.
import { useEffect, useLayoutEffect, useRef } from 'react';
import { RUN, arborRunAt, watchArborRun } from './frontLayer';

type Pt = { x: number; y: number };
type Stem = { pts: Pt[]; arc: number[]; total: number; w0: number; wEnd: number; level: number; parent: Stem | null; joinU: number; t: [number, number]; sc: number };
type Link = { id: string; s: [number, number]; e: [number, number]; via?: [number, number][]; t: [number, number]; w: number; wEnd: number; nb?: number; sc?: number; fan?: number; fanDir?: number };

const STEP_MIN = 11, STEP_MAX = 16, MAX_TURN = 14 * Math.PI / 180, WANDER = 4 * Math.PI / 180, TAPER = 1.1, MIN_PX = 0.9, TIP_PX = 10;
const DEG = Math.PI / 180;
// times in seconds after the run's start: the three vines between the I-D-E-A boxes first, then the old order between the stages, then the two runners
const LINKS: Link[] = [
  { id: 'tile-sa', s: [621, 360], e: [629, 384], t: [0.30, 0.55], w: 3.2, wEnd: 1.8, nb: 0, sc: 0.45 },
  { id: 'tile-ei', s: [597, 432], e: [659, 447], t: [0.35, 0.85], w: 3.8, wEnd: 1.8, nb: 1, sc: 0.6 },
  { id: 'tile-ad', s: [631, 418], e: [633, 463], t: [0.45, 0.85], w: 3.6, wEnd: 1.8, nb: 1, sc: 0.55 },
  { id: 'ideas-text', s: [550.3924125666864, 442.27148784825135], e: [495.6490812092472, 468.5903971547125], t: [0.85, 1.6], w: 5.2, wEnd: 1.6 },
  { id: 'ideas-page', s: [593.78304682869, 393.21873147599285], e: [500.62833432128036, 277.3017190278601], t: [0.85, 1.75], w: 5.2, wEnd: 1.6 },
  { id: 'text-fb', s: [365.50563129816237, 499.17723770005927], e: [275.9075281564908, 459.34321280379373], t: [1.6, 2.45], w: 5.2, wEnd: 1.6 },
  { id: 'text-page', s: [431.6585655008891, 417.40367516301126], e: [431.6585655008891, 279.4356846473029], t: [1.6, 2.35], w: 5.2, wEnd: 1.6 },
  { id: 'page-fb', s: [392.53586247777116, 256.70183758150563], e: [260.2584469472436, 368.3224659158269], t: [1.75, 2.55], w: 5.2, wEnd: 1.6 },
  { id: 'page-final', s: [540.43390634262, 190.57735625370478], e: [640.7018375815056, 189.15471250740958], t: [2.55, 3.05], w: 5.2, wEnd: 1.6 },
  { id: 'run-tl', s: [246, 338], e: [226, 236], via: [[262, 290]], t: [2.45, 3.30], w: 5.0, wEnd: 1.2, nb: 2, fan: 3, fanDir: -125 },
  { id: 'run-br', s: [716, 482], e: [800, 618], via: [[800, 520], [812, 575]], t: [2.45, 3.30], w: 5.0, wEnd: 1.2, nb: 2, fan: 3, fanDir: 80 },
];
const ARRIVE = { ideas: 0.3, text: 1.6, page: 1.75, feedback: 2.45, final: 3.05 };
const POP = 3.05, FLASH = 3.30;

function build(): Stem[] {
  let a = 20261215;
  const rng = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = () => { const u = Math.max(rng(), 1e-9), v = rng(); return Math.max(-2.5, Math.min(2.5, Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v))); };
  const ad = (p: number, q: number) => { let d = q - p; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
  // two passes of Chaikin's corner cutting, the ends kept
  const smooth = (p: Pt[]) => {
    for (let k = 0; k < 2; k++) {
      if (p.length < 3) return p;
      const q = [p[0]];
      for (let i = 0; i < p.length - 1; i++) { const m = p[i], n = p[i + 1]; q.push({ x: m.x * 0.75 + n.x * 0.25, y: m.y * 0.75 + n.y * 0.25 }, { x: m.x * 0.25 + n.x * 0.75, y: m.y * 0.25 + n.y * 0.75 }); }
      q.push(p[p.length - 1]); p = q;
    }
    return p;
  };
  const walkTo = (S: Pt, E: Pt, via: Pt[], sc: number) => {
    const pts = [{ ...S }]; let x = S.x, y = S.y; const goals = [...via, E]; let g = 0;
    let ang = Math.atan2(goals[0].y - y, goals[0].x - x) + (rng() < 0.5 ? -1 : 1) * (0.15 + 0.2 * rng());
    for (let k = 0; k < 300; k++) {
      const G = goals[g], d = Math.hypot(G.x - x, G.y - y);
      if (d < STEP_MAX * sc * (g === goals.length - 1 ? 1.1 : 2.2)) { if (g === goals.length - 1) { pts.push({ ...E }); break; } g++; continue; }
      const mt = MAX_TURN * (1 + 2.5 * Math.max(0, 1 - d / (60 * sc)));
      ang += Math.max(-mt, Math.min(mt, ad(ang, Math.atan2(G.y - y, G.x - x)))) * 0.7 + gauss() * WANDER * Math.min(1, d / (40 * sc));
      const st = (STEP_MIN + (STEP_MAX - STEP_MIN) * rng()) * sc; x += Math.cos(ang) * st; y += Math.sin(ang) * st; pts.push({ x, y });
    }
    return smooth(pts);
  };
  const walkFree = (S: Pt, head: number, len: number, bend: number, sc = 1) => {
    const pts = [{ ...S }]; let x = S.x, y = S.y, ang = head, got = 0;
    while (got < len) { ang += bend + gauss() * WANDER * 0.6; const st = (STEP_MIN + (STEP_MAX - STEP_MIN) * rng()) * 0.7 * sc; x += Math.cos(ang) * st; y += Math.sin(ang) * st; got += st; pts.push({ x, y }); }
    return smooth(pts);
  };
  const mk = (pts: Pt[], w0: number, level: number, parent: Stem | null, joinU: number, wEnd = MIN_PX): Stem => {
    const arc = arcOf(pts);
    return { pts, arc, total: arc[arc.length - 1], w0, wEnd, level, parent, joinU, t: [0, 0], sc: 1 };
  };
  const headAt = (d: Stem, len: number) => { const p = pointAt(d, Math.max(0, len - 4)).p, q = pointAt(d, Math.min(d.total, len + 4)).p; return Math.atan2(q.y - p.y, q.x - p.x); };
  const stems: Stem[] = [];
  for (const L of LINKS) {
    const m = mk(walkTo({ x: L.s[0], y: L.s[1] }, { x: L.e[0], y: L.e[1] }, (L.via ?? []).map(([x, y]) => ({ x, y })), L.sc ?? 1), L.w + 0.8 * rng(), 0, null, 0, L.wEnd);
    m.t = L.t; m.sc = L.sc ?? 1; stems.push(m);
    const nb = L.nb ?? (m.total > 150 ? 3 : 2), side0 = Math.floor(rng() * 2);
    for (let k = 0; k < nb; k++) {
      const u = 0.22 + 0.58 * ((k + 0.3 + 0.4 * rng()) / nb), at = u * m.total, side = (k + side0) % 2 ? -1 : 1;
      const wj = widthAt(m, at), head = headAt(m, at) + side * (25 + 20 * rng()) * DEG, bend = -side * (1 + 1.5 * rng()) * DEG;
      const len = Math.min(95, (0.2 + 0.14 * rng()) * m.total + 10);
      const b = mk(walkFree(pointAt(m, at).p, head, len, bend, m.sc), Math.max(1.2, 0.62 * wj), 1, m, u); stems.push(b);
      if (b.total > 28) for (let j = 0; j < (b.total > 55 ? 2 : 1); j++) {   // it forks once or twice
        const u2 = 0.4 + 0.3 * j + 0.1 * rng(), at2 = u2 * b.total, s2 = (j + k) % 2 ? 1 : -1;
        stems.push(mk(walkFree(pointAt(b, at2).p, headAt(b, at2) + s2 * (20 + 18 * rng()) * DEG, b.total * (0.35 + 0.2 * rng()), -s2 * 1.2 * DEG, m.sc), Math.max(1, 0.62 * widthAt(b, at2)), 2, b, u2, 0.7));
      }
    }
    for (let k = 0; k < (L.fan ?? 0); k++) {   // a runner's tip opens into a small fan toward its corner
      const u = 0.8 + 0.06 * k, at = u * m.total, head = ((L.fanDir ?? 0) + (k - 1) * 32 + 8 * gauss()) * DEG;
      stems.push(mk(walkFree(pointAt(m, at).p, head, 26 + 22 * rng(), (k - 1) * -1.4 * DEG), Math.max(1.1, 0.6 * widthAt(m, at)), 1, m, u, 0.7));
    }
  }
  return stems;
}
function arcOf(p: Pt[]) { const a = [0]; for (let i = 1; i < p.length; i++) a.push(a[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y)); return a; }
function pointAt(d: Stem, len: number) {
  const L = Math.max(0, Math.min(d.total, len)); let i = 1; while (i < d.arc.length - 1 && d.arc[i] < L) i++;
  const a = d.arc[i - 1], b = d.arc[i], u = b > a ? (L - a) / (b - a) : 0;
  return { p: { x: d.pts[i - 1].x + (d.pts[i].x - d.pts[i - 1].x) * u, y: d.pts[i - 1].y + (d.pts[i].y - d.pts[i - 1].y) * u }, i };
}
function widthAt(d: Stem, a: number) { return d.wEnd + (d.w0 - d.wEnd) * Math.pow(Math.max(0, 1 - a / Math.max(1e-6, d.total)), TAPER); }

let stems: Stem[] | null = null;
let buildMs = 0;
const net = () => { if (!stems) { const t0 = performance.now(); stems = build(); buildMs = performance.now() - t0; } return stems; };

const f1 = (v: number) => String(Math.round(v * 10) / 10);
function through(ps: Pt[], first: string) {
  let d = `${first}${f1(ps[0].x)} ${f1(ps[0].y)}`;
  for (let i = 0; i < ps.length - 1; i++) {
    const p0 = ps[Math.max(0, i - 1)], p1 = ps[i], p2 = ps[i + 1], p3 = ps[Math.min(ps.length - 1, i + 2)];
    d += `C${f1(p1.x + (p2.x - p0.x) / 6)} ${f1(p1.y + (p2.y - p0.y) / 6)} ${f1(p2.x - (p3.x - p1.x) / 6)} ${f1(p2.y - (p3.y - p1.y) / 6)} ${f1(p2.x)} ${f1(p2.y)}`;
  }
  return d;
}
// one closed tapered outline for a stem grown to `len`, its growing tip drawn to a point
function outline(dw: Stem, len: number) {
  const whole = len >= dw.total - 0.25, endAt = pointAt(dw, len), P = [...dw.pts.slice(0, endAt.i), endAt.p], A = arcOf(P), last = P.length - 1;
  if (last < 1 || len <= 0.5) return '';
  const L: Pt[] = [], R: Pt[] = [];
  for (let j = 0; j <= last; j++) {
    const a = P[Math.max(0, j - 1)], b = P[Math.min(last, j + 1)]; let nx = -(b.y - a.y), ny = b.x - a.x; const ln = Math.hypot(nx, ny) || 1; nx /= ln; ny /= ln;
    const tip = whole ? 1 : Math.min(1, (len - A[j]) / TIP_PX), h = widthAt(dw, A[j]) * tip / 2;
    L.push({ x: P[j].x + nx * h, y: P[j].y + ny * h }); R.push({ x: P[j].x - nx * h, y: P[j].y - ny * h });
  }
  return `${through(L, 'M')}${through(R.reverse(), 'L')}Z`;
}
const ease = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 2.2));
/** The whole rhizome as one path, t seconds into the run: a main stem by its own clock, a branch as its parent's tip passes the join. */
function pathAt(t: number) {
  const memo = new Map<Stem, number>();
  const reach = (d: Stem): number => {
    const had = memo.get(d); if (had !== undefined) return had;
    const r = d.parent ? Math.max(0, Math.min(1, (reach(d.parent) - d.joinU) / Math.max(1e-6, 1 - d.joinU))) : ease((t - d.t[0]) / (d.t[1] - d.t[0]));
    memo.set(d, r); return r;
  };
  let h = '';
  for (const d of net()) { const r = reach(d); if (r * d.total > 0.5) h += outline(d, r * d.total); }
  return h;
}
const GROWN_S = 4;   // nothing grows after this
function flashAt(t: number) {
  if (t < FLASH) return 0;
  const up = (t - FLASH) / 1.2, down = (t - FLASH - 1.2) / 2.2;
  return up < 1 ? 1 - Math.pow(1 - up, 2) : Math.max(0, 1 - down);
}

if (typeof window !== 'undefined') {
  // read by the check: what the shapes cost to build, and what one frame of them costs to work out (the median over the run)
  (window as unknown as { wrizoArborRhizomeCost?: () => { build: number; frame: number; stems: number } }).wrizoArborRhizomeCost = () => {
    const n = net().length, took: number[] = [];
    for (let t = 0.2; t <= GROWN_S; t += 0.1) { const t0 = performance.now(); pathAt(t); took.push(performance.now() - t0); }
    took.sort((x, y) => x - y);
    return { build: buildMs, frame: took[Math.floor(took.length / 2)], stems: n };
  };
}

// His pictures, at their places on the 3374 x 2699 canvas. The base and IDEAS are cut without the arrows and the thick cross (scripts/arbor2-splash-rhizome.mjs); the other four outlines are the splash's own.
const W = 3374, H = 2699;
const OUTLINES = [
  { id: 'ideas', href: '/brand/arbor2/splash-ideas-rhizome.png', x: 1915, y: 1039, w: 608, h: 754 },
  { id: 'text', href: '/brand/splash-arbor/text.png', x: 1276, y: 1379, w: 463, h: 351 },
  { id: 'feedback', href: '/brand/splash-arbor/feedback.png', x: 478, y: 1185, w: 727, h: 426 },
  { id: 'page', href: '/brand/splash-arbor/page.png', x: 1398, y: 481, w: 414, h: 459 },
  { id: 'final', href: '/brand/splash-arbor/final.png', x: 2362, y: 442, w: 395, h: 431 },
] as const;
const POP_AT = { x: 0.72 * W, y: 0.245 * H };

export function ArborRhizomeMark({ width, height, onFloorReached }: { width: number; height: number; onFloorReached: () => void }) {
  const vines = useRef<SVGPathElement | null>(null);
  const flash = useRef<SVGGElement | null>(null);
  const flashPath = useRef<SVGPathElement | null>(null);
  const stages = useRef<Partial<Record<string, SVGGElement>>>({});
  const told = useRef(false);
  // the splash's copy starts the run (its floor is frontLayer's: the doors in); the front door's copy asks for nothing
  useEffect(() => { if (told.current) return; told.current = true; onFloorReached(); }, [onFloorReached]);
  useLayoutEffect(() => {
    let raf = 0, drawn = -1;
    const paint = () => {
      const t = arborRunAt() / 1000;
      const key = Math.round(Math.min(t, GROWN_S) * 60) / 60;
      if (key !== drawn && vines.current && flashPath.current) {
        const d = pathAt(key);
        vines.current.setAttribute('d', d); flashPath.current.setAttribute('d', d);
        drawn = key;
      }
      if (flash.current) flash.current.style.opacity = flashAt(t).toFixed(3);
      for (const o of OUTLINES) {
        const g = stages.current[o.id]; if (!g) continue;
        g.style.opacity = Math.max(0, Math.min(1, (t - ARRIVE[o.id]) / 0.25)).toFixed(3);
        if (o.id === 'final') {
          const k = (t - POP) / 0.5, s = k <= 0 || k >= 1 ? 1 : 1 + 0.08 * Math.sin(Math.PI * k);
          g.setAttribute('transform', `translate(${POP_AT.x} ${POP_AT.y}) scale(${s.toFixed(4)}) translate(${-POP_AT.x} ${-POP_AT.y})`);
        }
      }
      return t < RUN.END_MS / 1000;
    };
    const loop = () => { raf = 0; if (paint()) raf = requestAnimationFrame(loop); };
    loop();
    // a skip, a start or a held clock repaints
    const off = watchArborRun(() => { if (!raf) loop(); });
    return () => { if (raf) cancelAnimationFrame(raf); off(); };
  }, []);
  return (
    <svg className="wz-splash-arbor" width={width} height={height} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Wrizo: from Ideas to Final Draft">
      <image href="/brand/arbor2/splash-base-rhizome.png" x={0} y={0} width={W} height={H} />
      <g transform={`scale(${W / 960} ${H / 768})`}>
        <path ref={vines} data-rhizome="vines" fill="#6B5139" stroke="#9A7650" strokeWidth={0.6} strokeOpacity={0.55} strokeLinejoin="round" opacity={0.8} />
        <g ref={flash} data-rhizome="flash" style={{ opacity: 0 }}><path ref={flashPath} fill="#FF9800" /></g>
      </g>
      {OUTLINES.map((o) => (
        <g key={o.id} data-stage={o.id} ref={(el) => { if (el) stages.current[o.id] = el; }} style={{ opacity: 0 }}>
          <image href={o.href} x={o.x} y={o.y} width={o.w} height={o.h} />
        </g>
      ))}
    </svg>
  );
}
