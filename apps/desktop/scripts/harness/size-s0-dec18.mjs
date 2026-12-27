// THE SIZE TABLES, S0: THE ONE RULE, BUILT ONCE (POLISH, Dec 18; Fable's 11:02 pm: "GO on S0, then S1"; Nick's rulings of Dec 18, 12:06 and 12:07 pm; the tables on disk are
// F:\wrizo-work\fable-orders\size-tables-dec18.md). BROWSERLESS: no browser, no box turn. Nothing is visible in S0: one pure function, one unitless --wz-t, one sheet of tokens that nothing reads yet.
//   RULE     sizeAt(w, lo, hi, step): at 1366 or less the first number, at 2560 or more the second, a straight line by WIDTH only between; type rounds to .5 px, the rest to a whole px
//   WORKED   Fable's worked example at 1920 wide (46% of the way): small labels 12, row words 13.5, Card words 15, menu 422, rail 93, buttons 32 (and the page, 915 wide)
//   TABLE    every number of the three drawn themes' tables (Machina, Arbor, Flux), typed here from the doc and NOT read from the product, is the product's number at both ends
//   SHEET    the one new sheet holds a token for every row, as calc(lo + (hi - lo) * var(--wz-t)) under round(nearest, ..., step), the same two ends and the same step as the table, and no
//            selector but :root and a theme's own (Arbor's and Flux's rows that differ); Nomad is NOMAD's and has no token here; the page is S1's and has none
//   WIDTH    the window's height plays no part: no height is read by the function or by the publisher
//   ONE      --wz-t is published in one place (store/sizeT.ts), once, on <html>, mounted once in App.tsx; the sheet is imported once in index.css; no new ?name=1 switch
//   QUIET    S0 changes no existing rule: the sheet declares only --wz-t and --sz-* custom properties, and nothing in src/ yet reads a --sz-* token
// Run: node scripts/harness/size-s0-dec18.mjs   (from apps/desktop; browserless: needs no box turn)   ->  "SIZE-S0-DEC18 VERIFY: PASS (n checks)" or FAIL.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { srcText } from '../global-css.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass }); console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`); };
const lf = (s) => s.split('\r\n').join('\n');
// SUPERSEDED (POLISH, Dec 19; CHAT 1's cut of 0d6cc654a: c13-6-css-split's standing mode refuses a raw read through the SRC join in a check). As it stood, verbatim:
// const rd = (p) => { try { return lf(fs.readFileSync(<the SRC folder joined with p>, 'utf8')); } catch { return ''; } };   (the join is described, not typed: c13-6-css-split's standing scan reads comments too, and refuses that raw call anywhere in a check)
const rd = (p) => { try { return lf(srcText(SRC, p)); } catch { return ''; } };

const require = createRequire(path.join(DESKTOP, 'package.json'));
const { transform } = createRequire(require.resolve('vite'))('esbuild');
let nonce = 0;
const load = async (src) => {
  const out = await transform(src, { loader: 'ts', format: 'esm' });
  nonce += 1;
  return import('data:text/javascript;base64,' + Buffer.from(`${out.code}\n//${nonce}`).toString('base64'));
};

