// THE ENTRY LAYOUTS AGAINST PUBLISHED EXAMPLES (Fable, Dec 3, 7:08 am: "the layouts must be checked against the guides, not memory. For each of APA 7, MLA 9 and Chicago: a journal article, a book, a chapter in an edited
// book and a web page, each laid out from a real published example with its source named in the unit check. Twelve cases."). BROWSERLESS. The real store/references.ts is transpiled and run on the fields of each
// published entry; what it lays out must equal the entry as published. Every entry below was READ from its named page on 2026-12-03.
//
// WHAT THE SOURCES ARE (and are not): APA Style's own site refuses automated readers and Chicago's own guide sits behind a sign-in, so those two rest on university pages that state their edition, not on the
// publishers' own: APA 7 from Purdue OWL; Chicago 18th from Purdue OWL and Monash. MLA 9 from Purdue OWL and the MLA Style Center.
// HOW AN ENTRY IS COMPARED: *asterisks* mark italics; straight quotation marks; a page range is written with an en dash (Purdue's pages type a hyphen). Any other departure from a page is stated on its case.
// VERIFY: the verdict line at the foot (REORG-REFERENCES-GUIDES-UNIT VERIFY).
// Run: node scripts/harness/reorg-references-guides-unit.mjs   (from apps/desktop)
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

const OWL = 'https://owl.purdue.edu/owl/research_and_citation';
const who = (...names) => names.map(([family, given = '']) => ({ family, given }));
const ref = (o) => ({ kind: 'other', authors: [], editors: [], year: '', month: '', day: '', title: '', container: '', database: '', publisher: '', volume: '', issue: '', pages: '', doi: '', url: '', ...o });

