import { FX, FX_HEAD } from '../../flux3/fluxMark';

// THE FIVE THEME TILES' PICTURES (the Wrizors' final page, theme-thumbnails-concept.html, Dec 6; Nick's notes to 2:43 am). Each tile is 206 x 150: the theme's NAME in the middle, in its own type, and the theme's own
// progress instrument working on the name (Arbor's rhizome grows from behind it, Machina's underline steps under it, Flux's name glitches, Nomad's land by night with a figure of stars coming on over it, Fugue's two slashes part).
// Each function draws once into an <svg> it is handed and returns paint(t): the picture at t milliseconds into the tile's loop. A tile is still unless it is played; REST is the moment each shows still (its finished one).
// Ported from the page's own code with its numbers; only the faces' names are the app's (the page names its own), and Flux's colours are the splash's (flux3/fluxMark.tsx).

export const W = 206;
export const H = 150;
/** one loop of a tile's play, ms (Fugue plays once and holds at the end) */
export const LOOP = 5200;
/** the moment each tile shows at rest: its own finished one (Fugue: the two slashes, before they part) */
export const REST = { plateau: 4400, machina: 4400, flux: 5100, nomad: 4700, volant: 0 } as const;
export type TileId = keyof typeof REST;
export type Paint = (t: number) => void;

const CX = W / 2;
const CY = H / 2;
const NS = 'http://www.w3.org/2000/svg';
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (k: number) => k * k * (3 - 2 * k);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// the faces the app already carries: Arbor's writing serif (loads with Arbor), Machina's Plex Sans (loads with Machina), Flux's Rajdhani and Figtree (loaded at boot)
const F_ARBOR = "'EB Garamond Variable', Georgia, serif";
const F_MACHINA = "'IBM Plex Sans', system-ui, sans-serif";
const F_NOMAD = "'Figtree Variable', 'Figtree', system-ui, sans-serif";

function el(tag: string, attrs: Record<string, string | number>, parent?: Element): SVGElement {
  const e = document.createElementNS(NS, tag) as SVGElement;
  for (const k of Object.keys(attrs)) e.setAttribute(k, String(attrs[k]));
  if (parent) parent.appendChild(e);
  return e;
}
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function word(svg: Element, txt: string, attrs: Record<string, string | number>): SVGElement {
  const t = el('text', { x: CX, y: CY, 'text-anchor': 'middle', 'dominant-baseline': 'central', ...attrs }, svg);
  t.textContent = txt;
  return t;
}

