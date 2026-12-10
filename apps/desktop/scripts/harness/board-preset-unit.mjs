// BOARD PRESETS, THE SHAPE (PRESETS-B; Fable, Dec 10, 11:30 am: GO on the nine lines; a Card's first line is kept only where she ticks it, all unticked to start). Browserless: the real
// store/boardPreset.ts bundled with esbuild.
//   B1  unticked: not one word of any Card is in the shape; no field value, picture, drawing, placed Page, link line, tag or id of hers
//   B2  ticked: that Card's first line, and only the first line, and only that Card's
//   B3  kept: the kind of Board, its opening view and canvas, lane names, each Card's place, size, colour, lane, order and level, the question under it
//   B4  kept: the kinds of Card the Board's Cards can be, with their shown fields' names, types and what a link points to; a Card keeps which kind it is
//   B5  a ported Card, a Card in the Trash, a placed Page and a drawing are not Cards of the preset
//   B6  the list for "What It Will Make": every Card's first line, in the Board's own order, with its lane and level
//   B7  a Board made from it: new ids everywhere, the same shape, titles only where kept, nothing pointing back; making it twice gives two separate Boards
//   B8  reading and making write nothing to what they were given
//   M1, M2  two mutants of the real file are caught
//
// Run:  node apps/desktop/scripts/harness/board-preset-unit.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const J = (v) => JSON.stringify(v);

if (!fs.existsSync(path.join(SRC, 'store', 'boardPreset.ts'))) {
  console.log('FAIL  src/store/boardPreset.ts does not exist yet\n\nBOARD-PRESET-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
// `mutant`: [as written, as broken] in boardPreset.ts, to show a check can fail
async function load(mutant) {
  const plugins = mutant ? [{ name: 'mutant', setup(b) { b.onLoad({ filter: /boardPreset\.ts$/ }, (a) => {
    const was = fs.readFileSync(a.path, 'utf8');
    if (!was.includes(mutant[0])) throw new Error(`the mutant found nothing: ${mutant[0]}`);
    return { contents: was.replace(mutant[0], mutant[1]), loader: 'ts' };
  }); } }] : [];
  const res = await build({
    stdin: { contents: "export * from './store/boardPreset';", resolveDir: SRC, loader: 'ts' }, plugins,
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
  });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
}
const m = await load();

const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.2, w: 0.3, h: 0.12, z: 1, text, updatedAt: AT, ...extra });
const none = (id, kind, extra = {}) => ({ id, kind, x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, ...extra });
const BOXES = [
  card('c-odren', 'Odrenword\nbodyword #tagword', { color: 'b', laneId: 'lane-1', seq: 1, prompt: 'Who keeps the gate?', cardKind: 'k-person', fields: { 'f-role': 'valueword', 'f-home': { e: 'board-xyz', b: 'c-corrow' } } }),
  card('c-child', 'Childword', { x: 0.5, laneId: 'lane-1', seq: 2, parentId: 'c-odren', planHint: 'What does it cost?' }),
  card('c-corrow', 'Corrowword', { y: 0.6, laneId: 'lane-2', seq: 3, cardKind: 'k-place', file: 'file:pictureword' }),
  card('c-ported', 'portedword', { sourceEntryId: 'page-xyz', seq: 4 }),
  card('c-binned', 'binnedword', { deletedAt: AT }),
  none('c-sheet', 'ink', { sheet: 'page', strokes: [{ points: [{ x: 0, y: 0 }] }] }),
  none('c-pin', 'page-pin', { entryId: 'page-xyz' }),
  none('c-line', 'connection', { connA: 'c-odren', connB: 'c-corrow' }),
  none('meta', 'board-meta', { boardKind: 'storyboard', homeView: 'storyboard', canvasW: 1600, canvasH: 1000, lanes: [{ id: 'lane-1', title: 'Act One' }, { id: 'lane-2', title: 'Act Two' }] }),
  none('kind-k-person', 'connection', { cardKindDef: { id: 'k-person', name: 'Person', fields: [{ id: 'f-role', name: 'Role', type: 'text' }, { id: 'f-old', name: 'Gonefield', type: 'text', hidden: true }, { id: 'f-home', name: 'Home', type: 'link', to: 'k-place' }, { id: 'f-notes', name: 'Notes', type: 'link', to: 'page' }] } }),
  none('kind-k-place', 'connection', { cardKindDef: { id: 'k-place', name: 'Place', fields: [] } }),
];
const before = J(BOXES);
const WORDS = ['Odrenword', 'bodyword', 'tagword', 'valueword', 'Childword', 'Corrowword', 'pictureword', 'portedword', 'binnedword', 'Gonefield'];
const IDS = ['c-odren', 'c-child', 'c-corrow', 'c-ported', 'c-pin', 'c-line', 'k-person', 'k-place', 'f-role', 'f-home', 'lane-1', 'lane-2', 'board-xyz', 'page-xyz', 'meta'];

