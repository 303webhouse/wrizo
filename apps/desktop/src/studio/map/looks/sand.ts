// NOMAD'S MAP: THE LAND PRESSED INTO THE SAND (NOMAD; Fable, Dec 23, 6:31 pm; the Wrizors' pictures 2-both-ways/map-nomad-2d and -3d). Pure: numbers in, a picture's bytes out; no canvas, no screen, no colour of its own.
// There is no sheet and no frame: the land lies in an uneven patch of the ground she already stands on, and its edge melts away (the picture is clear there). One low light comes from the upper left.
//   3D  the ranges rise, the shore is a lip, the sea lies in ripples, the rivers are dug
//   2D  the same land as lines: each height a ridge of sand, the coast a lip with its lines out to sea, the rivers dug
// What lies on it is not drawn here: her ink, her places, and the woods and marshes when they come (they go between this picture and her ink).

// The land's own ground (heights, shores, lakes, rivers) is every look's: studio/map/ground.ts.
import type { Ground } from '../ground';

export type Rgb = readonly [number, number, number];
/** the sand's five: in shadow, at rest, in the light, at the brightest, and under the sea */
export interface Sand { lo: Rgb; mid: Rgb; hi: Rgb; top: Rgb; sea: Rgb }
export interface SandLook { night: boolean; raised: boolean; sand: Sand }

const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);
const step = (a: number, b: number, v: number): number => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** the same number for the same place, on every device: whole-number arithmetic only */
const chance = (x: number, y: number, seed: number): number => { let n = (Math.imul(x, 0x27d4eb2d) ^ Math.imul(y, 0x165667b1) ^ seed) >>> 0; n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d) >>> 0; n = Math.imul(n ^ (n >>> 12), 0x297a2d39) >>> 0; return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };

/** slow uneven ground, about -1..1: chance at far-apart points, bent smoothly between them */
function dunes(w: number, h: number, cell: number, seed: number): Float32Array {
  const out = new Float32Array(w * h), cols = Math.ceil(w / cell) + 2, at = (i: number, j: number) => chance(i, j, seed) * 2 - 1;
  const row = new Float32Array(cols), next = new Float32Array(cols), xs = new Int32Array(w), us = new Float32Array(w);
  for (let x = 0; x < w; x += 1) { const g = x / cell; xs[x] = g | 0; const t = g - xs[x]; us[x] = t * t * (3 - 2 * t); }
  let held = -1;
  for (let y = 0; y < h; y += 1) {
    const g = y / cell, j = g | 0, t = g - j, v = t * t * (3 - 2 * t);
    if (j !== held) { for (let i = 0; i < cols; i += 1) { row[i] = at(i, j); next[i] = at(i, j + 1); } held = j; }
    for (let x = 0, k = y * w; x < w; x += 1, k += 1) { const i = xs[x], u = us[x], a = row[i] + (row[i + 1] - row[i]) * u, b = next[i] + (next[i + 1] - next[i]) * u; out[k] = a + (b - a) * v; }
  }
  return out;
}

/** a soft blur: three running averages each way, which is a bell curve near enough and costs the same at any width */
function soften(f: Float32Array, w: number, h: number, sigma: number): Float32Array {
  const r = Math.max(1, Math.round((Math.sqrt(4 * sigma * sigma + 1) - 1) / 2));
  let a = f, b: Float32Array = new Float32Array(f.length);
  const spare = new Float32Array(f.length), n = 1 / (2 * r + 1);
  for (let pass = 0; pass < 3; pass += 1) {
    for (let y = 0; y < h; y += 1) { const s = y * w, e = s + w - 1; let sum = a[s] * (r + 1); for (let i = 1; i < r; i += 1) sum += a[Math.min(e, s + i)]; for (let x = 0; x < w; x += 1) { sum += a[Math.min(e, s + x + r)]; b[s + x] = sum * n; sum -= a[Math.max(s, s + x - r)]; } }
    const sums = new Float32Array(w), c = pass === 0 ? spare : a, last = (h - 1) * w;
    for (let x = 0; x < w; x += 1) { let sum = b[x] * (r + 1); for (let i = 1; i < r; i += 1) sum += b[Math.min(last, i * w) + x]; sums[x] = sum; }
    for (let y = 0; y < h; y += 1) { const inn = Math.min(last, (y + r) * w), out = Math.max(0, (y - r) * w), k = y * w; for (let x = 0; x < w; x += 1) { sums[x] += b[inn + x]; c[k + x] = sums[x] * n; sums[x] -= b[out + x]; } }
    if (pass === 0) a = spare;
  }
  return b === a ? b : a;
}

