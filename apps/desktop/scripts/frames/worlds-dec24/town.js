// A TOWN FROM ABOVE (scratch, MAPS): a wall, gates, streets, a market, a river or a harbour. One generator, five shapes to a throw, the same three drawings. Uses common.js and stars.js.
var TOWN_SHAPES = ['harbour', 'river', 'crossroads', 'hill', 'castle'];

// ---- shapes ----
var area = (p) => { let a = 0; for (let i = 0; i < p.length; i += 1) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };
var centroid = (p) => { let x = 0, y = 0; for (const q of p) { x += q[0]; y += q[1]; } return [x / p.length, y / p.length]; };
/** the part of a polygon on the side of a line through `o` away from the normal `n` */
var clipHalf = (poly, o, n) => {
  const out = [], side = (q) => (q[0] - o[0]) * n[0] + (q[1] - o[1]) * n[1];
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i], b = poly[(i + 1) % poly.length], sa = side(a), sb = side(b);
    if (sa <= 0) out.push(a);
    if ((sa < 0 && sb > 0) || (sa > 0 && sb < 0)) { const t = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
};
/** a convex polygon drawn in by d on every side */
var inset = (poly, d) => {
  if (poly.length < 3) return [];
  const turn = area(poly) > 0 ? 1 : -1;
  let out = poly;
  for (let i = 0; i < poly.length && out.length > 2; i += 1) {
    const a = poly[i], b = poly[(i + 1) % poly.length], l = dist(a, b);
    if (l < 0.01) continue;
    const n = [((b[1] - a[1]) / l) * turn, (-(b[0] - a[0]) / l) * turn];
    out = clipHalf(out, [a[0] - n[0] * d, a[1] - n[1] * d], n);
  }
  return out.length > 2 ? out : [];
};
var voronoi = (seeds, i, reach) => {
  const s = seeds[i];
  let cell = [[s[0] - reach, s[1] - reach], [s[0] + reach, s[1] - reach], [s[0] + reach, s[1] + reach], [s[0] - reach, s[1] + reach]];
  for (let j = 0; j < seeds.length && cell.length > 2; j += 1) {
    const o = seeds[j], d = dist(s, o);
    if (j === i || d > reach * 2 || d < 0.01) continue;
    cell = clipHalf(cell, [(s[0] + o[0]) / 2, (s[1] + o[1]) / 2], [(o[0] - s[0]) / d, (o[1] - s[1]) / d]);
  }
  return cell;
};
/** a block cut into house lots, across its longest side each time */
var lots = (poly, want, r, out, gap) => {
  if (poly.length < 3) return out;
  const a = Math.abs(area(poly));
  if (a < 42) return out;
  if (a < want * (0.7 + r() * 0.7)) { out.push(poly); return out; }
  let best = 0, u = [1, 0];
  for (let i = 0; i < poly.length; i += 1) { const p = poly[i], q = poly[(i + 1) % poly.length], l = dist(p, q); if (l > best) { best = l; u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; } }
  const along = poly.map((p) => p[0] * u[0] + p[1] * u[1]), lo = Math.min(...along), hi = Math.max(...along), t = lo + (hi - lo) * between(r, 0.38, 0.62);
  const g = a > want * 3 ? gap * 1.6 : gap;
  lots(clipHalf(poly, [u[0] * (t - g / 2), u[1] * (t - g / 2)], u), want, r, out, gap);
  lots(clipHalf(poly, [u[0] * (t + g / 2), u[1] * (t + g / 2)], [-u[0], -u[1]]), want, r, out, gap);
  return out;
};
/** a smooth line through the given points, sampled */
var spline = (pts, step) => {
  const out = [];
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const n = Math.max(2, Math.ceil(dist(p1, p2) / step));
    for (let k = 0; k < n; k += 1) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};
var rayHit = (c, a, poly) => {
  const far = [c[0] + Math.cos(a) * 3000, c[1] + Math.sin(a) * 3000];
  for (let i = 0; i < poly.length; i += 1) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    if (!crosses(c, far, p, q)) continue;
    const d = (far[0] - c[0]) * (q[1] - p[1]) - (far[1] - c[1]) * (q[0] - p[0]), t = ((p[0] - c[0]) * (q[1] - p[1]) - (p[1] - c[1]) * (q[0] - p[0])) / d;
    return { at: [c[0] + (far[0] - c[0]) * t, c[1] + (far[1] - c[1]) * t], edge: i };
  }
  return null;
};
var edgeDist = (p, poly) => { let d = Infinity; for (let i = 0; i < poly.length; i += 1) d = Math.min(d, segDist(p, poly[i], poly[(i + 1) % poly.length])); return d; };

