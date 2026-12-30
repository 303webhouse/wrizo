// HOW A FINE LAND IS KEPT (Fable, Dec 30, 2026: the map builder made again). Pure: no screen, no saving. The new map is drawn from 320 by 200 places where the first one had 96 by 60. A Board keeps both: `held`, the
// land as every older copy of the app and every older part of this one reads it (studio/land/land.ts), and `fine`, the same land at full size, packed here. A map with no `fine` was kept before it, and opens from `held`.
//
// THE LAND IN HAND: four numbers for each place, row by row from the BOTTOM: its height (under 0 is sea, a plain about 0.05, the highest about 0.95), how much of it is woods, how much marsh, and one that is free.
// Places are x 0 to 1.6 across and y 0 to 1 up. The app's own places on a Board are shares of the sheet's WIDTH from the top left: `toAtlas` and `toBoard` go between.
//
// PACKED: a height in 1,024 steps, finest at the shore; woods and marsh in 16. Each is written as what its three neighbours do not already say, bit by bit through a counter that learns (the method of LZMA's range
// coder, written fresh). An open sea costs almost nothing, a hand-drawn land about 10 KB, a random one about 30.
import { W, H, SEA, type Land } from '../land/land';
import { WOODS, MARSH, NO_STREAM, emptyCover, type Cover } from '../land/cover';

export const GW = 320, GH = 200, A = GW / GH;
const N = GW * GH, PREFIX = 'f1:';

export const toAtlas = (x: number, y: number): [number, number] => [x * A, 1 - y * A];
export const toBoard = (x: number, y: number): [number, number] => [x / A, (1 - y) / A];

const SHORE = 384, TOP = 1023;
const stepOf = (h: number): number => (h > 0 ? Math.min(TOP, SHORE + 1 + Math.round((TOP - SHORE - 1) * Math.sqrt(h / 0.96))) : Math.max(0, SHORE - Math.round(SHORE * Math.sqrt(Math.min(1, -h / 0.9)))));
const heightOf = (s: number): number => { if (s > SHORE) { const t = (s - SHORE - 1) / (TOP - SHORE - 1); return Math.max(1e-5, t * t * 0.96); } const t = (SHORE - s) / SHORE; return -t * t * 0.9; };

// ---- the counter that learns ----
class Writer {
  out: number[] = []; low = 0; range = 0xffffffff; held = 0; waiting = 1;
  bit(p: Uint16Array, i: number, bit: number): void { const at = (this.range >>> 11) * p[i]; if (bit) { this.low += at; this.range -= at; p[i] -= p[i] >>> 5; } else { this.range = at; p[i] += (2048 - p[i]) >>> 5; } this.range >>>= 0; while (this.range < 0x1000000) { this.range = (this.range << 8) >>> 0; this.shift(); } }
  shift(): void { if (this.low < 0xff000000 || this.low > 0xffffffff) { const carry = this.low > 0xffffffff ? 1 : 0; let b = this.held; do { this.out.push((b + carry) & 255); b = 255; } while ((this.waiting -= 1)); this.held = Math.floor(this.low / 0x1000000) & 255; } this.waiting += 1; this.low = (this.low % 0x1000000) * 256; }
  end(): Uint8Array { for (let i = 0; i < 5; i += 1) this.shift(); return Uint8Array.from(this.out); }
}
class Reader {
  code = 0; range = 0xffffffff; at = 0;
  constructor(private b: Uint8Array) { for (let i = 0; i < 5; i += 1) this.code = ((this.code << 8) | this.next()) >>> 0; }
  next(): number { const v = this.b[this.at] ?? 0; this.at += 1; return v; }
  bit(p: Uint16Array, i: number): number { const at = (this.range >>> 11) * p[i]; let bit = 0; if (this.code >>> 0 < at >>> 0) { this.range = at; p[i] += (2048 - p[i]) >>> 5; } else { this.code = (this.code - at) >>> 0; this.range = (this.range - at) >>> 0; p[i] -= p[i] >>> 5; bit = 1; } while (this.range < 0x1000000) { this.range = (this.range << 8) >>> 0; this.code = ((this.code << 8) | this.next()) >>> 0; } return bit; }
}
/** one field of whole numbers: `code` writes or reads what is left once the neighbours have had their say */
function field(v: Uint16Array, code: (table: Uint16Array, key: number, left: number) => number): void {
  const table = new Uint16Array(9 * 64).fill(1024);
  for (let j = 0; j < GH; j += 1) for (let i = 0; i < GW; i += 1) {
    const k = j * GW + i, a = i ? v[k - 1] : j ? v[k - GW] : 0, b = j ? v[k - GW] : a, c = i && j ? v[k - GW - 1] : b, d = j && i < GW - 1 ? v[k - GW + 1] : b;
    const guess = c >= Math.max(a, b) ? Math.min(a, b) : c <= Math.min(a, b) ? Math.max(a, b) : a + b - c, rough = Math.abs(a - c) + Math.abs(c - b) + Math.abs(b - d), key = rough === 0 ? 0 : Math.min(8, 1 + Math.floor(Math.log2(rough)));
    v[k] = guess + code(table, key * 64, v[k] - guess);
  }
}
/** a number either side of nought: is it nought, which side, how many bits, and the bits */
function write(w: Writer) { return (p: Uint16Array, o: number, left: number): number => { w.bit(p, o, left ? 1 : 0); if (!left) return 0; w.bit(p, o + 1, left < 0 ? 1 : 0); const m = Math.abs(left) - 1 + 1; let n = 0; while (m >> (n + 1)) n += 1; for (let i = 0; i < n; i += 1) w.bit(p, o + 2 + i, 1); w.bit(p, o + 2 + n, 0); for (let i = n - 1; i >= 0; i -= 1) w.bit(p, o + 16 + n * 4 - (n * 4 > 40 ? n * 4 - 40 : 0) + (i > 2 ? 3 : i), (m >> i) & 1); return left; }; }
function readBack(r: Reader) { return (p: Uint16Array, o: number): number => { if (!r.bit(p, o)) return 0; const minus = r.bit(p, o + 1); let n = 0; while (n < 13 && r.bit(p, o + 2 + n)) n += 1; let m = 1; for (let i = n - 1; i >= 0; i -= 1) m = (m << 1) | r.bit(p, o + 16 + n * 4 - (n * 4 > 40 ? n * 4 - 40 : 0) + (i > 2 ? 3 : i)); return minus ? -m : m; }; }

