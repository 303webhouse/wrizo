// Scratch only (MAPS; Fable's next wave, Dec 24, 4:15 am, part 6): two pictures for Nick. Nothing here is in the app. Shared: seeded numbers, smooth noise, invented names, lines and shapes.
var rnd = (seed) => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
var hash2 = (s, x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
var smooth = (s, x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return (hash2(s, xi, yi) * (1 - u) + hash2(s, xi + 1, yi) * u) * (1 - v) + (hash2(s, xi, yi + 1) * (1 - u) + hash2(s, xi + 1, yi + 1) * u) * v; };
var fbm = (s, x, y) => smooth(s, x, y) * 0.55 + smooth(s + 1, x * 2.1, y * 2.1) * 0.3 + smooth(s + 2, x * 4.3, y * 4.3) * 0.15;
var pick = (r, list) => list[Math.floor(r() * list.length)];
var between = (r, a, b) => a + (b - a) * r();
var dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// invented words: an onset, a middle and, now and then, a tail
var word = (r) => {
  const on = ['ar', 'bel', 'cor', 'dra', 'esh', 'fen', 'gal', 'hal', 'ith', 'kor', 'lyr', 'mor', 'nav', 'or', 'pel', 'ras', 'sel', 'tor', 'ul', 'vey', 'wyn', 'zar', 'am', 'cal', 'ser', 'tal', 'ost', 'eld'];
  const mid = ['a', 'e', 'i', 'o', 'u', 'ae', 'ia', 'ei'], end = ['n', 'r', 's', 'th', 'l', 'x', 'm', 'nne', 'ra', 'ris', 'don', 'mar', 'vane', 'wick', 'ford', 'holm'];
  let w = pick(r, on) + (r() < 0.55 ? pick(r, mid) : '') + pick(r, end);
  w = w.replace(/(.)\1\1/g, '$1$1');
  return w[0].toUpperCase() + w.slice(1);
};
var roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

/** the lines where a field sampled on a grid passes a level: short segments, enough to stroke */
var isoSegments = (field, x0, y0, x1, y1, step, level) => {
  const out = [];
  const nx = Math.ceil((x1 - x0) / step), ny = Math.ceil((y1 - y0) / step);
  const v = [];
  for (let j = 0; j <= ny; j += 1) { v.push([]); for (let i = 0; i <= nx; i += 1) v[j].push(field(x0 + i * step, y0 + j * step) - level); }
  for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) {
    const a = v[j][i], b = v[j][i + 1], c = v[j + 1][i + 1], d = v[j + 1][i], px = x0 + i * step, py = y0 + j * step;
    const cuts = [];
    if ((a > 0) !== (b > 0)) cuts.push([px + step * (a / (a - b)), py]);
    if ((b > 0) !== (c > 0)) cuts.push([px + step, py + step * (b / (b - c))]);
    if ((d > 0) !== (c > 0)) cuts.push([px + step * (d / (d - c)), py + step]);
    if ((a > 0) !== (d > 0)) cuts.push([px, py + step * (a / (a - d))]);
    if (cuts.length >= 2) out.push([cuts[0], cuts[1]]);
    if (cuts.length === 4) out.push([cuts[2], cuts[3]]);
  }
  return out;
};
var strokeSegments = (ctx, segs) => { ctx.beginPath(); for (const [a, b] of segs) { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); } ctx.stroke(); };
var path = (ctx, pts, close) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); if (close) ctx.closePath(); };
/** a soft line through the points (each corner rounded) */
var soft = (ctx, pts, close) => {
  if (pts.length < 3) return path(ctx, pts, close);
  ctx.beginPath();
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (close) { const m = mid(pts[pts.length - 1], pts[0]); ctx.moveTo(m[0], m[1]); for (let i = 0; i < pts.length; i += 1) { const n = mid(pts[i], pts[(i + 1) % pts.length]); ctx.quadraticCurveTo(pts[i][0], pts[i][1], n[0], n[1]); } ctx.closePath(); }
  else { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i += 1) { const n = mid(pts[i], pts[i + 1]); ctx.quadraticCurveTo(pts[i][0], pts[i][1], n[0], n[1]); } ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); }
};
/** a polyline with its points resampled about `step` apart */
var resample = (pts, step) => {
  const out = [pts[0]];
  let carry = 0;
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1], b = pts[i], d = dist(a, b);
    if (d === 0) continue;
    let t = step - carry;
    while (t <= d) { out.push([a[0] + ((b[0] - a[0]) * t) / d, a[1] + ((b[1] - a[1]) * t) / d]); t += step; }
    carry = (carry + d) % step;
  }
  out.push(pts[pts.length - 1]);
  return out;
};
var segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
var lineDist = (p, line) => { let d = Infinity; for (let i = 1; i < line.length; i += 1) d = Math.min(d, segDist(p, line[i - 1], line[i])); return d; };
var crosses = (a, b, c, d) => { const o = (p, q, s) => Math.sign((q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0])); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
var inside = (p, poly) => { let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit; } return hit; };
/** words with a halo of the paper round them */
var letter = (ctx, text, x, y, o) => {
  ctx.save();
  ctx.font = o.font; ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.base || 'middle';
  if (o.spacing) ctx.letterSpacing = o.spacing;
  if (o.angle) { ctx.translate(x, y); ctx.rotate(o.angle); x = 0; y = 0; }
  if (o.halo) { ctx.strokeStyle = o.halo; ctx.lineWidth = o.haloWidth || 4; ctx.lineJoin = 'round'; ctx.strokeText(text, x, y); }
  ctx.fillStyle = o.fill; ctx.fillText(text, x, y);
  ctx.restore();
};