// THE TABLES, typed from size-tables-dec18.md (1366 first, then 2560). [id, kind, machina lo, machina hi, arbor lo, arbor hi, flux lo, flux hi]; Arbor and Flux repeat Machina's unless they differ.
const M = (id, kind, lo, hi, a, f) => [id, kind, lo, hi, a ? a[0] : lo, a ? a[1] : hi, f ? f[0] : lo, f ? f[1] : hi];
const TABLE = [
  M('menu-w', 'px', 320, 540),
  M('menu-tab', 'type', 11, 13, [13, 17]),
  M('menu-row-words', 'type', 12, 15, [12, 16]),
  M('menu-label', 'type', 11, 13, [13, 17]),
  M('menu-arrow', 'type', 11, 14),
  M('menu-arrow-box', 'px', 24, 28),
  M('menu-row-h', 'px', 28, 36),
  M('menu-pad', 'px', 12, 20),
  M('rail-w', 'px', 84, 104),
  M('rail-icon', 'px', 20, 24),
  M('rail-label', 'type', 11, 13),
  M('rail-words', 'type', 10, 11),           // Flux's capital rail words: 9 today, 10 at 1366 and 11 at 2560 (Nick sees a frame before they ship, S2)
  M('rail-gap', 'px', 44, 56),
  M('rail-press', 'px', 36, 48),
  M('bar-h', 'px', 52, 60),
  M('bar-words', 'type', 11, 13, [11, 14]),
  M('bar-btn', 'px', 28, 36),
  M('card-words', 'type', 13, 17, [13, 18]),
  M('card-title', 'type', 14, 18, [14, 19]),
  M('card-tag', 'type', 11, 13, [11, 14]),
  M('card-min', 'px', 264, 360),
  M('card-gap', 'px', 16, 24),
  M('card-pad', 'px', 14, 20),
  M('note-words', 'type', 13, 17, [13, 18]),
  M('note-from', 'type', 11, 13, [11, 14]),
  M('note-count', 'type', 12, 15, [12, 16]),
  M('note-bar-h', 'px', 40, 52),
  M('note-bar-words', 'type', 12, 15, [12, 16]),
  M('newnote-w', 'px', 560, 760),
  M('newnote-words', 'type', 13, 17, [13, 18]),
  M('btn-h', 'px', 28, 36),
  M('btn-words', 'type', 12, 15, [12, 16]),
  M('btn-icon', 'px', 14, 18),
  M('press-min', 'px', 24, 28),
  M('tip-words', 'type', 12, 13.5),
  M('floor', 'type', 11, 13),
];
// the page, one size in every theme (S1 reads it; no token here)
// MOVED ON PURPOSE (S1, Fable Dec 19 7:31 am, ruling B: the Wrizors' 1366 column was worked out from the code, not measured; the low end is today's app as measured on Actions 50454429608). The original line, verbatim:
// const PAGE = [['page-w', 745, 1112], ['page-words', 13, 20], ['page-margin', 88, 131], ['page-line', 21, 32]];
const PAGE = [['page-w', 797, 1112], ['page-words', 14, 20], ['page-margin', 94, 131], ['page-line', 22.5, 32]];

// ---- the function and the table, loaded from the product (red until they exist) ----
const SIZE = rd('store/sizeAt.ts');
ok('RULE the pure function exists (store/sizeAt.ts)', SIZE.length > 0);
let mod = null;
if (SIZE) { try { mod = await load(SIZE); } catch (e) { ok('RULE the file compiles', false, String(e.message).slice(0, 160)); } }
const has = (n) => !!(mod && typeof mod[n] !== 'undefined');
ok('RULE it exports sizeT, sizeAt, SIZE_ROWS, SIZE_PAGE and the two ends', ['sizeT', 'sizeAt', 'SIZE_ROWS', 'SIZE_PAGE', 'SIZE_LO_W', 'SIZE_HI_W'].every(has));

