// A STAR CHART (scratch, MAPS): worlds, their suns, the lanes between. One generator, five shapes to a throw, three drawings: Machina's survey sheet, Flux's lines of light, an old celestial plate for Arbor.
var SW = 1600, SH = 1000;
var STAR_SHAPES = ['cluster', 'arm', 'rift', 'chain', 'ring'];

var genStars = (shape, seed) => {
  const r = rnd(seed * 101 + STAR_SHAPES.indexOf(shape) * 7919);
  const systems = [], lanes = [], nebulae = [], extra = {};
  const margin = 105;
  const room = (p, gap) => p[0] > margin && p[0] < SW - margin && p[1] > margin && p[1] < SH - margin && systems.every((s) => dist([s.x, s.y], p) > gap);
  const add = (p, more) => { systems.push({ x: p[0], y: p[1], ...more }); return systems.length - 1; };
  const blob = (x, y, rx, ry, k) => nebulae.push({ x, y, rx, ry, seed: seed * 13 + nebulae.length * 7 + (k || 0) });
  const crossesAny = (i, j) => lanes.some((l) => l.a !== i && l.b !== i && l.a !== j && l.b !== j && crosses([systems[i].x, systems[i].y], [systems[j].x, systems[j].y], [systems[l.a].x, systems[l.a].y], [systems[l.b].x, systems[l.b].y]));
  const joined = (i, j) => lanes.some((l) => (l.a === i && l.b === j) || (l.a === j && l.b === i));
  const link = (i, j, main) => { if (i !== j && !joined(i, j)) lanes.push({ a: i, b: j, main }); };
  const span = (i, j) => Math.hypot(systems[i].x - systems[j].x, systems[i].y - systems[j].y);
  const tree = (ids, main) => {
    const done = [ids[0]], left = ids.slice(1);
    while (left.length) {
      let best = null;
      for (const i of done) for (const j of left) if (!best || span(i, j) < best.d) best = { i, j, d: span(i, j) };
      link(best.i, best.j, main(best)); done.push(best.j); left.splice(left.indexOf(best.j), 1);
    }
  };
  const extras = (ids, most, reach, main) => {
    const pairs = [];
    for (const i of ids) for (const j of ids) if (i < j && span(i, j) < reach) pairs.push([span(i, j), i, j]);
    pairs.sort((a, b) => a[0] - b[0]);
    let n = 0;
    for (const [, i, j] of pairs) { if (n >= most) break; if (!joined(i, j) && !crossesAny(i, j) && r() < 0.55) { link(i, j, main); n += 1; } }
  };

  if (shape === 'cluster') {
    const c = [between(r, 700, 900), between(r, 460, 540)];
    for (let i = 0; i < 900 && systems.length < 16; i += 1) {
      const core = systems.length < 11, a = r() * Math.PI * 2, d = Math.pow(r(), 0.7) * (core ? 310 : 720);
      const p = [c[0] + Math.cos(a) * d * 1.4, c[1] + Math.sin(a) * d * 0.95];
      if (room(p, core ? 128 : 170)) add(p);
    }
    const ids = systems.map((_, i) => i);
    tree(ids, ({ d }) => d < 230);
    extras(ids, 5, 270, false);
    blob(c[0] - between(r, 390, 470), c[1] - between(r, 120, 220), 250, 150);
    blob(c[0] + between(r, 380, 470), c[1] + between(r, 140, 230), 230, 170);
    blob(c[0] + between(r, -80, 120), c[1] + between(r, 330, 400), 190, 90);
  } else if (shape === 'arm') {
    const flip = r() < 0.5;
    const P0 = [110, flip ? 210 : 830], P1 = [between(r, 560, 760), flip ? 1060 : -60], P2 = [1500, between(r, 330, 620)];
    const at = (t) => [(1 - t) * (1 - t) * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0], (1 - t) * (1 - t) * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1]];
    for (let i = 0; i < 1200 && systems.length < 16; i += 1) {
      const t = r(), q = at(t), q2 = at(Math.min(1, t + 0.01)), nx = -(q2[1] - q[1]), ny = q2[0] - q[0], l = Math.hypot(nx, ny) || 1;
      const off = (r() - 0.5) * 290;
      const p = [q[0] + (nx / l) * off, q[1] + (ny / l) * off];
      if (room(p, 120)) add(p, { t });
    }
    const order = systems.map((_, i) => i).sort((a, b) => systems[a].t - systems[b].t);
    tree(order, ({ d }) => d < 190);
    extras(order, 4, 250, false);
    for (let k = 0; k <= 6; k += 1) { const q = at(k / 6); blob(q[0] + between(r, -40, 40), q[1] + between(r, -40, 40), between(r, 130, 200), between(r, 80, 120), k); }
    extra.arm = [P0, P1, P2];
  } else if (shape === 'rift') {
    const top = between(r, 720, 900), bot = between(r, 640, 860), sway = between(r, 60, 120) * (r() < 0.5 ? -1 : 1);
    const mid = (y) => top + (bot - top) * (y / SH) + Math.sin((y / SH) * Math.PI) * sway + (fbm(seed + 5, y / 120, 1.3) - 0.5) * 90;
    extra.rift = { mid, width: 190 };
    const left = [], right = [];
    for (let i = 0; i < 2000 && systems.length < 16; i += 1) {
      const side = left.length <= right.length ? -1 : 1, p = [between(r, margin, SW - margin), between(r, margin, SH - margin)];
      if (Math.sign(p[0] - mid(p[1])) !== side || Math.abs(p[0] - mid(p[1])) < 165) continue;
      if (room(p, 140)) (side < 0 ? left : right).push(add(p));
    }
    tree(left, ({ d }) => d < 250); tree(right, ({ d }) => d < 250);
    extras(left, 3, 270, false); extras(right, 3, 270, false);
    const pairs = [];
    for (const i of left) for (const j of right) pairs.push([span(i, j), i, j]);
    pairs.sort((a, b) => a[0] - b[0]);
    const taken = [];
    for (const [, i, j] of pairs) {
      const y = (systems[i].y + systems[j].y) / 2;
      if (taken.every((v) => Math.abs(v - y) > 280) && !crossesAny(i, j)) { link(i, j, true); lanes[lanes.length - 1].gate = true; taken.push(y); }
      if (taken.length === 2) break;
    }
    for (let y = 40; y < SH; y += 150) blob(mid(y), y, 96, 130, y);
  } else if (shape === 'chain') {
    const y0 = between(r, 300, 700), amp = between(r, 170, 260), phase = r() * Math.PI * 2;
    const way = (x) => y0 + Math.sin(x / 270 + phase) * amp + (500 - y0) * (x / SW);
    const main = [];
    for (let i = 0; i < 9; i += 1) {
      const x = 130 + i * 168 + between(r, -28, 28), p = [x, Math.max(150, Math.min(850, way(x) + between(r, -34, 34)))];
      main.push(add(p));
      if (i) link(main[i - 1], main[i], true);
    }
    for (let i = 0; i < 1500 && systems.length < 16; i += 1) {
      const from = pick(r, main), a = r() * Math.PI * 2, d = between(r, 150, 230);
      const p = [systems[from].x + Math.cos(a) * d, systems[from].y + Math.sin(a) * d];
      if (room(p, 138)) { const j = add(p); if (!crossesAny(from, j)) link(from, j, false); else { systems.pop(); } }
    }
    blob(between(r, 250, 550), way(400) > 500 ? between(r, 160, 260) : between(r, 740, 840), 280, 140);
    blob(between(r, 1050, 1350), way(1200) > 500 ? between(r, 150, 250) : between(r, 750, 850), 250, 160);
  } else {
    const c = [800 + between(r, -50, 50), 500 + between(r, -20, 20)];
    const rx = between(r, 520, 580), ry = between(r, 320, 355), a0 = r() * Math.PI * 2, n = 12, gap = Math.floor(r() * n), ring = [];
    for (let i = 0; i < n; i += 1) {
      const a = a0 + (i / n) * Math.PI * 2 + between(r, -0.09, 0.09), k = between(r, 0.93, 1.07);
      ring.push(add([c[0] + Math.cos(a) * rx * k, c[1] + Math.sin(a) * ry * k]));
    }
    for (let i = 0; i < n; i += 1) if (i !== gap) link(ring[i], ring[(i + 1) % n], true);
    for (let i = 0; i < 900 && systems.length < 16; i += 1) {
      const a = r() * Math.PI * 2, p = [c[0] + Math.cos(a) * rx * 0.55, c[1] + Math.sin(a) * ry * 0.55];
      if (room(p, 150)) { const j = add(p); let near = ring[0]; for (const q of ring) if (span(j, q) < span(j, near)) near = q; link(j, near, false); }
    }
    extra.hole = { x: c[0], y: c[1], r: 70 };
    extra.gate = [ring[gap], ring[(gap + 1) % n]];
    blob(c[0], c[1], 190, 140, 2);
  }

  // suns and worlds
  const GREEK = 'αβγδεζηθικλμνξοπρστ';
  systems.forEach((s, i) => {
    const t = r();
    s.kind = t < 0.14 ? 'giant' : t < 0.55 ? 'sun' : t < 0.82 ? 'dwarf' : 'binary';
    s.r = s.kind === 'giant' ? 13 : s.kind === 'sun' ? 9 : s.kind === 'dwarf' ? 6.5 : 7;
    const count = s.kind === 'giant' ? 2 + Math.floor(r() * 3) : s.kind === 'sun' ? 1 + Math.floor(r() * 4) : Math.floor(r() * 3);
    s.worlds = [];
    for (let k = 0; k < count; k += 1) {
      const orbit = s.r + 11 + k * 9.5;
      if (orbit > 54) break;
      s.worlds.push({ orbit, a: r() * Math.PI * 2, size: between(r, 2.6, 4.8), ringed: r() < 0.12, moon: r() < 0.15 });
    }
    s.belt = r() < 0.12 && s.worlds.length < 3;
    s.reach = (s.worlds.length ? s.worlds[s.worlds.length - 1].orbit : s.r + 6) + (s.belt ? 16 : 6);
    s.letter = GREEK[i % GREEK.length];
  });
  // the small stars with no worlds, for the field behind
  const field = [];
  for (let i = 0; i < 620; i += 1) field.push({ x: r() * SW, y: r() * SH, m: Math.pow(r(), 3), a: r() });
  return { shape, seed, systems, lanes, nebulae, extra, field };
};

