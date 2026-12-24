// BROWSERLESS CHECK for the Map Board's land (TUTOR-B; Fable, Dec 23, 9:31 am: "a Map Board keeps the land it was given"): the record on the Board's settings, and its acts. Nothing of it is on a screen. The sources are
// loaded through TypeScript and run as they are.
//   R1   a Board keeps the land it is given: its heights byte for byte, the look, 2D or 3D, and the time
//   R2   keeping changes nothing else on the Board or in its settings
//   R3   two devices: the newer land wins whole, whichever copy of the settings wins for everything else
//   R4   and when each device made its own settings box
//   R5   Undo: each act is one step; a land taken back stays taken back after a merge
//   R6   a save from a Board open since before the land changed does not put the old land back
//   R7   a device whose clock is behind still wins with her latest act
//   R8   every writer of the Board's settings brings the land through
//   R9   a Preset made from the Board carries the land to the new Board (another Project), and only the land that is there
//   R10  junk and unknown values do no harm
//   R11  the acts that would change nothing say so
// Run (from apps/desktop): node scripts/harness/map-land-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const SRC = new URL('../../src/', import.meta.url);
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail && !cond ? `  [${String(detail).slice(0, 500)}]` : ''}`); if (!cond) fails += 1; };
// a part that cannot run is a red part, and the others still say what they find
const part = (name, run) => { try { run(); } catch (e) { ok(false, `${name} could not run`, e.message); } };
const verdict = () => { console.log(fails === 0 ? `\nMAP-LAND-UNIT VERIFY: PASS (${checks} checks)` : `\nMAP-LAND-UNIT VERIFY: FAIL - ${fails}/${checks} failed`); };
const cache = new Map();
const load = (rel) => {
  if (cache.has(rel)) return cache.get(rel).exports;
  const out = ts.transpileModule(lf(fs.readFileSync(new URL(`${rel}.ts`, SRC), 'utf8')), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} }; cache.set(rel, m);
  new Function('require', 'module', 'exports', out)((p) => load(path.posix.join(path.posix.dirname(rel), p)), m, m.exports);
  return m.exports;
};
for (const f of ['store/boardLand.ts', 'studio/map/record.ts']) if (!fs.existsSync(new URL(f, SRC))) { ok(false, `R0 apps/desktop/src/${f} exists`); verdict(); process.exit(1); }

const L = load('studio/land/land');
const R = load('studio/map/record');
const T = load('store/boxTombstones');
const K = load('store/boardKind');
const S = load('store/boardStructure');
const P = load('store/boardPreset');

const at = (n) => `2026-12-23T1${n}:00:00.000Z`;
let ids = 0; const newId = () => `id${(ids += 1)}`;
const metaOf = (boxes) => boxes.find((b) => b.kind === 'board-meta');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const bytes = (kept) => (kept ? Buffer.from(kept.land.z).toString('base64') : 'none');
const card = { id: 'c1', kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: 'Varn', updatedAt: at(0) };
const meta = { id: 'm1', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', canvasW: 2000, canvasH: 1400, lanes: [{ id: 'l1', title: 'North' }], updatedAt: at(0) };
const board = [card, meta];
const coast = L.roll('coast', 7), isle = L.roll('island', 11);
const keep = (boxes, land, now, more = {}) => R.keepLand(boxes, { land, ...more }, now, newId);
let mine, first, back;

// R1, R2
part('R1', () => {
  const one = keep(board, coast, at(1), { look: 'machina', view: '3d' });
  const got = one && R.landOn(one.boxes);
  ok(!!got && bytes(got) === bytes({ land: coast }) && got.land.shape === coast.shape && got.land.side === coast.side && got.look === 'machina' && got.view === '3d' && metaOf(one.boxes).land.at === at(1), 'R1 the heights, the look, 2D or 3D and the time come back');
  const bare = keep([card], coast, at(1));
  ok(!!bare && bytes(R.landOn(bare.boxes)) === bytes({ land: coast }) && bare.boxes.filter((b) => b.kind === 'board-meta').length === 1 && !('look' in metaOf(bare.boxes).land) && !('view' in metaOf(bare.boxes).land), 'R1b a Board with no settings yet gets one box of them; a land with no look chosen names none');
  ok(!!one && same(one.boxes.find((b) => b.id === 'c1'), card) && same({ ...metaOf(one.boxes), land: undefined, updatedAt: undefined }, { ...meta, land: undefined, updatedAt: undefined }), 'R2 the Cards and every other setting are as they were');
  ok(!!one && JSON.stringify(metaOf(one.boxes).land).length < 8300, 'R2b the kept land is under 8.3 KB', one && JSON.stringify(metaOf(one.boxes).land).length);
});

// R3: device A keeps a land; device B, later, resizes the canvas (its settings box is the newer one) and keeps another land before or after
part('R3', () => {
  mine = keep(board, coast, at(1)).boxes;
  const theirs = keep(board, isle, at(2)).boxes;
  const resized = mine.map((b) => (b.kind === 'board-meta' ? { ...b, canvasW: 2600, updatedAt: at(3) } : b));
  for (const [a, b, name] of [[resized, theirs, 'resized copy first'], [theirs, resized, 'resized copy second']]) {
    const merged = T.mergeBoxLists(a, b);
    ok(bytes(R.landOn(merged)) === bytes({ land: isle }) && metaOf(merged).canvasW === 2600 && merged.filter((x) => x.kind === 'board-meta').length === 1, `R3 the newer land and the newer canvas both stand (${name})`, `${metaOf(merged).canvasW} ${bytes(R.landOn(merged)) === bytes({ land: isle })}`);
  }
  ok(bytes(R.landOn(T.mergeBoxLists(mine, board))) === bytes({ land: coast }) && bytes(R.landOn(T.mergeBoxLists(board, mine))) === bytes({ land: coast }), 'R3b a copy that has no land never takes it away, in either order');
});

// R4: two settings boxes with different names
part('R4', () => {
  const hisMeta = { ...meta, id: 'm2' };
  const other = keep([card, hisMeta], isle, at(2)).boxes;
  ok(bytes(R.landOn(T.mergeBoxLists(mine, other))) === bytes({ land: isle }) && bytes(R.landOn(T.mergeBoxLists(other, mine))) === bytes({ land: isle }), 'R4 two settings boxes: the newer land still wins, in either order');
});

// R5: undo
part('R5', () => {
  first = keep(board, coast, at(1));
  back = first.undo(first.boxes, at(2));
  ok(R.landOn(back) === null && metaOf(back).land.held === '' && metaOf(back).land.at > at(1) && same(metaOf(back).lanes, meta.lanes), 'R5 Undo of the first Keep takes the land back, and says when', JSON.stringify(metaOf(back).land));
  ok(R.landOn(T.mergeBoxLists(back, first.boxes)) === null && R.landOn(T.mergeBoxLists(first.boxes, back)) === null, 'R5b a taken-back land stays taken back after a merge, in either order');
  for (const [name, act] of [['raise', R.raiseLand], ['lower', R.lowerLand], ['flood', R.floodLand]]) {
    const kept = keep(board, coast, at(1), { look: 'machina' });
    const done = act(kept.boxes, 0.3, 0.5, 0.08, at(2));
    const changed = !!done && bytes(R.landOn(done.boxes)) !== bytes({ land: coast }) && R.landOn(done.boxes).look === 'machina';
    const added = { ...card, id: 'c2', text: 'Brel' };
    const undone = changed ? done.undo([...done.boxes, added], at(3)) : [];
    ok(changed && bytes(R.landOn(undone)) === bytes({ land: coast }) && undone.some((b) => b.id === 'c2') && metaOf(undone).land.at > metaOf(done.boxes).land.at && bytes(R.landOn(T.mergeBoxLists(undone, done.boxes))) === bytes({ land: coast }),
      `R5c ${name}: one act, the look kept; Undo puts the heights back, leaves what she made since, and wins the merge`);
  }
});

// R6: the open Board saves what it held before the land arrived
part('R6', () => {
  const stored = keep(board, isle, at(2)).boxes;
  const open = keep(board, coast, at(1)).boxes.map((b) => (b.kind === 'board-meta' ? { ...b, canvasW: 3000 } : b));
  const saved = T.carryHiddenOnSave(stored, open, at(3));
  ok(bytes(R.landOn(saved)) === bytes({ land: isle }) && metaOf(saved).canvasW === 3000, 'R6 her save keeps the newer land that was stored, and her own canvas');
  const never = T.carryHiddenOnSave(stored, board, at(3));
  ok(bytes(R.landOn(never)) === bytes({ land: isle }), 'R6b a save from a Board that never saw the land does not drop it');
  ok(R.landOn(T.carryHiddenOnSave(first.boxes, back, at(3))) === null, 'R6c her Undo, being newer, is saved as it is');
});

// R7: a clock behind
part('R7', () => {
  const ahead = keep(board, coast, at(5));
  const behind = keep(ahead.boxes, isle, at(2));
  ok(!!behind && metaOf(behind.boxes).land.at > at(5) && bytes(R.landOn(T.mergeBoxLists(behind.boxes, ahead.boxes))) === bytes({ land: isle }), 'R7 an act from a clock that is behind is still the later one');
});

// R8: the settings' other writers
part('R8', () => {
  const has = (boxes) => bytes(R.landOn(boxes)) === bytes({ land: coast });
  ok(has(K.withHomeView(mine, 'outline', newId)) && has(K.withHomeView(K.withHomeView(mine, 'outline', newId), null, newId)), 'R8 the home view, set and cleared');
  ok(has(K.withNamedKind(mine, 'world', newId)) && has(K.withNamedKind(mine, 'blank', newId)) && has(S.withLanes(mine, [{ id: 'l2', title: 'South' }], newId)) && has(S.withLanes(mine, [], newId)), 'R8b the kind and the lanes');
});

// R9: a Preset, and so another Project
part('R9', () => {
  const mapped = keep(board, coast, at(1), { look: 'machina', view: '3d' }).boxes;
  const shape = P.shapeFromBoard(mapped, new Set());
  const born = R.landOn(P.boardFromShape(shape, newId, at(4)));
  const bornMeta = metaOf(P.boardFromShape(shape, newId, at(4)));
  ok(!!shape.land && !('at' in shape.land) && !!born && bytes(born) === bytes({ land: coast }) && born.look === 'machina' && born.view === '3d' && bornMeta.land.at === at(4) && bornMeta.boardKind === 'map', 'R9 the Preset carries the land, its look and 2D or 3D, and the new Board keeps them from its own birth');
  ok(!('land' in P.shapeFromBoard(board, new Set())) && !('land' in P.shapeFromBoard(back, new Set())), 'R9b a Board with no land, or one taken back, gives a shape with none');
  ok(R.landOn(P.boardFromShape({ lanes: [], kinds: [], cards: [], land: { held: metaOf(mapped).land.held } }, newId, at(4))) !== null, 'R9c a shape that is nothing but a land still makes its settings box');
});

// R10: junk and the unknown
part('R10', () => {
  for (const junk of [7, 'x', {}, { held: 5, at: at(1) }, { held: 'not a land', at: at(1) }, null]) {
    const bad = board.map((b) => (b.kind === 'board-meta' ? { ...b, land: junk } : b));
    ok(R.landOn(bad) === null && bytes(R.landOn(T.mergeBoxLists(bad, mine))) !== undefined, `R10 junk reads as no land and merges (${JSON.stringify(junk)})`);
  }
  const novel = keep(board, coast, at(1), { look: 'somethingNew' }).boxes;
  ok(R.landOn(T.mergeBoxLists(novel, board))?.look === 'somethingNew' && R.landOn(P.boardFromShape(P.shapeFromBoard(novel, new Set()), newId, at(4)))?.look === 'somethingNew', 'R10b a look this copy does not know is kept');
});

// R11
part('R11', () => {
  ok(keep(mine, coast, at(3)) === null && !!keep(mine, coast, at(3), { view: '3d' }), 'R11 keeping the land she already has, the same way, is no act; another way of seeing it is');
  ok(R.raiseLand(board, 0.5, 0.5, 0.1, at(2)) === null && R.floodLand(back, 0.5, 0.5, 0.1, at(2)) === null, 'R11b raise, lower and flood do nothing on a Board with no land');
  ok(R.floodLand(mine, 5, 5, 0.01, at(2)) === null, 'R11c and nothing when the circle misses the sheet');
});

part('R12', () => {
  const D = load('studio/map/draw');
  const streams = (l) => D.drawLand(l, 800, 500).layers.find((x) => x.name === 'streams').paths.length;
  const rolled = [3, 7, 11, 19].map((seed) => L.roll('island', seed));
  const her = rolled.map((l) => ({ ...l, shape: 'drawn' }));
  ok(rolled.some((l) => streams(l) > 0) && her.every((l) => streams(l) === 0), 'R12 Machina draws the app\'s streams on a rolled land and none on one she drew', JSON.stringify([rolled.map(streams), her.map(streams)]));
});

verdict();
process.exit(fails ? 1 : 0);
