import { fugueNight } from './room';
import { lightTo } from './light';

// THE MOMENT AT HER GOAL (Nick, Dec 2): one of the other four looks comes back, remembered and changed. Behind her Page and never over her words, one at a time, never the same twice running, about six seconds; then the light starts again.
//   Arbor's rhizome in straight strokes, every one another color · Flux's CHECKPOINT, whose last letter goes to pieces · Nomad's stars, whose figures fly off the ends of the sky · Machina's run, whose squares lift off their rail
// Drawn on one canvas that is made for it and taken away after. Every picture is worked out from the time alone, so a slow frame loses nothing. No large area changes more than once in it (Flux's four plates come one after another, a small square each).
type Pic = (t: number) => void;
let X: CanvasRenderingContext2D, W = 0, H = 0, K = 1, left = 0, right = 0, stop: () => void = () => {}, was = '';
const clamp = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const out = (k: number): number => 1 - (1 - clamp(k)) ** 3, io = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
const chance = (seed: number) => { let s = seed | 0; return (): number => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const D8: [number, number][] = [[1, 0], [0.7071, -0.7071], [0, -1], [-0.7071, -0.7071], [-1, 0], [-0.7071, 0.7071], [0, 1], [0.7071, 0.7071]];
const line = (a: number, b: number, c: number, d: number): void => { X.beginPath(); X.moveTo(a, b); X.lineTo(c, d); X.stroke(); };

const MOMENTS: Record<string, () => Pic> = {
  arbor() {
    const r = chance(Date.now()), all: [number, number, number, number, number, number, number][] = [], tips = ([[left + 8, H * 0.3, 4], [left + 8, H * 0.62, 5], [left + 8, H * 0.86, 3], [right - 8, H * 0.22, 1], [right - 8, H * 0.5, 0], [right - 8, H * 0.8, 7]] as [number, number, number][]).map(([x, y, d]) => ({ x, y, d, t: r() * 0.3 }));
    for (let i = 0; i < 230 && tips.length; i += 1) {
      const p = tips.splice(Math.floor(r() * tips.length), 1)[0]!, n = (34 + r() * 96) * K, x = p.x + D8[p.d]![0] * n, y = p.y + D8[p.d]![1] * n;
      all.push([p.x, p.y, x, y, p.t, 0.13 + n / 900, (i * 7.3) % 360]);
      if (x < 90 * K || x > W - 20 || y < 20 || y > H - 20) continue;
      const t = p.t + 0.12 + n / 1000; tips.push({ x, y, d: (p.d + [7, 0, 1][Math.floor(r() * 3)]!) % 8, t }); if (r() < 0.42) tips.push({ x, y, d: (p.d + (r() < 0.5 ? 2 : 6)) % 8, t });
    }
    return (t) => { X.lineWidth = 2.2 * K; X.lineCap = 'square'; for (const [a, c, x, y, s, d, h] of all) { const k = clamp((t - s) / d); if (!k) continue; X.strokeStyle = `hsl(${h} ${fugueNight() ? 78 : 72}% ${fugueNight() ? 62 : 44}%)`; line(a, c, mix(a, x, k), mix(c, y, k)); if (k === 1) { X.fillStyle = X.strokeStyle; X.fillRect(x - 2 * K, y - 2 * K, 4 * K, 4 * K); } } };
  },
  flux() {
    const r = chance(5), n = 118 * K, x = (left + 100 * K) / 2 - n / 2 + 12 * K, kx = (right + W) / 2, ky = H * 0.44, bits = Array.from({ length: 74 }, () => { const a = r() * 6.283, v = 90 + r() * 520; return [Math.cos(a) * v * K, Math.sin(a) * v * K, Math.floor(r() * 4), (12 + r() * 26) * K, r() * 0.35] as const; });
    return (t) => {
      'CHEC'.split('').forEach((c, i) => {
        const s = i * 0.15, k = out((t - s) / 0.13); if (t < s) return; const y = H * 0.06 + i * (n + 40 * K), j = t < s + 0.45 ? ((Math.floor(t * 28) % 3) - 1) * 7 * K : 0; X.globalAlpha = k;
        X.fillStyle = 'rgba(255,79,176,.75)'; X.fillRect(x - 7 * K - j, y + 6 * K, n, n); X.fillStyle = 'rgba(0,186,226,.75)'; X.fillRect(x + 7 * K + j, y - 5 * K, n, n); X.fillStyle = '#C6FF3D'; X.fillRect(x, mix(y - 60 * K, y, k), n, n);
        X.fillStyle = '#10141A'; X.font = `500 ${86 * K}px 'Jost Variable'`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(c, x + n / 2, mix(y - 60 * K, y, k) + n / 2 + 5 * K); X.fillRect(x, y + n * (0.25 + 0.12 * i), n, 4 * K); X.globalAlpha = 1;
      });
      const s = 0.66; if (t < s) return; const e = out((t - s) / 2.6), hold = 1 - io((t - s) / 0.8); X.strokeStyle = fugueNight() ? '#C6FF3D' : '#7FA800'; X.lineWidth = 3.4 * K; X.lineCap = 'butt';
      if (hold > 0) { X.globalAlpha = hold; X.fillStyle = '#C6FF3D'; X.fillRect(kx - n / 2, ky - n / 2, n, n); X.fillStyle = '#10141A'; X.fillText('K', kx, ky + 5 * K); X.globalAlpha = 1; }
      for (const [vx, vy, d, l, w] of bits) { const q = clamp((t - s - w) / 0.2), px = kx + vx * e, py = ky + vy * e, a = ([[1, 0], [0.7071, -0.7071], [0, 1], [0.7071, 0.7071]] as const)[d]!; X.globalAlpha = q; line(px - (a[0] * l) / 2, py - (a[1] * l) / 2, px + (a[0] * l) / 2, py + (a[1] * l) / 2); }
      X.globalAlpha = 1;
    };
  },
  nomad() {
    const r = chance(11), c = fugueNight() ? '236,238,240' : '35,39,43', stars = Array.from({ length: 150 }, () => [r() * W, r() * H, (0.7 + r() * 1.5) * K, r() * 0.8] as const), u = 92 * K;
    const walks = ([[right + u * 0.8, H * 0.14, [[1, 0], [0, 1.4], [1.1, 1.1], [0, 1.2], [-1.5, 1.5], [0, 1]]], [left - u * 0.7, H * 0.82, [[-1.2, 0], [-1, -1], [0, -1.7], [1, -1], [0, -1.3]]]] as [number, number, [number, number][]][]).map(([x, y, L]) => { const p: [number, number][] = [[x, y]]; let ax = x, ay = y; for (const [dx, dy] of L) { ax += dx * u; ay += dy * u; p.push([ax, ay]); } return p; });
    return (t) => {
      for (const [x, y, s, w] of stars) { X.fillStyle = `rgba(${c},${0.75 * clamp((t - w) / 0.5)})`; X.fillRect(x - s / 2, y - s / 2, s, s); }
      X.lineWidth = 1.7 * K;
      for (const p of walks) p.forEach(([x, y], i) => {
        const s = 0.5 + i * 0.26, k = clamp((t - s) / 0.24); X.fillStyle = `rgba(${c},${k})`; X.fillRect(x - 3.4 * K, y - 3.4 * K, 6.8 * K, 6.8 * K); const q = p[i + 1]; if (!q) return;
        const g = clamp((t - s - 0.1) / 0.26), dx = q[0] - x, dy = q[1] - y, n = Math.hypot(dx, dy), fly = io((t - 2.5 - i * 0.1) / 1.3) * 1900 * K;
        X.strokeStyle = `rgba(${c},${0.9 * (g ? 1 : 0) * (1 - 0.55 * clamp(fly / 900))})`; if (g) line(x - (dx / n) * fly, y - (dy / n) * fly, mix(x, q[0], g) + (dx / n) * fly, mix(y, q[1], g) + (dy / n) * fly);
      });
    };
  },
  machina() {
    const r = chance(3), q = 13 * K, x0 = 112 * K, n = 58, gap = (W - x0 - 60 * K) / n, y = H - 46 * K, side = (): number => (r() < 0.5 ? mix(116 * K, left - 34 * K, r()) : mix(right + 20 * K, W - 50 * K, r()));
    const all = Array.from({ length: n }, (_, i) => { const x = x0 + i * gap; return [x, i > 7 ? (170 + r() * 900) * K : 0, i > 7 ? side() - x : 0, (r() - 0.5) * 9, 0.026 * i, r() * 0.8] as const; });
    return (t) => {
      const c = fugueNight() ? '#E8E9E6' : '#23272B'; X.strokeStyle = c; X.fillStyle = c; X.lineWidth = 1; X.globalAlpha = 0.35; line(x0, y + q + 5 * K, W - 60 * K, y + q + 5 * K); X.globalAlpha = 1; X.lineWidth = 1.6 * K;
      for (const [x, up, dx, turn, s, w] of all) { if (t < s) continue; const k = up ? io((t - s - 0.5 - w) / 2.5) : 0; X.save(); X.translate(x + q / 2 + dx * k, y + q / 2 - up * k); X.rotate(turn * k); if (up && k > 0.02) X.strokeRect(-q / 2, -q / 2, q, q); else X.fillRect(-q / 2, -q / 2, q, q); X.restore(); }
    };
  },
};

/** One moment; `after` is told when it has gone. A computer that asks for less motion gets the light alone. */
export function moment(after: () => void, which?: string): void {
  stop(); lightTo(1, 900);
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { window.setTimeout(after, 2400); return; }
  const kinds = Object.keys(MOMENTS).filter((k) => k !== was), kind = which && MOMENTS[which] ? which : kinds[Math.floor(Math.random() * kinds.length)]!; was = kind;
  const c = document.createElement('canvas'), ctx = c.getContext('2d'); if (!ctx) { after(); return; }
  let raf = 0, off = false; const wait = window.setTimeout(() => {
    const page = document.querySelector('.mode-page')?.getBoundingClientRect(), d = Math.min(1.5, window.devicePixelRatio || 1); W = window.innerWidth; H = window.innerHeight; K = clamp(Math.min(W / 2048, H / 1060), 0.6, 1.15); left = page?.left ?? W * 0.25; right = page?.right ?? W * 0.75;
    c.width = Math.round(W * d); c.height = Math.round(H * d); c.className = 'fugue-moment'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); X = ctx; X.setTransform(d, 0, 0, d, 0, 0);
    const pic = MOMENTS[kind]!(), t0 = performance.now(), go = (n: number): void => { if (off) return; const t = n - t0; if (t > 6200) { c.remove(); stop = () => {}; after(); return; } X.clearRect(0, 0, W, H); c.style.opacity = String(1 - io((t - 5200) / 1000)); pic(t / 1000); raf = requestAnimationFrame(go); };
    raf = requestAnimationFrame(go);
  }, 620);
  stop = () => { off = true; window.clearTimeout(wait); cancelAnimationFrame(raf); c.remove(); };
}
