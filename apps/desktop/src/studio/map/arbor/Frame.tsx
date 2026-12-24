// ARBOR'S MAP: THE LIVE PIECES OVER ITS PICTURE (VISUAL-B; Fable, Dec 23, 8:04 pm: "Border, rose and title frame: yours, as live pieces, so they are sharp at every size and speak to a reader of the screen.
// The title is the Board's own name."). The border is marked off as an old map's is and counts nothing, so it says no numbers. Drawn from the Wrizors' own drawing script (arbormap.py: degrees, rose,
// cartouche). Lies over the look's picture at the same size; takes no press, so her places and ink under or over it work as before.
import { useId, useMemo } from 'react';
import { linesOf } from '../../land/lines';
import type { Land } from '../../land/land';
import { windowOf } from '../ground';
import { ARBOR_FRAME_2D, ARBOR_FRAME_3D, ARBOR_FRAME_PAGE, type FrameColours } from './colours';
import { ARBOR_MARGIN, ROSE_R, arborRose, arborTitle, type Box } from './spots';

export interface ArborFrameProps {
  land: Land;
  /** as the picture is laid on the sheet */
  width: number; height: number;
  /** the Board's own name; no name, no title's frame */
  name?: string;
  view?: '3d';
  page?: boolean;
  /** boxes her names and places take, in the same points: the title's frame stands clear of them */
  keep?: Box[];
}

type Pt = readonly [number, number];
const f = (v: number): string => v.toFixed(1);
const poly = (p: Pt[], close = false): string => `M${p.map((q) => `${f(q[0])} ${f(q[1])}`).join('L')}${close ? 'Z' : ''}`;

// ---- the border ----
function Border({ w, h, u, k, P }: { w: number; h: number; u: number; k: number; P: FrameColours }) {
  const e = Math.round(ARBOR_MARGIN * u), a = e - 14 * u, b = e - 6 * u, q = 40 * k;
  let bar = '', tick = '';
  for (const horiz of [true, false]) {
    const long = horiz ? w : h, far = horiz ? h : w, n = Math.max(2, Math.round((long - 2 * b) / q)), st = (long - 2 * b) / n;
    for (let i = 0; i < n; i += 1) {
      const p0 = b + i * st;
      if (i % 2 === 0) for (const z of [a, far - b]) bar += horiz ? `M${f(p0)} ${f(z + 1.6 * u)}h${f(st)}v${f(4.8 * u)}h${f(-st)}z` : `M${f(z + 1.6 * u)} ${f(p0)}v${f(st)}h${f(4.8 * u)}v${f(-st)}z`;
      for (let j = 0; j < 4; j += 1) {
        const t = p0 + (st * j) / 4, l = (j === 0 ? 5 : 3) * u;
        tick += horiz ? `M${f(t)} ${f(a - l)}v${f(l)}M${f(t)} ${f(far - a)}v${f(l)}` : `M${f(a - l)} ${f(t)}h${f(l)}M${f(far - a)} ${f(t)}h${f(l)}`;
      }
    }
  }
  const box = (d: number, width: number) => <rect x={d} y={d} width={w - 2 * d} height={h - 2 * d} fill="none" stroke={P.ink} strokeWidth={width * u} />;
  return (
    <g aria-hidden="true" style={{ mixBlendMode: 'multiply' }}>
      <path d={bar} fill={P.ink} />
      <path d={tick} stroke={P.ink} strokeWidth={0.8 * u} fill="none" />
      {box(a - 5 * u, 0.9)}{box(a, 1)}{box(b, 1)}
      {[a, w - b].flatMap((x) => [a, h - b].map((y) => <rect key={`${x} ${y}`} x={x} y={y} width={b - a} height={b - a} fill={P.cream} stroke={P.ink} strokeWidth={u} />))}
      <rect x={e - 1.4 * u} y={e - 1.4 * u} width={w - 2 * e + 2.8 * u} height={h - 2 * e + 2.8 * u} fill="none" stroke={P.ink} strokeWidth={2.4 * u} />
    </g>
  );
}

