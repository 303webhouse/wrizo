// VERSE-UNIT-DEC24 - BROWSERLESS. The verse page (PRESETS 19; Fable, Dec 24, 2:04 pm): for a Poem, a number at every fifth line, counted from her words and never written into them, and a stanza kept whole.
//   V1  what is counted: her lines only; a blank, a heading, a divider and a figure are not; the fifth and the tenth wear their numbers
//   V2  a page keeps a stanza whole: one that does not fit at a page's foot starts the next, unless it is longer than a page
//   V3  Word: its own line numbering, every fifth, restarting with each poem; a heading takes none; a stanza keeps its lines together; with numbers off, none of it
//   V4  the PDF: the numbers stand in the left margin, beside the fifth and tenth lines, and nothing of hers moves
//   V6  every poem of a collection begins a page (Fable, Dec 25, 4:36 and 5:31 pm): the count, the Word file and the PDF each give it a page of its own, the first under the title; a story's Sections and a single poem's parts flow on
//   V6f an empty Title Page keeps its page in the PDF, as in Word and the count
//   V7  that Word file comes back in as the same Sections, with the same words
//   V5  the page's walk and the count go red when their rule is taken out (the mutants)
// Run: node scripts/harness/verse-unit-dec24.mjs   (from apps/desktop; needs no box turn)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const DESKTOP = join(here, '..', '..');
const SRC = join(DESKTOP, 'src');
const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const load = async (entry, mutate) => {
  const plugins = mutate ? [{ name: 'mutant', setup(b) { b.onLoad({ filter: mutate.file }, (a) => { const t = readFileSync(a.path, 'utf8'); if (!t.includes(mutate.find)) throw new Error('mutant text not found: ' + mutate.find); return { contents: t.replace(mutate.find, mutate.to), loader: 'ts' }; }); } }] : [];
  const r = await build({ stdin: { contents: entry, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty', '.woff': 'empty', '.woff2': 'empty' }, plugins });
  return import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
};
let failed = 0, total = 0;
const ok = (name, pass, detail) => { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail === undefined || pass ? '' : '  ' + detail}`); };

const STANZA = (k, n) => Array.from({ length: n }, (_, i) => `Stanza ${k} line ${i + 1}`).join('\n');
const POEM = ['# The Tide', '', STANZA('one', 4), '', STANZA('two', 3), '* * *', '![A boat](file:ab12cd34ef56){w=800 h=600}', STANZA('three', 4)].join('\n');
const numbersOf = (mod) => mod.verseNumbers(POEM).map((n, i) => (n ? `${n}:${POEM.split('\n')[i]}` : null)).filter(Boolean);

try {
  const V = await load("export * from './store/verse'; export { walkRun } from './store/pageBreaks'; export { proseDocx } from './store/proseDocx'; export { prosePdf } from './store/prosePdf'; export { readWoff } from './store/pdfWriter';");

  const got = numbersOf(V);
  ok('V1 the fifth and tenth of her lines wear their numbers; the heading, the blanks, the divider and the figure are not counted', JSON.stringify(got) === JSON.stringify(['5:Stanza two line 1', '10:Stanza three line 3']), JSON.stringify(got));

  // the walk: each unit a stanza of n lines, 10 px a line, on a page 60 px tall
  const unit = (base, n, keep) => ({ h: n * 10, n, base, starts: Array.from({ length: n }, (_, i) => i * 10), ...(keep ? { keep: true } : {}) });
  const walk = (mod, keep) => mod.walkRun([unit(0, 4, keep), unit(100, 4, keep)], 60).breaks;
  ok('V2 a stanza that does not fit at the foot starts the next page whole (without the rule it splits)', JSON.stringify(walk(V, true)) === '[100]' && JSON.stringify(walk(V, false)) === '[120]', JSON.stringify([walk(V, true), walk(V, false)]));
  const long = V.walkRun([unit(0, 2, true), unit(100, 9, true)], 60).breaks;
  ok('V2b a stanza longer than a page still breaks across pages', JSON.stringify(long) === '[140]', JSON.stringify(long));   // it flows from where it stands: the one break falls inside it

  // the files: two poems, one heading, stanzas
  const two = (mod, on) => {
    const part = (id, name, md) => ({ id, name, level: 0, md, src: md, txt: md, html: '', poem: true, ...(on ? { verse: mod.verseNumbers(md) } : {}) });
    return [part('a', 'First', `# Low Water\n\n${STANZA('a', 6)}\n\n${STANZA('b', 5)}`), part('b', 'Second', STANZA('c', 7))];
  };
  const xmlOf = (bytes) => { const s = Buffer.from(bytes).toString('utf8'); const a = s.indexOf('<w:document '); return s.slice(a, s.indexOf('</w:document>', a)); };
  const on = xmlOf(V.proseDocx('Poems', two(V, true), null)), off = xmlOf(V.proseDocx('Poems', two(V, false), null));
  const count = (s, re) => (s.match(re) || []).length;
  const paraWith = (s, words) => (s.match(/<w:p>(?:(?!<\/w:p>).)*<\/w:p>/gs) || []).find((p) => p.includes(words)) || '';
  ok('V3 Word numbers every fifth line, in each poem from 1: one section a poem, the second flowing on', count(on, /<w:lnNumType w:countBy="5" w:distance="240" w:restart="newSection"\/>/g) === 2 && count(on, /<w:type w:val="continuous"\/>/g) >= 1, JSON.stringify([count(on, /lnNumType/g), count(on, /continuous/g)]));
  ok('V3b a heading takes no number, and a stanza keeps its lines together', paraWith(on, 'Low Water').includes('<w:suppressLineNumbers/>') && paraWith(on, 'Stanza a line 1').includes('<w:keepLines/>') && !paraWith(on, 'Stanza a line 1').includes('suppressLineNumbers'), paraWith(on, 'Stanza a line 1').slice(0, 200));
  ok('V3c with numbers off the file holds no numbering and no suppressing', !/lnNumType|suppressLineNumbers|continuous/.test(off) && paraWith(off, 'Stanza a line 1').includes('<w:keepLines/>'), '');

  // the PDF, read back by the text operators
  const fonts = [];
  for (const style of ['400-normal', '700-normal', '400-italic', '700-italic']) for (const set of ['latin', 'latin-ext']) fonts.push(await V.readWoff(new Uint8Array(readFileSync(join(DESKTOP, 'node_modules/@fontsource/courier-prime/files', `courier-prime-${set}-${style}.woff`)))));
  const pdfOn = V.prosePdf('Poems', two(V, true), null, fonts), pdfOff = V.prosePdf('Poems', two(V, false), null, fonts);
  const a = pdfOn.pages.flatMap((p) => p.runs), b = pdfOff.pages.flatMap((p) => p.runs);
  const margin = (r) => r.size === 9 && r.x < 72;
  const extra = a.filter(margin), rest = a.filter((r) => !margin(r));
  const level = extra.every((n) => a.some((r) => !margin(r) && r.y === n.y && r.x >= 72));
  ok('V4 the PDF numbers the fifth and tenth lines of each poem in the left margin, level with their lines, and nothing of hers moves', b.length > 0 && JSON.stringify(extra.map((r) => r.text)) === '["5","10","5"]' && level && JSON.stringify(rest) === JSON.stringify(b), JSON.stringify({ extra, a: a.length, b: b.length }));

  // V6, V7: three poems and a last Section, with a title; the same four as a story's
  const four = (poem) => ['Low Water', 'The Bell', 'What It Keeps', 'Notes'].map((name, i) => { const md = STANZA(`p${i}`, 4); return { id: `s${i}`, name, level: 0, md, src: md, txt: md, html: '', ...(poem ? { poem: true, ...(poem === 'parts' ? {} : { ownPage: true }) } : {}) }; });
  const setup = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
  const P = await load("export { framed, framesOf } from './components/usePageBreaks'; export { paginate } from './store/pageBreaks';");
  const newPages = (poem) => { const parts = four(poem).map((x) => ({ ...x, text: x.md, setup, face: 'Courier Prime', points: 12 })); return P.framesOf('Eleven Lamps', parts, parts.map((x) => x.text)).map((f) => f.newPage); };
  const docx = (poem) => V.proseDocx('Eleven Lamps', four(poem), null), breaksIn = (s) => count(s, /<w:pageBreakBefore\/>/g), pagesOf = (poem) => V.prosePdf('Eleven Lamps', four(poem), null, fonts).pages.map((p) => p.runs.map((r) => r.text).join(' '));
  const poemPages = pagesOf(true), storyPages = pagesOf(false), poemXml = xmlOf(docx(true));
  ok('V6 every poem begins a page in the count, in Word and in the PDF, the first under the title', JSON.stringify(newPages(true)) === '[false,true,true,true]' && breaksIn(poemXml) === 3 && ['The Bell', 'What It Keeps', 'Notes'].every((w) => paraWith(poemXml, w).includes('<w:pageBreakBefore/>')) && !paraWith(poemXml, 'Low Water').includes('pageBreakBefore') && poemPages.length === 4 && /Eleven Lamps/.test(poemPages[0]) && /Low Water/.test(poemPages[0]) && /The Bell/.test(poemPages[1]) && /Notes/.test(poemPages[3]), JSON.stringify([newPages(true), breaksIn(poemXml), poemPages.map((p) => p.slice(0, 40))]));
  ok("V6b a story's Sections still flow on: no break of ours in the count, in Word or in the PDF", JSON.stringify(newPages(false)) === '[false,false,false,false]' && breaksIn(xmlOf(docx(false))) === 0 && storyPages.length < 4, JSON.stringify([newPages(false), breaksIn(xmlOf(docx(false))), storyPages.length]));
  ok('V6d a single poem in parts runs on, in the count, in Word and in the PDF', JSON.stringify(newPages('parts')) === '[false,false,false,false]' && breaksIn(xmlOf(docx('parts'))) === 0 && pagesOf('parts').length < 4, JSON.stringify([newPages('parts'), breaksIn(xmlOf(docx('parts'))), pagesOf('parts').length]));
  const B = await load("export { isCollection } from './store/builtSources';"), sec = (name, text = '', template = null) => ({ id: name, text, pageSettings: { name, ...(template ? { template } : {}) } });
  ok("V6e a Table of Contents says it is a collection, one that fills itself or hers; I, II, III does not, nor a Title Page", B.isCollection([sec('Title Page'), sec('Table of Contents'), sec('Low Water')]) && B.isCollection([sec('Table of Contents', 'Low Water, 3'), sec('Low Water')]) && !B.isCollection([sec('I'), sec('II'), sec('III')]) && !B.isCollection([sec('Title Page', '', 'title'), sec('I'), undefined]), '');
  // a collection as New makes it: a title page, five poems with no words yet; the file prints each name on a page, so the count has five more
  const bareRun = (poem) => { const parts = ['Title Page', 'Poem 1', 'Poem 2'].map((name, i) => ({ id: `e${i}`, name, level: 0, text: '', setup, face: 'Courier Prime', points: 12, ...(poem ? { poem: true, ownPage: true } : {}) })); const f = P.framesOf('Eleven Lamps', parts, parts.map(() => '')); return P.paginate(f.map((x) => ({ units: P.framed({ lines: [''], units: [] }, x), H: x.H, newPage: x.newPage }))).total; };
  const blank = (poem) => V.prosePdf('Eleven Lamps', ['Title Page', 'Poem 1', 'Poem 2'].map((name, i) => ({ id: `e${i}`, name, level: 0, md: '', src: '', txt: '', html: '', ...(poem ? { poem: true, ownPage: true } : {}) })), null, fonts).pages.length;
  ok('V6c poems with a name and no words yet: the count has as many pages as the file, three; a story of the same is one', bareRun(true) === 3 && blank(true) === 3 && bareRun(false) === 1 && blank(false) === 1, JSON.stringify([bareRun(true), blank(true), bareRun(false), blank(false)]));
  // a collection as New makes it, unnamed: its Title Page with no words is a page of its own (Fable, Dec 25, 11:02 pm: the count and Word said 9 pages, the PDF 8)
  const opened = (first) => ['Title Page', 'Poem 1', 'Poem 2'].map((name, i) => ({ id: `t${i}`, name, level: 0, md: '', src: '', txt: '', html: '', ...(i ? { poem: true, ownPage: true } : { titlePage: true, bare: true, ownPage: true, endsPage: true, ...first }) }));
  const openPdf = (first) => V.prosePdf(null, opened(first ?? {}), null, fonts).pages.length, openWord = breaksIn(xmlOf(V.proseDocx(null, opened({}), null)));
  const openCount = (() => { const parts = opened({}).map((x) => ({ ...x, text: '', setup, face: 'Courier Prime', points: 12 })); const f = P.framesOf('', parts, parts.map(() => '')); return P.paginate(f.map((x) => ({ units: P.framed({ lines: [''], units: [] }, x), H: x.H, newPage: x.newPage }))).total; })();
  ok('V6f an empty Title Page keeps its page in the PDF, as in Word and the count, with page numbers of its own or not', openCount === 3 && openPdf() === 3 && openWord === 2 && openPdf({ page: { pageNumbers: { on: true, placement: 'bottom-center' } } }) === 3, JSON.stringify([openCount, openPdf(), openWord, openPdf({ page: { pageNumbers: { on: true, placement: 'bottom-center' } } })]));
  const { parseXml } = await import('../mini-xml.mjs');
  const I = await load("export { readDocx } from './store/importFile/docx'; export { planImport } from './store/importFile/plan';");
  const back = I.planImport(await I.readDocx(docx(true), { parse: parseXml }), 'Eleven Lamps.docx');
  ok('V7 the Word file comes back as the same four Sections, with the same words', JSON.stringify(back.sections.map((x) => x.name)) === JSON.stringify(four(true).map((x) => x.name)) && back.sections.every((x, i) => (x.text ?? '').replace(/\s+/g, ' ').trim() === four(true)[i].md.replace(/\s+/g, ' ').trim()), JSON.stringify(back.sections.map((x) => [x.name, String(x.text).slice(0, 60)])));

  const noKeep = await load("export { walkRun } from './store/pageBreaks';", { file: /pageBreaks\.ts$/, find: 'if (u.keep && j === 0', to: 'if (false && j === 0' });
  const allLines = await load("export * from './store/verse';", { file: /store[\\/]verse\.ts$/, find: "line.trim() === '' || HEADING.test(line) || ", to: '' });
  ok('V5 MUTANTS: the walk without its stanza rule splits the stanza, and a count that takes blanks and headings numbers other lines', JSON.stringify(walk(noKeep, true)) === '[120]' && JSON.stringify(numbersOf(allLines)) !== JSON.stringify(got), JSON.stringify([walk(noKeep, true), numbersOf(allLines)]));
} catch (e) {
  ok('the modules load and run', false, String((e && e.stack) || e).slice(0, 900));
}
console.log(failed ? `\nVERSE-UNIT-DEC24 VERIFY: FAIL - ${failed}/${total} failed` : `\nVERSE-UNIT-DEC24 VERIFY: PASS (${total} checks)`);
process.exit(failed ? 1 : 0);
