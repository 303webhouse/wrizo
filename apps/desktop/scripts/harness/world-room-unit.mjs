// THE WORLD ROOM'S READING, no screen (PRESETS-B; Fable, Dec 23, 10:24 am item 3; world-room-build-brief-dec23.md sections 1 and 2). Browserless: the real store/worldRoom.ts and worldRoomStore.ts, bundled
// with the app's own store and a stand-in for the browser's storage.
//   W1  which Board stands where: People, Map and Timeline by what each Board is, then her order; empty where she has none; the others that could stand there, for the panel's ▾
//   W2  whether a Project has a World at all
//   W3  People as rows: portrait, House and its crest, name, first words, tags; a deleted Card and a Card that is no person are not rows; a Card with no name is a row with no name
//   W4  the Timeline as rows in the one order Storyboard and Outline keep, never sorted
//   W5  one tag: which Cards in all three carry it
//   W6  what her first mark would make: which preset, what name, what the new Board starts with
//   W7  a Board in the Trash is not read; her Boards in the order they were made; a Project is byte for byte the same after a reading
//   W8  60 people, 60 events and 40 places are read in less than two yardsticks of plain string work timed beside it (the brief's 20 ms at a processor slowed four times)
//
// Run:  node apps/desktop/scripts/harness/world-room-unit.mjs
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
const WANT = 8;
if (!fs.existsSync(path.join(SRC, 'store', 'worldRoom.ts')) || !fs.existsSync(path.join(SRC, 'store', 'worldRoomStore.ts'))) {
  console.log('FAIL  src/store/worldRoom.ts and worldRoomStore.ts do not exist yet\n\nWORLD-ROOM-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}

// the browser, as far as the store asks for it
const map = new Map();
globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} };
globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: () => null } };
globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/' };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: false }, configurable: true, writable: true });
globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; } };
globalThis.fetch = async () => { throw new TypeError('offline'); };

const res = await build({
  stdin: { contents: "export * from './store/persistence';\nexport { createSet } from './store/place';\nexport * from './store/worldRoom';\nexport * from './store/worldRoomStore';", resolveDir: SRC, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
});
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const T = '2026-04-01T00:00:00.000Z';
const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text, updatedAt: T, ...extra });
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
const meta = (kind) => ({ id: `meta-${kind}`, kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: kind, updatedAt: T });
const PERSON = def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }, { id: 'house', name: 'House', type: 'link', to: 'house' }, { id: 'portrait', name: 'Portrait', type: 'link' }]);
const HOUSE = def('house', 'House', [{ id: 'crest', name: 'Crest', type: 'link' }]);
const PLACE = def('studio-place', 'Place', []);
const P = (id, text, extra = {}) => card(id, text, { cardKind: 'person', ...extra });
const dealt = (id, text, deck, extra = {}) => card(id, text, { deckStep: { deck, step: 'event' }, ...extra });
const board = (id, ...boxes) => ({ id, name: id, boxes });
const run = (label, fn) => { try { const [pass, detail] = fn(); ok(label, pass, detail); } catch (e) { ok(label, false, `threw: ${e && e.message}`); } };