/** the rivers' beds, 1 in the middle of each and 0 off it: thin where it rises, wide at its mouth */
function beds(g: Ground, f: number): Float32Array {
  const { w, h } = g.win, out = new Float32Array(w * h);
  for (const river of g.rivers) {
    const at = river.at, last = at.length / 2 - 1;
    for (let i = 0; i < last; i += 1) {
      const ax = at[2 * i], ay = at[2 * i + 1], dx = at[2 * i + 2] - ax, dy = at[2 * i + 3] - ay, d2 = dx * dx + dy * dy || 1, r = (1 + 0.9 * (river.from + ((river.to - river.from) * i) / last)) * f, reach = r + 1;
      const x1 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - reach)), x2 = Math.min(w - 1, Math.ceil(Math.max(ax, ax + dx) + reach)), y1 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - reach)), y2 = Math.min(h - 1, Math.ceil(Math.max(ay, ay + dy) + reach));
      for (let y = y1; y <= y2; y += 1) for (let x = x1; x <= x2; x += 1) {
        const px = x + 0.5 - ax, py = y + 0.5 - ay, u = clamp((px * dx + py * dy) / d2, 0, 1), ex = px - u * dx, ey = py - u * dy, v = clamp(reach - Math.sqrt(ex * ex + ey * ey), 0, 1), k = y * w + x;
        if (v > out[k]) out[k] = v;
      }
    }
  }
  return out;
}

/**
 * What grows, stamped into the sand's own height so that the one light falls on it too: a wood is small domes standing close, a marsh is short level strokes pressed in (the Wrizors' picture 01). Each stands on its own
 * uneven place, the same one every time, and only where its mask is; none stands in a river, on the shore or in a lake.
 */
function growth(Z: Float32Array, g: Ground, patch: Float32Array, bed: Float32Array, f: number): void {
  const { w, h } = g.win, { woods, marsh, sea, mere } = g;
  const stamp = (mask: Float32Array, dx: number, dy: number, seed: number, shore: number, put: (x: number, y: number, a: number) => void) => {
    const cols = Math.ceil(w / dx) + 1, rows = Math.ceil(h / dy) + 1;
    for (let j = 0; j < rows; j += 1) for (let i = 0; i < cols; i += 1) {
      const x = (i + (j % 2) * 0.5 + (chance(i, j, seed) - 0.5) * 0.7) * dx, y = (j + (chance(i, j, seed + 1) - 0.5) * 0.7) * dy, px = Math.round(x), py = Math.round(y);
      if (px < 0 || py < 0 || px >= w || py >= h) continue;
      const k = py * w + px;
      if (mask[k] < 0.35 + 0.3 * chance(i, j, seed + 2) || sea[k] > -shore * f || mere[k] < 6 * f || bed[k] > 0.05 || patch[k] < 0.05) continue;
      put(x, y, patch[k]);
    }
  };
  if (woods) stamp(woods, 15.5 * f, 13.5 * f, 317, 9, (x, y, a) => {
    const r = 6 * f, top = 8.4 * f * a;
    for (let v = Math.max(0, Math.floor(y - r)); v <= Math.min(h - 1, y + r); v += 1) for (let u = Math.max(0, Math.floor(x - r)); u <= Math.min(w - 1, x + r); u += 1) { const d = Math.sqrt((u - x) * (u - x) + (v - y) * (v - y)) / f; Z[v * w + u] += top * step(6, 2.2, d); }
  });
  if (marsh) stamp(marsh, 21 * f, 7.4 * f, 631, 3, (x, y, a) => {
    const half = 6 * f, low = 5 * f * a, thick = 2.4 * f;
    for (let v = Math.max(0, Math.floor(y - thick)); v <= Math.min(h - 1, y + thick); v += 1) for (let u = Math.max(0, Math.floor(x - half - thick)); u <= Math.min(w - 1, x + half + thick); u += 1) { const ex = Math.max(0, Math.abs(u - x) - half), ey = v - y, d = Math.sqrt(ex * ex + ey * ey) / f; Z[v * w + u] -= low * step(2.4, 0.5, d); }
  });
}

/** the heights a ridge is drawn at in 2D, in map units over the sea: none on a plain, close where a range is */
const RIDGES = [5, 12, 20, 29, 38, 47, 56, 65, 74];

