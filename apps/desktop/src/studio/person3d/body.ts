// @ts-nocheck
// PEOPLE IN 3D (INK; Nick, Dec 24: yes, a trial; Fable's brief people-3d-brief-dec24.md). The body and its skin: MakeHuman's (CC0), numbers only. The shapes and the hands are Fable's trial's (fable-orders/people-3d), brought in as they were.
export function reader(H, buf) {
  const T = { '<i2': Int16Array, '|i1': Int8Array, '<u2': Uint16Array, '|u1': Uint8Array };
  return (n) => { const [o, c, t] = H[n]; return new T[t](buf, o, c); };
}
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const tri = (x) => (x < .5 ? { mi: 1 - 2 * x, av: 2 * x, ma: 0 } : { mi: 0, av: 2 - 2 * x, ma: 2 * x - 1 });

export class Body {
  constructor(H, buf) {
    this.H = H; this.get = reader(H, buf); this.N = H.N;
    const v = this.get('v'); this.base = Float32Array.from(v, (x) => x / 3000);
    this.B = this.get('B'); this.k = H.k; this.mn = H.mn; this.C = H.C;
    this.D = H.D.map((d) => { const r = { n: d.n, g: d.g }; for (const s of ['neg', 'pos']) if (d[s]) r[s] = { i: this.get(d[s][0] + 'i'), q: this.get(d[s][0] + 'q'), m: d[s][1] }; return r; });
    this.wi = this.get('wi'); this.ww = this.get('ww'); this.bones = H.bones; this.bi = Object.fromEntries(H.bones.map((b, i) => [b[0], i]));
    this.shape = new Float32Array(this.N * 3); this.posed = new Float32Array(this.N * 3);
  }
  /** her numbers -> the still body */
  morph(s) {
    const { base, B, k, C, mn, shape } = this, L = base.length;
    const sx = { f: 1 - s.sex, m: s.sex }, ag = { y: 1 - s.age, o: s.age }, mu = tri(s.muscle), we = tri(s.weight), ht = { min: clamp(1 - 2 * s.height), max: clamp(2 * s.height - 1) };
    const es = s.eth[0] + s.eth[1] + s.eth[2] || 1, c = new Float32Array(k);
    for (let t = 0; t < mn.length; t++) {
      const m = mn[t]; let w = sx[m[1]] * ag[m[2]];
      if (m[0] === 'u') w *= mu[m[3]] * we[m[4]]; else if (m[0] === 'r') w *= s.eth[m[3]] / es; else w *= ht[m[3]];
      if (w) for (let j = 0; j < k; j++) c[j] += w * C[t][j];
    }
    shape.set(base);
    for (let j = 0; j < k; j++) { const cj = c[j]; if (!cj) continue; const o = j * L; for (let i = 0; i < L; i++) shape[i] += cj * B[o + i]; }
    this.D.forEach((d, n) => {
      const x = s.d[n] || 0; if (!x) return; const p = x < 0 ? d.neg : d.pos; if (!p) return; const m = Math.abs(x) * p.m, I = p.i, Q = p.q;
      for (let e = 0; e < I.length; e++) { const a = I[e] * 3, b = e * 3; shape[a] += m * Q[b]; shape[a + 1] += m * Q[b + 1]; shape[a + 2] += m * Q[b + 2]; }
    });
  }
  mean(idx, a = this.shape) { let x = 0, y = 0, z = 0; for (const i of idx) { x += a[i * 3]; y += a[i * 3 + 1]; z += a[i * 3 + 2]; } const n = idx.length; return [x / n, y / n, z / n]; }
  /** stand her: `turn` maps a bone's name to a whole rotation (3x3) in the still body's own axes */
  pose(turn) {
    const nb = this.bones.length, M = new Float32Array(nb * 12), heads = this.bones.map((b) => this.mean(b[2])), rot = new Array(nb); this.heads = heads; this.at = new Array(nb);
    for (let b = 0; b < nb; b++) {
      const [name, par] = this.bones[b], h = heads[b]; const R = turn[name] || (par < 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : rot[par]); rot[b] = R;
      let px = h[0], py = h[1], pz = h[2];
      if (par >= 0) { const o = par * 12; const x = h[0], y = h[1], z = h[2]; px = M[o] * x + M[o + 1] * y + M[o + 2] * z + M[o + 3]; py = M[o + 4] * x + M[o + 5] * y + M[o + 6] * z + M[o + 7]; pz = M[o + 8] * x + M[o + 9] * y + M[o + 10] * z + M[o + 11]; }
      this.at[b] = [px, py, pz];
      const o = b * 12; for (let r = 0; r < 3; r++) { M[o + r * 4] = R[r * 3]; M[o + r * 4 + 1] = R[r * 3 + 1]; M[o + r * 4 + 2] = R[r * 3 + 2]; M[o + r * 4 + 3] = [px, py, pz][r] - (R[r * 3] * h[0] + R[r * 3 + 1] * h[1] + R[r * 3 + 2] * h[2]); }
    }
    const { shape, posed, wi, ww, N } = this; this.M = M; this.rot = rot;
    for (let i = 0; i < N; i++) {
      const x = shape[i * 3], y = shape[i * 3 + 1], z = shape[i * 3 + 2]; let X = 0, Y = 0, Z = 0;
      for (let j = 0; j < 4; j++) { const w = ww[i * 4 + j] / 255; if (!w) continue; const o = wi[i * 4 + j] * 12; X += w * (M[o] * x + M[o + 1] * y + M[o + 2] * z + M[o + 3]); Y += w * (M[o + 4] * x + M[o + 5] * y + M[o + 6] * z + M[o + 7]); Z += w * (M[o + 8] * x + M[o + 9] * y + M[o + 10] * z + M[o + 11]); }
      let s = 0; for (let j = 0; j < 4; j++) s += ww[i * 4 + j] / 255; posed[i * 3] = X / s; posed[i * 3 + 1] = Y / s; posed[i * 3 + 2] = Z / s;
    }
  }
}

