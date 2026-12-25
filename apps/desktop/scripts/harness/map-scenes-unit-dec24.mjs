// BROWSERLESS CHECK for STAR CHARTS AND TOWNS beside the lands (MAPS; Fable, Dec 24, 1:59 pm: "in every look, beside the lands in Randomize Terrain; saved the way a land is, with one word for its kind; no cross on
// the great church's tower ... Draw Terrain on them: only if it falls out easily, else its door is not there"). The app's own modules are loaded through TypeScript; the painters draw on a surface that only writes
// down what is asked of it.
//   S1  five shapes of each kind roll, are held with their kind at the head, and come back through land.ts as the same words; a land is read as before; land.ts still imports nothing
//   S2  what is held is under 8 KB, as a land is
//   S3  the same seed gives the same scene; a town's houses, fields and trees come out the same from the words held as from the roll
//   S4  a record this copy cannot make sense of is refused whole, and draws nothing but the sheet
//   S5  a chart's suns are all joined; a town has its gates, its great church and, where it is a castle's, its yard; no house stands in the water or on the market
//   S6  every look paints every kind; Machina's night is not its day; Nomad's sand takes the theme's colours; the first lines under a picture are one colour
//   S7  on the Board the scene is one layer of the drawing, under the sheet's own edge, grid and north, painted by paint.ts; handed a colour, in that colour alone
//   S8  Draw Terrain's brushes leave a scene as it is
//   S9  draw.ts stays without a canvas and takes nothing of the worlds'; paint.ts takes the survey painter alone; the Board asks the word of a kind from a file that loads nothing
//   S10 in Arbor's look nothing is drawn outside the frame's inner line but the paper itself, as with a land (Fable, Dec 24, 3:40 pm)
//   S11 on the engraved plates the sea is solid: its own paper lies under it, so no field's hedge shows through
// Run (from apps/desktop): node scripts/harness/map-scenes-unit-dec24.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const SRC = new URL('../../src/', import.meta.url);
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${String(detail).slice(0, 600)}]` : ''}`); if (!cond) fails += 1; };
const J = JSON.stringify;
const verdict = () => { console.log(fails === 0 ? `\nMAP-SCENES-UNIT VERIFY: PASS (${checks} checks)` : `\nMAP-SCENES-UNIT VERIFY: FAIL - ${fails}/${checks} failed`); process.exitCode = fails ? 1 : 0; };

const has = (name) => fs.existsSync(new URL(`${name}.ts`, SRC));
const source = (name) => lf(fs.readFileSync(new URL(`${name}.ts`, SRC), 'utf8'));
if (!has('studio/map/worlds/scene')) { ok(false, 'S0 the file exists: studio/map/worlds/scene.ts'); verdict(); process.exit(1); }

const loader = () => {
  const cache = {};
  const load = (name) => {
    if (cache[name]) return cache[name].exports;
    const out = ts.transpileModule(source(name), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
    const m = (cache[name] = { exports: {} });
    const at = name.split('/').slice(0, -1);
    new Function('require', 'module', 'exports', out)((p) => {
      const parts = [...at];
      for (const s of p.split('/')) { if (s === '..') parts.pop(); else if (s !== '.') parts.push(s); }
      return load(parts.join('/'));
    }, m, m.exports);
    return m.exports;
  };
  return load;
};
const load = loader();

// a surface that writes down what is asked of it
const surface = (log, scale = 1) => {
  const state = { fillStyle: '', strokeStyle: '' };
  return new Proxy(state, {
    get: (t, k) => {
      if (k in t) return t[k];
      if (k === 'getTransform') return () => ({ a: scale });
      if (k === 'createRadialGradient' || k === 'createLinearGradient') return () => ({ addColorStop: () => {} });
      if (k === 'createImageData') return (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) });
      if (k === 'getImageData') return () => ({ data: [0, 0, 0, 255] });
      return (...args) => { log.push([k, ...args.map((a) => (typeof a === 'number' ? Math.round(a) : typeof a))]); if (k === 'fill' || k === 'stroke' || k === 'fillRect' || k === 'strokeRect') log.colours?.add(k.startsWith('fill') ? t.fillStyle : t.strokeStyle); };
    },
    set: (t, k, v) => { t[k] = v; return true; },
  });
};
const drawn = () => { const log = []; log.colours = new Set(); return log; };
globalThis.OffscreenCanvas = class { constructor(w, h) { this.width = w; this.height = h; } getContext() { return surface([]); } };

