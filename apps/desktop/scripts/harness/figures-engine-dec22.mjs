// THE ENGINE UNDER FIGURES, BROWSERLESS (Fable, Dec 22, 1:52 pm: "Then F-1's engine, the same way: store/figures.ts, pure, red first, read by nothing. The lines, the door, and what a name, Recent, Find, the count and the AI see."). The real store/figures.ts is run; it imports nothing.
// Plan: docs/plans/marks-and-figures-dec22.md, section 2. A figure is IN THE WORDS as block lines (so split, join, move, undo and the line merge carry it as a paragraph), and it is made only by its own press: the reader knows only the app's own forms.
//   G  GRAMMAR    a picture is one line `![caption](file:<id>){w=1200 h=800}`; a table and a chart are fenced blocks (```figure:table caption / ```figure:chart bars caption); NOTHING TYPED OR PASTED TURNS INTO ONE: a pasted pipe table, an image with a web address,
//                 a plain code fence, a fence with no close, a picture with no size, are all words
//   M  MAKE       the three makers and the reader are each other's inverse (a caption or a cell with a pipe, a bracket, a backslash, a newline)
//   N  NUMBER     "Figure 1", "Table 1": worked out when read, never saved; pictures and charts share a count, tables have their own; a move renumbers
//   E  THE DOOR   what the AI sees: "[Table 1]" and nothing inside; no caption, no cell, no number, no file name, no size; text with no figure comes back the same
//   P  NAME       a Page's name, Recent, a mirrored Card and search never show a figure's raw line
//   F  FIND       Find and Replace see captions and cells, never the `file:` name, the size, the fence or a pipe; a match never spans two runs; a Replace inside a cell leaves the block readable
//   C  COUNT      the word count leaves out a figure's caption, cells and numbers
//   S  SEGMENTS   Free Write and the phone show a figure as one closed block (lossless)
//   B  BLOCKS     a split or a move never lands inside a figure
//   R  RULE B     a picture names its file as `file:<id>` in its own row, and nowhere else in a figure does `file:` appear: the sweep that reads every row as text keeps the file
//   U  PURE       imports nothing, reads no page, writes nothing; and NOTHING READS IT YET
// Run: node scripts/harness/figures-engine-dec22.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const esbuild = createRequire(createRequire(path.join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const J = JSON.stringify;
const FILE = path.join(SRC, 'store', 'figures.ts');
const REAL = fs.existsSync(FILE) ? lf(fs.readFileSync(FILE, 'utf8')) : null;
let n = 0;

async function load(src) {
  if (src === null) return { error: 'store/figures.ts is not there' };
  try {
    const res = await esbuild.build({ stdin: { contents: "export * from './store/figures';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')],
      plugins: [{ name: 'src', setup(b) { b.onLoad({ filter: /store[\\/]figures\.ts$/ }, () => ({ contents: src, loader: 'ts' })); } }] });
    return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 140) }; }
}

const PIC = '![A harbour at dusk](file:ab12cd34){w=1200 h=800}';
const TAB = '```figure:table Costs by quarter\n| Quarter | Cost |\n| --- | --- |\n| Q1 | 12 |\n| Q2 | 18 |\n```';
const CHT = '```figure:chart bars Sales by region\nNorth | 40\nSouth | 25.5\n```';
const PAGE = ['The opening line of the Page.', PIC, 'Some words between.', TAB, 'More words here.', CHT, 'The last line.'].join('\n');

