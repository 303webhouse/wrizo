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
//   H  THE THREE THAT BROKE IT (Fable, Dec 22, 2:06 pm; her cases are F:\\wrizo-work\\fable-orders\\figures-cases-dec22.mjs): H1 the door takes the WHOLE words and the range (a stretch cut inside a table is one label, counted from the whole Page); H2 Replace and Rename say what each run is and what goes in is escaped for it;
//                 H3 a chart's number is kept as she typed it and its value worked out (no exponent); and a random round trip of tables, pictures and charts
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
      && f[2].caption === 'Sales by region' && f[2].chart === 'bars' && J(f[2].rows.map((r) => ({ label: r.label, value: r.value }))) === J([{ label: 'North', value: 40 }, { label: 'South', value: 25.5 }]), f);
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
    ok('M4: a chart made is read back, each kind of the four (bars, line, pie, dots), a label with a pipe, a negative number', J(F.readFigures(c)[0]?.rows.map((r) => ({ label: r.label, value: r.value }))) === J([{ label: 'A | B', value: 3 }, { label: 'C', value: -2.5 }]) && ['bars', 'line', 'pie', 'dots'].every((k) => F.readFigures(F.makeChart(k, [{ label: 'a', value: 1 }], 'c'))[0]?.chart === k), c);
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
    //> ok('C1: the count leaves out every caption, cell and number: the Page with figures counts as the Page without them', wc(PAGE) === wc('The opening line of the Page.\nSome words between.\nMore words here.\nThe last line.') && wc(PAGE) === 15, wc(PAGE));   (THE WORD COUNT counts her cells and captions since Dec 24: figures-count-dec24)
    ok('C1: stripFigures (Recent, a mirrored Card, search) leaves out every caption, cell and number: the Page with figures reads as the Page without them', wc(PAGE) === wc('The opening line of the Page.\nSome words between.\nMore words here.\nThe last line.') && wc(PAGE) === 15, wc(PAGE));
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


  step('H', () => {
    let seed = 12345; const rnd = (k) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % k; };
    const alpha = ['a', 'b', ' ', '|', '\\', ']', '[', '`', '\n', '```', '\\|', 'é', '{', '}', '(', ')', ':', '-', '1', 'file:', '![', '\t', '\r\n', '—'];
    const word = () => Array.from({ length: rnd(9) }, () => alpha[rnd(alpha.length)]).join(''); const norm = (x) => x.replace(/\s*[\r\n]+\s*/g, ' ').trim();
    let bad = 0, first = null;
    for (let k = 0; k < 3000; k++) { const cols = 1 + rnd(3), h = Array.from({ length: cols }, word), rows = Array.from({ length: rnd(4) }, () => Array.from({ length: cols }, word)), cap = word(); const t = F.makeTable(h, rows, cap); const g = F.readFigures('Before.\n' + t + '\nAfter.');
      const good = g.length === 1 && g[0].kind === 'table' && J(g[0].header) === J(h.map(norm)) && J(g[0].rows) === J(rows.map((r) => r.map(norm))) && g[0].caption === norm(cap); if (!good) { bad++; first ??= { h, rows, cap }; } }
    ok('H0a: 3,000 random tables (pipes, backslashes, brackets, fences, line breaks in every cell and caption) come back exactly as made', bad === 0, first);
    bad = 0; first = null;
    for (let k = 0; k < 3000; k++) { const cap = word(); const g = F.readFigures(F.makePicture('abcdef12', 10 + rnd(5000), 10 + rnd(5000), cap)); if (!(g.length === 1 && g[0].caption === norm(cap))) { bad++; first ??= { cap }; } }
    ok('H0b: 3,000 random pictures come back exactly as made', bad === 0, first);
    bad = 0; first = null;
    for (let k = 0; k < 3000; k++) { const rows = Array.from({ length: 1 + rnd(4) }, () => ({ label: word() + 'x', value: ((rnd(1000000) / 1000000) - 0.5) * 10 ** (rnd(20) - 9) })); const t = F.makeChart('bars', rows, word()); const g = t ? F.readFigures(t) : []; if (!(g.length === 1 && g[0].rows.every((r, i) => r.value === rows[i].value && r.label === norm(rows[i].label)))) { bad++; first ??= { t }; } }
    ok('H0c: 3,000 random charts, every number small or large, come back exactly as made (no number is written with an exponent)', bad === 0, first);
  });

  step('H1', () => {
    const T = F.makeTable(['Port', 'Hulls'], [['Varn', '9'], ['Orrin', '4'], ['Low Hallow', '2']], 'What the ledger says');
    const page = 'She read it twice.\n' + F.makeTable(['a'], [['b']], 'first') + '\nThen this.\n' + T + '\nShe shut the book.', cut = page.indexOf('| Orrin');
    ok('H1a: the door takes the WHOLE words and the range: a stretch cut inside a table is one label, counted from the whole Page ("Table 2", not "Table 1"), and no row goes raw', F.forEgressText(page, { start: cut, end: page.length }) === '[Table 2]\nShe shut the book.', F.forEgressText(page, { start: cut, end: page.length }));
    ok('H1b: a range that starts before a figure and ends inside it: the words, then the one label', F.forEgressText(page, { start: page.indexOf('Then this'), end: cut + 4 }) === 'Then this.\n[Table 2]', F.forEgressText(page, { start: page.indexOf('Then this'), end: cut + 4 }));
    ok('H1c: a range with no figure in it is the plain slice; a range of a whole Page is the whole door; no range is the whole door', F.forEgressText(page, { start: 0, end: 18 }) === 'She read it twice.' && F.forEgressText(page, { start: 0, end: page.length }) === F.forEgressText(page) && F.forEgressText(page, { start: 5, end: 5 }) === '' && F.forEgressText(page, { start: 99999, end: 99999 + 5 }) === '');
    ok('H1d: two figures in one range, the second cut: each is one label, both numbered from the whole Page', F.forEgressText(page, { start: page.indexOf('a |') > 0 ? page.indexOf('| a') : 0, end: cut + 2 }) === 'She read it twice.\n'.slice(0, 0) + '[Table 1]\nThen this.\n[Table 2]', F.forEgressText(page, { start: page.indexOf('| a'), end: cut + 2 }));
  });

  step('H2', () => {
    const T = F.makeTable(['Port', 'Hulls'], [['Varn', '9'], ['Orrin', '4']], 'What the ledger says');
    const runs = F.searchableRuns(T);
    ok('H2a: each run says what it is (a caption, a cell, a label, a value, a picture\'s caption, plain words)', runs.map((r) => r.kind).join() === 'caption,cell,cell,cell,cell,cell,cell' && F.searchableRuns(PIC)[0].kind === 'picture-caption' && F.searchableRuns('plain')[0].kind === 'plain' && F.searchableRuns(CHT).map((r) => r.kind).join() === 'caption,label,value,label,value', [runs.map((r) => r.kind), F.searchableRuns(CHT).map((r) => r.kind)]);
    const i = T.indexOf('Varn');
    const rep = F.applyReplace(T, i, i + 4, 'Varn | Upper');
    ok('H2b: Replace "Varn" with "Varn | Upper" in a cell: the table is still a table, the cell says what went in (the pipe is escaped for a cell)', rep !== null && F.readFigures(rep).length === 1 && F.readFigures(rep)[0].rows[0][0] === 'Varn | Upper' && F.readFigures(rep)[0].rows[0].length === 2, rep);
    const pi = PIC.indexOf('harbour'), pr = F.applyReplace(PIC, pi, pi + 7, 'a ] b \\ c');
    ok('H2c: a "]" or a backslash into a picture\'s caption is escaped for it (still a picture, the caption as typed)', pr !== null && F.readFigures(pr).length === 1 && F.readFigures(pr)[0].caption === 'A a ] b \\ c at dusk', pr);
    const ti = T.indexOf('What'), tr = F.applyReplace(T, ti, ti + 4, 'one\ntwo');
    ok('H2d: a line break into a caption or a cell is a space (never a broken block)', tr !== null && F.readFigures(tr).length === 1 && F.readFigures(tr)[0].caption === 'one two the ledger says', tr);
    const ci = CHT.indexOf('40'), cv = F.applyReplace(CHT, ci, ci + 2, '10.50'), cn = F.applyReplace(CHT, ci, ci + 2, 'many');
    ok('H2e: in a chart\'s number only a number goes in: "10.50" is kept as typed, "many" is refused (null: no change, nothing broken)', cv !== null && F.readFigures(cv)[0].rows[0].text === '10.50' && F.readFigures(cv)[0].rows[0].value === 10.5 && cn === null, [cv, cn]);
    const page = 'one two\n' + PIC + '\nthree';
    ok('H2f: plain words take what goes in as it is; a match across two runs is refused (null)', F.applyReplace(page, 0, 3, 'a|b]c') === 'a|b]c two\n' + PIC + '\nthree' && F.applyReplace(page, 4, page.indexOf('three') + 2, 'x') === null);
  });

  step('H3', () => {
    const c = F.makeChart('bars', [{ label: 'dose', value: 0.00000012 }], 'x');
    ok('H3a: 0.00000012 is written as a plain number and read back as the same value (not 1.2e-7)', c !== null && !/e[-+]?\d/i.test(c.split('\n')[1]) && F.readFigures(c)[0]?.rows[0].value === 0.00000012, c);
    const k = F.makeChart('bars', [{ label: 'a', value: 12.5, text: '12.50' }], '');
    ok('H3b: a number kept as she typed it: "12.50" stays 12.50 in the line, and its value is 12.5', k.split('\n')[1] === 'a | 12.50' && F.readFigures(k)[0].rows[0].text === '12.50' && F.readFigures(k)[0].rows[0].value === 12.5, k);
    ok('H3c: a number that is not one is refused (as the typed text): the chart is not made', F.makeChart('bars', [{ label: 'a', value: 1, text: 'twelve' }], '') === null && F.makeChart('bars', [{ label: 'a', value: 1e21 }], '') !== null && F.readFigures(F.makeChart('bars', [{ label: 'a', value: 1e21 }], ''))[0]?.rows[0].value === 1e21);
  });

  step('U', () => {
    const code = (src ?? '').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    const noImports = !/^\s*import\s/m.test(code) && !/\brequire\(/.test(code), noDom = !/\b(document|window|localStorage|navigator|setTimeout|requestAnimationFrame)\b/.test(code);
    ok('U1: nothing in it can reach a page: no import, no document, window, storage or timer', noImports && noDom, { noImports, noDom });
    const readers = [];
    const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(ts|tsx)$/.test(e.name) && p !== FILE && (/from '[^']*store\/figures'/.test(lf(fs.readFileSync(p, 'utf8'))) || (path.dirname(p) === path.join(SRC, 'store') && /from '\.\/figures'/.test(lf(fs.readFileSync(p, 'utf8')))))) readers.push(path.relative(SRC, p)); });
    walk(SRC);
    // PARKED 2026-12-23 (INK, Figures tip 1b: the first screen stands, the Figures tab's list, through store/figureRows.ts). The line as it stood, verbatim; live successor below:
    //> ok('U2: NOTHING READS IT BUT THE DOOR (store/forEgress.ts): no screen, no export, no count, until the screens exist', J(readers) === J(['store\\forEgress.ts']) || J(readers) === J(['store/forEgress.ts']), readers);
    // (tip 1c: the page's two doors stand beside the tab's: the successor above, widened)
    // PARKED 2026-12-23 (INK, Figures tip 2: a picture is made and changed in the Figures tab, so its tools read the picture's own line through the engine (reorg/FiguresTab.tsx), and the words of a picture are made by store/figurePicture.ts and its files placed by store/figurePlace.ts; both are named as doors). The line as it stood, verbatim; live successor below:
    //> ok('U2: NOTHING READS IT BUT ITS DOORS (store/forEgress.ts; the Figures tab through store/figureRows.ts; the page through store/figureDraw.ts and store/figureFiles.ts): no export, no count, no Find, no Page name', [['figureDraw', 'figureFiles', 'figureRows', 'forEgress']].some((w) => J(readers.map((r) => r.split(/[\\/]/).pop().replace('.ts', '')).sort()) === J(w)), readers);
    // PARKED 2026-12-23 (INK, Figures tip 3: a table is typed where it stands: its words are made by store/figureTable.ts and its cell is typed in by components/FigureCells.tsx; both are named as doors). The line as it stood, verbatim; live successor below:
    //> ok('U2: NOTHING READS IT BUT ITS DOORS (store/forEgress.ts; the Figures tab, whose picture tools read a picture\'s own line, and its list through store/figureRows.ts; the page through store/figureDraw.ts and store/figureFiles.ts; the picture\'s words through store/figurePicture.ts and the way files are placed through store/figurePlace.ts): no export, no count, no Find, no Page name', [['FiguresTab', 'figureDraw', 'figureFiles', 'figurePicture', 'figurePlace', 'figureRows', 'forEgress']].some((w) => J(readers.map((r) => r.split(/[\\/]/).pop().replace(/\.tsx?$/, '')).sort()) === J(w)), readers);
    // PARKED 2026-12-23 (INK, Fable's 7:35 pm: the caption has its number, worked out over the whole piece: the Page reads the figures of the Sections above its own to start the page's counters). The line as it stood, verbatim; live successor below:
    //> ok('U2: NOTHING READS IT BUT ITS DOORS (store/forEgress.ts; the Figures tab, whose picture tools read a picture\'s own line, and its list through store/figureRows.ts; the page through store/figureDraw.ts and store/figureFiles.ts; the picture\'s words through store/figurePicture.ts and the way files are placed through store/figurePlace.ts; the table\'s words through store/figureTable.ts and its cell on the page through components/FigureCells.tsx): no export, no count, no Find, no Page name', [['FigureCells', 'FiguresTab', 'figureDraw', 'figureFiles', 'figurePicture', 'figurePlace', 'figureRows', 'figureTable', 'forEgress']].some((w) => J(readers.map((r) => r.split(/[\\/]/).pop().replace(/\.tsx?$/, '')).sort()) === J(w)), readers);
    //> PARKED (SCRIPT, Dec 23; Fable 7:35 pm: the screens exist and figures go out, through a second door): ok('U2: NOTHING READS IT BUT THE DOOR (store/forEgress.ts): no screen, no export, no count, until the screens exist', J(readers) === J(['store\\forEgress.ts']) || J(readers) === J(['store/forEgress.ts']), readers);
    // PARKED (Fable, Dec 23, the join: SCRIPT's door for the files stands beside INK's). The line as it stood, verbatim:
    //> ok('U2: NOTHING READS IT BUT ITS DOORS (store/forEgress.ts; the Figures tab, whose picture tools read a picture\'s own line, and its list through store/figureRows.ts; the page through store/figureDraw.ts and store/figureFiles.ts; the picture\'s words through store/figurePicture.ts and the way files are placed through store/figurePlace.ts; the table\'s words through store/figureTable.ts and its cell on the page through components/FigureCells.tsx; the page\'s own figure numbers through pages/PageEditor.tsx, which counts the figures of the Sections above): no export, no count, no Find, no Page name', [['FigureCells', 'FiguresTab', 'PageEditor', 'figureDraw', 'figureFiles', 'figurePicture', 'figurePlace', 'figureRows', 'figureTable', 'forEgress']].some((w) => J(readers.map((r) => r.split(/[\\/]/).pop().replace(/\.tsx?$/, '')).sort()) === J(w)), readers);
    // PARKED 2026-12-23 (INK, Figures tip 6: after a move, her sentences that still say the old numbers: store/figureRefs.ts finds them and store/figureBaseline.ts remembers how the figures stood; both read the engine, and the Page and the Figures tab read them). The line as it stood, verbatim; live successor below:
    // PARKED (Fable, Dec 23, the join: SCRIPT's door for the files stands beside INK's). The line as it stood, verbatim:
    //> ok('U2: NOTHING READS IT BUT ITS DOORS (store/forEgress.ts; the Figures tab, whose picture tools read a picture\'s own line, and its list through store/figureRows.ts; the page through store/figureDraw.ts and store/figureFiles.ts; the picture\'s words through store/figurePicture.ts and the way files are placed through store/figurePlace.ts; the table\'s words through store/figureTable.ts and its cell on the page through components/FigureCells.tsx; the page\'s own figure numbers through pages/PageEditor.tsx, which counts the figures of the Sections above and remembers how they stood when the Page was opened, through store/figureBaseline.ts and store/figureRefs.ts, which the Figures tab reads for a move): no export, no count, no Find, no Page name', [['FigureCells', 'FiguresTab', 'PageEditor', 'figureDraw', 'figureFiles', 'figurePicture', 'figurePlace', 'figureRefs', 'figureRows', 'figureTable', 'forEgress']].some((w) => J(readers.map((r) => r.split(/[\\/]/).pop().replace(/\.tsx?$/, '')).sort()) === J(w)), readers);
    // PARKED (Fable, Dec 23, the join: Publish's pages count a figure as one block, POLISH's reorg/publishPages.ts). The line as it stood, verbatim:
    //> ok('U2: NOTHING READS IT BUT ITS DOORS (store/forEgress.ts; the Figures tab, whose picture tools read a picture\'s own line, and its list through store/figureRows.ts; the page through store/figureDraw.ts and store/figureFiles.ts; the picture\'s words through store/figurePicture.ts and the way files are placed through store/figurePlace.ts; the table\'s words through store/figureTable.ts and its cell on the page through components/FigureCells.tsx; the page\'s own figure numbers through pages/PageEditor.tsx, which counts the figures of the Sections above and remembers how they stood when the Page was opened, through store/figureBaseline.ts and store/figureRefs.ts, which the Figures tab reads for a move): the files that go out through store/figureOut.ts: no count, no Find, no Page name', [['FigureCells', 'FiguresTab', 'PageEditor', 'figureDraw', 'figureFiles', 'figureOut', 'figurePicture', 'figurePlace', 'figureRefs', 'figureRows', 'figureTable', 'forEgress']].some((w) => J(readers.map((r) => r.split(/[\\/]/).pop().replace(/\.tsx?$/, '')).sort()) === J(w)), readers);
    // PARKED 2026-12-23 (FIX, Figures tip 4: a chart is made and changed in the Figures tab by reorg/ChartTools.tsx, its block made by store/chartDraft.ts; both are named as doors). The line as it stood, verbatim:
    //> ok('U2: NOTHING READS IT BUT ITS DOORS (store/forEgress.ts; the Figures tab, whose picture tools read a picture\'s own line, and its list through store/figureRows.ts; the page through store/figureDraw.ts and store/figureFiles.ts; the picture\'s words through store/figurePicture.ts and the way files are placed through store/figurePlace.ts; the table\'s words through store/figureTable.ts and its cell on the page through components/FigureCells.tsx; the page\'s own figure numbers through pages/PageEditor.tsx, which counts the figures of the Sections above and remembers how they stood when the Page was opened, through store/figureBaseline.ts and store/figureRefs.ts, which the Figures tab reads for a move): the files that go out through store/figureOut.ts and Publish\'s pages through reorg/publishPages.ts: no count, no Find, no Page name', [['FigureCells', 'FiguresTab', 'PageEditor', 'figureDraw', 'figureFiles', 'figureOut', 'figurePicture', 'figurePlace', 'figureRefs', 'figureRows', 'figureTable', 'forEgress', 'publishPages']].some((w) => J(readers.map((r) => r.split(/[\\/]/).pop().replace(/\.tsx?$/, '')).sort()) === J(w)), readers);
    // PARKED (the L114 join, Fable, Dec 24: her Comments go out with a Word file and stay out of a figure's lines, EXPORT). The line as it stood, verbatim:
    //> ok('U2: NOTHING READS IT BUT ITS DOORS (store/forEgress.ts; the Figures tab, whose picture tools read a picture\'s own line, and its list through store/figureRows.ts; the page through store/figureDraw.ts and store/figureFiles.ts; the picture\'s words through store/figurePicture.ts and the way files are placed through store/figurePlace.ts; the table\'s words through store/figureTable.ts and its cell on the page through components/FigureCells.tsx; the page\'s own figure numbers through pages/PageEditor.tsx, which counts the figures of the Sections above and remembers how they stood when the Page was opened, through store/figureBaseline.ts and store/figureRefs.ts, which the Figures tab reads for a move): the files that go out through store/figureOut.ts and Publish\'s pages through reorg/publishPages.ts: no count, no Find, no Page name', [['ChartTools', 'FigureCells', 'FiguresTab', 'PageEditor', 'chartDraft', 'figureDraw', 'figureFiles', 'figureOut', 'figurePicture', 'figurePlace', 'figureRefs', 'figureRows', 'figureTable', 'forEgress', 'publishPages']].some((w) => J(readers.map((r) => r.split(/[\\/]/).pop().replace(/\.tsx?$/, '')).sort()) === J([...w].sort())), readers);
    // PARKED 2026-12-24 (FIX: a Page's own .md and .txt take a chart's half rows off, store/figures.ts withoutHalf, so store/pageExport.ts is a door too). The line as it stood, verbatim:
    //> ok('U2: NOTHING READS IT BUT ITS DOORS (store/forEgress.ts; the Figures tab, whose picture tools read a picture\'s own line, and its list through store/figureRows.ts; the page through store/figureDraw.ts and store/figureFiles.ts; the picture\'s words through store/figurePicture.ts and the way files are placed through store/figurePlace.ts; the table\'s words through store/figureTable.ts and its cell on the page through components/FigureCells.tsx; the page\'s own figure numbers through pages/PageEditor.tsx, which counts the figures of the Sections above and remembers how they stood when the Page was opened, through store/figureBaseline.ts and store/figureRefs.ts, which the Figures tab reads for a move): the files that go out through store/figureOut.ts and Publish\'s pages through reorg/publishPages.ts: no count, no Find, no Page name', [['ChartTools', 'FigureCells', 'FiguresTab', 'PageEditor', 'chartDraft', 'figureDraw', 'figureFiles', 'figureOut', 'figurePicture', 'figurePlace', 'figureRefs', 'figureRows', 'figureTable', 'forEgress', 'publishPages']].some((w) => J(readers.map((r) => r.split(/[\\/]/).pop().replace(/\.tsx?$/, '')).sort()) === J([...w].sort())), readers);
    // PARKED (the L114 join, Fable, Dec 24: FIX's half rows and EXPORT's Comments each added a door). FIX's own line, verbatim:
    //> ok('U2: NOTHING READS IT BUT ITS DOORS (store/forEgress.ts; the Figures tab, whose picture tools read a picture\'s own line, and its list through store/figureRows.ts; the page through store/figureDraw.ts and store/figureFiles.ts; the picture\'s words through store/figurePicture.ts and the way files are placed through store/figurePlace.ts; the table\'s words through store/figureTable.ts and its cell on the page through components/FigureCells.tsx; the page\'s own figure numbers through pages/PageEditor.tsx, which counts the figures of the Sections above and remembers how they stood when the Page was opened, through store/figureBaseline.ts and store/figureRefs.ts, which the Figures tab reads for a move): the files that go out through store/figureOut.ts and Publish\'s pages through reorg/publishPages.ts: no count, no Find, no Page name', [['ChartTools', 'FigureCells', 'FiguresTab', 'PageEditor', 'chartDraft', 'figureDraw', 'figureFiles', 'figureOut', 'figurePicture', 'figurePlace', 'figureRefs', 'figureRows', 'figureTable', 'forEgress', 'pageExport', 'publishPages']].some((w) => J(readers.map((r) => r.split(/[\\/]/).pop().replace(/\.tsx?$/, '')).sort()) === J([...w].sort())), readers);
    // PARKED (POLISH, Dec 23, Figures tip 5 and Contents: the count reads each figure to give it its height, store/pageFigures.ts; Publish's count moved from reorg/publishPages.ts to reorg/countDoc.ts). The line is parked below.
    // PARKED (EXPORT, Dec 23: her Comments go out with a Word file, and their ends stay out of a figure's lines). The line as it stood, verbatim:
    //> ok('U2: NOTHING READS IT BUT ITS DOORS (store/forEgress.ts; the Figures tab, whose picture tools read a picture\'s own line, and its list through store/figureRows.ts; the page through store/figureDraw.ts and store/figureFiles.ts; the picture\'s words through store/figurePicture.ts and the way files are placed through store/figurePlace.ts; the table\'s words through store/figureTable.ts and its cell on the page through components/FigureCells.tsx; the page\'s own figure numbers through pages/PageEditor.tsx, which counts the figures of the Sections above and remembers how they stood when the Page was opened, through store/figureBaseline.ts and store/figureRefs.ts, which the Figures tab reads for a move): the files that go out through store/figureOut.ts and Publish\'s pages through reorg/publishPages.ts: no count, no Find, no Page name', [['FigureCells', 'FiguresTab', 'PageEditor', 'figureDraw', 'figureFiles', 'figureOut', 'figurePicture', 'figurePlace', 'figureRefs', 'figureRows', 'figureTable', 'forEgress', 'publishPages']].some((w) => J(readers.map((r) => r.split(/[\\/]/).pop().replace(/\.tsx?$/, '')).sort()) === J(w)), readers);
    // PARKED (the L114 join, Fable, Dec 24: POLISH's figure heights moved Publish's count to reorg/countDoc.ts and added store/pageFigures.ts). The join's line before it, verbatim:
    //> ok('U2: NOTHING READS IT BUT ITS DOORS (store/forEgress.ts; the Figures tab, whose picture tools read a picture\'s own line, and its list through store/figureRows.ts; the page through store/figureDraw.ts and store/figureFiles.ts; the picture\'s words through store/figurePicture.ts and the way files are placed through store/figurePlace.ts; the table\'s words through store/figureTable.ts and its cell on the page through components/FigureCells.tsx; the page\'s own figure numbers through pages/PageEditor.tsx, which counts the figures of the Sections above and remembers how they stood when the Page was opened, through store/figureBaseline.ts and store/figureRefs.ts, which the Figures tab reads for a move): the files that go out through store/figureOut.ts and Publish\'s pages through reorg/publishPages.ts: no count, no Find, no Page name; her Comments stay out of a figure\'s lines through store/commentAnchors.ts, and half a chart row stays out of a Page\'s own .md and .txt through store/pageExport.ts', [['ChartTools', 'FigureCells', 'FiguresTab', 'PageEditor', 'chartDraft', 'commentAnchors', 'figureDraw', 'figureFiles', 'figureOut', 'figurePicture', 'figurePlace', 'figureRefs', 'figureRows', 'figureTable', 'forEgress', 'pageExport', 'publishPages']].some((w) => J(readers.map((r) => r.split(/[\\/]/).pop().replace(/\.tsx?$/, '')).sort()) === J([...w].sort())), readers);
    //> (POLISH's own, verbatim) ok('U2: NOTHING READS IT BUT ITS DOORS (store/forEgress.ts; the Figures tab, whose picture tools read a picture\'s own line, and its list through store/figureRows.ts; the page through store/figureDraw.ts and store/figureFiles.ts; the picture\'s words through store/figurePicture.ts and the way files are placed through store/figurePlace.ts; the table\'s words through store/figureTable.ts and its cell on the page through components/FigureCells.tsx; the page\'s own figure numbers through pages/PageEditor.tsx, which counts the figures of the Sections above and remembers how they stood when the Page was opened, through store/figureBaseline.ts and store/figureRefs.ts, which the Figures tab reads for a move): the files that go out through store/figureOut.ts and the count of what goes out (Publish\'s pages, her Contents) through reorg/countDoc.ts; her Comments\' ends kept out of a figure\'s lines through store/commentAnchors.ts; the count of pages through store/pageFigures.ts: no count, no Find, no Page name', [['FigureCells', 'FiguresTab', 'PageEditor', 'commentAnchors', 'countDoc', 'figureDraw', 'figureFiles', 'figureOut', 'figurePicture', 'figurePlace', 'figureRefs', 'figureRows', 'figureTable', 'forEgress', 'pageFigures']].some((w) => J(readers.map((r) => r.split(/[\\/]/).pop().replace(/\.tsx?$/, '')).sort()) === J(w)), readers);
    // PARKED (the L114 join, Fable, Dec 24: her whole Page on the phone, MOBILE-B's mobile/phonePage.ts, starts its figure numbers where the Sections above end). The line as it stood, verbatim:
    //> ok('U2: NOTHING READS IT BUT ITS DOORS (store/forEgress.ts; the Figures tab, whose picture tools read a picture\'s own line, and its list through store/figureRows.ts; the page through store/figureDraw.ts and store/figureFiles.ts; the picture\'s words through store/figurePicture.ts and the way files are placed through store/figurePlace.ts; the table\'s words through store/figureTable.ts and its cell on the page through components/FigureCells.tsx; the page\'s own figure numbers through pages/PageEditor.tsx, which counts the figures of the Sections above and remembers how they stood when the Page was opened, through store/figureBaseline.ts and store/figureRefs.ts, which the Figures tab reads for a move): the files that go out through store/figureOut.ts and the count of what goes out (Publish\'s pages, her Contents) through reorg/countDoc.ts; her Comments\' ends kept out of a figure\'s lines through store/commentAnchors.ts; the count of pages through store/pageFigures.ts: no count, no Find, no Page name; her Comments stay out of a figure\'s lines through store/commentAnchors.ts, and half a chart row stays out of a Page\'s own .md and .txt through store/pageExport.ts', [['ChartTools', 'FigureCells', 'FiguresTab', 'PageEditor', 'chartDraft', 'commentAnchors', 'countDoc', 'figureDraw', 'figureFiles', 'figureOut', 'figurePicture', 'figurePlace', 'figureRefs', 'figureRows', 'figureTable', 'forEgress', 'pageExport', 'pageFigures']].some((w) => J(readers.map((r) => r.split(/[\\/]/).pop().replace(/\.tsx?$/, '')).sort()) === J([...w].sort())), readers);
    //> ok('U2: NOTHING READS IT BUT ITS DOORS (store/forEgress.ts; the Figures tab, whose picture tools read a picture\'s own line, and its list through store/figureRows.ts; the page through store/figureDraw.ts and store/figureFiles.ts; the picture\'s words through store/figurePicture.ts and the way files are placed through store/figurePlace.ts; the table\'s words through store/figureTable.ts and its cell on the page through components/FigureCells.tsx; the page\'s own figure numbers through pages/PageEditor.tsx, which counts the figures of the Sections above and remembers how they stood when the Page was opened, through store/figureBaseline.ts and store/figureRefs.ts, which the Figures tab reads for a move): the files that go out through store/figureOut.ts and the count of what goes out (Publish\'s pages, her Contents) through reorg/countDoc.ts; her Comments\' ends kept out of a figure\'s lines through store/commentAnchors.ts; the count of pages through store/pageFigures.ts: no count, no Find, no Page name; her Comments stay out of a figure\'s lines through store/commentAnchors.ts, and half a chart row stays out of a Page\'s own .md and .txt through store/pageExport.ts; the phone counts the figures of the Sections above, so its numbers are the page\'s, through mobile/phonePage.ts', [['ChartTools', 'FigureCells', 'FiguresTab', 'PageEditor', 'chartDraft', 'commentAnchors', 'countDoc', 'figureDraw', 'figureFiles', 'figureOut', 'figurePicture', 'figurePlace', 'figureRefs', 'figureRows', 'figureTable', 'forEgress', 'pageExport', 'pageFigures', 'phonePage']].some((w) => J(readers.map((r) => r.split(/[\\/]/).pop().replace(/\.tsx?$/, '')).sort()) === J([...w].sort())), readers);
    // (MOBILE-B, Dec 24; Fable, the L115 join: Fill This Space asks where a figure begins and ends, and moves its lines whole)
    // PARKED (Fable, Dec 24, L117: Read Aloud and a poem's line numbers step over a figure's lines): ok('U2: NOTHING READS IT BUT ITS DOORS (store/forEgress.ts; the Figures tab, whose picture tools read a picture\'s own line, and its list through store/figureRows.ts; the page through store/figureDraw.ts and store/figureFiles.ts; the picture\'s words through store/figurePicture.ts and the way files are placed through store/figurePlace.ts; the table\'s words through store/figureTable.ts and its cell on the page through components/FigureCells.tsx; the page\'s own figure numbers through pages/PageEditor.tsx, which counts the figures of the Sections above and remembers how they stood when the Page was opened, through store/figureBaseline.ts and store/figureRefs.ts, which the Figures tab reads for a move): the files that go out through store/figureOut.ts and the count of what goes out (Publish\'s pages, her Contents) through reorg/countDoc.ts; her Comments\' ends kept out of a figure\'s lines through store/commentAnchors.ts; the count of pages through store/pageFigures.ts; the word count through store/wordCount.ts (POLISH; Fable, Dec 24: her words in cells and captions count): no Find, no Page name; her Comments stay out of a figure\'s lines through store/commentAnchors.ts, and half a chart row stays out of a Page\'s own .md and .txt through store/pageExport.ts; the phone counts the figures of the Sections above, so its numbers are the page\'s, through mobile/phonePage.ts; and Fill This Space, the line and the press where a figure leaves room at a page\'s foot, through store/fillSpace.ts and components/usePageBreaks.ts', [['ChartTools', 'FigureCells', 'FiguresTab', 'PageEditor', 'chartDraft', 'commentAnchors', 'countDoc', 'figureDraw', 'figureFiles', 'figureOut', 'figurePicture', 'figurePlace', 'figureRefs', 'figureRows', 'figureTable', 'forEgress', 'pageExport', 'pageFigures', 'phonePage', 'usePageBreaks', 'fillSpace', 'wordCount']].some((w) => J(readers.map((r) => r.split(/[\\/]/).pop().replace(/\.tsx?$/, '')).sort()) === J([...w].sort())), readers);
    ok('U2: NOTHING READS IT BUT ITS DOORS (store/forEgress.ts; the Figures tab, whose picture tools read a picture\'s own line, and its list through store/figureRows.ts; the page through store/figureDraw.ts and store/figureFiles.ts; the picture\'s words through store/figurePicture.ts and the way files are placed through store/figurePlace.ts; the table\'s words through store/figureTable.ts and its cell on the page through components/FigureCells.tsx; the page\'s own figure numbers through pages/PageEditor.tsx, which counts the figures of the Sections above and remembers how they stood when the Page was opened, through store/figureBaseline.ts and store/figureRefs.ts, which the Figures tab reads for a move): the files that go out through store/figureOut.ts and the count of what goes out (Publish\'s pages, her Contents) through reorg/countDoc.ts; her Comments\' ends kept out of a figure\'s lines through store/commentAnchors.ts; the count of pages through store/pageFigures.ts; the word count through store/wordCount.ts (POLISH; Fable, Dec 24: her words in cells and captions count): no Find, no Page name; her Comments stay out of a figure\'s lines through store/commentAnchors.ts, and half a chart row stays out of a Page\'s own .md and .txt through store/pageExport.ts; the phone counts the figures of the Sections above, so its numbers are the page\'s, through mobile/phonePage.ts; and Fill This Space, the line and the press where a figure leaves room at a page\'s foot, through store/fillSpace.ts and components/usePageBreaks.ts; Read Aloud, which says a figure\'s caption and not its lines, through reorg/readAloud/spoken.ts; and a poem\'s line numbers, which don\'t count a figure\'s lines, through store/verse.ts', [['ChartTools', 'FigureCells', 'FiguresTab', 'PageEditor', 'chartDraft', 'commentAnchors', 'countDoc', 'figureDraw', 'figureFiles', 'figureOut', 'figurePicture', 'figurePlace', 'figureRefs', 'figureRows', 'figureTable', 'forEgress', 'pageExport', 'pageFigures', 'phonePage', 'usePageBreaks', 'fillSpace', 'wordCount', 'spoken', 'verse']].some((w) => J(readers.map((r) => r.split(/[\\/]/).pop().replace(/\.tsx?$/, '')).sort()) === J([...w].sort())), readers);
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
  ['the door cuts by the Page\'s own cursor and so sends rows raw', () => swap('/*RANGE*/', '/*RANGE*/ if (range) return forEgressText(text.slice(range.start, range.end));'), /^H1a|^H1b/],
  ['Replace puts a pipe into a cell as it is', () => swap('/*ESC*/', '/*ESC*/ return s;'), /^H2b|^H2c/],
  ['a number is written as JavaScript writes it', () => swap('/*EXP*/', '/*EXP*/ return String(n);'), /^H3a|^H0c/],
  ['the typed number is not kept', () => swap('/*TYPED*/', '/*TYPED*/ text = plain(r.value);'), /^H3b/],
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
