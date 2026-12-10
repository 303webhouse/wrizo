// CARD FIELDS, PROOF 1, EXPORT AND THE STORE (PRESETS-B; Fable, Dec 9, 7:53 pm), on today's live code, no product line. Shape A: a definition is a `connection` entry with no ends, carrying `cardKindDef`.
// The REAL persistence.ts and pageExport.ts, bundled with esbuild against a stand-in storage (the box-tombstones pattern). No browser.
//   E1  a Board's own export (every file it makes) is the same with a definition as without
//   E2  so is the Project's export, and Export Everything
//   E3  the same definition written as a text box DOES change them (the red: E1 and E2 can fail)
//   E4  exporting changes nothing stored
//   S1  no delete can reach it: asked to delete it with a Card, only the Card goes, and the Trash lists only the Card
//   S2  the Card restored, then deleted for good: the definition is untouched each time
//   S3  both Cards deleted: it is still a live entry (nothing it hangs from)
//   S4  the Board deleted and restored: it is there
//   S5  a pinned Page deleted for good (the one step that rewrites connections): it is untouched
//
// Run:  node apps/desktop/scripts/harness/card-fields-export-unit.mjs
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
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 600)}]` : ''}`); };
const J = (v) => JSON.stringify(v);

let nonce = 0;
async function load() {
  nonce += 1;
  const res = await build({
    stdin: { contents: `export const __nonce = ${nonce};\nexport * from './store/persistence';\nexport * from './store/boxTombstones';\nexport { exportPageFiles, exportBinderDocument, exportEverythingDocument } from './store/pageExport';`, resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
    plugins: [{ name: 'crlf', setup(b) { b.onLoad({ filter: /\.ts$/ }, (args) => ({ contents: fs.readFileSync(args.path, 'utf8').replace(/\r\n?/g, '\n'), loader: 'ts' })); } }],
  });
  const map = new Map();
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: () => null } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', search: '' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128' }, configurable: true, writable: true });
  globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear() };
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
}

const AT = '2026-04-01T00:00:00.000Z';
const META = { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, homeView: 'open', updatedAt: AT };
const LINE = { id: 'kind-person', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id: 'k1', name: 'Person', fields: [{ id: 'f1', name: 'Role', type: 'text' }] } };
const VALUES = { cardKind: 'k1', fields: { f1: 'Guild captain' } };
const card = (id, text, y, extra = {}) => ({ id, kind: 'text', x: 0.08, y, w: 0.28, h: 0.12, z: 1, text, updatedAt: AT, ...extra });
const TIE = { id: 'ab', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 2, connA: 'a', connB: 'b', updatedAt: AT };
const PLAIN = [card('a', 'Ser Odren', 0.08), card('b', 'Ilse Varro', 0.4), TIE, META];
const DEF = [card('a', 'Ser Odren', 0.08, VALUES), card('b', 'Ilse Varro', 0.4), TIE, META, LINE];
const MUTANT = [...PLAIN, { ...LINE, kind: 'text', x: 0.5, y: 0.6, w: 0.2, h: 0.1, text: 'Person definition' }];

async function world(boxes) {
  const m = await load();
  const project = m.createProject('Salt Crown', 'creative');
  m.createJournalPage({ id: 'board', text: 'People of Corrow', pageType: 'board', origin: null, source: null, createdAt: AT, projectId: project.id, boxes });
  return { m, project };
}
// the clock and the ids differ from one world to the next; nothing else should
const flat = (v) => J(v).replace(/\d{4}-\d\d-\d\d(T[\d:.]+Z)?/g, 'DATE');
const exportsOf = ({ m, project }) => ({ board: flat(m.exportPageFiles(m.getJournalEntry('board'))), project: flat(m.exportBinderDocument(m.getProject ? m.getProject(project.id) : project)), all: flat(m.exportEverythingDocument()) });

