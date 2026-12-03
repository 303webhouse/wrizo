// IMPORT REFERENCES, THE PURE HALF (PRESETS-B; Fable accepted the plan Dec 2, 11:14 pm, items 9 to 12). BROWSERLESS: no browser, no box turn. The real store/references.ts is transpiled and run on small made-up files
// (every name and title is invented); the expected entries are written out by hand from APA 7, MLA 9 and Chicago's bibliography. Each law is given a mutant that must LAND and turn its own check red.
//   BIB       a .bib file reads: authors in both name orders, an organisation kept whole, braces and accents, pages, a DOI given as an address; comments are not entries
//   RIS       a .ris file reads: repeated authors, start and end pages, the journal, the DOI
//   APA       a book, an article and a web page laid out in APA 7
//   MLA       the same in MLA 9; three authors are "et al."
//   CHICAGO   the same in Chicago's bibliography form
//   NOTHING   a field a file does not give is left out of the entry and named in `check`; nothing is invented
//   PASTE     a pasted list is kept line for line, as typed
//   STYLE     no style guide lays out as MLA; AP has no list
//   PURE      the module reads and writes nothing: no store, no network
//   LIMIT     over 2 MB or over 500 entries is refused (Fable, Dec 3, 7:51 am: "a huge file must not freeze her page")
//   FAST      a long word with no "=" and a long run of blank lines are read at once, not in a time that grows with the square of their length
// VERIFY: the verdict line at the foot (REORG-REFERENCES-UNIT VERIFY).
// Run: node scripts/harness/reorg-references-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const rd = (p) => { try { return lf(fs.readFileSync(new URL('../../src/' + p, import.meta.url), 'utf8')); } catch { return ''; } };
const J = (v) => JSON.stringify(v);
function load(src) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const SRC = rd('store/references.ts');

const BIB = `@comment{old, title = {not an entry}}
@book{marsh2020,
  author = {Marsh, Ada Jane},
  title = {The {Ferry} Ledgers},
  publisher = "Quay Press",
  year = {2020}
}
@article{cole2019,
  author = {Ben Cole and Mar{\\'\\i}a van der Berg and {Quay Harbour and Dock Board}},
  title = {Tolls \\& tides},
  journal = {Harbour Studies},
  volume = {12}, number = {3}, pages = {41--58},
  doi = {https://doi.org/10.1000/hs.12}, year = 2019
}
@online{lin2021, author={Lin, Wen}, title={Night boats}, website={River Notes}, url={https://example.org/night}, date={2021-03-02}}
`;
const RIS = `TY  - JOUR
AU  - Marsh, Ada
AU  - Cole, Ben
TI  - A short crossing
T2  - Harbour Studies
PY  - 2018///
VL  - 7
IS  - 1
SP  - 3
EP  - 19
DO  - 10.1000/hs.7
ER  -
TY  - BOOK
AU  - Marsh, Ada
TI  - Dock rules
PB  - Quay Press
PY  - 2017
ER  -
`;

