// EXPORT: SIX, FOUR OR TWO TO A SHEET, the pure part (L128; Fable, Dec 26, 6:05 pm). No browser.
//   U1  premise: with no script words, six to a sheet lays a Board out exactly as it did before there was a choice (unmarked, or marked as none of them the script's)
//   U2  four: frames and upright pages two across and two down, spreads one across and two down; two: frames one above the other, upright pages side by side, a spread alone. A new shape starts a new page
//   U3  two to a sheet, the script's words stand beside the picture and hers under it, and every frame's picture is one size
//   U4  six and four, the script's words stand above hers with a rule between; a frame with only one of the two has no rule
//   U5  the picture gives up height where the words need it, never below the size that keeps five lines
//   U6  words longer than a page go on at the top of the next, under their number: every line once, beside and under, nothing past the foot
//   U7  a Card already in a Sheet's picture is not written under it and is not counted as staying out; the script's Cards are marked
// Run: node scripts/harness/export-board-per-sheet-unit-dec26.mjs (from apps/desktop)
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const checks = [];
const NAMES = ['U1', 'U2', 'U3', 'U4', 'U5', 'U6', 'U7'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: JSON.stringify(detail) });
const one = (name, fn) => { try { const [pass, detail] = fn(); ok(name, pass, detail); } catch (e) { ok(name, false, String(e).slice(0, 300)); } };

const sheet = (id, shape, extra = {}) => ({ id, kind: 'ink', sheet: shape, x: 0, y: 0, w: 0.3, h: 0.17, z: 1, strokes: [], ...extra });

