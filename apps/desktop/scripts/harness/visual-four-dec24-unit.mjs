// PRESETS-B: FOUR MORE UNDER VISUAL, BROWSERLESS (Fable, Dec 24, 2:30 pm, next-wave-3-brief-dec24.md part 4): E-konte (Anime Sheet), Chart Sketch, Graphic Layout, Loop Wall. Each an ordinary Board of
// Sheets, drawing and Cards: nothing new is saved. decks/visual.ts, store/visualPresets.ts, reorg/searchWords.ts and the lexicon are bundled with esbuild.
//   ROWS    the four stand after Spread, named, with "It Makes", the "?" (line, does, example) and a gray question; none asks anything, with or without her Sections and scenes
//   EKONTE  four upright Sheets, five frames down the left of each, inside it and clear of each other; a notes Card beside each, in its group
//   CHART   four wide frames, each with a faint shape of its own inside it, and a note under each
//   GRAPHIC one upright Sheet with five frames (headline, chart, notes, second figure, source line), and a note under it
//   LOOP    three lanes, each with its heading and four blank Cards under it
//   HERS    on a Board with things of hers, every new piece stands below them
//   SEARCH  each has its search words
// VERIFY: VISUAL-FOUR-DEC24-UNIT VERIFY. Run: node scripts/harness/visual-four-dec24-unit.mjs   (from apps/desktop; browserless)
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
const WANT = 7;
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 600)}]`}`); };
const done = () => { const n = checks.filter(Boolean).length; const clean = n === WANT && checks.length === WANT; console.log(clean ? `\nVISUAL-FOUR-DEC24-UNIT VERIFY: PASS (${n} checks)` : `\nVISUAL-FOUR-DEC24-UNIT VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (${checks.length} of ${WANT} ran)`); process.exit(clean ? 0 : 1); };

