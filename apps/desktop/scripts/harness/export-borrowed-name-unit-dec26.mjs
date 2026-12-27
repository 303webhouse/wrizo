// EXPORT: A NAME ONLY BORROWED FROM HER FIRST LINE IS SHORT ON A FILE (Fable, Dec 26, 10:49 pm: "A Page she never named goes out under its whole first sentence ... end it at the
// first comma, stop or fifth word: `Dear Ms. Okafor.docx`. A name she gave is never touched"). N1: the cut, line by line. N2: which names are borrowed (a lone Page, and a
// document by its Sections). Run: node scripts/harness/export-borrowed-name-unit-dec26.mjs (from apps/desktop; no browser).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const J = (v) => JSON.stringify(v);
let failed = 0, total = 0;
const ok = (name, pass, detail) => { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || detail === undefined ? '' : ` | ${J(detail).slice(0, 900)}`}`); };

// the two modules under test, with the store's rows stood in (docName reads them for a document's Sections)
let rows = [];
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
  const m = { exports: {} }; cache.set(file, m);
  new Function('require', 'module', 'exports', out)((p) => {
    if (!p.startsWith('.')) return require(p);
    if (/\/persistence$/.test(p)) return { peekJournalEntries: () => rows };
    if (/\/place$/.test(p)) return { compareSections: (a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0) };
    const at = path.resolve(path.dirname(file), p);
    return load([`${at}.ts`, path.join(at, 'index.ts')].find((f) => fs.existsSync(f)) ?? at);
  }, m, m.exports);
  return m.exports;
}

let T = null, D = null, why = '';
try { T = load(path.join(SRC, 'store', 'entryText.ts')); D = load(path.join(SRC, 'store', 'docName.ts')); } catch (e) { why = e.message; }
if (typeof T?.borrowedName !== 'function' || typeof D?.pageNameBorrowed !== 'function') { ok('N1', false, why || 'no shorter name for a borrowed one'); ok('N2', false, why || 'nothing tells a borrowed name'); }
else {
  const cases = [
    ['Dear Ms. Okafor, I am writing about the lease on the harbor house.', 'Dear Ms. Okafor'],
    ['To Whom It May Concern:', 'To Whom It May Concern'],
    ['The road ran white between the marsh and the sea.', 'The road ran white between'],
    ['Salt.', 'Salt'],
    ['J. R. Ewing wrote to me last week about the gate.', 'J. R. Ewing wrote to'],
    ['Stop! Thief, he cried into the dark', 'Stop'],
    ['1,000 nights by the water', '1,000 nights by the water'],
    ['"Run," she said, and did not look back.', 'Run'],
    ['Dr. Alder’s ledger; the second year', 'Dr. Alder’s ledger'],
    ['...and then it rained for a week', 'and then it rained for'],
    ['INT. HARBOR OFFICE - NIGHT', 'INT. HARBOR OFFICE - NIGHT'],
    ['The U.S. Lighthouse Service kept', 'The U.S. Lighthouse Service kept'],
    ['“The Salt Road” (a draft, mostly)', 'The Salt Road a draft'],
  ];
  const wrong = cases.map(([line, want]) => [line, T.borrowedName(line), want]).filter(([, got, want]) => got !== want);
  ok('N1 the name is cut at her first comma or stop, or her fifth word', !wrong.length, wrong);

  const page = (text, extra = {}) => ({ text, pageType: 'manuscript', ...extra });
  rows = [{ id: 's1', projectId: 'p1', text: 'The tide came in early, and stayed.', pageType: 'manuscript', orderIndex: 0 }];
  const got = {
    plain: D.pageNameBorrowed(page('Dear Ms. Okafor, I am writing.')),
    named: D.pageNameBorrowed(page('Dear Ms. Okafor, I am writing.', { pageSettings: { name: 'Lease' } })),
    headed: D.pageNameBorrowed(page('# The Salt Road: A Novel\n\nWords.')),
    titlePage: D.pageNameBorrowed(page('><The Long Way Home, Again', { pageSettings: { template: 'title' } })),
    script: D.pageNameBorrowed(page('INT. HARBOR - NIGHT', { pageType: 'script' })),
    bareDoc: D.docNameBorrowed({ id: 'p1', title: 'Untitled' }),
    namedDoc: D.docNameBorrowed({ id: 'p1', title: 'Letters Home' }),
  };
  const want = { plain: true, named: false, headed: false, titlePage: false, script: false, bareDoc: true, namedDoc: false };
  ok('N2 only a name she never gave is borrowed: not one she typed, headed or titled', J(got) === J(want), got);
}

console.log(`EXPORT-BORROWED-NAME-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