// ---- the town ----
var genTown = (shape, seed) => {
  const r = rnd(seed * 131 + TOWN_SHAPES.indexOf(shape) * 6151);
  const t = { shape, seed, gates: [], roads: [], streets: [], bridges: [], piers: [], boats: [], trees: [], fields: [], blocks: [], houses: [], gardens: [], stalls: [] };
  const C = [shape === 'harbour' ? 720 : 800 + between(r, -40, 40), shape === 'harbour' ? 500 : 505 + between(r, -20, 20)];
  const rx = shape === 'hill' ? 390 : shape === 'crossroads' ? 470 : 440, ry = shape === 'hill' ? 345 : shape === 'crossroads' ? 300 : 325;

  // water
  if (shape === 'harbour') {
    const bend = between(r, -40, 40);
    t.coast = (y) => 1035 + bend * Math.sin(y / 330) + (fbm(seed + 9, y / 105, 2.2) - 0.5) * 120 - 70 * Math.exp(-((y - C[1]) * (y - C[1])) / 30000);
  }
  if (shape === 'river' || shape === 'castle') {
    const x0 = C[0] + (shape === 'castle' ? between(r, -170, -110) : between(r, 60, 150)) , lean = between(r, -190, 190);
    const pts = [];
    for (let i = 0; i <= 6; i += 1) { const y = -70 + i * 190; pts.push([x0 + lean * (y / SH - 0.5) + between(r, -75, 75), y]); }
    t.river = { line: spline(pts, 8), width: between(r, 46, 60) };
  }
  if (shape === 'crossroads') {
    const pts = [];
    for (let i = 0; i <= 8; i += 1) pts.push([-60 + i * 215, (r() < 0.5 ? 915 : 92) + between(r, -28, 28)]);
    const low = pts[0][1] > 500;
    t.river = { line: spline(pts.map((p) => [p[0], (low ? 918 : 86) + between(r, -30, 30)]), 8), width: 30, stream: true };
  }
  const wet = (p, pad) => (t.coast && p[0] > t.coast(p[1]) - pad) || (t.river && lineDist(p, t.river.line) < t.river.width / 2 + pad);

  // the wall
  const N = 15, a0 = r() * Math.PI * 2;
  let wall = [];
  for (let i = 0; i < N; i += 1) {
    const a = a0 + (i / N) * Math.PI * 2, k = shape === 'hill' ? between(r, 0.95, 1.05) : between(r, 0.84, 1.1);
    wall.push([C[0] + Math.cos(a) * rx * k, C[1] + Math.sin(a) * ry * k]);
  }
  if (t.coast) {
    wall = wall.map((p) => [Math.min(p[0], t.coast(p[1]) - 16), p[1]]);
    // toward the water the town runs down to its quay
    wall = wall.map((p) => (p[0] > C[0] + rx * 0.55 ? [t.coast(p[1]) - 16, p[1]] : p));
  }
  t.wall = wall;
  const onQuay = (p) => !!t.coast && p[0] > t.coast(p[1]) - 30;

  // the market
  const M = [C[0] + between(r, -40, 40) + (t.coast ? 110 : 0), C[1] + between(r, -25, 25)];
  if (t.river && !t.river.stream) {
    // the market keeps to one bank
    let near = t.river.line[0]; for (const q of t.river.line) if (Math.abs(q[1] - C[1]) < Math.abs(near[1] - C[1])) near = q;
    const side = shape === 'castle' ? 1 : -1;
    M[0] = near[0] + side * between(r, 120, 160);
  }
  const mw = shape === 'crossroads' ? 70 : 56, mh = shape === 'crossroads' ? 58 : 44, turn = between(r, -0.3, 0.3);
  t.market = [[-mw, -mh], [mw * between(r, 0.8, 1.15), -mh * between(r, 0.8, 1.1)], [mw, mh], [-mw * between(r, 0.85, 1.2), mh * between(r, 0.85, 1.15)]]
    .map(([x, y]) => [M[0] + x * Math.cos(turn) - y * Math.sin(turn), M[1] + x * Math.sin(turn) + y * Math.cos(turn)]);
  t.M = M;

  // gates, the street from each to the market, and the road on from it
  const wanted = shape === 'crossroads' ? [-Math.PI / 2, 0, Math.PI / 2, Math.PI] : [-Math.PI / 2 + between(r, -0.35, 0.35), Math.PI / 2 + between(r, -0.35, 0.35), Math.PI + between(r, -0.3, 0.3), between(r, -0.35, 0.35)];
  for (const a of wanted) {
    const hit = rayHit(M, a + (shape === 'crossroads' ? between(r, -0.12, 0.12) : 0), wall);
    if (!hit || onQuay(hit.at) || wet(hit.at, 14)) continue;
    const g = hit.at, p = wall[hit.edge], q = wall[(hit.edge + 1) % wall.length], l = dist(p, q) || 1;
    t.gates.push({ at: g, edge: hit.edge, along: [(q[0] - p[0]) / l, (q[1] - p[1]) / l], a });
    let from = t.market[0]; for (const v of t.market) if (dist(v, g) < dist(from, g)) from = v;
    const mid = (k) => [from[0] + (g[0] - from[0]) * k + between(r, -34, 34), from[1] + (g[1] - from[1]) * k + between(r, -34, 34)];
    t.streets.push({ line: spline([M, from, mid(0.34), mid(0.68), g], 7), width: 17 });
    const out = [g]; let dir = a, at = g;
    for (let i = 0; i < 9; i += 1) { dir += between(r, -0.3, 0.3); dir = dir * 0.7 + a * 0.3; at = [at[0] + Math.cos(dir) * 110, at[1] + Math.sin(dir) * 110]; out.push(at); if (at[0] < -40 || at[0] > SW + 40 || at[1] < -40 || at[1] > SH + 40) break; if (t.coast && at[0] > t.coast(at[1]) - 40) { out.pop(); break; } }
    if (out.length > 1) t.roads.push({ line: spline(out, 8), width: 10 });
  }
  if (shape === 'hill') {
    const ring = [];
    for (let i = 0; i <= 20; i += 1) { const a = (i / 20) * Math.PI * 2; ring.push([C[0] + Math.cos(a) * rx * 0.57 * between(r, 0.94, 1.06), C[1] + Math.sin(a) * ry * 0.57 * between(r, 0.94, 1.06)]); }
    ring[20] = ring[0];
    t.streets.push({ line: spline(ring, 7), width: 11 });
  }
  // lanes of the second rank
  for (let i = 0; i < 4; i += 1) {
    const a = r() * Math.PI * 2, hit = rayHit(M, a, wall);
    if (!hit) continue;
    const g = [M[0] + (hit.at[0] - M[0]) * 0.92, M[1] + (hit.at[1] - M[1]) * 0.92];
    const mid = (k) => [M[0] + (g[0] - M[0]) * k + between(r, -46, 46), M[1] + (g[1] - M[1]) * k + between(r, -46, 46)];
    t.streets.push({ line: spline([M, mid(0.33), mid(0.66), g], 7), width: 9 });
  }
  if (t.coast) {
    const quay = [];
    for (let y = 0; y <= SH; y += 12) quay.push([t.coast(y) - 26, y]);
    t.streets.push({ line: quay.filter((p) => inside(p, wall)), width: 16 });
  }

  // the church by the market, the hall, the keep
  const clearOf = [];
  const rect = (cx, cy, w, h, a) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);
  {
    let spot = null;
    for (let i = 0; i < 300 && !spot; i += 1) {
      const a = r() * Math.PI * 2, d = between(r, 108, 170), p = [M[0] + Math.cos(a) * d, M[1] + Math.sin(a) * d * 0.85];
      if (inside(p, wall) && edgeDist(p, wall) > 70 && !wet(p, 62) && t.streets.every((s) => lineDist(p, s.line) > 36)) spot = p;
    }
    if (spot) {
      const a = between(r, -0.14, 0.14), at = (x, y) => [spot[0] + x * Math.cos(a) - y * Math.sin(a), spot[1] + x * Math.sin(a) + y * Math.cos(a)];
      t.church = [at(-44, -11), at(8, -11), at(8, -30), at(30, -30), at(30, -11), at(40, -11), at(49, 0), at(40, 11), at(30, 11), at(30, 30), at(8, 30), at(8, 11), at(-44, 11)];
      t.tower = rect(...at(-52, 0), 20, 26, a);
      clearOf.push({ at: spot, rad: 66 });
    }
  }
  if (shape === 'castle' || shape === 'hill') {
    let a = shape === 'hill' ? -Math.PI / 2 + between(r, 0.55, 0.9) * (r() < 0.5 ? -1 : 1) : pick(r, [-0.62, -2.5, 0.66, 2.45]) + between(r, -0.1, 0.1);
    // the castle stands on one bank: turned round the town until its whole yard is dry
    if (t.river) {
      const dry = (b) => { const h = rayHit(C, b, wall); if (!h) return false; const R = shape === 'castle' ? 126 : 90, p = [C[0] + (h.at[0] - C[0]) * 0.66, C[1] + (h.at[1] - C[1]) * 0.66]; return lineDist(p, t.river.line) > R + t.river.width / 2 + 6; };
      const first = a;
      for (let i = 1; i <= 24 && !dry(a); i += 1) a = first + ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI) / 12;
    }
    const hit = rayHit(C, a, wall);
    if (hit) {
      const k = 0.66, p = [C[0] + (hit.at[0] - C[0]) * k, C[1] + (hit.at[1] - C[1]) * k], R = shape === 'castle' ? 112 : 78;
      const ward = [];
      for (let i = 0; i < 8; i += 1) { const b = a + (i / 8) * Math.PI * 2; let q = [p[0] + Math.cos(b) * R * between(r, 0.88, 1.1), p[1] + Math.sin(b) * R * between(r, 0.88, 1.1)];
        if (!inside(q, wall)) { const h = rayHit(C, Math.atan2(q[1] - C[1], q[0] - C[0]), wall); if (h) q = [C[0] + (h.at[0] - C[0]) * 0.985, C[1] + (h.at[1] - C[1]) * 0.985]; }
        ward.push(q); }
      t.ward = ward;
      t.keep = rect(p[0] + Math.cos(a) * 14, p[1] + Math.sin(a) * 14, shape === 'castle' ? 66 : 48, shape === 'castle' ? 58 : 42, a);
      t.range = rect(p[0] - Math.cos(a) * R * 0.45, p[1] - Math.sin(a) * R * 0.45, 74, 24, a + Math.PI / 2);
    }
  }
  if (shape !== 'hill') {
    const a = r() * Math.PI * 2, p = [M[0] + Math.cos(a) * 100, M[1] + Math.sin(a) * 88];
    if (inside(p, wall) && !wet(p, 40) && clearOf.every((c) => dist(c.at, p) > c.rad + 34) && t.streets.every((s) => lineDist(p, s.line) > 24)) { t.hall = rect(p[0], p[1], 52, 30, between(r, -0.3, 0.3)); clearOf.push({ at: p, rad: 36 }); }
  }

  // the blocks and the houses in them
  const seeds = [];
  for (let i = 0; i < 2600 && seeds.length < 190; i += 1) {
    const p = [C[0] + between(r, -rx * 1.15, rx * 1.15), C[1] + between(r, -ry * 1.15, ry * 1.15)];
    const gap = 36 + Math.min(32, dist(p, M) / 9);
    if (inside(p, wall) && seeds.every((q) => dist(p, q) > gap)) seeds.push(p);
  }
  const keepOff = (p, house) => {
    if (!inside(p, wall) || edgeDist(p, wall) < 15 || wet(p, 10)) return true;
    if (inside(p, t.market) || edgeDist(p, t.market) < 9) return true;
    if (t.ward && (inside(p, t.ward) || edgeDist(p, t.ward) < 10)) return true;
    if (clearOf.some((c) => dist(c.at, p) < c.rad)) return true;
    const reach = Math.sqrt(Math.abs(area(house))) / 2;
    return t.streets.some((s) => lineDist(p, s.line) < s.width / 2 + reach * 0.62);
  };
  const thin = (p) => (dist(p, C) - rx * 0.62) / (rx * 0.55);
  // a garden keeps inside the wall, on dry ground, off the market, the ward and the great buildings: its corners are drawn in until it does
  const free = (p) => inside(p, wall) && edgeDist(p, wall) > 11 && !wet(p, 9) && !inside(p, t.market) && !(t.ward && (inside(p, t.ward) || edgeDist(p, t.ward) < 8)) && clearOf.every((c) => dist(c.at, p) > c.rad - 12);
  const fitted = (cell, s) => {
    if (!free(s)) return null;
    const round = [];
    for (let i = 0; i < cell.length; i += 1) { const a = cell[i], b = cell[(i + 1) % cell.length]; round.push(a, [(a[0] * 2 + b[0]) / 3, (a[1] * 2 + b[1]) / 3], [(a[0] + b[0] * 2) / 3, (a[1] + b[1] * 2) / 3]); }
    const out = round.map((v) => { let k = 1; while (k > 0.06 && !free([s[0] + (v[0] - s[0]) * k, s[1] + (v[1] - s[1]) * k])) k -= 0.06; return [s[0] + (v[0] - s[0]) * k, s[1] + (v[1] - s[1]) * k]; });
    return Math.abs(area(out)) > 260 ? out : null;
  };
  seeds.forEach((s, i) => {
    const cell = inset(voronoi(seeds, i, 150), 3.4);
    if (!cell.length) return;
    const far = dist(s, M);
    if (r() < 0.05 + Math.max(0, thin(s)) * 0.3) { const g = fitted(cell, s); if (g) t.gardens.push(g); return; }
    for (const lot of lots(cell, 150 + far * 0.55, r, [], 1.5)) {
      const c = centroid(lot);
      if (keepOff(c, lot)) continue;
      // a house keeps inside the wall and clear of the street at its corners too
      if (lot.some((p) => !inside(p, wall) || edgeDist(p, wall) < 8 || wet(p, 5))) continue;
      if (r() < 0.07 + Math.max(0, thin(s)) * 0.18) { t.gardens.push(lot); continue; }
      t.houses.push(lot);
    }
  });
  // houses by the road outside the gates
  for (const road of t.roads) {
    const pts = resample(road.line, 17);
    for (let i = 2; i < Math.min(pts.length - 1, 13); i += 1) for (const side of [-1, 1]) {
      if (r() > 0.55 - i * 0.03) continue;
      const a = pts[i], b = pts[i + 1], d = dist(a, b) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
      const c = [a[0] - uy * side * 17, a[1] + ux * side * 17], w = between(r, 11, 17), h = between(r, 8, 11);
      if (inside(c, wall) || edgeDist(c, wall) < (shape === 'hill' ? 66 : 30) || wet(c, 12) || t.roads.some((o) => lineDist(c, o.line) < 11)) continue;
      t.houses.push(rect(c[0], c[1], w, h, Math.atan2(uy, ux)));
    }
  }
  // market stalls, the well
  t.well = [M[0] + between(r, -14, 14), M[1] + between(r, -10, 10)];
  for (let i = 0; i < 26; i += 1) {
    const col = i % 7, row = Math.floor(i / 7);
    const p = [M[0] - mw * 0.66 + col * (mw * 1.32 / 6), M[1] - mh * 0.55 + row * (mh * 1.1 / 3)];
    if (dist(p, t.well) > 16 && inside(p, t.market) && r() < 0.68 && t.streets.every((s) => s.width < 12 || lineDist(p, s.line) > 7)) t.stalls.push(rect(p[0], p[1], 11, 7, turn + between(r, -0.12, 0.12)));
  }

  // bridges, where a way crosses the water
  if (t.river) {
    const ways = [...t.streets, ...t.roads];
    for (const w of ways) for (let i = 1; i < w.line.length; i += 1) {
      const a = w.line[i - 1], b = w.line[i];
      for (let j = 1; j < t.river.line.length; j += 1) {
        const c = t.river.line[j - 1], d = t.river.line[j];
        if (!crosses(a, b, c, d)) continue;
        const l = dist(a, b) || 1, p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        if (t.bridges.every((q) => dist(q.at, p) > 46)) t.bridges.push({ at: p, u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], len: t.river.width + 18, width: Math.min(18, w.width + 2) });
      }
    }
  }
  // the harbour: piers, a mole with its light, boats
  if (t.coast) {
    const from = Math.min(...t.wall.filter(onQuay).map((p) => p[1])), to = Math.max(...t.wall.filter(onQuay).map((p) => p[1]));
    for (let y = from + 40; y < to - 30; y += between(r, 62, 92)) {
      const x = t.coast(y) - 4, len = between(r, 66, 128);
      t.piers.push({ a: [x, y], b: [x + len, y + between(r, -10, 10)], w: between(r, 8, 11) });
      for (let d = 30; d < len - 6; d += 26) for (const side of [-1, 1]) if (r() < 0.55) t.boats.push({ at: [x + d, y + side * 13], a: (side < 0 ? 0 : Math.PI) + between(r, -0.1, 0.1), l: between(r, 18, 24), sail: false });
    }
    const y0 = Math.max(40, from - 46), y1 = Math.min(SH - 40, to + 50);
    t.mole = spline([[t.coast(y0) - 8, y0], [t.coast(y0) + 110, y0 - 6], [t.coast(y0) + 205, y0 + 34], [t.coast(y0) + 232, y0 + 112]], 8);
    t.mole2 = spline([[t.coast(y1) - 8, y1], [t.coast(y1) + 92, y1 + 4], [t.coast(y1) + 160, y1 - 30]], 8);
    for (let i = 0; i < 400 && t.boats.length < 26; i += 1) {
      const p = [between(r, 1090, SW - 90), between(r, 90, SH - 90)];
      if (p[0] > t.coast(p[1]) + 46 && lineDist(p, t.mole) > 40 && lineDist(p, t.mole2) > 40 && t.boats.every((b) => dist(b.at, p) > 74) && t.piers.every((q) => segDist(p, q.a, q.b) > 34)) t.boats.push({ at: p, a: between(r, -0.5, 0.5) + (r() < 0.5 ? Math.PI : 0), l: between(r, 24, 36), sail: true });
    }
  }

  // the country outside: fields, orchards, woods
  const fs = [];
  for (let gx = -40; gx < SW + 100; gx += 112) for (let gy = -40; gy < SH + 100; gy += 112) fs.push([gx + between(r, -40, 40), gy + between(r, -40, 40)]);
  fs.forEach((s, i) => {
    const cell = inset(voronoi(fs, i, 150), 3);
    if (!cell.length) return;
    const woody = fbm(seed + 61, s[0] / 260, s[1] / 260);
    const kind = woody > 0.6 ? 'wood' : r() < 0.13 ? 'orchard' : r() < 0.62 ? 'plough' : 'pasture';
    t.fields.push({ poly: cell, kind, angle: r() * Math.PI, tone: r() });
  });
  const open = (p, pad) => p[0] > 4 && p[0] < SW - 4 && p[1] > 4 && p[1] < SH - 4 && !inside(p, wall) && edgeDist(p, wall) > pad && !wet(p, 9) && t.roads.every((w) => lineDist(p, w.line) > 12);
  for (const f of t.fields) {
    if (f.kind !== 'wood' && f.kind !== 'orchard') continue;
    const xs = f.poly.map((p) => p[0]), ys = f.poly.map((p) => p[1]), step = f.kind === 'wood' ? 13.5 : 17;
    for (let y = Math.min(...ys), row = 0; y < Math.max(...ys); y += step, row += 1) for (let x = Math.min(...xs) + (f.kind === 'wood' && row % 2 ? step / 2 : 0); x < Math.max(...xs); x += step) {
      const p = f.kind === 'wood' ? [x + between(r, -4, 4), y + between(r, -4, 4)] : [x, y];
      if (inside(p, f.poly) && edgeDist(p, f.poly) > 5 && open(p, 34)) t.trees.push({ at: p, size: f.kind === 'wood' ? between(r, 5.4, 7.6) : 4.8, wood: f.kind === 'wood' });
    }
  }
  t.houses = t.houses.filter((h) => !t.bridges.some((b) => dist(centroid(h), b.at) < b.len / 2));
  return t;
};