run('W1: People, Map and Timeline by what each Board is, then her order; empty where she has none; the others for ▾', () => {
  const all = [board('notes', card('n', 'A note')), board('cast', PERSON, P('a', 'Ada')), board('old-map', meta('map'), PERSON, P('z', 'Zed')), board('Timeline'), board('cast-2', PERSON), board('events', dealt('e', 'Event (1)', 'timeline')), board('sketch', meta('map')), board('places', PLACE), board('story', meta('storyboard'))];
  const w = m.worldBoards(all, 'Timeline');
  const got = [w.people, w.map, w.timeline].map((s) => [s.board, s.others]);
  const none = m.worldBoards([board('notes', card('n', 'A note'))], 'Timeline');
  return [J(got) === J([['cast', ['cast-2']], ['old-map', ['sketch', 'places']], ['Timeline', ['events', 'story']]]) && J([none.people, none.map, none.timeline].map((s) => [s.board, s.others])) === J([[null, []], [null, []], [null, []]]), J(got)];
});
run('W2: a World: a Board of People, Places, Map or Timeline, or one from Worldbuilding; nothing else', () => {
  const has = (...b) => m.worldBoards(b, 'Timeline').has;
  const got = [has(board('a', card('n', 'x'))), has(board('a', meta('plan'), card('n', 'x')), board('b', meta('storyboard'))), has(board('a', PERSON)), has(board('a', PLACE)), has(board('a', meta('map'))), has(board('timeline')), has(board('a', dealt('c', 'Rules', 'worldbuilding'))), has(board('a', meta('world'))), has()];
  return [J(got) === J([false, false, true, true, true, true, true, true, false]), J(got)];
});
run('W3: People as rows', () => {
  const b = board('cast', PERSON, HOUSE, card('ph', 'face', { file: 'file-face' }), card('cr', 'crest', { file: 'file-crest' }),
    card('oake', 'Oake', { cardKind: 'house', fields: { crest: { e: 'cast', b: 'cr' } } }),
    P('m', 'Maren Oake\nHarbourmaster of Varn.\nCounts every hull. #harbour #Harbour #varn', { fields: { portrait: { e: 'cast', b: 'ph' }, house: { e: 'cast', b: 'oake' } } }),
    P('j', 'Jonah', { fields: { house: { e: 'cast', b: 'gone' } } }), P('x', 'Gone', { deletedAt: T }), card('n', 'A note about Jonah'), P('q', ''));
  const rows = m.peopleRows(b, [b]);
  const first = rows[0];
  return [J(rows.map((r) => [r.card, r.name])) === J([['m', 'Maren Oake'], ['j', 'Jonah'], ['q', '']]) && first.words === 'Harbourmaster of Varn. Counts every hull. #harbour #Harbour #varn' && J(first.tags) === J(['harbour', 'varn'])
    && first.picture === 'file-face' && J(first.house) === J({ name: 'Oake', crest: 'file-crest' }) && !rows[1].house && !rows[1].picture, J(rows)];
});
run('W4: the Timeline in the order Storyboard and Outline keep, never sorted', () => {
  const b = board('t', dealt('c', 'The flood\n1902', 'timeline', { seq: 2 }), dealt('a', 'The founding', 'timeline', { seq: 0 }), card('b', 'The war #war', { seq: 1 }), card('x', 'gone', { seq: 3, deletedAt: T }), card('i', '', { kind: 'ink', strokes: [] }));
  const rows = m.timelineRows(b, [b]);
  const plain = m.timelineRows(board('u', card('2', 'Zeta'), card('1', 'Alpha')), []);
  return [J(rows.map((r) => [r.card, r.name, r.words])) === J([['a', 'The founding', ''], ['b', 'The war #war', ''], ['c', 'The flood', '1902']]) && J(rows[1].tags) === J(['war']) && J(plain.map((r) => r.card)) === J(['2', '1']), J(rows.map((r) => r.card))];
});
run('W5: one tag, the Cards of all three that carry it', () => {
  const all = [board('cast', PERSON, P('a', 'Ada #Salt'), P('b', 'Bree')), board('chart', meta('map'), card('h', 'Harbour\n#salt'), card('k', 'salt, but no tag')), board('timeline', card('e', 'The strike #salt-tax'), card('f', 'The flood #salt'))];
  const w = m.worldBoards(all, 'Timeline');
  const got = m.carrying('#SALT', w, all);
  return [J(got) === J({ people: ['a'], map: ['h'], timeline: ['f'] }), J(got)];
});
run('W6: what her first mark would make; reading makes none', () => {
  const say = (k) => k;
  const made = ['people', 'map', 'timeline'].map((s) => { const f = m.firstMark(s); return [f.preset, f.nameTerm, f.boxes(say, T, () => 'id-1')]; });
  const w = (f) => m.worldBoards([{ id: 'new', name: f[1], boxes: f[2] }], 'guideProjBoardTimeline');   // each new Board under its own name
  // SUCCESSOR (PRESETS-B, Dec 23: the Event Card. A Timeline Board made from today on has the Event kind). The former line, verbatim:
  //>return [J(made.map((x) => x.slice(0, 2))) === J([['people-and-houses', 'guideProjBoardTtPeople'], ['map', 'boardKindMap'], ['timeline', 'guideProjBoardTimeline']]) && w(made[0]).people.board === 'new' && w(made[1]).map.board === 'new' && made[2][2].length === 0 && w(made[2]).timeline.board === 'new', J(made.map((x) => x.slice(0, 2)))];
  return [J(made.map((x) => x.slice(0, 2))) === J([['people-and-houses', 'guideProjBoardTtPeople'], ['map', 'boardKindMap'], ['timeline', 'guideProjBoardTimeline']]) && w(made[0]).people.board === 'new' && w(made[1]).map.board === 'new' && made[2][2].length === 1 && made[2][2][0].cardKindDef?.id === 'event' && w(made[2]).timeline.board === 'new', J(made.map((x) => x.slice(0, 2)))];
});

