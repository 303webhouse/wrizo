// EXPORT: A BOARD'S SHEETS AS A FILE, the pure part (Fable, next-wave-2 §2). No browser.
//   B1  the Sheets in the Board's order (what she set in Storyboard, else the order they were made), numbered from it
//   B2  each Sheet takes the words of its own typed Cards, grouped with it (with two Sheets in one group, the nearest above); a blank one adds nothing
//   B3  every other Card stays out and is counted; an erased one is nowhere
//   B4  frames stand two across and three down, upright pages three across and two down, spreads one across and three down; a new shape starts a new page
//   B5  nothing runs off a page: long words make rows taller, and words longer than a page go on at the top of the next under their number
//   B6  the PDF's runs and pictures hold the same: the name at the head of page one only, a number on every page, one picture for each Sheet
// Run: node scripts/harness/export-win-board-unit-dec24.mjs (from apps/desktop)
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const checks = [];
const NAMES = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: JSON.stringify(detail) });

const sheet = (id, shape, x, y, extra = {}) => ({ id, kind: 'ink', sheet: shape, x, y, w: 0.3, h: 0.17, z: 1, strokes: [], ...extra });
const note = (id, x, y, text, extra = {}) => ({ id, kind: 'text', x, y, w: 0.3, h: 0.09, z: 1, text, ...extra });
const meta = { id: 'm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0 };

try {
  const res = await build({
    stdin: { contents: "export { sheetsOfBoard, holdsSheets, sheetPages, sheetPicture, wrapWords, SHEET_PAGE, SHEET_WORDS } from './store/boardSheets'; export { pdfPagesOf } from './reorg/boardSheetsFiles';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' },
    bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty', '.woff': 'empty', '.woff2': 'empty', '.ttf': 'empty' },
    plugins: [{ name: 'stubs', setup(b) {
      b.onResolve({ filter: /(^|\/)(persistence|ink|prosePdfFonts|pdfWriter|zipStore)$/ }, (a) => (a.path.endsWith('ink') && a.importer.endsWith('inkSheet.ts') ? undefined : { path: a.path, namespace: 'stub' }));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'module.exports = new Proxy({}, { get: () => () => null });', loader: 'js' }));
      b.onResolve({ filter: /\?(worker|url)/ }, (a) => ({ path: a.path, namespace: 'none' })); b.onLoad({ filter: /.*/, namespace: 'none' }, () => ({ contents: 'module.exports = "";', loader: 'js' })); } }],
  });
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  const M = m.exports;

  // B1 - made in one order, then set in another
  const made = [meta, sheet('a', 'frame', 0, 0), sheet('b', 'frame', 0.5, 0), sheet('c', 'frame', 0, 0.5)];
  const set = [meta, sheet('a', 'frame', 0, 0, { seq: 3 }), sheet('b', 'frame', 0.5, 0, { seq: 1 }), sheet('c', 'frame', 0, 0.5, { seq: 2 })];
  const ids = (b) => M.sheetsOfBoard(b).sheets.map((s) => `${s.n}${s.box.id}`).join(' ');
  ok('B1', ids(made) === '1a 2b 3c' && ids(set) === '1b 2c 3a', { made: ids(made), set: ids(set) });

  // B2, B3
  const board = [meta,
    sheet('s1', 'frame', 0.05, 0.05, { groupId: 'g1' }), note('n1', 0.05, 0.23, 'The boat at the quay', { groupId: 'g1' }),
    sheet('s2', 'frame', 0.55, 0.05, { groupId: 'g2' }), note('n2', 0.55, 0.23, '   ', { groupId: 'g2' }),
    sheet('s3', 'frame', 0.05, 0.6, { groupId: 'g3' }), sheet('s4', 'frame', 0.55, 0.6, { groupId: 'g3' }),
    note('n3', 0.05, 0.79, 'under the third', { groupId: 'g3' }), note('n4', 0.55, 0.79, 'under the fourth', { groupId: 'g3' }),
    note('loose', 0.3, 1.2, 'a Card of no Sheet'), { id: 'pin', kind: 'page-pin', x: 0.6, y: 1.2, w: 0.2, h: 0.1, z: 1, entryId: 'p' },
    note('gone', 0.1, 1.4, 'erased', { deletedAt: '2026-12-24T00:00:00.000Z' }), note('gone2', 0.2, 1.4, 'erased too', { groupId: 'g1', deletedAt: '2026-12-24T00:00:00.000Z' })];
  const got = M.sheetsOfBoard(board);
  const words = got.sheets.map((s) => s.words.join('|'));
  ok('B2', JSON.stringify(words) === JSON.stringify(['The boat at the quay', '', 'under the third', 'under the fourth']), words);
  ok('B3', got.left === 2 && got.sheets.length === 4 && M.holdsSheets({ boxes: board }) && !M.holdsSheets({ boxes: [meta, note('x', 0, 0, 'x')] }) && !M.holdsSheets(null), { left: got.left });

  // B4
  const run = (shape, n, at = 0, words = []) => Array.from({ length: n }, (_, i) => ({ box: sheet(`${shape}${at + i}`, shape, 0, 0), shape, n: at + i + 1, words }));
  const counts = (pages) => pages.map((p) => p.cells.length);
  const frames = M.sheetPages('Board', run('frame', 8)), pages = M.sheetPages('Board', run('page', 7)), spreads = M.sheetPages('Board', run('spread', 4)), mixed = M.sheetPages('Board', [...run('page', 3), ...run('frame', 2, 3)]);
  const xs = (p) => new Set(p.cells.map((c) => Math.round(c.x))).size, ys = (p) => new Set(p.cells.map((c) => Math.round(c.y))).size;
  ok('B4', JSON.stringify(counts(frames)) === '[6,2]' && xs(frames[0]) === 2 && ys(frames[0]) === 3 && JSON.stringify(counts(pages)) === '[6,1]' && xs(pages[0]) === 3 && ys(pages[0]) === 2
    && JSON.stringify(counts(spreads)) === '[3,1]' && xs(spreads[0]) === 1 && ys(spreads[0]) === 3 && JSON.stringify(counts(mixed)) === '[3,2]' && frames[0].head === 'Board' && frames[1].head === null,
    { frames: counts(frames), pages: counts(pages), spreads: counts(spreads), mixed: counts(mixed) });

  // B5 - nothing off a page, whatever she wrote
  const long = Array.from({ length: 40 }, (_, i) => `line ${i + 1} of her words about this shot`), huge = Array.from({ length: 140 }, (_, i) => `w${i + 1}`);
  const tall = M.sheetPages('Board', [...run('frame', 2, 0, long), ...run('frame', 2, 2), ...run('frame', 1, 4, huge)]);
  const floor = M.SHEET_PAGE.h - M.SHEET_PAGE.margin - M.SHEET_PAGE.foot;
  const inside = tall.every((p) => p.cells.every((c) => c.x >= M.SHEET_PAGE.margin - 1e-6 && c.x + (c.pic.w || 0) <= M.SHEET_PAGE.w - M.SHEET_PAGE.margin + 1e-6 && c.y + 16 + c.pic.h + (c.lines.length ? (c.pic.h ? 6 : 0) + c.lines.length * 12 : 0) <= floor + 1e-6));
  const all = (n) => tall.flatMap((p) => p.cells).filter((c) => c.sheet.n === n).flatMap((c) => c.lines);
  ok('B5', inside && all(1).join(' ') === long.join(' ') && all(2).join(' ') === long.join(' ') && all(5).join(' ') === huge.join(' ') && tall.flatMap((p) => p.cells).some((c) => c.on && c.sheet.n === 5),
    { inside, pages: tall.map((p) => p.cells.map((c) => [c.sheet.n, Math.round(c.y), c.lines.length, !!c.on])) });

  // B6
  const drawn = new Map(run('frame', 8).map((s) => [s.box.id, { jpeg: new Uint8Array([1]), pw: 1200, ph: 675 }]));
  const laid = M.pdfPagesOf(M.sheetPages('The Ninth Boat', run('frame', 8, 0, ['A boat'])), drawn);
  const texts = laid.map((p) => p.runs.map((r) => r.text));
  ok('B6', laid.length === 2 && texts[0].includes('The Ninth Boat') && !texts[1].includes('The Ninth Boat') && texts[0].at(-1) === '1' && texts[1].at(-1) === '2' && laid.flatMap((p) => p.images).length === 8
    && laid.flatMap((p) => p.images).every((i) => i.y >= M.SHEET_PAGE.margin && i.y + i.h <= M.SHEET_PAGE.h - M.SHEET_PAGE.margin) && texts[0].filter((t) => t === 'A boat').length === 6,
    { texts: texts.map((t) => t.slice(0, 8)), images: laid.map((p) => p.images.length) });
} catch (e) { for (const n of NAMES) if (!checks.some((c) => c.name === n)) ok(n, false, String((e && e.stack) || e).slice(0, 700)); }
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  ${c.detail.slice(0, 900)}`}`);
const failed = checks.filter((c) => !c.pass).length + NAMES.filter((n) => !checks.some((c) => c.name === n)).length;
console.log(failed ? `\nEXPORT-WIN-BOARD-UNIT VERIFY: FAIL (${failed}/${NAMES.length} failed)` : `\nEXPORT-WIN-BOARD-UNIT VERIFY: PASS (${checks.length} checks)`);
process.exit(failed ? 1 : 0);