export function sandPicture(g: Ground, look: SandLook): Uint8ClampedArray {
  const { w, h } = g.win, { height, sea: off, lake, mere } = g, n = w * h, f = g.u, raised = look.raised, bed = beds(g, f);
  const slow = dunes(w, h, 190 * f, 7), fine = dunes(w, h, 42 * f, 11), bays = dunes(w, h, 24 * f, 17);
  const Z = new Float32Array(n), patch = new Float32Array(n), sea = new Float32Array(n);
  const lift = new Float32Array(n);
  for (let k = 0; k < n; k += 1) lift[k] = height[k];
  const near = soften(lift, w, h, Math.max(0.7, 1.4 * f)), wide = soften(lift, w, h, 10 * f);
  const dug = soften(bed, w, h, Math.max(0.7, 1.6 * f)), banks = soften(bed, w, h, 6.5 * f);
  const wave = (2 * Math.PI) / (17 * f);
  for (let y = 0, k = 0; y < h; y += 1) for (let x = 0; x < w; x += 1, k += 1) {
    // the patch the map lies in: a soft uneven round, never a box
    const ex = Math.abs((x / w - 0.5) / 0.5), ey = Math.abs((y / h - 0.5) / 0.5), ex2 = ex * ex, ey2 = ey * ey;
    const m = 1 - step(0.7, 0.945, Math.sqrt(Math.sqrt(ex2 * ex2 + ey2 * ey2)) + slow[k] * 0.05);
    patch[k] = m;
    let z = (slow[k] * 5.5 + fine[k] * 0.35) * f;
    if (m > 0.001) {
      // sand has no ruler's edge: the shore wanders a few units about the line every look draws, so a straight coast still has its small bays (Fable, Dec 23, 7:47 pm)
      const s = -off[k] / f + bays[k] * 5 + fine[k] * 3, still = lake[k], m2 = mere[k] / f, lip = 7.5 * step(-6, 6, s) + 3.6 * Math.exp(-(((s - 9) / 5.4) ** 2)) - 3.4 * Math.exp(-(((s + 8) / 5.4) ** 2));
      z += m * f * (lip - 11 * dug[k] + 5.5 * banks[k] - 5 * still + 3 * Math.exp(-(((m2 - 6) / 5.4) ** 2)));
      const out = step(-14, -40, s);
      sea[k] = m * out;
      if (raised) {
        const p = wave * (x * 0.34 + y * 0.94 + (slow[k] * 34 + fine[k] * 3.4) * f), rip = Math.sin(p) + 0.35 * Math.sin(2 * p + 0.8);
        z += m * f * (near[k] * 0.46 + wide[k] * 0.3) + rip * f * m * (0.9 * Math.max(out, still * 0.6) + 0.15 * (1 - out) * Math.exp(-wide[k] * 0.12));
      } else if (s < 0 && s > -76) {
        const lane = (-s - 5) / 11, d = (lane - Math.round(lane)) * 11;   // the coast's own lines, out to sea, each fainter
        if (lane > 0.5) z += m * f * 3.1 * Math.exp(-((d / 2.7) ** 2)) * (1 - step(46, 76, -s));
      }
    }
    Z[k] = z;
  }
  if (!raised) {
    const plain = soften(lift, w, h, 11 * f);   // the wear of the slopes is for the raised land: a line keeps to the lie of the ground
    // each height a ridge of sand: how far a point is from its line is its height over the line, by how steep the ground is there
    for (let y = 1; y < h - 1; y += 1) for (let x = 1, k = y * w + 1; x < w - 1; x += 1, k += 1) {
      const v = plain[k]; if (v < 2 || patch[k] < 0.01) continue;
      const sx = plain[k + 1] - plain[k - 1], sy = plain[k + w] - plain[k - w], steep = Math.sqrt(sx * sx + sy * sy) / 2 + 1e-6;
      let best = 1e9; for (const r of RIDGES) { const d = Math.abs(v - r); if (d < best) best = d; }
      const away = best / steep / f; if (away < 9) Z[k] += patch[k] * f * 4.6 * Math.exp(-((away / 2.5) ** 2));
    }
  }
  if (g.woods || g.marsh) growth(Z, g, patch, bed, f);
  const out = new Uint8ClampedArray(n * 4), { lo, mid, hi, top, sea: deep } = look.sand, night = look.night, gain = (night ? 1.55 : 1.35) * 0.62, grain = night ? 2.4 : 3.3;
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const k = y * w + x, a = patch[k]; if (a < 0.004) continue;
    const l = x > 0 ? k - 1 : k, r = x < w - 1 ? k + 1 : k, u = y > 0 ? k - w : k, d = y < h - 1 ? k + w : k;
    const v = clamp(0.4 + (((Z[r] - Z[l]) / 2) * 0.62 + ((Z[d] - Z[u]) / 2) * 0.72) * gain, 0, 1.25);   // ground that rises to the right and downward faces the upper left, where the light is
    const dn = clamp((0.4 - v) / 0.4, 0, 1), up = clamp((v - 0.4) / 0.42, 0, 1), tt = clamp((v - 0.82) / 0.34, 0, 1), under = sea[k] * 0.75, dust = (chance(x, y, 9) + chance(x, y, 23) - 1) * 2.2 * grain;
    const ember = night ? 0.62 + 0.56 * Math.exp(-(((x / w - 0.34) / 0.62) ** 2 + ((y / h - 0.2) / 0.95) ** 2)) : 1;   // the last red light comes in low from the upper left and dies away
    for (let c = 0; c < 3; c += 1) {
      let q = mid[c] + (deep[c] - mid[c]) * under; q += (lo[c] - q) * dn; q += (hi[c] - q) * up; q += (top[c] - q) * tt;
      out[k * 4 + c] = (q + dust) * ember;
    }
    out[k * 4 + 3] = 255 * a;
  }
  return out;
}