const LAWS = {
  BIB: (R) => {
    const got = R.parseBibtex(BIB);
    const [book, art, web] = got;
    const ok = got.length === 3 && book.kind === 'book' && J(book.authors) === J([{ family: 'Marsh', given: 'Ada Jane' }]) && book.title === 'The Ferry Ledgers' && book.publisher === 'Quay Press' && book.year === '2020'
      && art.kind === 'article' && art.authors.length === 3 && art.authors[0].family === 'Cole' && art.authors[0].given === 'Ben' && art.authors[1].family === 'van der Berg' && art.authors[2].family === 'Quay Harbour and Dock Board' && art.authors[2].given === ''
      && art.title === 'Tolls & tides' && art.pages === '41–58' && art.doi === '10.1000/hs.12' && art.volume === '12' && art.issue === '3' && web.kind === 'web' && web.url === 'https://example.org/night' && web.year === '2021';
    return [ok, J(got).slice(0, 400)];
  },
  RIS: (R) => {
    const got = R.parseRis(RIS);
    const [a, b] = got;
    return [got.length === 2 && a.kind === 'article' && a.authors.length === 2 && a.pages === '3–19' && a.container === 'Harbour Studies' && a.year === '2018' && a.doi === '10.1000/hs.7' && b.kind === 'book' && b.publisher === 'Quay Press'
      && J(R.readReferences(RIS)) === J(got) && R.readReferences(BIB).length === 3 && R.readReferences('just some words') === null, J(got).slice(0, 400)];
  },
  APA: (R) => {
    const [book, art, web] = R.parseBibtex(BIB);
    const got = [book, art, web].map((r) => R.layOut(r, 'apa').text);
    const want = ['Marsh, A. J. (2020). *The Ferry Ledgers*. Quay Press.',
      'Cole, B., van der Berg, M., & Quay Harbour and Dock Board. (2019). Tolls & tides. *Harbour Studies*, *12*(3), 41–58. https://doi.org/10.1000/hs.12',
      'Lin, W. (2021, March 2). *Night boats*. River Notes. https://example.org/night'];
    return [J(got) === J(want), J(got)];
  },
  MLA: (R) => {
    const [book, art, web] = R.parseBibtex(BIB);
    const got = [book, art, web].map((r) => R.layOut(r, 'mla').text);
    const want = ['Marsh, Ada Jane. *The Ferry Ledgers*. Quay Press, 2020.',
      'Cole, Ben, et al. "Tolls & tides." *Harbour Studies*, vol. 12, no. 3, 2019, pp. 41–58, https://doi.org/10.1000/hs.12.',
      'Lin, Wen. "Night boats." *River Notes*, 2 Mar. 2021, example.org/night.'];
    return [J(got) === J(want), J(got)];
  },
  CHICAGO: (R) => {
    const [a, b] = R.parseRis(RIS);
    const got = [a, b].map((r) => R.layOut(r, 'chicago').text);
    const want = ['Marsh, Ada, and Ben Cole. "A short crossing." *Harbour Studies* 7, no. 1 (2018): 3–19. https://doi.org/10.1000/hs.7.', 'Marsh, Ada. *Dock rules*. Quay Press, 2017.'];
    return [J(got) === J(want), J(got)];
  },
  NOTHING: (R) => {
    const [r] = R.parseBibtex('@article{x, title={Untitled tides}}');
    const apa = R.layOut(r, 'apa'), mla = R.layOut(r, 'mla');
    return [apa.text === 'Untitled tides. (n.d.).' && mla.text === '"Untitled tides."' && J(apa.check) === J(['authors', 'year', 'container']), J({ apa, mla })];
  },
  PASTE: (R) => {
    const got = R.pastedEntries('  Marsh, Ada. Dock rules.  \r\n\r\nCole, B. (2019) tides, unformatted\n');
    return [J(got) === J(['Marsh, Ada. Dock rules.', 'Cole, B. (2019) tides, unformatted']), J(got)];
  },
  STYLE: (R) => {
    const got = ['none', 'apa', 'mla', 'chicago', 'ap'].map((s) => R.layoutStyleFor(s));
    const [a, b] = R.parseRis(RIS);
    return [J(got) === J(['mla', 'apa', 'mla', 'chicago', null]) && R.sortKey(b) < R.sortKey(a) && R.cardText(b) === 'Dock rules\nMarsh, Ada\n2017\nQuay Press', J({ got, card: R.cardText(b) })];
  },
  LIMIT: (R) => {
    const ok = R.LIMIT_BYTES === 2 * 1024 * 1024 && R.LIMIT_ENTRIES === 500 && R.tooMuch(R.LIMIT_BYTES, 500) === false && R.tooMuch(R.LIMIT_BYTES + 1, 1) === true && R.tooMuch(10, 501) === true;
    return [ok, J({ b: R.LIMIT_BYTES, n: R.LIMIT_ENTRIES })];
  },
  FAST: (R) => {
    const t0 = Date.now();
    const a = R.parseBibtex('@book{x, ' + 'a'.repeat(20000) + ' }');
    const t1 = Date.now();
    const b = R.readReferences('\n'.repeat(20000) + 'words');
    const t2 = Date.now();
    return [Array.isArray(a) && b === null && t1 - t0 < 150 && t2 - t1 < 150, J({ bib: t1 - t0, blank: t2 - t1 })];
  },
  PURE: (R, src) => { const hit = /localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|document\.|window\.|from 'react|persistence/.exec(src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')); return [!hit && src.length > 0, hit ? hit[0] : '']; },
};