// ---- the compass rose: four long points, four short, eight finer; north has its lily ----
function Rose({ cx, cy, u, P }: { cx: number; cy: number; u: number; P: FrameColours }) {
  const R = ROSE_R * u, pt = (a: number, r: number): Pt => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  let ticks = '';
  for (let i = 0; i < 72; i += 1) { const a = (i * Math.PI) / 36; ticks += `M${f(pt(a, R * (i % 2 ? 0.9 : 0.87))[0])} ${f(pt(a, R * (i % 2 ? 0.9 : 0.87))[1])}L${f(pt(a, R * 0.98)[0])} ${f(pt(a, R * 0.98)[1])}`; }
  const star = (n: number, off: number, long: number, wide: number, dark: string, light: string, sw: number) => Array.from({ length: n }, (_, i) => {
    const a = off + (i * 2 * Math.PI) / n, tip = pt(a, long), l = pt(a - (Math.PI / n) * 0.98, wide), r = pt(a + (Math.PI / n) * 0.98, wide);
    return (
      <g key={i} stroke={P.ink} strokeWidth={sw * u} strokeLinejoin="round">
        <path d={poly([[cx, cy], l, tip], true)} fill={light} />
        <path d={poly([[cx, cy], r, tip], true)} fill={dark} />
      </g>
    );
  });
  const y = cy - R * 1.1, v = R * 0.26;
  return (
    <g aria-hidden="true">
      <circle cx={cx} cy={cy} r={R * 0.98} fill={P.cream} fillOpacity={0.62} />
      {[[0.98, 1.1], [0.86, 0.7], [0.6, 0.6], [0.565, 0.5]].map(([r, width]) => <circle key={r} cx={cx} cy={cy} r={R * r} fill="none" stroke={P.ink} strokeWidth={width * u} />)}
      <path d={ticks} stroke={P.ink} strokeWidth={0.7 * u} />
      {star(8, Math.PI / 8, R * 0.56, R * 0.19, P.gold, P.cream, 0.7)}
      {star(4, Math.PI / 4, R * 0.8, R * 0.17, P.green, P.cream, 0.8)}
      {star(4, 0, R * 1.06, R * 0.155, P.red, P.cream, 0.9)}
      <circle cx={cx} cy={cy} r={R * 0.075} fill={P.cream} stroke={P.ink} strokeWidth={0.9 * u} />
      <path d={`M${f(cx)} ${f(y - v * 1.35)}c${f(v * 0.34)} ${f(v * 0.42)} ${f(v * 0.32)} ${f(v * 0.72)} 0 ${f(v * 1.18)}c${f(-v * 0.32)} ${f(-v * 0.46)} ${f(-v * 0.34)} ${f(-v * 0.76)} 0 ${f(-v * 1.18)}Z`} fill={P.ink} />
      {[1, -1].map((s) => <path key={s} d={`M${f(cx + s * v * 0.1)} ${f(y - v * 0.22)}c${f(s * v * 0.12)} ${f(-v * 0.4)} ${f(s * v * 0.52)} ${f(-v * 0.8)} ${f(s * v * 0.74)} ${f(-v * 0.42)}c${f(s * v * 0.1)} ${f(v * 0.22)} ${f(-s * v * 0.16)} ${f(v * 0.36)} ${f(-s * v * 0.28)} ${f(v * 0.16)}`} fill="none" stroke={P.ink} strokeWidth={1.5 * u} strokeLinecap="round" />)}
      <path d={`M${f(cx - v * 0.42)} ${f(y - v * 0.16)}h${f(v * 0.84)}`} stroke={P.ink} strokeWidth={1.3 * u} />
    </g>
  );
}