/** how much of a nebula stands at a point, about 0 to 1 */
var nebulaAt = (s, x, y) => {
  let v = -1;
  for (const b of s.nebulae) {
    const dx = (x - b.x) / b.rx, dy = (y - b.y) / b.ry, d = 1 - Math.sqrt(dx * dx + dy * dy);
    if (d + 0.45 > v) v = Math.max(v, d + (fbm(b.seed, x / 62, y / 62) - 0.5) * 0.95);
  }
  return v;
};
/** the nebula sampled once, for its fills and its lines */
var nebulaGrid = (s, step) => {
  const nx = Math.ceil(SW / step) + 1, ny = Math.ceil(SH / step) + 1, v = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) v[j * nx + i] = nebulaAt(s, i * step, j * step);
  return { at: (x, y) => v[Math.min(ny - 1, Math.round(y / step)) * nx + Math.min(nx - 1, Math.round(x / step))], step, nx, ny, v };
};
var fillAbove = (ctx, grid, level, color, alpha) => {
  const c = document.createElement('canvas'); c.width = grid.nx; c.height = grid.ny;
  const g = c.getContext('2d'), img = g.createImageData(grid.nx, grid.ny), col = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  for (let k = 0; k < grid.v.length; k += 1) { const a = Math.max(0, Math.min(1, (grid.v[k] - level) * 9 + 0.5)); img.data.set([col[0], col[1], col[2], Math.round(a * alpha * 255)], k * 4); }
  g.putImageData(img, 0, 0);
  ctx.drawImage(c, -grid.step / 2, -grid.step / 2, grid.nx * grid.step, grid.ny * grid.step);
};
var nebulaLines = (ctx, grid, level) => strokeSegments(ctx, isoSegments(grid.at, 0, 0, SW, SH, grid.step, level));

/** a lane from the edge of one system to the edge of the other */
var laneEnds = (s, l, pad) => {
  const a = s.systems[l.a], b = s.systems[l.b], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / d, uy = (b.y - a.y) / d;
  const ra = Math.min(a.reach + pad, d * 0.4), rb = Math.min(b.reach + pad, d * 0.4);
  return [[a.x + ux * ra, a.y + uy * ra], [b.x - ux * rb, b.y - uy * rb], ux, uy, d - ra - rb];
};
var circle = (ctx, x, y, rad) => { ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); };