const sub = (a, b) => (s) => (s.includes(a) ? s.replace(a, () => b) : null);
const MUTANTS = [
  ['a comment is read as an entry', 'BIB', sub("if (type === 'comment' || type === 'preamble' || type === 'string') continue;", "if (type === 'preamble' || type === 'string') continue;")],
  ['an organisation is split at its own "and"', 'BIB', sub("else if (!depth && raw.startsWith(' and ', i))", "else if (raw.startsWith(' and ', i))")],
  ['an RIS end page is lost', 'RIS', sub("else if (tag === 'EP') end = v;", '')],
  ['APA writes whole given names', 'APA', sub('(a.given ? `${a.family}, ${initials(a.given)}` : a.family)', '(a.given ? `${a.family}, ${a.given}` : a.family)')],
  ['APA does not slant the volume', 'APA', sub('r.volume ? `${italic(r.volume)}', 'r.volume ? `${r.volume}')],
  ['MLA names all three authors', 'MLA', sub('return `${inverted(authors[0])}, et al`;', "return authors.map(inverted).join(', ');")],
  ['Chicago puts the year with the publisher in an article', 'CHICAGO', sub("push(dot(`${head}${r.year ? ` (${r.year})` : ''}", "push(dot(`${head}${r.year ? `, ${r.year}` : ''}")],
  ['a missing year is not flagged', 'NOTHING', sub("if (!r.year) check.push('year');", '')],
  ['a missing year is invented', 'NOTHING', sub("dateText(r, style) : r.year}).` : '(n.d.).';", "dateText(r, style) : r.year}).` : '(2026).';")],
  ['a pasted line is restyled', 'PASTE', sub('.map((l) => l.trim()).filter(Boolean);\n', ".map((l) => l.trim().replace(/\\.$/, '')).filter(Boolean);\n")],
  ['AP is laid out', 'STYLE', sub("(style === 'ap' ? null :", "(style === 'ap' ? 'apa' :")],
  ['a file twice the size is let in', 'LIMIT', sub('export const LIMIT_BYTES = 2 * 1024 * 1024;', 'export const LIMIT_BYTES = 4 * 1024 * 1024;')],
  ['the entry count is not checked', 'LIMIT', sub('bytes > LIMIT_BYTES || entries > LIMIT_ENTRIES', 'bytes > LIMIT_BYTES')],
  ['a field name may be any length again', 'FAST', sub('([a-zA-Z][\\w-]{0,60})', '([a-zA-Z][\\w-]*)')],
  ['the module fetches a detail', 'PURE', sub('const empty = (): Reference =>', "void fetch('https://example.org');\nconst empty = (): Reference =>")],
];

const results = [];
const ok = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail });
const run = (src) => {
  const r = {};
  let R = null, err = null;
  try { R = load(src); } catch (e) { err = String(e.message).slice(0, 160); }
  for (const [k, fn] of Object.entries(LAWS)) { try { if (!R) throw new Error(err || 'no module'); const [pass, detail] = fn(R, src); r[k] = { pass: !!pass, detail }; } catch (e) { r[k] = { pass: false, detail: 'THREW ' + String(e && e.message).slice(0, 160) }; } }
  return r;
};
const base = run(SRC);
for (const k of Object.keys(LAWS)) ok(`${k} on the real store/references.ts`, base[k].pass, base[k].detail);
for (const [name, key, mut] of MUTANTS) {
  const s = SRC ? mut(SRC) : null;
  const r = s ? run(s) : null;
  ok(`MUT ${name}: it LANDED and ${key} goes RED`, !!r && r[key].pass === false, J({ landed: !!s, pass: r && r[key].pass }));
}
let failed = 0;
for (const x of results) { if (!x.pass) failed += 1; console.log(`${x.pass ? 'PASS' : 'FAIL'}  ${x.name}${x.pass ? '' : '  -- ' + x.detail}`); }
console.log(`REORG-REFERENCES-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${results.length} failed` : `PASS (${results.length} checks)`}`);
process.exit(failed ? 1 : 0);
