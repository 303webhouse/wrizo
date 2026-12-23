// PAGE NUMBERS S1 - THE RULE, browserless: the real store/pageGeometry.ts and store/pageBreaks.ts, transpiled and run. The live counts are page-rule-dec22.mjs.
//   R1  the body of a page: US Letter less her margin at the top and the bottom (1 in, 0.684 in, 1.526 in: the file's own twips)
//   R2  a head or a foot stands in the margin and moves the body in only when it is taller than the margin leaves
//   R3  a foot that holds only a number keeps its 12 pt below; a Section with no head where another has one takes the file's empty line
//   R4  single line: Times New Roman when she chose no face; a face the table lacks takes the browser's figure, else Times New Roman's
//   R5  the file's paragraphs: plain lines that follow one another are one, a list or heading line is its own, a blank ends one (and several end one); the first takes no gap
//   R6  the gap is not kept at a page's top; a heading is, and goes to the next page with its line
//   R8  never one line of a paragraph alone at a page's foot or head (Word's widow and orphan control)
//   R9  a page's last line may hang what the spacing adds below it
//   R10 the laid Sections kept are the newest `cap`, a key read again made newest
//   R7  Sections that print alike flow on, one that differs starts a new page, an empty one takes none; pages are counted straight on
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const read = (rel) => fs.readFileSync(new URL(rel, import.meta.url), 'utf8').split('\r\n').join('\n');
const run = (src, mods = {}) => {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', 'window', out)((p) => { if (p in mods) return mods[p]; throw new Error('unstubbed import ' + p); }, module.exports, module, undefined);
  return module.exports;
};
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const near = (a, b) => Math.abs(a - b) < 0.01;

