// FIGURES TIP 3, A TABLE MADE AND CHANGED, BROWSERLESS (INK, Dec 23): store/figureTable.ts, the pure half. The live half (the cell on the page, the tab, the paste) is figures-table-live-dec23.
//   N  NEW     a table made at her caret: three columns, three rows, empty; on a line of its own with a blank line either side; never inside a figure; reads back as ONE table
//   C  CELL    one cell (the head is row -1) changes and nothing else; a pipe, a backslash, a line break are made safe and read back; her caption, her Note and a saved fact this app does not know are kept
//   R  ROWS    a row added before, between or after; a row taken out; never the last row; a cell's words never move to another row
//   L  COLS    a column added or taken out in the head and every row alike; never the last column
//   P  PASTE   a spreadsheet's rows and cells laid in from a cell on, the table growing to take them; quotes taken off; CRLF and a closing line break; nothing in it is nothing
//   K  CAPTION its caption, one line; every cell kept
// Run: node scripts/harness/figures-table-dec23.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(path.resolve(here, '..', '..'), 'src');
const esbuild = createRequire(createRequire(path.join(path.resolve(here, '..', '..'), 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const J = JSON.stringify;
const REAL = lf(fs.readFileSync(path.join(SRC, 'store', 'figureTable.ts'), 'utf8'));
let n = 0, total = 0, failed = 0;
async function load(src) {
  try {
    const res = await esbuild.build({ stdin: { contents: "export * from './store/figureTable'; export * from './store/figures';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node',
      plugins: [{ name: 'src', setup(b) { b.onLoad({ filter: /store[\\/]figureTable\.ts$/ }, () => ({ contents: src, loader: 'ts' })); } }] });
    return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 140) }; }
}
const mut = (from, to) => { if (!REAL.includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 60)); return REAL.replace(from, to); };

async function checks(src) {
  const F = await load(src);
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (F.error) { ok('N: the module loads', false, F.error); return out; }
  const A = 'Opening words here.', B = 'Second paragraph.';
  const text = `${A}\n\n${B}`;
  const tbl = (t) => { const f = F.readFigures(t); return f.length === 1 && f[0].kind === 'table' ? f[0] : null; };
  const words = (t) => t.split('\n\n').filter((p) => !p.startsWith('```figure:')).join('\n\n');
  const grid = (f) => J([f.header, ...f.rows]);

  // N
  const made = F.tableNew(text, A.length - 3);
  const mt = made && tbl(made.text);
  ok('N1 a table made mid-line goes after that line on its own, blank lines either side; three columns and three rows, empty', !!made && !!mt && made.text.startsWith(`${A}\n\n\`\`\`figure:table`) && made.text.endsWith(`\`\`\`\n\n${B}`) && mt.header.length === 3 && mt.rows.length === 3 && mt.rows.every((r) => r.every((c) => c === '')) && words(made.text) === text && made.start === A.length + 2, made && made.text);
  const inside = F.tableNew(made.text, made.start + 5);
  ok('N2 a caret on or in a table puts the next after the whole of it, never inside it', !!inside && F.readFigures(inside.text).length === 2 && F.readFigures(inside.text).every((f) => f.kind === 'table'), inside && inside.text);
  const empty = F.tableNew('', 0);
  ok('N3 on an empty page: the table, then a line to type on', !!empty && !!tbl(empty.text) && empty.text.endsWith('```\n\n'), empty);
  ok('N4 the caret after it is on the line below the table', !!made && made.text.slice(made.caret - 1, made.caret) === '\n' && made.caret === made.start + F.readFigures(made.text)[0].end - F.readFigures(made.text)[0].start + 1, made && made.caret);

  // C
  const t0 = made.text, s0 = made.start;
  const withNote = F.setFigureAttrs(F.tableCaption(t0, s0, 'Cargo by port'), s0, { note: 'Harbour ledger', kind: 'rare' });
  const c1 = F.tableCell(withNote, s0, 0, 1, '12');
  const c2 = F.tableCell(c1, s0, -1, 0, 'Port');
  const f2 = tbl(c2);
  ok('C1 a cell and a head cell are set and read back; the caption, the Note and a saved fact this app does not know are all kept', !!f2 && f2.rows[0][1] === '12' && f2.header[0] === 'Port' && f2.caption === 'Cargo by port' && f2.attrs.find(([k]) => k === 'note')?.[1] === 'Harbour ledger' && f2.attrs.find(([k]) => k === 'kind')?.[1] === 'rare' && words(c2) === text, f2 && f2.attrs);
  ok('C2 only that cell changed: every other cell is as it was', !!f2 && J(f2.rows.map((r, i) => r.map((c, j) => (i === 0 && j === 1 ? null : c)))) === J(tbl(withNote).rows.map((r, i) => r.map((c, j) => (i === 0 && j === 1 ? null : c)))) && f2.header.slice(1).every((c) => c === ''), f2);
  const nasty = F.tableCell(c2, s0, 1, 2, 'a | b \\ c\nd');
  ok('C3 a pipe, a backslash and a line break in a cell stay one cell and read back (the break is a space)', !!nasty && tbl(nasty)?.rows[1][2] === 'a | b \\ c d' && tbl(nasty).rows.every((r) => r.length === 3), nasty && tbl(nasty)?.rows);
  ok('C4 a cell that is not there is refused', F.tableCell(c2, s0, 3, 0, 'x') === null && F.tableCell(c2, s0, 0, 3, 'x') === null && F.tableCell(c2, s0, -2, 0, 'x') === null && F.tableCell(c2, s0, 0, -1, 'x') === null && F.tableCell(c2, 3, 0, 0, 'x') === null);

  // R
  const r0 = F.tableCell(F.tableCell(F.tableCell(t0, s0, 0, 0, 'a'), s0, 1, 0, 'b'), s0, 2, 0, 'c');
  const first = (t) => tbl(t).rows.map((r) => r[0]);
  ok('R1 a row added before, between and after the others is empty and the rest keep their order', J(first(F.tableRows(r0, s0, 'add', 0))) === J(['', 'a', 'b', 'c']) && J(first(F.tableRows(r0, s0, 'add', 2))) === J(['a', 'b', '', 'c']) && J(first(F.tableRows(r0, s0, 'add', 3))) === J(['a', 'b', 'c', '']), first(F.tableRows(r0, s0, 'add', 2)));
  ok('R2 a row taken out is gone and no other cell moved', J(first(F.tableRows(r0, s0, 'delete', 1))) === J(['a', 'c']) && words(F.tableRows(r0, s0, 'delete', 1)) === text, first(F.tableRows(r0, s0, 'delete', 1)));
  let one = r0; one = F.tableRows(one, s0, 'delete', 0); one = F.tableRows(one, s0, 'delete', 0);
  ok('R3 the last row is never taken out; a row beyond the end is refused', tbl(one).rows.length === 1 && F.tableRows(one, s0, 'delete', 0) === null && F.tableRows(r0, s0, 'delete', 3) === null && F.tableRows(r0, s0, 'add', 4) === null);

  // L
  const l0 = F.tableCell(F.tableCell(F.tableCell(t0, s0, -1, 0, 'H0'), s0, -1, 1, 'H1'), s0, 0, 1, 'x');
  const addc = F.tableCols(l0, s0, 'add', 1);
  ok('L1 a column added in the middle is empty in the head and every row, and the others keep their place', !!tbl(addc) && J(tbl(addc).header) === J(['H0', '', 'H1', '']) && tbl(addc).rows[0][2] === 'x' && tbl(addc).rows.every((r) => r.length === 4), addc && tbl(addc));
  const delc = F.tableCols(l0, s0, 'delete', 1);
  ok('L2 a column taken out leaves the others as they were, in the head and every row', J(tbl(delc).header) === J(['H0', '']) && tbl(delc).rows.every((r) => r.length === 2), delc && tbl(delc));
  let lone = l0; lone = F.tableCols(lone, s0, 'delete', 0); lone = F.tableCols(lone, s0, 'delete', 0);
  ok('L3 the last column is never taken out; a column beyond the end is refused', tbl(lone).header.length === 1 && F.tableCols(lone, s0, 'delete', 0) === null && F.tableCols(l0, s0, 'delete', 3) === null && F.tableCols(l0, s0, 'add', 4) === null);
  let wide = t0; for (let k = 0; k < 20; k += 1) wide = F.tableCols(wide, s0, 'add', 0) ?? wide;
  ok('L4 a table is never wider than twelve columns', tbl(wide).header.length === 12, tbl(wide).header.length);

  // P
  const p1 = F.tablePaste(t0, s0, 0, 0, 'Salt\t12\nTin\t7');
  ok('P1 a pasted sheet is laid in from the cell, cells by tab, rows by line break', !!p1 && J(tbl(p1.text).rows.slice(0, 2)) === J([['Salt', '12', ''], ['Tin', '7', '']]) && p1.end.row === 1 && p1.end.col === 1 && words(p1.text) === text, p1 && tbl(p1.text));
  const p2 = F.tablePaste(t0, s0, 2, 1, 'a\tb\tc\r\nd\te\tf\r\n');
  ok('P2 a sheet that does not fit makes the table grow by columns and rows, never losing a cell; CRLF and a closing line break are handled', !!p2 && tbl(p2.text).header.length === 4 && tbl(p2.text).rows.length === 4 && tbl(p2.text).rows[2][1] === 'a' && tbl(p2.text).rows[3][3] === 'f' && tbl(p2.text).rows.every((r) => r.length === 4), p2 && tbl(p2.text));
  const p3 = F.tablePaste(t0, s0, -1, 0, 'Port\tTonnes');
  ok('P3 a sheet pasted at the head lands in the head', !!p3 && J(tbl(p3.text).header) === J(['Port', 'Tonnes', '']) && tbl(p3.text).rows.length === 3, p3 && tbl(p3.text));
  ok('P4 quotes round a spreadsheet\'s cell come off; an empty paste is nothing', tbl(F.tablePaste(t0, s0, 0, 0, '"Salt Quay"\t"12"').text).rows[0][0] === 'Salt Quay' && F.tablePaste(t0, s0, 0, 0, '') === null && F.tablePaste(t0, s0, 0, 0, '\t\n\t') === null && F.tablePaste(t0, s0, 0, 0, '\n') === null);
  const p5 = F.tablePaste(F.tableCell(t0, s0, 0, 0, 'keep'), s0, 1, 1, 'x');
  ok('P5 a paste changes only the cells it covers', tbl(p5.text).rows[0][0] === 'keep' && tbl(p5.text).rows[1][1] === 'x' && tbl(p5.text).rows[0][1] === '', tbl(p5.text).rows);

  // K
  const k1 = F.tableCaption(c2, s0, 'Cargo\nlanded');
  ok('K1 a caption is one line and every cell is kept', tbl(k1).caption === 'Cargo landed' && grid(tbl(k1)) === grid(tbl(c2)), tbl(k1).caption);
  ok('K2 a place with no table is refused every act', F.tableCaption(text, 3, 'x') === null && F.tableRows(text, 3, 'add', 0) === null && F.tableCols(text, 3, 'add', 0) === null && F.tablePaste(text, 3, 0, 0, 'x') === null);
  return out;
}

const MUTANTS = [
  ['a new table is put inside the figure she is on', mut("return block === null ? null : insertBlock(text, caret, block);", "return block === null ? null : { text: text.slice(0, caret) + block + text.slice(caret), caret, start: caret };"), /^N1\b|^N2\b|^N3\b/],
  ['a cell change drops the saved facts', mut("function put(text: string, f: Figure, header: string[], rows: string[][], caption = f.caption, attrs: readonly Attr[] = f.attrs)", "function put(text: string, f: Figure, header: string[], rows: string[][], caption = f.caption, attrs: readonly Attr[] = [])"), /^C1\b/],
  ['a head cell is written into the first row', mut("if (row === -1) header[col] = value; else rows[row][col] = value;", "if (row === -1) rows[0][col] = value; else rows[row][col] = value;"), /^C1\b|^C2\b/],
  ['a cell beyond the table is let through', mut("if (col < 0 || col >= header.length || row < -1 || row >= rows.length) return null;", "if (col < 0 || row < -1) return null;"), /^C4\b/],
  ['a row is added one place late', mut("rows.splice(at, 0, header.map(() => ''));", "rows.splice(at + 1, 0, header.map(() => ''));"), /^R1\b/],
  ['the last row can be taken out', mut("if (at < 0 || at >= rows.length || rows.length <= 1) return null;\n    rows.splice(at, 1);", "if (at < 0 || at >= rows.length) return null;\n    rows.splice(at, 1);"), /^R3\b/],
  ['a column added leaves the rows short', mut("header.splice(at, 0, '');\n    for (const r of rows) r.splice(at, 0, '');", "header.splice(at, 0, '');"), /^L1\b|^CRASH/],
  ['a column can be added past the end', mut("if (at < 0 || at > header.length || header.length >= MAX_COLS) return null;", "if (at < 0 || header.length >= MAX_COLS) return null;"), /^L3\b|^CRASH/],
  ['a table grows past twelve columns', mut("const MAX_COLS = 12", "const MAX_COLS = 99"), /^L4\b/],
  ['a paste does not make the table grow', mut("const wide = Math.min(MAX_COLS, Math.max(header.length, col + Math.max(...grid.map((r) => r.length))));", "const wide = header.length;"), /^P2\b/],
  ['a spreadsheet\'s quotes are kept', mut(".replace(/^\"(.*)\"$/, '$1')", ""), /^P4\b/],
  ['a paste clears the cells beside it', mut("grid.forEach((cells, k) => cells.forEach((v, j) => at(row + k, col + j, v)));", "grid.forEach((cells, k) => cells.forEach((v, j) => at(row + k, col + j, v))); for (const r of rows) for (let c = 0; c < r.length; c += 1) if (r[c] === 'keep') r[c] = '';"), /^P5\b/],
];
const base = await checks(REAL);
for (const [name, pass, detail] of base) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '  ' + J(detail ?? {}).slice(0, 700)}`); }
for (const [what, src, re] of MUTANTS) {
  const res = await checks(src).catch((e) => [['CRASH ' + String(e.message).slice(0, 60), false]]);
  const red = res.some(([name, pass]) => (re.test(name) || name.startsWith('CRASH')) && !pass);
  total += 1; if (!red) failed += 1;
  console.log(`${red ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}`);
}
console.log(`\nFIGURES-TABLE-DEC23 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
