// CITE, STEP 3 (TRUST; Fable, Dec 22, 8:34 pm): the in-text forms, held to PUBLISHED examples, as the reference lists are. Sources (read Dec 23):
//   APA 7: owl.purdue.edu/.../in_text_citations_the_basics.html and .../in_text_citations_author_authors.html
//   MLA 9: owl.purdue.edu/.../mla_in_text_citations_the_basics.html
//   Chicago 18 notes: guides.lib.monash.edu/chicago-18-a-notes/books-and-chapters and .../journal-articles
// Where an example's details were not all on the page (a title cut short), the case is built from what was. Pure; no browser. Run: node scripts/harness/cite-forms-dec23-unit.mjs (a box turn, or Actions)
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const J = (v) => JSON.stringify(v);
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail))); };
const rd = (p) => fs.readFileSync(new URL('../../src/' + p, import.meta.url), 'utf8').split('\r\n').join('\n');
function load(path) {
  const out = ts.transpileModule(rd(path), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const who = (...names) => names.map((n) => { const [family, given = ''] = n.split('|'); return { family, given }; });
const ref = (o) => ({ kind: 'book', authors: [], editors: [], year: '', month: '', day: '', title: '', container: '', database: '', publisher: '', volume: '', issue: '', pages: '', doi: '', url: '', ...o });
const ahmed = ref({ authors: who('Ahmed'), year: '2016' }), wp = ref({ authors: who('Wegener', 'Petty'), year: '1994' }), kernis = ref({ authors: who('Kernis', 'Two', 'Three'), year: '1993' });
const jones = ref({ authors: who('Jones'), year: '1998' }), apaOrg = ref({ authors: who('American Psychological Association'), year: '2000' });
const using = ref({ kind: 'web', title: 'Using Citations', year: '2001' }), tutoring = ref({ kind: 'web', title: 'Tutoring and APA' });
const words = ref({ authors: who('Wordsworth|William'), title: 'Lyrical Ballads', publisher: 'Oxford UP', year: '1967' });
const best = ref({ kind: 'article', authors: who('Best|David', 'Marcus|Sharon'), title: 'Surface Reading: An Introduction', container: 'Representations', year: '2009' });
const franck = ref({ kind: 'article', authors: who('Franck|Caroline', 'Two|A', 'Three|B'), title: 'Agricultural Subsidies and the American Obesity Epidemic', year: '2013' });
const warming = ref({ kind: 'web', title: 'The Impact of Global Warming in North America', year: '1999' });
const suhrke = ref({ authors: who('Suhrke|Astri', 'Adelman|Howard'), title: 'The Path of a Genocide: The Rwanda Crisis From Uganda to Zaire', publisher: 'Transaction Publishers', year: '1999' });
const mccune = ref({ authors: who('McCune|Jeffrey Q.'), title: 'Sexual Discretion: Black Masculinity and the Politics of Passing', publisher: 'University of Chicago Press', year: '2014' });
const laumann = ref({ authors: who('Laumann|Edward O.', 'Two|A', 'Three|B'), title: 'The Social Organization of Sexuality: Sexual Practices in the United States', publisher: 'University of Chicago Press', year: '1994' });
const chapter = ref({ kind: 'chapter', authors: who('Jones|Colin'), title: 'Nobles, Bourgeois and the Origins of the French Revolution', container: 'The French Revolution', editors: who('Kates|Gary'), publisher: 'Routledge', year: '1998' });
const glass = ref({ kind: 'article', authors: who('Glass|Jennifer', 'Levchak|Philip'), title: 'Red States, Blue States, and Divorce', container: 'American Journal of Sociology', volume: '119', issue: '4', year: '2014', pages: '1002-46', doi: '10.1086/674703' });
const CASES = [
  ['A1 APA, in brackets', ahmed, { style: 'apa' }, '(Ahmed, 2016)'],
  ['A2 APA, in the sentence', ahmed, { style: 'apa', form: 'sentence' }, 'Ahmed (2016)'],
  ['A3 APA, two authors in brackets', wp, { style: 'apa' }, '(Wegener & Petty, 1994)'],
  ['A4 APA, two authors in the sentence', wp, { style: 'apa', form: 'sentence' }, 'Wegener and Petty (1994)'],
  ['A5 APA, three or more in brackets', kernis, { style: 'apa' }, '(Kernis et al., 1993)'],
  ['A6 APA, three or more in the sentence', kernis, { style: 'apa', form: 'sentence' }, 'Kernis et al. (1993)'],
  ['A7 APA, with a page', jones, { style: 'apa', page: '199' }, '(Jones, 1998, p. 199)'],
  ['A8 APA, an organisation in the sentence', apaOrg, { style: 'apa', form: 'sentence' }, 'American Psychological Association (2000)'],
  ['A9 APA, no author', using, { style: 'apa' }, '("Using Citations," 2001)'],
  ['A10 APA, no author and no date', tutoring, { style: 'apa' }, '("Tutoring and APA," n.d.)'],
  ['M1 MLA, in brackets with a page', words, { style: 'mla', page: '263' }, '(Wordsworth 263)'],
  ['M2 MLA, two authors', best, { style: 'mla', page: '9' }, '(Best and Marcus 9)'],
  ['M3 MLA, three or more', franck, { style: 'mla', page: '327' }, '(Franck et al. 327)'],
  ['M4 MLA, no author: the title, shortened', warming, { style: 'mla' }, '("Impact of Global Warming")'],
  ['M5 MLA, in the sentence', words, { style: 'mla', form: 'sentence', page: '263' }, 'Wordsworth (263)'],
  ['C1 Chicago, a book in full', suhrke, { style: 'chicago', page: '292' }, 'Astri Suhrke and Howard Adelman, *The Path of a Genocide: The Rwanda Crisis From Uganda to Zaire* (Transaction Publishers, 1999), 292.'],
  ['C2 Chicago, the same book again', suhrke, { style: 'chicago', page: '308', later: true }, 'Suhrke and Adelman, *The Path of a Genocide*, 308.'],
  ['C3 Chicago, one author again', mccune, { style: 'chicago', page: '46', later: true }, 'McCune, *Sexual Discretion*, 46.'],
  ['C4 Chicago, three or more in full, no page', laumann, { style: 'chicago' }, 'Edward O. Laumann et al., *The Social Organization of Sexuality: Sexual Practices in the United States* (University of Chicago Press, 1994).'],
  ['C5 Chicago, three or more again', laumann, { style: 'chicago', later: true }, 'Laumann et al., *The Social Organization of Sexuality*.'],
  ['C6 Chicago, a chapter in full', chapter, { style: 'chicago', page: '56' }, 'Colin Jones, "Nobles, Bourgeois and the Origins of the French Revolution," in *The French Revolution*, ed. Gary Kates (Routledge, 1998), 56.'],
  ['C7 Chicago, a chapter again', chapter, { style: 'chicago', page: '56', later: true }, 'Jones, "Nobles, Bourgeois and the Origins of the French Revolution," 56.'],
  ['C8 Chicago, an article in full', glass, { style: 'chicago' }, 'Jennifer Glass and Philip Levchak, "Red States, Blue States, and Divorce," *American Journal of Sociology* 119, no. 4 (2014): 1002-46, https://doi.org/10.1086/674703.'],
  ['C9 Chicago, an article again', glass, { style: 'chicago', page: '1002-46', later: true }, 'Glass and Levchak, "Red States, Blue States, and Divorce," 1002-46.'],
];
// a source whose Card has no journal or book named: nothing stands where it would, and no comma is left behind (no published example; a gap in the Card is not a form)
CASES.push(['N1 Chicago, an article with no journal named', ref({ kind: 'article', authors: who('Brandt|K.'), title: 'Two Clocks', year: '2021' }), { style: 'chicago', page: '88' }, 'K. Brandt, "Two Clocks" (2021): 88.'],
  ['N2 Chicago, a chapter with no book named', ref({ kind: 'chapter', authors: who('Jones|Colin'), title: 'Nobles', publisher: 'Routledge', year: '1998' }), { style: 'chicago', page: '56' }, 'Colin Jones, "Nobles" (Routledge, 1998), 56.']);
const EXPECTED = CASES.length;
try {
  const C = load('store/citeForms.ts');
  for (const [name, r, ask, want] of CASES) { const got = C.citeOf(r, ask); ok(name, got === want, { got, want }); }
} catch (e) { ok('the unit ran', false, e && e.message); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nCITE-FORMS-DEC23-UNIT VERIFY: PASS (${checks.length} checks)` : `\nCITE-FORMS-DEC23-UNIT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