const CASES = [
  // ---- APA 7
  { id: 'APA journal', style: 'apa', source: `${OWL}/apa_style/apa_formatting_and_style_guide/reference_list_articles_in_periodicals.html`,
    r: ref({ kind: 'article', authors: who(['Baniya', 'S.'], ['Weech', 'S.']), year: '2019', title: 'Data and experience design: Negotiating community-oriented digital research with service-learning', container: 'Purdue Journal of Service-Learning and International Engagement', volume: '6', issue: '1', pages: '11–16', doi: '10.5703/1288284316979' }),
    want: 'Baniya, S., & Weech, S. (2019). Data and experience design: Negotiating community-oriented digital research with service-learning. *Purdue Journal of Service-Learning and International Engagement*, *6*(1), 11–16. https://doi.org/10.5703/1288284316979' },
  { id: 'APA book', style: 'apa', source: `${OWL}/apa_style/apa_formatting_and_style_guide/reference_list_books.html`,
    r: ref({ kind: 'book', authors: who(['Stoneman', 'R.']), year: '2008', title: 'Alexander the Great: A life in legend', publisher: 'Yale University Press' }),
    want: 'Stoneman, R. (2008). *Alexander the Great: A life in legend*. Yale University Press.' },
  { id: 'APA chapter', style: 'apa', source: `${OWL}/apa_style/apa_formatting_and_style_guide/reference_list_books.html`,
    r: ref({ kind: 'chapter', authors: who(['Armstrong', 'D.']), editors: who(['Leitch', 'M. G.'], ['Rushton', 'C. J.']), year: '2019', title: 'Malory and character', container: 'A new companion to Malory', pages: '144–163', publisher: 'D. S. Brewer' }),
    want: 'Armstrong, D. (2019). Malory and character. In M. G. Leitch & C. J. Rushton (Eds.), *A new companion to Malory* (pp. 144–163). D. S. Brewer.' },
  { id: 'APA web page', style: 'apa', source: `${OWL}/apa_style/apa_formatting_and_style_guide/reference_list_electronic_sources.html`,
    r: ref({ kind: 'web', authors: who(['American Society for the Prevention of Cruelty to Animals']), year: '2019', month: '11', day: '21', title: 'Justice served: Case closed for over 40 dogfighting victims', container: 'American Society for the Prevention of Cruelty to Animals', url: 'https://www.aspca.org/news/justice-served-case-closed-over-40-dogfighting-victims' }),
    want: 'American Society for the Prevention of Cruelty to Animals. (2019, November 21). *Justice served: Case closed for over 40 dogfighting victims*. https://www.aspca.org/news/justice-served-case-closed-over-40-dogfighting-victims' },
  // ---- MLA 9
  // the page prints the journal's comma inside its italics; here it stands outside them
  { id: 'MLA journal', style: 'mla', source: `${OWL}/mla_style/mla_formatting_and_style_guide/mla_works_cited_electronic_sources.html`,
    r: ref({ kind: 'article', authors: who(['Alonso', 'Alvaro'], ['Camargo', 'Julio A.']), year: '2006', month: '2', day: '3', title: 'Toxicity of Nitrite to Three Species of Freshwater Invertebrates', container: 'Environmental Toxicology', volume: '21', issue: '1', pages: '90–94', database: 'Wiley Online Library', doi: '10.1002/tox.20155' }),
    want: 'Alonso, Alvaro, and Julio A. Camargo. "Toxicity of Nitrite to Three Species of Freshwater Invertebrates." *Environmental Toxicology*, vol. 21, no. 1, 3 Feb. 2006, pp. 90–94. *Wiley Online Library*, https://doi.org/10.1002/tox.20155.' },
  { id: 'MLA book', style: 'mla', source: 'https://style.mla.org/works-cited/citations-by-format/',
    r: ref({ kind: 'book', authors: who(['Mantel', 'Hilary']), year: '2010', title: 'Wolf Hall', publisher: 'Picador' }),
    want: 'Mantel, Hilary. *Wolf Hall*. Picador, 2010.' },
  { id: 'MLA chapter', style: 'mla', source: `${OWL}/mla_style/mla_formatting_and_style_guide/mla_works_cited_page_books.html`,
    r: ref({ kind: 'chapter', authors: who(['Harris', 'Muriel']), editors: who(['Rafoth', 'Ben']), year: '2000', title: 'Talk to Me: Engaging Reluctant Writers', container: "A Tutor's Guide: Helping Writers One to One", publisher: 'Heinemann', pages: '24–34' }),
    want: 'Harris, Muriel. "Talk to Me: Engaging Reluctant Writers." *A Tutor\'s Guide: Helping Writers One to One*, edited by Ben Rafoth, Heinemann, 2000, pp. 24–34.' },
  { id: 'MLA web page', style: 'mla', source: `${OWL}/mla_style/mla_formatting_and_style_guide/mla_works_cited_electronic_sources.html`,
    r: ref({ kind: 'web', authors: who(['Bernstein', 'Mark']), year: '2002', month: '8', day: '16', title: '10 Tips on Writing the Living Web', container: 'A List Apart: For People Who Make Websites', url: 'https://alistapart.com/article/writeliving/' }),
    want: 'Bernstein, Mark. "10 Tips on Writing the Living Web." *A List Apart: For People Who Make Websites*, 16 Aug. 2002, alistapart.com/article/writeliving/.' },
  // ---- Chicago 18th, bibliography
  { id: 'Chicago journal', style: 'chicago', source: `${OWL}/chicago_manual_18th_edition/cmos_formatting_and_style_guide/periodicals.html`,
    r: ref({ kind: 'article', authors: who(['MacDonald', 'Susan Peck']), year: '2007', title: 'The Erasure of Language', container: 'College Composition and Communication', volume: '58', issue: '4', pages: '585–625' }),
    want: 'MacDonald, Susan Peck. "The Erasure of Language." *College Composition and Communication* 58, no. 4 (2007): 585–625.' },
  { id: 'Chicago book', style: 'chicago', source: `${OWL}/chicago_manual_18th_edition/cmos_formatting_and_style_guide/books.html`,
    r: ref({ kind: 'book', authors: who(['Tylor', 'Edward B.']), editors: who(['Bohannan', 'Paul']), year: '1964', title: 'Researches into the Early Development of Mankind and the Development of Civilization', publisher: 'University of Chicago Press' }),
    want: 'Tylor, Edward B. *Researches into the Early Development of Mankind and the Development of Civilization*. Edited by Paul Bohannan. University of Chicago Press, 1964.' },
  { id: 'Chicago chapter', style: 'chicago', source: `${OWL}/chicago_manual_18th_edition/cmos_formatting_and_style_guide/books.html`,
    r: ref({ kind: 'chapter', authors: who(['Harris', 'Muriel']), editors: who(['Rafoth', 'Ben']), year: '2000', title: 'Talk to Me: Engaging Reluctant Writers', container: "A Tutor's Guide: Helping Writers One to One", publisher: 'Heinemann', pages: '24–34' }),
    want: 'Harris, Muriel. "Talk to Me: Engaging Reluctant Writers." In *A Tutor\'s Guide: Helping Writers One to One*, edited by Ben Rafoth, 24–34. Heinemann, 2000.' },
  // the page prints the title's period after its closing quotation mark; Chicago sets it inside, as the other entries on these pages do
  { id: 'Chicago web page', style: 'chicago', source: 'https://guides.lib.monash.edu/chicago-18-a-notes/web-social-media-games-and-apps',
    r: ref({ kind: 'web', authors: who(['Gattupalli', 'Ankitha']), year: '2024', month: '1', day: '3', title: 'Understanding Urbanism: Harmony, Justice, and Poetry in Cities', container: 'ArchDaily', url: 'https://www.archdaily.com/1011604/understanding-urbanism-harmony-justice-and-poetry-in-cities' }),
    want: 'Gattupalli, Ankitha. "Understanding Urbanism: Harmony, Justice, and Poetry in Cities." ArchDaily. Published January 3, 2024. https://www.archdaily.com/1011604/understanding-urbanism-harmony-justice-and-poetry-in-cities.' },
];