// ---------- ARBOR: the rhizome grows out from behind the name, flashes brass at the goal (the name with it), settles ----------
interface Stem { pts: number[][]; L: number; par: number; join: number; lvl: number; ratio: number }
function arbor(svg: SVGSVGElement, uid: string): Paint {
  const d = el('defs', {}, svg);
  const bl = el('filter', { id: `${uid}ab`, x: '-50%', y: '-50%', width: '200%', height: '200%' }, d);
  el('feGaussianBlur', { stdDeviation: 6 }, bl);
  el('rect', { width: W, height: H, fill: '#1B120C' }, svg);
  const ST = 3, R = rng(41), stems: Stem[] = [];
  function bound(x: number, y: number, th: number, ix: number, iy: number): number {
    const dx = Math.cos(th), dy = Math.sin(th);
    let tx = 1e9, ty = 1e9;
    if (dx > 1e-6) tx = (W - ix - x) / dx; else if (dx < -1e-6) tx = (ix - x) / dx;
    if (dy > 1e-6) ty = (H - iy - y) / dy; else if (dy < -1e-6) ty = (iy - y) / dy;
    return Math.max(0, Math.min(tx, ty));
  }
  function walk(x: number, y: number, th: number, L: number, wa: number): number[][] {
    const p = [[x, y]];
    let dd = 0, h = th;
    for (let i = 0; i < Math.ceil(L / ST); i++) {
      dd = dd * 0.86 + (R() - 0.5) * wa;
      h += dd;
      h += (th - h) * 0.05;
      x += Math.cos(h) * ST;
      y += Math.sin(h) * ST;
      p.push([x, y]);
    }
    return p;
  }
  [-10, 18, 47, 96, 131, 160, 189, 214, 262, 300, 334].forEach((a) => {
    const th = (a + (R() - 0.5) * 12) * Math.PI / 180;
    const L = bound(CX, CY, th, 8 + R() * 10, 6 + R() * 6) * (0.9 + R() * 0.1);
    stems.push({ pts: walk(CX, CY, th, L, 0.075), L, par: -1, join: 0, lvl: 1, ratio: 1 });
  });
  function br(f: number, t: number, lvl: number, lo: number, hi: number): void {
    for (let i = f; i < t; i++) {
      const p = stems[i], nb = lvl === 2 ? 2 + Math.floor(R() * 2) : 1;
      for (let b = 0; b < nb; b++) {
        const fr = lo + R() * (hi - lo), idx = Math.min(p.pts.length - 2, Math.max(1, Math.floor(p.L * fr / ST)));
        const pt = p.pts[idx], nx = p.pts[idx + 1], ph = Math.atan2(nx[1] - pt[1], nx[0] - pt[0]);
        const th = ph + (R() < 0.5 ? -1 : 1) * (25 + R() * 35) * Math.PI / 180;
        const L = Math.min(p.L * (0.35 + R() * 0.25), bound(pt[0], pt[1], th, 4, 4) - 2);
        if (L < 10) continue;
        stems.push({ pts: walk(pt[0], pt[1], th, L, 0.11), L, par: i, join: idx * ST, lvl, ratio: 0.55 + R() * 0.25 });
      }
    }
  }
  const n1 = stems.length; br(0, n1, 2, 0.5, 0.92);
  const n2 = stems.length; br(n1, n2, 3, 0.3, 0.8);
  const g = el('g', {}, svg);
  const paths = [1, 2, 3].map((l) => el('path', { fill: '#8C6B49', 'fill-opacity': [0, 0.85, 0.65, 0.45][l] }, g));
  el('ellipse', { cx: CX, cy: CY, rx: 50, ry: 20, fill: '#1B120C', filter: `url(#${uid}ab)` }, svg);   // the root hides behind the name, as it hides behind the page
  const nm = word(svg, 'Arbor', { fill: '#EFE4CB', 'font-family': F_ARBOR, 'font-size': 40 });
  function D(p: number): string[] {
    const e = Math.pow(clamp(p), 0.5), gg: number[] = [], bw: number[] = [], out = ['', '', '', ''];
    const wAt = (i: number, s: number) => (gg[i] <= 0 || s >= gg[i]) ? 0 : bw[i] * Math.pow(1 - s / gg[i], stems[i].par < 0 ? 1.3 : 1.6);
    stems.forEach((s, i) => {
      if (s.par < 0) { gg[i] = s.L * e; bw[i] = 3.4; }
      else {
        const gp = gg[s.par], P = stems[s.par];
        gg[i] = gp > s.join ? s.L * Math.min(1, (gp - s.join) / Math.max(1, P.L - s.join)) : 0;
        bw[i] = Math.min(1.6, wAt(s.par, s.join) * s.ratio);
      }
      if (gg[i] < ST * 1.5) return;
      const m = Math.min(s.pts.length - 1, Math.floor(gg[i] / ST)), A: string[] = [], B: string[] = [];
      for (let k = 0; k <= m; k++) {
        const a = s.pts[Math.max(0, k - 1)], b = s.pts[Math.min(m, k + 1)], nx = -(b[1] - a[1]), ny = b[0] - a[0], n = Math.hypot(nx, ny) || 1;
        const w = Math.max(0.18, wAt(i, k * ST)) / 2, q = s.pts[k];
        A.push((q[0] + nx / n * w).toFixed(1) + ' ' + (q[1] + ny / n * w).toFixed(1));
        B.push((q[0] - nx / n * w).toFixed(1) + ' ' + (q[1] - ny / n * w).toFixed(1));
      }
      out[s.lvl] += 'M' + A.join('L') + 'L' + B.reverse().join('L') + 'Z';
    });
    return out;
  }
  return (t) => {
    const p = clamp(t / 2600), dd = D(p);
    paths.forEach((ph, i) => ph.setAttribute('d', dd[i + 1]));
    const f = t < 2600 ? 0 : t < 3000 ? ease((t - 2600) / 400) : t < 4000 ? 1 - ease((t - 3000) / 1000) : 0;
    const c = f > 0 ? `rgb(${Math.round(lerp(140, 255, f))},${Math.round(lerp(107, 152, f))},${Math.round(lerp(73, 0, f))})` : '#8C6B49';
    paths.forEach((ph) => ph.setAttribute('fill', c));
    nm.setAttribute('fill', f > 0 ? `rgb(${Math.round(lerp(239, 255, f))},${Math.round(lerp(228, 152, f))},${Math.round(lerp(203, 0, f))})` : '#EFE4CB');
    g.setAttribute('opacity', String(t < 4600 ? 1 : 1 - ease((t - 4600) / 600)));
  };
}