// ---- MACHINA ----
var MACH = { ink: '#1B1E21', thin: '#B4BBC1', thick: '#8B959D', blue: '#5C86A4', paper: '#FBFBFA', water: '#EEF3F6', figures: '#6B757E', tree: '#758A70', leaf: '#EEF2EA' };
var machinaGrid = (ctx) => {
  ctx.save(); ctx.strokeStyle = MACH.thick; ctx.globalAlpha = 0.34; ctx.lineWidth = 1; ctx.setLineDash([1, 5]);
  ctx.beginPath();
  for (let i = 1; i < 10; i += 1) { ctx.moveTo(i * 160, 26); ctx.lineTo(i * 160, SH - 26); }
  for (let j = 1; j * 160 < SH - 26; j += 1) { ctx.moveTo(26, j * 160); ctx.lineTo(SW - 26, j * 160); }
  ctx.stroke(); ctx.restore();
};
var machinaMargin = (ctx) => {
  const e = 26, w = SW, h = SH;
  ctx.save();
  ctx.fillStyle = MACH.paper; ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.rect(e, e, w - 2 * e, h - 2 * e); ctx.fill('evenodd');
  ctx.strokeStyle = MACH.ink; ctx.lineWidth = 1.2; ctx.strokeRect(e, e, w - 2 * e, h - 2 * e);
  ctx.lineWidth = 1; ctx.beginPath();
  for (let i = 1; i < 10; i += 1) { ctx.moveTo(i * 160, e - 6); ctx.lineTo(i * 160, e); ctx.moveTo(i * 160, h - e); ctx.lineTo(i * 160, h - e + 6); }
  for (let j = 1; j * 160 < h - e; j += 1) { ctx.moveTo(e - 6, j * 160); ctx.lineTo(e, j * 160); ctx.moveTo(w - e, j * 160); ctx.lineTo(w - e + 6, j * 160); }
  ctx.stroke();
  const font = "400 11px 'IBM Plex Mono'";
  for (let i = 0; i < 10; i += 1) for (const y of [e / 2, h - e / 2]) letter(ctx, 'ABCDEFGHJK'[i], i * 160 + 80, y, { font, fill: MACH.figures });
  for (let j = 0; j * 160 + 80 < h - e; j += 1) for (const x of [e / 2, w - e / 2]) letter(ctx, String(j + 1), x, j * 160 + 80, { font, fill: MACH.figures });
  ctx.restore();
};
var starMachina = (ctx, s, k) => {
  ctx.fillStyle = MACH.paper; ctx.fillRect(0, 0, SW, SH);
  const g = nebulaGrid(s, 4);
  fillAbove(ctx, g, 0.3, MACH.water, 1); fillAbove(ctx, g, 0.62, '#DDE8EF', 0.8);
  ctx.save();
  ctx.lineWidth = 0.8; ctx.strokeStyle = MACH.blue; ctx.globalAlpha = 0.34; for (const v of [0.14]) nebulaLines(ctx, g, v);
  ctx.globalAlpha = 0.55; for (const v of [0.3, 0.46]) nebulaLines(ctx, g, v);
  ctx.globalAlpha = 0.85; ctx.lineWidth = 1.2; nebulaLines(ctx, g, 0.62);
  ctx.restore();
  machinaGrid(ctx);
  // the field of small catalogued stars
  ctx.fillStyle = MACH.thick;
  for (const f of s.field) if (f.a < 0.75) { circle(ctx, f.x, f.y, 0.6 + f.m * 1.7); ctx.fill(); }
  if (s.extra.rift) {
    ctx.save(); ctx.beginPath();
    const { mid, width } = s.extra.rift;
    for (let y = -10; y <= SH + 10; y += 10) ctx.lineTo(mid(y) - width / 2, y);
    for (let y = SH + 10; y >= -10; y -= 10) ctx.lineTo(mid(y) + width / 2, y);
    ctx.closePath(); ctx.strokeStyle = MACH.ink; ctx.lineWidth = 1.1; ctx.setLineDash([9, 5, 2, 5]); ctx.stroke(); ctx.setLineDash([]);
    ctx.clip(); ctx.globalAlpha = 0.28; ctx.lineWidth = 0.9; ctx.strokeStyle = MACH.ink; ctx.beginPath();
    for (let x = -SH; x < SW + SH; x += 13) { ctx.moveTo(x, 0); ctx.lineTo(x + SH * 0.6, SH); }
    ctx.stroke(); ctx.restore();
  }
  if (s.extra.hole) {
    const { x, y, r: rad } = s.extra.hole;
    ctx.save(); ctx.strokeStyle = MACH.ink;
    for (let i = 0; i < 7; i += 1) { ctx.lineWidth = i === 0 ? 2.4 : 0.9; ctx.globalAlpha = 1 - i * 0.12; ctx.setLineDash(i > 2 ? [3 + i, 5 + i] : []); circle(ctx, x, y, rad * (0.5 + i * 0.27)); ctx.stroke(); }
    ctx.setLineDash([]); ctx.globalAlpha = 1; ctx.fillStyle = MACH.ink; circle(ctx, x, y, rad * 0.34); ctx.fill(); ctx.restore();
  }
  // lanes
  ctx.save(); ctx.lineCap = 'round';
  for (const l of s.lanes) {
    const [a, b, ux, uy, len] = laneEnds(s, l, 5);
    ctx.strokeStyle = l.main ? MACH.ink : MACH.thick; ctx.lineWidth = l.main ? 2.1 : 1.3; ctx.setLineDash(l.main ? [] : [7, 7]);
    path(ctx, [a, b]); ctx.stroke();
    if (l.main) {
      ctx.setLineDash([]); ctx.lineWidth = 1.1; ctx.beginPath();
      for (let d = 40; d < len - 20; d += 40) { const x = a[0] + ux * d, y = a[1] + uy * d; ctx.moveTo(x - uy * 4.5, y + ux * 4.5); ctx.lineTo(x + uy * 4.5, y - ux * 4.5); }
      ctx.stroke();
    }
    if (l.gate) {
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      ctx.setLineDash([]); ctx.fillStyle = MACH.paper; ctx.lineWidth = 1.8; ctx.strokeStyle = MACH.ink;
      ctx.save(); ctx.translate(m[0], m[1]); ctx.rotate(Math.atan2(uy, ux)); ctx.fillRect(-9, -9, 18, 18); ctx.strokeRect(-9, -9, 18, 18); ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(0, 9); ctx.stroke(); ctx.restore();
    }
  }
  ctx.restore();
  // systems
  for (const sys of s.systems) {
    ctx.save(); ctx.translate(sys.x, sys.y);
    ctx.fillStyle = MACH.paper; circle(ctx, 0, 0, sys.reach); ctx.globalAlpha = 0.82; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = MACH.thick; ctx.lineWidth = 0.9;
    for (const w of sys.worlds) { circle(ctx, 0, 0, w.orbit); ctx.stroke(); }
    if (sys.belt) { ctx.fillStyle = MACH.figures; for (let i = 0; i < 90; i += 1) { const a = i * 2.39996, rr = sys.reach - 8 + (hash2(s.seed, i, 3) - 0.5) * 7; circle(ctx, Math.cos(a) * rr, Math.sin(a) * rr, 0.9); ctx.fill(); } }
    ctx.fillStyle = MACH.ink; ctx.strokeStyle = MACH.ink;
    if (sys.kind === 'binary') { circle(ctx, -sys.r * 0.65, 0, sys.r * 0.72); ctx.fill(); circle(ctx, sys.r * 0.9, 0, sys.r * 0.52); ctx.fill(); }
    else if (sys.kind === 'dwarf') { ctx.lineWidth = 2; circle(ctx, 0, 0, sys.r); ctx.stroke(); circle(ctx, 0, 0, 2.2); ctx.fill(); }
    else {
      circle(ctx, 0, 0, sys.r); ctx.fill();
      ctx.lineWidth = 1.2; circle(ctx, 0, 0, sys.r + 3.6); ctx.stroke();
      if (sys.kind === 'giant') { ctx.beginPath(); for (let i = 0; i < 4; i += 1) { const a = (i * Math.PI) / 2; ctx.moveTo(Math.cos(a) * (sys.r + 4), Math.sin(a) * (sys.r + 4)); ctx.lineTo(Math.cos(a) * (sys.r + 10), Math.sin(a) * (sys.r + 10)); } ctx.stroke(); }
    }
    for (const w of sys.worlds) {
      const x = Math.cos(w.a) * w.orbit, y = Math.sin(w.a) * w.orbit;
      ctx.fillStyle = MACH.paper; ctx.strokeStyle = MACH.ink; ctx.lineWidth = 1.3; circle(ctx, x, y, w.size); ctx.fill(); ctx.stroke();
      ctx.fillStyle = MACH.blue; ctx.beginPath(); ctx.arc(x, y, w.size - 0.9, w.a - Math.PI / 2, w.a + Math.PI / 2); ctx.fill();
      if (w.ringed) { ctx.strokeStyle = MACH.ink; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.ellipse(x, y, w.size * 2.1, w.size * 0.7, -0.45, 0, Math.PI * 2); ctx.stroke(); }
      if (w.moon) { ctx.fillStyle = MACH.ink; circle(ctx, x + w.size + 4, y - w.size - 1, 1.7); ctx.fill(); }
    }
    ctx.restore();
  }
  machinaMargin(ctx);
};

