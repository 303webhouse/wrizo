// BROWSERLESS CHECK for the NEW MAP AND HER BOARD (MAPS; Fable, Dec 30, 2026; map/README.md, part 1). studio/atlas/board.ts, bundled with esbuild: a Board of every kind of thing goes to the map and back with
// nothing lost, changed or moved; each act is one Undo that leaves her later work alone; an old Board opens; an older copy of the app reads what the new one wrote. No screen and nothing saved.
//   B1  every kind on the land is read, and nothing off it, in the Trash or worn out by her eraser
//   B2  reading changes nothing, and handing back what was read is no act
//   B3  every act (add, move, rename, remove, lines, land) is read back, and its Undo puts the Board back
//   B4  an Undo leaves what she wrote afterwards, and every Card it did not touch
//   B5  an old Board opens from `held`; the finer land is read while it fits and dropped when an older part changes the land or its woods
//   B6  an older copy reads what the new one wrote: her land, her places and her lines
//   B7  a star chart or a town keeps today's way
//   B8  a place's building style, size, direction and layout are kept on its own Card, absent until she changes them
//   B9  what lies off the land is named, brought onto the map by one press, and put back by one Undo
//   B10 a new Card goes to the free place on the land nearest to what she has in view, never below the land's edge
//   M*  readings go red on something spoiled on purpose
// Run (from apps/desktop): node scripts/harness/atlas-board-unit.mjs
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
const WANT = 47;
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${String(J(detail)).slice(0, 700)}]`}`); };
const done = () => { const n = checks.filter(Boolean).length; const clean = n === WANT && checks.length === WANT; console.log(clean ? `\nATLAS-BOARD-UNIT VERIFY: PASS (${n} checks)` : `\nATLAS-BOARD-UNIT VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (${checks.length} of ${WANT} ran)`); process.exit(clean ? 0 : 1); };