if (mod && has('sizeAt') && has('sizeT')) {
  const { sizeT, sizeAt } = mod;
  ok('RULE the ends are 1366 and 2560', mod.SIZE_LO_W === 1366 && mod.SIZE_HI_W === 2560);
  ok('RULE at 1366 it is the first number, below it too', sizeAt(1366, 12, 15, 0.5) === 12 && sizeAt(800, 12, 15, 0.5) === 12 && sizeAt(0, 12, 15, 0.5) === 12);
  ok('RULE at 2560 it is the second number, above it too', sizeAt(2560, 12, 15, 0.5) === 15 && sizeAt(3840, 12, 15, 0.5) === 15);
  ok('RULE halfway (1963 wide) it is halfway', sizeAt(1963, 320, 540, 1) === 430 && sizeAt(1963, 12, 15, 0.5) === 13.5, `menu ${sizeAt(1963, 320, 540, 1)}, row words ${sizeAt(1963, 12, 15, 0.5)}`);
  ok('RULE a width that is not a number reads as the narrow end', sizeT(NaN) === 0 && sizeT(undefined) === 0 && sizeT(-5) === 0 && sizeAt(NaN, 28, 36, 1) === 28);
  ok('RULE t runs 0 to 1 and no further', sizeT(1366) === 0 && sizeT(2560) === 1 && sizeT(5000) === 1 && Math.abs(sizeT(1920) - 554 / 1194) < 1e-9);
  // Fable's worked example at 1920
  const at = (lo, hi, step) => sizeAt(1920, lo, hi, step);
  ok('WORKED at 1920: small labels 12, row words 13.5, Card words 15', at(11, 13, 0.5) === 12 && at(12, 15, 0.5) === 13.5 && at(13, 17, 0.5) === 15, `${at(11, 13, 0.5)} / ${at(12, 15, 0.5)} / ${at(13, 17, 0.5)}`);
  ok('WORKED at 1920: menu 422, rail 93, buttons 32', at(320, 540, 1) === 422 && at(84, 104, 1) === 93 && at(28, 36, 1) === 32, `${at(320, 540, 1)} / ${at(84, 104, 1)} / ${at(28, 36, 1)}`);
  ok('WORKED at 1920: the page is 915 wide', at(745, 1112, 1) === 915);
  // the rounding kinds, over every width in steps of 7
  let badType = 0, badPx = 0, backwards = 0, prev = -1;
  for (let w = 1300; w <= 2700; w += 7) {
    const a = sizeAt(w, 11, 13, 0.5); const b = sizeAt(w, 320, 540, 1);
    if (Math.abs(a * 2 - Math.round(a * 2)) > 1e-9) badType += 1;
    if (!Number.isInteger(b)) badPx += 1;
    if (b < prev) backwards += 1; prev = b;
  }
  ok('RULE type lands on a half pixel, the rest on a whole pixel, and a wider window is never smaller', !badType && !badPx && !backwards, `type ${badType}, px ${badPx}, backwards ${backwards}`);
  // the table at both ends, theme by theme
  if (has('SIZE_ROWS')) {
    const rows = mod.SIZE_ROWS;
    const find = (id) => (Array.isArray(rows) ? rows.find((r) => r.id === id) : rows[id]);
    const pairFor = (r, theme) => (r && r[theme] ? r[theme] : r ? [r.lo, r.hi] : [NaN, NaN]);
    let bad = [];
    for (const [id, kind, ml, mh, al, ah, fl, fh] of TABLE) {
      const r = find(id);
      if (!r) { bad.push(id + ' missing'); continue; }
      if ((r.step === 0.5 ? 'type' : 'px') !== kind) bad.push(id + ' step');
      const m = pairFor(r, 'machina'); const a = pairFor(r, 'arbor'); const f = pairFor(r, 'flux');
      if (m[0] !== ml || m[1] !== mh) bad.push(id + ' machina ' + m);
      if (a[0] !== al || a[1] !== ah) bad.push(id + ' arbor ' + a);
      if (f[0] !== fl || f[1] !== fh) bad.push(id + ' flux ' + f);
    }
    ok(`TABLE all ${TABLE.length} rows hold the doc's numbers at both ends in Machina, Arbor and Flux`, bad.length === 0, bad.slice(0, 6).join('; '));
    ok('TABLE no row beyond the doc is invented', (Array.isArray(rows) ? rows.length : Object.keys(rows).length) === TABLE.length, `${Array.isArray(rows) ? rows.length : Object.keys(rows).length} rows`);
  }
  if (has('SIZE_PAGE')) {
    const p = mod.SIZE_PAGE;
    const bad = PAGE.filter(([id, lo, hi]) => { const r = Array.isArray(p) ? p.find((x) => x.id === id) : p[id]; return !r || r.lo !== lo || r.hi !== hi; }).map((x) => x[0]);
    ok('TABLE the page rows (797 to 1112, her words 14 to 20, margins 94 to 131, line 22.5 to 32: S1\'s, as measured) are held', bad.length === 0, bad.join(','));
  }
}

// ---- no height anywhere in the rule ----
const SIZET = rd('store/sizeT.ts');
ok('WIDTH the function and the publisher read no height', SIZE.length > 0 && SIZET.length > 0 && !/innerHeight|clientHeight|offsetHeight|\bheight\b|visualViewport/i.test(SIZE.replace(/\/\/.*$/gm, '') + SIZET.replace(/\/\/.*$/gm, '')));

