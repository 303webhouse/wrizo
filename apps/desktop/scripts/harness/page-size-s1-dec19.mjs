// THE SIZE TABLES, S1: THE PAGE (POLISH, Dec 19; Fable's 7:31 am: "(B), today's rule stands at 1366 until Nick says otherwise, and here is exactly what S1 builds"). BROWSERLESS: no browser, no box turn;
// the live half (the page's rect in every menu state, the yield's widths) is scripts/harness/size-measure-dec18.mjs on Actions, and the pins that move are named in the report with their old lines kept.
//   END1366   the narrow end is today's app, unchanged: SMALL_SHARE of the stage at 1600 and narrower (#133), 797 wide at 1366, the letter fit still the floor there
//   LINE      above 1600 the closed page's width is ONE straight line by the WINDOW'S WIDTH from #133's 942 at 1600 to 1112 at 2560, then 1112; whole pixels; the same at any stage height
//   MONO      a wider window is never a narrower page (today it is: 985 at 1680, 965 at 1920, 806 at 2560)
//   NOEASE    the 1600-to-2560 smoothstep ease and the height fit as the page's width are gone from pageScaleFor
//   ROWS      the table's page rows say 797 (not the Wrizors' 745) at the low end and 1112 at the high, her words and margins as they paint today at 1366, the doc's numbers parked beside them with the reason
//   TYPING    --wz-t is written on mount and on a window resize only: no listener of the writer's own keys, no observer (bug #90)
// Run: node scripts/harness/page-size-s1-dec19.mjs   (from apps/desktop; browserless: needs no box turn)   ->  "PAGE-SIZE-S1-DEC19 VERIFY: PASS (n checks)" or FAIL.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass }); console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`); };
const lf = (s) => s.split('\r\n').join('\n');
const rd = (p) => { try { return lf(fs.readFileSync(path.join(SRC, p), 'utf8')); } catch { return ''; } };

const require = createRequire(path.join(DESKTOP, 'package.json'));
const { transform } = createRequire(require.resolve('vite'))('esbuild');
let nonce = 0;
// the page's pure rules import the size rule beside them: load both, the second under the name the first asks for
const load = async (src, deps = {}) => {
  let code = (await transform(src, { loader: 'ts', format: 'esm' })).code;
  for (const [from, mod] of Object.entries(deps)) code = code.split(`'${from}'`).join(`'${mod}'`).split(`"${from}"`).join(`"${mod}"`);
  nonce += 1;
  return import('data:text/javascript;base64,' + Buffer.from(`${code}\n//${nonce}`).toString('base64'));
};
const asUrl = async (src) => { const out = await transform(src, { loader: 'ts', format: 'esm' }); nonce += 1; return 'data:text/javascript;base64,' + Buffer.from(`${out.code}\n//s${nonce}`).toString('base64'); };

const PAGE_W = 620;
const SCALE_SRC = rd('store/pageScale.ts');
const SIZE_SRC = rd('store/sizeAt.ts');
const sizeUrl = await asUrl(SIZE_SRC);
const mod = await load(SCALE_SRC);
const { pageScaleFor } = mod;
const stageOf = (w) => Math.min(w - 80, 1720);
const paintedW = (w, h = 1000) => pageScaleFor(stageOf(w), h - 167, 40, w) * PAGE_W;
// today's law at 1600 and narrower, written out here so the check does not borrow the product's own arithmetic (#133: SMALL_SHARE of the stage; the letter fit is the floor)
const todayFit = (sw, sh, top) => { const k = Math.min((sh - top - 40) / ((620 / 8.5) * 11), (sw - 640) / PAGE_W); return Number.isFinite(k) && k > 1 ? k : 1; };
const todaySmall = (w, h) => Math.max(todayFit(stageOf(w), h - 167, 40), (0.62 * stageOf(w)) / PAGE_W);

// ---- END1366 ----
for (const [w, h] of [[1366, 768], [1536, 864], [1600, 900], [1280, 720]]) {
  const k = pageScaleFor(stageOf(w), h - 167, 40, w);
  ok(`END1366 at ${w} x ${h} the scale is today's, #133's 62 percent of the stage`, Math.abs(k - todaySmall(w, h)) < 1e-9, `k ${k.toFixed(4)} vs ${todaySmall(w, h).toFixed(4)}`);
}
ok('END1366 at 1366 the closed page is 797 wide', Math.round(paintedW(1366, 768)) === 797, `${paintedW(1366, 768).toFixed(1)}`);