const scene = load('studio/map/worlds/scene'), roll = load('studio/map/worlds/roll'), grow = load('studio/map/worlds/grow'), busy = load('studio/map/worlds/busy'), five = load('studio/map/worlds/five'), kind = load('store/sceneKind'), land = load('studio/land/land');
const KINDS = [['stars', scene.STAR_SHAPES, roll.rollStars], ['town', scene.TOWN_SHAPES, roll.rollTown]];
const each = (seeds, f) => { for (const seed of seeds) for (const [k, shapes, make] of KINDS) for (const shape of shapes) f(k, shape, seed, make(shape, seed)); };
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// ---- S1, S2: held and read ----
{
  const wrong = []; let largest = 0;
  each(range(1, 40), (k, shape, seed, made) => {
    const held = scene.holdScene(made);
    largest = Math.max(largest, held.length);
    const back = land.read(held);
    if (!held.startsWith(`{"v":1,"kind":"${k}"`) || kind.sceneKind(held) !== k || !back || back.scene !== held || scene.sceneOf(back.scene)?.shape !== shape || land.hold(back) !== held || scene.holdScene(scene.sceneOf(held)) !== held) wrong.push(`${k} ${shape} ${seed}`);
  });
  ok(!wrong.length, 'S1 five shapes of each kind, 40 seeds: held with the kind at the head, read through land.ts, held again as the same words', J(wrong.slice(0, 4)));
  ok(largest < 8192, 'S2 the largest of them is under 8 KB', largest);
  const coast = land.hold(land.roll('coast', 7));
  ok(kind.sceneKind(coast) === null && !land.read(coast).scene && land.hold(land.read(coast)) === coast, 'S1 a land is held and read as before');
  const kept = land.read(scene.holdScene(roll.rollTown('harbor', 3))), z = busy.busied(kept).z;
  ok(kept.z.every((v) => v < land.SEA) && z.length === land.W * land.H && z.some((v) => v >= land.SEA) && z.some((v) => v < land.SEA), 'S1 a scene\'s land is open sea, and busied() says where its drawing is, for what lies over a map');
  ok(!/^\s*import\s/m.test(source('studio/land/land')), 'S1 land.ts still imports nothing: the checks that load it alone still can');
  const throwOf = (k) => five.fiveScenes(k, 12345).map((l) => scene.sceneOf(l.scene)?.shape).join();
  ok(throwOf('stars') === scene.STAR_SHAPES.join() && throwOf('town') === scene.TOWN_SHAPES.join() && five.fiveScenes('town', 7).map((l) => l.scene).join() === five.fiveScenes('town', 7).map((l) => l.scene).join(), 'S1 a throw of five is one of each shape, and the same seed throws the same five');
}

// ---- S3: the same every time ----
{
  const wrong = [];
  for (const [k, shapes, make] of KINDS) for (const shape of shapes) {
    const a = make(shape, 17), b = make(shape, 17);
    if (scene.holdScene(a) !== scene.holdScene(b)) wrong.push(`${k} ${shape} roll`);
    if (k === 'town') {
      // two copies of the app, neither having grown this town before
      const held = scene.holdScene(a), one = J(loader()('studio/map/worlds/grow').growTown(scene.sceneOf(held))), two = J(loader()('studio/map/worlds/grow').growTown(scene.sceneOf(held)));
      if (one !== two || one.length < 1000) wrong.push(`${shape} grown`);
    }
  }
  ok(!wrong.length, 'S3 the same seed gives the same scene, and a town grows the same from the words held', J(wrong));
}

// ---- S4: refused whole ----
{
  const good = JSON.parse(scene.holdScene(roll.rollStars('cluster', 4))), town = JSON.parse(scene.holdScene(roll.rollTown('river', 4)));
  const bad = [
    { ...good, kind: 'moon' }, { ...good, shape: 'spiral' }, { ...good, v: 2 }, { ...good, suns: [] }, { ...good, suns: 'all' },
    { ...good, lanes: [[0, 99, 0]] }, { ...good, clouds: [[1, 2, 0, 4, 5]] }, { ...town, wall: [1, 2, 3] }, { ...town, streets: [[9, 7]] }, { ...town, mid: null }, { ...town, gates: [[1, 2]] },
  ];
  const read = bad.map((o) => scene.sceneOf(J(o)));
  ok(read.every((r) => r === null) && land.read(J(bad[0])) === null && land.read(J(bad[2])) === null, 'S4 a kind, a shape, a version or a part this copy does not know: not read at all', J(read.map((r) => (r ? 'read' : 'no'))));
  const draw = load('studio/map/draw'), paint = load('studio/map/paint'), log = drawn();
  const broken = land.read(J(bad[1]));
  let threw = '';
  try { paint.paint(surface(log, 1), draw.drawLand(broken, 800, 500)); } catch (e) { threw = String(e); }
  ok(!!broken && !threw && log.length > 0 && log.length < 2000, 'S4 one broken past its kind draws the bare sheet and nothing falls over', `${threw} ${log.length}`);
}

