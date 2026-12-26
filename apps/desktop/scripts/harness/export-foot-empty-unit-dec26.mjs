// THE COUNT AT HER PAGE'S FOOT LEAVES THE EMPTY SECTIONS OUT (EXPORT; Fable, Dec 26, 12:17 pm: "a novelist with one chapter written reads 'Page 8 of 14' while her PDF has 9 ... the foot counts what goes out: a Section
// with nothing in it has no page, except the one she is standing in ... A Contents lists the same ones"). BROWSERLESS; her Sections are made with the store's own functions, never written raw.
//   FE1  in the count, a Section with nothing in it takes no page; written, drawn, a picture, a heading over written ones and a named Doc's Title Page keep theirs, and so does the one she is standing in
//   FE2  a Contents in the count lists what the count has, the one she is in with them; with nothing to list it takes none, unless she is in it
//   FE3  in What Goes Out such a Contents stays home
//   FE4  the phone's Contents lists the same ones
//   FE5  an Index with no entry takes no page; with one it keeps it, as What Goes Out has it
//   FE0  mutant: with nothing left out, FE1 is red
// Run: node scripts/harness/export-foot-empty-unit-dec26.mjs   (from apps/desktop)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const DESKTOP = join(here, '..', '..');
const SRC = join(DESKTOP, 'src');
const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => { store.set(k, String(v)); }, removeItem: (k) => { store.delete(k); }, clear: () => store.clear(), key: (i) => [...store.keys()][i] ?? null, get length() { return store.size; } };
// (the page's own globals, as far as these modules touch them while they load)
globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, setTimeout, clearTimeout, matchMedia: () => ({ matches: false, addEventListener() {} }) };
globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => null, createElement: () => ({ style: {}, setAttribute() {}, appendChild() {}, remove() {}, getContext: () => null }), body: { appendChild() {} }, documentElement: { getAttribute: () => null } };
globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/', search: '' };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128', onLine: true }, configurable: true, writable: true });
// Vite's own imports, stood in for: a worker, a file's address, a font's sheet
const files = { name: 'files', setup(b) {
  b.onResolve({ filter: /\?worker/ }, (a) => ({ path: a.path, namespace: 'worker' })); b.onLoad({ filter: /.*/, namespace: 'worker' }, () => ({ contents: 'export default class {}', loader: 'js' }));
  b.onResolve({ filter: /\?url$/ }, (a) => ({ path: a.path, namespace: 'url' })); b.onLoad({ filter: /.*/, namespace: 'url' }, () => ({ contents: 'export default ""', loader: 'js' }));
  b.onResolve({ filter: /^@fontsource.*\.css$/ }, (a) => ({ path: a.path, namespace: 'css' })); b.onLoad({ filter: /.*/, namespace: 'css' }, () => ({ contents: '', loader: 'js' }));
} };

