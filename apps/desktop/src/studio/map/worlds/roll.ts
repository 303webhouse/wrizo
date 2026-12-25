// ROLLING STAR CHARTS AND TOWNS (MAPS; Fable, Dec 24, 1:59 pm, the eight frames): five shapes of each to a throw. What a roll makes is held whole (scene.ts), so these rules may change later without changing
// a map she has kept. Pure: no screen, no saving, no AI, nothing of hers, and nothing loads it until the tray asks. Written fresh; no code copied.
import { between, crosses, dice, dist, edgeDist, fbm, inside, lineDist, pick, rayHit, segDist, type Pt, SHEET_H, SHEET_W } from './geo';
import { coastAt, riftMid, way, COAST_FROM, COAST_STEP, STAR_SHAPES, SUN_KINDS, TOWN_SHAPES, type Cloud, type Lane, type Planet, type Stars, type StarShape, type Sun, type Town, type TownShape, type Way } from './scene';

const TURN = Math.PI * 2;
const round = ([x, y]: Pt): Pt => [Math.round(x), Math.round(y)];

// ---- a star chart ----
export function rollStars(shape: StarShape, seed: number): Stars {
  const r = dice(seed * 101 + STAR_SHAPES.indexOf(shape) * 7919);
  const suns: (Sun & { t?: number })[] = [], lanes: Lane[] = [], clouds: Cloud[] = [];
  let rift: Stars['rift'], hole: Stars['hole'];
  const margin = 105;
  const at = (i: number): Pt => [suns[i].x, suns[i].y];
  const room = (p: Pt, gap: number): boolean => p[0] > margin && p[0] < SHEET_W - margin && p[1] > margin && p[1] < SHEET_H - margin && suns.every((s) => dist([s.x, s.y], p) > gap);
  const add = (p: Pt, t?: number): number => { suns.push({ x: Math.round(p[0]), y: Math.round(p[1]), kind: 'sun', belt: false, planets: [], ...(t === undefined ? {} : { t }) }); return suns.length - 1; };
  const cloud = (x: number, y: number, rx: number, ry: number, k = 0): void => { clouds.push({ x: Math.round(x), y: Math.round(y), rx: Math.round(rx), ry: Math.round(ry), seed: (seed * 13 + clouds.length * 7 + Math.round(k)) | 0 }); };
  const crossesAny = (i: number, j: number): boolean => lanes.some((l) => l.a !== i && l.b !== i && l.a !== j && l.b !== j && crosses(at(i), at(j), at(l.a), at(l.b)));
  const joined = (i: number, j: number): boolean => lanes.some((l) => (l.a === i && l.b === j) || (l.a === j && l.b === i));
  const link = (i: number, j: number, main: boolean, gate = false): void => { if (i !== j && !joined(i, j)) lanes.push({ a: i, b: j, main, gate }); };
  const span = (i: number, j: number): number => dist(at(i), at(j));
  /** every sun joined to the others by the shortest ways */
  const tree = (ids: number[], main: (d: number) => boolean): void => {
    const done = [ids[0]], left = ids.slice(1);
    while (left.length) {
      let best: { i: number; j: number; d: number } | null = null;
      for (const i of done) for (const j of left) if (!best || span(i, j) < best.d) best = { i, j, d: span(i, j) };
      link(best!.i, best!.j, main(best!.d)); done.push(best!.j); left.splice(left.indexOf(best!.j), 1);
    }
  };
  /** and a few side ways, crossing no other */
  const extras = (ids: number[], most: number, reach: number): void => {
    const pairs: [number, number, number][] = [];
    for (const i of ids) for (const j of ids) if (i < j && span(i, j) < reach) pairs.push([span(i, j), i, j]);
    pairs.sort((a, b) => a[0] - b[0]);
    let n = 0;
    for (const [, i, j] of pairs) { if (n >= most) break; if (!joined(i, j) && !crossesAny(i, j) && r() < 0.55) { link(i, j, false); n += 1; } }
  };

  if (shape === 'cluster') {
    const c: Pt = [between(r, 700, 900), between(r, 460, 540)];
    for (let i = 0; i < 900 && suns.length < 16; i += 1) {
      const core = suns.length < 11, a = r() * TURN, d = Math.pow(r(), 0.7) * (core ? 310 : 720);
      const p: Pt = [c[0] + Math.cos(a) * d * 1.4, c[1] + Math.sin(a) * d * 0.95];
      if (room(p, core ? 128 : 170)) add(p);
    }
    const ids = suns.map((_, i) => i);
    tree(ids, (d) => d < 230);
    extras(ids, 5, 270);
    cloud(c[0] - between(r, 390, 470), c[1] - between(r, 120, 220), 250, 150);
    cloud(c[0] + between(r, 380, 470), c[1] + between(r, 140, 230), 230, 170);
    cloud(c[0] + between(r, -80, 120), c[1] + between(r, 330, 400), 190, 90);
  } else if (shape === 'arm') {
    const flip = r() < 0.5;
    const p0: Pt = [110, flip ? 210 : 830], p1: Pt = [between(r, 560, 760), flip ? 1060 : -60], p2: Pt = [1500, between(r, 330, 620)];
    const along = (t: number): Pt => [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]];
    for (let i = 0; i < 1200 && suns.length < 16; i += 1) {
      const t = r(), q = along(t), q2 = along(Math.min(1, t + 0.01)), nx = -(q2[1] - q[1]), ny = q2[0] - q[0], l = Math.sqrt(nx * nx + ny * ny) || 1;
      const off = (r() - 0.5) * 290;
      const p: Pt = [q[0] + (nx / l) * off, q[1] + (ny / l) * off];
      if (room(p, 120)) add(p, t);
    }
    const order = suns.map((_, i) => i).sort((a, b) => suns[a].t! - suns[b].t!);
    tree(order, (d) => d < 190);
    extras(order, 4, 250);
    for (let k = 0; k <= 6; k += 1) { const q = along(k / 6); cloud(q[0] + between(r, -40, 40), q[1] + between(r, -40, 40), between(r, 130, 200), between(r, 80, 120), k); }
  } else if (shape === 'rift') {
    const top = between(r, 720, 900), bot = between(r, 640, 860), sway = between(r, 60, 120) * (r() < 0.5 ? -1 : 1);
    rift = { top: Math.round(top), bot: Math.round(bot), sway: Math.round(sway) };
    const mid = riftMid({ seed, rift } as Stars);
    const left: number[] = [], right: number[] = [];
    for (let i = 0; i < 2000 && suns.length < 16; i += 1) {
      const wing = left.length <= right.length ? -1 : 1, p: Pt = [between(r, margin, SHEET_W - margin), between(r, margin, SHEET_H - margin)];
      if (Math.sign(p[0] - mid(p[1])) !== wing || Math.abs(p[0] - mid(p[1])) < 165) continue;
      if (room(p, 140)) (wing < 0 ? left : right).push(add(p));
    }
    tree(left, (d) => d < 250); tree(right, (d) => d < 250);
    extras(left, 3, 270); extras(right, 3, 270);
    const pairs: [number, number, number][] = [];
    for (const i of left) for (const j of right) pairs.push([span(i, j), i, j]);
    pairs.sort((a, b) => a[0] - b[0]);
    const taken: number[] = [];
    for (const [, i, j] of pairs) {
      const y = (suns[i].y + suns[j].y) / 2;
      if (taken.every((v) => Math.abs(v - y) > 280) && !crossesAny(i, j)) { link(i, j, true, true); taken.push(y); }
      if (taken.length === 2) break;
    }
    for (let y = 40; y < SHEET_H; y += 150) cloud(mid(y), y, 96, 130, y);
  } else if (shape === 'chain') {
    const y0 = between(r, 300, 700), amp = between(r, 170, 260), phase = r() * TURN;
    const run = (x: number): number => y0 + Math.sin(x / 270 + phase) * amp + (500 - y0) * (x / SHEET_W);
    const main: number[] = [];
    for (let i = 0; i < 9; i += 1) {
      const x = 130 + i * 168 + between(r, -28, 28);
      main.push(add([x, Math.max(150, Math.min(850, run(x) + between(r, -34, 34)))]));
      if (i) link(main[i - 1], main[i], true);
    }
    for (let i = 0; i < 1500 && suns.length < 16; i += 1) {
      const from = pick(r, main), a = r() * TURN, d = between(r, 150, 230);
      const p: Pt = [suns[from].x + Math.cos(a) * d, suns[from].y + Math.sin(a) * d];
      if (room(p, 138)) { const j = add(p); if (!crossesAny(from, j)) link(from, j, false); else suns.pop(); }
    }
    cloud(between(r, 250, 550), run(400) > 500 ? between(r, 160, 260) : between(r, 740, 840), 280, 140);
    cloud(between(r, 1050, 1350), run(1200) > 500 ? between(r, 150, 250) : between(r, 750, 850), 250, 160);
  } else {
    const c: Pt = [800 + between(r, -50, 50), 500 + between(r, -20, 20)];
    const rx = between(r, 520, 580), ry = between(r, 320, 355), a0 = r() * TURN, n = 12, gap = Math.floor(r() * n), ring: number[] = [];
    for (let i = 0; i < n; i += 1) {
      const a = a0 + (i / n) * TURN + between(r, -0.09, 0.09), k = between(r, 0.93, 1.07);
      ring.push(add([c[0] + Math.cos(a) * rx * k, c[1] + Math.sin(a) * ry * k]));
    }
    for (let i = 0; i < n; i += 1) if (i !== gap) link(ring[i], ring[(i + 1) % n], true);
    for (let i = 0; i < 900 && suns.length < 16; i += 1) {
      const a = r() * TURN, p: Pt = [c[0] + Math.cos(a) * rx * 0.55, c[1] + Math.sin(a) * ry * 0.55];
      if (room(p, 150)) { const j = add(p); let near = ring[0]; for (const q of ring) if (span(j, q) < span(j, near)) near = q; link(j, near, false); }
    }
    hole = { x: Math.round(c[0]), y: Math.round(c[1]), r: 70 };
    cloud(c[0], c[1], 190, 140, 2);
  }

  // suns and their worlds
  for (const s of suns) {
    const t = r();
    s.kind = SUN_KINDS[t < 0.14 ? 0 : t < 0.55 ? 1 : t < 0.82 ? 2 : 3];
    const size = s.kind === 'giant' ? 13 : s.kind === 'sun' ? 9 : s.kind === 'dwarf' ? 6.5 : 7;
    const count = s.kind === 'giant' ? 2 + Math.floor(r() * 3) : s.kind === 'sun' ? 1 + Math.floor(r() * 4) : Math.floor(r() * 3);
    const planets: Planet[] = [];
    for (let k = 0; k < count; k += 1) {
      const orbit = size + 11 + k * 9.5;
      if (orbit > 54) break;
      planets.push({ orbit, a: Math.floor(r() * 360), size: Math.round(between(r, 2.6, 4.8) * 10) / 10, ringed: r() < 0.12, moon: r() < 0.15 });
    }
    s.planets = planets;
    s.belt = r() < 0.12 && planets.length < 3;
    delete s.t;
  }
  return { kind: 'stars', shape, seed, suns, lanes, clouds, ...(rift ? { rift } : {}), ...(hole ? { hole } : {}) };
}