try {
  const res = await build({
    stdin: { contents: "export * from './store/boardSheets';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' },
    bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' },
    plugins: [{ name: 'stubs', setup(b) {
      b.onResolve({ filter: /(^|\/)(persistence|ink)$/ }, (a) => (a.path.endsWith('ink') && a.importer.endsWith('inkSheet.ts') ? undefined : { path: a.path, namespace: 'stub' }));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'module.exports = new Proxy({}, { get: () => () => null });', loader: 'js' }));
      b.onResolve({ filter: /\?(worker|url)/ }, (a) => ({ path: a.path, namespace: 'none' })); b.onLoad({ filter: /.*/, namespace: 'none' }, () => ({ contents: 'module.exports = "";', loader: 'js' })); } }],
  });
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  const M = m.exports;
  const P = M.SHEET_PAGE, floor = P.h - P.margin - P.foot, NUM = 16, LINE = 12, APART = 6;
  const run = (shape, n, { at = 0, words = [], from } = {}) => Array.from({ length: n }, (_, i) => ({ box: sheet(`${shape}${at + i}`, shape), shape, n: at + i + 1, words, ...(from ? { fromScript: from } : {}) }));
  const counts = (pages) => pages.map((p) => p.cells.length).join();
  const grid = (p) => `${new Set(p.cells.map((c) => Math.round(c.x))).size}x${new Set(p.cells.map((c) => Math.round(c.y))).size}`;
  const inside = (pages) => pages.every((p) => p.cells.every((c) => {
    const under = c.y + NUM + c.pic.h + (c.lines.length ? (c.pic.h ? APART : 0) + c.lines.length * LINE + (c.rule !== undefined ? APART : 0) : 0);
    const beside = c.side ? c.y + NUM + c.side.looks.length * LINE : 0;
    const right = c.side ? c.side.x + 150 : c.x + c.pic.w;
    return c.x >= P.margin - 1e-6 && right <= P.w - P.margin + 1e-6 && Math.max(under, beside) <= floor + 1e-6;
  }));
  const text = (looks) => looks.map((l) => l.map((p) => p.t).join(''));

  one('U1', () => {
    const plain = [...run('frame', 7, { words: ['A boat at the quay', 'and the tide'] }), ...run('page', 4, { at: 7, words: ['x'] }), ...run('spread', 2, { at: 11 })];
    const marked = plain.map((s) => ({ ...s, fromScript: s.words.map(() => false) }));
    const strip = (pages) => JSON.stringify(pages.map((p) => p.cells.map((c) => [c.sheet.n, c.x, c.y, c.pic.w, c.pic.h, c.lines, c.rule ?? null, c.side ?? null])));
    const a = M.sheetPages('B', plain), b = M.sheetPages('B', marked, 6), c = M.sheetPages('B', plain, 6);
    return [counts(a) === '6,1,4,2' && a[0].cells[0].pic.w === 243 && strip(a) === strip(b) && strip(a) === strip(c), { counts: counts(a), w: a[0].cells[0].pic.w }];
  });
  one('U2', () => {
    const got = {};
    for (const per of [4, 2]) for (const [shape, n] of [['frame', 5], ['page', 5], ['spread', 3]]) { const pages = M.sheetPages('B', run(shape, n), per); got[`${per} ${shape}`] = `${counts(pages)} ${grid(pages[0])} ${inside(pages)}`; }
    const mixed = M.sheetPages('B', [...run('page', 1), ...run('frame', 1, { at: 1 })], 4);
    const want = { '4 frame': '4,1 2x2 true', '4 page': '4,1 2x2 true', '4 spread': '2,1 1x2 true', '2 frame': '2,2,1 1x2 true', '2 page': '2,2,1 2x1 true', '2 spread': '1,1,1 1x1 true' };
    return [JSON.stringify(got) === JSON.stringify(want) && counts(mixed) === '1,1', { got, mixed: counts(mixed) }];
  });
  const scripted = [{ ...run('frame', 1)[0], words: ['INT. HARBOUR - DAY', 'The boat waits for the tide.', 'low light'], fromScript: [true, true, false] },
    { ...run('frame', 1, { at: 1 })[0], words: ['INT. HARBOUR - DAY', 'Varn comes down.'], fromScript: [true, true] }, ...run('frame', 3, { at: 2, words: ['mine'], from: [false] })];
  one('U3', () => {
    const pages = M.sheetPages('B', scripted, 2), cells = pages.flatMap((p) => p.cells), [a, b, c] = cells;
    const same = new Set(cells.map((x) => x.pic.w)).size === 1;
    return [counts(pages) === '2,2,1' && same && inside(pages) && text(a.side.looks).join(' ').replace(/\s+/g, ' ') === 'INT. HARBOUR - DAY The boat waits for the tide.' && a.side.x === a.x + a.pic.w + P.gap && a.lines.join() === 'low light'
      && b.side && !b.lines.length && !c.side && c.lines.join() === 'mine' && cells.every((x) => x.rule === undefined),
      { counts: counts(pages), w: cells.map((x) => x.pic.w), a: [a.lines, a.side && text(a.side.looks), a.side?.x], x: a.x }];
  });
  one('U4', () => {
    const got = [6, 4].map((per) => { const pages = M.sheetPages('B', scripted, per), cells = pages.flatMap((p) => p.cells), [a, b, c] = cells;
      return { per, ok: inside(pages) && !a.side && a.rule === a.lines.indexOf('low light') && a.rule >= 2 && a.lines[0] === 'INT. HARBOUR - DAY' && b.rule === undefined && c.rule === undefined && c.lines.join() === 'mine', a: [a.rule, a.lines], b: b.rule }; });
    return [got.every((g) => g.ok), got];
  });
  one('U5', () => {
    const longLine = 'Varn comes down the wet steps one at a time, holding the lantern out in front of him while the water slaps the stones below and the gulls go up.';
    const tight = run('frame', 6, { words: ['INT. HARBOUR - DAY', longLine], from: [true, true] });
    const short = run('frame', 6, { words: ['INT. ROOM - DAY', 'He waits.'], from: [true, true] });
    const six = M.sheetPages('B', tight)[0].cells[0].pic.w, roomy = M.sheetPages('B', short)[0].cells[0].pic.w;
    const smallest = M.sheetPicture('frame', 6, { lines: 5, ruled: true }).w;
    return [six < roomy && six >= smallest - 1e-6 && roomy <= 243 && inside(M.sheetPages('B', tight)) && inside(M.sheetPages('B', short)), { six, roomy, smallest }];
  });
  one('U6', () => {
    const script = Array.from({ length: 70 }, (_, i) => `beat ${i + 1}`), own = Array.from({ length: 70 }, (_, i) => `note ${i + 1}`);
    const long = [{ ...run('frame', 1)[0], words: [...script, ...own], fromScript: [...script.map(() => true), ...own.map(() => false)] }, ...run('frame', 1, { at: 1, words: ['after'], from: [false] })];
    const got = [2, 6].map((per) => {
      const pages = M.sheetPages('B', long, per), mine = pages.flatMap((p) => p.cells).filter((c) => c.sheet.n === 1);
      const under = mine.flatMap((c) => c.lines), beside = mine.flatMap((c) => (c.side ? text(c.side.looks) : []));
      const all = per === 2 ? [...beside, ...under] : under;
      const rules = mine.filter((c) => c.rule !== undefined);
      return { per, ok: inside(pages) && mine.length > 1 && mine.slice(1).every((c) => c.on) && all.join('|') === [...script, ...own].join('|') && (per === 2 ? !rules.length : rules.length <= 1 && rules.every((c) => c.lines[c.rule] === 'note 1' && c.lines[c.rule - 1] === 'beat 70')),
        cells: mine.map((c) => [Math.round(c.y), c.lines.length, c.side?.looks.length ?? 0, c.rule ?? null]) };
    });
    return [got.every((g) => g.ok), got];
  });
  one('U7', () => {
    const card = (id, y, t) => ({ id, kind: 'text', x: 0, y, w: 0.3, h: 0.05, z: 2, groupId: 'g', text: t });
    const board = [sheet('s', 'frame', { y: 0.1, groupId: 'g' }), card('h', 0.02, 'INT. HARBOUR - DAY'), card('o', 0.15, 'BOOM'), card('mine', 0.4, 'low light')];
    const got = M.sheetsOfBoard(board, { inPicture: new Set(['o']), script: new Set(['h']) }), bare = M.sheetsOfBoard(board);
    return [got.left === 0 && got.sheets[0].words.join('|') === 'INT. HARBOUR - DAY|low light' && got.sheets[0].fromScript.join() === 'true,false' && bare.sheets[0].words.length === 3 && bare.sheets[0].fromScript === undefined,
      { words: got.sheets[0].words, from: got.sheets[0].fromScript, left: got.left }];
  });
} catch (e) {
  ok('the bundle built', false, String(e).slice(0, 600));
}
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  ${c.detail.slice(0, 900)}`}`);
const failed = checks.filter((c) => !c.pass).length, missing = NAMES.filter((n) => !checks.some((c) => c.name === n));
console.log(`EXPORT-BOARD-PER-SHEET-UNIT-DEC26 VERIFY: ${failed || missing.length ? 'FAIL' : 'PASS'} - ${checks.length - failed} of ${NAMES.length}`);
process.exit(failed || missing.length ? 1 : 0);