// ---- S5: sense ----
{
  const wrong = [];
  each(range(1, 25), (k, shape, seed, made) => {
    if (k === 'stars') {
      const seen = new Set([0]);
      for (let more = true; more;) { more = false; for (const l of made.lanes) if (seen.has(l.a) !== seen.has(l.b)) { seen.add(l.a); seen.add(l.b); more = true; } }
      if (made.suns.length < 12 || seen.size !== made.suns.length) wrong.push(`${shape} ${seed} joined ${seen.size}/${made.suns.length}`);
      return;
    }
    const t = scene.readScene(JSON.parse(scene.holdScene(made))), g = grow.growTown(t);
    const inPoly = (p, poly) => { let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit; } return hit; };
    const wet = g.houses.filter((h) => { const c = [h.reduce((s, p) => s + p[0], 0) / h.length, h.reduce((s, p) => s + p[1], 0) / h.length]; return (t.coast && c[0] > scene.coastAt(t.coast, c[1])) || inPoly(c, t.market); }).length;
    if (t.gates.length < 2 || !t.church || !t.tower || ((shape === 'castle' || shape === 'hill') && !t.ward) || g.houses.length < 150 || wet) wrong.push(`${shape} ${seed} gates ${t.gates.length} church ${!!t.church} houses ${g.houses.length} wet ${wet}`);
  });
  ok(!wrong.length, 'S5 a chart\'s suns are all joined; a town has its gates, its church and its castle where it should, and its houses on dry ground off the market', J(wrong.slice(0, 4)));
}

// ---- S6: every look ----
{
  const paint = load('studio/map/worlds/paint/index');
  const run = (s, wish) => { const log = drawn(); paint.paintScene(surface(log, 1), s, 1600, 1000, wish); return log; };
  const stars = roll.rollStars('rift', 5), town = roll.rollTown('harbor', 5);
  const looks = ['machina', 'arbor', 'flux', 'ink', 'chart', 'hex', 'sand'];
  const colours = { lo: [10, 20, 30], mid: [200, 190, 180], hi: [220, 210, 200], top: [240, 230, 220], sea: [90, 100, 110] };
  const counts = looks.map((look) => [look, run(stars, { look, colours }).length, run(town, { look, colours }).length]);
  ok(counts.every(([, a, b]) => a > 200 && b > 1500), 'S6 every look draws a chart and a town', J(counts));
  const day = [...run(town, { look: 'machina' }).colours].sort().join(), night = [...run(town, { look: 'machina', night: true }).colours].sort().join();
  ok(day !== night, 'S6 Machina by night is not Machina by day');
  const sand = [...run(town, { look: 'sand', colours }).colours];
  ok(sand.includes('rgb(200, 190, 180)') && sand.includes('rgb(90, 100, 110)'), 'S6 Nomad\'s sand is the theme\'s own colours', J(sand.slice(0, 8)));
  const survey = load('studio/map/worlds/paint/survey');
  for (const s of [stars, town]) {
    const log = drawn(); survey.surveyOn(surface(log, 1), s, 1600, 1000, false, '#123456');
    const other = [...log.colours].filter((c) => c !== '#123456' && c !== 'rgba(0,0,0,0)');
    ok(log.length > 200 && !other.length, `S6 the first lines of a ${s.kind === 'stars' ? 'chart' : 'town'} under a picture are one colour`, J(other));
  }
  const flux = [...run(stars, { look: 'flux' }).colours];
  ok(flux.some((c) => String(c).toUpperCase() === '#A9ECFF') && !flux.includes('#FBFBFA'), 'S6 Flux is its own lines of light', J(flux.slice(0, 6)));
}

// ---- S7: the Board's drawing ----
{
  const draw = load('studio/map/draw'), paint = load('studio/map/paint');
  const scenes = [land.read(scene.holdScene(roll.rollTown('hill', 2))), land.read(scene.holdScene(roll.rollStars('ring', 2)))];
  const names = scenes.map((s) => draw.drawLand(s, 800, 500).layers.map((l) => `${l.what}:${l.name}`));
  ok(names.every((n) => n[0] === 'own:scene' && n.includes('line:frame') && n.includes('text:letters') && n.includes('line:north') && !n.includes('line:coast')), 'S7 one layer of its own under the sheet\'s edge, grid and north; no land drawn', J(names[0]));
  const whole = drawn(); paint.paint(surface(whole, 1), draw.drawLand(scenes[0], 800, 500));
  const tinted = drawn(), lines = draw.drawLand(scenes[0], 800, 500);
  paint.paint(surface(tinted, 1), { ...lines, layers: [{ ...lines.layers[0], color: '#654321' }] });
  ok(whole.length > 1500 && tinted.length > 1500 && [...tinted.colours].every((c) => c === '#654321' || c === 'rgba(0,0,0,0)'), 'S7 paint.ts paints it; handed a colour, in that colour alone', `${whole.length} ${tinted.length} ${J([...tinted.colours].slice(0, 6))}`);
}