// ---- LINE ----
const near = (a, b) => Math.abs(a - b) <= 1;
ok('LINE at 1600 the page is #133\'s 942 (the knee: the two rules meet, no jump)', near(paintedW(1600, 900), 942.4) && near(paintedW(1601, 900), 942.4), `${paintedW(1600, 900).toFixed(1)} then ${paintedW(1601, 900).toFixed(1)}`);
ok('LINE at 1680 it is 956, at 1920 it is 999', near(paintedW(1680), 956) && near(paintedW(1920), 999), `${paintedW(1680).toFixed(1)} / ${paintedW(1920).toFixed(1)}`);
ok('LINE at 2560 and wider it is 1112 (Nick, Dec 18, 12:07 pm)', Math.round(paintedW(2560, 1250)) === 1112 && Math.round(paintedW(3840, 2160)) === 1112 && Math.round(paintedW(2560, 2000)) === 1112, `${paintedW(2560, 1250).toFixed(1)}`);
{
  let heightMoves = 0;
  for (let w = 1610; w <= 2600; w += 30) { const a = paintedW(w, 700), b = paintedW(w, 1500); if (Math.abs(a - b) > 1e-9) heightMoves += 1; }
  ok('LINE above 1600 the window\'s height plays no part in the page\'s width', heightMoves === 0, `${heightMoves} widths moved with the height`);
}
{
  let whole = 0;
  for (let w = 1610; w <= 2600; w += 7) { const px = paintedW(w); if (Math.abs(px - Math.round(px)) > 1e-6) whole += 1; }
  ok('LINE above 1600 the width is a whole pixel', whole === 0, `${whole} not whole`);
}

// ---- MONO ----
{
  let back = 0, prev = 0, first = 0;
  for (let w = 1300; w <= 3900; w += 5) { const px = paintedW(w); if (px + 1e-9 < prev) { back += 1; if (!first) first = w; } prev = px; }
  ok('MONO a wider window is never a narrower page', back === 0, back ? `first at ${first}` : '');
}

// ---- NOEASE ----
const body = (SCALE_SRC.match(/export function pageScaleFor[\s\S]*?\n}\n/) || [''])[0];
ok('NOEASE pageScaleFor has no smoothstep ease and no LARGE_W blend', body.length > 0 && !/t \* t \* \(3 - 2 \* t\)/.test(body) && !/ease/.test(body.replace(/\/\/.*$/gm, '')), body.length ? '' : 'pageScaleFor not found');
ok('NOEASE above the knee the width does not come from the letter fit', body.length > 0 && !/Math\.max\(today, eased\)/.test(body));
ok('NOEASE the page and the stage\'s own fit (zoom, the typewriter) are untouched: fitScaleFor still stands', /export function fitScaleFor/.test(SCALE_SRC) && /export function zoomFor/.test(SCALE_SRC) && /export function pageYieldFor/.test(SCALE_SRC));

// ---- ROWS ----
{
  const sizeMod = await import(sizeUrl);
  const p = sizeMod.SIZE_PAGE || {};
  ok('ROWS the table\'s page width is 797 at the low end and 1112 at the high', p['page-w'] && p['page-w'].lo === 797 && p['page-w'].hi === 1112, JSON.stringify(p['page-w']));
  ok('ROWS her words and margins at the low end are as they paint today (14 and 94), the high end Nick\'s (20 and 131)', p['page-words'] && p['page-words'].lo === 14 && p['page-words'].hi === 20 && p['page-margin'] && p['page-margin'].lo === 94 && p['page-margin'].hi === 131, JSON.stringify([p['page-words'], p['page-margin']]));
  ok('ROWS the page\'s 1112 in pageScale.ts is the table\'s (SIZE_PAGE page-w hi)', mod.PAGE_W_LARGE === p['page-w'].hi);
  ok('ROWS the Wrizors\' 745, 13, 88 and 21 are parked beside them, with the reason', /745/.test(SIZE_SRC) && /not measured/i.test(SIZE_SRC) && /Dec 19/.test(SIZE_SRC));
}

// ---- TYPING ----
const SIZET = rd('store/sizeT.ts').replace(/\/\/.*$/gm, '');
ok('TYPING --wz-t is written on mount and on a window resize only', /addEventListener\('resize'/.test(SIZET) && !/ResizeObserver|MutationObserver|selectionchange|keydown|keyup|input'|beforeinput|scroll'/.test(SIZET));
ok('TYPING nothing else writes --wz-t', (() => {
  const all = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(tsx?|css)$/.test(e.name)) all.push(p); } };
  walk(SRC);
  // SUCCESSOR (Dec 26: TopRail reads --wz-t to know when to fit its crumbs, FIX; a read is not a write). As it stood, verbatim:
  //> return all.filter((p) => !/store[\\/]sizeT\.ts$/.test(p) && /['"`]--wz-t['"`]/.test(lf(fs.readFileSync(p, 'utf8')))).length === 0;
  return all.filter((p) => !/store[\\/]sizeT\.ts$/.test(p) && /['"`]--wz-t['"`]/.test(lf(fs.readFileSync(p, 'utf8')).replace(/getPropertyValue\(['"`]--wz-t['"`]\)/g, ''))).length === 0;
})());

const failed = results.filter((r) => !r.pass).length;
console.log(`PAGE-SIZE-S1-DEC19 VERIFY: ${failed ? `FAIL (${failed} of ${results.length})` : `PASS (${results.length} checks)`}`);
process.exit(failed ? 1 : 0);
