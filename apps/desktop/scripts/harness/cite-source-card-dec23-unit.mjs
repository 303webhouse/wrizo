// CITE, STEP 2 (TRUST; Fable, Dec 22, 8:34 pm, after Nick's yes to S2): a source keeps its details, each in its own box on her Card, with fixed ids; and what the boxes hold prints exactly as the
// file it came from did. Pure; no browser. Run (from apps/desktop): node scripts/harness/cite-source-card-dec23-unit.mjs   (a box turn, or GitHub Actions)
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const EXPECTED = 6;
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 400))); };
const rd = (p) => fs.readFileSync(new URL('../../src/' + p, import.meta.url), 'utf8').split('\r\n').join('\n');
function load(path, stubs = {}) {
  const out = ts.transpileModule(rd(path), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (p in stubs) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const BIB = `@book{marsh2020, author = {Marsh, Ada Jane}, title = {The {Ferry} Ledgers}, publisher = "Quay Press", year = {2020}}
@article{cole2019, author = {Ben Cole and Mar{\\'\\i}a van der Berg and {Quay Harbour and Dock Board}}, title = {Tolls \\& tides}, journal = {Harbour Studies},
  volume = {12}, number = {3}, pages = {41--58}, doi = {https://doi.org/10.1000/hs.12}, year = 2019}
@online{lin2021, author={Lin, Wen}, title={Night boats}, website={River Notes}, url={https://example.org/night}, date={2021-03-02}}`;
const RIS = 'TY  - JOUR\nAU  - Marsh, Ada\nAU  - Cole, Ben\nTI  - A short crossing\nT2  - Harbour Studies\nPY  - 2018///\nVL  - 7\nIS  - 1\nSP  - 3\nEP  - 19\nDO  - 10.1000/hs.7\nER  - \n';
try {
  const refs = load('store/references.ts');
  // the Card helpers reach the tombstones, which carry a Card's ink colours: those pieces are loaded too, and none of them is what is under test (and a Map Board's land, TUTOR-B)
  const tombs = load('store/boxTombstones.ts', { './carrySwatches': load('store/carrySwatches.ts', { './inkSwatches': load('store/inkSwatches.ts') }), './boardLand': load('store/boardLand.ts') });
  const kinds = load('store/cardKinds.ts', { './boxTombstones': tombs });
  const S = load('store/sourceKind.ts', { './cardKinds': kinds, './references': refs });
  const all = [...refs.parseBibtex(BIB), ...refs.parseRis(RIS)];
  const [book, article, web] = all;
  const v = S.sourceValues(book);
  ok('U1 a book keeps what the file gave, each in its own box, and no empty box', J(v) === J({ 'src-type': 'Book', 'src-authors': 'Marsh, Ada Jane', 'src-year': '2020', 'src-title': 'The Ferry Ledgers', 'src-publisher': 'Quay Press' }), v);
  const odd = [];
  for (const r of all) for (const style of ['apa', 'mla', 'chicago']) { const a = refs.layOut(r, style), b = refs.layOut(S.referenceOf(S.sourceValues(r)), style); if (a.text !== b.text || J(a.check) !== J(b.check)) odd.push([style, a.text, b.text]); }
  ok('U2 what the boxes hold prints exactly as the file did, in APA, MLA and Chicago', all.length === 4 && odd.length === 0, [all.length, odd.slice(0, 2)]);
  const a = S.sourceValues(article), w = S.sourceValues(web);
  ok('U3 volume with its issue, the pages, a DOI or an address, and a month and day are written so she can read them', a['src-volume'] === '12(3)' && a['src-link'] === '10.1000/hs.12' && a['src-pages'] === article.pages && w['src-date'] === 'March 2' && w['src-link'] === 'https://example.org/night' && w['src-type'] === 'Web Page', [a, w]);
  const say = (k) => k;
  const made = S.withSourceKind([], say, '2026-04-01T00:00:00.000Z'), twice = S.withSourceKind(made, say, '2026-04-02T00:00:00.000Z');
  const def = kinds.kindsOn(made).find((k) => k.id === 'source');
  const hers = kinds.withKind([], { id: 'mine', name: 'sourceKind' }, '2026-04-01T00:00:00.000Z');
  ok('U4 the Source kind has its twelve boxes in order; asked twice it changes nothing; a kind she already calls Source is left alone', !!def && def.fields.length === 12 && J(def.fields.map((f) => f.id)) === J(S.SOURCE_FIELDS.map(([id]) => id)) && twice === made && kinds.kindsOn(S.withSourceKind(hers, say, '2026-04-02T00:00:00.000Z')).length === 1, [def && def.fields.map((f) => f.id), twice === made]);
  const typed = S.referenceOf({ 'src-authors': 'Jane Marsh; Quay Harbour and Dock Board', 'src-year': '1999' });
  ok('U5 a name she types with no comma is kept whole: nothing is guessed', J(typed.authors) === J([{ family: 'Jane Marsh', given: '' }, { family: 'Quay Harbour and Dock Board', given: '' }]) && typed.kind === 'other' && typed.title === '', typed.authors);
  const people = rd('store/peopleKinds.ts');
  ok('U6 a saved Board preset keeps the Source kind and its boxes', /PEOPLE_KIND_IDS[^\n]*SOURCE_KIND_ID/.test(people) && /PEOPLE_FIELD_IDS[^\n]*SOURCE_FIELD_IDS/.test(people));
} catch (e) { ok('the unit ran', false, e && e.message); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nCITE-SOURCE-CARD-DEC23-UNIT VERIFY: PASS (${checks.length} checks)` : `\nCITE-SOURCE-CARD-DEC23-UNIT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
