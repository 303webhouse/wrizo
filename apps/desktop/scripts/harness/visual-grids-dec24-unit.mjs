// PRESETS-B: THE OTHER PAGE GRIDS, BROWSERLESS (Fable, Dec 24, wave four, next-wave-4-brief-dec24.md part 5): Splash and Strips, Manga Five, Yonkoma (Four Panels Down), Scroll Strip, beside Comic Pages.
// Page Sheets with their panels drawn as frames: nothing new is saved. decks/visual.ts, store/visualPresets.ts, reorg/searchWords.ts and the lexicon are bundled with esbuild.
//   ROWS    the four stand after Comic Pages, named, with "It Makes" and the "?"; each asks "How many pages?" (four, eight, twelve)
//   PANELS  six, five, four and three frames to a Sheet, inside it and clear of each other
//   COUNT   her answer is the number of Sheets, each with its note; no answer is four
//   STAND   four to a row, notes under; Manga Five and Yonkoma stand right to left; Scroll Strip one under the next, notes beside
//   HERS    on a Board with things of hers, every new piece stands below them
//   SEARCH  each has its search words
// VERIFY: VISUAL-GRIDS-DEC24-UNIT VERIFY. Run: node scripts/harness/visual-grids-dec24-unit.mjs   (from apps/desktop; browserless)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { bundleText } from '../global-css.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const J = (s) => JSON.stringify(s);
const checks = [];
const WANT = 6;
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 600)}]`}`); };
const done = () => { const n = checks.filter(Boolean).length; const clean = n === WANT && checks.length === WANT; console.log(clean ? `\nVISUAL-GRIDS-DEC24-UNIT VERIFY: PASS (${n} checks)` : `\nVISUAL-GRIDS-DEC24-UNIT VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (${checks.length} of ${WANT} ran)`); process.exit(clean ? 0 : 1); };