const res = await build({
  stdin: { contents: ["export * as V from './decks/visual';", "export * as P from './store/visualPresets';", "export * as S from './reorg/searchWords';", "export { CANONICAL_DECKS } from './store/lexicon/canonical/decks';"].join('\n'), resolveDir: SRC, loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')], external: ['@fontsource/*', '@fontsource-variable/*'],
  plugins: [{ name: 'src', setup(b) { b.onLoad({ filter: /\.ts$/ }, (args) => ({ contents: bundleText(SRC, path.relative(SRC, args.path).split('\\').join('/')).replace(/\r\n?/g, '\n'), loader: 'ts' })); } }],
});
globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, matchMedia: () => ({ matches: false }) };
globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: () => null } };
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {}, clear() {} };
const M = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
const word = (k) => M.CANONICAL_DECKS[k] ?? null;
const rows = M.V.VISUAL_PRESETS;
const IDS = ['visual-ekonte', 'visual-chart', 'visual-graphic', 'visual-loop'];
const four = IDS.map((id) => M.V.visualRowOf(id));
if (!four.every(Boolean)) { ok('ROWS the four are there', false, rows.map((r) => r.id)); done(); }

let n = 0;
const make = (id, boxes = [], strokes = []) => M.V.visualArrival(M.V.visualRowOf(id), {}, boxes, strokes, word, () => `n${n += 1}`);
const sheets = (got) => got.boxes.filter((b) => b.kind === 'ink');
const cards = (got) => got.boxes.filter((b) => b.kind === 'text');
const bounds = (s) => { const xs = s.points.map((p) => p.x), ys = s.points.map((p) => p.y); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
const SHEET_H = { page: 1.5, frame: 0.5625, spread: 0.75 };
const inside = (sheet) => sheet.strokes.every((s) => { const b = bounds(s); return b.x0 >= 0 && b.y0 >= 0 && b.x1 <= 1 && b.y1 <= SHEET_H[sheet.sheet]; });
const apart = (list) => list.every((a, i) => list.every((b, k) => i === k || a.x1 <= b.x0 || b.x1 <= a.x0 || a.y1 <= b.y0 || b.y1 <= a.y0));
const frames = (sheet) => sheet.strokes.filter((s) => s.shape?.kind === 'frame').map(bounds);

const sorted = rows.map((r) => r.id);
const hersCount = { sections: 3, missingSections: 3, scenes: 4, missingScenes: 4 };
const asked = M.V.visualRowsFor(rows, hersCount, word).filter((r) => IDS.includes(r.id));
ok('ROWS after Spread, named, with "It Makes", the "?" and a gray question; none asks anything, her Sections and scenes or not',
  J(sorted.slice(-5)) === J(['visual-spread', ...IDS]) && J(four.map((r) => word(r.nameTerm))) === J(['E-konte (Anime Sheet)', 'Chart Sketch', 'Graphic Layout', 'Loop Wall'])
  && four.every((r) => word(r.makesTerm) && word(r.note.line) && word(r.note.does) && word(r.note.eg) && r.questions.length === 0)
  && J(four.map((r) => word(r.promptTerm))) === J(['What does the camera see? Cut, action, dialogue, time.', 'What should the reader see first?', 'What is the one sentence this graphic proves?', 'What does the player do again and again?'])
  && asked.length === 4 && asked.every((r) => r.questions.length === 0), { names: four.map((r) => word(r.nameTerm)), asked: asked.map((r) => r.questions.length) });

const e = make('visual-ekonte');
ok('EKONTE four upright Sheets, five frames down the left of each, clear of each other; a notes Card beside each, in its group',
  sheets(e).length === 4 && cards(e).length === 4 && sheets(e).every((s) => { const f = frames(s); const c = cards(e).find((x) => x.groupId === s.groupId); return s.sheet === 'page' && f.length === 5 && inside(s) && apart(f) && f.every((b) => b.x1 <= 0.55) && !!c && c.x >= s.x + s.w && Math.abs(c.y - s.y) < 1e-9 && c.text === '' && c.prompt === word('visualEkontePrompt'); })
  && apart(e.boxes.map((b) => ({ x0: b.x, x1: b.x + b.w, y0: b.y, y1: b.y + b.h }))) && e.boxes.every((b) => b.x >= 0 && b.x + b.w <= 1), { sheets: sheets(e).map((s) => frames(s).length), boxes: e.boxes.length });

const c = make('visual-chart');
const shapes = sheets(c).map((s) => J(s.strokes.map((k) => k.shape?.kind)));
ok('CHART four wide frames, each with a faint shape of its own inside it, and a note under each',
  sheets(c).length === 4 && cards(c).length === 4 && new Set(shapes).size === 4 && sheets(c).every((s) => { const card = cards(c).find((x) => x.groupId === s.groupId); return s.sheet === 'frame' && s.strokes.length >= 3 && s.strokes.every((k) => k.alpha > 0 && k.alpha <= 0.4) && inside(s) && !!card && card.y >= s.y + s.h && card.prompt === word('visualChartPrompt') && card.text === ''; })
  && apart(c.boxes.map((b) => ({ x0: b.x, x1: b.x + b.w, y0: b.y, y1: b.y + b.h }))), { shapes });

const g = make('visual-graphic');
const gs = sheets(g)[0], gf = gs ? frames(gs) : [];
ok('GRAPHIC one upright Sheet with five frames (headline over chart, the source line last), short enough to be seen whole, its note beside it',
  sheets(g).length === 1 && gs.sheet === 'page' && gf.length === 5 && inside(gs) && apart(gf) && gf[0].y1 <= gf[1].y0 && gf[4].y0 >= Math.max(...gf.slice(0, 4).map((b) => b.y1)) && gs.y + gs.h <= 0.48 && cards(g).length === 1 && cards(g)[0].x >= gs.x + gs.w && Math.abs(cards(g)[0].y - gs.y) < 1e-9 && cards(g)[0].prompt === word('visualGraphicPrompt') && cards(g)[0].groupId === gs.groupId, { gf });

const l = make('visual-loop');
const heads = cards(l).filter((b) => b.text), blanks = cards(l).filter((b) => !b.text);
ok('LOOP three lanes, each with its heading and four blank Cards under it',
  J(heads.map((b) => b.text)) === J(['Every Minute', 'Every Session', 'The Whole Game']) && new Set(heads.map((b) => b.x)).size === 3 && blanks.length === 12 && heads.every((h) => { const under = blanks.filter((b) => Math.abs(b.x - h.x) < 1e-9); return under.length === 4 && under.every((b) => b.y >= h.y + h.h && b.prompt === word('visualLoopPrompt')); })
  && apart(l.boxes.map((b) => ({ x0: b.x, x1: b.x + b.w, y0: b.y, y1: b.y + b.h }))), { heads: heads.map((b) => b.text), blanks: blanks.length });

const hers = [{ id: 'mine', kind: 'text', x: 0.1, y: 0.4, w: 0.3, h: 0.2, z: 7, text: 'Hers' }];
const under = IDS.map((id) => make(id, hers).boxes);
ok('HERS on a Board with a Card of hers, every new piece stands below it, over it in the stack, and hers is not among them', under.every((made) => made.length > 0 && made.every((b) => b.y >= 0.6 && b.z > 7 && b.id !== 'mine')), under.map((m) => m.length && Math.min(...m.map((b) => b.y))));

ok('SEARCH each has its search words', IDS.every((id) => (M.S.VISUAL_SEARCH[id] ?? []).length >= 2), IDS.map((id) => M.S.VISUAL_SEARCH[id] ?? null));
done();