// ---- FLUX ----
var fluxSheet = (ctx) => {
  const g = ctx.createRadialGradient(SW * 0.46, SH * 0.5, 0, SW * 0.46, SH * 0.5, SW * 0.72);
  g.addColorStop(0, '#0F2C40'); g.addColorStop(0.62, '#0B1B2A'); g.addColorStop(1, '#0A1420');
  ctx.fillStyle = g; ctx.fillRect(0, 0, SW, SH);
  ctx.save(); ctx.strokeStyle = '#2AA7E0';
  for (const [step, w, a] of [[20, 0.6, 0.07], [100, 1.1, 0.16]]) {
    ctx.globalAlpha = a; ctx.lineWidth = w; ctx.beginPath();
    for (let x = step; x < SW; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, SH); }
    for (let y = step; y < SH; y += step) { ctx.moveTo(0, y); ctx.lineTo(SW, y); }
    ctx.stroke();
  }
  ctx.restore();
};
var glow = (ctx, k, color, blur) => { ctx.shadowColor = color; ctx.shadowBlur = blur * k; };
var starFlux = (ctx, s, k) => {
  fluxSheet(ctx);
  const g = nebulaGrid(s, 4);
  fillAbove(ctx, g, 0.32, '#13506E', 0.3); fillAbove(ctx, g, 0.6, '#1F7BA8', 0.28);
  ctx.save(); ctx.strokeStyle = '#2AA7E0';
  ctx.lineWidth = 0.8; ctx.globalAlpha = 0.28; nebulaLines(ctx, g, 0.14); ctx.globalAlpha = 0.46; nebulaLines(ctx, g, 0.3); ctx.globalAlpha = 0.6; nebulaLines(ctx, g, 0.46);
  glow(ctx, k, '#2AA7E0', 8); ctx.strokeStyle = '#8FE3FF'; ctx.globalAlpha = 0.8; ctx.lineWidth = 1.2; nebulaLines(ctx, g, 0.62);
  ctx.restore();
  ctx.save();
  for (const f of s.field) { ctx.globalAlpha = 0.2 + f.m * 0.7; ctx.fillStyle = f.a < 0.2 ? '#7FF0CB' : '#A9ECFF'; circle(ctx, f.x, f.y, 0.55 + f.m * 1.5); ctx.fill(); }
  ctx.restore();
  if (s.extra.rift) {
    const { mid, width } = s.extra.rift;
    ctx.save(); ctx.beginPath();
    for (let y = -10; y <= SH + 10; y += 10) ctx.lineTo(mid(y) - width / 2, y);
    for (let y = SH + 10; y >= -10; y -= 10) ctx.lineTo(mid(y) + width / 2, y);
    ctx.closePath(); ctx.fillStyle = 'rgba(5,10,18,0.55)'; ctx.fill();
    ctx.strokeStyle = '#FF7FA8'; ctx.globalAlpha = 0.7; ctx.lineWidth = 1.2; ctx.setLineDash([10, 6, 2, 6]); glow(ctx, k, '#FF7FA8', 7); ctx.stroke(); ctx.restore();
  }
  if (s.extra.hole) {
    const { x, y, r: rad } = s.extra.hole;
    ctx.save();
    const halo = ctx.createRadialGradient(x, y, rad * 0.3, x, y, rad * 2.6);
    halo.addColorStop(0, 'rgba(169,236,255,0.5)'); halo.addColorStop(0.25, 'rgba(42,167,224,0.22)'); halo.addColorStop(1, 'rgba(42,167,224,0)');
    ctx.fillStyle = halo; circle(ctx, x, y, rad * 2.6); ctx.fill();
    ctx.strokeStyle = '#A9ECFF'; glow(ctx, k, '#5FD4FF', 12);
    for (let i = 0; i < 6; i += 1) { ctx.lineWidth = i === 0 ? 2.6 : 1; ctx.globalAlpha = 1 - i * 0.14; ctx.beginPath(); ctx.ellipse(x, y, rad * (0.55 + i * 0.34), rad * (0.55 + i * 0.34) * (i < 1 ? 1 : 0.55), -0.35, 0, Math.PI * 2); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.fillStyle = '#04080F'; circle(ctx, x, y, rad * 0.42); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  ctx.save(); ctx.lineCap = 'round';
  for (const l of s.lanes) {
    const [a, b, ux, uy, len] = laneEnds(s, l, 6);
    if (l.main) {
      ctx.strokeStyle = 'rgba(42,167,224,0.28)'; ctx.lineWidth = 8; ctx.setLineDash([]); path(ctx, [a, b]); ctx.stroke();
      glow(ctx, k, '#5FD4FF', 9); ctx.strokeStyle = '#A9ECFF'; ctx.lineWidth = 1.8; path(ctx, [a, b]); ctx.stroke(); glow(ctx, k, '#000000', 0);
      ctx.fillStyle = '#A9ECFF'; for (let d = 46; d < len - 24; d += 46) { circle(ctx, a[0] + ux * d, a[1] + uy * d, 2.1); ctx.fill(); }
    } else { ctx.strokeStyle = 'rgba(95,212,255,0.62)'; ctx.lineWidth = 1.3; ctx.setLineDash([3, 8]); path(ctx, [a, b]); ctx.stroke(); }
    if (l.gate) {
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      ctx.setLineDash([]); ctx.save(); ctx.translate(m[0], m[1]); ctx.rotate(Math.PI / 4); glow(ctx, k, '#FF7FA8', 10); ctx.strokeStyle = '#FFC2D6'; ctx.fillStyle = '#0B1B2A'; ctx.lineWidth = 2; ctx.fillRect(-9, -9, 18, 18); ctx.strokeRect(-9, -9, 18, 18); ctx.restore();
    }
  }
  ctx.restore();
  for (const sys of s.systems) {
    ctx.save(); ctx.translate(sys.x, sys.y);
    const hue = sys.kind === 'giant' ? ['#FFE7B8', 'rgba(255,196,110,'] : sys.kind === 'dwarf' ? ['#FFC6B0', 'rgba(255,140,110,'] : ['#E9FBFF', 'rgba(95,212,255,'];
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, sys.r * 3.6);
    halo.addColorStop(0, `${hue[1]}0.85)`); halo.addColorStop(0.35, `${hue[1]}0.28)`); halo.addColorStop(1, `${hue[1]}0)`);
    ctx.fillStyle = halo; circle(ctx, 0, 0, sys.r * 3.6); ctx.fill();
    ctx.strokeStyle = 'rgba(95,212,255,0.55)'; ctx.lineWidth = 0.9;
    for (const w of sys.worlds) { circle(ctx, 0, 0, w.orbit); ctx.stroke(); }
    if (sys.belt) { ctx.fillStyle = '#7FD8F5'; for (let i = 0; i < 90; i += 1) { const a = i * 2.39996, rr = sys.reach - 8 + (hash2(s.seed, i, 3) - 0.5) * 7; circle(ctx, Math.cos(a) * rr, Math.sin(a) * rr, 0.9); ctx.fill(); } }
    glow(ctx, k, hue[0], 14); ctx.fillStyle = hue[0];
    if (sys.kind === 'binary') { circle(ctx, -sys.r * 0.65, 0, sys.r * 0.68); ctx.fill(); circle(ctx, sys.r * 0.9, 0, sys.r * 0.48); ctx.fill(); }
    else { circle(ctx, 0, 0, sys.kind === 'dwarf' ? sys.r * 0.75 : sys.r * 0.9); ctx.fill(); }
    if (sys.kind === 'giant') { ctx.strokeStyle = hue[0]; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-sys.r * 2.3, 0); ctx.lineTo(sys.r * 2.3, 0); ctx.moveTo(0, -sys.r * 2.3); ctx.lineTo(0, sys.r * 2.3); ctx.stroke(); }
    for (const w of sys.worlds) {
      const x = Math.cos(w.a) * w.orbit, y = Math.sin(w.a) * w.orbit;
      glow(ctx, k, '#7FF0CB', 9); ctx.fillStyle = '#7FF0CB'; circle(ctx, x, y, w.size * 0.95); ctx.fill(); glow(ctx, k, '#000000', 0);
      if (w.ringed) { ctx.strokeStyle = '#C9FFF0'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.ellipse(x, y, w.size * 2.1, w.size * 0.7, -0.45, 0, Math.PI * 2); ctx.stroke(); }
      if (w.moon) { ctx.fillStyle = '#E9FBFF'; circle(ctx, x + w.size + 4, y - w.size - 1, 1.6); ctx.fill(); }
    }
    ctx.restore();
  }
};