async function checks(src) {
  const F = await load(src);
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (F.error) { ok('G: the module loads (store/figures.ts, imports nothing)', false, F.error); return out; }
  const step = (name, fn) => { try { fn(); } catch (e) { ok(`${name} threw: ${String(e.message).slice(0, 90)}`, false); } };
  const kinds = (t) => F.readFigures(t).map((f) => f.kind);

  step('G', () => {
    const f = F.readFigures(PAGE);
    ok('G1: the three forms are read, in order, with their offsets (a picture, a table, a chart)', J(f.map((x) => x.kind)) === J(['picture', 'table', 'chart']) && f.every((x) => PAGE.slice(x.start, x.end) === [PIC, TAB, CHT][f.indexOf(x)]), f.map((x) => [x.kind, x.start, x.end]));
    ok('G2: a picture says its caption, file and size; a table its header and rows; a chart its kind and its numbers', f[0].caption === 'A harbour at dusk' && f[0].id === 'ab12cd34' && f[0].w === 1200 && f[0].h === 800
      && f[1].caption === 'Costs by quarter' && J(f[1].header) === J(['Quarter', 'Cost']) && J(f[1].rows) === J([['Q1', '12'], ['Q2', '18']])
      && f[2].caption === 'Sales by region' && f[2].chart === 'bars' && J(f[2].rows) === J([{ label: 'North', value: 40 }, { label: 'South', value: 25.5 }]), f);
    const words = [
      ['a pasted pipe table', '| a | b |\n| --- | --- |\n| 1 | 2 |'], ['an image with a web address', '![x](https://example.com/a.png){w=10 h=10}'], ['a plain code fence', '```table\n| a | b |\n```'], ['a fence named figure with no close', '```figure:table Cap\n| a | b |\n| --- | --- |\n| 1 | 2 |'],
      ['a picture with no size', '![x](file:ab12cd34)'], ['a picture with a size of nothing', '![x](file:ab12cd34){w=0 h=800}'], ['a picture whose file is not an id', '![x](file:a b){w=1 h=1}'], ['a table whose rows do not match its header', '```figure:table Cap\n| a | b |\n| --- | --- |\n| 1 |\n```'],
      ['a table with no rule row', '```figure:table Cap\n| a | b |\n| 1 | 2 |\n```'], ['a chart of a kind there is not', '```figure:chart radar Cap\nA | 1\n```'], ['a chart with a word for a number', '```figure:chart bars Cap\nA | many\n```'], ['a chart with no rows', '```figure:chart bars Cap\n```'],
    ];
    ok('G3: NOTHING TYPED OR PASTED TURNS INTO A FIGURE: ' + words.map(([w]) => w).join('; '), words.every(([, t]) => F.readFigures(t).length === 0), words.filter(([, t]) => F.readFigures(t).length).map(([w]) => w));
    ok('G4: a figure inside a longer Page does not disturb the plain words round it (the same lines are read)', F.stripFigures(PAGE) === 'The opening line of the Page.\nSome words between.\nMore words here.\nThe last line.', F.stripFigures(PAGE));
  });

  step('M', () => {
    const cap = 'A [bracketed] caption | with a pipe \\ and a slash';
    const p = F.makePicture('zz99yy88', 640, 480, cap);
    ok('M1: a picture made is read back with every character of its caption', F.readFigures(p).length === 1 && F.readFigures(p)[0].caption === cap && F.readFigures(p)[0].id === 'zz99yy88' && F.readFigures(p)[0].w === 640 && !p.includes('\n'), p);
    const t = F.makeTable(['A | b', 'C\\d'], [['1', 'two | three'], ['', 'x']], 'Table of "things"');
    const rt = F.readFigures(t)[0];
    ok('M2: a table made is read back: cells with a pipe or a backslash, an empty cell, a caption with quotes', rt?.kind === 'table' && J(rt.header) === J(['A | b', 'C\\d']) && J(rt.rows) === J([['1', 'two | three'], ['', 'x']]) && rt.caption === 'Table of "things"', [t, rt]);
    ok('M3: a cell or a caption with a line break is made one line (never a broken block)', (() => { const x = F.makeTable(['a'], [['one\ntwo']], 'cap\nline'); const r = F.readFigures(x)[0]; return r?.rows[0][0] === 'one two' && r.caption === 'cap line' && F.readFigures(x).length === 1; })());
    const c = F.makeChart('pie', [{ label: 'A | B', value: 3 }, { label: 'C', value: -2.5 }], 'Shares');
    ok('M4: a chart made is read back, each kind of the four (bars, line, pie, dots), a label with a pipe, a negative number', J(F.readFigures(c)[0]?.rows) === J([{ label: 'A | B', value: 3 }, { label: 'C', value: -2.5 }]) && ['bars', 'line', 'pie', 'dots'].every((k) => F.readFigures(F.makeChart(k, [{ label: 'a', value: 1 }], 'c'))[0]?.chart === k), c);
    ok('M5: a maker given nothing to draw makes nothing (no size, a bad id, no rows, a kind there is not, a caption of nothing is allowed)', F.makePicture('x', 10, 10, '') === null && F.makePicture('ab12cd34', 0, 10, '') === null && F.makeTable([], [], '') === null && F.makeChart('radar', [{ label: 'a', value: 1 }], '') === null && F.makeChart('bars', [], '') === null && F.makePicture('ab12cd34', 10, 10, '') !== null);
  });

  step('N', () => {
    const two = [PIC, TAB, CHT, F.makePicture('qq11ww22', 100, 100, 'Second'), F.makeTable(['a'], [['1']], 'T2')].join('\nwords\n');
    ok('N1: pictures and charts share a count, tables have their own: Figure 1, Table 1, Figure 2, Figure 3, Table 2', J(F.readFigures(two).map((f) => f.label)) === J(['Figure 1', 'Table 1', 'Figure 2', 'Figure 3', 'Table 2']), F.readFigures(two).map((f) => f.label));
    const moved = [TAB, PIC].join('\n');
    ok('N2: a move renumbers (the numbers are worked out when read, saved nowhere): the picture moved after the table is Figure 1 either way, and two tables swapped swap their numbers', F.readFigures(moved).map((f) => f.label).join() === 'Table 1,Figure 1' && F.readFigures([F.makeTable(['a'], [['1']], 'A'), F.makeTable(['a'], [['1']], 'B')].join('\n')).map((f) => f.label + f.caption).join() === 'Table 1A,Table 2B' && F.readFigures([F.makeTable(['a'], [['1']], 'B'), F.makeTable(['a'], [['1']], 'A')].join('\n')).map((f) => f.label + f.caption).join() === 'Table 1B,Table 2A');
    ok('N3: a figure is not numbered in the words it is saved in (the numbers are in no line)', !/(Figure|Table) \d/.test(PIC + TAB + CHT), 0);
  });

  step('E', () => {
    const e = F.forEgressText(PAGE);
    ok('E1: what the AI sees: each figure is one line "[Figure 1]" or "[Table 1]", the plain words untouched, in place', e === 'The opening line of the Page.\n[Figure 1]\nSome words between.\n[Table 1]\nMore words here.\n[Figure 2]\nThe last line.', e);
    ok('E2: nothing inside a figure leaves: no caption, no cell, no number, no file name, no size, no fence', !/harbour|Quarter|Costs|Q1|North|Sales|ab12cd34|1200|figure:|file:|\| /.test(e), e);
    const none = 'Her words.\n- one\n^x^ and | a pipe and ```code```';
    ok('E3: text with no figure comes back the same string, and the input is never written to', F.forEgressText(none) === none && F.forEgressText('') === '' && (() => { const fz = Object.freeze({ t: PAGE }); return F.forEgressText(fz.t) === e; })());
    ok('E4: a figure at the very start or end of the Page, and two together, keep their lines', F.forEgressText(PIC) === '[Figure 1]' && F.forEgressText(PIC + '\n' + TAB) === '[Figure 1]\n[Table 1]' && F.forEgressText('x\n' + CHT) === 'x\n[Figure 1]');
  });

  step('P', () => {
    ok('P1: a Page\'s name is its first plain line: a figure first is skipped, and the name never shows `![`, `file:` or a fence', F.nameSource(PIC + '\n' + TAB + '\nThe real first line.\nmore') === 'The real first line.' && !/!\[|file:|figure:/.test(F.nameSource(PAGE)), F.nameSource(PIC + '\n' + TAB + '\nThe real first line.'));
    ok('P2: a Page that is only figures is named for its first ("Figure 1", "Table 1"), never its raw line', F.nameSource(PIC) === 'Figure 1' && F.nameSource(TAB + '\n' + PIC) === 'Table 1' && F.nameSource('') === '');
    ok('P3: Recent, a mirrored Card and search read the words the same way: the words with the figures taken out, no blank line left where one stood', F.stripFigures(PIC + '\nA.\n' + TAB + '\nB.') === 'A.\nB.' && F.stripFigures('A.\n' + PIC) === 'A.' && F.stripFigures(PIC) === '' && F.stripFigures('A.\n\n' + PIC + '\n\nB.') === 'A.\n\n\nB.', F.stripFigures('A.\n\n' + PIC + '\n\nB.'));
  });

  step('F', () => {
    const runs = F.searchableRuns(PAGE).map((r) => PAGE.slice(r.start, r.end));
    const all = runs.join('\u0001');
    ok('F1: Find sees the plain words, every caption and every cell (and a chart\'s labels and numbers)', ['The opening line of the Page.', 'A harbour at dusk', 'Costs by quarter', 'Quarter', 'Cost', 'Q1', '12', 'Q2', '18', 'Sales by region', 'North', '40', 'South', '25.5', 'The last line.'].every((s) => all.includes(s)), runs);
    ok('F2: Find never sees the `file:` name, the size, the fence, the kind word or a pipe', !/file:|ab12cd34|w=1200|figure:|bars|\|/.test(all) && !runs.some((r) => /^```/.test(r)), runs.filter((r) => /file:|ab12|figure:|\|/.test(r)));
    ok('F3: a match never spans two runs: the runs of a table are in order, apart, one line each, and each cell is its own', F.searchableRuns(TAB).length === 7 && F.searchableRuns(TAB).every((r, i, a) => (i === 0 || r.start >= a[i - 1].end) && !TAB.slice(r.start, r.end).includes('\n')), F.searchableRuns(TAB).map((r) => TAB.slice(r.start, r.end)));
    const rs = F.searchableRuns(TAB), cell = rs.find((r) => TAB.slice(r.start, r.end) === 'Q1');
    const replaced = TAB.slice(0, cell.start) + 'Q one' + TAB.slice(cell.end);
    ok('F4: a Replace inside a cell leaves the table readable (the cell says what it was replaced with)', J(F.readFigures(replaced)[0]?.rows[0]) === J(['Q one', '12']), replaced);
    const five = 'one\ntwo\n' + PIC + '\nthree\nfour';
    ok('F5: the plain words between and after figures are whole runs (a match across two lines of plain words still works)', J(F.searchableRuns(five).map((r) => five.slice(r.start, r.end)).filter((x) => x !== 'A harbour at dusk')) === J(['one\ntwo\n', '\nthree\nfour']));
  });

  step('C', () => {
    const wc = (t) => F.stripFigures(t).split(/\s+/).filter(Boolean).length;
    ok('C1: the count leaves out every caption, cell and number: the Page with figures counts as the Page without them', wc(PAGE) === wc('The opening line of the Page.\nSome words between.\nMore words here.\nThe last line.') && wc(PAGE) === 15, wc(PAGE));
    ok('C2: a Page of only figures counts none', wc(PIC + '\n' + TAB + '\n' + CHT) === 0);
  });

  step('S', () => {
    const seg = F.segments(PAGE);
    ok('S1: a figure is one closed block: the segments are text, figure, text, figure, text, figure, text, and joined they are the Page exactly (nothing lost, nothing added)', J(seg.map((s) => s.kind)) === J(['text', 'figure', 'text', 'figure', 'text', 'figure', 'text']) && seg.map((s) => s.text).join('') === PAGE, seg.map((s) => s.kind));
    ok('S2: each figure segment says its label (for the closed block), and its words are its source', seg.filter((s) => s.kind === 'figure').map((s) => s.label).join() === 'Figure 1,Table 1,Figure 2' && seg[1].text === PIC);
    ok('S3: text with no figure is one text segment; nothing is one none', F.segments('a\nb').length === 1 && F.segments('a\nb')[0].kind === 'text' && F.segments('').length === 0);
  });

  step('B', () => {
    const f = F.readFigures(PAGE)[1];
    ok('B1: an offset inside a figure snaps to the start of it; at either edge, or outside, it stays', F.snapOutOfFigure(PAGE, f.start + 10) === f.start && F.snapOutOfFigure(PAGE, f.end - 1) === f.start && F.snapOutOfFigure(PAGE, f.start) === f.start && F.snapOutOfFigure(PAGE, f.end) === f.end && F.snapOutOfFigure(PAGE, 3) === 3);
    const cut = F.snapOutOfFigure(PAGE, f.start + 20);
    ok('B2: split there and join again is the same Page, and both halves read the figures whole', PAGE.slice(0, cut) + PAGE.slice(cut) === PAGE && F.readFigures(PAGE.slice(0, cut)).length === 1 && F.readFigures(PAGE.slice(cut)).length === 2);
  });

  step('R', () => {
    ok('R1: a picture names its file as `file:<id>` in its own row: the files a Page names are its pictures\' ids, once each, in order', J(F.filesNamed(PAGE + '\n' + PIC + '\n' + F.makePicture('qq11ww22', 9, 9, 'x'))) === J(['ab12cd34', 'qq11ww22']), F.filesNamed(PAGE));
    ok('R2: nothing but a picture writes `file:`: a table or a chart, even with the word in a cell or a caption, makes no file named by the sweep', F.filesNamed(F.makeTable(['file:ab12cd34'], [['file:zz99yy88']], 'file:qq11ww22')).length === 0 && F.filesNamed(F.makeChart('bars', [{ label: 'file:ab12cd34', value: 1 }], 'file:zz99yy88')).length === 0);
    ok('R2b: and the sweep\'s own reading (every `file:<id>` in the row as text) finds the same ids a picture names', (PAGE.match(/file:([A-Za-z0-9_-]{6,64})/g) ?? []).map((s) => s.slice(5)).join() === F.filesNamed(PAGE).join());
  });

  step('U', () => {
    const code = (src ?? '').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    const noImports = !/^\s*import\s/m.test(code) && !/\brequire\(/.test(code), noDom = !/\b(document|window|localStorage|navigator|setTimeout|requestAnimationFrame)\b/.test(code);
    ok('U1: nothing in it can reach a page: no import, no document, window, storage or timer', noImports && noDom, { noImports, noDom });
    const readers = [];
    const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(ts|tsx)$/.test(e.name) && p !== FILE && (/from '[^']*store\/figures'/.test(lf(fs.readFileSync(p, 'utf8'))) || (path.dirname(p) === path.join(SRC, 'store') && /from '\.\/figures'/.test(lf(fs.readFileSync(p, 'utf8')))))) readers.push(path.relative(SRC, p)); });
    walk(SRC);
    ok('U2: NOTHING READS IT YET (no other file in src imports it): no screen, no export, no count, no AI call, until the screens exist', readers.length === 0, readers);
  });
  return out;
}

const real = await checks(REAL);
const swap = (a, b) => { if (REAL === null || !REAL.includes(a)) throw new Error('did not land'); return REAL.replace(a, b); };
const MUTANTS = [
  ['a pasted pipe table is a table', () => swap('/*OWN*/', '/*OWN*/ if (/^\\|/m.test(text)) return [{ kind: "table", start: 0, end: text.length, caption: "", label: "Table 1", header: [], rows: [], runs: [] }];'), /^G3/],
  ['the door lets a caption through', () => swap('/*DOOR*/ `[${f.label}]`', '/*DOOR*/ `[${f.label}] ${f.caption}`'), /^E2/],
  ['the door changes a Page with no figure', () => swap('/*SAME*/', '/*SAME*/ return text + " ";'), /^E3/],
  ['numbers are kept in one count for pictures and tables', () => swap('/*COUNT*/ f.kind === \'table\' ? \'Table\' : \'Figure\'', '/*COUNT*/ \'Figure\''), /^N1/],
  ['Find sees the file name', () => swap('/*RUNS*/', '/*RUNS*/ runs.push({ start: f.start, end: f.end });'), /^F2/],
  ['the count keeps the captions', () => swap('/*STRIP*/', '/*STRIP*/ return text;'), /^C1/],
  ['a segment loses the words between', () => swap('/*SEG*/', '/*SEG*/ continue;'), /^S1/],
  ['a split inside a figure stays inside', () => swap('/*SNAP*/', '/*SNAP*/ return offset;'), /^B1/],
  ['a chart writes a file name', () => swap('/*FILES*/', '/*FILES*/ ids.push("zzzzzz");'), /^R1|^R2b/],
  ['a name shows the raw line', () => swap('/*NAME*/', '/*NAME*/ return text.split("\\n")[0] ?? "";'), /^P1/],
  ['the module reaches for the page', () => swap('export function readFigures', 'const probe = typeof document;\nexport function readFigures'), /^U1/],
];

let failed = 0, total = 0;
for (const [name, pass, detail] of real) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 400)}]`}`); }
for (const [what, make, expect] of MUTANTS) {
  total += 1;
  let red = false, landed = true;
  try { const o = await checks(make()); red = o.some(([name, pass]) => !pass && expect.test(name)); } catch (e) { landed = false; }
  if (!(red && landed)) failed += 1;
  console.log(`${red && landed ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}${landed ? '' : '  [did not land]'}`);
}
console.log(`\nFIGURES-ENGINE-DEC22 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
