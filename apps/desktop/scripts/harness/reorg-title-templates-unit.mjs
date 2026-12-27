// THE TITLE PAGE'S TEMPLATES, THEIR PURE HALF (PRESETS-B; Fable accepted the plan Dec 2, 11:14 pm: "Buttons on the Title Page and the sources Section only"; items 3, 6 and 13). BROWSERLESS: no browser, no box turn.
// The real store/titleTemplates.ts and store/titlePage.ts are transpiled and run; each law is given a mutant that must LAND and turn its own check red.
//   OFFERS    None offers Manuscript, Book Title, Report Cover, Custom; APA Student and Professional; Chicago one; MLA one; AP none
//   TEXT      each layout writes its own aligned text from her fields; an all-empty sheet writes nothing
//   PLAIN     no layout's text is ever taken for the five-field Manuscript sheet, whichever of its fields she has filled (nothing new is saved, so they reopen as plain aligned text)
//   HERS      the text holds only what she typed and the dialect's own marks: no placeholder, no sample word; "Author Note" is written only when she writes a note, a dissertation's "submitted to" only with her university
//   THESIS    a paper with an Abstract and a Table of Contents or a chapter is a thesis or a dissertation, and no other paper is (nothing is saved to know it)
//   WORDS     the buttons' and fields' words are in the lexicon
// VERIFY: the verdict line at the foot (REORG-TITLE-TEMPLATES-UNIT VERIFY).
// Run: node scripts/harness/reorg-title-templates-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const rd = (p) => { try { return lf(fs.readFileSync(new URL('../../src/' + p, import.meta.url), 'utf8')); } catch { return ''; } };
const J = (v) => JSON.stringify(v);
function load(src, stubs = {}) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (p in stubs) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const SRC = { tpl: rd('store/titleTemplates.ts'), title: rd('store/titlePage.ts'), chrome: rd('store/lexicon/canonical/chrome.ts') };

const FULL = { title: 'The Late Ferry', subtitle: 'A Crossing', author: 'Ada Marsh', name: 'Ada Marsh', affiliation: 'Quay College', course: 'Writing 2', instructor: 'Dr. Vale', date: 'May 3', university: 'Quay University', degree: 'Doctor of Philosophy', advisor: 'Dr. Vale', organization: 'Quay Press', note: 'Thanks to the crew.' };
const C = '>< ';
const E = ['', '', ''];
// what each layout writes from FULL, line by line
const WANT = {
  book: [...E, ...E, C + 'The Late Ferry', C + 'Ada Marsh'],
  report: [...E, ...E, C + 'The Late Ferry', C + 'Ada Marsh', C + 'Quay Press', C + 'May 3'],
  'apa-student': [...E, C + '**The Late Ferry**', C, C + 'Ada Marsh', C + 'Quay College', C + 'Writing 2', C + 'Dr. Vale', C + 'May 3'],
  'apa-pro': [...E, C + '**The Late Ferry**', C, C + 'Ada Marsh', C + 'Quay College', ...E, C + '**Author Note**', 'Thanks to the crew.'],
  chicago: [...E, ...E, '', C + 'The Late Ferry', C + 'A Crossing', ...E, ...E, '', C + 'Ada Marsh', C + 'Writing 2', C + 'May 3'],
  mla: ['Ada Marsh', 'Dr. Vale', 'Writing 2', 'May 3', C + 'The Late Ferry', C],
  // a dissertation's own (Fable, Dec 26, 10:16 pm), in the usual order
  dissertation: [...E, C + 'The Late Ferry', C + 'A Crossing', ...E, C + 'A dissertation submitted to Quay University', C + 'Doctor of Philosophy', ...E, C + 'Ada Marsh', C + 'Dr. Vale', ...E, C + 'May 3'],
};

