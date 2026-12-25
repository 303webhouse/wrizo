// @ts-nocheck
// PEOPLE IN 3D (INK; Nick, Dec 24: yes, a trial; Fable's brief people-3d-brief-dec24.md). Clothes cut from the body, numbers only. The shapes and the hands are Fable's trial's (fable-orders/people-3d), brought in as they were.
const TAU = Math.PI * 2;
function blurRing(a, n, k) { const o = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0, w = 0; for (let j = -k; j <= k; j++) { const q = k + 1 - Math.abs(j); s += q * a[(i + j + n) % n]; w += q; } o[i] = s / w; } return o; }
function fillRing(a, n) { let any = false; for (let i = 0; i < n; i++) if (a[i] > 0) any = true; if (!any) return false; const o = a.slice(); for (let i = 0; i < n; i++) if (!(a[i] > 0)) { let l = 1, r = 1; while (!(a[(i - l + n * 8) % n] > 0)) l++; while (!(a[(i + r) % n] > 0)) r++; o[i] = (a[(i - l + n * 8) % n] * r + a[(i + r) % n] * l) / (l + r); } a.set(o); return true; }
/** How far out she reaches at each height and all round, from points. */
export function reach(points, cx, cz, top, bottom, NY, NA, pow = 1) {
  const R = new Float32Array(NY * NA), H = top - bottom, inv = 1 / pow;
  for (const { p, keep } of points) for (let i = 0; i < p.length; i += 3) { if (keep && !keep(p[i], p[i + 1], p[i + 2], i / 3)) continue; const u = (top - p[i + 1]) / H; if (u < -.03 || u > 1.03) continue; const fy = Math.pow(Math.max(0, u), inv) * (NY - 1); const x = p[i] - cx, z = p[i + 2] - cz, r = Math.hypot(x, z), a = ((Math.atan2(x, z) / TAU) * NA + NA) % NA; for (const y of [Math.floor(fy), Math.ceil(fy)]) { if (y < 0 || y >= NY) continue; for (const q of [Math.floor(a), Math.ceil(a) % NA]) { const k = y * NA + q; if (r > R[k]) R[k] = r; } } }
  let last = null; for (let y = 0; y < NY; y++) { const row = R.subarray(y * NA, y * NA + NA); if (!fillRing(row, NA)) { if (last) row.set(last); } last = row.slice(); } for (let y = NY - 2; y >= 0; y--) { const row = R.subarray(y * NA, y * NA + NA); if (!(row[0] > 0)) row.set(R.subarray((y + 1) * NA, (y + 2) * NA)); }
  return { R, NY, NA, cx, cz, top, bottom, at: (y) => top - H * Math.pow(y / (NY - 1), pow) };
}
/** Cloth that hangs: at each height no nearer in than what holds it up from above, opening and folding on its way down. */
export function hang(g, o) {
  const { NY, NA } = g, R = new Float32Array(NY * NA), P = new Float32Array(NY * (NA + 1) * 3), uv = new Float32Array(NY * (NA + 1) * 2), rnd = o.rnd; const ph = [rnd() * 6, rnd() * 6, rnd() * 6]; let acc = null;
  for (let y = 0; y < NY; y++) {
    let row = Float32Array.from(g.R.subarray(y * NA, y * NA + NA), (r) => r + o.off); row = blurRing(row, NA, o.soft ?? 4);
    if (acc) for (let a = 0; a < NA; a++) row[a] = Math.max(row[a], acc[a] * (o.cling ?? 1) + (o.flare ?? .004) * (g.at(y - 1) - g.at(y)) / ((g.top - g.bottom) / (NY - 1))); acc = row; R.set(row, y * NA);
  }
  for (let pass = 0; pass < (o.even ?? 2); pass++) for (let a = 0; a < NA; a++) for (let y = 1; y < NY - 1; y++) R[y * NA + a] = Math.max(R[y * NA + a], (R[(y - 1) * NA + a] + R[(y + 1) * NA + a]) / 2);
  const n1 = o.folds ?? 13;
  for (let y = 0; y < NY; y++) { const Y = g.at(y), t = (g.top - Y) / (g.top - g.bottom), deep = (o.depth ?? .16) * Math.pow(t, o.when ?? .8); const [e0, e1] = o.span ? o.span(t) : [0, 1]; for (let a = 0; a <= NA; a++) { const fa = (e0 + (e1 - e0) * a / NA) * NA, q0 = Math.floor(fa) % NA, q1 = (q0 + 1) % NA, fr = fa - Math.floor(fa), th = fa / NA * TAU; const w = Math.sin(th * n1 + ph[0] + .5 * Math.sin(t * 3 + ph[1])) * .62 + Math.sin(th * (n1 * 2 - 3) + ph[2] + t * 1.1) * .25 + Math.sin(th * 5 + ph[1]) * .3; const r = R[y * NA + q0] * (1 - fr) + R[y * NA + q1] * fr + deep * (w * .5 + .5) - (o.gather ? o.gather * Math.exp(-t * 14) : 0) + (o.lip ? o.lip * Math.exp(-(g.top - Y) / .12) : 0); const k = y * (NA + 1) + a; P[k * 3] = g.cx + Math.sin(th) * r * (o.wide ?? 1); P[k * 3 + 1] = Y + (o.lift ? o.lift(th, t) : 0); P[k * 3 + 2] = g.cz + Math.cos(th) * r; uv[k * 2] = a / NA; uv[k * 2 + 1] = t; } }
  const idx = []; const from = o.from ?? 0, to = o.to ?? NA; for (let y = 0; y < NY - 1; y++) for (let a = 0; a < NA; a++) { if (o.open && o.open(a / NA, y / (NY - 1))) continue; void from; void to; const i = y * (NA + 1) + a, j = i + NA + 1; idx.push(i, j, i + 1, i + 1, j, j + 1); }
  return { P, uv, I: Uint32Array.from(idx), R };
}
/** A boot: a round leg down to the ankle and a smooth foot, no toes. */
export function boot(p, side, ground, topY, o) {
  const pts = []; for (let i = 0; i < p.length; i += 3) if (Math.sign(p[i]) === side) pts.push([p[i], p[i + 1], p[i + 2]]);
  const out = []; const ankle = ground + 1.05, NA = 40;
  const ringAlong = (levels, pick, center, plane, put, extra, shut = false) => { // levels: where along; pick: which points; plane: the two coordinates; put: back to a place
    const rows = []; for (const L of levels) { const near = pts.filter((q) => pick(q, L)); if (near.length < 3) continue; const c = center(near), r = new Float32Array(NA); for (const q of near) { const [u, v] = plane(q, c); const d = Math.hypot(u, v), a = ((Math.atan2(u, v) / TAU) * NA + NA) % NA; for (const k of [Math.floor(a), Math.ceil(a) % NA]) if (d > r[k]) r[k] = d; } fillRing(r, NA); rows.push({ L, c, r: blurRing(r, NA, 3), near }); }
    for (let pass = 0; pass < 5; pass++) { const was = rows.map((w) => ({ r: w.r.slice(), c: w.c.slice() })); for (let y = 1; y < rows.length - 1; y++) { for (let a = 0; a < NA; a++) rows[y].r[a] = was[y].r[a] * .5 + (was[y - 1].r[a] + was[y + 1].r[a]) * .25; for (let d = 0; d < 3; d++) rows[y].c[d] = was[y].c[d] * .5 + (was[y - 1].c[d] + was[y + 1].c[d]) * .25; } }
    for (let y = 1; y < rows.length - 1; y++) for (let a = 0; a < NA; a++) rows[y].r[a] = Math.max(rows[y].r[a], (rows[y - 1].r[a] + rows[y + 1].r[a]) / 2 - .01);
    // near its top the boot follows the leg's own bulge: smoothed there, a long calf's leggings came through it
    if (!shut) rows.forEach((w, y) => { const near = Math.max(0, 1 - y / (rows.length - 1) / .25); if (!near) return; let r = new Float32Array(NA); for (const q of w.near) { const [u, v] = plane(q, w.c), d = Math.hypot(u, v), a = ((Math.atan2(u, v) / TAU) * NA + NA) % NA; for (const k of [Math.floor(a), Math.ceil(a) % NA]) if (d > r[k]) r[k] = d; } fillRing(r, NA); r = blurRing(r, NA, 2); for (let a = 0; a < NA; a++) w.r[a] += Math.max(0, r[a] - w.r[a]) * near; });
    const P = new Float32Array(rows.length * (NA + 1) * 3), uv = new Float32Array(rows.length * (NA + 1) * 2), I = []; rows.forEach((w, y) => { for (let a = 0; a <= NA; a++) { const th = a / NA * TAU, k0 = extra ? extra(y / (rows.length - 1), th) : 1, r = w.r[a % NA] * k0 + o.off * (shut ? Math.min(1, k0 * 4) : 1); const q = put(w.L, w.c, Math.sin(th) * r, Math.cos(th) * r); const k = y * (NA + 1) + a; P[k * 3] = q[0]; P[k * 3 + 1] = Math.max(ground - .1, q[1]); P[k * 3 + 2] = q[2]; uv[k * 2] = a / NA; uv[k * 2 + 1] = y / (rows.length - 1); } }); for (let y = 0; y < rows.length - 1; y++) for (let a = 0; a < NA; a++) { const i = y * (NA + 1) + a, j = i + NA + 1; I.push(i, j, i + 1, i + 1, j, j + 1); } return { P, uv, I: Uint32Array.from(I) };
  };
  const step = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1)); const mid = (l, d) => { let a = 1e9, b = -1e9; for (const q of l) { a = Math.min(a, q[d]); b = Math.max(b, q[d]); } return (a + b) / 2; };
  out.push(ringAlong(step(topY, ground + .25, 26), (q, L) => Math.abs(q[1] - L) < .14 && (L > ankle || q[2] < (o.heelZ ?? 0) + 1.15), (l) => [mid(l, 0), 0, mid(l, 2)], (q, c) => [q[0] - c[0], q[2] - c[2]], (L, c, u, v) => [c[0] + u, L, c[2] + v], (t, th) => 1 + .05 * Math.max(0, 1 - Math.abs(t - .78) * 6) * Math.cos(th * 2 + 1) + .13 * Math.max(0, 1 - t / .2)));   // open at the top, so it stands clear of the leggings that end in it
  const foot = pts.filter((q) => q[1] < ankle + .1), z0 = Math.min(...foot.map((q) => q[2])), z1 = Math.max(...foot.map((q) => q[2]));
  out.push(ringAlong(step(z0 - .06, z1 + .2, 30), (q, L) => q[1] < ankle && Math.abs(q[2] - Math.min(z1 - .06, Math.max(z0 + .06, L))) < .16, (l) => [mid(l, 0), Math.max(ground + .16, mid(l, 1)), 0], (q, c) => [q[0] - c[0], q[1] - c[1]], (L, c, u, v) => [c[0] + u, c[1] + v, L], (t) => { const e = t < .08 ? 1 - t / .08 : t > .82 ? (t - .82) / .18 : 0; return Math.sqrt(Math.max(0, 1 - e * e)); }, true));   // shut at the toe and the heel: each end was an open ring, a hole (Fable, Dec 24)
  return out;
}