// ---- drawing ----
var poly = (ctx, p) => path(ctx, p, true);
var hatch = (ctx, p, angle, gap) => {
  const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), c = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2], R = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2 + 2;
  const u = [Math.cos(angle), Math.sin(angle)], v = [-u[1], u[0]];
  ctx.save(); poly(ctx, p); ctx.clip(); ctx.beginPath();
  for (let d = -R; d <= R; d += gap) { ctx.moveTo(c[0] + v[0] * d - u[0] * R, c[1] + v[1] * d - u[1] * R); ctx.lineTo(c[0] + v[0] * d + u[0] * R, c[1] + v[1] * d + u[1] * R); }
  ctx.stroke(); ctx.restore();
};
var coastPts = (t, off) => { const out = []; for (let y = -20; y <= SH + 20; y += 7) out.push([t.coast(y) + off, y]); return out; };
var seaShape = (ctx, t) => path(ctx, [...coastPts(t, 0), [SW + 40, SH + 20], [SW + 40, -20]], true);
/** the wall's stretches: all of it but the quay and the openings at the gates */
var wallRuns = (t) => {
  const out = [];
  for (let i = 0; i < t.wall.length; i += 1) {
    const a = t.wall[i], b = t.wall[(i + 1) % t.wall.length];
    if (t.coast && a[0] > t.coast(a[1]) - 30 && b[0] > t.coast(b[1]) - 30) continue;
    const gate = t.gates.find((g) => g.edge === i);
    const u = gate?.along, g = gate?.at;
    const parts = gate ? [[a, [g[0] - u[0] * 11, g[1] - u[1] * 11]], [[g[0] + u[0] * 11, g[1] + u[1] * 11], b]] : [[a, b]];
    for (const part of parts) out.push(...dryRuns(t, part));
  }
  return out;
};
/** the parts of one stretch of wall that stand on dry ground */
var dryRuns = (t, [a, b]) => {
  if (!t.river) return [[a, b]];
  const n = Math.max(2, Math.ceil(dist(a, b) / 3)), dry = (p) => lineDist(p, t.river.line) > t.river.width / 2 + 6;
  const out = []; let from = null, last = null;
  for (let i = 0; i <= n; i += 1) {
    const p = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n];
    if (dry(p)) { from ??= p; last = p; } else if (from) { out.push([from, last]); from = null; }
  }
  if (from) out.push([from, last]);
  return out;
};
/** the towers where the wall meets a river */
var waterTowers = (t) => (t.river && !t.river.stream ? wallRuns(t).flat().filter((p) => Math.abs(lineDist(p, t.river.line) - t.river.width / 2 - 6) < 3.5) : []);
var towers = (t) => [...t.wall.filter((p) => !(t.coast && p[0] > t.coast(p[1]) - 30) && !(t.river && lineDist(p, t.river.line) < t.river.width / 2 + 12) && t.gates.every((g) => dist(g.at, p) > 30)), ...waterTowers(t)];
var gateTowers = (t) => t.gates.flatMap((g) => [-1, 1].map((s) => [g.at[0] + g.along[0] * s * 15, g.at[1] + g.along[1] * s * 15]));
var boatPath = (ctx, b, k) => {
  const l = b.l * (k || 1), w = l * 0.34, u = [Math.cos(b.a), Math.sin(b.a)], v = [-u[1], u[0]], at = (x, y) => [b.at[0] + u[0] * x + v[0] * y, b.at[1] + u[1] * x + v[1] * y];
  ctx.beginPath(); ctx.moveTo(...at(l / 2, 0)); ctx.quadraticCurveTo(...at(l * 0.12, w / 2 + 1), ...at(-l / 2, w / 2 - 1.4)); ctx.lineTo(...at(-l / 2, -w / 2 + 1.4)); ctx.quadraticCurveTo(...at(l * 0.12, -w / 2 - 1), ...at(l / 2, 0)); ctx.closePath();
  return at;
};
var bridgeShape = (b) => { const u = b.u, v = [-u[1], u[0]], at = (x, y) => [b.at[0] + u[0] * x + v[0] * y, b.at[1] + u[1] * x + v[1] * y]; return { deck: [at(-b.len / 2, -b.width / 2), at(b.len / 2, -b.width / 2), at(b.len / 2, b.width / 2), at(-b.len / 2, b.width / 2)], rails: [[at(-b.len / 2 - 4, -b.width / 2), at(b.len / 2 + 4, -b.width / 2)], [at(-b.len / 2 - 4, b.width / 2), at(b.len / 2 + 4, b.width / 2)]], piers: [at(-b.len * 0.18, -b.width / 2 - 4), at(-b.len * 0.18, b.width / 2 + 4), at(b.len * 0.18, -b.width / 2 - 4), at(b.len * 0.18, b.width / 2 + 4)] }; };
var moatLine = (t) => { const c = centroid(t.wall); return t.wall.map((p) => { const d = dist(p, c) || 1; return [p[0] + ((p[0] - c[0]) / d) * 36, p[1] + ((p[1] - c[1]) / d) * 36]; }); };
var hillStrokes = (ctx, t, seed) => {
  const c = centroid(t.wall), r = rnd(seed + 31);
  ctx.beginPath();
  for (let i = 0; i < 1500; i += 1) {
    const a = r() * Math.PI * 2, hit = rayHit(c, a, t.wall);
    if (!hit) continue;
    const d0 = dist(c, hit.at) + 68 + r() * 46, len = between(r, 9, 22);
    const p = [c[0] + Math.cos(a) * d0, c[1] + Math.sin(a) * d0];
    if (t.roads.some((w) => lineDist(p, w.line) < 14)) continue;
    ctx.moveTo(...p); ctx.lineTo(c[0] + Math.cos(a) * (d0 + len), c[1] + Math.sin(a) * (d0 + len));
  }
  ctx.stroke();
};