// ---------- MACHINA: the Run IS the name, set like the Machina WRIZ[] wordmark (Plex Sans caps, wide tracking, cool), letters solid.
// A brass underline steps letter by letter under the word; the letters behind it fill steel. At the goal the word settles cool white and the underline stays under the last A. No brass fill. ----------
function machina(svg: SVGSVGElement, uid: string): Paint {
  el('rect', { width: W, height: H, fill: '#0A0B0E' }, svg);
  const FS = 27, BASE = CY + FS * 0.36;
  const A = { 'font-family': F_MACHINA, 'font-weight': 500, 'font-size': FS, 'letter-spacing': '3.8', 'text-anchor': 'start' };
  const base = el('text', { y: BASE, fill: '#343A46', ...A }, svg) as SVGTextElement; base.textContent = 'MACHINA';
  const d = el('defs', {}, svg), cp = el('clipPath', { id: `${uid}mrun` }, d), cr = el('rect', { x: 0, y: 0, width: 0, height: H }, cp);
  const top = el('text', { y: BASE, fill: '#7FA0BC', 'clip-path': `url(#${uid}mrun)`, ...A }, svg) as SVGTextElement; top.textContent = 'MACHINA';
  const ul = el('rect', { y: BASE + 4, height: 2.4, fill: '#FF9800' }, svg);
  let L: { x0: number; tot: number; ch: number[][] } | null = null;
  function lay(): void {
    const tot = top.getComputedTextLength() - 3.8, x0 = CX - tot / 2;
    base.setAttribute('x', String(x0)); top.setAttribute('x', String(x0));
    const ch: number[][] = [];
    for (let i = 0; i < 7; i++) { const e = top.getExtentOfChar(i); ch.push([e.x, e.width - 3.8]); }
    L = { x0, tot, ch };
  }
  return (t) => {
    if (!L || L.tot < 20) lay();
    const m = L!;
    const p = clamp((t - 200) / 3000), goal = p >= 1, i = Math.min(6, Math.floor(p * 7));
    const c = m.ch[i];
    cr.setAttribute('x', String(m.x0 - 2));
    cr.setAttribute('width', String(goal ? m.tot + 4 : c[0] - m.x0 + 1));
    top.setAttribute('fill', goal ? '#E6E9F1' : '#7FA0BC');
    ul.setAttribute('x', String(c[0]));
    ul.setAttribute('width', String(c[1]));
  };
}