/** the land as text */
export function holdFine(d: Float32Array): string {
  const heights = new Uint16Array(N), woods = new Uint16Array(N), marsh = new Uint16Array(N);
  for (let k = 0; k < N; k += 1) { heights[k] = stepOf(d[k * 4]); woods[k] = Math.round(Math.min(1, Math.max(0, d[k * 4 + 1])) * 15); marsh[k] = Math.round(Math.min(1, Math.max(0, d[k * 4 + 2])) * 15); }
  const w = new Writer(); for (const v of [heights, woods, marsh]) field(v, write(w));
  const b = w.end(); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
  return PREFIX + btoa(s);
}
/** null: not a land this copy can read, so leave it as it is */
export function readFine(text: unknown): Float32Array | null {
  if (typeof text !== 'string' || !text.startsWith(PREFIX)) return null;
  try {
    const raw = atob(text.slice(PREFIX.length)), b = new Uint8Array(raw.length); for (let i = 0; i < b.length; i += 1) b[i] = raw.charCodeAt(i);
    const r = new Reader(b), F = [new Uint16Array(N), new Uint16Array(N), new Uint16Array(N)]; for (const v of F) field(v, readBack(r) as (t: Uint16Array, key: number, left: number) => number);
    if (r.at > b.length + 4) return null;
    const d = new Float32Array(N * 4); for (let k = 0; k < N; k += 1) { d[k * 4] = heightOf(F[0][k]); d[k * 4 + 1] = F[1][k] / 15; d[k * 4 + 2] = F[2][k] / 15; }
    return d;
  } catch { return null; }
}

// ---- between the two sizes ----
/** a land kept before: its 96 by 60 heights, drawn out smoothly, with her woods and marshes */
export function fromHeld(land: Land, cover: Cover | null): Float32Array {
  const d = new Float32Array(N * 4), c = cover ?? emptyCover(), z = land.z, clip = (v: number, m: number) => (v < 0 ? 0 : v > m ? m : v);
  const cubic = (p: number, q: number, r: number, s: number, t: number) => q + 0.5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * (q - r) + s - p)));
  const toHeight = (b: number) => (b >= SEA ? (b - SEA) / 163 : (b - SEA) / 190);
  for (let j = 0; j < GH; j += 1) for (let i = 0; i < GW; i += 1) {
    const x = (i + 0.5) / GW * (W - 1), y = (1 - (j + 0.5) / GH) * (H - 1), x0 = Math.floor(x), y0 = Math.floor(y), row = (r: number) => { const o = clip(r, H - 1) * W; return cubic(z[o + clip(x0 - 1, W - 1)], z[o + clip(x0, W - 1)], z[o + clip(x0 + 1, W - 1)], z[o + clip(x0 + 2, W - 1)], x - x0); };
    const k = (j * GW + i) * 4, near = clip(Math.round(y), H - 1) * W + clip(Math.round(x), W - 1); d[k] = toHeight(cubic(row(y0 - 1), row(y0), row(y0 + 1), row(y0 + 2), y - y0));
    let wood = 0, wet = 0; for (let b = 0; b < 2; b += 1) for (let a = 0; a < 2; a += 1) { const q = c[clip(y0 + b, H - 1) * W + clip(x0 + a, W - 1)], w = (a ? x - x0 : 1 - x + x0) * (b ? y - y0 : 1 - y + y0); if (q === WOODS) wood += w; else if (q === MARSH) wet += w; }
    if (d[k] > 0) { d[k + 1] = wood; d[k + 2] = wet; } void near;
  }
  return d;
}
/** and the same land as every older reader knows it. A square is land when most of it is; `streams` says whether the app may still draw its own streams there */
export function toHeld(d: Float32Array, was?: Pick<Land, 'side'>): { land: Land; cover: Cover } {
  const z = new Uint8Array(W * H), cover = emptyCover(), rx = GW / W / 2, ry = GH / H / 2;
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
    const cx = (x + 0.5) / W * GW, cy = (1 - (y + 0.5) / H) * GH; let s = 0, n = 0, wood = 0, wet = 0;
    for (let j = Math.max(0, Math.floor(cy - ry)); j < Math.min(GH, cy + ry); j += 1) for (let i = Math.max(0, Math.floor(cx - rx)); i < Math.min(GW, cx + rx); i += 1) { const k = (j * GW + i) * 4; s += d[k]; wood += d[k + 1]; wet += d[k + 2]; n += 1; }
    const h = s / n, k = y * W + x; z[k] = h > 0 ? Math.min(250, SEA + Math.max(1, Math.round(h * 163))) : Math.max(0, SEA - Math.max(1, Math.round(-h * 190)));
    cover[k] = h <= 0 ? 0 : wood / n > 0.4 ? WOODS : wet / n > 0.4 ? MARSH : NO_STREAM;   // no stream of the app's own: her rivers are lines
  }
  return { land: { shape: 'drawn', side: was?.side ?? 'west', z }, cover };
}
