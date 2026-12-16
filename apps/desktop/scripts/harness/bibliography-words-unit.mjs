// A BIBLIOGRAPHY'S LINES ARE NOT IN HER WORDS TOTAL (TUTOR-B; Nick's yes Dec 15, 2:14 pm; Fable's orders of 2:16 pm, item 4 (b)): lines she types herself included. Two totals add her words up: the server's
// users.words_written (the theme thresholds; sync.ts upsertJournalEntries), and a Doc's total over its Sections in Flux's Recent (reorg/panels/DocsPanel.tsx). Browserless: esbuild bundles the REAL sync.ts over a
// stub pool that keeps what it is asked, and the REAL store/wordsInTotal.ts. Nothing here opens a database or a browser.
//   BW1  a new Page of words counts, as before
//   BW2  a new Bibliography counts nothing
//   BW3  a Bibliography she goes on typing into counts nothing
//   BW4  one push holding a Bibliography and a Page: the Page's words and no more
//   BW5  she takes the Bibliography layout off and types nothing: nothing is added (the words that stood there do not arrive all at once, so the layout cannot be switched to earn words)
//   BW6  she takes the layout off and types five more words: five
//   BW7  an Outline and a Title Page count as they did
//   BW8  the Bibliography's text itself is stored exactly as sent
//   BW9  the app's own reading (store/wordsInTotal.ts) is 0 for a Bibliography and the one word count for anything else
//   BW10 Flux's Recent adds a Doc's Sections with that reading
//   MUT  the server's rule taken out: BW2's probe counts again
// Run (from apps/desktop): node scripts/harness/bibliography-words-unit.mjs
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const DESKTOP = join(here, '..', '..');
const SERVER = join(DESKTOP, '..', 'server');
const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
let failed = 0, total = 0;
const ok = (name, pass, detail = '') => { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${!pass && detail !== '' ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };

const STUBS = {
  express: 'export const Router = () => ({ use() {}, get() {}, post() {}, put() {}, delete() {} });',
  './db': 'export const pool = { query: (...a) => globalThis.__bwQuery(...a) };',
  './auth': 'export const requireAuth = () => {};',
  './asyncHandler': 'export const asyncHandler = (f) => f;',
  './logSafe': 'export const logError = (_where, err) => { globalThis.__bwError = String((err && err.stack) || err); };',
  './build': 'export const getServerBuild = () => null;',
  './railRoutes': 'export const purgeRailDrawer = async () => {};',
};
const bundleSync = async (change = (s) => s) => {
  const src = change(readFileSync(join(SERVER, 'src', 'sync.ts'), 'utf8'));
  const r = await build({
    stdin: { contents: src, resolveDir: join(SERVER, 'src'), loader: 'ts', sourcefile: 'sync.ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
    plugins: [{ name: 'stubs', setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => (a.path in STUBS ? { path: a.path, namespace: 'stub' } : null));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, (a) => ({ contents: STUBS[a.path], loader: 'js' }));
    } }],
  });
  return import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
};

const words = (n) => Array.from({ length: n }, (_, i) => `w${i}`).join(' ');
/** push `records` through the real upsert; `stored` is the text each id already holds. Returns the words added to her total and what was written for each id. */
async function push(mod, records, stored = {}) {
  let added = 0; const written = {};
  globalThis.__bwError = null;
  globalThis.__bwQuery = async (sql, params = []) => {
    const q = String(sql);
    if (/^\s*select text from journal_entries/.test(q)) return { rows: params[0] in stored ? [{ text: stored[params[0]] }] : [], rowCount: params[0] in stored ? 1 : 0 };
    if (/^\s*insert into journal_entries/.test(q)) { written[params[0]] = params[3]; return { rows: [], rowCount: 1 }; }
    if (/update users set words_written/.test(q)) { added += params[1]; return { rows: [], rowCount: 1 }; }
    return { rows: [], rowCount: 0 };
  };
  const rejected = await mod.upsertJournalEntries('u1', records);
  return { added, written, rejected, error: globalThis.__bwError };
}
const page = (id, text, template) => ({ id, text, createdAt: '2026-12-16T00:00:00.000Z', updatedAt: '2026-12-16T01:00:00.000Z', ...(template ? { pageSettings: { template } } : {}) });