const res = await build({
  stdin: { contents: ["export * as V from './decks/visual';", "export * as S from './reorg/searchWords';", "export { CANONICAL_DECKS } from './store/lexicon/canonical/decks';"].join('\n'), resolveDir: SRC, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')], external: ['@fontsource/*', '@fontsource-variable/*'],
  plugins: [{ name: 'src', setup(b) { b.onLoad({ filter: /\.ts$/ }, (args) => ({ contents: bundleText(SRC, path.relative(SRC, args.path).split('\\').join('/')).replace(/\r\n?/g, '\n'), loader: 'ts' })); } }],
});
globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, matchMedia: () => ({ matches: false }) };
globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: () => null } };
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {}, clear() {} };
const M = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
const word = (k) => M.CANONICAL_DECKS[k] ?? null;
const rows = M.V.VISUAL_PRESETS;
const IDS = ['visual-splash', 'visual-manga', 'visual-yonkoma', 'visual-scroll'];
const PANELS = [6, 5, 4, 3];
const four = IDS.map((id) => M.V.visualRowOf(id));
if (!four.every(Boolean)) { ok('ROWS the four are there', false, rows.map((r) => r.id)); done(); }

let n = 0;
const make = (id, answer, boxes = [], strokes = []) => M.V.visualArrival(M.V.visualRowOf(id), answer ? { pages: answer } : {}, boxes, strokes, word, () => `n${n += 1}`);
const sheets = (got) => got.boxes.filter((b) => b.kind === 'ink');
const notes = (got) => got.boxes.filter((b) => b.kind === 'text');
const bounds = (s) => { const xs = s.points.map((p) => p.x), ys = s.points.map((p) => p.y); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
const apart = (list) => list.every((a, i) => list.every((b, k) => i === k || a.x1 <= b.x0 + 1e-9 || b.x1 <= a.x0 + 1e-9 || a.y1 <= b.y0 + 1e-9 || b.y1 <= a.y0 + 1e-9));
const rect = (b) => ({ x0: b.x, x1: b.x + b.w, y0: b.y, y1: b.y + b.h });

const at = rows.map((r) => r.id);
ok('ROWS after Comic Pages, named, with "It Makes" and the "?"; each asks "How many pages?" (four, eight, twelve)',
  J(at.slice(at.indexOf('visual-comic') + 1, at.indexOf('visual-comic') + 5)) === J(IDS) && J(four.map((r) => word(r.nameTerm))) === J(['Splash and Strips', 'Manga Five', 'Yonkoma (Four Panels Down)', 'Scroll Strip'])
  && four.every((r) => word(r.makesTerm) && word(r.note.line) && word(r.note.does) && word(r.note.eg) && J(r.questions.map((q) => [q.id, q.promptTerm, q.options.map((o) => o.id)])) === J([['pages', 'visualAskPages', ['4', '8', '12']]])), { at, names: four.map((r) => word(r.nameTerm)) });

const made = IDS.map((id) => make(id, '4'));
ok('PANELS six, five, four and three frames to a Sheet, inside it and clear of each other', made.every((g, i) => sheets(g).every((s) => { const f = s.strokes.map(bounds); return s.sheet === 'page' && f.length === PANELS[i] && s.strokes.every((k) => k.shape?.kind === 'frame') && apart(f) && f.every((b) => b.x0 >= 0 && b.y0 >= 0 && b.x1 <= 1 && b.y1 <= 1.5); })), made.map((g) => sheets(g).map((s) => s.strokes.length)));

ok('COUNT her answer is the number of Sheets, each with its note; no answer is four', IDS.every((id) => [[undefined, 4], ['8', 8], ['12', 12]].every(([a, want]) => { const g = make(id, a); return sheets(g).length === want && notes(g).length === want && sheets(g).every((s) => notes(g).some((c) => c.groupId === s.groupId && c.text === '')); })), IDS.map((id) => sheets(make(id, '8')).length));

const [sp, ma, yo, sc] = IDS.map((id) => make(id, '8'));
const firstRow = (g) => sheets(g).filter((s) => Math.abs(s.y - sheets(g)[0].y) < 1e-9);
const rtl = (g) => firstRow(g).every((s, i, all) => i === 0 || s.x < all[i - 1].x), ltr = (g) => firstRow(g).every((s, i, all) => i === 0 || s.x > all[i - 1].x);
const underOwn = (g) => sheets(g).every((s) => notes(g).find((c) => c.groupId === s.groupId).y >= s.y + s.h);
ok('STAND four to a row with notes under; Manga Five and Yonkoma right to left; Scroll Strip one under the next with its notes beside',
  [sp, ma, yo].every((g) => firstRow(g).length === 4 && underOwn(g) && apart(g.boxes.map(rect))) && ltr(sp) && rtl(ma) && rtl(yo)
  && new Set(sheets(sc).map((s) => s.x)).size === 1 && sheets(sc).every((s, i, all) => i === 0 || s.y >= all[i - 1].y + all[i - 1].h) && sheets(sc).every((s) => { const c = notes(sc).find((x) => x.groupId === s.groupId); return c.x >= s.x + s.w && Math.abs(c.y - s.y) < 1e-9; })
  && apart(sc.boxes.map(rect)) && [sp, ma, yo, sc].every((g) => g.boxes.every((b) => b.x >= 0 && b.x + b.w <= 1)), { sp: firstRow(sp).map((s) => s.x), ma: firstRow(ma).map((s) => s.x), sc: sheets(sc).map((s) => [s.x, s.y]) });

const hers = [{ id: 'mine', kind: 'text', x: 0.1, y: 0.4, w: 0.3, h: 0.2, z: 7, text: 'Hers' }];
const under = IDS.map((id) => make(id, '4', hers).boxes);
ok('HERS on a Board with a Card of hers, every new piece stands below it and over it in the stack', under.every((m) => m.length > 0 && m.every((b) => b.y >= 0.6 && b.z > 7 && b.id !== 'mine')), under.map((m) => Math.min(...m.map((b) => b.y))));

ok('SEARCH each has its search words', IDS.every((id) => (M.S.VISUAL_SEARCH[id] ?? []).length >= 2), IDS.map((id) => M.S.VISUAL_SEARCH[id] ?? null));
done();