const LAWS = {
  OFFERS: (src) => {
    const T = load(src.tpl);
    const got = ['none', 'apa', 'chicago', 'mla', 'ap'].map((s) => T.titleOffers(s).join(','));
    // a thesis or dissertation is offered its own page first, under any guide that has a title page
    const thesis = ['none', 'apa', 'chicago', 'mla', 'ap'].map((s) => T.titleOffers(s, true, true).join(',')), paper = T.titleOffers('none', true).join(',');
    return [J(got) === J(['manuscript,book,report,custom', 'apa-student,apa-pro', 'chicago', 'mla', '']) && paper === 'mla,apa-student,chicago,custom'
      && J(thesis) === J(['dissertation,mla,apa-student,chicago,custom', 'dissertation,apa-student,apa-pro', 'dissertation,chicago', 'dissertation,mla', '']), J({ got, paper, thesis })];
  },
  TEXT: (src) => {
    const T = load(src.tpl);
    const bad = Object.entries(WANT).filter(([id, w]) => T.layoutText(id, FULL) !== w.join('\n')).map(([id]) => [id, T.layoutText(id, FULL)]);
    const empty = Object.keys(WANT).filter((id) => T.layoutText(id, {}) !== '' || T.layoutText(id, { title: '   ' }) !== '');
    return [bad.length === 0 && empty.length === 0 && J(Object.keys(T.LAYOUT_FIELDS)) === J(Object.keys(WANT)), J({ bad: bad.slice(0, 2), empty })];
  },
  PLAIN: (src) => {
    const T = load(src.tpl), P = load(src.title);
    const bad = [];
    for (const [id, fields] of Object.entries(T.LAYOUT_FIELDS)) {
      const cases = [FULL, ...fields.map((k) => ({ [k]: FULL[k] })), ...fields.map((k) => ({ ...FULL, [k]: '' }))];
      for (const c of cases) { const text = T.layoutText(id, c); if (text && P.parseTitlePage(text) !== null) bad.push([id, text]); }
    }
    return [bad.length === 0, J(bad.slice(0, 2))];
  },
  HERS: (src) => {
    const T = load(src.tpl);
    const bad = [];
    for (const [id, fields] of Object.entries(T.LAYOUT_FIELDS)) {
      let text = T.layoutText(id, Object.fromEntries(fields.map((k) => [k, 'q' + k + 'q'])));
      if (id === 'apa-pro') text = text.replace('**Author Note**', '');
      if (id === 'dissertation') text = text.replace('A dissertation submitted to ', '');
      const left = fields.reduce((t, k) => t.split('q' + k + 'q').join(''), text).replace(/[><*\s]/g, '');
      if (left) bad.push([id, left]);
    }
    const noNote = T.layoutText('apa-pro', { ...FULL, note: '' });
    const noSchool = T.layoutText('dissertation', { ...FULL, university: '' });
    return [bad.length === 0 && !/Author Note/.test(noNote) && !!noSchool && !/submitted/.test(noSchool), J({ bad, noNote: /Author Note/.test(noNote), noSchool })];
  },
  THESIS: (src) => {
    const T = load(src.tpl);
    const yes = [['Title Page', 'Abstract', 'Table of Contents', 'Chapter 1'], ['Title Page', 'Abstract', 'Chapter 1'], ['Title Page', 'Abstract', 'Table of Contents', 'The Tides']];
    const no = [['Title Page', 'Abstract', 'Introduction', 'Methods'], ['Front Matter', 'Chapter 1'], ['Title Page', 'Aim', 'Method'], ['Title Page', 'Table of Contents', 'Poem 1']];
    const bad = [...yes.filter((n) => !T.isThesisLike(n)), ...no.filter((n) => T.isThesisLike(n))];
    return [bad.length === 0, J(bad)];
  },
  WORDS: (src) => {
    const want = { templGroup: 'Title Templates', templManuscript: 'Manuscript', templBookTitle: 'Book Title', templReportCover: 'Report Cover', templCustom: 'Custom', templApaStudent: 'APA Student', templApaPro: 'APA Professional',
      templChicago: 'Chicago Style', templMla: 'MLA Heading and Title', templShow: 'Show Templates', templFTitle: 'Title', templFSubtitle: 'Subtitle', templFAuthor: 'Author', templFName: 'Your Name', templFAffiliation: 'School or Organization',
      templFCourse: 'Course', templFInstructor: 'Instructor', templFDate: 'Date', templFOrganization: 'Organization', templFNote: 'Author Note', templDissertation: 'Dissertation', templFUniversity: 'University', templFDegree: 'Degree', templFAdvisor: 'Advisor or Committee' };
    const bad = Object.entries(want).filter(([k, w]) => !src.chrome.includes(`\n  ${k}: '${w}',`)).map(([k]) => k);
    return [bad.length === 0, J(bad)];
  },
};