const bare = m.shapeFromBoard(BOXES, new Set());
const text = J(bare);
ok('B1: unticked: no word of any Card, no value, picture, drawing, placed Page, line or id of hers', WORDS.every((w) => !text.includes(w)) && IDS.every((i) => !text.includes(`"${i}"`)) && !/strokes|entryId|connA|file:/.test(text), J({ words: WORDS.filter((w) => text.includes(w)), ids: IDS.filter((i) => text.includes(`"${i}"`)) }));

const one = m.shapeFromBoard(BOXES, new Set(['c-odren']));
ok('B2: ticked: that Card\'s first line only', one.cards.filter((c) => c.title).length === 1 && one.cards[0].title === 'Odrenword' && !J(one).includes('bodyword') && !J(one).includes('Childword'), J(one.cards));

ok('B3: the kind of Board, view, canvas, lane names; each Card\'s place, size, colour, lane, order, level and question',
  bare.boardKind === 'storyboard' && bare.view === 'storyboard' && J(bare.canvas) === J({ w: 1600, h: 1000 }) && J(bare.lanes) === J(['Act One', 'Act Two']) && bare.cards.length === 3
  && J(bare.cards[0]) === J({ x: 0.1, y: 0.2, w: 0.3, h: 0.12, colour: 'b', ask: 'Who keeps the gate?', lane: 0, seq: 1, kind: 0 })
  && J(bare.cards[1]) === J({ x: 0.5, y: 0.2, w: 0.3, h: 0.12, hint: 'What does it cost?', lane: 0, seq: 2, parent: 0 })
  && J(bare.cards[2]) === J({ x: 0.1, y: 0.6, w: 0.3, h: 0.12, lane: 1, seq: 3, kind: 1 }), J(bare));

ok('B4: the kinds of Card, their shown fields, types and link targets', J(bare.kinds) === J([{ name: 'Person', fields: [{ name: 'Role', type: 'text' }, { name: 'Home', type: 'link', to: 1 }, { name: 'Notes', type: 'link', to: 'page' }] }, { name: 'Place', fields: [] }]), J(bare.kinds));

ok('B5: a ported Card, a Card in the Trash, a placed Page and a drawing are not in it', bare.cards.length === 3 && !text.includes('portedword'), J(bare.cards.length));

const lines = m.cardLines(BOXES);
ok('B6: every Card\'s first line in the Board\'s order, with its lane and level', J(lines) === J([{ id: 'c-odren', title: 'Odrenword', lane: 'Act One', level: 0, colour: 'b' }, { id: 'c-child', title: 'Childword', lane: 'Act One', level: 1 }, { id: 'c-corrow', title: 'Corrowword', lane: 'Act Two', level: 0 }]), J(lines));

let n = 0;
const newId = () => `new-${n += 1}`;
const made = m.boardFromShape(one, newId, '2026-12-10T00:00:00.000Z');
const again = m.boardFromShape(one, newId, '2026-12-10T00:00:00.000Z');
const meta = made.find((b) => b.kind === 'board-meta');
const cards = made.filter((b) => b.kind === 'text');
const defs = made.filter((b) => b.cardKindDef);
const person = defs.find((b) => b.cardKindDef.name === 'Person')?.cardKindDef;
const place = defs.find((b) => b.cardKindDef.name === 'Place')?.cardKindDef;
const allIds = [...made, ...again].map((b) => b.id);
ok('B7: a Board made from it: new ids, the same shape, titles only where kept, nothing pointing back; twice makes two',
  new Set(allIds).size === allIds.length && IDS.every((i) => !J(made).includes(`"${i}"`)) && !!meta && meta.boardKind === 'storyboard' && meta.homeView === 'storyboard' && meta.canvasW === 1600 && J(meta.lanes.map((l) => l.title)) === J(['Act One', 'Act Two'])
  && cards.length === 3 && cards[0].text === 'Odrenword' && cards[1].text === '' && cards[0].prompt === 'Who keeps the gate?' && cards[1].planHint === 'What does it cost?' && cards[0].color === 'b' && cards[0].laneId === meta.lanes[0].id && cards[2].laneId === meta.lanes[1].id
  && cards[1].parentId === cards[0].id && cards[0].seq === 1 && !!person && !!place && cards[0].cardKind === person.id && cards[2].cardKind === place.id && person.fields[1].to === place.id && person.fields[2].to === 'page' && defs.every((d) => d.kind === 'connection' && !d.connA && !d.connB) && cards.every((c) => !c.fields && c.updatedAt),
  J({ meta, cards, defs: defs.map((d) => d.cardKindDef) }));

ok('B8: nothing given was changed', J(BOXES) === before);

const leaky = await load(["const title = ticked.has(card.id) ? firstLine(card.text) : '';", 'const title = firstLine(card.text);']);
ok('M1 the mutant (a first line kept without a tick) is caught by B1 (LANDED)', J(leaky.shapeFromBoard(BOXES, new Set())).includes('Odrenword'));
const greedy = await load(['b.kind === 'text' && !b.sourceEntryId && !b.talk', "b.kind === 'text'"]);
ok('M2 the mutant (every text box is a Card of the preset) is caught by B5 (LANDED)', greedy.shapeFromBoard(BOXES, new Set()).cards.length === 4);

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nBOARD-PRESET-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
