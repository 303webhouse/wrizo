// WHAT A DISSERTATION'S FORTY SOURCES SHOWED (TUTOR-B's walk, Dec 26). BROWSERLESS: the real store/references.ts, run on made-up entries.
// Run: node scripts/harness/refs-walk-unit-dec26.mjs   (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const src = fs.readFileSync(new URL('../../src/store/references.ts', import.meta.url), 'utf8');
const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const m = { exports: {} };
new Function('require', 'module', 'exports', out)((p) => { throw new Error('unstubbed import ' + p); }, m, m.exports);
const R = m.exports;
let checks = 0; let fails = 0;
const ok = (cond, msg, detail = '') => { checks += 1; if (!cond) fails += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${!cond && detail ? `  [${String(detail).slice(0, 500)}]` : ''}`); };
const J = JSON.stringify;

const bib = R.parseBibtex(`@inproceedings{a, author = {Sato, Yuki}, title = {On Sluices}, booktitle = {Proceedings of the Coastal Conference}, year = {1999}, pages = {1--9}}
@incollection{b, author = {Sato, Yuki}, title = {On Walls}, booktitle = {A Book of Walls}, year = {2001}}`);
const ris = R.parseRis('TY  - CONF\nAU  - Li, Wei\nTI  - On Tides\nT2  - Proceedings of the Tide Meeting\nPY  - 2003\nER  - \n');
const [paper, chapter] = bib;
ok(!R.layOut(paper, 'chicago').check.includes('publisher') && !R.layOut(ris[0], 'mla').check.includes('publisher') && R.layOut(chapter, 'mla').check.includes('publisher'),
  'RW1 a conference paper is asked for no publisher; a chapter in a book still is', J({ paper: R.layOut(paper, 'chicago').check, ris: R.layOut(ris[0], 'mla').check, chapter: R.layOut(chapter, 'mla').check }));

const who = (family, given) => ({ family, given });
const ref = (authors, title, year) => ({ kind: 'book', authors, editors: [], year, month: '', day: '', title, container: '', database: '', publisher: 'P', volume: '', issue: '', pages: '', doi: '', url: '' });
const cohen = who('Cohen', 'Noa'), sato = who('Sato', 'Yuki');
const list = [ref([cohen], 'The Coast and Its Law', '2006'), ref([cohen, sato], 'A Harbor', '1985'), ref([cohen], 'Rethinking Marshes', '1994'), ref([cohen], 'After the Port', '2015'),
  ref([who('Smith', 'Priya')], 'Alone', '1990'), ref([who('Smith', 'J. R.')], 'Zebra Mussels', '1970'), ref([], 'The Unsigned Note', '1931'), ref([who('Lindqvist', 'Elin')], 'Mud', '1980'), ref([who('Li', 'Wei')], 'Sand', '1981')];
const order = (style) => [...list].sort((a, b) => R.sortKey(a, style).localeCompare(R.sortKey(b, style))).map((r) => `${r.authors.map((x) => x.family).join('+') || '-'}:${r.title}`);
const mla = order('mla'), apa = order('apa');
ok(J(mla) === J(['Cohen:After the Port', 'Cohen:The Coast and Its Law', 'Cohen:Rethinking Marshes', 'Cohen+Sato:A Harbor', 'Li:Sand', 'Lindqvist:Mud', 'Smith:Zebra Mussels', 'Smith:Alone', '-:The Unsigned Note']),
  'RW2 MLA and Chicago: one author by title ("The" not read), alone before with others, two Smiths by their given names', J(mla));
ok(J(apa.slice(0, 4)) === J(['Cohen:Rethinking Marshes', 'Cohen:The Coast and Its Law', 'Cohen:After the Port', 'Cohen+Sato:A Harbor']), 'RW3 APA: one author by year, still alone before with others', J(apa.slice(0, 4)));
ok(J([...R.sameAsAbove(['a', 'b', 'a', 'c', 'b', 'a'])]) === J([2, 4, 5]), 'RW4 an entry that reads as one above is picked out, and the first of each is not');

console.log(`\n${fails === 0 ? 'PASS' : 'FAIL'}  REFS-WALK VERIFY: ${fails === 0 ? 'PASS' : 'FAIL'} (${checks - fails}/${checks})`);
process.exitCode = fails === 0 ? 0 : 1;
