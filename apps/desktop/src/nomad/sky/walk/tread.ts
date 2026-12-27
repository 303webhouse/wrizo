// ONE MARK IN THE SAND (Nick, Nov 28: "Just marks in sand", not plainly feet; Dec 26, 6:02 pm: "Make sure all the paths correctly the match the depth and shape of the dunes as they project into the distance"). The twenty walks were laid over the very ground the day's picture was
// drawn from (fable-orders/nomad-redraw): between its turns each goes as a walker would, along a crest or a slope rather than straight up it, and a mark behind a dune is not there. For every mark the file keeps where it lies, how the ground leans under it and how much of
// each light reaches it. Here it is pressed in: a hollow with a small lip, and every point of it lit by the light the picture was lit by, so that it belongs to it. No picture is loaded for a walk. Pure: a canvas's pixels in, its pixels out.
import { DAY, HAZE, PALE, SAND } from '../../lights';

/** x, y, z in metres; how the ground leans; which way she goes; the mark's size; how far on the pan; the five lights' share. */
export interface Mark { x: number; y: number; z: number; hx: number; hy: number; c: number; s: number; size: number; deep: number; pan: number; sh: number[]; id: number; /** on the picture, in its own pixels, and one metre of ground there */ px: number; py: number; m: [number, number, number, number]; far: number }
export interface Walks { cam: number[]; walks: string[] }

/** The marks of one walk, near to far, as they lie on a picture `W` by `H`. */
export function readWalk(file: Walks, n: number, W: number, H: number): Mark[] {
  const [F, P, CZ] = file.cam as [number, number, number], cp = Math.cos(P), sp = Math.sin(P), raw = atob(file.walks[n % file.walks.length]!), a = new Int16Array(raw.length / 2), out: Mark[] = [];
  for (let i = 0; i < a.length; i += 1) a[i] = raw.charCodeAt(i * 2) | (raw.charCodeAt(i * 2 + 1) << 8);
  for (let i = 0; i + 8 < a.length; i += 9) {
    const x = a[i]! / 10, y = a[i + 1]! / 10, z = a[i + 2]! / 100, hx = a[i + 3]! / 1e4, hy = a[i + 4]! / 1e4, h = a[i + 5]! / 1e4, Z = z - CZ, D = y * cp - Z * sp, U = y * sp + Z * cp, far = Math.hypot(x, y);
    // one metre east and one metre on, over the ground as it leans, on the picture
    const dD = -hx * sp, dU = hx * cp, eD = cp - hy * sp, eU = sp + hy * cp, k = F / (D * D), sh: number[] = []; let q = a[i + 8]!; for (let n5 = 0; n5 < 5; n5 += 1) { sh.unshift((q % 6) / 5); q = Math.floor(q / 6); }
    out.push({ x, y, z, hx, hy, c: Math.sin(h), s: Math.cos(h), size: a[i + 6]! / 1000, deep: Math.sqrt(Math.max(1, far / 150)), pan: a[i + 7]! / 99, sh, id: i / 9, px: W / 2 + (F * x) / D, py: H / 2 - (F * U) / D, m: [k * (D - x * dD), k * (-x * eD), -k * (dU * D - U * dD), -k * (eU * D - U * eD)], far });
  }
  return out;
}

const hsh = (x: number, y: number): number => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) & 0xffffff) / 16777215; };
const DEPTH = 0.3;
/** How deep the sand is pressed at a point of the mark: a along her way, b to her left, in the mark's own size. */
function press(m: Mark, a0: number, b0: number, r1: number, r2: number, r3: number, side: number): number {
  let a = a0, b = b0; if (a * a + b * b > 7) return 0;
  a += 0.1 * r1 * Math.sin(b * 4 + m.id); b += 0.07 * r2 * Math.sin(a * 5 + m.id * 1.7) + side * 0.05 * a; a *= 0.9;
  const ah = a + 0.46, ab = a - 0.24, bb = b - 0.03 * side;
  let d = Math.exp(-(ah * ah) / 0.0729 - (b * b) / 0.0625) * (1.02 + 0.3 * r3) + Math.exp(-(ab * ab) / 0.16 - (bb * bb) / 0.1089) * (0.92 - 0.25 * r3) + Math.exp(-((a + 0.12) ** 2) / 0.09 - (b * b) / 0.04) * 0.42;
  if (d > 1.15) d = 1.15 + (d - 1.15) * 0.3;
  const r = Math.sqrt(a * a + (b * b) / 0.36), lip = Math.exp(-((r - 1.12) ** 2) * 13), on = 0.5 + 0.5 * (a / (Math.abs(a) + Math.abs(b) + 0.15));
  return DEPTH * m.deep * m.size * (-d + lip * (0.1 + 0.24 * on * on));
}