// ---- S8: the brushes ----
{
  const record = load('studio/map/record');
  const held = scene.holdScene(roll.rollTown('river', 9));
  const boxes = [{ id: 'm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: '2026-01-01T00:00:00.000Z', land: { held, at: '2026-01-01T00:00:00.000Z' } }];
  const acts = [record.raiseLand, record.lowerLand, record.floodLand].map((f) => f(boxes, 0.5, 0.5, 0.1, '2026-01-02T00:00:00.000Z'));
  ok(acts.every((a) => a === null), 'S8 raise, lower and flood do nothing to a scene');
}

// ---- S9: what the Board loads ----
{
  const draws = source('studio/map/draw'), painting = source('studio/map/paint'), survey = source('studio/map/worlds/paint/survey');
  ok(!/from '[^']*worlds\//.test(draws) && /from '\.\/worlds\/paint\/survey'/.test(painting) && !/worlds\/paint\/(index|glow|plate)/.test(painting) && !/from '\.\/(index|glow|plate)'/.test(survey) && !/^\s*import\s/m.test(source('store/sceneKind')),
    'S9 draw.ts takes nothing of the worlds\'; paint.ts takes the survey painter alone; the word of a kind loads nothing');
}

// ---- S10, S11: what the engraved plates keep clear ----
{
  // a surface that keeps what a canvas keeps across save and restore, and notes every mark laid on it with the clips it lay under
  const tracking = () => {
    const paints = [], saved = []; let path = [], clips = [];
    const state = { fillStyle: '', strokeStyle: '', globalAlpha: 1 };
    const ctx = new Proxy(state, {
      get: (t, k) => {
        if (k in t) return t[k];
        if (k === 'getTransform') return () => ({ a: 1 });
        if (k === 'createRadialGradient' || k === 'createLinearGradient') return () => ({ addColorStop: () => {} });
        if (k === 'createImageData') return (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) });
        return (...args) => {
          if (k === 'save') saved.push({ state: { ...t }, clips: [...clips] });
          else if (k === 'restore') { const was = saved.pop(); if (was) { Object.assign(t, was.state); clips = was.clips; } }
          else if (k === 'beginPath') path = [];
          else if (['moveTo', 'lineTo', 'rect', 'arc', 'ellipse', 'quadraticCurveTo', 'closePath'].includes(k)) path.push([k, ...args.map((a) => (typeof a === 'number' ? Math.round(a) : a))].join(' '));
          else if (k === 'clip') clips = [...clips, path.length === 1 ? path[0] : 'path'];
          else if (['fill', 'stroke', 'fillRect', 'strokeRect', 'drawImage'].includes(k)) paints.push({ k, style: k.startsWith('stroke') ? t.strokeStyle : t.fillStyle, alpha: t.globalAlpha, clips, path: path.join(';') });
        };
      },
      set: (t, k, v) => { t[k] = v; return true; },
    });
    return { ctx, paints };
  };
  const paint = load('studio/map/worlds/paint/index'), plate = load('studio/map/worlds/paint/plate');
  const inner = 'rect 36 36 1529 929';   // Arbor's margin, 36 / 1.012 of the sheet's units, as the land's painter keeps it
  for (const [made, least] of [[roll.rollTown('harbor', 5), 1000], [roll.rollStars('rift', 5), 200]]) {
    const t = tracking(); paint.paintScene(t.ctx, made, 1600, 1000, { look: 'arbor' });
    const first = t.paints.findIndex((q) => q.clips.includes(inner)), after = first < 0 ? [] : t.paints.slice(first), out = after.filter((q) => !q.clips.includes(inner));
    ok(first >= 0 && after.length > least && !out.length, `S10 Arbor's ${made.kind === 'stars' ? 'star chart' : 'town'} stops at the frame's inner line`, `from mark ${first} of ${t.paints.length}, ${out.length} outside`);
  }
  const town = roll.rollTown('harbor', 5);
  for (const [look, name] of [['arbor', 'ARBOR'], ['ink', 'INK'], ['chart', 'CHART']]) {
    const t = tracking(), P = plate[name]; paint.paintScene(t.ctx, town, 1600, 1000, { look });
    const at = t.paints.findIndex((q) => q.k === 'fill' && q.style === P.sea && Math.abs(q.alpha - 0.86) < 0.001), sea = t.paints[at], under = t.paints[at - 1];
    ok(at > 0 && sea.path.length > 100 && under.k === 'fill' && under.path === sea.path && under.style === P.paper && under.alpha === 1, `S11 the sea of the ${look} plate is solid: paper first, then the water, on one shore`, at > 0 ? `${under.k} ${under.style} ${under.alpha}` : 'no sea');
  }
}

verdict();
