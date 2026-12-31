// THE TABLE ITSELF, IN EACH LOOK (Fable, Dec 30). Nick has asked for a place, not a list: a workshop sits round a table, so the circle is drawn from above, with this round's pages lying on it.
//   Arbor    a table cut from a tree
//   Nomad    a camp from above: a ring of stones, the fire by night, its ash by day
//   Flux     a hub, and a beam to every page; one is lit
//   Machina  a plain ring, and the week as a dial with the day the round closes
//   Fugue    one line in a ring, open toward the page that waits for her; whole when none does
// Drawn once for the size it is given. Nothing in it moves, and nothing in it is a number of anybody.
import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { ringOf, type Place } from './seats';

export interface TableArtProps { w: number; h: number; places: Place[]; /** which places have something lying on them */ laid: boolean[]; /** the place that is lit, or -1 */ lit: number; night: boolean; /** 0 = Sunday; null keeps no rounds */ day: number | null }
const seeded = (seed: number): (() => number) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

export function Trunk({ w, h }: TableArtProps): ReactNode {
  const R = Math.min(w, h) * 0.485, cx = w / 2, cy = h / 2;
  const { rings, bark, cracks } = useMemo(() => {
    const next = seeded(4711), out = (k: number): string => { let d = ''; for (let i = 0; i <= 120; i += 1) { const a = (i / 120) * Math.PI * 2, q = R * k * (1 + k * (0.026 * Math.sin(a * 2 + 0.7) + 0.02 * Math.sin(a * 3 - 1.2) + 0.007 * Math.sin(a * 9 + 2) + 0.004 * Math.sin(a * 17))); d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * q - R * 0.05 * (1 - k)).toFixed(1)} ${(cy + Math.sin(a) * q + R * 0.03 * (1 - k)).toFixed(1)}`; } return `${d}Z`; };
    const rings: { d: string; t: number; k: number }[] = []; for (let k = 0.02; k < 0.955; k += 0.009 + 0.017 * next() * (0.6 + 0.4 * Math.sin(k * 21))) rings.push({ d: out(k), t: 0.5 + 1.1 * next() ** 2, k });
    const cracks = [0.6, 2.3, 4.25].map((a, i) => { const f = 0.05 + 0.03 * i, t = 0.52 + 0.2 * next(), px = (r: number, b: number): string => `${(cx + Math.cos(b) * R * r - R * 0.05 * (1 - r)).toFixed(1)} ${(cy + Math.sin(b) * R * r + R * 0.03 * (1 - r)).toFixed(1)}`; return `M${px(f, a)}Q${px((f + t) / 2, a + 0.02)} ${px(t, a + 0.012)}Q${px((f + t) / 2, a - 0.012)} ${px(f, a)}Z`; });
    return { rings, bark: out(1), cracks };
  }, [R, cx, cy]);
  return (
    <svg className="wz-table-art is-trunk" width={w} height={h} aria-hidden="true">
      <defs>
        <radialGradient id="wz-trunk-wood" cx=".47" cy=".52" r=".54"><stop offset="0" className="is-heart" /><stop offset=".62" className="is-mid" /><stop offset=".84" className="is-sap" /><stop offset="1" className="is-rim" /></radialGradient>
        <linearGradient id="wz-trunk-light" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".26" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#1b0d02" stopOpacity=".2" /></linearGradient>
      </defs>
      <path className="is-bark" d={bark} fill="url(#wz-trunk-wood)" />
      {rings.map((q, i) => <path key={i} className="is-ring" d={q.d} style={{ strokeWidth: q.t, opacity: 0.2 + 0.34 * (q.t / 1.6) }} />)}
      {cracks.map((d, i) => <path key={i} className="is-crack" d={d} />)}
      <path d={bark} fill="url(#wz-trunk-light)" />
    </svg>
  );
}

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t, smooth = (t: number): number => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };
function noiseOf(seed: number): (x: number, y: number) => number {
  const at = (x: number, y: number): number => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + seed; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  return (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j); return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), v); };
}
/** The camp, painted once: the sand with its ripples, the ring of stones, and the light that comes out between them. */
function paintCamp(c: HTMLCanvasElement, w: number, h: number, night: boolean): void {
  const k = Math.min(2, Math.max(1, window.devicePixelRatio || 1)), g = c.getContext('2d'); if (!g || w < 10 || h < 10) return;
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  const cx = w / 2, cy = h / 2, ring = ringOf(w, h), next = seeded(90210), big = noiseOf(3), low = noiseOf(11);
  const stones = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 + (next() - 0.5) * 0.16, r = ring * (0.97 + next() * 0.1), s = ring * (0.2 + next() * 0.1); return { a, r, s, x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, turn: next() * 6, long: 1.05 + next() * 0.4, seed: next() * 100 }; });
  const step = 2, W = Math.ceil(w / step) + 1, H = Math.ceil(h / step) + 1, land = document.createElement('canvas'); land.width = W; land.height = H;
  const lg = land.getContext('2d')!, px = lg.createImageData(W, H), D = px.data, far = Math.min(w, h) * 0.5;
  for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) {
    const x = i * step, y = j * step, dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx);
    const warp = big(x / 150, y / 150) * 3.4 + big(x / 46, y / 46) * 0.5, wave = Math.sin((x * 0.32 + y * 0.95) / 8.6 + warp * 4.2), rip = wave > 0 ? wave ** 1.6 : -((-wave) ** 0.8) * 0.55, grain = low(x * 0.9, y * 0.9) - 0.5, slow = big(x / 230 + 9, y / 230) - 0.5;
    const calm = smooth((d - ring * 1.1) / (ring * 1.5)), body = 1 + calm * rip * 0.05 + grain * 0.05 + slow * 0.13, o = (j * W + i) * 4;
    if (night) {
      let shade = 1; if (d > ring) for (const s of stones) { let q = Math.abs(a - s.a); if (q > Math.PI) q = Math.abs(q - Math.PI * 2); const half = Math.asin(Math.min(0.9, (s.s * 0.92) / s.r)); if (q < half * 1.5) shade *= 1 - 0.8 * smooth((half * 1.5 - q) / (half * 0.8)) * (1 - smooth((d - ring * 1.5) / (ring * 2.1))); }
      const lit = (1.3 / (1 + (d / (ring * 1.9)) ** 2)) * shade + 0.1 * Math.exp(-((d / far) ** 2)), edge = 1 - 0.75 * smooth((d - far * 0.35) / (far * 1.15));
      D[o] = Math.min(255, (46 * edge + 238 * lit) * body); D[o + 1] = Math.min(255, (22 * edge + 132 * lit) * body); D[o + 2] = Math.min(255, (18 * edge + 56 * lit) * body);
    } else {
      const sun = 1 + 0.05 * (-(dx + dy) / (w + h)); D[o] = Math.min(255, 243 * body * sun); D[o + 1] = Math.min(255, 215 * body * sun); D[o + 2] = Math.min(255, 174 * body * sun);
    }
    D[o + 3] = 255;
  }
  lg.putImageData(px, 0, 0); g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(land, 0, 0, W * step, H * step);
  const spot = (x: number, y: number, r: number, stops: [number, string][]): void => { const q = g.createRadialGradient(x, y, 0, x, y, r); for (const [at, col] of stops) q.addColorStop(at, col); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  if (!night) spot(cx, cy, ring * 0.95, [[0, 'rgba(92,84,76,.78)'], [0.55, 'rgba(120,110,98,.5)'], [1, 'rgba(150,134,108,0)']]); else spot(cx, cy, ring * 0.95, [[0, 'rgba(120,40,10,.85)'], [0.7, 'rgba(70,22,8,.6)'], [1, 'rgba(40,14,8,0)']]);
  for (const s of stones) {
    const pts = Array.from({ length: 11 }, (_, i) => { const t = (i / 11) * Math.PI * 2, q = s.s * (0.86 + 0.22 * low(s.seed + i * 1.7, 3)); return [s.x + Math.cos(t + s.turn) * q * s.long, s.y + Math.sin(t + s.turn) * q] as const; }), shape = (ox = 0, oy = 0): void => { g.beginPath(); pts.forEach(([x, y], i) => { const n = pts[(i + 1) % pts.length]!, mx = (x + n[0]) / 2 + ox, my = (y + n[1]) / 2 + oy; if (!i) { const p = pts[pts.length - 1]!; g.moveTo((p[0] + x) / 2 + ox, (p[1] + y) / 2 + oy); } g.quadraticCurveTo(x + ox, y + oy, mx, my); }); g.closePath(); };
    if (!night) { g.fillStyle = 'rgba(70,46,22,.3)'; g.filter = 'blur(2px)'; shape(s.s * 0.34, s.s * 0.4); g.fill(); g.filter = 'none'; }
    const ix = Math.cos(s.a), iy = Math.sin(s.a), q = night ? g.createLinearGradient(s.x - ix * s.s, s.y - iy * s.s, s.x + ix * s.s, s.y + iy * s.s) : g.createLinearGradient(s.x - s.s, s.y - s.s, s.x + s.s, s.y + s.s);
    for (const [at, col] of (night ? [[0, '#F0A55C'], [0.3, '#9A5A36'], [0.7, '#3A2620'], [1, '#1E1412']] : [[0, '#D3C8B6'], [0.45, '#A39784'], [1, '#6B6152']]) as [number, string][]) q.addColorStop(at, col);
    g.fillStyle = q; shape(); g.fill();
  }
  for (let i = 0; i < 6; i += 1) {   // the logs, laid in a star
    const a = (i / 6) * Math.PI * 2 + 0.35 + (next() - 0.5) * 0.3, from = ring * 0.08, to = ring * (0.66 + next() * 0.12), t = ring * (0.11 + next() * 0.03), q = g.createLinearGradient(cx + Math.cos(a) * from, cy + Math.sin(a) * from, cx + Math.cos(a) * to, cy + Math.sin(a) * to);
    for (const [at, col] of (night ? [[0, '#FFE2A0'], [0.28, '#F0812A'], [0.6, '#5A2412'], [1, '#22120C']] : [[0, '#2C2622'], [0.5, '#3D342D'], [1, '#6E5A45']]) as [number, string][]) q.addColorStop(at, col);
    g.strokeStyle = q; g.lineWidth = t; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx + Math.cos(a) * from, cy + Math.sin(a) * from); g.lineTo(cx + Math.cos(a) * to, cy + Math.sin(a) * to); g.stroke();
  }
  if (!night) return;
  g.globalCompositeOperation = 'lighter';
  spot(cx, cy, ring * 1.05, [[0, 'rgba(255,214,130,.8)'], [0.35, 'rgba(255,140,40,.42)'], [1, 'rgba(255,90,10,0)']]);
  for (let i = 0; i < 13; i += 1) {   // the flames, as they are seen from above: each leans its own way
    const a = next() * Math.PI * 2, l = ring * (0.34 + next() * 0.44), b = l * (0.2 + next() * 0.1), bx = cx + Math.cos(a) * ring * 0.1, by = cy + Math.sin(a) * ring * 0.1, tx = bx + Math.cos(a + 0.35) * l, ty = by + Math.sin(a + 0.35) * l, nx = -Math.sin(a), ny = Math.cos(a), q = g.createLinearGradient(bx, by, tx, ty);
    q.addColorStop(0, 'rgba(255,236,170,.5)'); q.addColorStop(0.5, 'rgba(255,164,56,.34)'); q.addColorStop(1, 'rgba(255,90,16,0)'); g.fillStyle = q; g.filter = 'blur(1.2px)';
    g.beginPath(); g.moveTo(bx + nx * b, by + ny * b); g.quadraticCurveTo(bx + Math.cos(a) * l * 0.6 + nx * b * 1.1, by + Math.sin(a) * l * 0.6 + ny * b * 1.1, tx, ty); g.quadraticCurveTo(bx + Math.cos(a) * l * 0.5 - nx * b, by + Math.sin(a) * l * 0.5 - ny * b, bx - nx * b, by - ny * b); g.closePath(); g.fill();
  }
  g.filter = 'none'; spot(cx, cy, ring * 0.34, [[0, 'rgba(255,250,222,.95)'], [0.5, 'rgba(255,220,130,.5)'], [1, 'rgba(255,170,60,0)']]);
  g.globalCompositeOperation = 'source-over';
}
export function Camp({ w, h, night }: TableArtProps): ReactNode {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useLayoutEffect(() => { if (ref.current) paintCamp(ref.current, w, h, night); }, [w, h, night]);
  return <canvas ref={ref} className="wz-table-art is-camp" style={{ width: w, height: h }} aria-hidden="true" />;
}

/** a line by right angles with its corners cut, as a board is wired */
function wire(points: [number, number][], cut = 12): string {
  let d = `M${points[0]![0].toFixed(1)} ${points[0]![1].toFixed(1)}`;
  for (let i = 1; i < points.length; i += 1) {
    const [x, y] = points[i]!, [px, py] = points[i - 1]!, n = points[i + 1]; if (!n) { d += `L${x.toFixed(1)} ${y.toFixed(1)}`; break; }
    const c = Math.min(cut, Math.hypot(x - px, y - py) / 2, Math.hypot(n[0] - x, n[1] - y) / 2);
    d += `L${(x - Math.sign(x - px) * c).toFixed(1)} ${(y - Math.sign(y - py) * c).toFixed(1)}L${(x + Math.sign(n[0] - x) * c).toFixed(1)} ${(y + Math.sign(n[1] - y) * c).toFixed(1)}`;
  }
  return d;
}
export function Hub({ w, h, places, laid, lit }: TableArtProps): ReactNode {
  const cx = w / 2, cy = h / 2, room = w / 3 + w / 3 - (places[0]?.w ?? 0) - 30, HUB = { w: Math.max(96, Math.min(168, room)), h: h < 480 ? 62 : 86 };
  const beams = places.map((p, i) => {
    if (!laid[i]) return null;
    const top = p.y - p.h / 2, foot = p.y + p.h / 2, side = Math.sign(Math.abs(p.x - cx) > w * 0.12 ? p.x - cx : 0), up = p.y < cy ? -1 : 1, edge = up < 0 ? foot : top;
    if (!side) return wire([[cx, cy + (up * HUB.h) / 2], [cx, edge]]);
    const ex = p.x - (side * p.w) / 2, sx = cx + (side * HUB.w) / 2;
    if (Math.abs(p.y - cy) < h * 0.12) return wire([[sx, cy], [ex, cy]]);
    // to a corner: out of the hub's side of the edge, along under the middle page, up the gap between the columns, and in
    const gap = (cx + (side * p.w) / 2 + ex) / 2, half = (cy + (up * HUB.h) / 2 + (up < 0 ? cy - h / 3 + p.h / 2 : cy + h / 3 - p.h / 2)) / 2, ey = edge - up * -26;
    return wire([[cx + side * HUB.w * 0.32, cy + (up * HUB.h) / 2], [cx + side * HUB.w * 0.32, half], [gap, half], [gap, ey], [ex, ey]]);
  });
  return (
    <svg className="wz-table-art is-hub" width={w} height={h} aria-hidden="true">
      <path className="is-field" d={`M${cx} ${cy - h * 0.46}L${cx + h * 0.46} ${cy}L${cx} ${cy + h * 0.46}L${cx - h * 0.46} ${cy}Z`} />
      {beams.map((d, i) => d && <g key={i} className={i === lit ? 'is-lit' : undefined}><path className="is-glow" d={d} /><path className="is-beam" d={d} /></g>)}
      <path className="is-core" d={`M${cx - HUB.w / 2 + 12} ${cy - HUB.h / 2}H${cx + HUB.w / 2}V${cy + HUB.h / 2 - 12}L${cx + HUB.w / 2 - 12} ${cy + HUB.h / 2}H${cx - HUB.w / 2}V${cy - HUB.h / 2 + 12}Z`} />
    </svg>
  );
}

export function Ring({ w, h, places, lit }: TableArtProps): ReactNode {
  const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.36, seat = lit >= 0 ? places[lit] : undefined, to = seat ? Math.atan2(seat.y - cy, seat.x - cx) : 0, half = 0.36;
  const at = (a: number): string => `${(cx + Math.cos(a) * R).toFixed(1)} ${(cy + Math.sin(a) * R).toFixed(1)}`;
  return (
    <svg className="wz-table-art is-ring" width={w} height={h} aria-hidden="true">
      {seat ? <path d={`M${at(to + half)}A${R.toFixed(1)} ${R.toFixed(1)} 0 1 1 ${at(to - half)}`} /> : <circle cx={cx} cy={cy} r={R} />}
    </svg>
  );
}

export function Dial({ w, h, day }: TableArtProps): ReactNode {
  const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.47, r = Math.min(80, h / 6 - 14);
  const at = (i: number, q: number): [number, number] => { const a = (i / 7) * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; };
  return (
    <svg className="wz-table-art is-dial" width={w} height={h} aria-hidden="true">
      <circle className="is-edge" cx={cx} cy={cy} r={R} /><circle className="is-edge is-in" cx={cx} cy={cy} r={R - 7} />
      {day !== null && Array.from({ length: 7 }, (_, i) => { const [x1, y1] = at(i, r), [x2, y2] = at(i, r + (i === day ? 16 : 9)); const [tx, ty] = at(i, r + 26); return <g key={i} className={i === day ? 'is-day' : 'is-tick'}><path d={`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`} /><text x={tx.toFixed(1)} y={ty.toFixed(1)}>{'SMTWTFS'[i]}</text></g>; })}
      <circle className="is-face" cx={cx} cy={cy} r={r} />
    </svg>
  );
}
