// THE TABLE OF A BOARD'S CARDS, THE READING (PRESETS-B; Fable, Dec 10, 7:31 am: GO on the twelve lines; mockup G22b). Browserless: the real store/cardTable.ts bundled with esbuild.
//   T1  a Board with one kind opens with it chosen; with two, none; sorted by name, no filters
//   T2  no kind chosen: columns Name and Kind; one row for every live text Card, and for nothing else
//   T3  a kind chosen: its shown fields in their order; only its Cards; the total still counts every text Card
//   T4  sort: by a column, both ways round; numbers inside words count as numbers; a link by its target's name; an empty cell is last either way
//   T5  filters: a field and a value; two of them both hold; the values offered are those found, once each; a field already filtered is not offered; with no kind chosen the offer is Kind
//   T6  Cards the Board's own filter holds back are left out, and the total does not change
//   T7  a kind the Board no longer has reads as none; a sort or filter on a column that is not shown is not applied
//   T8  reading writes nothing
//
// Run:  node apps/desktop/scripts/harness/card-table-unit.mjs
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
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 700)}]` : ''}`); };
const J = (v) => JSON.stringify(v);

if (!fs.existsSync(path.join(SRC, 'store', 'cardTable.ts'))) {
  console.log('FAIL  src/store/cardTable.ts does not exist yet\n\nCARD-TABLE-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
const res = await build({
  stdin: { contents: "export * from './store/cardTable';", resolveDir: SRC, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
});
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const AT = '2026-04-01T00:00:00.000Z';
const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.12, z: 1, text, updatedAt: AT, ...extra });
const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
const PERSON = def('p', 'Person', [{ id: 'role', name: 'Role', type: 'text' }, { id: 'old', name: 'Old', type: 'text', hidden: true }, { id: 'home', name: 'Home', type: 'link', to: 'pl' }]);
const PLACE = def('pl', 'Place', []);
const BASE = [
  card('odren', 'Ser Odren', { cardKind: 'p', fields: { role: 'Captain 10', home: { e: 'B', b: 'greyholm' }, old: 'x' } }),
  card('ilse', 'Ilse Varro', { cardKind: 'p', fields: { role: 'Captain 9', home: { e: 'B', b: 'corrow' } } }),
  card('anon', 'A stranger', { cardKind: 'p' }),
  card('brea', 'Brea', { cardKind: 'p', fields: { role: 'Cook', home: { e: 'B', b: 'greyholm' } } }),
  card('greyholm', 'Greyholm', { cardKind: 'pl' }),
  card('corrow', 'Corrow', { cardKind: 'pl' }),
  card('loose', 'A loose thought'),
  card('binned', 'In the Trash', { deletedAt: AT }),
  { id: 'sheet', kind: 'ink', x: 0, y: 0, w: 0.2, h: 0.2, z: 1, updatedAt: AT },
  { id: 'pin', kind: 'page-pin', x: 0, y: 0, w: 0.2, h: 0.2, z: 1, updatedAt: AT },
  { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT },
  PERSON, PLACE,
];
const NAMES = { greyholm: 'Greyholm', corrow: 'Corrow' };
const opts = (extra = {}) => ({ nameOf: (c) => c.text, link: (v) => ({ name: NAMES[v.b] ?? '—', gone: !NAMES[v.b] }), kindWord: 'Kind', ...extra });
const read = (view, extra) => m.tableOf(BASE, view, opts(extra));
const ids = (t) => t.rows.map((r) => r.id).join();
const cols = (t) => t.columns.map((c) => c.name ?? c.id).join();
const view = (kind, col = 'name', down = false, filters = []) => ({ kind, sort: { col, down }, filters });
const before = J(BASE);

const one = m.startView([card('a', 'x'), PERSON]);
const two = m.startView(BASE);
ok('T1: one kind opens chosen, two open with none; by name, no filters', J(one) === J(view('p')) && J(two) === J(view(null)), J({ one, two }));

const plain = read(view(null));
ok('T2: no kind chosen: Name and Kind, one row for every live text Card and nothing else', cols(plain) === 'name,kind' && ids(plain) === 'loose,anon,brea,corrow,greyholm,ilse,odren' && plain.total === 7
  && plain.rows.find((r) => r.id === 'corrow').cells[1].text === 'Place' && plain.rows.find((r) => r.id === 'loose').cells[1] === null, J({ cols: cols(plain), ids: ids(plain), total: plain.total }));

const people = read(view('p'));
ok('T3: a kind chosen: its shown fields in their order, only its Cards, the total counts every text Card', cols(people) === 'name,kind,Role,Home' && ids(people) === 'anon,brea,ilse,odren' && people.total === 7 && people.kind.name === 'Person'
  && people.rows[3].cells[2].text === 'Captain 10' && people.rows[3].cells[3].text === 'Greyholm' && J(people.rows[3].cells[3].link) === J({ e: 'B', b: 'greyholm' }), J({ cols: cols(people), ids: ids(people), last: people.rows[3] }));

const up = ids(read(view('p', 'role'))), down = ids(read(view('p', 'role', true))), home = ids(read(view('p', 'home'))), homeDown = ids(read(view('p', 'home', true)));
ok('T4: sorted by a column both ways, 9 before 10, a link by its target\'s name, empty last either way', up === 'ilse,odren,brea,anon' && down === 'brea,odren,ilse,anon' && home === 'ilse,brea,odren,anon' && homeDown === 'brea,odren,ilse,anon', J({ up, down, home, homeDown }));

const atHome = { col: 'home', key: people.choices.find((c) => c.col === 'home').values.find((v) => v.label === 'Greyholm').key };
const filtered = read(view('p', 'name', false, [atHome]));
const both = read(view('p', 'name', false, [atHome, { col: 'role', key: 'Cook' }]));
const offer = (t) => t.choices.map((c) => `${c.name ?? c.col}:${c.values.map((v) => v.label).join('/')}`).join();
ok('T5: a field and a value; two both hold; the values found, once each; a filtered field is not offered; with no kind the offer is Kind',
  ids(filtered) === 'brea,odren' && ids(both) === 'brea' && offer(people) === 'Role:Captain 9/Captain 10/Cook,Home:Corrow/Greyholm' && offer(filtered) === 'Role:Captain 10/Cook' && offer(plain) === 'kind:Person/Place'
  && J(filtered.filters) === J([{ col: 'home', key: atHome.key, field: 'Home', value: 'Greyholm' }]), J({ filtered: ids(filtered), both: ids(both), people: offer(people), after: offer(filtered), plain: offer(plain), chips: filtered.filters }));

const held = read(view('p'), { hidden: new Set(['brea', 'greyholm']) });
ok('T6: Cards the Board\'s own filter holds back are left out; the total stays', ids(held) === 'anon,ilse,odren' && held.total === 7, J({ ids: ids(held), total: held.total }));

const stale = read(view('gone', 'role', false, [{ col: 'role', key: 'Cook' }]));
const offCol = read(view(null, 'home', true, [atHome]));
ok('T7: a kind the Board no longer has reads as none; a sort or filter on a column not shown is not applied',
  stale.kind === null && cols(stale) === 'name,kind' && stale.rows.length === 7 && stale.sort.col === 'name' && stale.filters.length === 0 && offCol.sort.col === 'name' && offCol.filters.length === 0 && offCol.rows.length === 7,
  J({ stale: [stale.kind, ids(stale), stale.sort, stale.filters], offCol: [offCol.sort, offCol.filters] }));

ok('T8: reading writes nothing', J(BASE) === before);

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nCARD-TABLE-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
