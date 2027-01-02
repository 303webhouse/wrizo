// THE CAMPFIRE, SEEN FROM ABOVE (Fable, Jan 1, 2027; Nick, 12:59 am: "something that abstractly represents the aerial view of a campfire"; he chose the Heat Lines at 2:09 am). Nomad's table, painted once for the size it is given; nothing in it moves. The ground is the room's own: only the fire and what it does to the dark are painted.
import { ringOf } from './seats';

type Rgb = readonly [number, number, number];
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v)), lerp = (a: number, b: number, t: number): number => a + (b - a) * t, smooth = (t: number): number => { const c = clamp(t, 0, 1); return c * c * (3 - 2 * c); };
function noiseOf(seed: number): (x: number, y: number) => number {
  const at = (x: number, y: number): number => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + seed; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  return (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j); return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), v); };
}
const rgb = (h: string): Rgb => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], ink = (c: Rgb, a = 1): string => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const ramp = (stops: readonly (readonly [number, string])[]) => { const S = stops.map(([t, h]) => [t, rgb(h)] as const); return (v: number): Rgb => { const t = clamp(v, 0, 1); for (let i = 1; i < S.length; i += 1) if (t <= S[i]![0]) { const [a, A] = S[i - 1]!, [b, B] = S[i]!, q = (t - a) / (b - a || 1); return [Math.round(lerp(A[0], B[0], q)), Math.round(lerp(A[1], B[1], q)), Math.round(lerp(A[2], B[2], q))]; } return S[S.length - 1]![1]; }; };
/** by night from the white of its heart to the red of its edge; by day an old fire, warm only in the middle */
const HOT = ramp([[0, '#FFF6DC'], [0.16, '#FFE09A'], [0.36, '#FFB24A'], [0.58, '#F4791F'], [0.8, '#B8431A'], [1, '#6E2A18']]), LOW = ramp([[0, '#C4511A'], [0.35, '#B8642F'], [0.7, '#A8794A'], [1, '#B99868']]);

type G = CanvasRenderingContext2D;
const spot = (g: G, x: number, y: number, r: number, stops: readonly (readonly [number, string])[]): void => { const q = g.createRadialGradient(x, y, 0, x, y, r); for (const [at, col] of stops) q.addColorStop(at, col); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
const glow = (g: G, cx: number, cy: number, ring: number, night: boolean, k: number): void => { if (night) spot(g, cx, cy, ring * 5.4, [[0, `rgba(226,104,28,${0.42 * k})`], [0.22, `rgba(190,78,24,${0.26 * k})`], [0.55, `rgba(120,44,20,${0.12 * k})`], [1, 'rgba(60,20,14,0)']]); else spot(g, cx, cy, ring * 4.6, [[0, `rgba(222,132,60,${0.3 * k})`], [0.3, `rgba(226,160,96,${0.17 * k})`], [1, 'rgba(236,200,150,0)']]); };
const lickOf = noiseOf(5);
/** one line of even heat: round and calm far out, licking outward near the heart */
function heat(g: G, cx: number, cy: number, R: number, t: number, k: number): void {
  const near = 1 - smooth(t * 2.1), f = lerp(1.5, 2.6, t); g.beginPath();
  for (let i = 0; i <= 320; i += 1) { const a = (i / 320) * Math.PI * 2, slow = lickOf(40 + Math.cos(a) * f + k * 0.1, 40 + Math.sin(a) * f + k * 0.07) - 0.5, q = lickOf(80 + Math.cos(a) * 2.7, 80 + Math.sin(a) * 2.7), r = R * (1 + lerp(0.34, 0.13, t) * slow + near * (0.95 * q ** 1.7 - 0.28)), b = a + 0.16 * near, x = cx + Math.cos(b) * r, y = cy + Math.sin(b) * r; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
  g.closePath();
}

/** as a map draws a hill, this draws the heat: a line for every step cooler, and the last of them are the ripples of the sand */
function lines(g: G, cx: number, cy: number, ring: number, night: boolean): void {
  glow(g, cx, cy, ring, night, 0.95); const L = 22, col = night ? HOT : LOW;
  for (let k = L - 1; k >= 0; k -= 1) { const t = k / (L - 1); heat(g, cx, cy, ring * (0.12 + 5.2 * t ** 1.75), t, k); if (k < 2) { g.fillStyle = ink(col(k * 0.1), k ? 0.5 : 1); g.fill(); } g.strokeStyle = ink(col(t ** 0.62), lerp(1, 0.16, t ** 0.7)); g.lineWidth = lerp(ring * 0.036, ring * 0.014, t ** 0.6); g.stroke(); }
}

export function paintFire(c: HTMLCanvasElement, w: number, h: number, night: boolean): void {
  const k = Math.min(2, Math.max(1, window.devicePixelRatio || 1)), g = c.getContext('2d'); if (!g || w < 10 || h < 10) return;
  c.width = Math.round(w * k); c.height = Math.round(h * k); g.setTransform(k, 0, 0, k, 0, 0);
  lines(g, w / 2, h / 2, ringOf(w, h), night);
}
