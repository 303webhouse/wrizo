// PRESETS-B: COMIC PAGES OUT, BROWSERLESS (Fable, Dec 24, 8:06 pm: "two more ways in the Export window for a Board of comic pages: Comic Book File (.cbz) and Webtoon Strip (one column 800 px wide, cut
// into pictures of 1,280 px at most, never through a panel where it can be helped)"). store/comicOut.ts, bundled with esbuild: which Sheets go, in what order, and where the strip is cut.
//   PAGES  her page and spread Sheets in the Board's order, with the pictures and Cards that lie on them; no screen frame; a page with nothing on it stays out
//   NAMES  001.jpg, 002.jpg ... so a reader takes them in her order
//   KEPT   what a cut must not cross: her panels, lettering and Cards; a page with no panels is one piece
//   CUT    the strip in pieces of 1,280 px at most, end to end, each cut between panels; only a panel taller than a piece is cut through
// VERIFY: COMIC-OUT-DEC24-UNIT VERIFY. Run: node scripts/harness/comic-out-dec24-unit.mjs   (from apps/desktop; browserless)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const J = (s) => JSON.stringify(s);
const checks = [];
const WANT = 4;
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 700)}]`}`); };
const done = () => { const n = checks.filter(Boolean).length; const clean = n === WANT && checks.length === WANT; console.log(clean ? `\nCOMIC-OUT-DEC24-UNIT VERIFY: PASS (${n} checks)` : `\nCOMIC-OUT-DEC24-UNIT VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (${checks.length} of ${WANT} ran)`); process.exit(clean ? 0 : 1); };

let M;
try {
  const res = await build({ stdin: { contents: "export * from './store/comicOut';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')] });
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {}, clear() {} };
  M = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
} catch (e) { ok('PAGES there is a module to ask', false, String(e?.message || e).split('\n')[0]); done(); }

const line = { points: [{ x: 0.1, y: 0.1 }, { x: 0.5, y: 0.5 }] };
const rect = (x0, y0, x1, y1) => ({ points: [], shape: { kind: 'frame', a: { x: x0, y: y0 }, b: { x: x1, y: y1 } } });
const sheet = (id, shape, seq, strokes, extra = {}) => ({ id, kind: 'ink', sheet: shape, x: 0.05, y: seq, w: 0.3, h: shape === 'page' ? 0.45 : shape === 'spread' ? 0.225 : 0.169, z: seq, seq, strokes, ...extra });
const boxes = [
  sheet('two', 'page', 2, [line]), sheet('one', 'page', 1, [line]), sheet('screen', 'frame', 3, [line]), sheet('empty', 'page', 4, []), sheet('rubbed', 'page', 5, [{ points: [], eraser: true }]),
  sheet('wide', 'spread', 6, []),
  { id: 'say', kind: 'text', x: 0.1, y: 6.05, w: 0.1, h: 0.04, z: 9, text: 'BOOM' },
  { id: 'beside', kind: 'text', x: 0.7, y: 1, w: 0.1, h: 0.04, z: 9, text: 'ask about this' },
  { id: 'gone', kind: 'ink', sheet: 'page', x: 0.05, y: 7, w: 0.3, h: 0.45, z: 7, seq: 7, strokes: [line], deletedAt: '2026-01-01' },
];
const pages = M.comicPages(boxes);
ok('PAGES her page and spread Sheets in the Board’s order, their Cards with them; no screen frame, nothing blank or trashed',
  J(pages.map((p) => [p.sheet.id, p.shape, p.over.map((b) => b.id)])) === J([['one', 'page', []], ['two', 'page', []], ['wide', 'spread', ['say']]]),
  pages.map((p) => [p.sheet.id, p.shape, p.over.map((b) => b.id)]));

ok('NAMES the pictures are numbered so a reader takes them in her order', J([0, 1, 11, 120].map(M.pictureName)) === J(['001.jpg', '002.jpg', '012.jpg', '121.jpg']) && M.stripHeight('page') === 1200 && M.stripHeight('spread') === 600, [M.pictureName(0), M.stripHeight('page'), M.stripHeight('spread')]);

const two = { sheet: sheet('p', 'page', 1, [rect(0.05, 0.05, 0.95, 0.7), rect(0.05, 0.75, 0.95, 1.45), { points: [], letter: { kind: 'caption', a: { x: 0.1, y: 0.68 }, b: { x: 0.5, y: 0.73 }, text: 'later', size: 0.03 } }]), shape: 'page', over: [] };
const bare = { sheet: sheet('q', 'page', 2, [line]), shape: 'page', over: [{ id: 'c', kind: 'text', x: 0.1, y: 2.1, w: 0.1, h: 0.05, z: 1, text: 'x' }] };
const kept = [M.keptTogether(two), M.keptTogether(bare)];
ok('KEPT her panels and lettering; a page with no panels is one piece',
  J(kept.map((k) => k.map(([a, b]) => [Math.round(a), Math.round(b)]))) === J([[[40, 560], [544, 584], [600, 1160]], [[0, 1200]]]), kept);

const heights = [1200, 1200, 600, 1200];
const keep = [[[40, 560], [600, 1160]], [[0, 1200]], [[0, 600]], [[40, 1190]]];
const cuts = M.cutStrip(heights, keep, 40);
const whole = 1200 + 40 + 1200 + 40 + 600 + 40 + 1200;
const crosses = (y) => { let off = 0; return heights.some((h, i) => { const hit = keep[i].some(([a, b]) => y > off + a && y < off + b); off += h + 40; return hit; }); };
const tall = M.cutStrip([3000], [[[0, 3000]]], 40);
ok('CUT pieces of 1,280 at most, end to end, never through a panel; a panel taller than a piece is cut through',
  cuts[0][0] === 0 && cuts[cuts.length - 1][1] === whole && cuts.every(([a, b], i) => b > a && b - a <= 1280 && (i === 0 || a === cuts[i - 1][1])) && cuts.slice(0, -1).every(([, b]) => !crosses(b)) && J(tall) === J([[0, 1280], [1280, 2560], [2560, 3000]]),
  { cuts, tall, whole });
done();
