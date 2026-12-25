// BROWSERLESS CHECK for the MAP LOOKS (MAPS; Fable's part of Dec 23, map-looks-dec23.md: "red first, no browser"). The looks under apps/desktop/src/studio/map/looks/ are loaded through TypeScript with the ground and
// the land, and draw real pictures here, without a canvas.
//   L0  the drawing files are pure: they import only each other, the ground and the land; no clock, no dice but land.ts's, no sine, cosine, power, exponent or hypot; no screen, store or network
//   L1  the same land twice gives the same picture, byte for byte, and another land gives another
//   L2  each look keeps a margin of bare paper round the sheet, with a line round the drawing
//   L3  away from any shore the sea and the plains are pale, and the two can be told apart at the shore
//   L4  the coast is inked: the shore is far darker than the ground beside it
//   L5  hills read darker than plains
//   L6  3D is not 2D
//   L7  a river can be seen on the land
//   L8  the time at 1264 by 1005, ground and picture, measured
//   L9  the one worker (Fable, Dec 23, 7:47 pm): her land, size and choices in, the picture's bytes out; another lane's look taken as its file comes
//   L10 the door draws in a worker of its own file and loads none of the drawing
//   L11 each map's painter: a newer wish drops the one being drawn; a worker that cannot start or fails answers "no picture"
//   L12 the look in force: her pick, else the theme's own
//   L13 under a look the sheet takes that look's paper
//   L14 the Sea Chart's hills round a hollow or a flat top go on up to a crest
//   L15 her cover reaches every look through the worker: the land's own growing where it has none, hers where kept, and a cleared stream gone
//   L16 Ink and Wash and the Sea Chart draw the woods and marshes
//   M*  each reading goes red on a picture spoiled on purpose
// Run (from apps/desktop): node scripts/harness/map-looks-unit.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const SRC = new URL('../../src/studio/', import.meta.url);
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${String(detail).slice(0, 600)}]` : ''}`); if (!cond) fails += 1; };
const verdict = () => { console.log(fails === 0 ? `\nMAP-LOOKS-UNIT VERIFY: PASS (${checks} checks)` : `\nMAP-LOOKS-UNIT VERIFY: FAIL - ${fails}/${checks} failed`); };