const drawer = m.createDrawer('The Salt Road');
const set = m.createSet(drawer.id, 'The Bible');
const made = (name, at, boxes) => m.createJournalPage({ pageType: 'board', projectId: set.id, origin: 'project', source: 'page', createdAt: at, text: name, boxes });
m.createJournalPage({ projectId: set.id, origin: 'project', source: 'page', text: 'A page', createdAt: T });
const trashed = made('Old Cast', '2026-04-02T00:00:00.000Z', [PERSON, P('o', 'Old')]);
m.saveJournalEntry({ ...m.getJournalEntry(trashed.id), deletedAt: T });
const later = made('Cast Two', '2026-04-05T00:00:00.000Z', [PERSON, P('b', 'Bree')]);
const cast = made('Cast', '2026-04-03T00:00:00.000Z', [PERSON, P('a', 'Ada')]);
const chart = made('Chart', '2026-04-04T00:00:00.000Z', [meta('map')]);
const events = made('Timeline', '2026-04-06T00:00:00.000Z', [card('e', 'The strike')]);
m.flushNow();
run('W7: the Trash is not read, her order is the order made, and nothing is written', () => {
  const before = J([...map.entries()].sort());
  const got = m.worldOf(drawer.id, { timeline: 'Timeline', untitled: 'Untitled Board' });
  m.peopleRows(got.boards.find((b) => b.id === got.room.people.board), got.boards); m.carrying('salt', got.room, got.boards);
  m.flushNow();
  const after = J([...map.entries()].sort());
  const shape = [got.boards.map((b) => b.name), got.room.people.board === cast.id, J(got.room.people.others) === J([later.id]), got.room.map.board === chart.id, got.room.timeline.board === events.id, m.worldOf('no-such-project', { timeline: 'Timeline', untitled: 'u' }).room.has];
  return [J(shape) === J([['Cast', 'Chart', 'Cast Two', 'Timeline'], true, true, true, true, false]) && before === after, J([shape, before === after])];
});
run('W8: 60 people, 60 events, 40 places', () => {
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const all = [board('cast', PERSON, HOUSE, card('oake', 'Oake', { cardKind: 'house' }), ...many(60, (i) => P(`p${i}`, `Person ${i}\nWords about them #tag${i % 7}`, { fields: { house: { e: 'cast', b: 'oake' } } }))),
    board('chart', meta('map'), PLACE, ...many(40, (i) => card(`q${i}`, `Quay ${i}\n#tag${i % 7}`, { cardKind: 'studio-place' }))), board('timeline', ...many(60, (i) => card(`e${i}`, `Event ${i}\nIt happened. #tag${i % 7}`, { seq: i })))];
  // SUCCESSOR (Fable, Dec 23, 11:30 am: a stopwatch read 8.5 ms with other checks running; measure against a yardstick timed in the same breath). The former lines, verbatim:
  //>const times = [];
  //>for (let k = 0; k < 9; k += 1) {
  //>const from = performance.now();
  //>const w = m.worldBoards(all, 'Timeline');
  //>m.peopleRows(all[0], all); m.timelineRows(all[2], all); m.carrying('tag3', w, all);
  //>times.push(performance.now() - from);
  //>}
  //>const mid = times.sort((a, b) => a - b)[4];
  //>return [mid < 5, `middle ${mid.toFixed(1)} ms`];
  // the yardstick: plain string work of the same sort, timed turn and turn about with the reading, so a busy or slow machine slows both
  const yard = () => { let n = 0; for (let i = 0; i < 20000; i += 1) n += `Person ${i}\nWords about them #tag${i % 7}`.split('\n').map((x) => x.trim().toLowerCase()).join(' ').length; return n; };
  const times = [], yards = [];
  for (let k = 0; k < 9; k += 1) {
    let from = performance.now();
    const w = m.worldBoards(all, 'Timeline');
    m.peopleRows(all[0], all); m.timelineRows(all[2], all); m.carrying('tag3', w, all);
    times.push(performance.now() - from);
    from = performance.now(); yard(); yards.push(performance.now() - from);
  }
  const mid = times.sort((a, b) => a - b)[4], measure = yards.sort((a, b) => a - b)[4];
  // SUCCESSOR (Fable, Dec 23, 2:40 pm: red once at 6.9 ms against 6.0 with other checks running; "a real slowdown is ten times, not a tenth"). The former line, verbatim:
  //>return [mid < measure, `reading ${mid.toFixed(1)} ms, yardstick ${measure.toFixed(1)} ms`];
  return [mid < 2 * measure, `reading ${mid.toFixed(1)} ms, yardstick ${measure.toFixed(1)} ms`];
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nWORLD-ROOM-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