const BIB = `@incollection{x, author={Harris, Muriel}, editor={Rafoth, Ben and Cole, Ada}, title={Talk}, booktitle={Guide}, publisher={H}, date={2000-03-07}}
@article{y, author={Alonso, Alvaro}, title={T}, journal={J}, month=feb, year={2006}, database={Wiley Online Library}}`;
const RIS = `TY  - CHAP
AU  - Harris, Muriel
ED  - Rafoth, Ben
TI  - Talk
T2  - Guide
PY  - 2000
DA  - 2000/03/07
DB  - JSTOR
ER  -
`;
const SEVEN = who(['A', 'Al'], ['B', 'Bo'], ['C', 'Cy'], ['D', 'Di'], ['E', 'Ed'], ['F', 'Fi'], ['G', 'Gu']);

const LAWS = {};
for (const c of CASES) LAWS[c.id] = (R) => { const got = R.layOut(c.r, c.style).text; return [got === c.want, got === c.want ? c.source : J({ got, want: c.want, source: c.source })]; };
// the fields those entries need are read from her files
LAWS.PARSE = (R) => {
  const [ch, art] = R.parseBibtex(BIB), [ris] = R.parseRis(RIS);
  const got = [J(ch.editors), ch.year, ch.month, ch.day, art.month, art.database, J(ris.editors), ris.month, ris.day, ris.database];
  return [J(got) === J([J(who(['Rafoth', 'Ben'], ['Cole', 'Ada'])), '2000', '3', '7', '2', 'Wiley Online Library', J(who(['Rafoth', 'Ben'])), '3', '7', 'JSTOR']), J(got)];
};
// Chicago 18th (the same Purdue pages): a bibliography lists up to six authors; with more, the first three and "et al."
LAWS.SEVEN = (R) => { const got = R.layOut(ref({ kind: 'book', authors: SEVEN, year: '2000', title: 'T', publisher: 'P' }), 'chicago').text; return [got === 'A, Al, Bo B, Cy C, et al. *T*. P, 2000.', got]; };
// a book with editors and no author is led by its editors, marked as editors
LAWS.EDITED = (R) => {
  const r = ref({ kind: 'book', editors: who(['Rafoth', 'Ben']), year: '2000', title: 'Guide', publisher: 'Heinemann' });
  const got = ['apa', 'mla', 'chicago'].map((s) => R.layOut(r, s).text);
  return [J(got) === J(['Rafoth, B. (Ed.). (2000). *Guide*. Heinemann.', 'Rafoth, Ben, editor. *Guide*. Heinemann, 2000.', 'Rafoth, Ben, ed. *Guide*. Heinemann, 2000.']) && R.layOut(r, 'apa').check.length === 0, J(got)];
};

const sub = (a, b) => (s) => (s.includes(a) ? s.replace(a, () => b) : null);
const MUTANTS = [
  ['APA writes editors surname first', 'APA chapter', sub('const initialsFirst = (a: Author): string => (a.given ? `${initials(a.given)} ${a.family}` : a.family);', 'const initialsFirst = (a: Author): string => (a.given ? `${a.family}, ${initials(a.given)}` : a.family);')],
  ['APA repeats the site that is the author', 'APA web page', sub('const sameAsAuthor =', 'const sameAsAuthor = false &&')],
  ['MLA keeps the address\'s https', 'MLA web page', sub("const bare = (url: string): string => url.replace(/^https?:\\/\\//i, '');", 'const bare = (url: string): string => url;')],
  ['MLA drops the database', 'MLA journal', sub('r.database ? italic(r.database) : \'\'', "''")],
  ['Chicago drops the chapter\'s editor', 'Chicago chapter', sub('edited ? `edited by ${edited}` : \'\', r.pages', "'', r.pages")],
  ['Chicago lists seven authors', 'SEVEN', sub('if (names.length > 6)', 'if (names.length > 10)')],
  ['the editors are read as nothing', 'PARSE', sub('r.editors = authorsOf(fields.editor);', 'r.editors = [];')],
  ['an edited book is not marked', 'EDITED', sub("`${names}, editor${plural}`", 'names')],
];

const results = [];
const ok = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail });
const run = (src) => {
  const r = {};
  let R = null, err = null;
  try { R = load(src); } catch (e) { err = String(e.message).slice(0, 160); }
  for (const [k, fn] of Object.entries(LAWS)) { try { if (!R) throw new Error(err || 'no module'); const [pass, detail] = fn(R); r[k] = { pass: !!pass, detail }; } catch (e) { r[k] = { pass: false, detail: 'THREW ' + String(e && e.message).slice(0, 160) }; } }
  return r;
};
const base = run(SRC);
for (const k of Object.keys(LAWS)) ok(`${k}: laid out as published`, base[k].pass, base[k].detail);
for (const [name, key, mut] of MUTANTS) {
  const s = SRC ? mut(SRC) : null;
  const r = s ? run(s) : null;
  ok(`MUT ${name}: it LANDED and ${key} goes RED`, !!r && r[key].pass === false, J({ landed: !!s, pass: r && r[key].pass }));
}
let failed = 0;
for (const x of results) { if (!x.pass) failed += 1; console.log(`${x.pass ? 'PASS' : 'FAIL'}  ${x.name}${x.pass ? '' : '  -- ' + x.detail}`); }
console.log(`REORG-REFERENCES-GUIDES-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${results.length} failed` : `PASS (${results.length} checks)`}`);
process.exit(failed ? 1 : 0);