// ---------- FLUX: the name glitches: letters flip to code, the picture splits and tears, then it resolves (brass for a moment at the goal) ----------
function flux(svg: SVGSVGElement, uid: string): Paint {
  el('rect', { width: W, height: H, fill: FX.ground }, svg);
  const dots = el('g', { opacity: 0.5 }, svg);
  for (let x = 10; x < W; x += 10) for (let y = 10; y < H; y += 10) el('rect', { x, y, width: 0.8, height: 0.8, fill: '#123038' }, dots);
  const A = { 'font-family': FX_HEAD, 'font-weight': 700, 'font-size': 50, 'letter-spacing': '7' };
  const red = word(svg, 'FLUX', { fill: '#FF3B5C', opacity: 0, ...A }), cy = word(svg, 'FLUX', { fill: FX.cyan, opacity: 0, ...A });
  const d = el('defs', {}, svg), top = el('clipPath', { id: `${uid}ftop` }, d);
  el('rect', { x: 0, y: 0, width: W, height: CY - 2 }, top);
  const bot = el('clipPath', { id: `${uid}fbot` }, d);
  el('rect', { x: 0, y: CY - 2, width: W, height: H }, bot);
  const gT = el('g', { 'clip-path': `url(#${uid}ftop)` }, svg), gB = el('g', { 'clip-path': `url(#${uid}fbot)` }, svg);
  const wT = word(gT, 'FLUX', { fill: FX.ink, ...A }), wB = word(gB, 'FLUX', { fill: FX.ink, ...A });
  const scan = el('rect', { x: 0, y: 0, width: W, height: 3, fill: FX.ink, opacity: 0 }, svg);
  const set = (s: string) => { wT.textContent = s; wB.textContent = s; };
  return (t) => {
    let s = 'FLUX', split = 0, tear = 0, col: string = FX.ink, sc = 0, sy = 0;
    if (t > 500 && t < 620) s = 'F|UX';                         // one letter flips
    if (t > 1100 && t < 1240) split = 2.2;                       // the colour split, once
    if (t > 1700 && t < 1790) { tear = 9; s = 'FL%X'; }          // the picture tears sideways
    if (t > 2300 && t < 2400) s = '/L<#';                        // all four go to code
    if (t > 2400 && t < 2480) s = 'F1UX';
    if (t > 3000 && t < 3500) { sc = 0.5; sy = lerp(10, H - 10, (t - 3000) / 500); }   // a scanline wipes down: it resolves
    if (t >= 3500 && t < 4600) { const k = t < 3800 ? ease((t - 3500) / 300) : t < 4300 ? 1 : 1 - ease((t - 4300) / 300); col = k > 0.5 ? FX.brass : FX.ink; }   // the goal: brass, once
    set(s);
    wT.setAttribute('fill', col); wB.setAttribute('fill', col);
    red.setAttribute('opacity', split ? '0.7' : '0'); cy.setAttribute('opacity', split ? '0.7' : '0');
    red.setAttribute('x', String(CX - split)); cy.setAttribute('x', String(CX + split));
    wT.setAttribute('x', String(CX + tear));
    scan.setAttribute('opacity', String(sc)); scan.setAttribute('y', String(sy));
  };
}

// ---------- NOMAD: the land by night as it is drawn now (nomad/Plate.tsx, NomadLand: the same shapes and colors), the name on it; the stars of one figure come on over the horizon, its lines flash once and stay ----------
const BIRD: { stars: [number, number][]; edges: [number, number][] } = {   // the library's own (nomad/figures.ts, "bird")
  stars: [[0.02, 0.28], [0.18, 0.2], [0.34, 0.34], [0.48, 0.52], [0.62, 0.34], [0.8, 0.2], [0.98, 0.28], [0.48, 0.7], [0.4, 0.88]],
  edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [3, 7], [7, 8]],
};
function nomad(svg: SVGSVGElement, uid: string): Paint {
  const d = el('defs', {}, svg);
  const fade = (n: string, down: boolean, stops: [number, string][]) => { const g = el('linearGradient', { id: `${uid}n${n}`, x1: 0, y1: 0, x2: down ? 0 : 1, y2: 1 }, d); for (const [o, k] of stops) el('stop', { offset: o, 'stop-color': k }, g); return `url(#${uid}n${n})`; };
  const land = el('g', { transform: `translate(0 ${H - W}) scale(${W / 120})` }, svg);   // drawn in a square of 120 that stands on the tile's foot
  el('rect', { width: 120, height: 80, fill: fade('sky', true, [[0.3, '#140607'], [0.7, '#2A0A0A'], [1, '#B54D25']]) }, land);
  const R = rng(7);
  for (let i = 0; i < 26; i++) el('circle', { cx: 4 + R() * 112, cy: 37 + R() * 35, r: 0.22 + R() * 0.3, fill: '#F3EAD9', opacity: 0.2 + R() * 0.3 }, land);
  el('rect', { y: 78, width: 120, height: 42, fill: fade('flat', true, [[0, '#4A170F'], [1, '#2A0C08']]) }, land);
  el('path', { d: 'M0 79.500C14 75.500 24 76 36 78.500C52 76 60 77.500 70 78.500C86 74.500 100 76 120 78.500V86C90 81.500 40 82 0 86Z', fill: '#2B0D09' }, land);
  el('path', { d: 'M64 120C70 106 88 93 120 84V120Z', fill: fade('side', false, [[0, '#2E0E09'], [1, '#1C0706']]) }, land);
  el('path', { d: 'M0 93C10 84 21 82 30 85C34 87 33 92 30 97C26 104 36 112 58 120H0Z', fill: fade('lit', false, [[0, '#7A2B17'], [1, '#3A120B']]) }, land);
  el('path', { d: 'M30 85C34 87 33 92 30 97C26 104 36 112 58 120H84C64 114 46 104 40 95C37 90 34 86.500 30 85Z', fill: fade('shade', false, [[0, '#210906'], [1, '#2A0C08']]) }, land);
  const at = BIRD.stars.map(([x, y]) => [CX - 48 + x * 96, 4 + y * 66]);
  const lines = BIRD.edges.map(([a, b]) => el('line', { x1: at[a]![0]!, y1: at[a]![1]!, x2: at[b]![0]!, y2: at[b]![1]!, stroke: '#F3EAD9', 'stroke-width': 1, 'stroke-linecap': 'round', opacity: 0 }, svg));
  const stars = at.map(([x, y], i) => el('circle', { cx: x!, cy: y!, r: i % 3 ? 1.5 : 2, fill: '#FFF6E4', opacity: 0 }, svg));
  word(svg, 'nomad', { y: 113, fill: '#F0E9D6', 'font-family': F_NOMAD, 'font-weight': 600, 'font-size': 29, 'letter-spacing': '.3' });   // (in small letters, as its tile in Themes)
  return (t) => {
    stars.forEach((s, i) => { const k = ease(clamp((t - 200 - i * 260) / 320)), lit = t > 2850 && t < 3900; s.setAttribute('opacity', String(k)); (s as SVGElement).style.filter = lit ? 'drop-shadow(0 0 3px rgba(255,246,228,.8))' : 'none'; });
    // drawn in one second as the last star comes on, bright once, then quiet
    lines.forEach((l, i) => { const on = ease(clamp((t - 2700 - i * 60) / 300)), flash = t < 3100 ? 0 : t < 3300 ? (t - 3100) / 200 : clamp(1 - (t - 3300) / 700); l.setAttribute('opacity', String(on * (0.42 + 0.58 * flash))); });
  };
}

