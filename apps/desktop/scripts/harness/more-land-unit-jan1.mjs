// BROWSERLESS CHECK for MORE LAND AT A SIDE OF HER MAP (Fable, Jan 1, 2027; Nick, Dec 31: "start with a map this size but add on additional plots of land as they expand their world"). studio/atlas/measure.ts, more.ts,
// held.ts and board.ts, and the ways across it (studio/map/howlong). No screen and nothing saved.
//   G1  a map starts as one plot; a strip at a side is as long as that side, and the map stays one whole sheet with her first plot at the same place
//   G2  three plots at most either way: there a side may not grow
//   G3  what she has does not change by one number, at any side, with new land or with open sea
//   G4  the land goes on over the old edge: the heights meet there, and a coast crosses where it crossed
//   G5  kept and read back: the same sheet, every plot within a hair, and her first plot kept as it always was, so an older copy of the app reads it
//   G6  one Undo takes the land back, and the Board is as it was
//   G7  a place on the new land is on the map, one past it is not; a place put there by an act is read back there
//   G8  what cannot be read is open sea, or the first plot alone; never an error
//   G9  no river of the new land runs over the old edge
//   G10 what comes next goes by the edge: islands or a far coast off a sea, never an inland; the same number gives the same land
//   G11 a way is found from the first plot to the new one, and each of its points lies on the map; a map of one plot goes by the land it went by
//   G12 a strip she added can go again, and what is left is what it was; the one her first plot lies in never goes
//   M*  readings go red on something spoiled on purpose
// Run (from apps/desktop): node scripts/harness/more-land-unit-jan1.mjs
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const J = (s) => JSON.stringify(s);
const checks = [];
const WANT = 33;
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${String(J(detail)).slice(0, 700)}]`}`); };
const done = () => { const n = checks.filter(Boolean).length; const clean = n === WANT && checks.length === WANT; console.log(clean ? `\nMORE-LAND-UNIT VERIFY: PASS (${n} checks)` : `\nMORE-LAND-UNIT VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (${checks.length} of ${WANT} ran)`); process.exit(clean ? 0 : 1); };