const DRAWING = ['map/looks/names.ts', 'map/looks/pen.ts', 'map/looks/ink.ts', 'map/looks/chart.ts', 'map/looks/hex.ts', 'map/looks/draws.ts'];
const missing = DRAWING.filter((f) => !fs.existsSync(new URL(f, SRC)));
if (missing.length) { ok(false, `L0 the files exist: missing ${missing.join(', ')}`); verdict(); process.exit(1); }
const src = (name) => lf(fs.readFileSync(new URL(name, SRC), 'utf8'));
const cache = {};
// the two files only a bundler can read, stood in for: the other lanes' looks, and the inlined worker
const others = {};
// and each look's hand for her rivers, roads and borders, which lives with the pen (NOMAD, Dec 24; sand-lines-unit.mjs holds it)
// PARKED - SUPERSEDED (MAPS, Dec 24: taken by its name alone, the stand-in for the looks' `./lines` also took land/cover's own `./lines`, so her land's growing found no linesOf). The original, verbatim; its successor follows:
//   const STOOD = { './lines': {}, './others': { others }, './worker.ts?worker&inline': { __esModule: true, default: class { constructor() { throw new Error('no bundled worker here'); } } } };
const STOOD = { './others': { others }, './worker.ts?worker&inline': { __esModule: true, default: class { constructor() { throw new Error('no bundled worker here'); } } } };
const load = (name) => {
  if (cache[name]) return cache[name].exports;
  const out = ts.transpileModule(src(`${name}.ts`), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = (cache[name] = { exports: {} });
  const at = name.split('/').slice(0, -1);
  new Function('require', 'module', 'exports', out)((p) => {
    if (STOOD[p]) return STOOD[p];
    if (p === './lines' && at.join('/') === 'map/looks') return {};   // the looks' own lines.ts, and only that one: their hands, which live with the pen
    if (!p.startsWith('.')) throw new Error(`a drawing file imports ${p}`);
    const parts = [...at];
    for (const s of p.split('/')) { if (s === '..') parts.pop(); else if (s !== '.') parts.push(s); }
    return load(parts.join('/'));
  }, m, m.exports);
  return m.exports;
};

// ---- L0: pure ----
{
  const banned = [/Math\.(random|sin|cos|tan|atan2|pow|exp|log|hypot)\b/, /\*\*/, /\bDate\b/, /performance\./, /\bdocument\b/, /\bwindow\./, /localStorage/, /\bfetch\(/, /from 'react/];
  const bad = [];
  const may = ['./names', './pen', './ink', './chart', './hex', './signs', '../ground', '../field', '../../land/land', '../../land/lines'];
  for (const f of DRAWING) {
    const text = src(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
    for (const re of banned) if (re.test(text)) bad.push(`${f}: ${re}`);
    for (const m of text.matchAll(/from '([^']+)'/g)) if (!may.includes(m[1])) bad.push(`${f} imports ${m[1]}`);
  }
  ok(bad.length === 0, 'L0 the drawing is pure: it imports only itself, the ground and the land; no clock, no dice of its own, no sine, power or exponent', bad.join('; '));
}

const L = load('land/land');
const G = load('map/ground');
const D = load('map/looks/draws');
const TABLE = D.drawsOf({});
const NAMES = Object.keys(TABLE);
const R = { render: (name, g, o) => TABLE[name](g, { night: false, ...o }) };

const W = 632, H = 395;
const lum = (p, i) => 0.299 * p[4 * i] + 0.587 * p[4 * i + 1] + 0.114 * p[4 * i + 2];
const mean = (a) => a.reduce((s, v) => s + v, 0) / Math.max(1, a.length);
const LANDS = [['coast', 9], ['island', 8], ['headland', 9]].map(([shape, seed]) => { const land = L.roll(shape, seed); return { shape, seed, land, g: G.groundOf(land, G.windowOf(W, H)) }; });

/** the places of the picture by what stands there, inside the margin */
const read = (g) => {
  const out = { sea: [], shore: [], near: [], plain: [], hill: [], inshore: [] };
  const m = Math.ceil(60 * g.win.k);
  for (let y = m; y < H - m; y += 2) for (let x = m; x < W - m; x += 2) {
    const i = y * W + x, d = g.sea[i];
    if (d > 70 * g.win.k) out.sea.push(i);
    else if (Math.abs(d) < 0.6) out.shore.push(i);
    else if (d > 2.5 && d < 9) out.near.push(i);
    if (d < -3 && d > -9) out.inshore.push(i);
    if (d < -12 * g.win.k && g.lake[i] === 0 && g.mere[i] > 8) { if (g.height[i] < 10) out.plain.push(i); else if (g.height[i] > 30) out.hill.push(i); }
  }
  return out;
};

for (const name of NAMES) {
  const views = [undefined, '3d'];
  const pics = LANDS.map(({ g }) => views.map((view) => R.render(name, g, view ? { view } : {})));
  // ---- L1 ----
  {
    const again = R.render(name, G.groundOf({ ...LANDS[0].land, z: LANDS[0].land.z.slice() }, G.windowOf(W, H)), {});
    ok(pics[0][0].length === W * H * 4 && again.every((v, i) => v === pics[0][0][i]), `L1 ${name}: the same land twice gives the same picture, byte for byte`);
    ok(pics[1][0].some((v, i) => v !== pics[0][0][i]), `M1 ${name}: another land gives another picture`);
  }
  const margin = (p) => {
    const paper = [], line = [];
    for (let x = 40; x < W - 40; x += 3) { paper.push(lum(p, 3 * W + x), lum(p, (H - 4) * W + x)); }
    for (let x = 40; x < W - 40; x += 11) { let darkest = 255; for (let y = 4; y < 26; y += 1) darkest = Math.min(darkest, lum(p, y * W + x)); line.push(darkest); }
    return { paper: mean(paper), spread: Math.max(...paper) - Math.min(...paper), line: mean(line) };
  };
  const coast = (p, g) => { const r = read(g); return { shore: mean(r.shore.map((i) => lum(p, i))), beside: mean([...r.near, ...r.inshore].map((i) => lum(p, i))), n: r.shore.length }; };
  const pale = (p, g) => { const r = read(g); return { sea: mean(r.sea.map((i) => lum(p, i))), plain: mean(r.plain.map((i) => lum(p, i))), near: mean(r.near.map((i) => p[4 * i + 2] - p[4 * i])), land: mean(r.inshore.map((i) => p[4 * i + 2] - p[4 * i])) }; };
  const hills = (p, g) => { const r = read(g); return { hill: mean(r.hill.map((i) => lum(p, i))), plain: mean(r.plain.map((i) => lum(p, i))), n: Math.min(r.hill.length, r.plain.length) }; };
  const each = (fn, pick, only = () => true) => { const bad = []; LANDS.forEach(({ shape, seed, g }, k) => views.forEach((view, v) => { if (!only(view)) return; const m = fn(pics[k][v], g); const why = pick(m); if (why) bad.push(`${shape} ${seed} ${view ?? '2d'}: ${why}`); })); return bad; };
  const f = (v) => v.toFixed(0);
  const flat = () => { const p = new Uint8ClampedArray(W * H * 4).fill(236); return p; };

  // (the chart's 3D takes the sea away and shows its floor, so its open sea is dark: it is read by L3c)
  // (hex keeps one tint to a hex, so its sea is no bare paper; its 3D stands in a dark wooden frame and draws no coast line; its river keeps to the hexes' sides: read by L2h, L3h, L4h and L7h)
  const floored = name === 'chart', hexed = name === 'hex';
  // ---- L2 ----
  let bad = each(margin, (m) => (m.paper < 215 || m.spread > 30 || m.line > m.paper - 60 ? `paper ${f(m.paper)} spread ${f(m.spread)} line ${f(m.line)}` : ''), (view) => !(hexed && view));
  ok(bad.length === 0, `L2 ${name}: a margin of bare paper round the sheet, and a line round the drawing`, bad.join('; '));
  ok(!(margin(flat()).line < margin(flat()).paper - 60), `M2 ${name}: a picture with no line round it is caught`);
  // ---- L3 ----
  bad = each(pale, (m) => (m.sea < 200 || m.plain < 190 || !(m.near - m.land > 6) ? `sea ${f(m.sea)} plain ${f(m.plain)} blue at the shore ${f(m.near)} against ${f(m.land)}` : ''), (view) => !(floored && view) && !hexed);
  ok(bad.length === 0, `L3 ${name}: the open sea and the plains are pale, and the water tells itself from the land at the shore`, bad.join('; '));
  { const m = pale(flat(), LANDS[0].g); ok(!(m.near - m.land > 6), `M3 ${name}: a picture with no water is caught`); }
  if (floored) {
    const floor = (p, g) => { const r = read(g); return { deep: mean(r.sea.map((i) => lum(p, i))), shallow: mean(r.near.map((i) => lum(p, i))), blue: mean(r.sea.map((i) => p[4 * i + 2] - p[4 * i])), plain: mean(r.plain.map((i) => lum(p, i))) }; };
    bad = each(floor, (m) => (!(m.deep < m.shallow - 40 && m.blue > 30 && m.plain > 190) ? `deep ${f(m.deep)} shallow ${f(m.shallow)} blue ${f(m.blue)} plain ${f(m.plain)}` : ''), (view) => !!view);
    ok(bad.length === 0, `L3c ${name}: in 3D the sea's floor goes down, blue and darker going out, under a pale land`, bad.join('; '));
    const m = floor(flat(), LANDS[0].g);
    ok(!(m.deep < m.shallow - 40 && m.blue > 30), `M3c ${name}: a picture with no floor is caught`);
  }
  // ---- L4 ----
  bad = each(coast, (m) => (m.n < 100 || !(m.shore < m.beside - 45) ? `shore ${f(m.shore)} beside ${f(m.beside)} (${m.n})` : ''), (view) => !(hexed && view));
  ok(bad.length === 0, `L4 ${name}: the coast is inked`, bad.join('; '));
  { const m = coast(flat(), LANDS[0].g); ok(!(m.shore < m.beside - 45), `M4 ${name}: a picture with no coast line is caught`); }
  // ---- L5 ----
  bad = each(hills, (m) => (m.n >= 40 && !(m.hill < m.plain - 12) ? `hill ${f(m.hill)} plain ${f(m.plain)}` : ''));
  ok(bad.length === 0, `L5 ${name}: hills read darker than plains`, bad.join('; '));
  ok(LANDS.some(({ g }) => { const m = hills(flat(), g); return m.n >= 40 && !(m.hill < m.plain - 12); }), `M5 ${name}: a picture whose hills are no darker than its plains is caught`);
  // ---- L6 ----
  { const differ = LANDS.map((_, k) => pics[k][0].reduce((n, v, i) => n + (Math.abs(v - pics[k][1][i]) > 24 ? 1 : 0), 0) / (W * H * 4)); ok(differ.every((d) => d > 0.01), `L6 ${name}: 3D is not 2D`, differ.map((d) => (d * 100).toFixed(1) + '%').join(' ')); }
  // ---- L7 ----
  {
    const seen = (p, g) => {
      const on = [], off = [];
      for (const r of g.rivers) for (let s = 4; s + 6 < r.at.length; s += 6) {
        const x = r.at[s], y = r.at[s + 1], dx = r.at[s + 2] - r.at[s - 2], dy = r.at[s + 3] - r.at[s - 1], d = Math.sqrt(dx * dx + dy * dy) || 1;
        const i = Math.round(y) * W + Math.round(x);
        if (x < 30 || y < 30 || x > W - 30 || y > H - 30 || g.sea[i] > -8 || g.height[i] > 20 || g.lake[i] > 0) continue;
        let darkest = 255;
        for (let t = -3; t <= 3; t += 0.5) darkest = Math.min(darkest, lum(p, Math.round(y + (dx / d) * t) * W + Math.round(x - (dy / d) * t)));
        on.push(darkest);
        off.push(lum(p, Math.round(y + (dx / d) * 9) * W + Math.round(x - (dy / d) * 9)));
      }
      return { on: mean(on), off: mean(off), n: on.length };
    };
    if (!hexed) {
      const rows = LANDS.map(({ g }, k) => seen(pics[k][0], g)).filter((m) => m.n >= 10);
      ok(rows.length >= 2 && rows.every((m) => m.on < m.off - 25), `L7 ${name}: a river can be seen on the land`, rows.map((m) => `${f(m.on)}/${f(m.off)} (${m.n})`).join(' '));
      const m = seen(flat(), LANDS[0].g);
      ok(!(m.on < m.off - 25), `M7 ${name}: a picture with no rivers is caught`);
    }
  }
  // ---- hex's own ----
  if (hexed) {
    const H_ = load('map/looks/hex'), C_ = load('map/looks/chart');
    const laid = LANDS.map(({ g }) => { const hexes = H_.hexesOf(g); return { hexes, ...H_.kindsOf(g, hexes, C_.floorOf(g), false) }; });
    const blue = (p, i) => p[4 * i + 2] - p[4 * i];
    // L2h: in 3D the frame is dark wood and its numbers light
    const frame = (p) => { let dark = 0, light = 0; for (let x = 40; x < W - 40; x += 3) dark += lum(p, 3 * W + x); for (let y = 2; y < 15; y += 1) for (let x = 20; x < W - 20; x += 1) if (lum(p, y * W + x) > 120) light += 1; return { dark: dark / Math.ceil((W - 80) / 3), light }; };
    bad = LANDS.map((_, k) => frame(pics[k][1])).map((m, k) => (m.dark < 80 && m.light > 20 ? '' : `${LANDS[k].shape} frame ${f(m.dark)} light ${m.light}`)).filter(Boolean);
    ok(bad.length === 0, 'L2h hex: in 3D a dark wooden frame holds the board, its numbers light', bad.join('; '));
    { const m = frame(flat()); ok(!(m.dark < 80), 'M2h hex: a picture with no frame is caught'); }
    // L3h: the open sea is tinted blue, the plains pale and warm, in both views
    const tint = (p, g) => { const r = read(g); return { sea: mean(r.sea.map((i) => blue(p, i))), land: mean(r.plain.map((i) => blue(p, i))), pale: mean(r.plain.map((i) => lum(p, i))) }; };
    bad = each(tint, (m) => (m.sea > 20 && m.land < -20 && m.pale > 180 ? '' : `sea ${f(m.sea)} land ${f(m.land)} plain ${f(m.pale)}`));
    ok(bad.length === 0, 'L3h hex: the open sea is tinted blue and the plains pale and warm, in 2D and in 3D', bad.join('; '));
    { const m = tint(flat(), LANDS[0].g); ok(!(m.sea > 20 && m.land < -20), 'M3h hex: a picture with no sea is caught'); }
    // L4h: one hex, one flat tint: inside a plain hex nothing changes but the paper
    const spread = (p, g, k) => {
      const { hexes, kind } = laid[k], lo = new Array(kind.length).fill(1e9), hi = new Array(kind.length).fill(-1e9), n = new Array(kind.length).fill(0), m = Math.ceil(60 * g.win.k);
      for (let y = m; y < H - m; y += 1) for (let x = m; x < W - m; x += 1) {
        const i = y * W + x, q = hexes.id[i];
        if (kind[q] !== 'plain' || hexes.inner[i] < 4 || g.dry[i] < 1 || g.lake[i] > 0 || g.sea[i] > -6 || g.rivers.length === 0) continue;
        const v = lum(p, i); lo[q] = Math.min(lo[q], v); hi[q] = Math.max(hi[q], v); n[q] += 1;
      }
      const all = n.map((c, q) => (c > 40 ? hi[q] - lo[q] : -1)).filter((v) => v >= 0).sort((a, b) => a - b);
      return { n: all.length, mid: all[all.length >> 1] ?? 999 };
    };
    bad = LANDS.map(({ g }, k) => spread(pics[k][0], g, k)).map((m, k) => (m.n >= 8 && m.mid < 14 ? '' : `${LANDS[k].shape} ${m.n} hexes, middle spread ${f(m.mid)}`)).filter(Boolean);
    ok(bad.length === 0, 'L4h hex: inside a plain hex the tint is flat', bad.join('; '));
    { const noisy = new Uint8ClampedArray(W * H * 4); for (let i = 0; i < W * H; i += 1) noisy.fill(120 + ((i * 7919) % 100), 4 * i, 4 * i + 3); ok(!(spread(noisy, LANDS[0].g, 0).mid < 14), 'M4h hex: a picture that is not flat inside its hexes is caught'); }
    // L7h: her rivers are drawn along the sides of the hexes, blue on the land
    const along = (p, g, k) => {
      const on = [], off = [];
      for (const r of g.rivers) {
        const walk = H_.sidesOf(g, laid[k].hexes, r.at);
        for (let s = 0; s + 3 < walk.length; s += 2) {
          const x = (walk[s] + walk[s + 2]) / 2, y = (walk[s + 1] + walk[s + 3]) / 2, i = Math.round(y) * W + Math.round(x);
          if (x < 30 || y < 30 || x > W - 30 || y > H - 30 || g.sea[i] > -12) continue;
          const dx = walk[s + 2] - walk[s], dy = walk[s + 3] - walk[s + 1], d = Math.sqrt(dx * dx + dy * dy) || 1;
          on.push(blue(p, i));
          off.push(blue(p, Math.round(y + (dx / d) * 8) * W + Math.round(x - (dy / d) * 8)));
        }
      }
      return { on: mean(on), off: mean(off), n: on.length };
    };
    const rows = LANDS.map(({ g }, k) => along(pics[k][0], g, k)).filter((m) => m.n >= 10);
    ok(rows.length >= 2 && rows.every((m) => m.on > m.off + 25), 'L7h hex: a river runs blue along the sides of the hexes', rows.map((m) => `${f(m.on)}/${f(m.off)} (${m.n})`).join(' '));
    { const m = along(flat(), LANDS[0].g, 0); ok(!(m.on > m.off + 25), 'M7h hex: a picture with no rivers is caught'); }
  }
}

// ---- L9 ----
// PARKED - SUPERSEDED by the one worker for every look (Fable, Dec 23, 7:47 pm): the worker takes her land as the Board keeps it, not a land's arrays, and answers with the bytes alone; render.ts is gone. The originals,
// verbatim, no longer run; their successors follow:
//   ok(first && first.id === 7 && first.w === W && first.h === H && sent[0].give?.[0] === first.pixels && new Uint8ClampedArray(first.pixels).every((v, i) => v === want[i]), 'L9 the worker answers with the picture render() makes, and hands its bytes over');
//   ok(sent[1]?.m.id === 8 && !sent[1].m.failed, 'L9 a second picture of the same land comes from the ground it kept', `${again.toFixed(0)} ms`);
//   ok(sent[2]?.m.id === 9 && typeof sent[2].m.failed === 'string', 'M9 a job it cannot draw is answered with the reason, not silence');
{
  const sent = [];
  globalThis.self = { postMessage: (m, give) => sent.push({ m, give }), onmessage: null };
  // NOMAD's sand and VISUAL-B's arbor stood in for, to see what the worker hands them
  const asked = {};
  others['./sand.ts'] = { sandPicture: (g, look) => { asked.sand = look; return new Uint8ClampedArray(g.win.w * g.win.h * 4); } };
  others['./arbor.ts'] = { arborPicture: (g, look) => { asked.arbor = look; return new Uint8ClampedArray(g.win.w * g.win.h * 4); } };
  // and VISUAL-B's flux, which answers in layers of colour: the door's bytes are made from them
  others['./flux.ts'] = { flux: (g, opts) => { asked.flux = opts; const n = g.win.w * g.win.h; return { w: g.win.w, h: g.win.h, r: new Float32Array(n).fill(11), g: new Float32Array(n).fill(27), b: new Float32Array(n).fill(42) }; } };
  let worn = 0;
  const reliefOf = G.reliefOf;
  G.reliefOf = (land) => { worn += 1; return reliefOf(land); };
  load('map/looks/worker');
  const land = L.roll('coast', 9), held = L.hold(land), job = { id: 7, held, w: W, h: H, look: 'ink', view: '3d', night: false };
  globalThis.self.onmessage({ data: job });
  // PARKED - SUPERSEDED (the strip and its try-on end a worker often, so it sends the ground it wore back first, for the door to keep): the pictures are no longer the first and only messages. The originals, verbatim,
  // no longer run; their successors follow, reading the pictures apart from the other answers:
  //   const first = sent[0]?.m, want = R.render('ink', G.groundOf(L.read(held), G.windowOf(W, H)), { view: '3d' });
  //   ok(first && first.id === 7 && !first.failed && first.pixels.length === W * H * 4 && sent[0].give?.[0] === first.pixels.buffer && first.pixels.every((v, i) => v === want[i]) && first.ms >= 0, 'L9 the worker answers with the look\'s picture of her land, and hands its bytes over', first?.failed);
  //   ok(sent[1]?.m.id === 8 && !sent[1].m.failed && worn === 1, 'L9 a second picture of the same land comes from the ground it kept', `${worn} worn`);
  //   ok(sent[2]?.m.id === 9 && !sent[2].m.failed && given?.night === true && given.raised === true && given.sand === sand && asked.sand.raised === false && asked.sand.sand.sea.length === 3, 'L9 NOMAD\'s sand is given night, raised and the theme\'s colours; with none, its own', JSON.stringify(given));
  //   ok(sent[4]?.m.id === 11 && !sent[4].m.failed && asked.arbor?.raised === true, 'L9 VISUAL-B\'s arbor is given raised');
  //   ok(sent[5]?.m.id === 12 && typeof sent[5].m.failed === 'string' && sent[6]?.m.id === 13 && typeof sent[6].m.failed === 'string', 'M9 a job it cannot draw is answered with the reason, not silence');
  const answers = () => sent.filter((x) => !x.m.relief && !x.m.looks);
  const worked = sent[0]?.m, first = answers()[0]?.m, want = R.render('ink', G.groundOf(L.read(held), G.windowOf(W, H)), { view: '3d' });
  ok(worked?.id === 7 && worked.relief?.z instanceof Float32Array && sent.length === 2, 'L9 the ground it wore is sent back before the picture', String(sent.length));
  // PARKED - SUPERSEDED (Fable, Dec 23, 9:22 pm: her land's cover through the worker): the picture is now of her land with what grows on it. The original, verbatim, no longer runs; its successor follows:
  //   ok(first && first.id === 7 && !first.failed && first.pixels.length === W * H * 4 && answers()[0].give?.[0] === first.pixels.buffer && first.pixels.every((v, i) => v === want[i]) && first.ms >= 0, 'L9 the worker answers with the look\'s picture of her land, and hands its bytes over', first?.failed);
  const grew = (() => { const C = load('land/cover'), of = L.read(held), relief = reliefOf(of), c = C.grow(of), mask = (what) => (c.includes(what) ? Uint8Array.from(c, (v) => (v === what ? 255 : 0)) : undefined);
    return R.render('ink', G.groundOf(of, G.windowOf(W, H), { relief, woods: mask(C.WOODS), marsh: mask(C.MARSH), rivers: C.streamsLeft(relief.lines.rivers, c, false) }), { view: '3d' }); })();
  ok(first && first.id === 7 && !first.failed && first.pixels.length === W * H * 4 && answers()[0].give?.[0] === first.pixels.buffer && first.pixels.every((v, i) => v === grew[i]) && grew.some((v, i) => v !== want[i]) && first.ms >= 0, 'L9 the worker answers with the look\'s picture of her land and what grows on it, and hands its bytes over', first?.failed);
  globalThis.self.onmessage({ data: { ...job, id: 8, view: undefined } });
  ok(answers()[1]?.m.id === 8 && !answers()[1].m.failed && worn === 1 && sent.length === 3, 'L9 a second picture of the same land comes from the ground it kept', `${worn} worn`);
  const sand = { lo: [1, 2, 3], mid: [4, 5, 6], hi: [7, 8, 9], top: [10, 11, 12], sea: [13, 14, 15] };
  globalThis.self.onmessage({ data: { ...job, id: 9, look: 'sand', night: true, colours: sand } });
  const given = asked.sand;
  globalThis.self.onmessage({ data: { ...job, id: 10, look: 'sand', night: false, view: undefined } });
  ok(answers()[2]?.m.id === 9 && !answers()[2].m.failed && given?.night === true && given.raised === true && given.sand === sand && asked.sand.raised === false && asked.sand.sand.sea.length === 3, 'L9 NOMAD\'s sand is given night, raised and the theme\'s colours; with none, its own', JSON.stringify(given));
  globalThis.self.onmessage({ data: { ...job, id: 11, look: 'arbor' } });
  ok(answers()[4]?.m.id === 11 && !answers()[4].m.failed && asked.arbor?.raised === true, 'L9 VISUAL-B\'s arbor is given raised');
  globalThis.self.onmessage({ data: { ...job, id: 12, look: 'no-such-look' } });
  globalThis.self.onmessage({ data: { ...job, id: 13, held: 'not a land' } });
  ok(answers()[5]?.m.id === 12 && typeof answers()[5].m.failed === 'string' && answers()[6]?.m.id === 13 && typeof answers()[6].m.failed === 'string', 'M9 a job it cannot draw is answered with the reason, not silence');
  // a ground handed back to it is used, not worn again; and it says which looks it can draw
  const other = L.hold(L.roll('islands', 4)), had = worn;
  globalThis.self.onmessage({ data: { ...job, id: 14, held: other, relief: reliefOf(L.read(other)) } });
  ok(answers()[7]?.m.id === 14 && !answers()[7].m.failed && worn === had, 'L9 a ground handed back to it is not worn again', `${worn - had} worn`);
  globalThis.self.onmessage({ data: { id: 15, list: true } });
  const listed = sent.at(-1)?.m.looks;
  // PARKED - SUPERSEDED (MAPS, Dec 24; Fable, 6:14 am: Machina's map stands up too, a picture from the worker, card.ts). The original, verbatim, no longer runs; its successor follows:
  //   ok(!!listed && ['ink', 'sand', 'arbor'].every((k) => listed.includes(k)) && !listed.includes('machina'), 'L9 it says which looks it can draw', JSON.stringify(listed));
  ok(!!listed && ['ink', 'sand', 'arbor', 'machina'].every((k) => listed.includes(k)), 'L9 it says which looks it can draw, Machina\'s standing one among them', JSON.stringify(listed));
  const bare = D.drawsOf({});
  ok(bare.ink && !bare.sand && !bare.arbor && !bare.flux, 'M9b a look whose file is not there is not offered');
  globalThis.self.onmessage({ data: { ...job, id: 16, look: 'flux' } });
  const lit = sent.at(-1)?.m;
  ok(lit?.id === 16 && !lit.failed && asked.flux?.view === '3d' && lit.pixels.length === W * H * 4 && lit.pixels[0] === 11 && lit.pixels[2] === 42 && lit.pixels[3] === 255, 'L9 VISUAL-B\'s flux is given 3D, and its layers are handed over as bytes', JSON.stringify([lit?.failed, asked.flux]));
  G.reliefOf = reliefOf;
  delete globalThis.self;
}

// ---- L10 ----
// PARKED - SUPERSEDED: the worker is inlined, so that it starts from a file:// page too, as the desktop app loads. The original, verbatim, no longer runs:
//   ok(door.includes("new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })") && !/from '\.\/(render|inkwash|pen|worker)'/.test(door.replace(/import type [^;]*;/g, '')), 'L10 the door draws in a worker and loads none of the drawing itself');
{
  const door = src('map/looks/door.ts');
  ok(door.includes("import InlineWorker from './worker.ts?worker&inline';") && !/from '\.\/(draws|ink|pen|chart|hex|others|worker)'/.test(door.replace(/import type [^;]*;/g, '')), 'L10 the door draws in a worker of its own and loads none of the drawing itself');
}

// ---- L11 ----
{
  globalThis.ImageData = class { constructor(data, w, h) { if (data.length !== w * h * 4) throw new Error('wrong size'); this.data = data; this.width = w; this.height = h; } };
  const door = load('map/looks/door');
  const made = [];
  const make = () => { const w = { jobs: [], ended: false, postMessage(j) { this.jobs.push(j); }, terminate() { this.ended = true; } }; made.push(w); return w; };
  const answer = (w, over = {}) => { const j = w.jobs.at(-1); w.onmessage({ data: { id: j.id, pixels: new Uint8ClampedArray(j.w * j.h * 4), ms: 5, ...over } }); };
  const wish = (held) => ({ held, w: 16, h: 10, look: 'ink', night: false });
  const map = door.painter(make);
  const one = map.paint(wish('a'));
  const two = map.paint(wish('b'));
  const dropped = await one;
  ok(dropped === null && made.length === 2 && made[0].ended && made[1].jobs.length === 1, 'L11 a newer wish drops the one being drawn: nothing waits behind it');
  answer(made[1]);
  const got = await two;
  ok(got?.image.width === 16 && got.image.height === 10 && got.ms === 5, 'L11 the newer wish is answered with its picture');
  const kept = await map.paint(wish('b'));
  ok(kept?.image === got?.image && kept.ms === 0 && made[1].jobs.length === 1, 'L11 a picture just made comes back without drawing it again');
  {
    const before = made.length, again = door.painter(make);
    const half = again.paint(wish('g'));
    const ground = { z: new Float32Array(4) };
    made.at(-1).onmessage({ data: { id: made.at(-1).jobs.at(-1).id, relief: ground } });   // the worker sends the ground it wore
    again.paint({ ...wish('g'), view: '3d' });   // she turns to 3D before the picture is done
    ok(await half === null && made.length === before + 2 && made.at(-2).ended && made.at(-1).jobs.at(-1).relief === ground, 'L11 a dropped worker\'s ground is handed to the next, so it is not worn twice');
    ok(again.peek(wish('b'))?.ms === 0 && again.peek(wish('nothing')) === null, 'L11 a picture in hand can be looked for without drawing');
    const asking = again.looks();
    made.at(-1).onmessage({ data: { id: 0, looks: ['ink'] } });
    ok(JSON.stringify(await asking) === '["ink"]', 'L11 the door tells which looks its worker draws');
    again.end();
  }
  const failed = map.paint(wish('c'));
  answer(made[1], { pixels: undefined, failed: 'no' });
  const broke = map.paint(wish('d'));
  made[1].onerror({});
  const thrown = door.painter(() => { throw new Error('no workers'); }).paint(wish('e'));
  const going = map.paint(wish('f'));
  map.end();
  ok((await failed) === null && (await broke) === null && (await thrown) === null && (await going) === null && made.at(-1).ended, 'M11 a picture that cannot be drawn, a worker that fails or cannot start, and a map that goes: "no picture"');
  const big = door.sizeFor(2000, 1250, 2), small = door.sizeFor(400, 250, 2);
  ok(big.w * big.h <= 2000000 * 1.001 && Math.abs(big.w / big.h - 1.6) < 0.01 && small.w === 800 && small.h === 500, 'L11 a picture is drawn as fine as the screen, up to two million points', JSON.stringify([big, small]));
  delete globalThis.ImageData;
}

// ---- L12 ----
{
  const n = load('map/looks/names');
  const at = (pick, theme) => n.lookInForce(pick, theme);
  // PARKED - SUPERSEDED by Flux's own map look (Fable, Dec 23, 8:41 pm: put arbor and flux in): a Flux map with no pick wears Flux's look, not Machina's lines. The original, verbatim, no longer runs; its successor follows:
  //   ok(at(undefined, 'machina') === 'machina' && at(undefined, 'plateau') === 'arbor' && at(undefined, 'nomad') === 'sand' && at(undefined, 'flux') === 'machina' && at('ink', 'nomad') === 'ink' && at('machina', 'plateau') === 'machina' && at('zzz', 'plateau') === 'arbor', 'L12 the look in force is her pick, else the theme\'s own');
  ok(at(undefined, 'machina') === 'machina' && at(undefined, 'plateau') === 'arbor' && at(undefined, 'nomad') === 'sand' && at(undefined, 'flux') === 'flux' && at('ink', 'nomad') === 'ink' && at('machina', 'plateau') === 'machina' && at('flux', 'machina') === 'flux' && at('zzz', 'plateau') === 'arbor', 'L12 the look in force is her pick, else the theme\'s own, Flux\'s among them');
}

// ---- L8 ----
{
  const big = G.windowOf(1264, 1005);
  for (const name of NAMES) for (const view of [undefined, '3d']) {
    const ms = [];
    for (const [shape, seed] of [['coast', 3], ['islands', 4], ['inlandSea', 5]]) {
      const land = L.roll(shape, seed), t = process.hrtime.bigint();
      R.render(name, G.groundOf(land, big), view ? { view } : {});
      ms.push(Number(process.hrtime.bigint() - t) / 1e6);
    }
    ms.sort((a, b) => a - b);
    console.log(`MAP-LOOKS-MS ${name} ${view ?? '2d'}: ground and picture at 1264×1005: ${ms.map((v) => v.toFixed(0)).join(', ')} ms on this machine`);
    ok(ms[1] < 3000, `L8 ${name} ${view ?? '2d'}: ground and picture at 1264×1005 within 3 s here`, `${ms[1].toFixed(0)} ms`);
  }
}

// ---- L13 ----
// under a look the sheet takes that look's paper (Fable, Dec 23, 9:16 pm): the stylesheet's rules carry LOOK_COLOURS' papers, so that the two cannot drift apart
{
  const css = src('map/looks/map-looks.css'), { LOOK_COLOURS } = load('map/looks/names');
  const wrong = (sheet) => Object.entries(LOOK_COLOURS).filter(([look, c]) => !sheet.includes(`:root:root .board-canvas:has(> canvas[data-map-look='${look}']){ background:${c.paper} !important; }`)).map(([look]) => look);
  ok(wrong(css).length === 0, 'L13 under a look the sheet takes that look\'s paper', wrong(css).join(', '));
  ok(wrong(css.replace(/ !important; \}/g, '; }')).length === Object.keys(LOOK_COLOURS).length, 'M13 a paper the app\'s own sheet would override is caught');
}

// ---- L17 ----
// and the lane the Board's scroller keeps free at its right, 10 px, takes that paper too, or a pale stripe stands beside her map (Fable, Dec 23, 10:36 pm)
{
  const css = src('map/looks/map-looks.css'), { LOOK_COLOURS } = load('map/looks/names');
  const bare = (sheet) => Object.entries(LOOK_COLOURS).filter(([look, c]) => !sheet.includes(`:root:root .board-canvas-wrap:has(> .board-canvas > canvas[data-map-look='${look}']){ background:${c.paper}; }`)).map(([look]) => look);
  ok(bare(css).length === 0, 'L17 the lane beside a map takes its look\'s paper', bare(css).join(', '));
  ok(bare(css.split(":root:root .board-canvas-wrap").join('.gone')).length === Object.keys(LOOK_COLOURS).length, 'M17 a lane left in the Board\'s own paper is caught');
}

// ---- L18 ----
// her own ink takes that paper's ink with it, on her ink's own layers only (MAPS, Dec 24): without it a dark room drew light ink on a light paper, and a light page dark ink on Flux's night sheet
{
  const css = src('map/looks/map-looks.css'), { LOOK_COLOURS } = load('map/looks/names');
  const rule = (look, c) => `.board-canvas:has(> canvas[data-map-look='${look}']) > :is(.wz-board-ink-sheet, .wz-board-own-ink){ --ink-on-paper:${c.ink}; }`;
  const theme = (sheet) => Object.entries(LOOK_COLOURS).filter(([look, c]) => !sheet.includes(rule(look, c))).map(([look]) => look);
  ok(theme(css).length === 0, 'L18 her drawing on a look takes that look\'s ink', theme(css).join(', '));
  ok(theme(css.split(' > :is(.wz-board-ink-sheet, .wz-board-own-ink)').join('')).length === Object.keys(LOOK_COLOURS).length, 'M18 an ink given to the whole sheet, her Cards with it, is caught');
}

// ---- L14 ----
// the Sea Chart's hills close round a hollow or a flat top: the ground goes on up to a crest, and no ring stands with a bare middle (Fable, Dec 23, 9:22 pm). On grounds made by hand, a point to a map unit
{
  const { crested = () => null } = load('map/looks/chart'), W = 240, H = 200, cx = 120, cy = 100, mid = cy * W + cx;
  const made = (at) => {
    const height = new Float32Array(W * H), sea = new Float32Array(W * H).fill(-100);
    for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) height[y * W + x] = at(Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)), x, y);
    return { win: { w: W, h: H, k: 1, x0: 0, y0: 0 }, u: 1, height, sea };
  };
  const after = (g) => { const z = crested(g); return z ? z[mid] : NaN; };
  const ring = made((r) => (r > 22 && r < 40 ? 60 : 4)), mesa = made((r) => (r < 36 ? 70 : 4));
  const plain = made(() => 4), ridge = made((r, x, y) => (Math.abs(y - cy) < 8 ? 60 : 4));
  ok(after(ring) >= 60, 'L14 inside a ring of hills the ground is raised to their height and on', after(ring).toFixed(1));
  ok(after(mesa) >= 76, 'L14 a flat top goes on up to a crest', after(mesa).toFixed(1));
  ok(after(plain) === 4 && after(ridge) === 60, 'M14 a plain and a single ridge are left as they are', `${after(plain)} and ${after(ridge)}`);
}

