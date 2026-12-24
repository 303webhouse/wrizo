// FIGURES TIP 1c, A FIGURE DRAWN WHERE ITS LINES STAND, BROWSERLESS (INK, Dec 23): store/figureDraw.ts, the pure half. The live half (the rows, the caret, the picture's file) is figures-page-live-dec23.mjs.
//   D  DRAWN   a picture's line is one row with its own proportion and width; a table's or chart's first row carries the drawing over all its lines, one line of drawing to a line of the block, every other row is its line, out of sight
//   T  BOOK    a table as a book sets it (Fable, Dec 24, 12:40 am): the line of dashes and the closing fence stand at no height, the head row carries the one rule under it and the last row the one at the foot; the block is n - 2 lines tall
//   L  1:1     every line's markup carries the line's own characters once and nothing else as text: strip the tags and the line is what comes out (the caret restore stands on it), whatever the figure is
//   P  PLAIN   a lookalike that the engine does not take is plain lines (unclosed fence, a picture with no size or from the web, a blank line inside a block, a fence of code)
//   B  BOUNDS  a change to any line of a block redraws the whole block: the first and last line of it, from any of its lines
//   S  SPEED   a page of 5000 plain lines asks "is this a figure" for every line in well under a second
//   K  KEYS    Backspace right below a figure, Delete right above it, or either with its lines selected, takes the figure whole with one line break; any other place is the browser's own edit
//   C  CLOSED  a caret never stands on a figure's lines (it goes to the line after moving on, the line before moving back, past figures that touch); the ends of a selection go out to a figure's edge, so a selection takes it whole or not at all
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
const CSS0 = lf(fs.readFileSync(path.join(SRC, 'styles', '63-figures.css'), 'utf8'));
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

