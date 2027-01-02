// BROWSERLESS CHECK for HER PLACES' SIGNS IN INK AND WASH, SEA CHART AND HEX (MAPS; Fable, Dec 23, 10:24 pm: "the places' signs in your three looks, 2D and 3D"; terrain brief, part F; the Wrizors'
// 8-looks signs.py and their maps). studio/map/looks/Sign.tsx and components/board/PlaceSign.tsx are loaded through TypeScript and drawn to markup.
//   S1  a place with no size is a ring in all three, in 2D and in 3D (on Hex's wooden board it casts a shadow); zoomed far out every place is a small ring
//   S2  her Size line makes a drawn place, more buildings for a bigger one: hamlet 2, village 4, town 6, city 9 (the Sea Chart, from above, 2 and 5 squares, 5 and 9 blocks)
//   S3  in Ink and Wash a tower stands from village up and only a city has walls; in Hex only a city stands in a six-sided ring
//   S4  a tower, a bridge and a ruin are each a drawing of their own, in all three
//   S5  the same name draws the same town, and another name another
//   S6  the sign says nothing to a reader (the Card's box names it)
//   S7  PlaceSign draws the hand the map wears, and leaves Machina's, Arbor's and Flux's as they were
//   S8  names are lettered as the recipe has them (23, 21 and 20 at a 2560 screen) at the plan's own point, and the drawing shrinks with the map zoomed out (names never do)
//   S9  the names' plan knows each drawing's reach: a name beside starts 6 clear of it, and a name over stands above it (Fable, Dec 23, 10:55 pm)
//   M*  each of these goes red on a sign spoiled on purpose
// Run (from apps/desktop): node scripts/harness/map-look-sign-unit.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const lf = (s) => s.split('\r\n').join('\n');
const SRC = new URL('../../src/', import.meta.url);
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${String(detail).slice(0, 600)}]` : ''}`); if (!cond) fails += 1; };
const verdict = () => { console.log(fails === 0 ? `\nMAP-LOOK-SIGN-UNIT VERIFY: PASS (${checks} checks)` : `\nMAP-LOOK-SIGN-UNIT VERIFY: FAIL - ${fails}/${checks} failed`); };
if (process.env.HARNESS_PARKED === '1') { console.log('MAP-LOOK-SIGN-UNIT PARKED: PASS (0 records)'); process.exit(0); }
const SIGN = 'studio/map/looks/Sign.tsx', PLACE = 'components/board/PlaceSign.tsx', ARBOR = 'studio/map/arbor/Sign.tsx', FLUX = 'studio/map/flux/Sign.tsx';
const ZOOM = 'studio/map/zoomPlan.ts', PLAN = 'store/placeSigns.ts';
const missing = [SIGN, PLACE, ARBOR, FLUX, ZOOM, PLAN].filter((f) => !fs.existsSync(new URL(f, SRC)));
if (missing.length) { ok(false, `S0 the files exist: missing ${missing.join(', ')}`); verdict(); process.exit(1); }