const TO = new Float32Array(4097); for (let i = 0; i <= 4096; i += 1) { const v = (i / 4096) ** 2; TO[i] = (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055) * 255; }
const FROM = new Float32Array(256); for (let i = 0; i < 256; i += 1) { const v = i / 255; FROM[i] = v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }
const step = (a: number, b: number, v: number): number => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Which pixels a mark touches: `k` canvas pixels to one of the picture's, `ox`, `oy` where the picture's corner lies on the canvas. */
export function reach(m: Mark, k: number, ox: number, oy: number): { x: number; y: number; w: number; h: number } {
  const R = 2.05 * m.size, ex = R * Math.hypot(m.m[0], m.m[1]) * k + 1.5, ey = R * Math.hypot(m.m[2], m.m[3]) * k + 1.5, cx = ox + m.px * k, cy = oy + m.py * k;
  return { x: Math.floor(cx - ex), y: Math.floor(cy - ey), w: Math.ceil(2 * ex) + 1, h: Math.ceil(2 * ey) + 1 };
}
/** The mark over the ground's own pixels (`base`, at `at`), as pixels to lay on it. `lights`: the share each of the five has in the picture now; `warm`: what the hour laid over it; `hush`: less of it (under her words). */
export function treadPixels(m: Mark, base: ImageData, at: { x: number; y: number }, k: number, ox: number, oy: number, lights: readonly number[], warm: readonly number[], hush = 1): ImageData {
  const { width: w, height: h, data: src } = base, out = new ImageData(w, h), to = out.data, [a, b, c, d] = m.m, det = (a * d - b * c) * k, cx = ox + m.px * k - at.x, cy = oy + m.py * k - at.y;
  const r1 = hsh(m.id, 21) - 0.5, r2 = hsh(m.id, 22) - 0.5, r3 = hsh(m.id, 23) - 0.5, side = m.id % 2 ? 1 : -1, e = 0.05 + m.far * 0.0009, thin = Math.exp(-m.far / HAZE), z = m.size;
  const n0 = 1 / Math.hypot(m.hx, m.hy, 1), fine = Math.max(1, Math.min(3, Math.round(1.6 / Math.max(0.5, Math.sqrt(Math.abs(a * d - b * c)) * k * z * 0.5))));
  const at0 = (dx: number, dy: number): number => press(m, (dx * m.c + dy * m.s) / z, (-dx * m.s + dy * m.c) / z, r1, r2, r3, side);
  const rgb = [0, 1, 2].map((i) => (SAND[i]! + (PALE[i]! - SAND[i]!) * m.pan) * thin * FROM[Math.round(warm[i]!)]!);
  for (let y = 0, o = 0; y < h; y += 1) for (let x = 0; x < w; x += 1, o += 4) {
    let R = 0, G = 0, B = 0, A = 0;
    for (let j = 0; j < fine; j += 1) for (let i = 0; i < fine; i += 1) {
      const u = x + (i + 0.5) / fine - cx, v = y + (j + 0.5) / fine - cy, dx = (u * d - v * b) / det, dy = (v * a - u * c) / det, la = (dx * m.c + dy * m.s) / z, lb = (-dx * m.s + dy * m.c) / z, edge = 1 - step(0.72, 1, Math.hypot(la / 2, lb / 1.7)); if (edge <= 0) continue;
      const gx = m.hx + (at0(dx + e, dy) - at0(dx - e, dy)) / (2 * e), gy = m.hy + (at0(dx, dy + e) - at0(dx, dy - e)) / (2 * e), n1 = 1 / Math.hypot(gx, gy, 1); let r = 0, g = 0, bl = 0;
      for (let q = 0; q < 5; q += 1) {
        const share = lights[q]!; if (!share) continue; const L = DAY[q]!, S = L.sun, pan = 1 + (L.pan - 1) * m.pan;
        const was = Math.max(0, (-m.hx * S[0] - m.hy * S[1] + S[2]) * n0) * m.sh[q]!, now = Math.max(0, (-gx * S[0] - gy * S[1] + S[2]) * n1) * m.sh[q]!, sky = 0.5 * (n1 - n0);
        const bk = (nx: number, ny: number): number => Math.min(1, Math.max(0, (nx * S[0] + ny * S[1]) * 0.6 + 0.2)), back = 0.5 * (bk(gx * n1, gy * n1) - bk(m.hx * n0, m.hy * n0)), t = share * pan;
        r += t * (L.amb[0] * sky + L.lit[0] * (now - was) + L.back[0] * back); g += t * (L.amb[1] * sky + L.lit[1] * (now - was) + L.back[1] * back); bl += t * (L.amb[2] * sky + L.lit[2] * (now - was) + L.back[2] * back);
      }
      R += r * edge; G += g * edge; B += bl * edge; A += edge;
    }
    if (A <= 0) continue; const f = fine * fine;
    for (let i = 0; i < 3; i += 1) to[o + i] = TO[Math.min(4096, Math.max(0, Math.sqrt(Math.max(0, FROM[src[o + i]!]! + ([R, G, B][i]! / f) * rgb[i]! * hush)) * 4096)) | 0]!;
    to[o + 3] = 255 * Math.min(1, (A / f) * 1.6);
  }
  return out;
}

/** Twenty walks, in an order of this Page's own; none twice until all have been, and never the same one twice running. */
export function walkFor(order: (seed: string) => () => number, page: string, goal: number, many: number): number {
  const round = Math.floor(goal / many), of = (n: number): number[] => { const r = order(`walks|${page}|${n}`), a = Array.from({ length: many }, (_, i) => i); for (let i = many - 1; i > 0; i -= 1) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; } return a; };
  const now = of(round); if (round > 0 && now[0] === of(round - 1)[many - 1]) now.push(now.shift()!);
  return now[goal % many]!;
}