const ENTRY = "export * as P from './store/persistence'; export { footParts } from './reorg/footHome'; export { publicationFacts } from './reorg/publishing'; export { stayHome } from './reorg/beforeExportRules'; export { phonePage } from './mobile/phonePage'; export { docRun } from './store/pageMeasure'; export { holds } from './components/usePageBreaks'; export { addWord } from './reorg/indexActs';";
const load = async (mutate) => {
  const plugins = mutate ? [files, { name: 'mutant', setup(b) { b.onLoad({ filter: mutate.file }, (a) => { const t = readFileSync(a.path, 'utf8'); if (!t.includes(mutate.find)) throw new Error('mutant text not found: ' + mutate.find); return { contents: t.replace(mutate.find, mutate.to), loader: 'ts' }; }); } }] : [files];
  const r = await build({ stdin: { contents: ENTRY, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', jsx: 'automatic', loader: { '.css': 'empty', '.woff': 'empty', '.woff2': 'empty', '.svg': 'empty', '.png': 'empty', '.ttf': 'empty' }, define: { 'import.meta.env': '{}' }, plugins });
  return import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
};

const J = JSON.stringify, EXPECTED = 6;
let failed = 0, total = 0;
const ok = (name, pass, detail) => { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail === undefined || pass ? '' : '  ' + J(detail).slice(0, 900)}`); };

// a Doc of hers: [key, name, text, level, more]; the count's own list of its Sections is read back from store/pageMeasure.ts docRun, as the foot reads it
let k = 0;
const doc = (P, title, rows) => {
  const set = P.createProject(title, 'creative'), ids = {};
  rows.forEach(([key, name, text, level = 0, more = {}], i) => {
    const id = `fe-${++k}-${key}`;
    P.createJournalPage({ id, text, projectId: set.id, orderIndex: i, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' });
    P.patchJournalEntry(id, text, { pageSettings: { name, level, ...(more.template ? { template: more.template } : {}) }, ...(more.strokes ? { strokes: more.strokes } : {}) });
    ids[key] = id;
  });
  return { ids, set };
};
const STROKES = [{ points: [{ x: 0.1, y: 0.2, p: 0.5 }, { x: 0.6, y: 0.3, p: 0.5 }] }];
const BOOK = [
  ['title', 'Title Page', '', 0, { template: 'title' }], ['toc', 'Table of Contents', ''], ['one', 'Chapter 1', 'The tide came in under the door.'], ['two', 'Chapter 2', ''],
  ['drawn', 'Sketches', '', 0, { strokes: STROKES }], ['plate', 'Plates', '![](file:fepl00000001){w=400 h=300}'], ['part', 'Part Two', ''], ['scene', 'The Stairs', 'Maren counted the hulls.', 1],
  ['rule', 'Interlude', '* * *'], ['cited', 'Works Cited', ''],
];
const keys = (ids) => (list) => list.map((id) => Object.keys(ids).find((key) => ids[key] === id) ?? id);
// the count's list as her foot takes it, standing in `standing`; a Section holds a page as components/usePageBreaks.ts holds() asks it
const run = (V, made, standing) => { const r = V.docRun(made.ids[standing]); const at = r.parts.findIndex((p) => p.id === made.ids[standing]); return { at, out: V.footParts(r.parts, at, r.title !== null) }; };
const takes = (V, p) => V.holds(p, p.text);
const counted = (V, made, standing) => {
  const { at, out } = run(V, made, standing);
  return { gone: keys(made.ids)(out.filter((p, i) => !takes(V, p) && i !== at).map((p) => p.id)), toc: out.find((p) => p.id === made.ids.toc)?.text ?? null };
};

try {
  const V = await load();
  const book = doc(V.P, 'Tide Report', BOOK);
  // the windows' own rule is the measure: what it leaves home, the count leaves out, but for the one she is in
  const home = keys(book.ids)(V.stayHome(V.publicationFacts(book.ids.one)));
  const one = counted(V, book, 'one'), two = counted(V, book, 'two');
  const agrees = (got) => J(got.gone) === J(home);
  ok('FE1 the empty Sections take no page; written, drawn, a picture, a heading over written ones and the Title Page keep theirs, and the one she is in',
    agrees(one) && ['two', 'cited'].every((key) => home.includes(key)) && ['title', 'toc', 'one', 'drawn', 'plate', 'part', 'scene'].every((key) => !home.includes(key)) && J(two.gone) === J(home.filter((key) => key !== 'two')), { home, one, two });

  const want = BOOK.slice(2).filter(([key]) => !home.includes(key)).map(([, name]) => name);
  const bare = doc(V.P, 'Low Tide', [['toc', 'Table of Contents', ''], ['one', 'Chapter 1', ''], ['two', 'Chapter 2', ''], ['notes', 'Notes', 'What was said at the wall.']]);
  const empty = doc(V.P, 'Still Water', [['front', 'Preface', 'Before it all.'], ['toc', 'Table of Contents', ''], ['one', 'Chapter 1', ''], ['two', 'Chapter 2', '']]);
  const away = run(V, empty, 'front').out.map((p) => takes(V, p)), there = run(V, empty, 'toc').out.map((p) => takes(V, p)), some = counted(V, bare, 'notes'), inIt = counted(V, empty, 'one');
  ok('FE2 the Contents lists what the count has, the one she is in with them; with nothing to list it takes none, unless she is in it',
    one.toc === want.join('\n') && want.includes('The Stairs') && !want.includes('Chapter 2') && some.toc === 'Notes' && J(away) === J([true, false, false, false]) && J(there) === J([true, true, false, false]) && inIt.toc === 'Chapter 1',
    { listed: one.toc, want, some, away, there, inIt });

  const facts = V.publicationFacts(empty.ids.front), full = V.publicationFacts(bare.ids.notes);
  ok('FE3 in What Goes Out a Contents with nothing to list stays home; one that has something does not', facts.find((p) => p.id === empty.ids.toc)?.empty === true && full.find((p) => p.id === bare.ids.toc)?.empty === false,
    { empty: facts.map((p) => [p.heading, p.empty]), full: full.map((p) => [p.heading, p.empty]) });

  const ids = BOOK.map(([key]) => book.ids[key]);
  const phone = V.phonePage(book.ids.toc, ids.slice(0, 1), ids.slice(2)).replace(/<\/li>/g, '\n').replace(/<[^>]+>/g, '').trim().split('\n');
  ok('FE4 the phone\'s Contents lists the same ones', J(phone) === J(want), { phone, want });

  const ix = doc(V.P, 'Long Tide', [['one', 'Chapter 1', 'The tide came in.'], ['index', 'Index', '']]);
  const indexEmpty = () => V.publicationFacts(ix.ids.one).find((p) => p.id === ix.ids.index)?.empty;
  const before = [counted(V, ix, 'one').gone, indexEmpty()];
  V.addWord(ix.set.id, 'tide');
  const after = [counted(V, ix, 'one').gone, indexEmpty()];
  ok('FE5 an Index with no entry takes no page; with one it keeps it, as What Goes Out has it', J(before) === J([['index'], true]) && J(after) === J([[], false]), { before, after });

  const M = await load({ file: /reorg[\\/]footHome\.ts$/, find: 'new Set(stayHome(', to: 'new Set<string>([] || stayHome(' });
  const again = doc(M.P, 'Tide Report Again', BOOK), mutant = counted(M, again, 'one');
  ok('FE0 mutant: with nothing left out, the empty Sections keep their pages', mutant.gone.length === 0, mutant);
} catch (e) { ok('the modules load and run', false, String(e?.stack || e).slice(0, 700)); }
console.log(`EXPORT-FOOT-EMPTY-UNIT-DEC26 VERIFY: ${failed || total !== EXPECTED ? 'FAIL' : 'PASS'} - ${total - failed} of ${total}, ${EXPECTED} expected`);
process.exit(failed || total !== EXPECTED ? 1 : 0);