// ---- the title's frame: an engraved strap with four curls, a palmette over it and a drop under it ----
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
function strapwork(w: number, h: number, u: number): { d: string; width: number; faint?: boolean }[] {
  const out: { d: string; width: number; faint?: boolean }[] = [];
  const put = (p: Pt[], width: number, faint = false) => out.push({ d: [1, -1].map((sx) => poly(p.map((q) => [sx * q[0], q[1]] as const))).join(''), width: width * u, faint });
  for (const sy of [-1, 1]) {
    const y0 = sy * (h + 6 * u), x0 = w + 6 * u;
    put(bez([9 * u, y0], [w * 0.45, y0 + sy * u], [w * 0.7, y0 + sy * 7 * u], [w - 4 * u, y0 + sy * 5.5 * u]), 1.25);
    put(volute(w - 3 * u, y0 - sy * u, 6.6 * u, (sy * Math.PI) / 2, 1.55, -sy), 1.15);
    put(bez([9 * u, y0 + sy * 4 * u], [w * 0.4, y0 + sy * 5.4 * u], [w * 0.66, y0 + sy * 11.5 * u], [w - 1.5 * u, y0 + sy * 5.6 * u]), 0.7, true);
    put(bez([x0, 0], [x0 + u, sy * h * 0.34], [x0 + 8 * u, sy * h * 0.5], [x0 + 6 * u, sy * (h - 6 * u)]), 1.25);
    put(volute(x0 - 0.5 * u, sy * (h - 5.5 * u), 6.4 * u, 0, 1.55, sy), 1.15);
    put(bez([x0 + 4 * u, 0], [x0 + 5.4 * u, sy * h * 0.3], [x0 + 12.5 * u, sy * h * 0.46], [x0 + 6.2 * u, sy * (h - 4.5 * u)]), 0.7, true);
    for (let i = 0; i < 15; i += 1) { const t = i / 14, x = w * (0.22 + 0.6 * t), y = y0 + sy * (1.1 + 4.9 * t ** 1.5) * u; put([[x, y], [x + 1.4 * u, y + sy * (3.4 - 1.2 * t) * u]], 0.5, true); }
    for (let i = 0; i < 6; i += 1) { const t = i / 5, y = sy * h * (0.18 + 0.56 * t), x = x0 + (1.8 + 4.6 * t ** 1.4) * u; put([[x, y], [x + 3.6 * u, y + sy * 1.4 * u]], 0.45, true); }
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

function Title({ cx, cy, hw, u, P, name, size, shadowId }: { cx: number; cy: number; hw: number; u: number; P: FrameColours; name: string; size: number; shadowId: string }) {
  const h = 27 * u, c = 9 * u, outline = panel(hw, h, c, 0);
  const lines = useMemo(() => strapwork(hw, h, u), [hw, h, u]);
  return (
    <g transform={`translate(${f(cx)} ${f(cy)})`}>
      <g aria-hidden="true">
        {P.shadow > 0 && (
          <>
            <filter id={shadowId} x="-20%" y="-40%" width="140%" height="190%"><feGaussianBlur stdDeviation={3.2 * u} /></filter>
            <path d={outline} transform={`translate(${f(3 * u)} ${f(3 * u)})`} fill="#140A04" fillOpacity={P.shadow} filter={`url(#${shadowId})`} />
          </>
        )}
        <path d={outline} fill={P.paper} />
        <g stroke={P.ink} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={outline} strokeWidth={1.25 * u} />
          <path d={panel(hw, h, c, 3.2 * u)} strokeWidth={0.55 * u} />
          {lines.map((l, i) => <path key={i} d={l.d} strokeWidth={l.width} strokeOpacity={l.faint ? 0.85 : 1} />)}
        </g>
      </g>
      <text x={0} y={size * 0.34} textAnchor="middle" fontFamily="'EB Garamond Variable', Georgia, serif" fontWeight={600} fontSize={size} letterSpacing={size * 0.095} fill={P.word} style={{ textTransform: 'uppercase' }}>{name}</text>
    </g>
  );
}

/** how wide her name runs in capitals at a size: a fair estimate, so the frame can be sized before anything is laid out */
const runs = (name: string, size: number): number => [...name].length * size * 0.77;

export function ArborFrame({ land, width, height, name = '', view, page, keep }: ArborFrameProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, ''), P = page ? ARBOR_FRAME_PAGE : view === '3d' ? ARBOR_FRAME_3D : ARBOR_FRAME_2D;
  const win = windowOf(width, height), u = win.k / 1.012;
  const lines = useMemo(() => linesOf(land), [land]);
  // the frame grows with her name, to a third of the sheet; past that the letters shrink, and past that the name is cut short
  let size = 22 * u, shown = name.trim();
  const room = Math.max(196 * u, width / 3);
  if (runs(shown, size) > room) size = Math.max(14 * u, room / ([...shown].length * 0.77));
  if (runs(shown, size) > room) shown = `${[...shown].slice(0, Math.floor(room / (size * 0.77)) - 1).join('').trimEnd()}…`;
  const hw = Math.max(112 * u, runs(shown, size) / 2 + 14 * u);
  const rose = arborRose(lines, win);
  const title = shown ? arborTitle(land, lines, win, rose, hw / u + 16, keep) : null;
  return (
    <svg className="wz-arbor-frame" width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
      <Border w={width} h={height} u={u} k={win.k} P={P} />
      <Rose cx={rose.x} cy={rose.y} u={u} P={P} />
      {title && <Title cx={title.x} cy={title.y} hw={hw} u={u} P={P} name={shown} size={size} shadowId={`wzarbor${id}`} />}
    </svg>
  );
}
