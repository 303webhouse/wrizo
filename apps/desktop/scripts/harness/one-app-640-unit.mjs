// ONE APP AT EVERY WIDTH, THE PAGE'S LAW (MOBILE-B; Fable, Dec 26, 12:12 am). PURE, no screen, BROWSERLESS. Under 1100 px an open menu never lies over her words and the Page does not shrink
// to a stamp: (a) it slides aside, its own margin going out past the window's edge first; (b) only then it is painted smaller, never under 85 of 100; (c) where even that is too little, the
// menu lies over it. At rest it is its own size, smaller only where the rail and the Page do not fit side by side.
// Run (from apps/desktop): node scripts/harness/one-app-640-unit.mjs
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const esbuild = createRequire(createRequire(path.join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 400)}`}`); };
const EXPECTED = 12;

const res = await esbuild.build({ stdin: { contents: "export * from './store/pageScale';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const P = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
const W = P.PAGE_W_BASE, M = P.LETTER_IN_BASE;
const has = typeof P.narrowYieldFor === 'function' && typeof P.narrowRestFor === 'function';
const rest = (...a) => (has ? P.narrowRestFor(...a) : NaN);
const give = (...a) => (has ? P.narrowYieldFor(...a) : { k: NaN, shift: NaN, over: null });
// the painted Page's two edges and the edges of her words, from what the law answers
const edges = (centre, r) => { const h = (W * r.k) / 2, c = centre + r.shift; return { l: c - h, r: c + h, wl: c - h + M * r.k, wr: c + h - M * r.k }; };
const near = (a, b) => Math.abs(a - b) < 0.6;
const RAIL = 64, LANE = 44;
const at = (winW) => (RAIL + winW) / 2;   // the Page's middle at rest

ok('R1 the Page is its own size where the rail and the Page fit side by side', near(rest(1, 1000, RAIL, LANE), 1) && near(rest(1, 820, RAIL, LANE), 1), [rest(1, 1000, RAIL, LANE), rest(1, 820, RAIL, LANE)]);
const r683 = rest(1, 683, RAIL, LANE);
ok('R2 at 683 it is a little smaller, and stands wholly between the rail and the edge', r683 > 0.82 && r683 < 1 && at(683) - (W * r683) / 2 >= RAIL && at(683) + (W * r683) / 2 <= 683, r683);

// the Front menu: its right edge and the lane its icons stand in
const L = 264 + LANE;
let g = give(at(960), 1, L, null, 960, RAIL), e = edges(at(960), g);
ok('A1 at 960 the Front menu is given room by sliding alone: the same size, the Page beside it', !g.over && g.k === 1 && near(e.l, L) && e.wr <= 960 && e.r <= 960 + M, { g, e });
g = give(at(820), 1, L, null, 820, RAIL); e = edges(at(820), g);
ok('B1 at 820 it slides and is a little smaller, never under 85; only its margin is past the edge', !g.over && g.k < 1 && g.k >= 0.85 && near(e.l, L) && near(e.wr, 820), { g, e });
g = give(at(683), r683, L, null, 683, RAIL);
ok('C1 at 683 the menu lies over the Page, which stays as it rests', g.over === true && g.k === r683 && g.shift === 0, g);

// the Back menu, from the right
const R = 960 - 320 - LANE;
g = give(at(960), 1, null, R, 960, RAIL); e = edges(at(960), g);
ok('A2 at 960 the Back menu is given room, and 12 px stand between the rail and her words', !g.over && g.k >= 0.85 && near(e.r, R) && e.wl >= RAIL + 12 - 0.6, { g, e });
g = give(at(820), 1, null, 820 - 320 - LANE, 820, RAIL);
ok('C2 at 820 the Back menu lies over the Page', g.over === true && g.k === 1 && g.shift === 0, g);

const fit = (...a) => (typeof P.narrowFrontFor === 'function' ? P.narrowFrontFor(...a) : NaN);
ok('M1 at 960 the Front menu keeps its width', fit(320, 960, 0, 36) === 320, fit(320, 960, 0, 36));
const f820 = fit(320, 820, 0, 36), g820 = give(at(820), 1, f820 + 36, null, 820, RAIL);
ok('M2 at 820 it gives a few px, and the Page is not under 85 and not covered', f820 < 320 && f820 >= 300 && !g820.over && g820.k >= 0.849, { f820, g820 });
ok('M3 at 683 no menu that narrow would do: it keeps its width and lies over', fit(320, 683, 0, 36) === 320, fit(320, 683, 0, 36));

g = give(at(1000), 1, null, null, 1000, RAIL);
ok('N1 with no menu nothing moves', !g.over && g.k === 1 && g.shift === 0, g);
g = give(at(1000), 1, 100, null, 1000, RAIL);
ok('N2 a menu that does not reach the Page moves nothing', !g.over && g.k === 1 && g.shift === 0, g);

console.log(`\nONE-APP-640-UNIT VERIFY: ${fails === 0 && count === EXPECTED ? 'PASS' : 'FAIL'} (${count - fails}/${EXPECTED})`);
process.exit(fails === 0 && count === EXPECTED ? 0 : 1);