// ---- a town ----
const rect = (cx: number, cy: number, w: number, h: number, a: number): Pt[] => ([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]] as Pt[])
  .map(([x, y]): Pt => round([cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]));
/** a way through these points, held as whole units and run through them */
const run = (pts: Pt[], width: number, step: number): Way => way(pts.map(round), Math.round(width), step);

export function rollTown(shape: TownShape, seed: number): Town {
  const r = dice(seed * 131 + TOWN_SHAPES.indexOf(shape) * 6151);
  const harbor = shape === 'harbor';
  const C: Pt = [harbor ? 720 : 800 + between(r, -40, 40), harbor ? 500 : 505 + between(r, -20, 20)];
  const rx = shape === 'hill' ? 390 : shape === 'crossroads' ? 470 : 440, ry = shape === 'hill' ? 345 : shape === 'crossroads' ? 300 : 325;

  // water
  let coast: number[] | undefined;
  if (harbor) {
    const bend = between(r, -40, 40);
    const shore = (y: number) => 1035 + bend * Math.sin(y / 330) + (fbm(seed + 9, y / 105, 2.2) - 0.5) * 120 - 70 * Math.exp(-((y - C[1]) * (y - C[1])) / 30000);
    coast = Array.from({ length: (SHEET_H + 2 * -COAST_FROM) / COAST_STEP + 1 }, (_, i) => Math.round(shore(COAST_FROM + i * COAST_STEP)));
  }
  const coastX = (y: number): number => coastAt(coast!, y);
  let river: Town['river'];
  if (shape === 'river' || shape === 'castle') {
    const x0 = C[0] + (shape === 'castle' ? between(r, -170, -110) : between(r, 60, 150)), lean = between(r, -190, 190);
    const pts: Pt[] = [];
    for (let i = 0; i <= 6; i += 1) { const y = -70 + i * 190; pts.push([x0 + lean * (y / SHEET_H - 0.5) + between(r, -75, 75), y]); }
    river = { ...run(pts, between(r, 46, 60), 8), stream: false };
  }
  if (shape === 'crossroads') {
    const pts: Pt[] = [];
    for (let i = 0; i <= 8; i += 1) pts.push([-60 + i * 215, (r() < 0.5 ? 915 : 92) + between(r, -28, 28)]);
    const low = pts[0][1] > 500;
    river = { ...run(pts.map((p): Pt => [p[0], (low ? 918 : 86) + between(r, -30, 30)]), 30, 8), stream: true };
  }
  const wet = (p: Pt, pad: number): boolean => (!!coast && p[0] > coastX(p[1]) - pad) || (!!river && lineDist(p, river.line) < river.width / 2 + pad);

  // the wall
  const N = 15, a0 = r() * TURN;
  let wall: Pt[] = [];
  for (let i = 0; i < N; i += 1) {
    const a = a0 + (i / N) * TURN, k = shape === 'hill' ? between(r, 0.95, 1.05) : between(r, 0.84, 1.1);
    wall.push([C[0] + Math.cos(a) * rx * k, C[1] + Math.sin(a) * ry * k]);
  }
  if (coast) {
    wall = wall.map((p): Pt => [Math.min(p[0], coastX(p[1]) - 16), p[1]]);
    // toward the water the town runs down to its quay
    wall = wall.map((p): Pt => (p[0] > C[0] + rx * 0.55 ? [coastX(p[1]) - 16, p[1]] : p));
  }
  wall = wall.map(round);
  const onQuay = (p: Pt): boolean => !!coast && p[0] > coastX(p[1]) - 30;

  // the market
  let M: Pt = [C[0] + between(r, -40, 40) + (coast ? 110 : 0), C[1] + between(r, -25, 25)];
  if (river && !river.stream) {
    // the market keeps to one bank
    let near = river.line[0];
    for (const q of river.line) if (Math.abs(q[1] - C[1]) < Math.abs(near[1] - C[1])) near = q;
    M[0] = near[0] + (shape === 'castle' ? 1 : -1) * between(r, 120, 160);
  }
  M = round(M);
  const mw = shape === 'crossroads' ? 70 : 56, mh = shape === 'crossroads' ? 58 : 44, turn = between(r, -0.3, 0.3);
  const market = ([[-mw, -mh], [mw * between(r, 0.8, 1.15), -mh * between(r, 0.8, 1.1)], [mw, mh], [-mw * between(r, 0.85, 1.2), mh * between(r, 0.85, 1.15)]] as Pt[])
    .map(([x, y]): Pt => round([M[0] + x * Math.cos(turn) - y * Math.sin(turn), M[1] + x * Math.sin(turn) + y * Math.cos(turn)]));

  // gates, the street from each to the market, and the road on from it
  const gates: Town['gates'] = [], streets: Way[] = [], roads: Way[] = [];
  const wanted = shape === 'crossroads' ? [-Math.PI / 2, 0, Math.PI / 2, Math.PI] : [-Math.PI / 2 + between(r, -0.35, 0.35), Math.PI / 2 + between(r, -0.35, 0.35), Math.PI + between(r, -0.3, 0.3), between(r, -0.35, 0.35)];
  for (const a of wanted) {
    const hit = rayHit(M, a + (shape === 'crossroads' ? between(r, -0.12, 0.12) : 0), wall);
    if (!hit || onQuay(hit.at) || wet(hit.at, 14)) continue;
    const g = round(hit.at), p = wall[hit.edge], q = wall[(hit.edge + 1) % wall.length], l = dist(p, q) || 1;
    gates.push({ at: g, edge: hit.edge, along: [(q[0] - p[0]) / l, (q[1] - p[1]) / l] });
    let from = market[0];
    for (const v of market) if (dist(v, g) < dist(from, g)) from = v;
    const mid = (k: number): Pt => [from[0] + (g[0] - from[0]) * k + between(r, -34, 34), from[1] + (g[1] - from[1]) * k + between(r, -34, 34)];
    streets.push(run([M, from, mid(0.34), mid(0.68), g], 17, 7));
    const out: Pt[] = [g];
    let dir = a, here: Pt = g;
    for (let i = 0; i < 9; i += 1) {
      dir += between(r, -0.3, 0.3); dir = dir * 0.7 + a * 0.3;
      here = [here[0] + Math.cos(dir) * 110, here[1] + Math.sin(dir) * 110];
      out.push(here);
      if (here[0] < -40 || here[0] > SHEET_W + 40 || here[1] < -40 || here[1] > SHEET_H + 40) break;
      if (coast && here[0] > coastX(here[1]) - 50) { out.pop(); break; }
    }
    if (out.length > 1) roads.push(run(out, 10, 8));
  }
  if (shape === 'hill') {
    const ring: Pt[] = [];
    for (let i = 0; i <= 20; i += 1) { const a = (i / 20) * TURN; ring.push([C[0] + Math.cos(a) * rx * 0.57 * between(r, 0.94, 1.06), C[1] + Math.sin(a) * ry * 0.57 * between(r, 0.94, 1.06)]); }
    ring[20] = ring[0];
    streets.push(run(ring, 11, 7));
  }
  // lanes of the second rank
  for (let i = 0; i < 4; i += 1) {
    const a = r() * TURN, hit = rayHit(M, a, wall);
    if (!hit) continue;
    const g: Pt = [M[0] + (hit.at[0] - M[0]) * 0.92, M[1] + (hit.at[1] - M[1]) * 0.92];
    const mid = (k: number): Pt => [M[0] + (g[0] - M[0]) * k + between(r, -46, 46), M[1] + (g[1] - M[1]) * k + between(r, -46, 46)];
    streets.push(run([M, mid(0.33), mid(0.66), g], 9, 7));
  }
  if (coast) {
    const quay: Pt[] = [];
    for (let y = 0; y <= SHEET_H; y += 12) quay.push([coastX(y) - 26, y]);
    const along = quay.filter((p) => inside(p, wall));
    if (along.length > 1) streets.push(run(along, 16, 0));
  }

  // the great church by the market (a plain spire: no cross, it is her world), the castle, the hall
  const clear: [number, number, number][] = [];
  let church: Pt[] | undefined, tower: Pt[] | undefined, hall: Pt[] | undefined, ward: Pt[] | undefined, keep: Pt[] | undefined, range: Pt[] | undefined;
  {
    let spot: Pt | null = null;
    for (let i = 0; i < 300 && !spot; i += 1) {
      const a = r() * TURN, d = between(r, 108, 170), p: Pt = [M[0] + Math.cos(a) * d, M[1] + Math.sin(a) * d * 0.85];
      if (inside(p, wall) && edgeDist(p, wall) > 70 && !wet(p, 62) && streets.every((s) => lineDist(p, s.line) > 36)) spot = p;
    }
    if (spot) {
      const a = between(r, -0.14, 0.14), s = spot;
      const off = (x: number, y: number): Pt => round([s[0] + x * Math.cos(a) - y * Math.sin(a), s[1] + x * Math.sin(a) + y * Math.cos(a)]);
      // a long hall with a round end, and the tower at its other end
      church = [off(-44, -17), off(28, -17), off(40, -13), off(47, -7), off(49, 0), off(47, 7), off(40, 13), off(28, 17), off(-44, 17)];
      tower = rect(...off(-52, 0), 20, 26, a);
      clear.push([Math.round(s[0]), Math.round(s[1]), 66]);
    }
  }
  if (shape === 'castle' || shape === 'hill') {
    let a = shape === 'hill' ? -Math.PI / 2 + between(r, 0.55, 0.9) * (r() < 0.5 ? -1 : 1) : pick(r, [-0.62, -2.5, 0.66, 2.45]) + between(r, -0.1, 0.1);
    // the castle stands on one bank: turned round the town until its whole yard is dry
    if (river) {
      const w = river;
      const dry = (b: number): boolean => { const h = rayHit(C, b, wall); if (!h) return false; const R = shape === 'castle' ? 126 : 90, p: Pt = [C[0] + (h.at[0] - C[0]) * 0.66, C[1] + (h.at[1] - C[1]) * 0.66]; return lineDist(p, w.line) > R + w.width / 2 + 6; };
      const first = a;
      for (let i = 1; i <= 24 && !dry(a); i += 1) a = first + ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI) / 12;
    }
    const hit = rayHit(C, a, wall);
    if (hit) {
      const p: Pt = [C[0] + (hit.at[0] - C[0]) * 0.66, C[1] + (hit.at[1] - C[1]) * 0.66], R = shape === 'castle' ? 112 : 78;
      const yard: Pt[] = [];
      for (let i = 0; i < 8; i += 1) {
        const b = a + (i / 8) * TURN;
        let q: Pt = [p[0] + Math.cos(b) * R * between(r, 0.88, 1.1), p[1] + Math.sin(b) * R * between(r, 0.88, 1.1)];
        if (!inside(q, wall)) { const h = rayHit(C, Math.atan2(q[1] - C[1], q[0] - C[0]), wall); if (h) q = [C[0] + (h.at[0] - C[0]) * 0.985, C[1] + (h.at[1] - C[1]) * 0.985]; }
        yard.push(round(q));
      }
      ward = yard;
      keep = rect(p[0] + Math.cos(a) * 14, p[1] + Math.sin(a) * 14, shape === 'castle' ? 66 : 48, shape === 'castle' ? 58 : 42, a);
      range = rect(p[0] - Math.cos(a) * R * 0.45, p[1] - Math.sin(a) * R * 0.45, 74, 24, a + Math.PI / 2);
    }
  }
  if (shape !== 'hill') {
    const a = r() * TURN, p: Pt = [M[0] + Math.cos(a) * 100, M[1] + Math.sin(a) * 88];
    if (inside(p, wall) && !wet(p, 40) && clear.every(([x, y, rad]) => dist([x, y], p) > rad + 34) && streets.every((s) => lineDist(p, s.line) > 24)) {
      hall = rect(p[0], p[1], 52, 30, between(r, -0.3, 0.3));
      clear.push([Math.round(p[0]), Math.round(p[1]), 36]);
    }
  }

  // the middles the blocks of houses are worn around
  const blocks: Pt[] = [];
  for (let i = 0; i < 2600 && blocks.length < 190; i += 1) {
    const p: Pt = [C[0] + between(r, -rx * 1.15, rx * 1.15), C[1] + between(r, -ry * 1.15, ry * 1.15)];
    const gap = 36 + Math.min(32, dist(p, M) / 9);
    if (inside(p, wall) && blocks.every((q) => dist(p, q) > gap)) blocks.push(round(p));
  }
  // the well and the market's stalls
  const well = round([M[0] + between(r, -14, 14), M[1] + between(r, -10, 10)]);
  const stalls: Pt[][] = [];
  for (let i = 0; i < 26; i += 1) {
    const col = i % 7, row = Math.floor(i / 7);
    const p: Pt = [M[0] - mw * 0.66 + col * ((mw * 1.32) / 6), M[1] - mh * 0.55 + row * ((mh * 1.1) / 3)];
    if (dist(p, well) > 16 && inside(p, market) && r() < 0.68 && streets.every((s) => s.width < 12 || lineDist(p, s.line) > 7)) stalls.push(rect(p[0], p[1], 11, 7, turn + between(r, -0.12, 0.12)));
  }
  // bridges, where a way crosses the water
  const bridges: Town['bridges'] = [];
  if (river) {
    for (const w of [...streets, ...roads]) for (let i = 1; i < w.line.length; i += 1) {
      const a = w.line[i - 1], b = w.line[i];
      for (let j = 1; j < river.line.length; j += 1) {
        if (!crosses(a, b, river.line[j - 1], river.line[j])) continue;
        const l = dist(a, b) || 1, p = round([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
        if (bridges.every((q) => dist(q.at, p) > 46)) bridges.push({ at: p, along: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], len: river.width + 18, width: Math.min(18, w.width + 2) });
      }
    }
  }
  // the harbor: piers, moles with a light, boats
  const piers: Town['piers'] = [], moles: Way[] = [], boats: Town['boats'] = [];
  if (coast) {
    const quayside = wall.filter(onQuay).map((p) => p[1]);
    const from = Math.min(...quayside), to = Math.max(...quayside);
    for (let y = from + 40; y < to - 30; y += between(r, 62, 92)) {
      const x = coastX(y) - 4, len = between(r, 66, 128);
      piers.push({ a: round([x, y]), b: round([x + len, y + between(r, -10, 10)]), width: Math.round(between(r, 8, 11)) });
      for (let d = 30; d < len - 6; d += 26) for (const wing of [-1, 1]) if (r() < 0.55) boats.push({ at: round([x + d, y + wing * 13]), a: Math.round(((wing < 0 ? 0 : Math.PI) + between(r, -0.1, 0.1)) * (180 / Math.PI)), len: Math.round(between(r, 18, 24)), sail: false });
    }
    const y0 = Math.max(40, from - 46), y1 = Math.min(SHEET_H - 40, to + 50);
    moles.push(run([[coastX(y0) - 8, y0], [coastX(y0) + 110, y0 - 6], [coastX(y0) + 205, y0 + 34], [coastX(y0) + 232, y0 + 112]], 14, 8));
    moles.push(run([[coastX(y1) - 8, y1], [coastX(y1) + 92, y1 + 4], [coastX(y1) + 160, y1 - 30]], 14, 8));
    for (let i = 0; i < 400 && boats.length < 26; i += 1) {
      const p: Pt = [between(r, 1090, SHEET_W - 90), between(r, 90, SHEET_H - 90)];
      if (p[0] > coastX(p[1]) + 46 && moles.every((m) => lineDist(p, m.line) > 40) && boats.every((b) => dist(b.at, p) > 74) && piers.every((q) => segDist(p, q.a, q.b) > 34)) {
        boats.push({ at: round(p), a: Math.round((between(r, -0.5, 0.5) + (r() < 0.5 ? Math.PI : 0)) * (180 / Math.PI)), len: Math.round(between(r, 24, 36)), sail: true });
      }
    }
  }
  return {
    kind: 'town', shape, seed, wall, market, mid: M, gates, streets, roads, ...(river ? { river } : {}), ...(coast ? { coast } : {}), blocks, clear,
    ...(church ? { church, tower } : {}), ...(hall ? { hall } : {}), ...(ward ? { ward, keep, range } : {}), well, stalls, bridges, piers, moles, boats,
  };
}