// ---- the sheet ----
const SHEET = rd('styles/52-size-tokens.css');
ok('SHEET the one sheet exists (styles/52-size-tokens.css)', SHEET.length > 0);
const bare = SHEET.replace(/\/\*[\s\S]*?\*\//g, '');
const blocks = [...bare.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim(), body: m[2] }));
const tokenOf = (body, id) => { const m = body.match(new RegExp('--sz-' + id + '\\s*:\\s*([^;]+);')); return m ? m[1].trim() : null; };
const evalTok = (txt, t) => {
  const m = txt && txt.match(/^round\(nearest,\s*calc\(\s*(-?[\d.]+)px\s*\+\s*\(\s*(-?[\d.]+)px\s*-\s*(-?[\d.]+)px\s*\)\s*\*\s*var\(--wz-t\)\s*\),\s*([\d.]+)px\)$/);
  if (!m) return null;
  const [lo, hi, lo2, step] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
  if (lo !== lo2) return null;
  return { lo, hi, step, at: Math.round((lo + (hi - lo) * t) / step) * step };
};
const rootBody = (blocks.find((b) => b.sel === ':root') || { body: '' }).body;
const themeBody = (name) => (blocks.find((b) => b.sel === `:root[data-theme='${name}']`) || { body: '' }).body;
ok('SHEET :root declares --wz-t as 0 before the publisher runs', /--wz-t\s*:\s*0\s*;/.test(rootBody));
{
  const bad = [];
  for (const [id, kind, ml, mh, al, ah, fl, fh] of TABLE) {
    const step = kind === 'type' ? 0.5 : 1;
    const check = (where, body, lo, hi) => {
      const e = evalTok(tokenOf(body, id), 0);
      if (!e || e.lo !== lo || e.hi !== hi || e.step !== step) bad.push(`${id} ${where} ${tokenOf(body, id)}`);
    };
    check('machina (:root)', rootBody, ml, mh);
    if (al !== ml || ah !== mh) check('arbor', themeBody('plateau'), al, ah);
    if (fl !== ml || fh !== mh) check('flux', themeBody('flux'), fl, fh);
  }
  ok('SHEET every row is a token holding the same two ends and the same step as the table', SHEET.length > 0 && bad.length === 0, bad.slice(0, 5).join('; '));
}
ok('SHEET the only selectors are :root and Arbor\'s and Flux\'s own', SHEET.length > 0 && blocks.every((b) => b.sel === ':root' || b.sel === ":root[data-theme='plateau']" || b.sel === ":root[data-theme='flux']"), blocks.map((b) => b.sel).join(' | ').slice(0, 160));
ok('SHEET it declares only --wz-t and --sz-* (no rule that changes a screen)', SHEET.length > 0 && blocks.every((b) => b.body.split(';').map((s) => s.trim()).filter(Boolean).every((d) => /^--(wz-t|sz-[a-z-]+)\s*:/.test(d))));
ok('SHEET Nomad has no token here (its column is NOMAD\'s) and the page has none (S1)', SHEET.length > 0 && !/data-theme='nomad'/.test(bare) && !/--sz-page/.test(bare));