const wp = await world(PLAIN), plain = exportsOf(wp);
const wd = await world(DEF), before = J(wd.m.getJournalEntry('board').boxes), def = exportsOf(wd);
const mutant = exportsOf(await world(MUTANT));
ok('E1: a Board\'s own export is the same with a definition as without', plain.board.includes('Ser Odren') && plain.board === def.board, J({ plain: plain.board.slice(0, 200), def: def.board.slice(0, 200) }));
ok('E2: so is the Project\'s export, and Export Everything', plain.project.includes('Ser Odren') && plain.all.includes('Ser Odren') && plain.project === def.project && plain.all === def.all, J({ project: plain.project === def.project, all: plain.all === def.all }));
ok('E3: the same definition written as a text box DOES change them, so E1 and E2 can fail', mutant.board !== plain.board && mutant.project !== plain.project && mutant.all !== plain.all, J({ board: mutant.board !== plain.board, project: mutant.project !== plain.project, all: mutant.all !== plain.all }));
ok('E4: exporting changed nothing stored', J(wd.m.getJournalEntry('board').boxes) === before);

const { m } = await world(DEF);
const boxes = () => m.getJournalEntry('board').boxes;
const lineOf = () => J(boxes().filter((b) => b.cardKindDef));
const done = m.stashDeletedBoxes('board', ['a', LINE.id]);
const listed = m.getTrashedCards();
ok('S1: asked to delete it with a Card, only the Card goes, and the Trash lists only the Card', J(done) === J(['a']) && listed.length === 1 && listed[0].box.id === 'a' && lineOf() === J([LINE]), J({ done, listed: listed.map((x) => x.box.id) }));
m.restoreDeletedBox('board', 'a');
const restored = boxes().find((b) => b.id === 'a');
const kept = restored && !restored.deletedAt && J(restored.fields) === J(VALUES.fields) && lineOf() === J([LINE]);
m.stashDeletedBoxes('board', ['a']);
m.purgeDeletedBox('board', 'a');
ok('S2: restored (with its values), then deleted for good: the definition is untouched each time', kept && !!boxes().find((b) => b.id === 'a')?.purgedAt && lineOf() === J([LINE]), J({ kept, ids: boxes().map((b) => b.id) }));
m.stashDeletedBoxes('board', ['b']);
ok('S3: both Cards deleted: it is still a live entry', m.liveBoxes(boxes()).some((b) => b.id === LINE.id) && !m.liveBoxes(boxes()).some((b) => b.id === 'ab'), J(m.liveBoxes(boxes()).map((b) => b.id)));
m.softDeleteEntry('board');
m.restoreEntry('board');
ok('S4: the Board deleted and restored: it is there', !m.getJournalEntry('board')?.deletedAt && lineOf() === J([LINE]), J(boxes().map((b) => b.id)));
const w5 = await world([...DEF, { id: 'pin', kind: 'page-pin', x: 0.6, y: 0.1, w: 0.2, h: 0.1, z: 3, entryId: 'pinned', updatedAt: AT }, { id: 'ap', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 4, connA: 'a', connB: 'pin', updatedAt: AT }]);
w5.m.createJournalPage({ id: 'pinned', text: 'The harbour ledger', origin: 'loose', source: 'page', createdAt: AT });
w5.m.softDeleteEntry('pinned');
const purged = w5.m.purgeEntry('pinned');
const after = w5.m.getJournalEntry('board').boxes;
ok('S5: a pinned Page deleted for good (the one step that rewrites connections): it is untouched', purged && !!after.find((b) => b.id === 'pin')?.purgedAt && J(after.filter((b) => b.cardKindDef)) === J([LINE]), J({ purged, ids: after.map((b) => [b.id, !!b.purgedAt]) }));

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nCARD-FIELDS-EXPORT-UNIT VERIFY: PASS (${checks.length} checks)` : `\nCARD-FIELDS-EXPORT-UNIT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