let M;
try {
  const res = await build({ stdin: { contents: "export * as B from './studio/atlas/board'; export * as rec from './studio/map/record'; export * as old from './studio/land/land'; export * as held from './studio/atlas/held'; export { placeSign } from './store/placeSigns';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')] });
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {}, clear() {} };
  globalThis.btoa ??= (s) => Buffer.from(s, 'binary').toString('base64');
  M = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
} catch (e) { ok('B1 there is a module to ask', false, String(e?.message || e).split('\n')[0]); done(); }
const { B, rec, old, held, placeSign } = M;

const A = 1.6, NOW = '2026-12-30T12:00:00.000Z', LATER = '2026-12-30T13:00:00.000Z';
let n = 0;
const ctx = { now: NOW, newId: () => `new${(n += 1)}`, say: (k) => ({ placeKind: 'Place', placeFieldSize: 'Size' }[k] ?? k), pinName: (id) => (id === 'page1' ? 'The Long Road' : '') };
const later = { ...ctx, now: LATER };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
const same = (a, b) => J(a) === J(b);

// ---- a Board of every kind of thing ----
const land = old.roll('coast', 4);
const kind = { id: 'studio-place', name: 'Place', fields: [{ id: 'sz', name: 'Size', type: 'text' }] };
const card = (id, x, y, extra) => ({ id, kind: 'text', x, y, w: 0.2, h: 0.09, z: 1, updatedAt: '2026-12-01T00:00:00.000Z', ...extra });
const place = (id, x, y, text, size) => card(id, x, y, { cardKind: 'studio-place', text, ...(size ? { fields: { sz: size } } : {}) });
const line = (x0, y0, x1, y1, steps = 12) => Array.from({ length: steps + 1 }, (_, i) => ({ x: x0 + (x1 - x0) * i / steps, y: y0 + (y1 - y0) * i / steps }));
const boxes = () => [
  { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: '2026-12-01T00:00:00.000Z', land: { held: old.hold(land), look: 'ink', cover: '', at: '2026-12-01T00:00:00.000Z' } },
  { id: 'def', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: kind },
  place('p-city', 0.2, 0.2, 'Harrow #north\nA wet place.', 'City'),
  place('p-crash', 0.3, 0.3, 'The Scar', 'crash site'),
  place('p-hamlet', 0.4, 0.2, 'Wick', 'Hamlet'),
  place('p-odd', 0.5, 0.25, 'Somewhere', 'enormous'),
  place('p-bare', 0.6, 0.3, 'Bare'),
  card('plain', 0.1, 0.4, { text: 'Remember the tide.' }),
  card('person', 0.55, 0.4, { cardKind: 'person', text: 'Ann Reed\nferry' }),
  card('scale', 0.7, 0.1, { text: 'THE DRY COAST #scale' }),
  card('writ', 0.4, 0.45, { kind: 'ink', strokes: [{ points: [{ x: 0.1, y: 0.1 }, { x: 0.5, y: 0.2 }, { x: 0.9, y: 0.1 }] }] }),
  card('pin', 0.7, 0.45, { kind: 'page-pin', entryId: 'page1' }),
  card('gone', 0.2, 0.5, { text: 'in the Trash', deletedAt: '2026-12-02T00:00:00.000Z' }),
  card('below', 0.2, 0.9, { text: 'under the map' }),
  card('left-out', 0.2, 0.5, { kind: 'page-pin', entryId: 'page2', onCanvas: false }),
];
const RIVER = { points: line(0.1, 0.1, 0.5, 0.3), line: 'river' }, ROAD = { points: line(0.2, 0.5, 0.8, 0.5), line: 'road' }, BORDER = { points: line(0.8, 0.1, 0.9, 0.6), line: 'border' };
const name = (text, x, y, extra) => ({ points: line(x - 0.1, y, x + 0.1, y), letter: { kind: 'text', a: { x: x - 0.1, y }, b: { x: x + 0.1, y }, text, size: 34 / 1600 }, along: 'look', ...extra });
const pen = (x, y, group) => ({ points: line(x, y, x + 0.05, y + 0.02), ...(group ? { group } : {}) });
const strokes = () => [RIVER, ROAD, BORDER, name('Grey Sea', 0.3, 0.15), { points: line(0.6, 0.55, 0.8, 0.55), letter: { kind: 'label', a: { x: 0.6, y: 0.54 }, b: { x: 0.8, y: 0.57 }, text: 'Old Way', size: 0.02 } }, pen(0.45, 0.55, 'g1'), pen(0.52, 0.55, 'g1'), pen(0.85, 0.2), pen(0.9, 0.58), { points: line(0.9, 0.58, 0.95, 0.6), eraser: true }];
const board = () => ({ boxes: boxes(), strokes: strokes() });

const read = (b) => B.readAtlas(b, ctx.pinName);
const by = (r, id) => r.things.find((t) => t.id === id);
const named = (r, text) => r.things.find((t) => t.is === 'name' && t.text === text);
const inks = (r) => r.things.filter((t) => t.is === 'ink');
/** the Board as she would see it: Cards that are live, and her strokes */
const seen = (b) => ({ cards: b.boxes.filter((x) => !x.deletedAt && !x.purgedAt && !x.cardKindDef).map(({ updatedAt, ...x }) => (x.land ? { ...x, land: { ...x.land, at: 0 } } : x)), strokes: b.strokes.map((s) => J(s)).sort() });

// ---- B1, B2 ----
const first = board(), firstText = J(first), r = read(first);
ok('B1 five places, each its sign: City, Crash Site, Hamlet as Village, an unknown word and none as Village', same(['p-city', 'p-crash', 'p-hamlet', 'p-odd', 'p-bare'].map((id) => by(r, id)?.sign), ['city', 'crash', 'village', 'village', 'village']), r.things.filter((t) => t.is === 'place').map((t) => t.sign));
ok('B1 a place keeps its name (no tags) and where it stands', by(r, 'p-city')?.name === 'Harrow' && near(by(r, 'p-city').x, 0.2 * A) && near(by(r, 'p-city').y, 1 - 0.2 * A), by(r, 'p-city'));
ok('B1 a plain Card is a text box, a handwritten one a text box of her hand, in the Card\'s middle', by(r, 'plain')?.is === 'box' && by(r, 'plain').text === 'Remember the tide.' && near(by(r, 'plain').x, 0.2 * A) && by(r, 'writ')?.is === 'box' && /^M/.test(by(r, 'writ').ink ?? ''), [by(r, 'plain'), by(r, 'writ')]);
ok('B1 her Person Card and her pinned Page stand as Cards', by(r, 'person')?.is === 'card' && by(r, 'person').name === 'Ann Reed' && by(r, 'pin')?.is === 'card' && by(r, 'pin').name === 'The Long Road', [by(r, 'person'), by(r, 'pin')]);
ok('B1 her scale Card, her name along a line and her boxed label are names', by(r, 'scale')?.is === 'name' && by(r, 'scale').text === 'THE DRY COAST' && !!named(r, 'Grey Sea') && !!named(r, 'Old Way'), r.things.filter((t) => t.is === 'name').map((t) => t.text));
ok('B1 her river, road and border are lines, in the map\'s measure', same(r.lines.map((l) => l.kind), ['river', 'road', 'border']) && near(r.lines[0].pts[0][0], 0.1 * A) && near(r.lines[0].pts[0][1], 1 - 0.1 * A), r.lines.map((l) => [l.kind, l.pts[0]]));
ok('B1 her pen: one thing for what she drew together, one for a stroke alone, none for what she rubbed out', inks(r).length === 2 && inks(r).some((t) => t.strokes.length === 2), inks(r).map((t) => t.strokes.length));
ok('B1 nothing from the Trash, from under the map or left off the canvas', !['gone', 'below', 'left-out', 'meta', 'def'].some((id) => by(r, id)), r.things.map((t) => t.id));
ok('B1 the land is there', r.land?.length === 320 * 200 * 4, r.land?.length);
ok('B2 reading changes nothing', J(first) === firstText);
ok('B2 handing back what was read is no act', B.actOn(first, { lines: r.lines }, ctx) === null && B.actOn(first, { move: { id: 'p-city', x: by(r, 'p-city').x, y: by(r, 'p-city').y } }, ctx) === null);

// ---- B3 ----
const turn = (name_, act, check) => {
  const b = board(), was = seen(b), done_ = B.actOn(b, act(read(b)), ctx);
  const got = done_ && check(read(done_), done_);
  const back = done_ && seen(done_.undo(done_, LATER));
  ok(`B3 ${name_}, and its Undo`, !!got && same(back, was), !done_ ? 'no act' : !got ? 'not read back' : { was: was.cards.length, back: back.cards.length, strokes: [was.strokes.length, back.strokes.length] });
};
turn('a place added', () => ({ add: [{ is: 'place', sign: 'fortress', name: 'Keep', x: 1, y: 0.5 }] }), (q) => q.things.some((t) => t.is === 'place' && t.sign === 'fortress' && t.name === 'Keep' && near(t.x, 1) && near(t.y, 0.5)));
turn('a name added, bent and large', () => ({ add: [{ is: 'name', text: 'The Deeps', x: 0.8, y: 0.3, bend: 0.4, big: 1.5 }] }), (q) => { const t = named(q, 'The Deeps'); return t && near(t.x, 0.8, 1e-3) && near(t.y, 0.3, 1e-3) && near(t.bend ?? 0, 0.4, 0.02) && near(t.big ?? 1, 1.5, 1e-3); });
turn('a text box added', () => ({ add: [{ is: 'box', text: 'Here be eels', x: 0.4, y: 0.6 }] }), (q) => q.things.some((t) => t.is === 'box' && t.text === 'Here be eels' && near(t.x, 0.4) && near(t.y, 0.6)));
turn('a handwritten box added', () => ({ add: [{ is: 'box', ink: 'M14.0 12.0Q30.0 20.0 45.0 16.0L60.0 12.0', w: 120, h: 60, x: 0.5, y: 0.7 }] }), (q) => q.things.some((t) => t.is === 'box' && t.ink === 'M14.0 12.0Q30.0 20.0 45.0 16.0L60.0 12.0' && near(t.x, 0.5) && near(t.w, 120, 0.01)));
turn('handwriting added', () => ({ add: [{ is: 'ink', zoom: 2, x: 0.45, y: 0.42, strokes: [[[0.4, 0.4], [0.5, 0.44]], [[0.42, 0.4], [0.5, 0.41]]] }] }), (q) => q.things.some((t) => t.is === 'ink' && t.strokes.length === 2 && near(t.zoom, 2, 0.01) && near(t.strokes[0][1][0], 0.5)));
turn('a place moved', () => ({ move: { id: 'p-city', x: 0.9, y: 0.5 } }), (q) => near(by(q, 'p-city').x, 0.9) && near(by(q, 'p-city').y, 0.5));
turn('a name, handwriting and a Card moved', (x) => ({ move: { id: named(x, 'Grey Sea').id, x: 1.0, y: 0.4 } }), (q) => { const t = named(q, 'Grey Sea'); return t && near(t.x, 1.0, 1e-3) && near(t.y, 0.4, 1e-3); });
turn('handwriting moved', (x) => { const t = inks(x).find((v) => v.strokes.length === 2); return { move: { id: t.id, x: t.x + 0.2, y: t.y - 0.1, strokes: t.strokes.map((s) => s.map(([a, b]) => [a + 0.2, b - 0.1])) } }; }, (q, b) => { const t = inks(q).find((v) => v.strokes.length === 2); return t && near(t.x, inks(r).find((v) => v.strokes.length === 2).x + 0.2, 1e-6) && b.boxes.length === boxes().length; });
turn('a place renamed and given another sign, its other words kept', () => ({ edit: { id: 'p-city', name: 'Harrowgate', sign: 'port' } }), (q, b) => by(q, 'p-city').name === 'Harrowgate' && by(q, 'p-city').sign === 'port' && b.boxes.find((x) => x.id === 'p-city').text === 'Harrowgate #north\nA wet place.' && b.boxes.find((x) => x.id === 'p-city').fields.sz === 'Port');
turn('a name rewritten', (x) => ({ edit: { id: named(x, 'Grey Sea').id, text: 'Cold Sea', big: 2 } }), (q) => !!named(q, 'Cold Sea') && near(named(q, 'Cold Sea').big, 2, 1e-3) && !named(q, 'Grey Sea'));
turn('things taken away: a place to the Trash, a name and her handwriting with it', (x) => ({ remove: ['p-crash', named(x, 'Old Way').id, inks(x)[0].id, 'person'] }), (q, b) => !by(q, 'p-crash') && !named(q, 'Old Way') && inks(q).length === 1 && !!by(q, 'person') && !!b.boxes.find((x) => x.id === 'p-crash')?.deletedAt);
turn('a road rubbed in its middle, and a new river', (x) => ({ lines: [x.lines[0], { ...x.lines[1], pts: x.lines[1].pts.slice(0, 5) }, { ...x.lines[1], pts: x.lines[1].pts.slice(8) }, x.lines[2], { kind: 'river', wide: 0.8, pts: [[0.1, 0.1], [0.2, 0.2], [0.3, 0.2]] }] }), (q, b) => q.lines.length === 5 && q.lines.filter((l) => l.kind === 'road').length === 2 && b.strokes.some((s) => J(s) === J(RIVER)) && near(q.lines.find((l) => l.pts.length === 3).wide, 0.8, 0.01));
{
  const sea = new Float32Array(320 * 200 * 4).fill(0).map((_, i) => (i % 4 === 0 ? -0.32 : 0));
  for (let j = 60; j < 140; j += 1) for (let i = 80; i < 240; i += 1) { sea[(j * 320 + i) * 4] = 0.06; sea[(j * 320 + i) * 4 + 1] = i < 160 ? 1 : 0; }
  turn('a land painted', () => ({ land: sea }), (q, b) => { const l = b.boxes.find((x) => x.id === 'meta').land; return Math.abs(q.land[(100 * 320 + 100) * 4] - 0.06) < 0.003 && q.land[(10 * 320 + 10) * 4] < 0 && !!l.fine && old.read(l.held) !== null && l.look === 'ink'; });
}

// ---- B4 ----
{
  const b = board(), moved = B.actOn(b, { move: { id: 'p-city', x: 0.9, y: 0.5 } }, ctx);
  const since = { boxes: moved.boxes.map((x) => (x.id === 'p-city' ? { ...x, text: 'Harrow, rebuilt', updatedAt: LATER } : x.id === 'plain' ? { ...x, text: 'Changed since.' } : x)), strokes: [...moved.strokes, pen(0.3, 0.45)] };
  const back = moved.undo(since, LATER), c = back.boxes.find((x) => x.id === 'p-city');
  ok('B4 an Undo of a move keeps what she wrote on the Card since, the other Cards and her newer stroke', near(c.x, 0.2) && c.text === 'Harrow, rebuilt' && back.boxes.find((x) => x.id === 'plain').text === 'Changed since.' && back.strokes.length === strokes().length + 1, [c, back.strokes.length]);
}

// ---- B5 ----
const meta = (b) => b.boxes.find((x) => x.id === 'meta').land;
const sea2 = new Float32Array(320 * 200 * 4).fill(0).map((_, i) => (i % 4 === 0 ? -0.32 : 0));
for (let j = 30; j < 170; j += 1) for (let i = 40; i < 280; i += 1) sea2[(j * 320 + i) * 4] = 0.05 + ((i + j) % 7) * 0.01;
const painted = B.actOn(board(), { land: sea2 }, ctx);
ok('B5 an old Board opens from `held`: the same side of the shore', (() => { const d = read(board()).land; let same_ = 0, all = 0; for (let y = 0; y < old.H; y += 1) for (let x = 0; x < old.W; x += 1) { const k = (Math.floor((1 - (y + 0.5) / old.H) * 200) * 320 + Math.floor((x + 0.5) / old.W * 320)) * 4; same_ += (d[k] > 0) === (land.z[y * old.W + x] > old.SEA); all += 1; } return same_ / all > 0.95; })());
ok('B5 the finer land is read while it fits', Math.abs(read(painted).land[(100 * 320 + 101) * 4] - sea2[(100 * 320 + 101) * 4]) < 0.003);
{
  const relook = rec.keepLand(painted.boxes, { ...rec.landOn(painted.boxes), look: 'chart' }, LATER, ctx.newId);
  ok('B5 a new look through today\'s tools keeps it', !!relook && relook.boxes.find((x) => x.id === 'meta').land.fine?.d === meta(painted).fine.d, relook && Object.keys(relook.boxes.find((x) => x.id === 'meta').land));
  const raised = rec.raiseLand(painted.boxes, 0.5, 0.5, 0.1, LATER);
  ok('B5 a land raised through today\'s tools drops it', !!raised && !raised.boxes.find((x) => x.id === 'meta').land.fine, raised && Object.keys(raised.boxes.find((x) => x.id === 'meta').land));
  const stale = { boxes: painted.boxes.map((x) => (x.id === 'meta' ? { ...x, land: { ...x.land, held: old.hold(land) } } : x)), strokes: [] };
  const woods = { boxes: painted.boxes.map((x) => (x.id === 'meta' ? { ...x, land: { ...x.land, cover: 'x' } } : x)), strokes: [] };
  const is = (b) => Math.abs(read(b).land[(10 * 320 + 10) * 4] - read(board()).land[(10 * 320 + 10) * 4]);
  ok('B5 and if an older copy left it beside a changed land or changed woods, it is not read', is(stale) < 1e-6 && read(woods).land[(100 * 320 + 101) * 4] !== read(painted).land[(100 * 320 + 101) * 4], [is(stale)]);
}

// ---- B6 ----
{
  const made = B.actOn(painted, { add: [{ is: 'place', sign: 'cave', name: 'Deep', x: 0.8, y: 0.5 }] }, ctx), made2 = B.actOn(made, { lines: [...read(made).lines, { kind: 'road', pts: [[0.3, 0.3], [0.5, 0.4], [0.7, 0.4]] }] }, ctx);
  const c = made2.boxes.find((x) => x.text === 'Deep'), s = placeSign(made2.boxes, c), road = made2.strokes[made2.strokes.length - 1];
  ok('B6 an older copy stands the new place and reads its name', !!s && s.name === 'Deep' && s.size === 'Cave', s);
  ok('B6 and draws the new road as a road, by points across the sheet', road.line === 'road' && road.points.length === 3 && near(road.points[0].x, 0.3 / A) && near(road.points[0].y, (1 - 0.3) / A), road);
  ok('B6 and reads the new land', old.read(meta(made2).held) !== null && !old.read(meta(made2).held).scene);
}

// ---- B7 and a blank map ----
{
  const stars = { boxes: [{ id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, land: { held: J({ v: 1, kind: 'stars' }), at: NOW } }], strokes: [] };
  ok('B7 a star chart keeps today\'s way', read(stars) === null);
  const blank = { boxes: [], strokes: [] }, q = read(blank), set = q && B.actOn(blank, { add: [{ is: 'place', sign: 'town', name: 'First', x: 0.5, y: 0.5 }] }, ctx);
  ok('B7 an empty Map Board opens with no land, and takes its first place with its kind', !!q && q.land === null && q.things.length === 0 && !!set && read(set).things[0]?.sign === 'town' && set.boxes.some((x) => x.cardKindDef?.name === 'Place'), q);
}
// ---- B8 how a place is drawn ----
{
  const b0 = { boxes: boxes(), strokes: strokes() }, raw = (d, id) => d.boxes.find((x) => x.id === id), FOUR = ['built', 'big', 'turn', 'roll'];
  const changed = B.actOn(b0, { edit: { id: 'p-city', built: 'desert', big: 1.2, turn: 30, roll: 2 } }, ctx), t = changed && by(read(changed), 'p-city');
  ok('B8 style, size, direction and layout are kept on the place and read back; its words and its Size line stay', !!t && t.built === 'desert' && t.big === 1.2 && t.turn === 30 && t.roll === 2 && raw(changed, 'p-city').text === raw(b0, 'p-city').text && same(raw(changed, 'p-city').fields, raw(b0, 'p-city').fields), t);
  const back = changed && changed.undo(changed, LATER);
  ok('B8 and one Undo takes all four off again', !!back && FOUR.every((k) => !(k in raw(back, 'p-city'))) && FOUR.every((k) => !(k in raw(b0, 'p-city'))), back && raw(back, 'p-city'));
  const one = B.actOn(b0, { add: [{ is: 'place', sign: 'town', name: 'Plain', built: 'medieval', big: 1, x: 0.5, y: 0.5 }] }, ctx), two = B.actOn(b0, { add: [{ is: 'place', sign: 'town', name: 'Sand', built: 'desert', x: 0.5, y: 0.5 }] }, ctx);
  const made = (d, name) => d?.boxes.find((x) => x.text === name);
  ok('B8 a new place keeps none of the four as the map draws it by itself, and the style she built it in', FOUR.every((k) => !(k in made(one, 'Plain'))) && made(two, 'Sand')?.built === 'desert', { one: made(one, 'Plain'), two: made(two, 'Sand') });
}
// ---- B9 what lies off the land (Fable, Dec 31): today's map had it in sight under the land, and the new one drew nothing of it and said nothing ----
{
  const b0 = { boxes: boxes(), strokes: strokes() }, raw = (d, id) => d.boxes.find((x) => x.id === id), off = B.offLand(b0.boxes, () => 'The Long Road');
  ok('B9 a Card under the land is named, and nothing of the Trash, of a Page kept off the canvas or of what stands on the land', off.some((o) => o.id === 'below') && !off.some((o) => ['gone', 'left-out', 'meta', 'def', 'p-city', 'plain', 'pin'].includes(o.id)), off);
  const put = B.actOn(b0, { bring: true }, ctx), back = put && put.undo(put, LATER);
  ok('B9 one press puts it on the map, in sight, with its words as they were; what stood there has not moved', !!put && !B.offLand(put.boxes).length && !!by(read(put), 'below') && raw(put, 'below').text === raw(b0, 'below').text && raw(put, 'p-city').x === raw(b0, 'p-city').x, put && raw(put, 'below'));
  ok('B9 and one Undo puts it back where it was', !!back && raw(back, 'below').x === raw(b0, 'below').x && raw(back, 'below').y === raw(b0, 'below').y && B.offLand(back.boxes).length === off.length, back && raw(back, 'below'));
  ok('B9 with nothing off the land it is no act', B.actOn(put, { bring: true }, ctx) === null);
}
// ---- B10 where a new Card goes (Fable, Dec 31): the Board's own way asked today's canvas, out of sight under the map, and could put it below the land ----
{
  const card = (id, x, y) => ({ id, kind: 'text', text: id, x, y, w: 0.18, h: 0.08, z: 1, updatedAt: '2026-04-01T00:00:00.000Z' }), FOOT = 0.625, on = (p) => p.x >= 0 && p.y >= 0 && p.x + 0.18 <= 1 && p.y + 0.08 <= FOOT, clear = (p, all) => all.every((b) => p.x >= b.x + b.w || p.x + 0.18 <= b.x || p.y >= b.y + b.h || p.y + 0.08 <= b.y);
  const mid = B.freeOnLand([], 0.18, 0.08, { x: 0.5, y: 0.3 }); ok('B10 on an empty map it stands in the middle of what she sees', Math.abs(mid.x + 0.09 - 0.5) < 1e-9 && Math.abs(mid.y + 0.04 - 0.3) < 1e-9, mid);
  const one = [card('a', mid.x, mid.y)], next = B.freeOnLand(one, 0.18, 0.08, { x: 0.5, y: 0.3 }); ok('B10 with a Card there it stands beside it, clear of it and near', on(next) && clear(next, one) && Math.hypot(next.x - mid.x, next.y - mid.y) < 0.24, next);
  const low = B.freeOnLand([], 0.18, 0.08, { x: 0.98, y: 0.62 }); ok('B10 looked for at the land\'s lower corner it still stands on the land', on(low), low);
  const full = []; for (let j = 0; j < 8; j += 1) for (let i = 0; i < 6; i += 1) full.push(card(`f${i}-${j}`, i * 0.17, j * 0.08)); const squeezed = B.freeOnLand(full, 0.18, 0.08, { x: 0.5, y: 0.3 }); ok('B10 on a full map it stands in the middle of what she sees, over the others', on(squeezed) && Math.abs(squeezed.x + 0.09 - 0.5) < 1e-9, squeezed);
}
{ const spoiled = board(); spoiled.boxes[2] = { ...spoiled.boxes[2], x: 0.21 }; ok('M1 the reading of the Board goes red when one place is moved', !same(seen(spoiled), seen(board()))); }
done();
