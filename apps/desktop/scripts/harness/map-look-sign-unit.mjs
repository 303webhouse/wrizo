// BROWSERLESS CHECK for HER PLACES' SIGNS IN INK AND WASH, SEA CHART AND HEX (MAPS; Fable, Dec 23, 10:24 pm: "the places' signs in your three looks, 2D and 3D"; terrain brief, part F; the Wrizors'
// 8-looks signs.py and their maps). studio/map/looks/Sign.tsx and components/board/PlaceSign.tsx are loaded through TypeScript and drawn to markup.
//   S1  a place with no size is a ring in all three, in 2D and in 3D (on Hex's wooden board it casts a shadow); zoomed far out every place is a small ring
//   S2  her Size line makes a drawn place, more buildings for a bigger one: hamlet 2, village 4, town 6, city 9 (the Sea Chart, from above, 2 and 5 squares, 5 and 9 blocks)
//   S3  in Ink and Wash a tower stands from village up and only a city has walls; in Hex only a city stands in a six-sided ring
//   S4  a tower, a bridge and a ruin are each a drawing of their own, in all three
//   S5  the same name draws the same town, and another name another
//   S6  the sign says nothing to a reader (the Card's box names it)
//   S7  PlaceSign draws the hand the map wears, and leaves Machina's, Arbor's and Flux's as they were
//   S8  names are lettered as the recipe has them (23, 21 and 20 at a 2560 screen), stand clear beside a drawing wider than its press, and rise over a tall one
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
const missing = [SIGN, PLACE, ARBOR, FLUX].filter((f) => !fs.existsSync(new URL(f, SRC)));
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
  const stand = { signHalf: (k) => (k === 'city' ? 19.5 : k === 'town' || k === 'bridge' ? 15.5 : k === 'tower' || k === 'ruin' ? 10 : k === 'village' || k === 'hamlet' ? 9 : 6), signScale: () => 1, signShapes: () => [{ what: 'square', x: -4, y: -4, w: 8, h: 8 }] };
  const Place = run(PLACE, (p) => { if (p === 'react' || p === 'react/jsx-runtime') return require(p); if (p.endsWith('placeSigns')) return stand; if (p.endsWith('arbor/Sign')) return Arbor; if (p.endsWith('flux/Sign')) return Flux; if (p.endsWith('looks/Sign')) return Sign; throw new Error(`PlaceSign imports ${p}`); });
  return { Sign: Sign.default, Place: Place.default };
};

const HANDS = ['ink', 'chart', 'hex'];
const HALF = { hamlet: 9, village: 9, town: 15.5, city: 19.5, tower: 10, bridge: 15.5, ruin: 10, plain: 6 };
const count = (s, needle) => s.split(needle).length - 1;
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
  const left = lettering('ink', 'town', { dx: -20, dy: 4, anchor: 'end' });
  const over = { ink: lettering('ink', 'tower', { dx: 0, dy: -22, anchor: 'middle' }), under: lettering('ink', 'tower', { dx: 0, dy: 30, anchor: 'middle' }), machina: lettering('machina', 'tower', { dx: 0, dy: -22, anchor: 'middle' }) };
  return { rings, sizes, own, same: strip(a) === strip(b), other: strip(a) !== strip(c), hidden, hands, beside, left, over };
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
  s8: (m) => m.beside.machina?.font === 16 && m.beside.machina.left === 20 && m.beside.ink?.font === 23 && m.beside.chart?.font === 21 && m.beside.hex?.font === 20
    && m.beside.ink.left === 20 + (27 - 15.5) && m.beside.hex.left > 20 && m.left.left === -20 - (27 - 15.5)
    && m.over.ink.top < m.over.machina.top - 20 && Math.abs(m.over.under.top - (30 - 23 * 0.96)) < 0.01,
};
const r = measure(world(null));
ok(Q.s1(r), 'S1 a place with no size is a ring in all three, both ways; zoomed far out every place is a small ring', HANDS.map((h) => `${h} ${count(r.rings[h].flat, 'data-ring')}/${count(r.rings[h].raised, 'data-ring')}/${count(r.rings[h].far, 'data-ring')}`).join(' '));
ok(Q.s2(r), 'S2 her Size line makes a drawn place: hamlet 2, village 4, town 6, city 9 houses; the Sea Chart from above 2 and 5 squares, 5 and 9 blocks', JSON.stringify(r.sizes));
ok(Q.s3(r), 'S3 Ink and Wash: a tower from village up, walls only round a city; Hex: a six-sided ring only round a city', JSON.stringify([r.sizes.ink, r.sizes.hex.city]));
ok(Q.s4(r), 'S4 a tower, a bridge, a ruin and a place with no size are each their own drawing', HANDS.map((h) => `${h} ${new Set(r.own[h]).size}`).join(' '));
ok(Q.s5(r), 'S5 the same name draws the same town, another name another', `same ${r.same}, other ${r.other}`);
ok(Q.s6(r), 'S6 the sign says nothing to a reader', '');
ok(Q.s7(r), 'S7 PlaceSign draws the hand the map wears; Machina, Arbor and Flux keep theirs', JSON.stringify(r.hands));
ok(Q.s8(r), 'S8 names 23, 21 and 20 at a 2560 screen, clear beside a wide drawing and over a tall one; Machina\'s as they were', JSON.stringify({ beside: r.beside, left: r.left, over: r.over }));

const mutants = [
  ['M1 no ring for a place with no size', 's1', { file: SIGN, from: "else if (kind === 'plain') drawing = ring(hand, solid, 1);", to: "else if (kind === 'plain') drawing = drawn(hand, 'hamlet', name, id);" }],
  ['M2 every town the same size', 's2', { file: SIGN, from: 'const INK_HOUSES: Partial<Record<SignKind, House[]>> = {', to: 'const INK_HOUSES: Partial<Record<SignKind, House[]>> = { village: [[-7, 0, 7.6], [1, 0.6, 8]],' }],
  ['M3 a tower in a hamlet', 's3', { file: SIGN, from: "kind === 'hamlet' ? -1 :", to: "kind === 'nothing' ? -1 :" }],
  ['M4 a ruin drawn as a tower', 's4', { file: SIGN, from: "if (kind === 'ruin')", to: "if (kind === 'never')" }],
  ['M5 every town alike', 's5', { file: SIGN, from: 'const r = dice(name);', to: "const r = dice('x');" }],
  ['M6 the sign read aloud', 's6', { file: SIGN, from: 'aria-hidden="true" style={{ overflow', to: 'style={{ overflow' }],
  ['M7 the look not heeded', 's7', { file: PLACE, from: 'const hand = lookHand(look)', to: 'const hand = lookHand(undefined)' }],
  ['M8 lettered like the rest', 's8', { file: PLACE, from: '(hand ? lookLettering(hand) : lettering)', to: 'lettering' }],
  ['M9 names left on the drawing', 's8', { file: PLACE, from: '? lookClear(hand, kind, box, name)', to: '? { x: 0, y: 0 }' }],
];
for (const [name, key, spoil] of mutants) {
  let red = false, why = '';
  try { red = !Q[key](measure(world(spoil))); } catch (e) { why = e.message; }
  ok(red && !why, `${name} goes red (${key.toUpperCase()})`, why);
}
verdict();
process.exit(fails ? 1 : 0);