const sub = (text, a, b) => (text.includes(a) ? text.replace(a, () => b) : null);
const MUTANTS = [
  ['AP is offered a title page', 'OFFERS', (s) => ({ ...s, tpl: sub(s.tpl, "if (style === 'ap') return [];", "if (style === 'ap') return ['book'];") })],
  ['APA loses its Professional button', 'OFFERS', (s) => ({ ...s, tpl: sub(s.tpl, "return ['apa-student', 'apa-pro'];", "return ['apa-student'];") })],
  ['the APA title is not bold', 'TEXT', (s) => ({ ...s, tpl: sub(s.tpl, "if (id === 'apa-student') return [...blank(3), centred(bold(f('title')))", "if (id === 'apa-student') return [...blank(3), centred(f('title'))") })],
  ['an empty sheet writes its blank lines', 'TEXT', (s) => ({ ...s, tpl: sub(s.tpl, "if (LAYOUT_FIELDS[id].every((k) => !f(k))) return '';", '') })],
  ['MLA drops the empty centred line, so it reads as a Manuscript contact block', 'PLAIN', (s) => ({ ...s, tpl: sub(s.tpl, "centred(f('title')), centred('')].join('\\n');", "centred(f('title'))].join('\\n');") })],
  ['Book Title writes the Manuscript sheet\'s "by"', 'PLAIN', (s) => ({ ...s, tpl: sub(s.tpl, "centred(f('title')), centred(f('author'))].join('\\n');", "centred(f('title')), centred('by'), centred(f('author'))].join('\\n');") })],
  ['a placeholder word reaches her page', 'HERS', (s) => ({ ...s, tpl: sub(s.tpl, "centred(f('subtitle'))", "centred(f('subtitle') || 'Subtitle')") && sub(s.tpl, "centred(f('subtitle'))", "centred('Subtitle ' + f('subtitle'))") })],
  ['a thesis is offered no page of its own', 'OFFERS', (s) => ({ ...s, tpl: sub(s.tpl, "['dissertation', ...offers]", 'offers') })],
  ['the school\'s line stands with no school', 'HERS', (s) => ({ ...s, tpl: sub(s.tpl, "centred(f('university') ? `A dissertation submitted to ${f('university')}` : '')", "centred(`A dissertation submitted to ${f('university')}`)") })],
  ['a research paper is taken for a thesis', 'THESIS', (s) => ({ ...s, tpl: sub(s.tpl, 'return has(/^abstract$/i) && ', 'return has(/^abstract$/i) || ') })],
  ['a button\'s word is changed', 'WORDS', (s) => ({ ...s, chrome: sub(s.chrome, "templBookTitle: 'Book Title',", "templBookTitle: 'Book',") })],
];

const results = [];
const ok = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail });
const run = (src) => { const r = {}; for (const [k, fn] of Object.entries(LAWS)) { try { const [pass, detail] = fn(src); r[k] = { pass: !!pass, detail }; } catch (e) { r[k] = { pass: false, detail: 'THREW ' + String(e && e.message).slice(0, 160) }; } } return r; };
const base = run(SRC);
for (const k of Object.keys(LAWS)) ok(`${k} on the real titleTemplates.ts / titlePage.ts / lexicon`, base[k].pass, base[k].detail);
for (const [name, key, mut] of MUTANTS) {
  const s = mut(SRC);
  const landed = Object.values(s).every((x) => x !== null && x !== undefined);
  const r = landed ? run(s) : null;
  ok(`MUT ${name}: it LANDED and ${key} goes RED`, landed && r[key].pass === false, J({ landed, pass: r && r[key].pass }));
}
let failed = 0;
for (const x of results) { if (!x.pass) failed += 1; console.log(`${x.pass ? 'PASS' : 'FAIL'}  ${x.name}${x.pass ? '' : '  -- ' + x.detail}`); }
console.log(`REORG-TITLE-TEMPLATES-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${results.length} failed` : `PASS (${results.length} checks)`}`);
process.exit(failed ? 1 : 0);