let M;
try {
  const res = await build({ stdin: { contents: "export * as me from './studio/atlas/measure'; export * as more from './studio/atlas/more'; export * as held from './studio/atlas/held'; export * as B from './studio/atlas/board'; export { roll } from './studio/atlas/roll'; export * as way from './studio/map/howlong/way'; export { widerOf } from './studio/map/howlong/wider'; export { landRecord } from './store/boardLand'; export { read } from './studio/land/land';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'neutral', mainFields: ['module', 'main'], logLevel: 'silent', define: { 'import.meta.env.DEV': 'false' } });
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {}, clear() {} };
  globalThis.btoa ??= (s) => Buffer.from(s, 'binary').toString('base64');
  M = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
} catch (e) { ok('G1 there is a module to ask', false, String(e?.message || e).split('\n')[0]); done(); }
const { me, more, held, B, roll, way, widerOf, landRecord, read } = M;
const { ONE, MOST, GW, GH } = me, SIDES = more.SIDES;
const first = roll(7, { shape: 'coast', mountains: 0.6, water: 0.5, woods: 0.5 });
const strip = (S, side, seed, d) => { const T = more.stripOf(S, side); return roll(seed, more.howNext(d, S, side, seed), T); };
const sheetSays = (S) => [S.i0, S.j0, S.cols, S.rows].join(' ');

// ---- G1, G2 ----
ok('G1 a map starts as one plot', sheetSays(ONE) === '0 0 1 1' && ONE.w === 1.6 && ONE.h === 1 && ONE.gw === GW && ONE.gh === GH, ONE);
const G = Object.fromEntries(SIDES.map((s) => [s, more.grownSheet(ONE, s)]));
ok('G1 each side: one more plot, and the first stays where it is', sheetSays(G.north) === '0 0 1 2' && sheetSays(G.south) === '0 -1 1 2' && sheetSays(G.east) === '0 0 2 1' && sheetSays(G.west) === '-1 0 2 1' && G.west.x0 === -1.6 && G.south.y0 === -1 && G.east.x0 === 0, Object.values(G).map(sheetSays));
const wide = more.grownSheet(more.grownSheet(ONE, 'east'), 'north');
ok('G1 a strip is as long as its side', sheetSays(more.stripOf(more.grownSheet(ONE, 'east'), 'north')) === '0 1 2 1' && sheetSays(wide) === '0 0 2 2' && sheetSays(more.stripOf(wide, 'west')) === '-1 0 1 2', [sheetSays(more.stripOf(more.grownSheet(ONE, 'east'), 'north')), sheetSays(more.stripOf(wide, 'west'))]);
let full = ONE; for (const s of ['east', 'west', 'north', 'south']) full = more.grownSheet(full, s);
ok(`G2 ${MOST} either way, and then no side grows`, full.cols === MOST && full.rows === MOST && SIDES.every((s) => !more.mayGrow(full, s)) && SIDES.every((s) => more.mayGrow(ONE, s)), [full.cols, full.rows]);

// ---- G3, G4, G9 ----
const grown = {}, changed = [], sea = [], over = [], jump = [], cross = [];
for (const [n, side] of SIDES.entries()) {
  const next = strip(ONE, side, 40 + n, first.d), got = more.withStrip(first, ONE, side, next, 40 + n), S = got.sheet;
  grown[side] = got;
  if (!held.plotOf(got.land.d, S, 0, 0).every((v, k) => v === first.d[k])) changed.push(side);
  const open = more.withStrip(first, ONE, side, null, 40 + n);
  if (!held.plotOf(open.land.d, open.sheet, 0, 0).every((v, k) => v === first.d[k])) changed.push(`${side}, open sea`);
  const T = more.stripOf(ONE, side), far = held.plotOf(open.land.d, open.sheet, T.i0, T.j0); let wet = 0, all = 0; for (let k = 0; k < far.length; k += 4) { all += 1; if (far[k] <= 0) wet += 1; } sea.push(wet / all);
  // the places on both sides of the old edge
  const at = (i, j) => got.land.d[(j * S.gw + i) * 4], ox = (0 - S.i0) * GW, oy = (0 - S.j0) * GH, L = side === 'east' || side === 'west' ? GH : GW; let sum = 0, same = 0;
  for (let q = 0; q < L; q += 1) { const a = side === 'east' ? at(ox + GW - 1, oy + q) : side === 'west' ? at(ox, oy + q) : side === 'north' ? at(ox + q, oy + GH - 1) : at(ox + q, oy), b = side === 'east' ? at(ox + GW, oy + q) : side === 'west' ? at(ox - 1, oy + q) : side === 'north' ? at(ox + q, oy + GH) : at(ox + q, oy - 1); sum += Math.abs(a - b); if ((a > 0) === (b > 0)) same += 1; }
  jump.push(sum / L); cross.push(same / L);
  const lines = more.stripRivers(got.land.d, S, T, 40 + n); over.push(lines.filter((l) => l.pts.some(([x, y]) => x < T.x0 || x > T.x0 + T.w || y < T.y0 || y > T.y0 + T.h)).length);
}
ok('G3 what she has does not change by one number', !changed.length, changed);
ok('G3 open sea is sea, but for the coast that runs out into it', sea.every((v) => v > 0.8), sea);
ok('G4 the heights meet over the old edge', jump.every((v) => v < 0.02), jump);
ok('G4 a coast crosses where it crossed', cross.every((v) => v > 0.97), cross);
ok('G9 no river of the new land runs over the old edge', over.every((n) => n === 0), over);

// ---- G5, G6, G7 ----
const NOW = '2027-01-01T09:00:00.000Z', LATER = '2027-01-01T10:00:00.000Z';
let n = 0; const ctx = { now: NOW, newId: () => `new${(n += 1)}`, say: (k) => k }, later = { ...ctx, now: LATER };
const start = { boxes: [{ id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: '2026-12-01T00:00:00.000Z' }], strokes: [] };
const one = B.actOn(start, { land: first.d }, ctx), rec = (d) => landRecord(d.boxes.find((b) => b.kind === 'board-meta').land);
ok('G5 a map of one plot keeps what it kept', !!one && rec(one).more === undefined && typeof rec(one).fine?.d === 'string', one && Object.keys(rec(one)));
const two = B.actOn(one, { land: grown.west.land.d, sheet: grown.west.sheet }, later), r2 = rec(two), back = B.readAtlas(two);
ok('G5 the added plot is kept by its column and row, packed', r2.more?.length === 1 && J(r2.more[0].at) === '[-1,0]' && r2.more[0].d.length < 60000, r2.more?.map((m) => [m.at, m.d.length]));
ok('G5 the first plot is kept as it was: an older copy reads it', r2.held === rec(one).held && r2.cover === rec(one).cover && J(r2.fine) === J(rec(one).fine), [r2.held === rec(one).held, r2.cover === rec(one).cover]);
const TOP = 0.96;   // the highest a kept place stands (held.ts)
const worst = (a, b) => { let w = 0; for (let k = 0; k < a.length; k += 4) w = Math.max(w, Math.abs(Math.min(TOP, a[k]) - Math.min(TOP, b[k]))); return w; };
ok('G5 read back: the same sheet, every height within a hair', sheetSays(back.sheet) === '-1 0 2 1' && worst(back.land, grown.west.land.d) < 0.012, [sheetSays(back.sheet), worst(back.land, grown.west.land.d)]);
const again = B.actOn(two, { land: back.land, sheet: back.sheet }, { ...ctx, now: '2027-01-01T11:00:00.000Z' });
ok('G5 what was read, handed back, is no act', !again || J(rec(again)) === J(r2), again && Object.keys(rec(again)));
const undone = two.undo(two, '2027-01-01T12:00:00.000Z');
ok('G6 one Undo takes the land back', rec(undone).more === undefined && rec(undone).held === rec(one).held && sheetSays(B.readAtlas(undone).sheet) === '0 0 1 1', Object.keys(rec(undone)));
const put = (d, x, y) => B.actOn(d, { add: [{ is: 'place', sign: 'town', name: 'Wick', x, y }] }, later);
const there = put(two, -0.8, 0.5), seen = there && B.readAtlas(there).things.find((t) => t.name === 'Wick');
ok('G7 a place on the new land is kept, and read back there', !!seen && Math.abs(seen.x + 0.8) < 1e-4 && Math.abs(seen.y - 0.5) < 1e-4, seen);
ok('G7 the same Card is off a map of one plot', !!there && !B.readAtlas({ ...there, boxes: there.boxes.map((b) => (b.kind === 'board-meta' ? { ...b, land: rec(one) } : b)) }).things.some((t) => t.name === 'Wick'));
ok('G7 and its words say so: the legend names it as off the land', !!there && B.offLand(there.boxes.map((b) => (b.kind === 'board-meta' ? { ...b, land: rec(one) } : b))).length === 1 && B.offLand(there.boxes).length === 0);

// ---- G8 ----
const spoilt = (m) => held.joined(first.d, m);
ok('G8 a plot that cannot be read is open sea', (() => { const q = spoilt([{ at: [1, 0], d: 'nonsense' }]), p = held.plotOf(q.d, q.sheet, 1, 0); return sheetSays(q.sheet) === '0 0 2 1' && p[0] < 0 && p[p.length - 4] < 0; })());
ok('G8 what is no list, or too far off, is the first plot alone', [null, undefined, 'x', 7, {}, [], [null], [{ at: [5, 0], d: '' }], [{ at: [0.5, 0], d: '' }], [{ at: 'ab', d: '' }], [{ at: [2, 0], d: '' }, { at: [-1, 0], d: '' }]].every((m) => sheetSays(spoilt(m).sheet) === '0 0 1 1'));
ok('G8 two plots at a corner make one whole sheet, sea where there is none', (() => { const q = spoilt([{ at: [1, 1], d: held.holdFine(first.d) }]); return sheetSays(q.sheet) === '0 0 2 2' && held.plotOf(q.d, q.sheet, 1, 0)[0] < 0; })());

// ---- G10 ----
const seaLand = { d: new Float32Array(GW * GH * 4).map((_, i) => (i % 4 ? 0 : -0.3)), lines: [] }, dryLand = { d: new Float32Array(GW * GH * 4).map((_, i) => (i % 4 ? 0 : 0.2)), lines: [] };
const kinds = (d) => new Set(Array.from({ length: 40 }, (_, s) => more.howNext(d, ONE, 'east', s + 1).shape));
ok('G10 off a sea: islands or a coast, never the middle of a country', !kinds(seaLand.d).has('inland') && kinds(seaLand.d).has('islands'), [...kinds(seaLand.d)]);
ok('G10 past dry land: the country goes on, or a coast', kinds(dryLand.d).has('inland') && !kinds(dryLand.d).has('islands'), [...kinds(dryLand.d)]);
ok('G10 the same number, the same land', (() => { const a = more.withStrip(first, ONE, 'east', strip(ONE, 'east', 9, first.d), 9), b = more.withStrip(first, ONE, 'east', strip(ONE, 'east', 9, first.d), 9); return a.land.d.every((v, k) => v === b.land.d[k]); })());

// ---- G11: in the ways' own measure, 1600 across the first plot, downward from its top left ----
const dryHeld = B.actOn(start, { land: dryLand.d }, ctx), dryWest = more.withStrip(dryLand, ONE, 'west', { d: dryLand.d, lines: [] }, 3), dryTwo = B.actOn(dryHeld, { land: dryWest.land.d, sheet: dryWest.sheet }, later);
const W2 = widerOf(rec(dryTwo)), none = { roads: [], rivers: [] };
ok('G11 a map of one plot goes by the land it went by', widerOf(rec(one)) === undefined && widerOf(null) === undefined);
ok('G11 a larger one says where it lies', W2 && W2.ox === -1600 && W2.oy === 0 && W2.w === 3200 && W2.h === 1000, W2);
const c2 = way.countryOf(read(rec(dryTwo).held), rec(dryTwo).cover, none, 1000, W2), from = { x: 400, y: 500 }, to = { x: -900, y: 420 }, got = way.wayOn(c2, from, to, 'foot');
const straight = Math.hypot(to.x - from.x, to.y - from.y);
ok('G11 a way runs from the first plot to the new one, over dry land nearly straight', !!got && got.length >= straight - 1 && got.length < straight * 1.06 && got.sea === 0, got && [got.length, straight, got.sea]);
ok('G11 it begins and ends at her two places, and every point lies on the map', !!got && Math.hypot(got.points[0].x - from.x, got.points[0].y - from.y) < 1 && Math.hypot(got.points.at(-1).x - to.x, got.points.at(-1).y - to.y) < 1 && got.points.every((p) => p.x >= -1600 && p.x <= 1600 && p.y >= 0 && p.y <= 1000), got && [got.points[0], got.points.at(-1)]);

// ---- G12 ----
ok('G12 a strip added and taken away leaves her land as it was, at every side', SIDES.every((side) => { const q = more.withoutStrip(grown[side].land.d, grown[side].sheet, side); return q.sheet === ONE && q.d.length === first.d.length && q.d.every((v, k) => v === first.d[k]); }));
ok('G12 of two by two, each outer strip by itself', (() => { const a = more.withStrip(grown.east.land, grown.east.sheet, 'north', null, 5), q = more.withoutStrip(a.land.d, a.sheet, 'east'), r = more.withoutStrip(a.land.d, a.sheet, 'north'); return sheetSays(a.sheet) === '0 0 2 2' && sheetSays(q.sheet) === '0 0 1 2' && held.plotOf(q.d, q.sheet, 0, 0).every((v, k) => v === first.d[k]) && sheetSays(r.sheet) === '0 0 2 1' && r.d.every((v, k) => v === grown.east.land.d[k]); })());
ok('G12 her first plot never goes: no side of one plot, and only the far side of two', SIDES.every((side) => !more.mayShrink(ONE, side)) && SIDES.every((side) => SIDES.every((other) => more.mayShrink(grown[side].sheet, other) === (side === other))), SIDES.map((side) => SIDES.filter((other) => more.mayShrink(grown[side].sheet, other)).join()));

// ---- M ----
const torn = grown.east.land.d.slice(); for (let j = 0; j < GH; j += 1) torn[(j * grown.east.sheet.gw + GW) * 4] = -1;
let tear = 0; for (let j = 0; j < GH; j += 1) tear += Math.abs(torn[(j * grown.east.sheet.gw + GW - 1) * 4] - torn[(j * grown.east.sheet.gw + GW) * 4]);
ok('M the meeting of the heights sees a torn edge', tear / GH > 0.02, tear / GH);
ok('M the reading of her old land sees one changed number', !held.plotOf(Float32Array.from(grown.east.land.d, (v, k) => (k === 400 ? v + 0.001 : v)), grown.east.sheet, 0, 0).every((v, k) => v === first.d[k]));
done();