const S = await bundleSync();
let r = await push(S, [page('a', words(10))]);
ok('BW1 a new Page of ten words adds ten to her total', r.added === 10 && r.rejected.length === 0, r);
r = await push(S, [page('b', words(10), 'bibliography')]);
ok('BW2 a new Bibliography of ten words adds nothing', r.added === 0 && r.rejected.length === 0 && 'b' in r.written, r);
r = await push(S, [page('b', words(25), 'bibliography')], { b: words(10) });
ok('BW3 fifteen more words typed into a Bibliography add nothing', r.added === 0 && 'b' in r.written, r);
r = await push(S, [page('b', words(20), 'bibliography'), page('a', words(7))]);
ok('BW4 one push with a Bibliography and a Page adds the Page\'s seven', r.added === 7 && 'a' in r.written && 'b' in r.written, r);
r = await push(S, [page('b', words(25))], { b: words(25) });
ok('BW5 the layout taken off with nothing typed adds nothing', r.added === 0 && 'b' in r.written, r);
r = await push(S, [page('b', words(30))], { b: words(25) });
ok('BW6 the layout taken off and five words typed adds five', r.added === 5, r);
r = await push(S, [page('c', words(6), 'outline'), page('d', words(4), 'title')]);
ok('BW7 an Outline and a Title Page count as they did: ten', r.added === 10, r);
r = await push(S, [page('e', 'Hearn, Lafcadio. *Kwaidan*. Boston, 1904.', 'bibliography')]);
ok('BW8 the Bibliography\'s text is stored exactly as sent', r.written.e === 'Hearn, Lafcadio. *Kwaidan*. Boston, 1904.', r);

const helper = join(DESKTOP, 'src', 'store', 'wordsInTotal.ts');
if (!existsSync(helper)) ok('BW9 the app\'s own reading is 0 for a Bibliography and the one word count for anything else', false, 'store/wordsInTotal.ts is not there');
else {
  const b = await build({ stdin: { contents: "export { wordsInTotal } from './store/wordsInTotal'; export { wordCount } from './store/wordCount';", resolveDir: join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
  const D = await import('data:text/javascript;base64,' + Buffer.from(b.outputFiles[0].text).toString('base64'));
  const t = 'Hearn, Lafcadio. *Kwaidan*. Boston, 1904.';
  ok('BW9 the app\'s own reading is 0 for a Bibliography and the one word count for anything else', D.wordsInTotal({ text: t, pageSettings: { template: 'bibliography' } }) === 0 && D.wordsInTotal({ text: t }) === D.wordCount(t) && D.wordsInTotal({ text: t, pageSettings: { template: 'outline' } }) === D.wordCount(t) && D.wordsInTotal({}) === 0);
}
const panel = readFileSync(join(DESKTOP, 'src', 'reorg', 'panels', 'DocsPanel.tsx'), 'utf8');
ok('BW10 Flux\'s Recent adds a Doc\'s Sections with that reading', /d\.parts\.reduce\(\(n, p\) => n \+ wordsInTotal\(p\), 0\)/.test(panel));

const RULE = " && e.pageSettings?.template !== 'bibliography'";
const src = readFileSync(join(SERVER, 'src', 'sync.ts'), 'utf8');
if (!src.includes(RULE)) ok('MUT (mutant) the server\'s rule taken out: a Bibliography counts again', false, 'mutation point not found');
else {
  const M = await bundleSync((s) => s.replace(RULE, ''));
  const m = await push(M, [page('b', words(10), 'bibliography')]);
  ok('MUT (mutant) the server\'s rule taken out: a Bibliography counts again (LANDED)', m.added === 10, m);
}

console.log(failed === 0 ? `\nBIBLIOGRAPHY-WORDS VERIFY: PASS (${total} checks)` : `\nBIBLIOGRAPHY-WORDS VERIFY: FAIL - ${failed}/${total} failed`);
process.exit(failed === 0 ? 0 : 1);
