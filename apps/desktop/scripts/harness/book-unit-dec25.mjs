// A BOOK'S CHAPTERS EACH BEGIN A PAGE: the rule itself, without a browser (Fable, Dec 25; Nick, 9:47 pm: every chapter is a Section of its own; store/builtSources.ts bookDepth). As she does it: chapters-own-page-dec25.mjs.
//   K1  what says it is a book: a chapter's name in its many forms, Front Matter, a Prologue, a Contents, a Story 1, the length of a novella
//   K2  what is no book: a short story's Parts, an essay, an article, a report, a script, a poem, one Section alone, "Chapter Outline"
//   K3  how deep: scenes under a chapter run on; chapters under a Part begin a page, and the Part itself
//   K4  a chapter with a name and no words yet has its page in the count, as in the file
//   K5  MUTANT: without the length, a long novel with titled chapters runs on
// Run: node scripts/harness/book-unit-dec25.mjs   (from apps/desktop; needs no box turn)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DESKTOP = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = join(DESKTOP, 'src');
const { build } = createRequire(createRequire(join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const load = async (entry, mutate) => {
  const plugins = mutate ? [{ name: 'mutant', setup(b) { b.onLoad({ filter: mutate.file }, (a) => { const t = readFileSync(a.path, 'utf8'); if (!t.includes(mutate.find)) throw new Error('mutant text not found: ' + mutate.find); return { contents: t.replace(mutate.find, mutate.to), loader: 'ts' }; }); } }] : [];
  const r = await build({ stdin: { contents: entry, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty', '.woff': 'empty', '.woff2': 'empty' }, plugins });
  return import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
};
const J = JSON.stringify;
let failed = 0, total = 0;
const ok = (name, pass, got) => { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(got).slice(0, 600)}`}`); };

let n = 0;
const sec = (name, level = 0, letters = 40, more = {}) => ({ id: `b${(n += 1)}`, text: 'x'.repeat(letters), pageType: 'manuscript', ...more, pageSettings: { name, ...(level ? { level } : {}), ...(more.template ? { template: more.template } : {}) } });
const names = (...list) => list.map((x) => sec(x));

try {
  const { bookDepth } = await load("export { bookDepth } from './store/builtSources';");
  const depths = (cases) => cases.map(([list, type]) => bookDepth(list, type));

  const books = [
    [names('Chapter 1', 'Chapter 2'), 'blank'], [names('Chapter One', 'Chapter Two'), null], [names('CHAPTER XII', 'After'), 'story'], [names('Chapter Twenty-One: The Lamp', 'The Bell'), 'story'], [names('Ch. 3', 'Ch. 4'), 'blank'],
    [names('Front Matter', 'The Boathouse', 'Nine Hulls'), 'story'], [names('Prologue', 'The Boathouse'), 'story'], [names('The Boathouse', 'Epilogue'), 'blank'], [names('Title Page', 'Table of Contents', 'Low Water'), 'story'],
    [names('Title Page', 'Story 1', 'Story 2'), 'story'], [names('Essay 1', 'Essay 2'), 'story'], [names('Title Page', 'Abstract', 'Chapter 1', 'References'), 'paper'],
    [[sec('The Boathouse', 0, 60000), sec('Nine Hulls', 0, 50000)], 'story'],
  ];
  ok('K1 a book, whichever way it says so', depths(books).every((d) => d === 0), depths(books));

  const others = [
    [names('Part 1', 'Part 2', 'Part 3'), 'story'], [names('Opening', 'Turn', 'Reflection'), 'blank'], [names('Headline', 'Introduction', 'Section 1'), 'article'], [names('Executive Summary', 'Findings', 'Appendix'), 'work'], [names('Prologue', 'Act One'), 'script'],
    [names('Chapter 1', 'Chapter 2'), 'poem'], [names('Chapter 1'), 'story'], [names('Overview', 'Chapter Outline', 'Sample Chapter'), 'work'], [names('The Boathouse', 'Nine Hulls'), 'story'], [[sec('Chapter 1', 0, 40, { pageType: 'script' }), sec('Chapter 2')], 'blank'],
    [[sec('Introduction', 0, 60000), sec('Findings', 0, 60000)], 'paper'], [names('Chapters I cut', 'Notes'), 'blank'],
  ];
  ok('K2 no book: its Sections run on', depths(others).every((d) => d === null), depths(others));

  const deep = [
    [[sec('Chapter 1'), sec('The Kitchen', 1), sec('The Stairs', 1), sec('Chapter 2')], 'story', 0],
    [[sec('Part One', 0, 0), sec('Chapter 1', 1), sec('The Kitchen', 2), sec('Chapter 2', 1)], 'story', 1],
    [[sec('Front Matter'), sec('Part One', 0, 0), sec('The Boathouse', 1), sec('Nine Hulls', 1)], 'story', 1],
    [[sec('Prologue'), sec('The Boathouse', 0), sec('The Kitchen', 1)], 'story', 0],
  ];
  ok('K3 scenes under a chapter run on; the chapters under a Part begin a page', deep.every(([l, t, want]) => bookDepth(l, t) === want), deep.map(([l, t, want]) => [bookDepth(l, t), want]));

  const P = await load("export { framed, framesOf } from './components/usePageBreaks'; export { paginate } from './store/pageBreaks';");
  const V = await load("export { prosePdf } from './store/prosePdf'; export { readWoff } from './store/pdfWriter';");
  const setup = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
  const run = (own) => { const parts = ['Front Matter', 'Chapter 1', 'Chapter 2'].map((name, i) => ({ id: `e${i}`, name, level: 0, text: '', setup, face: 'Courier Prime', points: 12, ...(own ? { ownPage: true } : {}) })); const f = P.framesOf('Low Water', parts, parts.map(() => '')); return P.paginate(f.map((x) => ({ units: P.framed({ lines: [''], units: [] }, x), H: x.H, newPage: x.newPage }))).total; };
  ok('K4 a chapter with a name and no words yet has its page: three, and one where they run on', run(true) === 3 && run(false) === 1, [run(true), run(false), typeof V.prosePdf]);

  const short = await load("export { bookDepth } from './store/builtSources';", { file: /builtSources\.ts$/, find: '< NOVELLA) return null', to: '< 1e12) return null' });
  ok('K5 MUTANT: without the length, a long novel with titled chapters runs on', short.bookDepth([sec('The Boathouse', 0, 60000), sec('Nine Hulls', 0, 50000)], 'story') === null, short.bookDepth([sec('The Boathouse', 0, 60000), sec('Nine Hulls', 0, 50000)], 'story'));
} catch (e) {
  ok('the modules load and run', false, String((e && e.stack) || e).slice(0, 900));
}
const EXPECTED = 5, pass = !failed && total === EXPECTED;
console.log(pass ? `\nBOOK-UNIT-DEC25 VERIFY: PASS (${total} checks)` : `\nBOOK-UNIT-DEC25 VERIFY: FAIL - ${failed}/${total} failed${total === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