// ---- L15 ----
// WOODS AND MARSHES THROUGH THE WORKER (Fable, Dec 23, 9:22 pm: "the land's cover handed through your worker to every look (grow(land) for a land that has none of its own, what is kept where there is one)"). NOMAD's
// sand stood in for, to see the ground the worker hands a look
{
  const C = load('land/cover');
  const sent = [], grounds = [];
  globalThis.self = { postMessage: (m) => sent.push(m), onmessage: null };
  others['./sand.ts'] = { sandPicture: (g) => { grounds.push(g); return new Uint8ClampedArray(g.win.w * g.win.h * 4); } };
  delete cache['map/looks/worker']; delete cache['map/looks/draws'];
  load('map/looks/worker');
  const land = L.roll('coast', 9), held = L.hold(land), W2 = 320, H2 = 200, job = { held, w: W2, h: H2, look: 'sand', night: false };
  let id = 0;
  const give = (over) => { globalThis.self.onmessage({ data: { ...job, id: (id += 1), ...over } }); return grounds.at(-1); };
  const sum = (f) => (f ? f.reduce((a, b) => a + b, 0) : 0);
  // a patch of woods of her own, on dry ground, and nothing else
  const mine = C.emptyCover(), dry = [];
  for (let y = 30; y < 42; y += 1) for (let x = 20; x < 34; x += 1) if (land.z[y * L.W + x] >= L.SEA) { mine[y * L.W + x] = C.WOODS; dry.push([x, y]); }
  const [mx, my] = dry[dry.length >> 1], win = G.windowOf(W2, H2), at = (x, y) => Math.round(((y / (L.H - 1)) * 1000 - win.y0) * win.k) * W2 + Math.round(((x / (L.W - 1)) * 1600 - win.x0) * win.k);
  const grown = give({}), again = give({}), bare = give({ cover: '' }), kept = give({ cover: C.holdCover(mine) }), junk = give({ cover: 'c9:zzzz' });
  const want = C.grow(land);
  ok(sum(want) > 0 && sum(grown?.woods) > 0 && sum(again?.woods) === sum(grown.woods), 'L15 a land with no cover of its own grows its woods, the same each time', `${sum(want)} squares, ${sum(grown?.woods).toFixed(0)}`);
  ok(bare && bare.woods === null && bare.marsh === null, 'L15 a cover kept empty stays bare');
  ok(dry.length > 40 && kept?.woods?.[at(mx, my)] > 0.6 && !(kept.woods[at(mx + 30, my)] > 0.2), 'L15 her kept cover is what is drawn', kept?.woods ? `${kept.woods[at(mx, my)].toFixed(2)} in it, ${kept.woods[at(mx + 30, my)].toFixed(2)} away` : 'no woods');
  ok(junk && junk.woods === null && junk.marsh === null && junk.rivers.length === bare.rivers.length && bare.rivers.length > 0, 'M15 a cover this copy cannot read leaves the land bare and its streams as they are', `${bare?.rivers.length} streams`);
  // a stream she cleared: no look draws it
  const relief = G.reliefOf(land), long = relief.lines.rivers.filter((r) => r.points.length >= 3);
  const cleared = C.emptyCover(), stream = long.reduce((a, b) => (b.cells.length > a.cells.length ? b : a));
  cleared[stream.cells[stream.cells.length >> 1]] = C.NO_STREAM;
  const fewer = give({ cover: C.holdCover(cleared) });
  ok(fewer && fewer.rivers.length === C.streamsLeft(relief.lines.rivers, cleared, false).filter((r) => r.points.length >= 3).length && fewer.rivers.length < bare.rivers.length, 'L15 a stream she cleared is not drawn', `${fewer?.rivers.length} of ${bare?.rivers.length}`);
  ok(sent.every((m) => !m.failed), 'L15 every one is drawn', sent.filter((m) => m.failed).map((m) => m.failed).join('; '));
  delete others['./sand.ts'];
  delete globalThis.self;
}
{
  // the door keeps a picture for each cover: a land painted differently is drawn again
  globalThis.ImageData = class { constructor(data, w, h) { this.data = data; this.width = w; this.height = h; } };
  delete cache['map/looks/door'];
  const door = load('map/looks/door');
  const made = [];
  const make = () => { const w = { jobs: [], postMessage(j) { this.jobs.push(j); }, terminate() {} }; made.push(w); return w; };
  const map = door.painter(make), wish = (cover) => ({ held: 'z', w: 16, h: 10, look: 'ink', night: false, ...(cover === undefined ? {} : { cover }) });
  const first = map.paint(wish(undefined));
  made[0].onmessage({ data: { id: made[0].jobs.at(-1).id, pixels: new Uint8ClampedArray(16 * 10 * 4) } });
  await first;
  ok(!!map.peek(wish(undefined)) && map.peek(wish('')) === null && map.peek(wish('c1:abc')) === null, 'L15 a picture is kept for its cover: none of its own, kept empty, or painted');
  map.paint(wish('c1:abc'));
  ok(made.at(-1).jobs.at(-1).cover === 'c1:abc', 'L15 the worker is given her cover');
  map.end();
  delete globalThis.ImageData;
}