try {
  const G = run(read('../../src/store/pageGeometry.ts'));
  const B = run(read('../../src/store/pageBreaks.ts'), { './pageScale': { LETTER_IN_BASE: 620 / 8.5 } });
  const off = { pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
  const s = (margins, extra = {}) => ({ margins, lineSpacing: 1.6, ...off, ...extra });

  const bodies = ['normal', 'narrow', 'wide'].map((m) => G.pageBody(s(m)).body);
  ok('R1 the body is Letter less her margin at the top and the bottom', near(bodies[0], 648) && near(bodies[1], 693.5) && near(bodies[2], 572.3), bodies);

  const both = s('narrow', { headers: { on: true, text: 'The Mill' }, footers: { on: true, text: 'Draft 2' }, pageNumbers: { on: true, placement: 'top-right' } });
  const a = G.pageBody(both, G.standsAt(both)), n = G.pageBody(s('normal', { headers: { on: true, text: 'The Mill' } }), { head: true, foot: false });
  ok('R2 a head of two lines pushes a narrow page\'s body in, a foot of one line does not, and a normal margin holds both', near(a.top, 61.3) && near(a.bottom, 49.25) && near(a.body, 681.45) && near(n.top, 72) && near(n.body, 648), { a, n });

  const numberOnly = G.pageBody(s('narrow', { pageNumbers: { on: true, placement: 'bottom-center' } }), { head: false, foot: true });
  const bare = G.pageBody(s('narrow'), { head: true, foot: false });
  ok('R3 a number alone at the foot keeps its 12 pt, and an empty head where another Section has one takes a line', near(numberOnly.bottom, 61.8) && near(bare.top, 49.8), { numberOnly, bare });

  ok('R4 single line: Times New Roman when none chosen, the table\'s face, the browser\'s figure for a face the table lacks, else Times New Roman\'s',
    G.wordSingle(undefined) === 1.15 && G.wordSingle('EB Garamond') === 1.305 && G.wordSingle('Courier Prime') === 1.123 && G.wordSingle('Georgia', 1.136) === 1.136 && G.wordSingle('Georgia') === 1.15);

  const u = (h = 10) => ({ h, n: 1, starts: [0], base: 0 });
  const lines = ['', 'one', '', '', 'two', 'three', '- four', '- five', '', 'six'];
  const p = B.paragraphUnits(lines, lines.map((_, i) => ({ h: 10, n: 1, starts: [0], base: i * 10 })), 5);
  ok('R5 plain lines that follow one another are one paragraph, a list line its own, blanks one gap, the first none',
    p.map((x) => `${x.base}:${x.n}:${x.h}:${x.before || 0}:${x.starts.join('.')}`).join(' ') === '10:1:10:0:0 40:2:20:5:0.10 60:1:10:0:0 70:1:10:0:0 90:1:10:5:0', p);
  // a paragraph of 4 lines, pitch 10, on a page with room for 3 of them after one line: 2 stay and 2 go; with room for 1, all go; a 3-line one never splits
  const para = (n, base) => ({ h: n * 10, n, starts: Array.from({ length: n }, (_, k) => k), base });
  const w1 = B.walkRun([para(1, 0), para(4, 100)], 40).breaks, w2 = B.walkRun([para(1, 0), para(4, 100)], 20).breaks, w3 = B.walkRun([para(2, 0), para(3, 100)], 40).breaks, w4 = B.walkRun([para(1, 0), para(5, 100)], 50).breaks;
  ok('R8 never one line of a paragraph alone at a page\'s foot or head', w1.join() === '102' && w2.join() === '100,102' && w3.join() === '100' && w4.join() === '103', { w1, w2, w3, w4 });

  const gapTop = B.walkRun([{ ...u(), base: 0 }, { ...u(), base: 10, before: 5 }, { ...u(), base: 20, before: 5 }], 20);
  const heading = B.walkRun([{ ...u(), base: 0 }, { ...u(), base: 10, lead: 8 }], 25);
  // each of the two later lines opens a page: the 5 of the gap would not fit with them, and is not counted at the top (10 used, never 15)
  ok('R6 the gap is dropped at a page\'s top; a heading goes over with its line and stands there', gapTop.breaks.join() === '10,20' && near(gapTop.used, 10) && heading.breaks.join() === '10' && near(heading.used, 18), { gapTop, heading });

  const spaced = (k) => Array.from({ length: k }, (_, i) => ({ h: 20, n: 1, starts: [0], base: i, hang: 10 }));
  ok('R9 the last line on a page may hang what the spacing adds below it: 5 lines of 20 (10 of it hanging) stand on 90, a sixth does not', B.walkRun(spaced(5), 90).breaks.length === 0 && B.walkRun(spaced(6), 90).breaks.join() === '5', { a: B.walkRun(spaced(5), 90), b: B.walkRun(spaced(6), 90) });

  const rows = (k) => Array.from({ length: k }, (_, i) => ({ ...u(), base: i * 10 }));
  const out = B.paginate([
    { units: rows(3), H: 40, newPage: false },   // page 1: 30 used
    { units: rows(2), H: 40, newPage: false },   // flows: 1 line on page 1, 1 on page 2
    { units: [], H: 40, newPage: false },        // nothing: no page of its own
    { units: rows(1), H: 40, newPage: true },    // a setup of its own: page 3
  ]);
  ok('R7 alike flow on, a different one starts a page, an empty one takes none, counted straight on',
    out.total === 3 && out.parts[0].before === 0 && out.parts[1].before === 0 && out.parts[1].breaks.join() === '10' && !out.parts[1].startsPage && out.parts[1].used0 === 30 && out.parts[3].before === 2 && out.parts[3].startsPage, out);
  const kept = new Map();
  ['a', 'b', 'c'].forEach((k) => B.keepLast(kept, k, k, 3));
  B.keepLast(kept, 'a', 'A', 3);
  B.keepLast(kept, 'd', 'd', 3);
  ok('R10 only the newest are kept, and a key kept again is the newest', [...kept.keys()].join() === 'c,a,d' && kept.get('a') === 'A', [...kept]);
} catch (e) {
  count += 1; fails += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 900));
}
console.log(fails ? `PAGE-RULE-UNIT-DEC22 VERIFY: FAIL - ${fails}/${count}` : `PAGE-RULE-UNIT-DEC22 VERIFY: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
