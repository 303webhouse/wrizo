// BROWSERLESS CHECK for ARBOR'S PLACE SIGNS (VISUAL-B; Fable, Dec 23, 9:32 pm: "Arbor's places are yours ... her sign from the Size line ... Arbor's rings and brass pins"; the recipe, section 2).
// studio/map/arbor/Sign.tsx is loaded through TypeScript and drawn to markup.
//   S1  a place with no size is a plain ring in 2D and a brass pin in 3D
//   S2  her Size line makes a drawn town: hamlet 2 houses, village 4, town 6, city 9
//   S3  a tower stands from village up, none in a hamlet
//   S4  the same name always draws the same town, and another name another
//   S5  the sign says nothing to a reader (the Card's box names it)
//   S6  PlaceSign draws Arbor's hand when the map wears Arbor, and Machina's otherwise
//   S7  Arbor's names are set as the recipe has them, 22 at a 2560 screen, where the plan puts them
//   S8  the plan reckons each look's own signs and letters: a name stands 6 clear of the drawing, in Arbor and in Flux (Fable, Dec 23, 10:55 pm)
//   F1  Flux's hand: a lit diamond in 2D and one on a stem in 3D; small buildings of lit wire by her Size line (hamlet 2, village 4, town 6, city 9)
//   F2  PlaceSign draws Flux's hand when the map wears Flux, its names 19 at a 2560 screen
//   M*  each of these goes red on a sign spoiled on purpose
// Run (from apps/desktop): node scripts/harness/map-arbor-sign-unit.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const lf = (s) => s.split('\r\n').join('\n');
const SRC = new URL('../../src/', import.meta.url);
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${String(detail).slice(0, 500)}]` : ''}`); if (!cond) fails += 1; };
const verdict = () => { console.log(fails === 0 ? `\nMAP-ARBOR-SIGN-UNIT VERIFY: PASS (${checks} checks)` : `\nMAP-ARBOR-SIGN-UNIT VERIFY: FAIL - ${fails}/${checks} failed`); };
if (process.env.HARNESS_PARKED === '1') { console.log('MAP-ARBOR-SIGN-UNIT PARKED: PASS (0 records)'); process.exit(0); }
const SIGN = 'studio/map/arbor/Sign.tsx', PLACE = 'components/board/PlaceSign.tsx', FLUX = 'studio/map/flux/Sign.tsx';
const missing = [SIGN, PLACE, FLUX].filter((f) => !fs.existsSync(new URL(f, SRC)));
if (missing.length) { ok(false, `S0 the files exist: missing ${missing.join(', ')}`); verdict(); process.exit(1); }

