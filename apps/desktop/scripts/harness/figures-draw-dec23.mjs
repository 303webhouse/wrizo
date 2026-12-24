// FIGURES TIP 1c, A FIGURE DRAWN WHERE ITS LINES STAND, BROWSERLESS (INK, Dec 23): store/figureDraw.ts, the pure half. The live half (the rows, the caret, the picture's file) is figures-page-live-dec23.mjs.
//   D  DRAWN   a picture's line is one row with its own proportion and width; a table's or chart's first row carries the drawing over all its lines, one line of drawing to a line of the block, every other row is its line, out of sight
//   L  1:1     every line's markup carries the line's own characters once and nothing else as text: strip the tags and the line is what comes out (the caret restore stands on it), whatever the figure is
//   P  PLAIN   a lookalike that the engine does not take is plain lines (unclosed fence, a picture with no size or from the web, a blank line inside a block, a fence of code)
//   B  BOUNDS  a change to any line of a block redraws the whole block: the first and last line of it, from any of its lines
//   S  SPEED   a page of 5000 plain lines asks "is this a figure" for every line in well under a second
// Run: node scripts/harness/figures-draw-dec23.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(path.resolve(here, '..', '..'), 'src');
const esbuild = createRequire(createRequire(path.join(path.resolve(here, '..', '..'), 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const J = JSON.stringify;
const REAL = lf(fs.readFileSync(path.join(SRC, 'store', 'figureDraw.ts'), 'utf8'));
let n = 0, total = 0, failed = 0;
async function load(src) {
  try {
    const res = await esbuild.build({ stdin: { contents: "export * from './store/figureDraw'; export * from './store/figures';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
      plugins: [{ name: 'src', setup(b) { b.onLoad({ filter: /store[\\/]figureDraw\.ts$/ }, () => ({ contents: src, loader: 'ts' })); } }] });
    return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 140) }; }
}
const mut = (from, to) => { if (!REAL.includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 60)); return REAL.replace(from, to); };
const textOf = (html) => html.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

async function checks(src) {
  const F = await load(src);
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (F.error) { ok('D: the module loads', false, F.error); return out; }
  const PIC = F.makePicture('ab12cd34ef', 640, 480, 'A harbour at dawn');
  const PIC2 = F.makePicture('ab12cd34ef', 640, 480, 'Two thirds', [['fit', 'two-thirds']]);
  const TAB = F.makeTable(['Port', 'Tonnes'], [['Salt', '12'], ['Tin', '7']], 'Cargo by port');
  const TABN = F.makeTable(['Port', 'Tonnes'], [['Salt', '12'], ['Tin', '7']], 'With a note', [['note', 'Seen from the quay']]);
  const CHT = F.makeChart('bars', [{ label: 'Salt', value: 12 }, { label: 'Tin', value: 6 }], 'Tonnes landed');
  const NASTY = F.makeTable(['A "quoted" <b>', 'B & C'], [['x', 'y']], 'Cap <i>tion</i> "q"');
  const lines = ['Opening words.', '', ...PIC.split('\n'), 'Between.', ...TAB.split('\n'), '', ...CHT.split('\n'), ...TABN.split('\n'), ...PIC2.split('\n'), ...NASTY.split('\n'), 'The end.'];
  const rowOf = (i) => { const fl = F.figureLineAt(lines, i); return fl ? F.figureRowHtml(fl, lines[i]) : null; };
  const at = (s) => lines.indexOf(s);
  const picI = at(PIC), tabI = at(TAB.split('\n')[0]), chtI = at(CHT.split('\n')[0]);
  const pic = rowOf(picI);
  ok('D1 a picture\'s line is one row with its own proportion, full width and its file named', !!pic && pic.includes('data-fig="picture"') && pic.includes('--fa:640/480') && pic.includes('--fw:100%') && pic.includes('data-file="ab12cd34ef"') && pic.includes('contenteditable="false"'), pic);
  ok('D2 her chosen width is the row\'s width (two thirds)', rowOf(at(PIC2))?.includes('--fw:66.667%'), rowOf(at(PIC2)));
  const head = rowOf(tabI);
  const body = [1, 2, 3, 4, 5].map((k) => rowOf(tabI + k));
  ok('D3 a table\'s first row carries the drawing over all its lines: one line of drawing to a line of the block', !!head && head.includes('data-fig="table"') && head.includes('data-lines="6"') && (head.match(/md-fig-ln/g) ?? []).length === 6 && head.includes('md-fig-th') && (head.match(/md-fig-tr/g) ?? []).length === 3, head);
  ok('D4 every other row of the block is its line out of sight, with no drawing of its own', body.every((r) => r && r.includes('data-fig="body"') && !r.includes('md-fig-art') && !r.includes('md-fig-ln')) && rowOf(tabI + 6) === null, body);
  const tn = rowOf(at(TABN.split('\n')[0]));
  ok('D5 a table with its saved facts line keeps one line of drawing to a line (the facts line has its own)', !!tn && tn.includes('data-lines="7"') && (tn.match(/md-fig-ln/g) ?? []).length === 7 && tn.includes('md-fig-facts'), tn);
  const ch = rowOf(chtI);
  ok('D6 a chart\'s lines are drawn as bars one to a line until the drawer stands, each by its share of the largest', !!ch && ch.includes('--v:1.0000') && ch.includes('--v:0.5000') && ch.includes('data-lines="4"') && (ch.match(/md-fig-ln/g) ?? []).length === 4, ch);
  const all = lines.map((l, i) => [l, rowOf(i)]).filter(([, h]) => h);
  ok('L1 every figure line\'s markup carries its own characters once and no other text (the 1:1 law)', all.length > 20 && all.every(([l, h]) => textOf(h) === l), all.find(([l, h]) => textOf(h) !== l));
  ok('L2 words that would break a tag or an attribute are escaped: the markup holds their characters and no tag of hers', !!rowOf(at(NASTY.split('\n')[0])) && !/<b>|<i>/.test(rowOf(at(NASTY.split('\n')[0]))) && rowOf(at(NASTY.split('\n')[0])).includes('data-t="Cap &lt;i&gt;tion&lt;/i&gt; &quot;q&quot;"'), rowOf(at(NASTY.split('\n')[0])));
  const none = [
    ['an unclosed fence', ['```figure:table x', '| a | b |', '| --- | --- |', '| 1 | 2 |']],
    ['a picture with no size', ['![x](file:ab12cd34ef)']],
    ['a picture from the web', ['![x](https://example.com/a.png){w=10 h=10}']],
    ['a blank line inside a block', ['```figure:chart bars x', 'a | 1', '', 'b | 2', '```']],
    ['a fence of code', ['```js', 'let a = 1;', '```']],
    ['a table that is not one', ['```figure:table x', 'just words', '```']],
    ['plain words', ['Only words.', 'More words.']],
  ];
  for (const [why, ls] of none) ok(`P ${why} is plain lines`, ls.every((_, i) => F.figureLineAt(ls, i) === null), why);
  ok('B1 from any line of a block the bounds are the block\'s first and last line; a plain line has none', [0, 1, 2, 3, 4, 5].every((k) => J(F.figureBoundsAt(lines, tabI + k)) === J([tabI, tabI + 5])) && F.figureBoundsAt(lines, 0) === null && J(F.figureBoundsAt(lines, picI)) === J([picI, picI]), [tabI, F.figureBoundsAt(lines, tabI + 3)]);
  ok('B2 a closing fence of a figure above is not inside the next block\'s lines', F.figureLineAt(lines, at('Between.')) === null && F.figureLineAt(lines, at('The end.')) === null);
  const big = Array.from({ length: 5000 }, (_, i) => (i % 5 === 4 ? '' : `Line ${i} of plain prose with a few words in it.`));
  const t0 = Date.now(); let hit = 0;
  for (let i = 0; i < big.length; i += 1) if (F.figureLineAt(big, i)) hit += 1;
  const ms = Date.now() - t0;
  ok('S1 5000 plain lines: none is a figure, and the question costs well under a second', hit === 0 && ms < 800, { hit, ms });
  return out;
}
const MUTANTS = [
  ['a table\'s drawing has one line too many', mut("out.push('<span class=\"md-fig-ln md-fig-foot\"></span>');\n  return out.join('');\n}\n\n/** A chart", "out.push('<span class=\"md-fig-ln md-fig-foot\"></span><span class=\"md-fig-ln\"></span>');\n  return out.join('');\n}\n\n/** A chart"), /^D3\b|^D5\b/],
  ['the line is not set down in the row', mut("const hidden = (raw: string): string => `<span class=\"md-mark md-mark-hidden\">${esc(raw)}</span>`;", "const hidden = (_raw: string): string => '';"), /^L1\b/],
  ['her words are not escaped', mut("const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\"/g, '&quot;');", "const esc = (s: string): string => s;"), /^L1\b|^L2\b/],
  ['bars are scaled by the sum, not the largest', mut("r.value / top", "r.value / (top * 2)"), /^D6\b/],
  ['her chosen width is ignored', mut("const fitOf = (f: Figure): number => FIT_PERCENT[f.attrs.find(([k]) => k === 'fit')?.[1] ?? 'full'] ?? 100;", "const fitOf = (_f: Figure): number => 100;"), /^D2\b/],
  ['the block ends one line early', mut("return fl ? [fl.from, fl.from + fl.n - 1] : null;", "return fl ? [fl.from, fl.from + fl.n - 2] : null;"), /^B1\b/],
  ['a picture from the web is drawn', mut("f.length === 1 && f[0].kind === 'picture' && f[0].start === 0 && f[0].end === line.length ? { fig: f[0], k: 0, n: 1, from: i } : null;", "f.length === 1 ? { fig: f[0], k: 0, n: 1, from: i } : { fig: { kind: 'picture', id: 'x', w: 1, h: 1, attrs: [] }, k: 0, n: 1, from: i };"), /^P a picture from the web\b|^P a picture with no size\b/],
  ['the closing fence is not part of its block', mut("|| close < i) return null;", "|| close <= i) return null;"), /^B1\b/],
];
const base = await checks(REAL);
for (const [name, pass, detail] of base) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '  ' + J(detail ?? {}).slice(0, 700)}`); }
for (const [what, src, re] of MUTANTS) {
  const res = await checks(src);
  const red = res.some(([name, pass]) => re.test(name) && !pass);
  total += 1; if (!red) failed += 1;
  console.log(`${red ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}`);
}
console.log(`\nFIGURES-DRAW-DEC23 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