// ---- one place, once ----
ok('ONE the publisher writes --wz-t on <html>, only on a change', /documentElement/.test(SIZET) && /--wz-t/.test(SIZET) && /setProperty/.test(SIZET) && /resize/.test(SIZET));
const APP = rd('App.tsx');
ok('ONE it is mounted once in App.tsx', (APP.match(/useSizeT\(\)/g) || []).length === 1 && /from '\.\/store\/sizeT'/.test(APP));
// SUPERSEDED (POLISH, Dec 19; CHAT 1's cut of 0d6cc654a: c13-standing's c13-6-css-split refuses a raw read of index.css, which is a joined file; the sheet's imports are read through global-css.mjs's srcText like every other check). As it stood, verbatim:
// const INDEX = rd('index.css');
const INDEX = rd('index.css');   // the joined index.css: each part's body stands where its import was, so the sheet is read as its own body, once
// SUPERSEDED (POLISH, Dec 19): the joined index.css holds each part's BODY in place of its import line, so the import name is no longer in it. As it stood, verbatim:
// ok('ONE the sheet is imported once in index.css', (INDEX.match(/52-size-tokens\.css/g) || []).length === 1);
ok('ONE the sheet is part of index.css once (its body stands once in the joined file)', (INDEX.match(/:root\s*\{\s*--wz-t\s*:\s*0/g) || []).length === 1);
{
  const all = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(tsx?|css)$/.test(e.name)) all.push(p); } };
  walk(SRC);
  const readers = all.filter((p) => !/52-size-tokens\.css$/.test(p) && /var\(--sz-/.test(lf(fs.readFileSync(p, 'utf8'))));
  // PARKED (Dec 20, moved on purpose when S2b became the first reader of the tokens; the old line, verbatim):
  // ok('QUIET nothing in src/ reads a --sz-* token yet', readers.length === 0, readers.map((p) => path.relative(SRC, p)).join(', '));
  // SUCCESSOR: S0 itself is still quiet (it declares only), and the one reader is S2b's own sheet. A reader anywhere else is a new reader and fails here until it is named.
  // PARKED (Dec 20, S3 is the second reader; the S2b line, verbatim):
  // ok('QUIET only the S2b sheet (53-size-s2b.css) reads a --sz-* token', readers.every((p) => /53-size-s2b\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // SUCCESSOR: the readers are named, one per slice: S2b's sheet and S3's sheet. A reader anywhere else still fails until it is named.
  // PARKED (Dec 20, S4 is the third reader; the S3 line, verbatim):
  // ok('QUIET only the size slices (53-size-s2b.css, 54-size-s3.css) read a --sz-* token', readers.every((p) => /5[34]-size-s[23]b?\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // SUCCESSOR: the readers are named, one per slice: S2b's, S3's and S4's sheets. A reader anywhere else still fails until it is named.
  // PARKED (CHAT 1 at L104's cut, Fable's line of Dec 22, 5:49 pm: the Plans sheets of PRESETS-B and the dice's sheet read the table too, as they should). The S4 line, verbatim:
  // ok('QUIET only the size slices (53-size-s2b.css, 54-size-s3.css, 55-size-s4.css) read a --sz-* token', readers.every((p) => /5[345]-size-s[234]b?\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // SUCCESSOR: the three slices and the ten sheets she named. A reader anywhere else still fails until it is named.
  // PARKED (at L104's cut, the two successors of Dec 22 meet; mine, verbatim):
  // ok('QUIET only the size slices and the ten named sheets read a --sz-* token', readers.every((p) => /(5[345]-size-s[234]b?|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // SUCCESSOR (S4b, Dec 22): the floor's sheet is named. The line before, verbatim:
  // ok('QUIET only the size slices (53-size-s2b.css, 54-size-s3.css, 55-size-s4.css) read a --sz-* token', readers.every((p) => /5[345]-size-s[234]b?\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // PARKED (S4b's own successor, verbatim):
  // ok('QUIET only the size slices (53-size-s2b.css, 54-size-s3.css, 55-size-s4.css, 56-size-s4b.css) read a --sz-* token', readers.every((p) => /5[3456]-size-s[234]b?\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // SUCCESSOR of both (Fable, Dec 22, 7:16 pm: it names 56-size-s4b and 56-studio-dice too):
  // SUCCESSOR (PRESETS-B, Dec 22; Fable, 10:29 pm): the People chart's sheet reads the size table too. The former line, verbatim:
  //>ok('QUIET only the size slices (S4b too) and the ten named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // SUPERSEDED (Fable, Dec 23: the screenplay's Elements and Names follow the size tables). The original, verbatim:
  //>ok('QUIET only the size slices (S4b too) and the eleven named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // SUPERSEDED (Fable, Dec 23: the lists' box follows the size tables). The original, verbatim:
  //>ok('QUIET only the size slices (S4b too) and the twelve named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // SUPERSEDED (Fable, Dec 23: her marks and the Scenes tab follow the size tables). The original, verbatim:
  //>ok('QUIET only the size slices (S4b too) and the thirteen named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements|59-lists-box)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // SUPERSEDED (Fable, Dec 23: the Back menu's heads follow the size tables). The original, verbatim:
  //>ok('QUIET only the size slices (S4b too) and the fifteen named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements|59-lists-box|59-marks|23-reorg-scenes)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // SUPERSEDED (Fable, Dec 23: the sheet of Where Did I Say That? takes its sizes from the size tables too). The former line, verbatim:
  //>ok('QUIET only the size slices (S4b too) and the sixteen named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements|59-lists-box|59-marks|23-reorg-scenes|61-back-drawn)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // SUPERSEDED (Fable, Dec 23: the Figures tab's sheet follows the size tables too). The join's former line, verbatim:
  //>ok('QUIET only the size slices (S4b too) and the seventeen named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements|59-lists-box|59-marks|23-reorg-scenes|61-back-drawn|62-where-said)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // SUPERSEDED (Fable, Dec 23, the L111 join: the Export window's sheet follows the size tables too). The former line, verbatim:
  //>ok('QUIET only the size slices (S4b too) and the eighteen named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements|59-lists-box|59-marks|23-reorg-scenes|61-back-drawn|62-where-said|63-figures)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // PARKED (Fable, Dec 24: the folder of notes stands on Import's own sheet, 10-voice-wall.css, and its words follow the tables, EXPORT). The line as it stood, verbatim:
  //> ok('QUIET only the size slices (S4b too) and the nineteen named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements|58-export-window|59-lists-box|59-marks|23-reorg-scenes|61-back-drawn|62-where-said|63-figures)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // PARKED (Fable, Dec 24, L115: the tray's column and the name offer read the sizes too): the line as it stood, verbatim; live successor below
  //> ok('QUIET only the size slices (S4b too) and the twenty named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements|58-export-window|59-lists-box|59-marks|23-reorg-scenes|61-back-drawn|62-where-said|63-figures|10-voice-wall)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // PARKED (Fable, Dec 24, L117): the line as it stood, verbatim; live successor below
  //> ok('QUIET only the size slices (S4b too) and the twenty-two named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements|58-export-window|59-lists-box|59-marks|23-reorg-scenes|61-back-drawn|62-where-said|63-figures|10-voice-wall|49-studio|66-name-offer)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  //> (Fable, Dec 24, L117: Read Aloud's row reads the marks' sizes) ok('QUIET only the size slices (S4b too) and the twenty-three named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements|58-export-window|59-lists-box|59-marks|23-reorg-scenes|61-back-drawn|62-where-said|63-figures|10-voice-wall|49-studio|66-name-offer|66-index)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  //> (Fable, Dec 25, L119: Nomad's walk reads the row sizes) ok('QUIET only the size slices (S4b too) and the twenty-four named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|readAloud|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements|58-export-window|59-lists-box|59-marks|23-reorg-scenes|61-back-drawn|62-where-said|63-figures|10-voice-wall|49-studio|66-name-offer|66-index)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  //> (POLISH, Dec 25, the new menus: Feedback's, Names' and the rail's foot sheets read the sizes too) ok('QUIET only the size slices (S4b too) and the twenty-five named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|readAloud|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements|58-export-window|59-lists-box|59-marks|23-reorg-scenes|61-back-drawn|62-where-said|63-figures|10-voice-wall|49-studio|66-name-offer|66-index|nomad-walk)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  //> (POLISH, Dec 25: the Text menu's mends read the sizes too) ok('QUIET only the size slices (S4b too) and the twenty-eight named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|readAloud|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements|58-export-window|59-lists-box|59-marks|23-reorg-scenes|61-back-drawn|62-where-said|63-figures|10-voice-wall|49-studio|66-name-offer|66-index|nomad-walk|68-feedback-home|69-cast|70-rail-foot)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  //> (POLISH, Dec 25: Nomad's desk reads the sizes too) ok('QUIET only the size slices (S4b too) and the twenty-nine named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|readAloud|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements|58-export-window|59-lists-box|59-marks|23-reorg-scenes|61-back-drawn|62-where-said|63-figures|10-voice-wall|49-studio|66-name-offer|66-index|nomad-walk|68-feedback-home|69-cast|70-rail-foot|68-text-menu)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // SUPERSEDED (Fable, Dec 26: Nomad's Character screen follows the size tables). The original, verbatim:
  //>ok('QUIET only the size slices (S4b too) and the thirty named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|readAloud|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements|58-export-window|59-lists-box|59-marks|23-reorg-scenes|61-back-drawn|62-where-said|63-figures|10-voice-wall|49-studio|66-name-offer|66-index|nomad-walk|68-feedback-home|69-cast|70-rail-foot|68-text-menu|nomad-desk)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // SUPERSEDED (INK, Dec 26: the Faces window follows the size tables). The original, verbatim:
  //>ok('QUIET only the size slices (S4b too) and the thirty-one named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|readAloud|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements|58-export-window|59-lists-box|59-marks|23-reorg-scenes|61-back-drawn|62-where-said|63-figures|10-voice-wall|49-studio|66-name-offer|66-index|nomad-walk|68-feedback-home|69-cast|70-rail-foot|68-text-menu|nomad-desk|nomad-character)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // SUPERSEDED (Fable, Dec 27, at L129's join: a person's name before her first letter follows the Card's words). The original, verbatim:
  //>ok('QUIET only the size slices (S4b too) and the thirty-two named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|readAloud|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements|58-export-window|59-lists-box|59-marks|23-reorg-scenes|61-back-drawn|62-where-said|63-figures|10-voice-wall|49-studio|66-name-offer|66-index|nomad-walk|68-feedback-home|69-cast|70-rail-foot|68-text-menu|nomad-desk|nomad-character|70-faces)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // SUPERSEDED (EXPORT, Dec 27: the Import window's sheet reads the size tables, as Export's does). As it stood:
  //> ok('QUIET only the size slices (S4b too) and the thirty-two named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|readAloud|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements|58-export-window|59-lists-box|59-marks|23-reorg-scenes|61-back-drawn|62-where-said|63-figures|10-voice-wall|49-studio|66-name-offer|66-index|nomad-walk|68-feedback-home|69-cast|70-rail-foot|68-text-menu|nomad-desk|nomad-character|70-faces)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  // SUPERSEDED (EXPORT, Dec 27, on L129's join: the World's sheet and the Import window's both read the size tables). The two lines as they stood, on the join and on L130:
  //>ok('QUIET only the size slices (S4b too) and the thirty-three named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|readAloud|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements|58-export-window|59-lists-box|59-marks|23-reorg-scenes|61-back-drawn|62-where-said|63-figures|10-voice-wall|49-studio|66-name-offer|66-index|nomad-walk|68-feedback-home|69-cast|70-rail-foot|68-text-menu|nomad-desk|nomad-character|70-faces|63-world)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  //>ok('QUIET only the size slices (S4b too) and the thirty-three named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|readAloud|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements|58-export-window|59-lists-box|59-marks|23-reorg-scenes|61-back-drawn|62-where-said|63-figures|10-voice-wall|49-studio|66-name-offer|66-index|nomad-walk|68-feedback-home|69-cast|70-rail-foot|68-text-menu|nomad-desk|nomad-character|70-faces|75-import-window)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  ok('QUIET only the size slices (S4b too) and the thirty-four named sheets read a --sz-* token', readers.every((p) => /(5[3456]-size-s[234]b?|readAloud|38-board-presets|40-plan-basics|41-project-room|42-session-story|44-board-kinds|45-card-fields|47-analyze|47-preset-editor|48-card-table|56-studio-dice|56-people-chart|57-script-elements|58-export-window|59-lists-box|59-marks|23-reorg-scenes|61-back-drawn|62-where-said|63-figures|10-voice-wall|49-studio|66-name-offer|66-index|nomad-walk|68-feedback-home|69-cast|70-rail-foot|68-text-menu|nomad-desk|nomad-character|70-faces|63-world|75-import-window)\.css$/.test(p)), readers.map((p) => path.relative(SRC, p)).join(', '));
  const switches = all.filter((p) => /sizeT\.ts$|sizeAt\.ts$/.test(p)).filter((p) => /URLSearchParams|[?&][a-z]+=1/.test(lf(fs.readFileSync(p, 'utf8'))));
  ok('ONE no new ?name=1 switch', switches.length === 0);
}

const failed = results.filter((r) => !r.pass).length;
console.log(`SIZE-S0-DEC18 VERIFY: ${failed ? `FAIL (${failed} of ${results.length})` : `PASS (${results.length} checks)`}`);
process.exit(failed ? 1 : 0);