/** the two files run as they are; PlaceSign's sizes come from a stand-in; `spoil` swaps text first, and fails loudly if it is not there */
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
  const Sign = run(SIGN, (p) => { if (p === 'react' || p === 'react/jsx-runtime') return require(p); throw new Error(`the sign imports ${p}`); });
  const Flux = run(FLUX, (p) => { if (p === 'react' || p === 'react/jsx-runtime') return require(p); throw new Error(`Flux's sign imports ${p}`); });
  const plan = run('studio/map/zoomPlan.ts', (p) => { throw new Error(`the plan imports ${p}`); });
  const card = { id: 'v', kind: 'text', x: 0.3, y: 0.3, w: 0.1, h: 0.05, z: 1, text: 'Varn', cardKind: 'studio-place', fields: { size: 'city' } };
  const signs = run('store/placeSigns.ts', (p) => {
    if (p.endsWith('cardKinds')) return { kindsOn: () => [{ id: 'studio-place', name: 'Place', fields: [{ id: 'size', name: 'Size' }] }] };
    // SUCCESSOR (FIX, Jan 2: the signs’ plan asks the land how far it reaches now; the reach is the app’s own, and the stand-in’s loose record reader stays). The old line:
    //> if (p.endsWith('boardLand')) return { landRecord: (l) => l ?? null };
    if (p.endsWith('boardLand')) return { ...run('store/boardLand.ts', (q) => { throw new Error(`the land imports ${q}`); }), landRecord: (l) => l ?? null };
    if (p.endsWith('boxTombstones')) return { liveBoxes: (b) => b };
    if (p.endsWith('entryText')) return { plainLines: (t) => t.split('\n') };
    if (p.endsWith('cardTags')) return { tagsIn: () => [] };
    if (p.endsWith('zoomPlan')) return plan;
    throw new Error(`placeSigns imports ${p}`);
  });
  const stand = { signHalf: (k) => (k === 'city' ? 19.5 : k === 'town' || k === 'bridge' ? 15.5 : k === 'tower' || k === 'ruin' ? 10 : k === 'village' || k === 'hamlet' ? 9 : 6), signScale: () => 1, signShapes: () => [{ what: 'square', x: -4, y: -4, w: 8, h: 8 }] };
  // PARKED - SUPERSEDED by the three looks' own signs (MAPS; Fable, Dec 23, 10:24 pm): PlaceSign reads them too, so the loader must know them. The original, verbatim, no longer runs:
  // const Place = run(PLACE, (p) => { if (p === 'react' || p === 'react/jsx-runtime') return require(p); if (p.endsWith('placeSigns')) return stand; if (p.endsWith('arbor/Sign')) return Sign; if (p.endsWith('flux/Sign')) return Flux; if (p.endsWith('zoomPlan')) return plan; throw new Error(`PlaceSign imports ${p}`); });
  const Look = run('studio/map/looks/Sign.tsx', (p) => { if (p === 'react' || p === 'react/jsx-runtime') return require(p); throw new Error(`the looks' sign imports ${p}`); });
  const Place = run(PLACE, (p) => { if (p === 'react' || p === 'react/jsx-runtime') return require(p); if (p.endsWith('placeSigns')) return stand; if (p.endsWith('arbor/Sign')) return Sign; if (p.endsWith('flux/Sign')) return Flux; if (p.endsWith('looks/Sign')) return Look; if (p.endsWith('zoomPlan')) return plan; throw new Error(`PlaceSign imports ${p}`); });
  const stands = (kind, hand) => { const meta = { id: 'm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, land: { held: '{}' } }; const got = signs.planPlaces([meta, { ...card, fields: { size: kind } }], 1600, 1, hand).get('v')?.name; return got && got.anchor === 'start' ? got.dx : null; };
  return { Sign: Sign.default, Place: Place.default, Flux: Flux.default, halves: Sign.ARBOR_HALF, stands };
};

const draw = (w, props) => renderToStaticMarkup(React.createElement(w.Sign, { name: 'Varn', half: 15.5, k: 1, ...props }));
const count = (s, needle) => s.split(needle).length - 1;
const measure = (w) => {
  const houses = Object.fromEntries(['hamlet', 'village', 'town', 'city'].map((kind) => { const m = draw(w, { kind, view: '3d' }); return [kind, { houses: count(m, 'stroke-width="0.9" '), towers: count(m, 'stroke-width="0.95" ') }]; }));
  const flat = draw(w, { kind: 'plain' }), raised = draw(w, { kind: 'plain', view: '3d' });
  const a = draw(w, { kind: 'town', name: 'Varn' }), b = draw(w, { kind: 'town', name: 'Varn' }), c = draw(w, { kind: 'town', name: 'Tern Light' });
  const strip = (s) => s.replace(/wzpin[a-zA-Z0-9]*/g, 'x');
  const place = (look) => renderToStaticMarkup(React.createElement(w.Place, { place: { sign: { kind: 'plain', name: 'Varn' }, dot: false }, zoom: 1, look, view: '3d' }));
  const town = (look) => renderToStaticMarkup(React.createElement(w.Place, { place: { sign: { kind: 'town', name: 'Varn' }, dot: false, name: { dx: 20, dy: 0, anchor: 'start' } }, zoom: 1, look, view: '3d' }));
  const named = ['arbor', 'machina'].map((look) => { const m = town(look); const s = /class="wz-place-name" data-anchor="start" style="font-size:([\d.]+)px;left:calc\(50% \+ ([\d.]+)px\)/.exec(m); return s ? `${s[1]} at ${s[2]}` : 'no name'; });
  const fx = (kind, view) => renderToStaticMarkup(React.createElement(w.Flux, { kind, view, half: 15.5, k: 1 }));
  const blocks = Object.fromEntries(['hamlet', 'village', 'town', 'city'].map((kind) => [kind, count(fx(kind, '3d'), 'fill="#0B2436"')]));
  const fplace = renderToStaticMarkup(React.createElement(w.Place, { place: { sign: { kind: 'town', name: 'Varn' }, dot: false, name: { dx: 20, dy: 0, anchor: 'start' } }, zoom: 1, look: 'flux', view: '3d' }));
  const flux = { flat: fx('plain'), raised: fx('plain', '3d'), blocks, fplace };
  const kinds = ['hamlet', 'village', 'town', 'city', 'tower', 'bridge', 'ruin'];
  const room = Object.fromEntries(kinds.map((kind) => [kind, [w.stands(kind, 'arbor'), w.halves?.[kind], w.stands(kind, 'flux'), w.stands(kind, 'machina')]]));
  return { room, flux, named, houses, flat, raised, same: strip(a) === strip(b), other: strip(a) !== strip(c), hidden: [flat, raised, a].every((s) => /<svg[^>]*aria-hidden="true"/.test(s)), arbor: place('arbor'), machina: place('machina') };
};
const Q = {
  s1: (m) => !/radialGradient/.test(m.flat) && count(m.flat, '<circle') === 2 && /radialGradient/.test(m.raised),
  s2: (m) => m.houses.hamlet.houses === 2 && m.houses.village.houses === 4 && m.houses.town.houses === 6 && m.houses.city.houses === 9,
  s3: (m) => m.houses.hamlet.towers === 0 && ['village', 'town', 'city'].every((k) => m.houses[k].towers === 1),
  s4: (m) => m.same && m.other,
  s5: (m) => m.hidden,
  s6: (m) => /data-sign-hand="arbor"/.test(m.arbor) && !/data-sign-hand/.test(m.machina) && /wz-place-sign/.test(m.machina),
  s7: (m) => m.named[1] === '16 at 20' && m.named[0] === '22 at 20',
  s8: (m) => Object.values(m.room).every(([arbor, half, flux, machina]) => arbor !== null && half > 0 && arbor >= half + 5.5 && flux !== null && machina !== null) && m.room.city[2] >= 34 && m.room.ruin[2] >= 21 && m.room.city[3] < m.room.city[0],
};
const r0 = null;
Q.f1 = (m) => /M-7 0L0 -7/.test(m.flux.flat) && !/V-30/.test(m.flux.flat) && /V-30/.test(m.flux.raised) && m.flux.blocks.hamlet === 2 && m.flux.blocks.village === 4 && m.flux.blocks.town === 6 && m.flux.blocks.city === 9;
Q.f2 = (m) => /data-sign-hand="flux"/.test(m.flux.fplace) && /font-size:19px/.test(m.flux.fplace);
const r = measure(world(null));
ok(Q.s1(r), 'S1 a place with no size is a plain ring in 2D and a brass pin in 3D', `ring circles ${count(r.flat, '<circle')}, pin ${/radialGradient/.test(r.raised)}`);
ok(Q.s2(r), 'S2 her Size line makes a drawn town: hamlet 2, village 4, town 6, city 9 houses', JSON.stringify(r.houses));
ok(Q.s3(r), 'S3 a tower stands from village up, none in a hamlet', JSON.stringify(r.houses));
ok(Q.s4(r), 'S4 the same name draws the same town, another name another', `same ${r.same}, other ${r.other}`);
ok(Q.s5(r), 'S5 the sign says nothing to a reader', '');
ok(Q.s6(r), 'S6 PlaceSign draws Arbor\'s hand when the map wears Arbor, Machina\'s otherwise', '');
ok(Q.s7(r), 'S7 Arbor\'s names are 22 at a 2560 screen, where the plan puts them; Machina\'s are as they were', r.named.join(' | '));
ok(Q.s8(r), 'S8 the plan reckons each look\'s signs: a name stands clear of the drawing in Arbor and in Flux, and Machina\'s is as it was', JSON.stringify(r.room));

ok(Q.f1(r), 'F1 Flux: a lit diamond in 2D, on a stem in 3D, and lit wire buildings by her Size line', JSON.stringify(r.flux.blocks));
ok(Q.f2(r), 'F2 PlaceSign draws Flux\'s hand when the map wears Flux, its names 19 at a 2560 screen', '');

const mutants = [
  ['M8 Flux flat in 3D', 'f1', { file: FLUX, from: "if (view !== '3d') return", to: 'if (view !== "never") return' }],
  ['M9 Flux forgotten', 'f2', { file: PLACE, from: "flux = look === 'flux'", to: "flux = look === 'nothing'" }],
  ['M1 a pin in 2D too', 's1', { file: SIGN, from: "view === '3d' ? <Pin id={id} /> : ring(P)", to: '<Pin id={id} />' }],
  ['M2 every town the same size', 's2', { file: SIGN, from: 'const r = dice(name), n = HOUSES[kind] ?? 2', to: 'const r = dice(name), n = 3' }],
  ['M3 a tower in a hamlet', 's3', { file: SIGN, from: "kind === 'hamlet' ? -1 :", to: "kind === 'nothing' ? -1 :" }],
  ['M4 every town alike', 's4', { file: SIGN, from: 'const r = dice(name), n =', to: "const r = dice('x'), n =" }],
  ['M5 the sign read aloud', 's5', { file: SIGN, from: 'aria-hidden="true" style={{ overflow', to: 'style={{ overflow' }],
  ['M6 the look not heeded', 's6', { file: PLACE, from: "const arbor = look === 'arbor'", to: "const arbor = look === 'nothing'" }],
  ['M7 Arbor named like the rest', 's7', { file: PLACE, from: 'lettering = arbor ? 22 : flux ? 19 : 16', to: 'lettering = 16' }],
  ['M10 the plan not told the look', 's8', { file: 'store/placeSigns.ts', from: "const look = hand === 'arbor' || hand === 'flux' ? hand : 'machina';", to: "const look = 'machina';" }],
];
for (const [name, key, spoil] of mutants) {
  let red = false, why = '';
  try { red = !Q[key](measure(world(spoil))); } catch (e) { why = e.message; }
  ok(red && !why, `${name} goes red (${key.toUpperCase()})`, why);
}
verdict();
process.exit(fails ? 1 : 0);
