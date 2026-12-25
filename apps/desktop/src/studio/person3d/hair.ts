// @ts-nocheck
// PEOPLE IN 3D (INK; Nick, Dec 24: yes, a trial; Fable's brief people-3d-brief-dec24.md). Hair grown strand by strand, numbers only. The shapes and the hands are Fable's trial's (fable-orders/people-3d), brought in as they were.
import { unit, cross, dot, sub } from './body';
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Nearest point of what she is made of, to keep hair and cloth outside of her. A box of small cells, each knowing the point nearest to it: worked out once for a shape, then every question is one look. */
export class Near {
  constructor(sets, lo, hi, cell = .075) {
    let n = 0; for (const s of sets) n += s.p.length / 3; this.p = new Float32Array(n * 3); this.n = new Float32Array(n * 3); let k = 0;
    this.c = cell; this.lo = lo; const nx = this.nx = Math.ceil((hi[0] - lo[0]) / cell) + 1, ny = this.ny = Math.ceil((hi[1] - lo[1]) / cell) + 1, nz = this.nz = Math.ceil((hi[2] - lo[2]) / cell) + 1; const G = this.g = new Int32Array(nx * ny * nz).fill(-1), D = new Float32Array(nx * ny * nz).fill(1e9);
    for (const s of sets) for (let i = 0; i < s.p.length; i += 3) {
      const x = s.p[i], y = s.p[i + 1], z = s.p[i + 2]; if (x < lo[0] || y < lo[1] || z < lo[2] || x > hi[0] || y > hi[1] || z > hi[2]) continue; const o = k * 3; this.p[o] = x; this.p[o + 1] = y; this.p[o + 2] = z; this.n[o] = s.n[i]; this.n[o + 1] = s.n[i + 1]; this.n[o + 2] = s.n[i + 2];
      const X = Math.round((x - lo[0]) / cell), Y = Math.round((y - lo[1]) / cell), Z = Math.round((z - lo[2]) / cell), q = (Z * ny + Y) * nx + X, d = (X * cell + lo[0] - x) ** 2 + (Y * cell + lo[1] - y) ** 2 + (Z * cell + lo[2] - z) ** 2; if (d < D[q]) { D[q] = d; G[q] = k; } k++;
    }
    const P = this.p, at = (q, X, Y, Z, w) => { const j = G[w]; if (j < 0) return; const o = j * 3, dx = X * cell + lo[0] - P[o], dy = Y * cell + lo[1] - P[o + 1], dz = Z * cell + lo[2] - P[o + 2], d = dx * dx + dy * dy + dz * dz; if (d < D[q]) { D[q] = d; G[q] = j; } };
    const sy = nx, sz = nx * ny;
    for (let pass = 0; pass < 2; pass++) {
      for (let Z = 0; Z < nz; Z++) for (let Y = 0; Y < ny; Y++) for (let X = 0, q = (Z * ny + Y) * nx; X < nx; X++, q++) { if (X) at(q, X, Y, Z, q - 1); if (Y) { at(q, X, Y, Z, q - sy); if (X) at(q, X, Y, Z, q - sy - 1); if (X < nx - 1) at(q, X, Y, Z, q - sy + 1); } if (Z) { at(q, X, Y, Z, q - sz); if (Y) at(q, X, Y, Z, q - sz - sy); if (Y < ny - 1) at(q, X, Y, Z, q - sz + sy); if (X) at(q, X, Y, Z, q - sz - 1); if (X < nx - 1) at(q, X, Y, Z, q - sz + 1); } }
      for (let Z = nz - 1; Z >= 0; Z--) for (let Y = ny - 1; Y >= 0; Y--) for (let X = nx - 1, q = (Z * ny + Y) * nx + nx - 1; X >= 0; X--, q--) { if (X < nx - 1) at(q, X, Y, Z, q + 1); if (Y < ny - 1) { at(q, X, Y, Z, q + sy); if (X) at(q, X, Y, Z, q + sy - 1); if (X < nx - 1) at(q, X, Y, Z, q + sy + 1); } if (Z < nz - 1) { at(q, X, Y, Z, q + sz); if (Y) at(q, X, Y, Z, q + sz - sy); if (Y < ny - 1) at(q, X, Y, Z, q + sz + sy); if (X) at(q, X, Y, Z, q + sz - 1); if (X < nx - 1) at(q, X, Y, Z, q + sz + 1); } }
    }
  }
  find(x, y, z) { const c = this.c, l = this.lo, X = Math.round((x - l[0]) / c), Y = Math.round((y - l[1]) / c), Z = Math.round((z - l[2]) / c); if (X < 0 || Y < 0 || Z < 0 || X >= this.nx || Y >= this.ny || Z >= this.nz) return -1; return this.g[(Z * this.ny + Y) * this.nx + X]; }
  /** how far above her a point is, and which way is out */
  over(q) { const k = this.find(q[0], q[1], q[2]); if (k < 0) return null; const o = k * 3, n = [this.n[o], this.n[o + 1], this.n[o + 2]]; return { s: (q[0] - this.p[o]) * n[0] + (q[1] - this.p[o + 1]) * n[1] + (q[2] - this.p[o + 2]) * n[2], n }; }
  /** pushes a point out to `off` above her; says the outward way, or null when nothing is near */
  push(q, off) { const k = this.find(q[0], q[1], q[2]); if (k < 0) return null; const o = k * 3, nx = this.n[o], ny = this.n[o + 1], nz = this.n[o + 2]; const s = (q[0] - this.p[o]) * nx + (q[1] - this.p[o + 1]) * ny + (q[2] - this.p[o + 2]) * nz; if (s < off && s > -.6) { const m = off - s; q[0] += nx * m; q[1] += ny * m; q[2] += nz * m; return [nx, ny, nz]; } return null; }
}
/** Picks places on a skin at random, more where `weight` is more. */
export function scatter(tris, pos, nor, weight, n, R) {
  const cum = []; let s = 0; const id = [];
  for (let i = 0; i < tris.length; i += 3) { const [a, b, c] = [tris[i], tris[i + 1], tris[i + 2]], w = (weight[a] + weight[b] + weight[c]) / 3; if (w < .02) continue; const A = [pos[a * 3], pos[a * 3 + 1], pos[a * 3 + 2]], B = [pos[b * 3], pos[b * 3 + 1], pos[b * 3 + 2]], C = [pos[c * 3], pos[c * 3 + 1], pos[c * 3 + 2]]; const x = cross(sub(B, A), sub(C, A)); s += Math.hypot(...x) * w; cum.push(s); id.push(i); }
  const out = []; if (!s) return out;
  for (let k = 0; k < n; k++) { const r = R() * s; let lo = 0, hi = cum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < r) lo = m + 1; else hi = m; } const i = id[lo]; let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v, [a, b, c] = [tris[i], tris[i + 1], tris[i + 2]]; const g = (f, d) => f[a * 3 + d] * w + f[b * 3 + d] * u + f[c * 3 + d] * v; const W = weight[a] * w + weight[b] * u + weight[c] * v; if (R() > W * 1.4) { continue; } out.push({ p: [g(pos, 0), g(pos, 1), g(pos, 2)], n: unit([g(nor, 0), g(nor, 1), g(nor, 2)]), w: W, tri: i, u, v }); }
  return out;
}
/** Grows the strands. Each is `S` points; the answer is one long list of points, each with how far along it is, its own chance number and its thickness. */
export function grow(roots, near, o, seed = 7) {
  const R = rng(seed), S = o.seg || 14, n = roots.length, P = new Float32Array(n * S * 3), T = new Float32Array(n * S), Q = new Float32Array(n);
  const C = o.center, eyeY = o.eyeY, G = o.gravity ?? .3, clumps = Math.max(1, o.clumps || 1), wob = o.wob ?? .12;
  const guide = []; for (let c = 0; c < clumps; c++) guide.push([R() * 6.283, R(), R()]);
  for (let s = 0; s < n; s++) {
    const r = roots[s]; let p = [...r.p]; const cl = Math.floor(((r.p[0] * 3.1 + r.p[2] * 2.3 + r.p[1] * 1.7 + 50) * 997 % 1) * clumps + R() * .6) % clumps, g = guide[cl]; Q[s] = R();
    const f = o.flow(r.p, r.n, R), len = (typeof o.length === 'function' ? o.length(r.p, r.n, R) : o.length) * (1 - (o.uneven ?? .14) * R()), step = len / (S - 1); let d = unit([f[0] + r.n[0] * o.lift + (R() - .5) * wob, f[1] + r.n[1] * o.lift + (R() - .5) * wob, f[2] + r.n[2] * o.lift + (R() - .5) * wob]);
    const off = (o.off ?? .03) + (o.thick ?? .08) * R(); let tied = !!o.tie, along = 0; const ph = o.oneCurl ? g[0] + g[1] * 2 : R() * 6.283 * (o.tight ? 1 : .25) + g[0], hand = R() < .5 ? -1 : 1; const strandInTie = [(R() - .5), (R() - .5), (R() - .5)], third = Math.floor(R() * 3);
    let gone = 0;
    for (let i = 0; i < S; i++) {
      const t = i / (S - 1), k = (s * S + i) * 3; let q = p;
      if (o.curl && i) { const side = unit(cross(d, Math.abs(d[1]) < .9 ? [0, 1, 0] : [1, 0, 0])), up = cross(side, d), a = o.curl * Math.min(1, t * (o.tight ? 5 : 2.2)), w = ph + hand * along * (o.freq || 6); q = [p[0] + a * (side[0] * Math.cos(w) + up[0] * Math.sin(w)), p[1] + a * (side[1] * Math.cos(w) + up[1] * Math.sin(w)), p[2] + a * (side[2] * Math.cos(w) + up[2] * Math.sin(w))]; near.push(q, .02); }
      P[k] = q[0]; P[k + 1] = q[1]; P[k + 2] = q[2]; T[s * S + i] = t;
      if (i === S - 1) break; along += step;
      if (tied) { const to = sub(o.tie, p), l = Math.hypot(...to); if (l < step * 1.6 + .05) { tied = false; p = [o.tie[0] + strandInTie[0] * .1, o.tie[1] + strandInTie[1] * .1, o.tie[2] + strandInTie[2] * .1]; gone = i; d = unit(o.tail || [0, -.3, -1]); continue; } d = unit([to[0] / l + d[0] * .25, to[1] / l + d[1] * .25, to[2] / l + d[2] * .25]); }
      else if (o.bun && gone) { const a = ph + (i - gone) * 1.25, b = (Q[s] - .5) * 2.2, rr = o.bun * (.72 + .28 * strandInTie[0]); p = [o.tie[0] + rr * Math.cos(a) * Math.cos(b * .7), o.tie[1] + rr * Math.sin(a) * Math.cos(b * .7), o.tie[2] - o.bun * .55 + rr * Math.sin(b) * .8]; continue; }
      else if (o.braid && gone) { const L = o.braid * (i - gone) / Math.max(1, S - 1 - gone), a = L * 7.5 + third * 2.094, ta = 1 - .55 * L / o.braid; const cx = o.tie[0], cy = o.tie[1] - L, cz = o.tie[2] - .1; const m = [cx + .13 * ta * Math.sin(a) + strandInTie[0] * .11 * ta, cy, cz + .07 * ta * Math.sin(2 * a) + strandInTie[2] * .1 * ta]; near.push(m, .12); p = m; continue; }
      else { const tk = o.tuck && i > 1 ? o.tuck(p) : null; if (tk) d = unit([d[0] + tk[0] * .9, d[1] + tk[1] * .9, d[2] + tk[2] * .9]); const gr = G * (.35 + 1.1 * t); d = unit([d[0] * (1 - gr) + (o.pull ? o.pull[0] * gr : 0), d[1] * (1 - gr) - gr, d[2] * (1 - gr) + (o.pull ? o.pull[2] * gr : 0)]); if (gone) d = unit([d[0] + strandInTie[0] * .1, d[1], d[2] + strandInTie[2] * .1]); }
      p = [p[0] + d[0] * step, p[1] + d[1] * step, p[2] + d[2] * step];
      if (o.lie && !gone) { const h = near.over(p); const lay = h ? (h.n[1] > .12 ? 1 : h.n[1] > -.25 ? (h.n[1] + .25) / .37 : 0) : 0; if (lay > 0 && h.s < .9) { const want = off * Math.min(1, .3 + t * 4), m = (want - h.s) * (h.s < want ? 1 : o.lie * lay); p = [p[0] + h.n[0] * m, p[1] + h.n[1] * m, p[2] + h.n[2] * m]; const i2 = dot(d, h.n); if (i2 > 0 || h.s < want) d = unit([d[0] - h.n[0] * i2, d[1] - h.n[1] * i2, d[2] - h.n[2] * i2]); } }
      for (let z = 0; z < 2; z++) { const o2 = near.push(p, off * Math.min(1, .25 + t * 5) + (o.fall ?? 0) * t); if (o2) { const i2 = dot(d, o2); if (i2 < 0) d = unit([d[0] - o2[0] * i2 * 1.02, d[1] - o2[1] * i2 * 1.02, d[2] - o2[2] * i2 * 1.02]); if (o.neckY !== undefined && p[1] < o.neckY && o2[1] > .3) { const f = p[2] > o.neckZ ? 1 : -1; d = unit([d[0] * .55, d[1], d[2] + f * .85 * o2[1]]); } } else break; }
      void C; void eyeY;
    }
  }
  return { P, T, Q, S, n };
}