var townMachina = (ctx, t, k) => {
  ctx.fillStyle = MACH.paper; ctx.fillRect(0, 0, SW, SH);
  ctx.save();
  ctx.strokeStyle = MACH.thin;
  for (const f of t.fields) {
    ctx.lineWidth = 0.9; ctx.globalAlpha = 0.9; poly(ctx, f.poly); ctx.stroke();
    if (f.kind === 'plough') { ctx.globalAlpha = 0.5; ctx.lineWidth = 0.7; hatch(ctx, f.poly, f.angle, 7.5); }
    if (f.kind === 'pasture') { ctx.globalAlpha = 0.6; ctx.fillStyle = MACH.thick; const r = rnd(Math.floor(f.tone * 1e6)); const c = centroid(f.poly); for (let i = 0; i < 40; i += 1) { const p = [c[0] + (r() - 0.5) * 110, c[1] + (r() - 0.5) * 110]; if (inside(p, f.poly)) { circle(ctx, p[0], p[1], 0.9); ctx.fill(); } } }
  }
  ctx.restore();
  if (t.shape === 'hill') { ctx.save(); ctx.strokeStyle = MACH.thick; ctx.globalAlpha = 0.75; ctx.lineWidth = 0.9; hillStrokes(ctx, t, t.seed); ctx.restore(); }
  ctx.save();
  for (const tr of t.trees) { ctx.fillStyle = MACH.leaf; ctx.strokeStyle = MACH.tree; ctx.lineWidth = 1; circle(ctx, tr.at[0], tr.at[1], tr.size); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  machinaGrid(ctx);
  const road = (w, casing, inner) => { ctx.strokeStyle = MACH.thick; ctx.lineWidth = casing; path(ctx, w.line); ctx.stroke(); ctx.strokeStyle = MACH.paper; ctx.lineWidth = inner; path(ctx, w.line); ctx.stroke(); };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const w of t.roads) road(w, w.width, w.width - 3);
  ctx.restore();
  // the town's own ground
  ctx.fillStyle = MACH.paper; poly(ctx, t.wall); ctx.fill();
  if (t.shape === 'hill') { ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = MACH.water; ctx.lineWidth = 30; poly(ctx, moatLine(t)); ctx.stroke(); ctx.strokeStyle = MACH.blue; ctx.lineWidth = 1.1; for (const off of [-15, 15]) { const c = centroid(t.wall); poly(ctx, moatLine(t).map((p) => { const d = dist(p, c) || 1; return [p[0] + ((p[0] - c[0]) / d) * off, p[1] + ((p[1] - c[1]) / d) * off]; })); ctx.stroke(); } ctx.restore();
    for (const g of t.gates) { const c = centroid(t.wall), d = dist(g.at, c), u = [(g.at[0] - c[0]) / d, (g.at[1] - c[1]) / d]; ctx.strokeStyle = MACH.ink; ctx.lineWidth = 12; path(ctx, [g.at, [g.at[0] + u[0] * 58, g.at[1] + u[1] * 58]]); ctx.stroke(); ctx.strokeStyle = MACH.paper; ctx.lineWidth = 9; ctx.stroke(); } }
  // water
  if (t.river) {
    ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    ctx.strokeStyle = MACH.ink; ctx.lineWidth = t.river.width + 3.6; path(ctx, t.river.line); ctx.stroke();
    ctx.strokeStyle = MACH.water; ctx.lineWidth = t.river.width; path(ctx, t.river.line); ctx.stroke();
    if (!t.river.stream) { ctx.strokeStyle = MACH.blue; ctx.globalAlpha = 0.6; ctx.lineWidth = 0.9; for (const off of [-0.28, 0.28]) { path(ctx, t.river.line.map((p, i, l) => { const q = l[Math.min(l.length - 1, i + 1)], o = l[Math.max(0, i - 1)], d = dist(o, q) || 1; return [p[0] - ((q[1] - o[1]) / d) * t.river.width * off, p[1] + ((q[0] - o[0]) / d) * t.river.width * off]; })); ctx.stroke(); } }
    ctx.restore();
  }
  if (t.coast) {
    ctx.fillStyle = MACH.water; seaShape(ctx, t); ctx.fill();
    ctx.save(); ctx.strokeStyle = MACH.blue; for (const [off, a] of [[8, 0.8], [18, 0.5], [31, 0.3]]) { ctx.globalAlpha = a; ctx.lineWidth = 0.9; path(ctx, coastPts(t, off)); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = MACH.ink; ctx.lineWidth = 2.6; path(ctx, coastPts(t, 0)); ctx.stroke();
  }
  // streets, market, houses
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = MACH.thin; ctx.lineWidth = 0.8; ctx.setLineDash([2, 6]);
  for (const s of t.streets) if (s.width > 12) { path(ctx, s.line); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.fillStyle = MACH.thick; poly(ctx, t.market); ctx.clip();
  for (let x = t.M[0] - 130; x < t.M[0] + 130; x += 7) for (let y = t.M[1] - 110; y < t.M[1] + 110; y += 7) { circle(ctx, x, y, 0.65); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = MACH.ink; ctx.lineWidth = 0.9; ctx.fillStyle = MACH.paper;
  for (const s of t.stalls) { poly(ctx, s); ctx.fill(); ctx.stroke(); path(ctx, [s[0], s[2]]); ctx.stroke(); }
  circle(ctx, t.well[0], t.well[1], 6.5); ctx.fill(); ctx.lineWidth = 1.4; ctx.stroke(); circle(ctx, t.well[0], t.well[1], 2.4); ctx.fillStyle = MACH.blue; ctx.fill();
  ctx.save(); ctx.strokeStyle = MACH.tree; ctx.fillStyle = MACH.leaf; ctx.lineWidth = 0.8;
  for (const g of t.gardens) { poly(ctx, g); ctx.fill(); ctx.globalAlpha = 0.55; hatch(ctx, g, 0.8, 5); ctx.globalAlpha = 1; }
  ctx.restore();
  ctx.fillStyle = '#D9DEE2'; ctx.strokeStyle = '#2E3338'; ctx.lineWidth = 0.9; ctx.lineJoin = 'miter';
  for (const h of t.houses) { poly(ctx, h); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = MACH.ink;
  if (t.church) { poly(ctx, t.church); ctx.fill(); poly(ctx, t.tower); ctx.fill(); ctx.strokeStyle = MACH.paper; ctx.lineWidth = 1.2; const c = centroid(t.tower); path(ctx, [[c[0] - 6, c[1]], [c[0] + 6, c[1]]]); ctx.stroke(); path(ctx, [[c[0], c[1] - 6], [c[0], c[1] + 6]]); ctx.stroke(); }
  if (t.hall) { ctx.fillStyle = '#8B959D'; ctx.strokeStyle = MACH.ink; ctx.lineWidth = 1.4; poly(ctx, t.hall); ctx.fill(); ctx.stroke(); poly(ctx, inset(t.hall, 7)); ctx.fillStyle = MACH.paper; ctx.fill(); ctx.stroke(); }
  if (t.ward) {
    ctx.fillStyle = '#F1F3F5'; poly(ctx, t.ward); ctx.fill(); ctx.strokeStyle = MACH.ink; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = MACH.ink; for (const p of t.ward) ctx.fillRect(p[0] - 5, p[1] - 5, 10, 10);
    ctx.fillStyle = '#8B959D'; ctx.lineWidth = 1.6; poly(ctx, t.range); ctx.fill(); ctx.stroke();
    ctx.fillStyle = MACH.ink; poly(ctx, t.keep); ctx.fill(); for (const p of t.keep) { circle(ctx, p[0], p[1], 9); ctx.fill(); }
    ctx.strokeStyle = MACH.paper; ctx.lineWidth = 1.2; poly(ctx, inset(t.keep, 9)); ctx.stroke();
  }
  // the wall
  ctx.save(); ctx.strokeStyle = MACH.ink; ctx.lineWidth = 6.5; ctx.lineCap = 'butt';
  for (const run of wallRuns(t)) { path(ctx, run); ctx.stroke(); }
  ctx.fillStyle = MACH.ink;
  for (const p of towers(t)) { ctx.fillRect(p[0] - 8, p[1] - 8, 16, 16); ctx.fillStyle = MACH.paper; ctx.fillRect(p[0] - 2.2, p[1] - 2.2, 4.4, 4.4); ctx.fillStyle = MACH.ink; }
  for (const p of gateTowers(t)) { circle(ctx, p[0], p[1], 8.5); ctx.fill(); }
  ctx.restore();
  // the quay, piers, boats
  if (t.coast) {
    ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    for (const m of [t.mole, t.mole2]) { ctx.strokeStyle = MACH.ink; ctx.lineWidth = 14; path(ctx, m); ctx.stroke(); ctx.strokeStyle = MACH.paper; ctx.lineWidth = 9.6; ctx.stroke(); }
    const end = t.mole[t.mole.length - 1]; ctx.fillStyle = MACH.paper; ctx.strokeStyle = MACH.ink; ctx.lineWidth = 2; circle(ctx, end[0], end[1], 12); ctx.fill(); ctx.stroke(); ctx.fillStyle = MACH.ink; circle(ctx, end[0], end[1], 4); ctx.fill();
    for (let i = 0; i < 8; i += 1) { const a = (i * Math.PI) / 4; path(ctx, [[end[0] + Math.cos(a) * 16, end[1] + Math.sin(a) * 16], [end[0] + Math.cos(a) * 24, end[1] + Math.sin(a) * 24]]); ctx.lineWidth = 1.2; ctx.stroke(); }
    for (const p of t.piers) { ctx.strokeStyle = MACH.ink; ctx.lineWidth = p.w + 2; path(ctx, [p.a, p.b]); ctx.stroke(); ctx.strokeStyle = MACH.paper; ctx.lineWidth = p.w - 1; path(ctx, [p.a, p.b]); ctx.stroke(); ctx.strokeStyle = MACH.thick; ctx.lineWidth = 0.8; const d = dist(p.a, p.b); for (let x = 7; x < d; x += 7) { const q = [p.a[0] + ((p.b[0] - p.a[0]) * x) / d, p.a[1] + ((p.b[1] - p.a[1]) * x) / d]; path(ctx, [[q[0], q[1] - p.w / 2 + 1], [q[0], q[1] + p.w / 2 - 1]]); ctx.stroke(); } }
    ctx.restore();
    for (const b of t.boats) { ctx.fillStyle = MACH.paper; ctx.strokeStyle = MACH.ink; ctx.lineWidth = 1.2; const at = boatPath(ctx, b); ctx.fill(); ctx.stroke(); if (b.sail) { ctx.lineWidth = 1; path(ctx, [at(-b.l * 0.34, 0), at(b.l * 0.3, 0)]); ctx.stroke(); ctx.fillStyle = MACH.ink; circle(ctx, ...at(0, 0), 2); ctx.fill(); ctx.strokeStyle = MACH.blue; ctx.globalAlpha = 0.6; path(ctx, [at(-b.l * 0.62, -4), at(-b.l * 1.5, -9)]); ctx.stroke(); path(ctx, [at(-b.l * 0.62, 4), at(-b.l * 1.5, 9)]); ctx.stroke(); ctx.globalAlpha = 1; } }
  }
  for (const b of t.bridges) { const s = bridgeShape(b); ctx.fillStyle = MACH.paper; poly(ctx, s.deck); ctx.fill(); ctx.strokeStyle = MACH.ink; ctx.lineWidth = 2; for (const rl of s.rails) { path(ctx, rl); ctx.stroke(); } ctx.fillStyle = MACH.ink; for (const p of s.piers) ctx.fillRect(p[0] - 2.5, p[1] - 2.5, 5, 5); }
  machinaMargin(ctx);
  ctx.save(); ctx.strokeStyle = MACH.ink; ctx.lineWidth = 1.6; const nx = SW - 62, ny = 52; path(ctx, [[nx, ny + 44], [nx, ny]]); ctx.stroke(); path(ctx, [[nx - 7, ny + 15], [nx, ny], [nx + 7, ny + 15]]); ctx.stroke(); letter(ctx, 'N', nx, ny + 56, { font: "600 13px 'IBM Plex Mono'", fill: MACH.ink, halo: MACH.paper }); ctx.restore();
};

var townFlux = (ctx, t, k) => {
  fluxSheet(ctx);
  ctx.save(); ctx.strokeStyle = '#2AA7E0';
  for (const f of t.fields) {
    ctx.lineWidth = 0.9; ctx.globalAlpha = 0.26; poly(ctx, f.poly); ctx.stroke();
    if (f.kind === 'plough') { ctx.globalAlpha = 0.13; ctx.lineWidth = 0.8; hatch(ctx, f.poly, f.angle, 8); }
  }
  ctx.restore();
  if (t.shape === 'hill') { ctx.save(); ctx.strokeStyle = '#2AA7E0'; ctx.globalAlpha = 0.45; ctx.lineWidth = 1; hillStrokes(ctx, t, t.seed); ctx.restore(); }
  ctx.save();
  for (const tr of t.trees) { ctx.fillStyle = 'rgba(63,191,154,0.2)'; circle(ctx, tr.at[0], tr.at[1], tr.size); ctx.fill(); ctx.fillStyle = '#7FF0CB'; circle(ctx, tr.at[0], tr.at[1], tr.wood ? 2.4 : 1.9); ctx.fill(); }
  ctx.restore();
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const w of t.roads) { ctx.strokeStyle = 'rgba(95,212,255,0.5)'; ctx.lineWidth = w.width; path(ctx, w.line); ctx.stroke(); ctx.strokeStyle = '#0B1B2A'; ctx.lineWidth = w.width - 3.4; ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = '#0C1F30'; poly(ctx, t.wall); ctx.fill();
  if (t.shape === 'hill') { ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = '#0C2233'; ctx.lineWidth = 30; poly(ctx, moatLine(t)); ctx.stroke(); const c = centroid(t.wall); ctx.strokeStyle = '#5FD4FF'; ctx.lineWidth = 1.2; glow(ctx, k, '#5FD4FF', 8); for (const off of [-15, 15]) { poly(ctx, moatLine(t).map((p) => { const d = dist(p, c) || 1; return [p[0] + ((p[0] - c[0]) / d) * off, p[1] + ((p[1] - c[1]) / d) * off]; })); ctx.stroke(); } ctx.restore();
    for (const g of t.gates) { const c2 = centroid(t.wall), d = dist(g.at, c2), u = [(g.at[0] - c2[0]) / d, (g.at[1] - c2[1]) / d]; ctx.strokeStyle = '#8FE3FF'; ctx.lineWidth = 11; path(ctx, [g.at, [g.at[0] + u[0] * 58, g.at[1] + u[1] * 58]]); ctx.stroke(); ctx.strokeStyle = '#0C1F30'; ctx.lineWidth = 8; ctx.stroke(); } }
  if (t.river) {
    ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    glow(ctx, k, '#5FD4FF', 10); ctx.strokeStyle = '#5FD4FF'; ctx.lineWidth = t.river.width + 3; path(ctx, t.river.line); ctx.stroke(); glow(ctx, k, '#000000', 0);
    ctx.strokeStyle = '#0C2A40'; ctx.lineWidth = t.river.width - 0.6; path(ctx, t.river.line); ctx.stroke();
    ctx.strokeStyle = 'rgba(127,216,245,0.45)'; ctx.lineWidth = 1; ctx.setLineDash([14, 22]); path(ctx, t.river.line); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  }
  if (t.coast) {
    ctx.fillStyle = '#0A2133'; seaShape(ctx, t); ctx.fill();
    ctx.save(); ctx.strokeStyle = '#2AA7E0'; for (const [off, a] of [[9, 0.55], [21, 0.32], [36, 0.18]]) { ctx.globalAlpha = a; ctx.lineWidth = 1; path(ctx, coastPts(t, off)); ctx.stroke(); } ctx.restore();
    ctx.save(); glow(ctx, k, '#2AA7E0', 16); ctx.strokeStyle = '#8FE3FF'; ctx.lineWidth = 3; path(ctx, coastPts(t, 0)); ctx.stroke(); ctx.restore();
  }
  // streets
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(95,212,255,0.2)';
  for (const s of t.streets) { ctx.lineWidth = s.width * 0.55; path(ctx, s.line); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(169,236,255,0.75)'; ctx.lineWidth = 0.9; ctx.setLineDash([2, 7]);
  for (const s of t.streets) if (s.width > 12) { path(ctx, s.line); ctx.stroke(); }
  ctx.restore();
  ctx.save(); poly(ctx, t.market); ctx.fillStyle = 'rgba(169,236,255,0.1)'; ctx.fill(); ctx.strokeStyle = 'rgba(169,236,255,0.6)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
  ctx.fillStyle = 'rgba(127,240,203,0.75)'; for (const s of t.stalls) { poly(ctx, s); ctx.fill(); }
  ctx.save(); glow(ctx, k, '#A9ECFF', 10); ctx.fillStyle = '#E9FBFF'; circle(ctx, t.well[0], t.well[1], 4.5); ctx.fill(); ctx.strokeStyle = '#A9ECFF'; ctx.lineWidth = 1; circle(ctx, t.well[0], t.well[1], 9); ctx.stroke(); ctx.restore();
  ctx.fillStyle = 'rgba(63,191,154,0.14)'; for (const g of t.gardens) { poly(ctx, g); ctx.fill(); }
  ctx.fillStyle = 'rgba(42,167,224,0.24)'; ctx.strokeStyle = 'rgba(143,227,255,0.82)'; ctx.lineWidth = 0.9;
  for (const h of t.houses) { poly(ctx, h); ctx.fill(); ctx.stroke(); }
  ctx.save(); glow(ctx, k, '#A9ECFF', 10); ctx.fillStyle = '#A9ECFF';
  if (t.church) { poly(ctx, t.church); ctx.fill(); poly(ctx, t.tower); ctx.fill(); }
  if (t.hall) { ctx.fillStyle = 'rgba(169,236,255,0.6)'; poly(ctx, t.hall); ctx.fill(); }
  if (t.ward) {
    ctx.fillStyle = 'rgba(42,167,224,0.1)'; poly(ctx, t.ward); ctx.fill(); ctx.strokeStyle = '#8FE3FF'; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = '#E9FBFF'; for (const p of t.ward) { circle(ctx, p[0], p[1], 5); ctx.fill(); }
    ctx.fillStyle = 'rgba(169,236,255,0.55)'; poly(ctx, t.range); ctx.fill();
    ctx.fillStyle = '#A9ECFF'; poly(ctx, t.keep); ctx.fill(); for (const p of t.keep) { circle(ctx, p[0], p[1], 9); ctx.fill(); }
  }
  ctx.restore();
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(42,167,224,0.35)'; ctx.lineWidth = 12; for (const run of wallRuns(t)) { path(ctx, run); ctx.stroke(); }
  glow(ctx, k, '#5FD4FF', 14); ctx.strokeStyle = '#A9ECFF'; ctx.lineWidth = 3.4; for (const run of wallRuns(t)) { path(ctx, run); ctx.stroke(); }
  ctx.fillStyle = '#0B1B2A'; ctx.lineWidth = 2.2;
  for (const p of towers(t)) { circle(ctx, p[0], p[1], 8); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#E9FBFF'; for (const p of gateTowers(t)) { circle(ctx, p[0], p[1], 7); ctx.fill(); }
  ctx.restore();
  if (t.coast) {
    ctx.save(); ctx.lineCap = 'butt';
    for (const m of [t.mole, t.mole2]) { ctx.strokeStyle = '#8FE3FF'; ctx.lineWidth = 12; path(ctx, m); ctx.stroke(); ctx.strokeStyle = '#0C2233'; ctx.lineWidth = 8.4; ctx.stroke(); }
    const end = t.mole[t.mole.length - 1]; const halo = ctx.createRadialGradient(end[0], end[1], 0, end[0], end[1], 70); halo.addColorStop(0, 'rgba(255,231,184,0.85)'); halo.addColorStop(1, 'rgba(255,231,184,0)'); ctx.fillStyle = halo; circle(ctx, end[0], end[1], 70); ctx.fill(); ctx.fillStyle = '#FFE7B8'; circle(ctx, end[0], end[1], 6); ctx.fill();
    for (const p of t.piers) { ctx.strokeStyle = '#5FD4FF'; ctx.lineWidth = p.w; path(ctx, [p.a, p.b]); ctx.stroke(); ctx.strokeStyle = '#0C2233'; ctx.lineWidth = p.w - 2.6; ctx.stroke(); }
    ctx.restore();
    for (const b of t.boats) { ctx.save(); glow(ctx, k, '#7FF0CB', 8); ctx.fillStyle = 'rgba(127,240,203,0.25)'; ctx.strokeStyle = '#7FF0CB'; ctx.lineWidth = 1.3; const at = boatPath(ctx, b); ctx.fill(); ctx.stroke(); if (b.sail) { ctx.strokeStyle = 'rgba(127,240,203,0.5)'; ctx.lineWidth = 1; path(ctx, [at(-b.l * 0.62, -4), at(-b.l * 1.6, -10)]); ctx.stroke(); path(ctx, [at(-b.l * 0.62, 4), at(-b.l * 1.6, 10)]); ctx.stroke(); } ctx.restore(); }
  }
  for (const b of t.bridges) { const s = bridgeShape(b); ctx.save(); ctx.fillStyle = '#0B1B2A'; poly(ctx, s.deck); ctx.fill(); ctx.strokeStyle = '#A9ECFF'; ctx.lineWidth = 1.8; glow(ctx, k, '#5FD4FF', 8); for (const rl of s.rails) { path(ctx, rl); ctx.stroke(); } ctx.restore(); }
};

var townArbor = (ctx, t, k) => {
  parchment(ctx, t.seed);
  const tones = ['#D5D3A6', '#DFCB96', '#C9C58C', '#E3D3A4', '#CBB77F'];
  ctx.save();
  for (const f of t.fields) {
    ctx.fillStyle = f.kind === 'wood' ? '#C3BE85' : f.kind === 'orchard' ? '#D3D09C' : tones[Math.floor(f.tone * tones.length)];
    ctx.globalAlpha = 0.66; poly(ctx, f.poly); ctx.fill();
    ctx.strokeStyle = OLD.sepia; ctx.globalAlpha = 0.6; ctx.lineWidth = 0.9; ctx.stroke();
    if (f.kind === 'plough') { ctx.globalAlpha = 0.34; ctx.lineWidth = 0.8; hatch(ctx, f.poly, f.angle, 6.2); }
    if (f.kind === 'pasture') { const r = rnd(Math.floor(f.tone * 1e6)), c = centroid(f.poly); ctx.globalAlpha = 0.5; ctx.lineWidth = 0.8; for (let i = 0; i < 30; i += 1) { const p = [c[0] + (r() - 0.5) * 110, c[1] + (r() - 0.5) * 110]; if (inside(p, f.poly)) { path(ctx, [[p[0] - 3, p[1] - 2.6], [p[0], p[1]], [p[0] + 3, p[1] - 2.6]]); ctx.stroke(); } } }
  }
  ctx.restore();
  if (t.shape === 'hill') { ctx.save(); ctx.strokeStyle = OLD.ink; ctx.globalAlpha = 0.7; ctx.lineWidth = 0.9; hillStrokes(ctx, t, t.seed); ctx.restore(); }
  // trees, drawn as an engraver does: a shadow, a crown
  ctx.save();
  for (const tr of [...t.trees].sort((a, b) => a.at[1] - b.at[1])) {
    const [x, y] = tr.at, s = tr.size;
    ctx.fillStyle = 'rgba(58,44,22,0.3)'; ctx.beginPath(); ctx.ellipse(x + s * 0.7, y + s * 0.55, s * 0.95, s * 0.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = tr.wood ? '#9BA466' : '#A9B072'; circle(ctx, x, y - 1, s); ctx.fill(); ctx.strokeStyle = '#3F3A1E'; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(x, y - 1, s * 0.66, 0.1, 1.9); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y - 1, s * 0.36, 0.3, 1.8); ctx.stroke();
  }
  ctx.restore();
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const w of t.roads) { ctx.strokeStyle = OLD.sepia; ctx.lineWidth = w.width + 0.6; path(ctx, w.line); ctx.stroke(); ctx.strokeStyle = '#F0E4C4'; ctx.lineWidth = w.width - 2; ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = '#E7D7B0'; poly(ctx, t.wall); ctx.fill();
  if (t.shape === 'hill') { ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = OLD.sea; ctx.lineWidth = 30; poly(ctx, moatLine(t)); ctx.stroke(); const c = centroid(t.wall); ctx.strokeStyle = OLD.ink; ctx.lineWidth = 1; for (const [off, a] of [[-15, 1], [15, 1], [-10, 0.45], [10, 0.45]]) { ctx.globalAlpha = a; poly(ctx, moatLine(t).map((p) => { const d = dist(p, c) || 1; return [p[0] + ((p[0] - c[0]) / d) * off, p[1] + ((p[1] - c[1]) / d) * off]; })); ctx.stroke(); } ctx.restore();
    for (const g of t.gates) { const c2 = centroid(t.wall), d = dist(g.at, c2), u = [(g.at[0] - c2[0]) / d, (g.at[1] - c2[1]) / d]; ctx.strokeStyle = OLD.ink; ctx.lineWidth = 13; path(ctx, [g.at, [g.at[0] + u[0] * 58, g.at[1] + u[1] * 58]]); ctx.stroke(); ctx.strokeStyle = '#E7D7B0'; ctx.lineWidth = 10.4; ctx.stroke(); } }
  const shoreLines = (pts) => { for (const [off, a] of [[6, 0.7], [12, 0.45], [20, 0.26]]) { ctx.globalAlpha = a; path(ctx, pts.map(([x, y], i) => [x + off + Math.sin(i / 2.2) * 0.8, y])); ctx.stroke(); } ctx.globalAlpha = 1; };
  if (t.river) {
    ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    ctx.strokeStyle = OLD.ink; ctx.lineWidth = t.river.width + 3; path(ctx, t.river.line); ctx.stroke();
    ctx.strokeStyle = OLD.sea; ctx.lineWidth = t.river.width; path(ctx, t.river.line); ctx.stroke();
    ctx.strokeStyle = OLD.ink; ctx.lineWidth = 0.8; for (const [off, a] of [[-0.34, 0.5], [0.34, 0.5], [-0.2, 0.25], [0.2, 0.25]]) { ctx.globalAlpha = a; path(ctx, t.river.line.map((p, i, l) => { const q = l[Math.min(l.length - 1, i + 1)], o = l[Math.max(0, i - 1)], d = dist(o, q) || 1; return [p[0] - ((q[1] - o[1]) / d) * t.river.width * off, p[1] + ((q[0] - o[0]) / d) * t.river.width * off]; })); ctx.stroke(); }
    ctx.restore();
  }
  if (t.coast) {
    ctx.save(); ctx.fillStyle = OLD.sea; ctx.globalAlpha = 0.86; seaShape(ctx, t); ctx.fill();
    ctx.globalAlpha = 1; ctx.strokeStyle = OLD.ink; ctx.lineWidth = 0.9; shoreLines(coastPts(t, 0));
    ctx.lineWidth = 2.4; path(ctx, coastPts(t, 0)); ctx.stroke();
    const r = rnd(t.seed + 13); ctx.lineWidth = 0.9; ctx.globalAlpha = 0.45;
    for (let i = 0; i < 150; i += 1) { const x = between(r, 1080, SW - 50), y = between(r, 60, SH - 60); if (x > t.coast(y) + 36) { ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.quadraticCurveTo(x - 4, y - 4, x, y); ctx.quadraticCurveTo(x + 4, y - 4, x + 8, y); ctx.stroke(); } }
    ctx.restore();
  }
  // market, gardens, houses
  ctx.fillStyle = '#F1E6C8'; poly(ctx, t.market); ctx.fill(); ctx.strokeStyle = OLD.sepia; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.save(); ctx.strokeStyle = '#4E5A2A'; ctx.fillStyle = '#C6C98C'; ctx.lineWidth = 0.7;
  for (const g of t.gardens) { poly(ctx, g); ctx.fill(); ctx.stroke(); const c = centroid(g); ctx.globalAlpha = 0.7; hatch(ctx, g, 0.3, 4.4); ctx.globalAlpha = 1; ctx.save(); ctx.fillStyle = '#8E9A55'; circle(ctx, c[0], c[1], 3.4); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.restore();
  const roofs = ['#B9694B', '#AA5B42', '#C57D5A', '#A8684A', '#BC7452'];
  const house = (h, fill) => {
    ctx.fillStyle = 'rgba(48,30,14,0.34)'; poly(ctx, h.map((p) => [p[0] + 2.6, p[1] + 2.8])); ctx.fill();
    ctx.fillStyle = fill; poly(ctx, h); ctx.fill(); ctx.strokeStyle = '#2C1A0C'; ctx.lineWidth = 0.8; ctx.stroke();
    // the roof's ridge along the house, its shaded slope hatched
    let best = 0, u = [1, 0];
    for (let i = 0; i < h.length; i += 1) { const a = h[i], b = h[(i + 1) % h.length], l = dist(a, b); if (l > best) { best = l; u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; } }
    const c = centroid(h), v = [-u[1], u[0]], down = v[1] + v[0] > 0 ? v : [-v[0], -v[1]];
    ctx.save(); poly(ctx, h); ctx.clip();
    ctx.fillStyle = 'rgba(60,26,12,0.24)'; path(ctx, [[c[0] - u[0] * 60, c[1] - u[1] * 60], [c[0] + u[0] * 60, c[1] + u[1] * 60], [c[0] + u[0] * 60 + down[0] * 60, c[1] + u[1] * 60 + down[1] * 60], [c[0] - u[0] * 60 + down[0] * 60, c[1] - u[1] * 60 + down[1] * 60]], true); ctx.fill();
    ctx.lineWidth = 0.7; path(ctx, [[c[0] - u[0] * 60, c[1] - u[1] * 60], [c[0] + u[0] * 60, c[1] + u[1] * 60]]); ctx.stroke();
    ctx.restore();
  };
  [...t.houses].sort((a, b) => centroid(a)[1] - centroid(b)[1]).forEach((h) => { const c = centroid(h); house(h, roofs[Math.floor(hash2(t.seed, Math.round(c[0]), Math.round(c[1])) * roofs.length)]); });
  for (const s of t.stalls) house(s, '#C9A45C');
  ctx.fillStyle = '#F1E6C8'; ctx.strokeStyle = OLD.ink; ctx.lineWidth = 1.2; circle(ctx, t.well[0], t.well[1], 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = OLD.sea; circle(ctx, t.well[0], t.well[1], 3.4); ctx.fill(); ctx.stroke();
  if (t.church) {
    house(t.church, '#7E8A8C'); house(t.tower, '#6D797C');
    const c = centroid(t.tower); ctx.strokeStyle = OLD.ink; ctx.lineWidth = 1; path(ctx, [[c[0] - 10, c[1] - 13], [c[0], c[1]], [c[0] + 10, c[1] + 13]]); ctx.stroke(); path(ctx, [[c[0] + 10, c[1] - 13], [c[0], c[1]], [c[0] - 10, c[1] + 13]]); ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = '#F1E6C8'; path(ctx, [[c[0], c[1] - 7], [c[0], c[1] + 7]]); ctx.stroke(); path(ctx, [[c[0] - 5, c[1] - 2], [c[0] + 5, c[1] - 2]]); ctx.stroke();
  }
  if (t.hall) house(t.hall, '#8E4E3A');
  if (t.ward) {
    ctx.fillStyle = '#D8C696'; poly(ctx, t.ward); ctx.fill(); ctx.strokeStyle = OLD.ink; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = '#CBB586'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = OLD.ink; ctx.lineWidth = 1.2; for (const p of t.ward) { ctx.fillStyle = '#CBB586'; circle(ctx, p[0], p[1], 7.5); ctx.fill(); ctx.stroke(); }
    house(t.range, '#96533C'); house(t.keep, '#A89A7C');
    for (const p of t.keep) { ctx.fillStyle = '#8E4E3A'; circle(ctx, p[0], p[1], 10); ctx.fill(); ctx.strokeStyle = OLD.ink; ctx.lineWidth = 1; ctx.stroke(); path(ctx, [[p[0] - 7, p[1] - 7], [p[0] + 7, p[1] + 7]]); ctx.stroke(); path(ctx, [[p[0] + 7, p[1] - 7], [p[0] - 7, p[1] + 7]]); ctx.stroke(); }
  }
  // the wall, with its towers
  ctx.save(); ctx.lineCap = 'butt';
  for (const run of wallRuns(t)) { ctx.strokeStyle = 'rgba(48,30,14,0.32)'; ctx.lineWidth = 10; path(ctx, run.map((p) => [p[0] + 4, p[1] + 5])); ctx.stroke(); }
  for (const run of wallRuns(t)) { ctx.strokeStyle = OLD.ink; ctx.lineWidth = 10; path(ctx, run); ctx.stroke(); ctx.strokeStyle = '#CDBB8F'; ctx.lineWidth = 6.4; ctx.stroke(); ctx.strokeStyle = OLD.ink; ctx.lineWidth = 6.4; ctx.setLineDash([2, 6]); ctx.stroke(); ctx.setLineDash([]); }
  for (const p of [...towers(t), ...gateTowers(t)]) { ctx.fillStyle = '#CDBB8F'; ctx.strokeStyle = OLD.ink; ctx.lineWidth = 1.6; circle(ctx, p[0], p[1], 10.5); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#9C5A42'; circle(ctx, p[0], p[1], 6.5); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  if (t.coast) {
    ctx.save(); ctx.lineCap = 'butt';
    for (const m of [t.mole, t.mole2]) { ctx.strokeStyle = OLD.ink; ctx.lineWidth = 15; path(ctx, m); ctx.stroke(); ctx.strokeStyle = '#CDBB8F'; ctx.lineWidth = 11; ctx.stroke(); ctx.strokeStyle = OLD.ink; ctx.lineWidth = 11; ctx.setLineDash([1, 9]); ctx.stroke(); ctx.setLineDash([]); }
    const end = t.mole[t.mole.length - 1]; ctx.strokeStyle = OLD.ink; ctx.lineWidth = 1; for (let i = 0; i < 14; i += 1) { const a = (i / 14) * Math.PI * 2; path(ctx, [[end[0] + Math.cos(a) * 16, end[1] + Math.sin(a) * 16], [end[0] + Math.cos(a) * 30, end[1] + Math.sin(a) * 30]]); ctx.stroke(); }
    ctx.fillStyle = '#EFE4CB'; circle(ctx, end[0], end[1], 13); ctx.fill(); ctx.lineWidth = 1.6; ctx.stroke(); ctx.fillStyle = OLD.red; circle(ctx, end[0], end[1], 7); ctx.fill(); ctx.stroke();
    for (const p of t.piers) { ctx.strokeStyle = OLD.ink; ctx.lineWidth = p.w + 2; path(ctx, [p.a, p.b]); ctx.stroke(); ctx.strokeStyle = '#B8935A'; ctx.lineWidth = p.w - 0.6; ctx.stroke(); ctx.strokeStyle = OLD.ink; ctx.lineWidth = p.w - 0.6; ctx.setLineDash([0.9, 6]); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore();
    for (const b of t.boats) {
      ctx.fillStyle = '#A8784A'; ctx.strokeStyle = OLD.ink; ctx.lineWidth = 1; const at = boatPath(ctx, b); ctx.fill(); ctx.stroke();
      if (!b.sail) continue;
      const [x, y] = at(0, 0); ctx.fillStyle = '#F3E9CF'; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(x, y - b.l * 0.9); ctx.quadraticCurveTo(x + b.l * 0.46, y - b.l * 0.62, x + b.l * 0.34, y - b.l * 0.18); ctx.lineTo(x, y - b.l * 0.18); ctx.closePath(); ctx.fill(); ctx.stroke();
      path(ctx, [[x, y], [x, y - b.l * 0.95]]); ctx.stroke(); ctx.fillStyle = OLD.red; path(ctx, [[x, y - b.l * 0.95], [x - 9, y - b.l * 0.89], [x, y - b.l * 0.83]], true); ctx.fill();
    }
  }
  for (const b of t.bridges) { const s = bridgeShape(b); ctx.fillStyle = '#D9C89C'; poly(ctx, s.deck); ctx.fill(); ctx.strokeStyle = OLD.ink; ctx.lineWidth = 2.6; for (const rl of s.rails) { path(ctx, rl); ctx.stroke(); } ctx.fillStyle = '#9C8660'; ctx.lineWidth = 1; for (const p of s.piers) { circle(ctx, p[0], p[1], 4); ctx.fill(); ctx.stroke(); } }
  oldFrame(ctx);
  const clear = (x, y) => (t.coast && x > t.coast(y) - 40 ? 400 : Math.min(400, edgeDist([x, y], t.wall))) - (inside([x, y], t.wall) ? 900 : 0);
  const spots = [[150, 150], [SW - 150, 150], [150, SH - 150], [SW - 150, SH - 150]].sort((a, b) => clear(b[0], b[1]) - clear(a[0], a[1]));
  rose(ctx, spots[0][0], spots[0][1], 62);
  const places = [[260, 92], [SW - 260, 92], [260, SH - 92], [SW - 260, SH - 92]].sort((a, b) => clear(b[0], b[1]) - clear(a[0], a[1])).filter((p) => dist(p, spots[0]) > 200);
  cartouche(ctx, places[0][0], places[0][1], 'VARN');   // her Map's own name goes here; 'VARN' stands for it (a town of the sample world)
};