/** the files run as they are; PlaceSign's sizes come from a stand-in; `spoil` swaps text first, and fails loudly if it is not there */
const world = (spoil) => {
  const run = (file, need) => {
    let text = lf(fs.readFileSync(new URL(file, SRC), 'utf8'));
    if (spoil && spoil.file === file) {
      if (!text.includes(spoil.from)) throw new Error(`nothing to spoil in ${file}: ${spoil.from}`);
      text = text.split(spoil.from).join(spoil.to);
    }
    const out = ts.transpileModule(text, { fileName: file, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
    const m = { exports: {} };
    new Function('require', 'module', 'exports', out)(need, m, m.exports);
    return m.exports;
  };
  const only = (what) => (p) => { if (p === 'react' || p === 'react/jsx-runtime') return require(p); throw new Error(`${what} imports ${p}`); };
  const Sign = run(SIGN, only('the sign'));
  const Arbor = run(ARBOR, only("Arbor's sign"));
  const Flux = run(FLUX, only("Flux's sign"));
  const zoom = run(ZOOM, only('the plan of names'));
  const plan = run(PLAN, (p) => {
    if (p.endsWith('cardKinds')) return { kindsOn: () => [{ id: 'studio-place', name: 'Place', fields: [{ id: 'size', name: 'Size' }] }] };
    // SUCCESSOR (FIX, Jan 2: the signs’ plan asks the land how far it reaches now; the stand-in is the app’s own module, which is pure). The old line:
    //> if (p.endsWith('boardLand')) return { landRecord: (l) => l ?? null };
    if (p.endsWith('boardLand')) return { ...run('store/boardLand.ts', only('the land')), landRecord: (l) => l ?? null };
    if (p.endsWith('boxTombstones')) return { liveBoxes: (b) => b };
    if (p.endsWith('entryText')) return { plainLines: (text) => text.split('\n') };
    if (p.endsWith('cardTags')) return { tagsIn: () => [] };
    if (p.endsWith('zoomPlan')) return zoom;
    throw new Error(`placeSigns imports ${p}`);
  });
  const stand = { signHalf: (k) => (k === 'city' ? 19.5 : k === 'town' || k === 'bridge' ? 15.5 : k === 'tower' || k === 'ruin' ? 10 : k === 'village' || k === 'hamlet' ? 9 : 6), signScale: () => 1, signShapes: () => [{ what: 'square', x: -4, y: -4, w: 8, h: 8 }] };
  const Place = run(PLACE, (p) => { if (p === 'react' || p === 'react/jsx-runtime') return require(p); if (p.endsWith('placeSigns')) return stand; if (p.endsWith('arbor/Sign')) return Arbor; if (p.endsWith('zoomPlan')) return zoom; if (p.endsWith('flux/Sign')) return Flux; if (p.endsWith('looks/Sign')) return Sign; throw new Error(`PlaceSign imports ${p}`); });
  return { Sign: Sign.default, Place: Place.default, planPlaces: plan.planPlaces, zoomPlan: zoom.zoomPlan };
};

const HANDS = ['ink', 'chart', 'hex'];
const HALF = { hamlet: 9, village: 9, town: 15.5, city: 19.5, tower: 10, bridge: 15.5, ruin: 10, plain: 6 };
const count = (s, needle) => s.split(needle).length - 1;
/** how far a drawing reaches from its point, read off its markup: curves by their control points, a flat arc by its radius */
function reach(markup) {
  let x0 = 0, x1 = 0, y0 = 0, y1 = 0, defs = 0;
  const see = (x, y, pad = 0) => { x0 = Math.min(x0, x - pad); x1 = Math.max(x1, x + pad); y0 = Math.min(y0, y - pad); y1 = Math.max(y1, y + pad); };
  const stack = [[0, 0]], attr = (tag, a) => new RegExp(`(?:^|\\s)${a}="([^"]*)"`).exec(tag)?.[1] ?? null;
  for (const [all, name, attrs] of markup.matchAll(/<\/?([a-z]+)([^>]*)>/g)) {
    const closing = all.startsWith('</');
    if (name === 'defs') { defs += closing ? -1 : 1; continue; }
    if (defs) continue;
    if (name === 'g') {
      if (closing) stack.pop();
      else if (!all.endsWith('/>')) { const by = /translate\((-?[\d.]+)[ ,](-?[\d.]+)\)/.exec(attr(attrs, 'transform') ?? ''), [x, y] = stack[stack.length - 1]; stack.push(by ? [x + +by[1], y + +by[2]] : [x, y]); }
      continue;
    }
    if (closing) continue;
    const [ox, oy] = stack[stack.length - 1], sw = (attr(attrs, 'stroke') ?? 'none') === 'none' ? 0 : Number(attr(attrs, 'stroke-width') ?? 1) / 2;
    if (name === 'circle') see(ox, oy, Number(attr(attrs, 'r')) + sw);
    if (name === 'rect') {
      const [x, y, w, h] = ['x', 'y', 'width', 'height'].map((a) => Number(attr(attrs, a))), turn = /rotate\((-?[\d.]+) (-?[\d.]+) (-?[\d.]+)\)/.exec(attr(attrs, 'transform') ?? '');
      for (const [px, py] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
        if (!turn) { see(ox + px, oy + py, sw); continue; }
        const a = (+turn[1] * Math.PI) / 180, cx = +turn[2], cy = +turn[3];
        see(ox + cx + (px - cx) * Math.cos(a) - (py - cy) * Math.sin(a), oy + cy + (px - cx) * Math.sin(a) + (py - cy) * Math.cos(a), sw);
      }
    }
    if (name !== 'path') continue;
    let x = 0, y = 0, sx = 0, sy = 0;
    for (const [, c, rest] of (attr(attrs, 'd') ?? '').matchAll(/([MmLlHhVvQqAaZz])([^MmLlHhVvQqAaZz]*)/g)) {
      const n = (rest.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number), rel = c === c.toLowerCase(), C = c.toUpperCase();
      const to = (px, py) => { x = rel ? x + px : px; y = rel ? y + py : py; see(ox + x, oy + y, sw); };
      if (C === 'M' || C === 'L') for (let i = 0; i < n.length; i += 2) { to(n[i], n[i + 1]); if (C === 'M' && i === 0) { sx = x; sy = y; } }
      else if (C === 'H') for (const v of n) { x = rel ? x + v : v; see(ox + x, oy + y, sw); }
      else if (C === 'V') for (const v of n) { y = rel ? y + v : v; see(ox + x, oy + y, sw); }
      else if (C === 'Q') for (let i = 0; i < n.length; i += 4) { see(ox + (rel ? x + n[i] : n[i]), oy + (rel ? y + n[i + 1] : n[i + 1]), sw); to(n[i + 2], n[i + 3]); }
      else if (C === 'A') for (let i = 0; i < n.length; i += 7) {
        const bx = x, by = y, ry = n[i + 1], sweep = n[i + 4]; to(n[i + 5], n[i + 6]);
        if (Math.abs(y - by) < 0.01) see(ox + (bx + x) / 2, oy + y + ((x > bx) === (sweep === 1) ? -ry : ry), sw); else see(ox + (bx + x) / 2, oy + (by + y) / 2, Math.max(n[i], ry) + sw);
      } else { x = sx; y = sy; }
    }
  }
  return { half: Math.max(-x0, x1), up: -y0, down: y1 };
}
const TOWNS = ['Varn', 'Tern Light', 'Gull Stairs', 'The Salt Hills', 'Ashen', 'Wrack Point', 'Hollin', 'Sedge', 'Marrow', 'Coldharbour'];
const measure = (w) => {
  const draw = (hand, kind, more = {}) => renderToStaticMarkup(React.createElement(w.Sign, { hand, kind, name: 'Varn', half: HALF[kind], k: 1, ...more }));
  const rings = Object.fromEntries(HANDS.map((h) => [h, { flat: draw(h, 'plain'), raised: draw(h, 'plain', { view: '3d' }), far: draw(h, 'city', { dot: true }) }]));
  const sizes = Object.fromEntries(HANDS.map((h) => [h, Object.fromEntries(['hamlet', 'village', 'town', 'city'].map((kind) => { const m = draw(h, kind); return [kind, { houses: count(m, 'data-house'), blocks: count(m, 'data-block'), squares: count(m, 'data-mark'), towers: count(m, 'data-tower'), walls: count(m, 'data-walls'), ring: count(m, 'data-six') }]; }))]));
  const own = Object.fromEntries(HANDS.map((h) => [h, ['tower', 'bridge', 'ruin', 'plain'].map((kind) => draw(h, kind).replace(/wzhat[a-zA-Z0-9]*/g, 'x').replace(/^<svg[^>]*>/, ''))]));
  const strip = (s) => s.replace(/wzhat[a-zA-Z0-9]*/g, 'x');
  const a = draw('ink', 'town', { name: 'Varn' }), b = draw('ink', 'town', { name: 'Varn' }), c = draw('ink', 'town', { name: 'Tern Light' });
  const hidden = HANDS.every((h) => [rings[h].flat, rings[h].far, draw(h, 'city', { view: '3d' })].every((s) => /<svg[^>]*aria-hidden="true"/.test(s)));
  const place = (look, kind, name) => renderToStaticMarkup(React.createElement(w.Place, { place: { sign: { kind, name: 'Varn' }, dot: false, ...(name ? { name } : {}) }, zoom: 1, look, view: '3d' }));
  const hands = Object.fromEntries(['ink', 'chart', 'hex', 'machina', 'arbor', 'flux'].map((look) => [look, (/data-sign-hand="([a-z]+)"/.exec(place(look, 'town')) ?? [])[1] ?? '']));
  const lettering = (look, kind, at) => { const s = /class="wz-place-name" data-anchor="[a-z]+" style="font-size:([\d.]+)px;left:calc\(50% \+ (-?[\d.]+)px\);top:calc\(50% \+ (-?[\d.]+)px\)/.exec(place(look, kind, at)); return s ? { font: +s[1], left: +s[2], top: +s[3] } : null; };
  const beside = Object.fromEntries(['ink', 'chart', 'hex', 'machina'].map((look) => [look, lettering(look, 'town', { dx: 20, dy: 4, anchor: 'start' })]));
  const far = Object.fromEntries(HANDS.map((h) => [h, /<g transform="scale\(([\d.]+)\)">/.exec(renderToStaticMarkup(React.createElement(w.Place, { place: { sign: { kind: 'town', name: 'Varn' }, dot: false }, zoom: 0.5, look: h })))?.[1] ?? '']));
  // each drawing's reach, the most any of ten towns reaches; then the plan, told the hand: a name beside it, and (on a narrow picture) over it
  const clear = {};
  for (const h of HANDS) for (const kind of Object.keys(HALF)) {
    const got = TOWNS.map((name) => reach(draw(h, kind, { name }))), r = { half: Math.max(...got.map((g) => g.half)), up: Math.max(...got.map((g) => g.up)) };
    const meta = { id: 'm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, land: { held: '{}' } };
    const card = { id: 'v', kind: 'text', x: 0.3, y: 0.3, w: 0.1, h: 0.05, z: 1, text: 'Varn', cardKind: 'studio-place', fields: kind === 'plain' ? {} : { size: kind } };
    const side = w.planPlaces([meta, card], 1600, 1, h).get('v')?.name;
    const narrow = w.zoomPlan([{ id: 'v', x: 800, y: 2133, width: 4 * 23 * 0.6, size: kind === 'plain' ? null : kind, made: 0 }], 100, { look: h, frame: { w: 150, h: 400 } }).names.v;
    clear[`${h} ${kind}`] = { reach: [+r.half.toFixed(1), +r.up.toFixed(1)], beside: side && side.anchor === 'start' ? side.dx - r.half : null, over: narrow && narrow.anchor === 'middle' ? 2133 * (150 / 1600) - narrow.y - r.up : null };
  }
  return { rings, sizes, own, same: strip(a) === strip(b), other: strip(a) !== strip(c), hidden, hands, beside, far, clear };
};

const Q = {
  s1: (m) => HANDS.every((h) => count(m.rings[h].flat, 'data-ring') === 1 && count(m.rings[h].raised, 'data-ring') === 1 && count(m.rings[h].far, 'data-ring') === 1 && !/data-house|data-block|data-mark/.test(m.rings[h].far))
    && /drop-shadow/.test(m.rings.hex.raised) && !/drop-shadow/.test(m.rings.hex.flat),
  s2: (m) => ['ink', 'hex'].every((h) => m.sizes[h].hamlet.houses === 2 && m.sizes[h].village.houses === 4 && m.sizes[h].town.houses === 6 && m.sizes[h].city.houses === 9)
    && m.sizes.chart.hamlet.squares === 2 && m.sizes.chart.village.squares === 5 && m.sizes.chart.town.blocks === 5 && m.sizes.chart.city.blocks === 9,
  s3: (m) => m.sizes.ink.hamlet.towers === 0 && ['village', 'town', 'city'].every((k) => m.sizes.ink[k].towers >= 1) && ['hamlet', 'village', 'town'].every((k) => !m.sizes.ink[k].walls && !m.sizes.hex[k].ring)
    && m.sizes.ink.city.walls === 1 && m.sizes.hex.city.ring === 1,
  s4: (m) => HANDS.every((h) => new Set(m.own[h]).size === 4),
  s5: (m) => m.same && m.other,
  s6: (m) => m.hidden,
  s7: (m) => m.hands.ink === 'ink' && m.hands.chart === 'chart' && m.hands.hex === 'hex' && m.hands.machina === '' && m.hands.arbor === 'arbor' && m.hands.flux === 'flux',
  s8: (m) => m.beside.machina?.font === 16 && m.beside.ink?.font === 23 && m.beside.chart?.font === 21 && m.beside.hex?.font === 20 && ['ink', 'chart', 'hex', 'machina'].every((h) => m.beside[h]?.left === 20)
    && HANDS.every((h) => m.far[h] === '0.750'),
  s9: (m) => Object.values(m.clear).every((c) => c.beside !== null && c.beside >= 5.5 && c.over !== null && c.over >= 5.5),
};
const r = measure(world(null));
ok(Q.s1(r), 'S1 a place with no size is a ring in all three, both ways; zoomed far out every place is a small ring', HANDS.map((h) => `${h} ${count(r.rings[h].flat, 'data-ring')}/${count(r.rings[h].raised, 'data-ring')}/${count(r.rings[h].far, 'data-ring')}`).join(' '));
ok(Q.s2(r), 'S2 her Size line makes a drawn place: hamlet 2, village 4, town 6, city 9 houses; the Sea Chart from above 2 and 5 squares, 5 and 9 blocks', JSON.stringify(r.sizes));
ok(Q.s3(r), 'S3 Ink and Wash: a tower from village up, walls only round a city; Hex: a six-sided ring only round a city', JSON.stringify([r.sizes.ink, r.sizes.hex.city]));
ok(Q.s4(r), 'S4 a tower, a bridge, a ruin and a place with no size are each their own drawing', HANDS.map((h) => `${h} ${new Set(r.own[h]).size}`).join(' '));
ok(Q.s5(r), 'S5 the same name draws the same town, another name another', `same ${r.same}, other ${r.other}`);
ok(Q.s6(r), 'S6 the sign says nothing to a reader', '');
ok(Q.s7(r), 'S7 PlaceSign draws the hand the map wears; Machina, Arbor and Flux keep theirs', JSON.stringify(r.hands));
ok(Q.s8(r), 'S8 names 23, 21 and 20 at a 2560 screen at the plan\'s own point; zoomed out the drawing shrinks to three quarters', JSON.stringify({ beside: r.beside, far: r.far }));
ok(Q.s9(r), 'S9 the plan knows each drawing\'s reach: a name beside starts 6 clear of it, and over a place stands above it', Object.entries(r.clear).filter(([, c]) => !(c.beside >= 5.5 && c.over >= 5.5)).map(([k, c]) => `${k} ${JSON.stringify(c)}`).join('; '));

const mutants = [
  ['M1 no ring for a place with no size', 's1', { file: SIGN, from: "else if (kind === 'plain') drawing = ring(hand, solid, 1);", to: "else if (kind === 'plain') drawing = drawn(hand, 'hamlet', name, id);" }],
  ['M2 every town the same size', 's2', { file: SIGN, from: 'INK_HOUSES[kind]', to: 'INK_HOUSES.village' }],
  ['M3 a tower in a hamlet', 's3', { file: SIGN, from: 'TOWER_AT[kind] ?? -1', to: 'TOWER_AT[kind] ?? 1' }],
  ['M4 a ruin drawn as a tower', 's4', { file: SIGN, from: "if (kind === 'tower')", to: "if (kind === 'tower' || kind === 'ruin')" }],
  ['M5 every town alike', 's5', { file: SIGN, from: 'const r = dice(name);', to: "const r = dice('x');" }],
  ['M6 the sign read aloud', 's6', { file: SIGN, from: 'aria-hidden="true" style={{ overflow', to: 'style={{ overflow' }],
  ['M7 the look not heeded', 's7', { file: PLACE, from: 'const hand = lookHand(look)', to: 'const hand = lookHand(undefined)' }],
  ['M8 lettered like the rest', 's8', { file: PLACE, from: '(hand ? lookLettering(hand) : lettering)', to: 'lettering' }],
  ['M9 the plan not told the three hands', 's9', { file: PLAN, from: "const own = hand === 'ink' || hand === 'chart' || hand === 'hex' ? hand : look;", to: 'const own = look;' }],
  ['M10 a city reckoned narrower than it is drawn', 's9', { file: ZOOM, from: 'city: [41, 33, 4]', to: 'city: [24, 33, 4]' }],
  ['M11 the drawing not shrunk zoomed out', 's8', { file: SIGN, from: 'scale(${shrink.toFixed(3)})', to: 'scale(1)' }],
];
for (const [name, key, spoil] of mutants) {
  let red = false, why = '';
  try { red = !Q[key](measure(world(spoil))); } catch (e) { why = e.message; }
  ok(red && !why, `${name} goes red (${key.toUpperCase()})`, why);
}
verdict();
process.exit(fails ? 1 : 0);