/** One round of Catmull-Clark, as a table of weights worked out once: a face list (four corners each, a three-cornered one repeats a corner) in, a smoother one out. */
export function smoother(quads, vcount) {
  const nf = quads.length / 4, edges = new Map(), faceV = [], used = new Uint8Array(vcount), key = (a, b) => (a < b ? a * 1048576 + b : b * 1048576 + a);
  const vf = new Map(), ve = new Map(); const push = (m, k, v) => { const l = m.get(k); if (l) l.push(v); else m.set(k, [v]); };
  for (let f = 0; f < nf; f++) {
    const c = []; for (let j = 0; j < 4; j++) { const v = quads[f * 4 + j]; if (!c.length || (c[c.length - 1] !== v && c[0] !== v)) c.push(v); }
    faceV.push(c); for (let j = 0; j < c.length; j++) { const a = c[j], b = c[(j + 1) % c.length]; used[a] = 1; push(vf, a, f); const k = key(a, b); let e = edges.get(k); if (!e) { e = { a, b, f: [], id: edges.size }; edges.set(k, e); push(ve, a, e); push(ve, b, e); } e.f.push(f); }
  }
  const old = [], map = new Int32Array(vcount).fill(-1); for (let i = 0; i < vcount; i++) if (used[i]) { map[i] = old.length; old.push(i); }
  const nv = old.length, ne = edges.size, total = nv + ne + nf, ptr = new Uint32Array(total + 1), idx = [], wt = [];
  const row = (m) => { for (const [i, w] of m) { idx.push(i); wt.push(w); } }; const addTo = (m, i, w) => m.set(i, (m.get(i) || 0) + w);
  let r = 0;
  for (const v of old) {
    const m = new Map(), es = ve.get(v), fs = vf.get(v), rim = es.filter((e) => e.f.length < 2);
    if (rim.length === 2) { addTo(m, v, .75); for (const e of rim) addTo(m, e.a === v ? e.b : e.a, .125); }
    else if (rim.length) addTo(m, v, 1);
    else { const n = es.length; addTo(m, v, (n - 3) / n); for (const f of fs) for (const u of faceV[f]) addTo(m, u, 1 / (n * fs.length * faceV[f].length)); for (const e of es) { addTo(m, e.a, 1 / (n * n)); addTo(m, e.b, 1 / (n * n)); } }
    row(m); ptr[++r] = idx.length;
  }
  for (const e of edges.values()) { const m = new Map(); if (e.f.length < 2) { addTo(m, e.a, .5); addTo(m, e.b, .5); } else { addTo(m, e.a, .25); addTo(m, e.b, .25); for (const f of e.f.slice(0, 2)) for (const u of faceV[f]) addTo(m, u, .25 / faceV[f].length); } row(m); ptr[++r] = idx.length; }
  for (let f = 0; f < nf; f++) { const m = new Map(); for (const u of faceV[f]) addTo(m, u, 1 / faceV[f].length); row(m); ptr[++r] = idx.length; }
  const out = []; for (let f = 0; f < nf; f++) { const c = faceV[f], n = c.length; for (let j = 0; j < n; j++) { const a = c[j], b = c[(j + 1) % n], z = c[(j + n - 1) % n]; out.push(map[a], nv + edges.get(key(a, b)).id, nv + ne + f, nv + edges.get(key(z, a)).id); } }
  const I = Uint32Array.from(idx), Wt = Float32Array.from(wt);
  return {
    quads: Uint32Array.from(out), count: total,
    apply(src, dim = 3, dst = new Float32Array(total * dim)) { for (let i = 0; i < total; i++) for (let d = 0; d < dim; d++) { let s = 0; for (let e = ptr[i]; e < ptr[i + 1]; e++) s += Wt[e] * src[I[e] * dim + d]; dst[i * dim + d] = s; } return dst; },
  };
}
/** Several rounds, one after another. */
export function smooth(quads, vcount, rounds) { const S = []; let q = quads, n = vcount; for (let i = 0; i < rounds; i++) { const s = smoother(q, n); S.push(s); q = s.quads; n = s.count; } return { quads: q, count: n, apply(a, dim = 3) { for (const s of S) a = s.apply(a, dim); return a; } }; }
export function triangles(q) { const o = new Uint32Array(q.length / 4 * 6); let n = 0; for (let i = 0; i < q.length; i += 4) { const [a, b, c, d] = [q[i], q[i + 1], q[i + 2], q[i + 3]]; o[n++] = a; o[n++] = b; o[n++] = c; o[n++] = a; o[n++] = c; o[n++] = d; } return o; }
export function normals(p, t, out = new Float32Array(p.length)) {
  out.fill(0); for (let i = 0; i < t.length; i += 3) { const a = t[i] * 3, b = t[i + 1] * 3, c = t[i + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const k of [a, b, c]) { out[k] += x; out[k + 1] += y; out[k + 2] += z; } }
  for (let i = 0; i < out.length; i += 3) { const l = Math.hypot(out[i], out[i + 1], out[i + 2]) || 1; out[i] /= l; out[i + 1] /= l; out[i + 2] /= l; } return out;
}
// ---- turning
export const mul3 = (a, b) => { const o = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]; return o; };
export const app3 = (a, v) => [a[0] * v[0] + a[1] * v[1] + a[2] * v[2], a[3] * v[0] + a[4] * v[1] + a[5] * v[2], a[6] * v[0] + a[7] * v[1] + a[8] * v[2]];
export const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export function about(axis, ang) { const [x, y, z] = unit(axis), c = Math.cos(ang), s = Math.sin(ang), t = 1 - c; return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; }
export function fromTo(a, b) { a = unit(a); b = unit(b); const c = cross(a, b), d = dot(a, b); if (d > .99999) return [1, 0, 0, 0, 1, 0, 0, 0, 1]; return about(c, Math.acos(Math.max(-1, Math.min(1, d)))); }
/** An easy way of standing: the arms let down by her sides, the hands half closed. */
export function standing(B, o = {}) {
  const turn = {}, at = (n) => B.mean(B.bones[B.bi[n]][2]);
  const lean = o.lean || 0, headYaw = o.yaw || 0, headTilt = o.tilt || 0, headNod = o.nod || 0;
  const hd = mul3(about([0, 1, 0], headYaw), mul3(about([0, 0, 1], headTilt), about([1, 0, 0], headNod))), half = mul3(about([0, 1, 0], headYaw / 2), mul3(about([0, 0, 1], headTilt / 2), about([1, 0, 0], headNod / 2)));
  turn.neck01 = about([0, 1, 0], headYaw / 4); turn.neck02 = half; turn.neck03 = half; turn.head = hd; turn.jaw = hd; turn['eye.L'] = hd; turn['eye.R'] = hd;
  for (const [s, g] of [['L', 1], ['R', -1]]) {
    const a = (o.arms && o.arms[s]) || {}; const S = at('upperarm01.' + s), E = at('lowerarm01.' + s), W = at('wrist.' + s), K = at('finger3-1.' + s), K2 = at('finger2-1.' + s), K5 = at('finger5-1.' + s);
    const up = a.up || [g * .2, -.97, -.06], fo = a.fore || [g * .13, -.955, .27];
    const Ru = fromTo(sub(E, S), up), Rf0 = fromTo(sub(W, E), fo), tw = (a.twist ?? -.85) * g; const Rf = Rf0, Rf2 = mul3(about(fo, tw * .5), Rf0), Rh = mul3(about(a.hand || fo, tw), Rf0);
    turn['shoulder01.' + s] = about([0, 0, 1], -g * (a.shrug ?? .05)); turn['upperarm01.' + s] = Ru; turn['upperarm02.' + s] = Ru; turn['lowerarm01.' + s] = Rf; turn['lowerarm02.' + s] = Rf2; turn['wrist.' + s] = Rh;
    const palm = unit(cross(sub(K2, K5), sub(K, W))), curl = a.curl ?? .3;
    for (let f = 1; f <= 5; f++) { let acc = 0; for (let j = 1; j <= 3; j++) { const n = `finger${f}-${j}.${s}`; acc += (f === 1 ? .12 : curl * (.75 + .12 * f)) * (j === 1 ? .7 : 1); const dir = sub(at(`finger${f}-${j}.${s}`), K), ax = unit(cross(sub(at(`finger${f}-3.${s}`), at(`finger${f}-1.${s}`)), palm)); void dir; turn[n] = mul3(Rh, about(ax, -g * acc)); } }
  }
  return turn;
}