async function checks(srcIn) {
  const src = typeof srcIn === 'string' ? srcIn : REAL, CSS = typeof srcIn === 'string' ? CSS0 : srcIn.css;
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
  // PARKED 2026-12-24 (Fable: a line of the page can't stand lower than a line, so no row of a block is of no height; the table's drawing fills its block instead, T2 and figures-page-live D2). As it stood, verbatim:
  //> const zeros = (i0, n) => Array.from({ length: n }, (_, k) => k).filter((k) => k > 0 && rowOf(i0 + k)?.includes('md-fig-zero'));
  //> ok('T1 in a table the line of dashes and the closing fence are rows of no height of their own (the third line, or the fourth with a facts line, and the last), and no other line is; a chart\'s lines and a picture\'s are never', J(zeros(tabI, 6)) === J([2, 5]) && J(zeros(at(TABN.split('\n')[0]), 7)) === J([3, 6]) && zeros(chtI, 4).length === 0 && !pic.includes('md-fig-zero'), { tab: zeros(tabI, 6), facts: zeros(at(TABN.split('\n')[0]), 7), chart: zeros(chtI, 4) });
  const th = (CSS.match(/\.md-fig-table \.md-fig-th\{([^}]*)\}/) ?? [])[1] ?? '', lastRow = (CSS.match(/\.md-fig-table \.md-fig-tr:has\(\+ \.md-fig-foot\)\{([^}]*)\}/) ?? [])[1] ?? '', tr = (CSS.match(/\.forward-only-editor \.md-fig-tr\{([^}]*)\}/) ?? [])[1] ?? '';
  // SUCCESSOR (Fable, Dec 24). The former line, verbatim:
  //> ok('T2 the book\'s rules: the head row carries one thick rule under it, the last row one thin rule at the foot, no row has a line of its own between; the drawing\'s two bands (the rule\'s and the foot\'s) and the real rows of the dashes and the fence stand at no height, and neither band draws a line of its own', /border-bottom:2px solid/.test(th) && /border-bottom:1px solid/.test(lastRow) && !/border-bottom/.test(tr) && /\.md-fig-table \.md-fig-rule, \.forward-only-editor \.md-fig-table \.md-fig-foot\{ height:0; \}/.test(CSS) && /\.wz-row:has\(> \.md-fig-zero\)\{ height:0; min-height:0; overflow:hidden; \}/.test(CSS) && !/\.md-fig-rule::after\{ content/.test(CSS.replace(/\/\*[\s\S]*?\*\//g, '')) && !/(^|\n)\.forward-only-editor \.md-fig-foot::after/.test(CSS), { th, lastRow, tr });
  const fills = /\.md-fig-table > \.md-fig-art\{ display:flex; flex-direction:column; height:calc\(var\(--n\) \* 1lh\); \}/.test(CSS) && /\.md-fig-table \.md-fig-tr\{ flex:1 1 0; height:auto; max-height:1\.45lh; align-items:center; \}/.test(CSS);
  ok('T2 the book\'s rules: the head row carries one thick rule under it, the last row one thin rule at the foot, no row has a line of its own between; the drawing\'s two bands (the rule\'s and the foot\'s) stand at no height and draw no line of their own, and the rows share the height of all the block\'s lines', /border-bottom:2px solid/.test(th) && /border-bottom:1px solid/.test(lastRow) && !/border-bottom/.test(tr) && /\.md-fig-table \.md-fig-rule, \.forward-only-editor \.md-fig-table \.md-fig-foot\{ height:0; \}/.test(CSS) && fills && !/\.md-fig-rule::after\{ content/.test(CSS.replace(/\/\*[\s\S]*?\*\//g, '')) && !/(^|\n)\.forward-only-editor \.md-fig-foot::after/.test(CSS), { th, lastRow, tr, fills });
  // PARKED 2026-12-24 (Fable, L113: the chart's drawer stands, FIX's Figures tip 4, so no bar is drawn here any more). As it stood, verbatim:
  //> ok('D6 a chart\'s lines are drawn as bars one to a line until the drawer stands, each by its share of the largest', !!ch && ch.includes('--v:1.0000') && ch.includes('--v:0.5000') && ch.includes('data-lines="4"') && (ch.match(/md-fig-ln/g) ?? []).length === 4, ch);
  const spec = (() => { const m = /data-spec="([^"]*)"/.exec(ch ?? ''); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')) : null; })();
  ok('D6 a chart\'s first row carries the drawer\'s own element with her numbers as data, and none of them as text; a short block\'s head line holds the room it lacks', !!ch && ch.includes('<wz-chart class="md-fig-chartbox"') && spec?.kind === 'bars' && J(spec?.rows?.map((r) => [r.label, r.value])) === J([['Salt', 12], ['Tin', 6]]) && !ch.includes('md-fig-bar') && ch.includes('data-lines="4"') && ch.includes('--pad:7'), { ch, spec });
  const NOTED = F.makePicture('ab12cd34ef', 640, 480, 'Cap <x>', [['note', 'By "Ada"']]);
  const BARE = F.makePicture('ab12cd34ef', 640, 480, '');
  const rowFor = (line) => { const fl = F.figureLineAt([line], 0); return fl ? F.figureRowHtml(fl, line) : ''; };
  const under = rowFor(NOTED), bare = rowFor(BARE);
  // PARKED 2026-12-23 (INK, Fable's 7:35 pm: the caption has its number, worked out, so a picture with no caption still has a line under it with its number). The line as it stood, verbatim; live successor below:
  //> ok('D7 a picture\'s caption and Note stand under it, carried in attributes with no text of their own and escaped; a picture with neither has nothing under it', under.includes('class="md-fig md-fig-pcap"') && under.includes('data-t="Cap &lt;x&gt;"') && under.includes('data-n="By &quot;Ada&quot;"') && !bare.includes('md-fig-pcap') && textOf(under) === NOTED, { under, bare });
  ok('D7 a picture\'s caption and Note stand under it, carried in attributes with no text of their own and escaped; a picture with neither has its number alone (the page counts it)', under.includes('class="md-fig md-fig-pcap"') && under.includes('data-t="Cap &lt;x&gt;"') && under.includes('data-n="By &quot;Ada&quot;"') && bare.includes('md-fig-pcap') && bare.includes('data-w="Figure"') && bare.includes('data-t=""') && textOf(under) === NOTED, { under, bare });
  const all = lines.map((l, i) => [l, rowOf(i)]).filter(([, h]) => h);
  ok('L1 every figure line\'s markup carries its own characters once and no other text (the 1:1 law)', all.length > 20 && all.every(([l, h]) => textOf(h) === l), all.find(([l, h]) => textOf(h) !== l));
  ok('L2 words that would break a tag or an attribute are escaped: the markup holds their characters and no tag of hers', !!rowOf(at(NASTY.split('\n')[0])) && !/<b>|<i>/.test(rowOf(at(NASTY.split('\n')[0]))) && rowOf(at(NASTY.split('\n')[0])).includes('data-t="Cap &lt;i&gt;tion&lt;/i&gt; &quot;q&quot;"'), rowOf(at(NASTY.split('\n')[0])));
  // Q: FREE WRITE'S QUIET LINE (Fable, Dec 23, 7:35 pm)
  const runText = ['Words before.', F.makeTable(['Port', 'Tonnes'], [['Salt', '12']], 'Cargo <by> port'), 'Between.', F.makePicture('ab12cd34ef', 640, 480, 'A harbour'), 'After.'].join('\n');
  const runHtml = runText.split('\n').map((l) => l.replace(/&/g, '&amp;').replace(/</g, '&lt;')).join('\n');
  const quiet = F.quietFigures(runText, runHtml);
  ok('Q1 in Free Write each figure is ONE quiet line with its word and its caption, and the line holds every character of its lines (the newlines too)', (quiet.match(/md-fig-quiet /g) ?? []).length === 2 && quiet.includes('data-w="Table" data-t="Cargo &lt;by&gt; port"') && quiet.includes('data-w="Figure" data-t="A harbour"') && textOf(quiet) === runText && quiet.includes('</span></span>\nBetween.\n'), quiet);
  ok('Q2 the words around a figure are as they came; a run with no figure is returned as it was; a block that is not closed is plain lines', quiet.startsWith('Words before.\n') && quiet.endsWith('\nAfter.') && F.quietFigures('Only words.\nMore.', 'Only words.\nMore.') === 'Only words.\nMore.' && F.quietFigures('```figure:table x\n| a | b |', '```figure:table x\n| a | b |') === '```figure:table x\n| a | b |', quiet);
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
  // K and C: the closed block
  const P = '![A harbour at dawn](file:ab12cd34ef){w=640 h=480}';
  const T = F.makeTable(['Port', 'Tonnes'], [['Salt', '12']], 'Cargo');
  const doc = ['One.', P, 'Two.', ...T.split('\n'), 'Three.'].join('\n');
  const at2 = (s) => doc.indexOf(s);
  const twoStart = at2('Two.'), oneEnd = at2('One.') + 4, threeStart = at2('Three.'), tabStart = at2('```figure:table'), tabEnd = at2('Three.') - 1;
  const k1 = F.figureKeyRemoval(doc, twoStart, twoStart, 'Backspace');
  ok('K1 Backspace at the start of the line below a picture takes the picture and one line break, the caret at the end of the line above', !!k1 && k1.text === ['One.', 'Two.', ...T.split('\n'), 'Three.'].join('\n') && k1.caret === oneEnd, k1);
  const k2 = F.figureKeyRemoval(doc, oneEnd, oneEnd, 'Delete');
  ok('K2 Delete at the end of the line above a picture takes it the same way', !!k2 && k2.text === k1?.text && k2.caret === oneEnd, k2);
  const k3 = F.figureKeyRemoval(doc, tabStart, tabEnd, 'Backspace'), k3b = F.figureKeyRemoval(doc, tabEnd, tabStart, 'Delete');
  ok('K3 either key with a table\'s lines exactly selected takes the table whole, whichever way the selection was made', !!k3 && k3.text === ['One.', P, 'Two.', 'Three.'].join('\n') && k3.caret === tabStart - 1 && J(k3b) === J(k3), k3);
  const k4 = F.figureKeyRemoval(doc, threeStart, threeStart, 'Backspace');
  ok('K4 Backspace below the table takes the table', !!k4 && k4.text === ['One.', P, 'Two.', 'Three.'].join('\n'), k4);
  ok('K5 any other place is the browser\'s own: the middle of a line, the start of a line below plain words, a selection that is more than the figure, and a page with no figure', F.figureKeyRemoval(doc, twoStart + 2, twoStart + 2, 'Backspace') === null && F.figureKeyRemoval(doc, at2('Two.'), at2('Two.'), 'Delete') === null && F.figureKeyRemoval(doc, tabStart, tabEnd + 3, 'Backspace') === null && F.figureKeyRemoval('Just words.\nMore.', 12, 12, 'Backspace') === null && F.figureKeyRemoval(doc, 4, 4, 'Backspace') === null);
  const first = F.figureKeyRemoval([P, 'After.'].join('\n'), P.length + 1, P.length + 1, 'Backspace'), last = F.figureKeyRemoval(['Before.', P].join('\n'), 7, 7, 'Delete');
  ok('K6 a figure on the first line or the last leaves no stray line break', !!first && first.text === 'After.' && first.caret === 0 && !!last && last.text === 'Before.' && last.caret === 7, { first, last });
  const c1 = F.figureSnap(doc, tabStart + 3, tabStart + 3, tabStart - 5), c2 = F.figureSnap(doc, tabStart + 3, tabStart + 3, tabEnd + 9), c3 = F.figureSnap(doc, tabStart, tabStart, null);
  ok('C1 a caret on a figure\'s lines goes to the line after when it was moving on, the end of the line before when it was moving back (and after when it is not known)', !!c1 && c1.focus === threeStart && !!c2 && c2.focus === tabStart - 1 && !!c3 && c3.focus === threeStart, { c1, c2, c3 });
  ok('C2 a caret on plain words, or at the very edge of a figure on the line beside it, does not move', F.figureSnap(doc, 2, 2, 0) === null && F.figureSnap(doc, oneEnd, oneEnd, 0) === null && F.figureSnap(doc, twoStart, twoStart, 0) === null && F.figureSnap('Just words.', 3, 3, 0) === null);
  const s1 = F.figureSnap(doc, twoStart + 2, tabStart + 5, null), s2 = F.figureSnap(doc, tabStart + 5, twoStart + 2, null), s3 = F.figureSnap(doc, oneEnd - 2, at2('![') + 6, null);
  ok('C3 the ends of a selection go out to a figure\'s edge: the last end to its end, the first end to its start, whichever way she dragged', !!s1 && s1.anchor === twoStart + 2 && s1.focus === tabEnd && !!s2 && s2.focus === twoStart + 2 && s2.anchor === tabEnd && !!s3 && s3.anchor === oneEnd - 2 && s3.focus === at2('![') + P.length, { s1, s2, s3 });
  const two = ['A.', P, P.replace('ab12cd34ef', 'zz99yy88xx'), 'B.'].join('\n');
  const t2 = F.figureSnap(two, 4, 4, 0);
  ok('C4 figures that touch are passed as one: a caret moving on from the first goes after the second', !!t2 && t2.focus === two.indexOf('B.'), t2);
  ok('C5 a page that is only a figure has nowhere to go: nothing moves', F.figureSnap(P, 3, 3, 0) === null);
  return out;
}
const mutCss = (from, to) => { if (!CSS0.includes(from)) throw new Error('css anchor missing: ' + from.slice(0, 60)); return CSS0.replace(from, to); };
const MUTANTS = [
  // PARKED 2026-12-24 (Fable: a line of the page can't stand lower than a line, so no row of a block is of no height; the table's drawing fills its block instead). As it stood, verbatim:
  //> ['the line of dashes keeps its height', mut("fl.k === fl.n - 1 || fl.k === (fl.n === ((f.rows ?? []) as unknown[]).length + 5 ? 3 : 2)", "fl.k === fl.n - 1"), /^T1\b/],
  //> ['the closing fence keeps its height', mut("fl.k === fl.n - 1 || fl.k === (fl.n", "fl.k === (fl.n"), /^T1\b/],
  //> ['with a facts line the wrong line is the dashes', mut("fl.n === ((f.rows ?? []) as unknown[]).length + 5 ? 3 : 2", "2"), /^T1\b/],
  //> ['a chart\'s last line is of no height too', mut("f.kind === 'table' && (fl.k", "(fl.k"), /^T1\b/],
  ['a table keeps the band under its head', { css: mutCss('.forward-only-editor .md-fig-table .md-fig-rule, .forward-only-editor .md-fig-table .md-fig-foot{ height:0; }', '') }, /^T2\b/],
  ['a row between keeps its line', { css: mutCss(".forward-only-editor .md-fig-tr{ display:grid; grid-template-columns:repeat(var(--c, 1), minmax(0, 1fr)); gap:0 .75em; }", ".forward-only-editor .md-fig-tr{ display:grid; grid-template-columns:repeat(var(--c, 1), minmax(0, 1fr)); gap:0 .75em; border-bottom:1px solid #ccc; }") }, /^T2\b/],
  ['the head has no rule under it', { css: mutCss('.md-fig-th{ border-bottom:2px solid', '.md-fig-th{ border-top:2px solid') }, /^T2\b/],
  ['the foot has no rule', { css: mutCss('.md-fig-tr:has(+ .md-fig-foot){ border-bottom:1px solid', '.md-fig-tr:has(+ .md-fig-foot){ border-top:1px solid') }, /^T2\b/],
  //> ['the real rows of the dashes and the fence keep their height', { css: mutCss('.wz-row:has(> .md-fig-zero){ height:0; min-height:0; overflow:hidden; }', '') }, /^T2\b/],
  ['the table\'s drawing leaves two empty lines under it', { css: mutCss('.forward-only-editor .md-fig-table > .md-fig-art{ display:flex; flex-direction:column; height:calc(var(--n) * 1lh); }', '') }, /^T2\b/],
  ['the caption is not drawn under the picture', mut('data-fig="picture" data-w="Figure" style=', 'data-fig="picture" style='), /^D7\b/],
  ['a table\'s drawing has one line too many', mut("out.push('<span class=\"md-fig-ln md-fig-foot\"></span>');\n  return out.join('');\n}\n\n/** A chart", "out.push('<span class=\"md-fig-ln md-fig-foot\"></span><span class=\"md-fig-ln\"></span>');\n  return out.join('');\n}\n\n/** A chart"), /^D3\b|^D5\b/],
  ['a figure in Free Write drops the characters of its lines', mut("data-t=\"${esc(fl.fig.caption)}\">${hidden(raw)}</span>`);\n      i += fl.n;", "data-t=\"${esc(fl.fig.caption)}\"></span>`);\n      i += fl.n;"), /^Q1\b/],
  ['the line is not set down in the row', mut("const hidden = (raw: string): string => `<span class=\"md-fig-raw\">${esc(raw)}</span>`;", "const hidden = (_raw: string): string => '';"), /^L1\b/],
  ['her words are not escaped', mut("const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\"/g, '&quot;');", "const esc = (s: string): string => s;"), /^L1\b|^L2\b/],
  // PARKED 2026-12-24 (Fable, L113: the chart's drawer stands, FIX's Figures tip 4, so no bar is drawn here any more). As it stood, verbatim:
  //> ['bars are scaled by the sum, not the largest', mut("r.value / top", "r.value / (top * 2)"), /^D6\b/],
  ['the chart is handed no numbers', mut("kind: f.chart ?? 'bars', rows, name", "kind: f.chart ?? 'bars', rows: [], name"), /^D6\b/],
  ['a short chart has no room of its own', mut('Math.max(0, 11 - fl.n)', 'Math.max(0, 0 - fl.n)'), /^D6\b/],
  ['her chosen width is ignored', mut("const fitOf = (f: Figure): number => FIT_PERCENT[f.attrs.find(([k]) => k === 'fit')?.[1] ?? 'full'] ?? 100;", "const fitOf = (_f: Figure): number => 100;"), /^D2\b/],
  ['the block ends one line early', mut("return fl ? [fl.from, fl.from + fl.n - 1] : null;", "return fl ? [fl.from, fl.from + fl.n - 2] : null;"), /^B1\b/],
  ['a picture from the web is drawn', mut("f.length === 1 && f[0].kind === 'picture' && f[0].start === 0 && f[0].end === line.length ? { fig: f[0], k: 0, n: 1, from: i } : null;", "f.length === 1 ? { fig: f[0], k: 0, n: 1, from: i } : { fig: { kind: 'picture', id: 'x', w: 1, h: 1, attrs: [] }, k: 0, n: 1, from: i };"), /^P a picture from the web\b|^P a picture with no size\b/],
  ['the figure is taken with no line break', mut("{ text: text.slice(0, s - 1) + text.slice(e), caret: s - 1 }", "{ text: text.slice(0, s) + text.slice(e), caret: s }"), /^K1\b|^K2\b|^K3\b|^K6\b/],
  ['Delete takes a figure when the caret is not at the end of the line', mut("lo === starts[i] + lines[i].length) {", "lo >= starts[i]) {"), /^K5\b/],
  ['a caret moving back goes forward', mut("const to = forward ? (after ?? before) : (before ?? after);", "const to = after ?? before;"), /^C1\b/],
  ['the selection\'s ends are left where they are', mut("const nlo = a ? a[0] : lo, nhi = z ? z[1] : hi;", "const nlo = lo, nhi = hi;"), /^C3\b/],
  ['a figure that touches another is stopped at', mut("for (let guard = 0; guard < 64; guard += 1) {", "for (let guard = 0; guard < 1; guard += 1) {"), /^C4\b/],
  ['the closing fence is not part of its block', mut("|| close < i) return null;", "|| close <= i) return null;"), /^B1\b/],
];
const base = await checks(REAL);
for (const [name, pass, detail] of base) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '  ' + J(detail ?? {}).slice(0, 700)}`); }
for (const [what, src, re] of MUTANTS) {
  const res = await checks(src).catch((e) => [['CRASH ' + String(e.message).slice(0, 60), false]]);   // a mutant that breaks the code so far that it throws is red too
  const red = res.some(([name, pass]) => (re.test(name) || name.startsWith('CRASH')) && !pass);
  total += 1; if (!red) failed += 1;
  console.log(`${red ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}`);
}
console.log(`\nFIGURES-DRAW-DEC23 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