// ---- ARBOR: an old celestial plate ----
var OLD = { paper: '#EADCBB', ink: '#241A10', sepia: '#5A4326', brown: '#A77F45', gold: '#C99A3B', red: '#8A3A26', green: '#4E6130', sea: '#8CB0AC' };
var parchment = (ctx, seed) => {
  ctx.fillStyle = OLD.paper; ctx.fillRect(0, 0, SW, SH);
  // cloudy stains, then fibres
  const c = document.createElement('canvas'); c.width = 400; c.height = 250;
  const g = c.getContext('2d'), img = g.createImageData(400, 250);
  for (let y = 0; y < 250; y += 1) for (let x = 0; x < 400; x += 1) {
    const v = fbm(seed + 40, x / 46, y / 46), e = Math.max(Math.abs(x - 200) / 200, Math.abs(y - 125) / 125);
    const a = Math.max(0, v - 0.52) * 0.55 + Math.pow(e, 4) * 0.42;
    img.data.set([167, 127, 69, Math.round(Math.min(1, a) * 255)], (y * 400 + x) * 4);
  }
  g.putImageData(img, 0, 0); ctx.drawImage(c, 0, 0, SW, SH);
  const r = rnd(seed + 77);
  ctx.save(); ctx.fillStyle = OLD.sepia;
  for (let i = 0; i < 5200; i += 1) { ctx.globalAlpha = r() * 0.16; circle(ctx, r() * SW, r() * SH, r() * 1.2); ctx.fill(); }
  // the folds
  ctx.globalAlpha = 0.16; ctx.strokeStyle = '#6B4F2A'; ctx.lineWidth = 2.4; path(ctx, [[SW / 2, 0], [SW / 2 + 2, SH]]); ctx.stroke(); path(ctx, [[0, SH / 2 + 4], [SW, SH / 2]]); ctx.stroke();
  ctx.strokeStyle = '#FFF6DF'; ctx.globalAlpha = 0.4; ctx.lineWidth = 1.4; path(ctx, [[SW / 2 + 3, 0], [SW / 2 + 5, SH]]); ctx.stroke(); path(ctx, [[0, SH / 2 + 7], [SW, SH / 2 + 3]]); ctx.stroke();
  ctx.restore();
};
var oldFrame = (ctx) => {
  const o = 16, i = 36;
  ctx.save();
  ctx.fillStyle = OLD.paper; ctx.beginPath(); ctx.rect(0, 0, SW, SH); ctx.rect(i, i, SW - 2 * i, SH - 2 * i); ctx.fill('evenodd');
  ctx.globalAlpha = 0.2; ctx.fillStyle = OLD.brown; ctx.beginPath(); ctx.rect(0, 0, SW, SH); ctx.rect(i, i, SW - 2 * i, SH - 2 * i); ctx.fill('evenodd'); ctx.globalAlpha = 1;
  ctx.strokeStyle = OLD.ink;
  ctx.lineWidth = 1; ctx.strokeRect(o, o, SW - 2 * o, SH - 2 * o);
  ctx.lineWidth = 2.6; ctx.strokeRect(i, i, SW - 2 * i, SH - 2 * i);
  ctx.lineWidth = 0.8; ctx.strokeRect(i - 5, i - 5, SW - 2 * i + 10, SH - 2 * i + 10);
  ctx.strokeRect(i - 14, i - 14, SW - 2 * i + 28, SH - 2 * i + 28);
  ctx.fillStyle = OLD.ink;
  for (let x = i - 5, n = 0; x < SW - i + 5; x += 40, n += 1) if (n % 2 === 0) { const w = Math.min(40, SW - i + 5 - x); ctx.fillRect(x, i - 14, w, 9); ctx.fillRect(x, SH - i + 5, w, 9); }
  for (let y = i - 5, n = 0; y < SH - i + 5; y += 40, n += 1) if (n % 2 === 0) { const h = Math.min(40, SH - i + 5 - y); ctx.fillRect(i - 14, y, 9, h); ctx.fillRect(SW - i + 5, y, 9, h); }
  ctx.restore();
};
var rose = (ctx, x, y, R) => {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = OLD.paper; ctx.globalAlpha = 0.92; circle(ctx, 0, 0, R * 1.02); ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = OLD.ink; ctx.lineWidth = 0.9; circle(ctx, 0, 0, R); ctx.stroke(); circle(ctx, 0, 0, R * 0.86); ctx.stroke(); circle(ctx, 0, 0, R * 0.42); ctx.stroke();
  for (let i = 0; i < 72; i += 1) { const a = (i / 72) * Math.PI * 2; path(ctx, [[Math.cos(a) * R * 0.86, Math.sin(a) * R * 0.86], [Math.cos(a) * (i % 9 === 0 ? R : R * 0.93), Math.sin(a) * (i % 9 === 0 ? R : R * 0.93)]]); ctx.stroke(); }
  const point = (a, len, half, c1, c2) => {
    const tip = [Math.cos(a) * len, Math.sin(a) * len], l = [Math.cos(a - Math.PI / 2) * half, Math.sin(a - Math.PI / 2) * half], rr = [-l[0], -l[1]];
    ctx.fillStyle = c1; path(ctx, [[0, 0], l, tip], true); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c2; path(ctx, [[0, 0], rr, tip], true); ctx.fill(); ctx.stroke();
  };
  for (let i = 0; i < 8; i += 1) point((i * Math.PI) / 4 + Math.PI / 8, R * 0.6, R * 0.07, OLD.gold, '#EFE4CB');
  for (let i = 0; i < 4; i += 1) point((i * Math.PI) / 2 + Math.PI / 4, R * 0.82, R * 0.11, OLD.green, '#EFE4CB');
  for (let i = 0; i < 4; i += 1) point((i * Math.PI) / 2 - Math.PI / 2, R * 1.14, R * 0.13, i === 0 ? OLD.red : OLD.ink, '#EFE4CB');
  ctx.fillStyle = OLD.paper; circle(ctx, 0, 0, R * 0.08); ctx.fill(); ctx.stroke();
  ctx.restore();
};
var cartouche = (ctx, x, y, text) => {
  ctx.save();
  ctx.font = "600 26px 'EB Garamond'"; ctx.letterSpacing = '3px';
  const w = ctx.measureText(text).width + 64, h = 62;
  ctx.translate(x, y);
  ctx.fillStyle = '#EDE0BF'; ctx.strokeStyle = OLD.ink; ctx.lineWidth = 1.4;
  ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.lineWidth = 0.7; ctx.strokeRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    ctx.beginPath();
    for (let t = 0; t <= 1.001; t += 0.04) { const a = t * Math.PI * 2.4, rr = 11 * (1 - t * 0.75); ctx.lineTo(sx * (w / 2 + 4 + Math.cos(a) * rr - 6), sy * (h / 2 - 8 + Math.sin(a) * rr)); }
    ctx.lineWidth = 1; ctx.stroke();
  }
  for (const sy of [-1, 1]) { path(ctx, [[-w * 0.3, sy * (h / 2 + 7)], [0, sy * (h / 2 + 12)], [w * 0.3, sy * (h / 2 + 7)]]); ctx.stroke(); circle(ctx, 0, sy * (h / 2 + 12), 3); ctx.stroke(); }
  letter(ctx, text, 0, 1, { font: "600 26px 'EB Garamond'", fill: OLD.ink, spacing: '3px' });
  ctx.restore();
};
var burst = (ctx, sys) => {
  const R = sys.r * 1.75;
  const ray = (a, len, half, light, dark) => {
    const tip = [Math.cos(a) * len, Math.sin(a) * len], l = [Math.cos(a - Math.PI / 2) * half, Math.sin(a - Math.PI / 2) * half];
    ctx.fillStyle = light; path(ctx, [[0, 0], l, tip], true); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dark; path(ctx, [[0, 0], [-l[0], -l[1]], tip], true); ctx.fill(); ctx.stroke();
  };
  ctx.strokeStyle = OLD.ink; ctx.lineWidth = 0.7;
  const n = sys.kind === 'dwarf' ? 6 : 8;
  if (sys.kind !== 'dwarf') for (let i = 0; i < n; i += 1) ray(((i + 0.5) / n) * Math.PI * 2 - Math.PI / 2, R * 0.72, R * 0.14, '#EFE4CB', OLD.gold);
  for (let i = 0; i < n; i += 1) ray((i / n) * Math.PI * 2 - Math.PI / 2, R * (sys.kind === 'giant' ? 1.25 : 1), R * 0.17, OLD.gold, sys.kind === 'dwarf' ? OLD.red : '#8E6A24');
  ctx.fillStyle = '#E9C56A'; circle(ctx, 0, 0, sys.r * 0.62); ctx.fill(); ctx.stroke();
  ctx.fillStyle = OLD.ink; circle(ctx, 0, 0, 1.6); ctx.fill();
};
var starArbor = (ctx, s, k) => {
  parchment(ctx, s.seed);
  // the grid of the heavens: a pole far above the plate
  const pole = [SW / 2, -1150];
  ctx.save(); ctx.strokeStyle = OLD.sepia; ctx.globalAlpha = 0.3; ctx.lineWidth = 0.8;
  for (let rad = 1250; rad < 2400; rad += 165) { circle(ctx, pole[0], pole[1], rad); ctx.stroke(); }
  for (let i = -11; i <= 11; i += 1) { const a = Math.PI / 2 + i * 0.062; path(ctx, [[pole[0] + Math.cos(a) * 1150, pole[1] + Math.sin(a) * 1150], [pole[0] + Math.cos(a) * 2500, pole[1] + Math.sin(a) * 2500]]); ctx.stroke(); }
  ctx.restore();
  // the ecliptic: a ruled band across the plate
  const eq = (x, off) => 500 + Math.sin(x / 390 + (s.seed % 7)) * 215 + off;
  ctx.save(); ctx.strokeStyle = OLD.red; ctx.globalAlpha = 0.45; ctx.lineWidth = 1;
  for (const off of [-9, 9]) { ctx.beginPath(); for (let x = 36; x <= SW - 36; x += 12) ctx.lineTo(x, eq(x, off)); ctx.stroke(); }
  for (let x = 40, n = 0; x < SW - 40; x += 18, n += 1) if (n % 2) { ctx.fillStyle = OLD.red; path(ctx, [[x, eq(x, -9)], [x + 18, eq(x + 18, -9)], [x + 18, eq(x + 18, 9)], [x, eq(x, 9)]], true); ctx.globalAlpha = 0.18; ctx.fill(); ctx.globalAlpha = 0.45; }
  ctx.restore();
  // the clouds, stippled
  const g = nebulaGrid(s, 4), r = rnd(s.seed + 5);
  fillAbove(ctx, g, 0.3, '#F3E9CC', 0.6); fillAbove(ctx, g, 0.58, '#9FBBB4', 0.34);
  ctx.save(); ctx.fillStyle = OLD.sepia;
  for (let i = 0; i < 26000; i += 1) { const x = r() * SW, y = r() * SH, v = g.at(x, y); if (v > 0.14 && r() < (v - 0.1) * 0.95) { ctx.globalAlpha = 0.22 + r() * 0.4; circle(ctx, x, y, 0.55 + r() * 0.75); ctx.fill(); } }
  ctx.strokeStyle = OLD.sepia; ctx.lineWidth = 0.7; ctx.globalAlpha = 0.42; nebulaLines(ctx, g, 0.3);
  ctx.restore();
  // the lesser stars
  ctx.save(); ctx.fillStyle = OLD.ink; ctx.strokeStyle = OLD.ink;
  s.field.forEach((f, i) => {
    if (i % 2) return;
    ctx.globalAlpha = 0.45 + f.m * 0.5;
    if (f.m > 0.45) { const R = 3 + f.m * 4.5; path(ctx, [[f.x, f.y - R], [f.x + R * 0.24, f.y - R * 0.24], [f.x + R, f.y], [f.x + R * 0.24, f.y + R * 0.24], [f.x, f.y + R], [f.x - R * 0.24, f.y + R * 0.24], [f.x - R, f.y], [f.x - R * 0.24, f.y - R * 0.24]], true); ctx.fill(); }
    else { circle(ctx, f.x, f.y, 0.8 + f.m * 1.8); ctx.fill(); }
  });
  ctx.restore();
  if (s.extra.rift) {
    const { mid, width } = s.extra.rift;
    ctx.save(); ctx.beginPath();
    for (let y = -10; y <= SH + 10; y += 10) ctx.lineTo(mid(y) - width / 2, y);
    for (let y = SH + 10; y >= -10; y -= 10) ctx.lineTo(mid(y) + width / 2, y);
    ctx.closePath(); ctx.fillStyle = 'rgba(90,67,38,0.12)'; ctx.fill(); ctx.strokeStyle = OLD.ink; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.clip(); ctx.globalAlpha = 0.5; ctx.lineWidth = 0.7; ctx.strokeStyle = OLD.sepia;
    for (let y = 14; y < SH; y += 11) { ctx.beginPath(); for (let x = mid(y) - width / 2; x <= mid(y) + width / 2; x += 8) ctx.lineTo(x, y + Math.sin(x / 9 + y) * 2.2); ctx.stroke(); }
    ctx.restore();
  }
  if (s.extra.hole) {
    const { x, y, r: rad } = s.extra.hole;
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = OLD.ink;
    for (let arm = 0; arm < 4; arm += 1) for (let j = -3; j <= 3; j += 1) {
      ctx.beginPath(); ctx.lineWidth = j === 0 ? 1.4 : 0.6;
      for (let t = 0.12; t <= 1; t += 0.03) { const a = arm * (Math.PI / 2) + t * 4.1 + j * 0.055, rr = rad * 0.3 + t * rad * 1.5 + j * 2.2; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.78); }
      ctx.stroke();
    }
    ctx.fillStyle = OLD.ink; circle(ctx, 0, 0, rad * 0.26); ctx.fill(); ctx.strokeStyle = OLD.paper; ctx.lineWidth = 1.4; circle(ctx, 0, 0, rad * 0.18); ctx.stroke();
    ctx.restore();
  }
  // the courses between
  ctx.save(); ctx.lineCap = 'round';
  for (const l of s.lanes) {
    const [a, b, ux, uy, len] = laneEnds(s, l, 9);
    ctx.strokeStyle = l.main ? OLD.red : OLD.ink; ctx.lineWidth = l.main ? 2.3 : 1.4; ctx.setLineDash(l.main ? [13, 7] : [1.5, 7]);
    path(ctx, [a, b]); ctx.stroke();
    if (l.main && len > 90) {
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      ctx.setLineDash([]); ctx.lineWidth = 1.6;
      path(ctx, [[m[0] - ux * 7 - uy * 5, m[1] - uy * 7 + ux * 5], [m[0] + ux * 3, m[1] + uy * 3], [m[0] - ux * 7 + uy * 5, m[1] - uy * 7 - ux * 5]]); ctx.stroke();
    }
    if (l.gate) {
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      ctx.setLineDash([]); ctx.fillStyle = OLD.paper; ctx.strokeStyle = OLD.ink; ctx.lineWidth = 1.4;
      circle(ctx, m[0], m[1], 12); ctx.fill(); ctx.stroke(); circle(ctx, m[0], m[1], 8); ctx.stroke();
      path(ctx, [[m[0] - 6, m[1] + 5], [m[0] - 6, m[1] - 3], [m[0], m[1] - 8], [m[0] + 6, m[1] - 3], [m[0] + 6, m[1] + 5]]); ctx.stroke();
    }
  }
  ctx.restore();
  // suns and their worlds
  for (const sys of s.systems) {
    ctx.save(); ctx.translate(sys.x, sys.y);
    const wash = ctx.createRadialGradient(0, 0, 0, 0, 0, sys.reach + 6);
    wash.addColorStop(0, 'rgba(244,234,204,0.95)'); wash.addColorStop(0.75, 'rgba(244,234,204,0.72)'); wash.addColorStop(1, 'rgba(244,234,204,0)');
    ctx.fillStyle = wash; circle(ctx, 0, 0, sys.reach + 6); ctx.fill();
    ctx.strokeStyle = OLD.sepia; ctx.lineWidth = 0.9;
    for (const w of sys.worlds) { ctx.setLineDash([1.4, 3.2]); circle(ctx, 0, 0, w.orbit); ctx.stroke(); }
    ctx.setLineDash([]);
    if (sys.belt) { ctx.fillStyle = OLD.ink; for (let i = 0; i < 90; i += 1) { const a = i * 2.39996, rr = sys.reach - 8 + (hash2(s.seed, i, 3) - 0.5) * 7; circle(ctx, Math.cos(a) * rr, Math.sin(a) * rr, 0.9); ctx.fill(); } }
    if (sys.kind === 'binary') { ctx.save(); ctx.translate(-sys.r, 0); burst(ctx, { ...sys, r: sys.r * 0.85 }); ctx.restore(); ctx.save(); ctx.translate(sys.r * 1.25, 0); burst(ctx, { ...sys, r: sys.r * 0.6, kind: 'dwarf' }); ctx.restore(); }
    else burst(ctx, sys);
    for (const w of sys.worlds) {
      const x = Math.cos(w.a) * w.orbit, y = Math.sin(w.a) * w.orbit;
      ctx.fillStyle = '#F1E6C6'; ctx.strokeStyle = OLD.ink; ctx.lineWidth = 1.1; circle(ctx, x, y, w.size + 0.3); ctx.fill(); ctx.stroke();
      ctx.save(); circle(ctx, x, y, w.size); ctx.clip();
      ctx.fillStyle = OLD.sea; ctx.fillRect(x - w.size, y - w.size, w.size * 2, w.size * 2);
      ctx.strokeStyle = OLD.ink; ctx.lineWidth = 0.7; ctx.beginPath();
      for (let d = 0; d < w.size * 2; d += 1.6) { ctx.moveTo(x + Math.cos(w.a) * d * 0.5 - w.size, y - w.size + d * 2); ctx.lineTo(x + w.size, y - w.size * 2 + d * 2); }
      ctx.globalAlpha = 0.5; ctx.stroke(); ctx.restore();
      if (w.ringed) { ctx.strokeStyle = OLD.ink; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.ellipse(x, y, w.size * 2.1, w.size * 0.7, -0.45, 0, Math.PI * 2); ctx.stroke(); }
      if (w.moon) { ctx.fillStyle = OLD.ink; circle(ctx, x + w.size + 4, y - w.size - 1, 1.7); ctx.fill(); }
    }
    ctx.restore();
    letter(ctx, sys.letter, sys.x + sys.reach * 0.74 + 6, sys.y + sys.reach * 0.62 + 6, { font: "italic 500 19px 'EB Garamond'", fill: OLD.ink, halo: 'rgba(234,220,187,0.9)', haloWidth: 3 });
  }
  oldFrame(ctx);
  // the rose and the cartouche stand where the plate is emptiest
  const clear = (x, y) => Math.min(...s.systems.map((q) => dist([q.x, q.y], [x, y]) - q.reach));
  const spots = [[150, 150], [SW - 150, 150], [150, SH - 150], [SW - 150, SH - 150]].sort((a, b) => clear(b[0], b[1]) - clear(a[0], a[1]));
  rose(ctx, spots[0][0], spots[0][1], 66);
  const places = [[330, SH - 100], [SW - 330, SH - 100], [330, 100], [SW - 330, 100], [800, SH - 90], [800, 90]].filter((p) => Math.abs(p[0] - spots[0][0]) > 290 || Math.abs(p[1] - spots[0][1]) > 160).sort((a, b) => clear(b[0], b[1]) - clear(a[0], a[1]));
  cartouche(ctx, places[0][0], places[0][1], 'THE SALT ROAD');   // her Map's own name goes here
};
