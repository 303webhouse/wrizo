// THE TABLE ITSELF, IN EACH LOOK (Fable, Dec 30). Nick has asked for a place, not a list: a workshop sits round a table, so the circle is drawn from above, with this round's pages lying on it.
//   Arbor    a table cut from a tree
//   Nomad    a campfire from above, drawn as a sign of one (campfire.ts)
//   Flux     a hub, and a beam to every page; one is lit
//   Machina  a plain ring, and the week as a dial with the day the round closes
//   Fugue    one line in a ring, open toward the page that waits for her; whole when none does
// Drawn once for the size it is given. Nothing in it moves, and nothing in it is a number of anybody.
import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { paintFire } from './campfire';
import type { Place } from './seats';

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

export function Camp({ w, h, night }: TableArtProps): ReactNode {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useLayoutEffect(() => { if (ref.current) paintFire(ref.current, w, h, night); }, [w, h, night]);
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