// ---------- FUGUE: two slashes only. Under the pointer they part, the name shows between them, and the glow builds behind toward the goal ----------
function fugue(svg: SVGSVGElement, uid: string): Paint {
  const d = el('defs', {}, svg), rg = el('radialGradient', { id: `${uid}fglow` }, d);
  el('stop', { offset: 0, 'stop-color': '#FFFFFF' }, rg);
  el('stop', { offset: 0.55, 'stop-color': '#FFFDF8', 'stop-opacity': 0.8 }, rg);
  el('stop', { offset: 1, 'stop-color': '#F4F1EA', 'stop-opacity': 0 }, rg);
  el('rect', { width: W, height: H, fill: '#E4E0D6' }, svg);
  const glow = el('ellipse', { cx: CX, cy: CY, rx: 30, ry: 24, fill: `url(#${uid}fglow)`, opacity: 0 }, svg);
  const sl = [0, 1].map(() => el('line', { x1: 0, y1: 0, x2: 0, y2: 0, stroke: '#2E3A4A', 'stroke-width': 2.4, 'stroke-linecap': 'square' }, svg));
  const nm = word(svg, 'FUGUE', { fill: '#2E3A4A', 'font-family': F_NOMAD, 'font-weight': 500, 'font-size': 24, 'letter-spacing': '6', opacity: 0 });
  const slash = (ln: SVGElement, x: number) => { ln.setAttribute('x1', String(x - 7)); ln.setAttribute('y1', String(CY + 14)); ln.setAttribute('x2', String(x + 7)); ln.setAttribute('y2', String(CY - 14)); };
  return (t) => {
    const o = ease(clamp((t - 150) / 650));      // they part
    slash(sl[0], CX - 6 - o * 58); slash(sl[1], CX + 6 + o * 58);
    nm.setAttribute('opacity', String(ease(clamp((t - 500) / 500)))); nm.setAttribute('letter-spacing', String(lerp(1, 6, o)));
    const p = clamp((t - 900) / 2600);
    glow.setAttribute('opacity', String(p)); glow.setAttribute('rx', String(30 + p * 80)); glow.setAttribute('ry', String(24 + p * 54));
  };
}

export const ART: Record<TileId, (svg: SVGSVGElement, uid: string) => Paint> = { plateau: arbor, machina, flux, nomad, volant: fugue };
