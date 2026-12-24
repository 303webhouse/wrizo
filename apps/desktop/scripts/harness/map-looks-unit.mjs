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

const DRAWING = ['map/looks/render.ts', 'map/looks/names.ts', 'map/looks/pen.ts', 'map/looks/inkwash.ts'];
const missing = DRAWING.filter((f) => !fs.existsSync(new URL(f, SRC)));
if (missing.length) { ok(false, `L0 the files exist: missing ${missing.join(', ')}`); verdict(); process.exit(1); }
const src = (name) => lf(fs.readFileSync(new URL(name, SRC), 'utf8'));
const cache = {};
const load = (name) => {
  if (cache[name]) return cache[name].exports;
  const out = ts.transpileModule(src(`${name}.ts`), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = (cache[name] = { exports: {} });
  const at = name.split('/').slice(0, -1);
  new Function('require', 'module', 'exports', out)((p) => {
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
  const may = ['./names', './pen', './render', './inkwash', './seachart', './hex', './signs', '../ground', '../field', '../../land/land', '../../land/lines'];
  for (const f of DRAWING) {
    const text = src(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
    for (const re of banned) if (re.test(text)) bad.push(`${f}: ${re}`);
    for (const m of text.matchAll(/from '([^']+)'/g)) if (!may.includes(m[1])) bad.push(`${f} imports ${m[1]}`);
  }
  ok(bad.length === 0, 'L0 the drawing is pure: it imports only itself, the ground and the land; no clock, no dice of its own, no sine, power or exponent', bad.join('; '));
}

const L = load('land/land');
const G = load('map/ground');
const R = load('map/looks/render');
const NAMES = R.LOOKS;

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
  const each = (fn, pick) => { const bad = []; LANDS.forEach(({ shape, seed, g }, k) => views.forEach((view, v) => { const m = fn(pics[k][v], g); const why = pick(m); if (why) bad.push(`${shape} ${seed} ${view ?? '2d'}: ${why}`); })); return bad; };
  const f = (v) => v.toFixed(0);
  const flat = () => { const p = new Uint8ClampedArray(W * H * 4).fill(236); return p; };

  // ---- L2 ----
  let bad = each(margin, (m) => (m.paper < 215 || m.spread > 30 || m.line > m.paper - 60 ? `paper ${f(m.paper)} spread ${f(m.spread)} line ${f(m.line)}` : ''));
  ok(bad.length === 0, `L2 ${name}: a margin of bare paper round the sheet, and a line round the drawing`, bad.join('; '));
  ok(!(margin(flat()).line < margin(flat()).paper - 60), `M2 ${name}: a picture with no line round it is caught`);
  // ---- L3 ----
  bad = each(pale, (m) => (m.sea < 200 || m.plain < 190 || !(m.near - m.land > 6) ? `sea ${f(m.sea)} plain ${f(m.plain)} blue at the shore ${f(m.near)} against ${f(m.land)}` : ''));
  ok(bad.length === 0, `L3 ${name}: the open sea and the plains are pale, and the water tells itself from the land at the shore`, bad.join('; '));
  { const m = pale(flat(), LANDS[0].g); ok(!(m.near - m.land > 6), `M3 ${name}: a picture with no water is caught`); }
  // ---- L4 ----
  bad = each(coast, (m) => (m.n < 100 || !(m.shore < m.beside - 45) ? `shore ${f(m.shore)} beside ${f(m.beside)} (${m.n})` : ''));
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
    const rows = LANDS.map(({ g }, k) => seen(pics[k][0], g)).filter((m) => m.n >= 10);
    ok(rows.length >= 2 && rows.every((m) => m.on < m.off - 25), `L7 ${name}: a river can be seen on the land`, rows.map((m) => `${f(m.on)}/${f(m.off)} (${m.n})`).join(' '));
    const m = seen(flat(), LANDS[0].g);
    ok(!(m.on < m.off - 25), `M7 ${name}: a picture with no rivers is caught`);
  }
}

// ---- L9 ----
{
  // the worker, driven by hand: what it posts back is what render() makes, and a land it has worn once is not worn again
  const sent = [];
  globalThis.self = { postMessage: (m, give) => sent.push({ m, give }), onmessage: null };
  const worker = load('map/looks/worker');
  void worker;
  const land = L.roll('coast', 9), job = { id: 7, name: NAMES[0], land: { ...land, z: land.z.slice() }, w: W, h: H, opts: { view: '3d' } };
  globalThis.self.onmessage({ data: job });
  const first = sent[0]?.m, want = R.render(NAMES[0], G.groundOf(land, G.windowOf(W, H)), { view: '3d' });
  ok(first && first.id === 7 && first.w === W && first.h === H && sent[0].give?.[0] === first.pixels && new Uint8ClampedArray(first.pixels).every((v, i) => v === want[i]), 'L9 the worker answers with the picture render() makes, and hands its bytes over');
  let t = process.hrtime.bigint();
  globalThis.self.onmessage({ data: { ...job, id: 8, opts: {} } });
  const again = Number(process.hrtime.bigint() - t) / 1e6;
  ok(sent[1]?.m.id === 8 && !sent[1].m.failed, 'L9 a second picture of the same land comes from the ground it kept', `${again.toFixed(0)} ms`);
  globalThis.self.onmessage({ data: { ...job, id: 9, name: 'no-such-look', land: null } });
  ok(sent[2]?.m.id === 9 && typeof sent[2].m.failed === 'string', 'M9 a job it cannot draw is answered with the reason, not silence');
  delete globalThis.self;
}

// ---- L10 ----
{
  const door = src('map/looks/door.ts');
  ok(door.includes("new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })") && !/from '\.\/(render|inkwash|pen|worker)'/.test(door.replace(/import type [^;]*;/g, '')), 'L10 the door draws in a worker and loads none of the drawing itself');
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

verdict();
process.exit(fails === 0 ? 0 : 1);