// ---- L16 ----
// Ink and Wash and the Sea Chart draw the woods and the marshes (Fable, Dec 23, 9:22 pm: "woods and marshes in Ink and Wash and in the Sea Chart")
{
  const C = load('land/cover'), land = L.roll('coast', 9), win = G.windowOf(W, H), c = C.grow(land);
  const mask = (what) => Uint8Array.from(c, (v) => (v === what ? 255 : 0));
  const relief = G.reliefOf(land);
  const bare = G.groundOf(land, win, { relief }), grown = G.groundOf(land, win, { relief, woods: mask(C.WOODS), marsh: mask(C.MARSH) });
  const inside = (f, least) => { const out = []; if (f) for (let i = 0; i < f.length; i += 1) if (f[i] > least) out.push(i); return out; };
  const woods = inside(grown.woods, 0.9), marsh = inside(grown.marsh, 0.6);
  const apartBy = (a, b, at) => at.reduce((s, i) => s + Math.abs(lum(a, i) - lum(b, i)), 0) / Math.max(1, at.length);
  const green = (p, at) => at.reduce((s, i) => s + p[4 * i + 1] - p[4 * i], 0) / Math.max(1, at.length);
  ok(woods.length > 200 && marsh.length > 20, 'L16 the land of these checks has woods and a marsh', `${woods.length} and ${marsh.length} points`);
  for (const name of ['ink', 'chart']) for (const view of [undefined, '3d']) {
    const a = R.render(name, bare, view ? { view } : {}), b = R.render(name, grown, view ? { view } : {});
    const by = apartBy(a, b, woods), wet = apartBy(a, b, marsh);
    ok(by > 4, `L16 ${name} ${view ?? '2d'} draws the woods`, by.toFixed(1));
    ok(wet > 2, `L16 ${name} ${view ?? '2d'} draws the marsh`, wet.toFixed(1));
  }
  const a = R.render('ink', bare, {}), b = R.render('ink', grown, {});
  const dark = (p, at) => at.reduce((s, i) => s + lum(p, i), 0) / Math.max(1, at.length);
  ok(green(b, woods) > green(a, woods) + 3 && dark(a, woods) > dark(b, woods) + 15, 'L16 a wood in Ink and Wash is washed olive: greener and darker than the ground under it', `green less red ${green(a, woods).toFixed(1)} to ${green(b, woods).toFixed(1)}, ${dark(a, woods).toFixed(0)} to ${dark(b, woods).toFixed(0)}`);
  // and it takes no longer than the looks may
  const big = G.windowOf(1264, 1005);
  for (const name of ['ink', 'chart']) for (const view of [undefined, '3d']) {
    const t = process.hrtime.bigint();
    R.render(name, G.groundOf(land, big, { relief, woods: mask(C.WOODS), marsh: mask(C.MARSH) }), view ? { view } : {});
    const ms = Number(process.hrtime.bigint() - t) / 1e6;
    console.log(`MAP-LOOKS-MS ${name} ${view ?? '2d'} with woods: picture at 1264×1005 from a worn ground: ${ms.toFixed(0)} ms`);
    ok(ms < 3000, `L16 ${name} ${view ?? '2d'} with woods at 1264×1005 within 3 s here`, `${ms.toFixed(0)} ms`);
  }
}

verdict();
process.exit(fails === 0 ? 0 : 1);
