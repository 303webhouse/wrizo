// SCROLLBAR-FLUSH (Fable Oct 23: Nick, live on Flux — "the page scrollbar is bulky and floats
// INSIDE the page"; Arbor had the same glitch. Apply Nick's Oct 12 option B's own SPEC in every
// theme: thin, full height, on the page's edge, barely noticeable, never mid-page).
//
// ROOT CAUSE (confirmed by reading the source, not assumed): FX10 S4 (2026-07-21) made
// `.mode-scroll`'s own scrollbar render flush at the page's true outer edge by cancelling
// `.mode-page`'s right padding exactly — a negative margin plus an equal padding, both hardcoded
// to the literal `38px`, which WAS `.mode-page`'s own padding at the time. ITEM 83 M3 (R6,
// 2026-08-04, two weeks later) turned that padding into a per-page SETTING (PAGE SETUP's
// margins: narrow 26px / normal 38px / wide 58px, `--wz-page-pad-x`) but never touched FX10's
// own hardcoded cancellation — so a page set to anything but "normal" broke the cancellation
// (wide: 20px of gap still inboard of the true edge, exactly "floats inside the page"; narrow:
// overshoots by 12px). `normal` (the default) stayed byte-identical, which is why this went
// unnoticed until a writer changed the margin. `scrollbar-minimal`'s custom-overlay branch
// (`ThinScrollbar.tsx`, Nick's Oct 12 "option B" BY NAME) is irrelevant here — it is dead code,
// absent from main, abandoned mid-build for an unrelated bug (its own track's full-HEIGHT
// positioning, not this ticket's horizontal-flush one); this fix stays entirely inside the
// ALREADY-SHIPPED native-scrollbar system (FX7/FX10), just reading the SAME variable
// `.mode-page` itself reads instead of a stale literal.
//
// This file proves what needs no browser (pure source read, same technique as
// typewriter-scope-source.mjs/item207-core.mjs). The DOM-level proof (actual getBoundingClientRect
// positions, real scrollbar width, across all four theme/page-tone combinations and all three
// margin settings) is the sibling CDP file, scrollbar-flush.mjs — written, unrun (no box-turn
// grant held by this lane at write time).
//
// What is proven TODAY:
//   T1 `.mode-scroll`'s own cancellation reads `var(--wz-page-pad-x, 38px)` on BOTH its
//      margin-right and padding-right - not a hardcoded 38px literal (the actual regression)
//   T2 that is the EXACT SAME variable expression `.desk-frame-stage .mode-page`'s own padding
//      rule uses - proving both rules are now driven by one shared source, which is what makes
//      them structurally unable to drift apart again (the mechanism ITEM 83 M3 broke)
//   T3 the fallback value in both places is identical ('38px') - an undressed page (margins
//      unset) renders byte-identically to before this fix
//   T4 the fix is scoped to `.mode-scroll` alone - `.desk-frame-scroll-cap` (Screenplay's own
//      equivalent) is UNCHANGED by this ticket (confirmed: it never had FX10's flush treatment
//      at all - ScriptEditor.tsx never reads --wz-page-pad-x/dressVars, so PAGE SETUP's margins
//      control does not apply to script pages; a pre-existing, separate scope, not a regression
//      this ticket introduces or fixes - flagged, not silently expanded into)
//   MUTANT (must turn T1 red): `.mode-scroll`'s cancellation reverts to the old hardcoded
//      literal (the exact regression ITEM 83 M3 introduced) - proves T1 would actually catch it
//
// Run (from the repo root, no server/grant needed):
//   node apps/desktop/scripts/harness/scrollbar-flush-source.mjs
import { readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { srcText } from '../global-css.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const DESKTOP = join(here, '..', '..');
const SRC = join(DESKTOP, 'src');
const src = (rel) => srcText(SRC, rel).replace(/\r\n/g, '\n');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass, detail }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (detail ? '  ' + detail : '')); };

const css = src('index.css');
// #13 step 10j: the script page's block model (element styles, caret, elements) is components/script/*; T4 reads all of it (the read only)
const scriptEditor = ['components/ScriptEditor.tsx', 'components/script/styles.ts', 'components/script/caret.ts', 'components/script/elements.tsx'].map(src).join('');

const SHARED_VAR = "var(--wz-page-pad-x, 38px)";

// T1 - .mode-scroll reads the shared variable, not a hardcoded literal
// (probe re-anchored to the rule's own line start: the page-scale exception below adds `.desk-frame-stage--prose .mode-scroll{...}` EARLIER in the file, and an unanchored match would read THAT rule - the claim T1 makes is unchanged)
const modeScrollMatch = css.match(/\n\.mode-scroll\{[^}]*\}/);
ok('T1: .mode-scroll\'s own margin-right cancellation reads the shared page-margin variable, not a hardcoded 38px literal',
  !!modeScrollMatch && modeScrollMatch[0].includes(`margin-right:calc(-1 * ${SHARED_VAR} * var(--paper-scale))`), modeScrollMatch?.[0] ?? null);
ok('T1: .mode-scroll\'s own padding-right re-application reads the SAME shared variable too (both halves of the cancellation, not just one)',
  !!modeScrollMatch && modeScrollMatch[0].includes(`padding-right:calc(${SHARED_VAR} * var(--paper-scale))`), modeScrollMatch?.[0] ?? null);

// T2 - the exact same expression .mode-page's own padding rule uses
const modePagePaddingMatch = css.match(/\.desk-frame-stage \.mode-page\{[^}]*padding:calc\([^;]*\);/s);
ok('T2: .desk-frame-stage .mode-page\'s own padding rule uses the EXACT SAME variable expression (var(--wz-page-pad-x, 38px)) - one shared source, not two independently-maintained numbers',
  !!modePagePaddingMatch && modePagePaddingMatch[0].includes(SHARED_VAR), modePagePaddingMatch?.[0] ?? null);

// T3 - the fallback is identical in both places (byte-identical pre-fix rendering when unset)
ok('T3: the fallback value is \'38px\' in both the page\'s own padding rule and .mode-scroll\'s cancellation - an undressed page is unaffected by this fix',
  SHARED_VAR.includes('38px') && (modeScrollMatch?.[0].match(/38px/g) || []).length >= 2, '');

// T4 - scope confirmation: .desk-frame-scroll-cap (Screenplay) never had this treatment, and this
// ticket does not add it (a pre-existing, separate gap, not expanded into).
ok('T4: ScriptEditor.tsx never reads --wz-page-pad-x/dressVars - PAGE SETUP\'s margins control does not apply to script pages, so .desk-frame-scroll-cap\'s own lack of a flush cancellation is a pre-existing, separate scope, untouched by this fix',
  !/wz-page-pad-x|dressVars/.test(scriptEditor), '');
const scrollCapMatch = css.match(/\.desk-frame-scroll-cap\{[^}]*\}/);
ok('T4: .desk-frame-scroll-cap\'s own rule is unchanged by this ticket (no margin-right/padding-right cancellation added)',
  !!scrollCapMatch && !/margin-right|padding-right/.test(scrollCapMatch[0]), scrollCapMatch?.[0] ?? null);

// T5 - ONE MECHANISM (Fable Oct 23, after the first box run was red 24/32): Chromium >= 121 (Electron 31 = Chromium 126) IGNORES
// ::-webkit-scrollbar on any element whose scrollbar-width/scrollbar-color is set, and the systemic `*` rule sets both on every
// element - so any ::-webkit-scrollbar rule in the app is dead code AND a second, lying source of truth (the old 8px rule was why
// the harness expected 8 and the bar rendered 10). The standard properties are the only mechanism; no webkit scrollbar selector
// may exist anywhere in index.css.
// (comments stripped first: the explanatory notes in index.css name the selector in prose; only RULES count)
const cssRules = css.replace(/\/\*[\s\S]*?\*\//g, '');
const webkitScrollbarRules = (cssRules.match(/::-webkit-scrollbar[\w-]*/g) || []);
// SUPERSEDED (Fable Oct 23, "at 3840 the page scrollbar scales up with the page", reading A): T5 used to say "ONE mechanism - index.css carries NO ::-webkit-scrollbar rule (they are dead
// under Chromium >= 121 wherever the standard properties are set, and the `*` rule sets them everywhere)". page-size paints the prose page with a transform, so the native `thin` bar paints at
// 10 x the scale; the standard properties cannot name a thickness, so ONE scoped exception is allowed (below). The original is quoted verbatim in the PARKED record at the foot of this file.
// The exception's block - everything inside @supports selector(::-webkit-scrollbar){ ... } - and the rules OUTSIDE it, which must still carry no webkit scrollbar selector at all:
const exceptionBlock = (/@supports selector\(::-webkit-scrollbar\)\{([\s\S]*?)\n\}/.exec(cssRules) || [, ''])[1];
const outsideException = cssRules.replace(/@supports selector\(::-webkit-scrollbar\)\{[\s\S]*?\n\}/, '');
const EXC = '.desk-frame-stage--prose .mode-scroll';
const exceptionRules = [...exceptionBlock.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2].trim()]);
const webkitSelectors = exceptionRules.map(([s]) => s).filter((s) => /::-webkit-scrollbar/.test(s));
// SUPERSEDED (#128, Fable Nov 24 11:28 am: no scrollbar arrows in any theme): in Chromium the standard properties draw the native bar, whose arrows no CSS hides; where ::-webkit-scrollbar is supported EVERY bar is now drawn by the pseudo-elements (buttons hidden), the colours riding --wz-sb-thumb / --wz-sb-track; the standard pair stays outside for Firefox, reading the same properties. The one-place law stands (only inside @supports, none outside); what is inside is now the app-wide bar plus the page's exception. Verbatim:
//   ok('T5 [successor]: the webkit mechanism lives in EXACTLY ONE place - inside @supports selector(::-webkit-scrollbar){} (so Firefox keeps `thin`), and every ::-webkit-scrollbar selector there is on `.desk-frame-stage--prose .mode-scroll` - none anywhere else in index.css',
//     exceptionBlock.length > 0 && !/::-webkit-scrollbar/.test(outsideException) && webkitSelectors.length === 3 && webkitSelectors.every((s) => s.startsWith(EXC + '::-webkit-scrollbar')), JSON.stringify({ outside: (outsideException.match(/::-webkit-scrollbar[\w-]*/g) || []), inside: webkitSelectors }));
const appWideSel = ["::-webkit-scrollbar","::-webkit-scrollbar-track","::-webkit-scrollbar-thumb","::-webkit-scrollbar-corner","::-webkit-scrollbar-button"];
// PARKED (Fable, Dec 3, 7:40 pm: the Front menu's native bar is hidden in one named place, styles/36-front-bar.css, and nowhere else; the thin bar stands as read, reorg/FrontBar.tsx). Verbatim:
//   const t5c = exceptionBlock.length > 0 && !/::-webkit-scrollbar/.test(outsideException) && appWideSel.every((x) => webkitSelectors.includes(x)) && webkitSelectors.filter((x) => x.startsWith(EXC + '::-webkit-scrollbar')).length === 3
//     && webkitSelectors.every((x) => appWideSel.includes(x) || x.startsWith(EXC + '::-webkit-scrollbar')) && exceptionRules.some(([x, b]) => x === '::-webkit-scrollbar-button' && /display:\s*none/.test(b));
//   ok('T5-C [#128]: the webkit mechanism lives in EXACTLY ONE place - inside @supports selector(::-webkit-scrollbar){} (Firefox keeps the standard pair) - and holds the app-wide bar (::-webkit-scrollbar, -track, -thumb, -corner, and -button hidden: no arrows) plus the page\'s own three on `.desk-frame-stage--prose .mode-scroll`; none anywhere else in index.css',
//     t5c, JSON.stringify({ outside: (outsideException.match(/::-webkit-scrollbar[\w-]*/g) || []), inside: webkitSelectors }));
// the one rule outside the standard exception: it takes the native bar off the redesigned Front menu (a thin one is drawn inside the box instead)
const FRONT_BAR = ':root[data-theme] .wz-sliver[data-thin-bar] > .wz-sliver-panel::-webkit-scrollbar';
const barRulesIn = (text) => [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2].trim()]).filter(([sel]) => /::-webkit-scrollbar/.test(sel));
const frontBarOnly = (text) => { const r = barRulesIn(text); return r.length === 1 && r[0][0] === FRONT_BAR && /^width:\s*0;\s*height:\s*0;?$/.test(r[0][1]); };
const frontBarFile = readFileSync(join(here, '..', '..', 'src', 'styles', '36-front-bar.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
// PARKED Dec 16 (Nick, 12:33 am, scroll bars as small as they can be: the thumb takes a wider state under the pointer and while dragged, so the app-wide bar and the page's each gain two selectors, -thumb:hover and -thumb:active). Was, verbatim:
//> const t5c = exceptionBlock.length > 0 && frontBarOnly(outsideException) && frontBarOnly(frontBarFile) && appWideSel.every((x) => webkitSelectors.includes(x)) && webkitSelectors.filter((x) => x.startsWith(EXC + '::-webkit-scrollbar')).length === 3
//>   && webkitSelectors.every((x) => appWideSel.includes(x) || x.startsWith(EXC + '::-webkit-scrollbar')) && exceptionRules.some(([x, b]) => x === '::-webkit-scrollbar-button' && /display:\s*none/.test(b));
//> ok('T5-C [successor, back-three]: the webkit mechanism lives inside @supports selector(::-webkit-scrollbar){} (the app-wide bar, no arrows, and the page\'s own three) and, outside it, in ONE named place only: styles/36-front-bar.css takes the native bar off the redesigned Front menu (width and height 0)',
//>   t5c, JSON.stringify({ outside: barRulesIn(outsideException), inside: webkitSelectors }));
const thumbStates = ['::-webkit-scrollbar-thumb:hover', '::-webkit-scrollbar-thumb:active'];
const appWideAll = [...appWideSel, ...thumbStates];
const pageAll = ['::-webkit-scrollbar', '::-webkit-scrollbar-track', '::-webkit-scrollbar-thumb', ...thumbStates].map((x) => EXC + x);
const t5c = exceptionBlock.length > 0 && frontBarOnly(outsideException) && frontBarOnly(frontBarFile) && [...appWideAll, ...pageAll].every((x) => webkitSelectors.includes(x))
  && webkitSelectors.length === appWideAll.length + pageAll.length && exceptionRules.some(([x, b]) => x === '::-webkit-scrollbar-button' && /display:\s*none/.test(b));
ok('T5-C [successor, thin bars]: the webkit mechanism lives inside @supports selector(::-webkit-scrollbar){} (the app-wide bar, no arrows, and the page\'s own, each with its thumb wider under the pointer and while dragged: exactly those selectors) and, outside it, in ONE named place only: styles/36-front-bar.css takes the native bar off the redesigned Front menu (width and height 0)',
  t5c, JSON.stringify({ outside: barRulesIn(outsideException), inside: webkitSelectors }));
// T7 (Fable, Dec 24; NOMAD found the first): `scrollbar-width:thin`, or any scrollbar-color, on one element hands its bar back to the browser, whose bar has the arrow buttons Nick ruled out in every look (#128). Ten sheets had one. Every
// sheet is read, the ones a theme fetches later too; a rule that wants another color sets --wz-sb-thumb. The one named: Arbor clears the bar of a page that is not prose while she writes (arbor-v2.css, #119).
const NATIVE_OK = { 'arbor-v2.css': 1 };
const sheets = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? sheets(join(dir, e.name)) : e.name.endsWith('.css') && e.name !== '02-scrollbars.css' ? [join(dir, e.name)] : []));
const handedBack = sheets(SRC).map((f) => [basename(f), (readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').match(/scrollbar-width:\s*thin|scrollbar-color:\s*(?!auto\b)[^;}]+/g) ?? []).length]).filter(([f, n]) => n > (NATIVE_OK[f] ?? 0));
ok('T7 [#128]: no sheet hands a scroller back to the browser\'s own bar, with its arrow buttons (scrollbar-width:thin or a scrollbar-color outside 02-scrollbars.css)', handedBack.length === 0, JSON.stringify(handedBack));
const resetRule = exceptionRules.find(([s]) => s === EXC);
ok('T5 [successor]: the exception RESETS scrollbar-width and scrollbar-color to auto on that element (the pseudo rules are ignored wherever either is set - the dead-code trap this ticket\'s one-mechanism note records)',
  !!resetRule && /scrollbar-width:\s*auto/.test(resetRule[1]) && /scrollbar-color:\s*auto/.test(resetRule[1]), JSON.stringify(resetRule));
const barRule = exceptionRules.find(([s]) => s === EXC + '::-webkit-scrollbar');
const thumbRule = exceptionRules.find(([s]) => s === EXC + '::-webkit-scrollbar-thumb');
const zoomRule = exceptionRules.find(([s]) => s === ".desk-frame-stage--prose .mode-pagecol[data-zoom='true'] .mode-scroll");
// ORIGINAL (this file's own live T5 [successor] width check, scrollbar-flush's first build; parked verbatim):
// ok('T5 [successor]: the bar is 10px / the APPLIED scale, rounded to the nearest whole layout pixel (the engine truncates a fractional bar width: 10/1.74 = 5.74 painted 8.7px) (--wz-sb-k = --wz-k, times --wz-zoom while the column is zoomed - the expressions page-size\'s own transform rules use)',
//   !!barRule && /width:\s*round\(nearest, calc\(10px \/ var\(--wz-sb-k\)\), 1px\)/.test(barRule[1]) && !!resetRule && /--wz-sb-k:\s*var\(--wz-k, 1\)/.test(resetRule[1])
//   && !!zoomRule && /--wz-sb-k:\s*calc\(var\(--wz-k, 1\) \* var\(--wz-zoom, 1\.6\)\)/.test(zoomRule[1]), JSON.stringify({ barRule, zoomRule }));
// SUPERSEDED (Fable Oct 25, FIX's diagnosis of the line-break reds): a bar whose layout width changes with the scale takes a different bite out of the text column and reflows the lines. The bar's layout width is now a
// variable (--wz-sb-w = min(10px, round(nearest, 10px / --wz-sb-k, 1px))) and .mode-scroll takes a right padding of (10px - that width), so bar + padding is 10 layout px at every scale and zoom. The same 10px / applied-scale
// sense is kept (the variable carries the original expression, unchanged); what is new is the cap and the padding. Live successor below; the DOM half is scrollbar-flush.mjs COLUMN.
ok('T5 [r2 successor]: the bar is 10px / the APPLIED scale rounded to the nearest whole layout pixel, capped at 10 (--wz-sb-w), and the bar rule reads that variable; --wz-sb-k = --wz-k, times --wz-zoom while the column is zoomed',
  !!barRule && /width:\s*var\(--wz-sb-w\)/.test(barRule[1]) && !!resetRule && /--wz-sb-w:\s*min\(10px, round\(nearest, calc\(10px \/ var\(--wz-sb-k\)\), 1px\)\)/.test(resetRule[1]) && /--wz-sb-k:\s*var\(--wz-k, 1\)/.test(resetRule[1])
  && !!zoomRule && /--wz-sb-k:\s*calc\(var\(--wz-k, 1\) \* var\(--wz-zoom, 1\.6\)\)/.test(zoomRule[1]), JSON.stringify({ barRule, resetRule, zoomRule }));
// ORIGINAL (r2's first pairing check, e2adbfb7; parked verbatim): ok('T5 [r2 successor]: the PAIRING - .mode-scroll takes padding-right: calc(10px - var(--wz-sb-w)), so bar + padding is 10 layout px and the text column is one width at every scale and zoom',
//   !!resetRule && /padding-right:\s*calc\(10px - var\(--wz-sb-w\)\)/.test(resetRule[1]), JSON.stringify(resetRule));
// SUPERSEDED (r2.1, the box run of e2adbfb7): that form of the rule REPLACED the plain `.mode-scroll` rule's own padding-right (the page's pad-x, which cancels its negative right margin), so the text column grew by one
// page margin (fx10 S1 grip reds, COLUMN). The pairing ADDS to the cancellation: pad-x x paper-scale + (10px - the bar). Successor below.
const PAIR = /padding-right:\s*calc\(var\(--wz-page-pad-x, 38px\) \* var\(--paper-scale, 1\) \+ 10px - var\(--wz-sb-w\)\)/;
ok('T5 [r2.1 successor]: the PAIRING - .mode-scroll takes padding-right: calc(<the margin cancellation it already carries: pad-x x paper-scale> + 10px - var(--wz-sb-w)), so bar + the extra is 10 layout px and the text column is one width at every scale and zoom',
  !!resetRule && PAIR.test(resetRule[1]), JSON.stringify(resetRule));
// ARCHIVED PARK (#13 step 14): archive/scrollbar-flush-source.mjs.parked.md record 1

// SUPERSEDED (#128, Fable Nov 24 11:28 am: no scrollbar arrows in any theme): in Chromium the standard properties draw the native bar, whose arrows no CSS hides; where ::-webkit-scrollbar is supported EVERY bar is now drawn by the pseudo-elements (buttons hidden), the colours riding --wz-sb-thumb / --wz-sb-track; the standard pair stays outside for Firefox, reading the same properties. The page's thumb now reads --wz-sb-thumb (so a rule that clears the page's bar, Wire In's, clears it through the property), falling back to the paper tone, and the paper group sets that property. Verbatim:
//   ok('T5 [law-3 successor]: the thumb is the paper-toned --ink-on-paper-low, the track clear',
//     !!thumbRule && /background:\s*var\(--ink-on-paper-low\)/.test(thumbRule[1]) && exceptionRules.some(([s, b]) => s === EXC + '::-webkit-scrollbar-track' && /background:\s*transparent/.test(b)), JSON.stringify(thumbRule));
const t5d = !!thumbRule && /background:\s*var\(--wz-sb-thumb, var\(--ink-on-paper-low\)\)/.test(thumbRule[1]) && exceptionRules.some(([x, b]) => x === EXC + '::-webkit-scrollbar-track' && /background:\s*transparent/.test(b))
  && /\.mode-scroll, \.desk-frame-scroll-cap, \.board-canvas-wrap\{\s*--wz-sb-thumb: var\(--ink-on-paper-low\); --wz-sb-track: transparent;\s*\}/.test(css);
ok('T5-D [law-3, #128]: the page\'s thumb is the paper-toned --ink-on-paper-low through --wz-sb-thumb (the paper group sets it), the track clear', t5d, JSON.stringify(thumbRule));
// SUPERSEDED (#128, Fable Nov 24 11:28 am: no scrollbar arrows in any theme): in Chromium the standard properties draw the native bar, whose arrows no CSS hides; where ::-webkit-scrollbar is supported EVERY bar is now drawn by the pseudo-elements (buttons hidden), the colours riding --wz-sb-thumb / --wz-sb-track; the standard pair stays outside for Firefox, reading the same properties. Verbatim (both):
//   ok('T5: ...and the standard mechanism IS present: the systemic `*` rule sets scrollbar-width:thin and a theme-token scrollbar-color',
//     /\*\{\s*scrollbar-width: thin;\s*scrollbar-color: var\(--ink-border-strong\) transparent;\s*\}/.test(css), '');
//   ok('T5: ...and the paper-toned group (.mode-scroll, .desk-frame-scroll-cap, .board-canvas-wrap) and the card text keep their scrollbar-color',
//     /\.mode-scroll, \.desk-frame-scroll-cap, \.board-canvas-wrap\{\s*scrollbar-color: var\(--ink-on-paper-low\) transparent;\s*\}/.test(css) && /\.board-text\{ scrollbar-color: var\(--ink-on-card-low\) transparent; \}/.test(css), '');
const t5e = /\*\{\s*scrollbar-width: thin;\s*scrollbar-color: var\(--wz-sb-thumb, var\(--ink-border-strong\)\) var\(--wz-sb-track, transparent\);\s*\}/.test(css)
  && exceptionRules.some(([x, b]) => x === '*' && /scrollbar-width:\s*auto/.test(b) && /scrollbar-color:\s*auto/.test(b));
ok('T5-E [#128]: the standard pair is present for browsers without ::-webkit-scrollbar (the `*` rule: thin, coloured by --wz-sb-thumb / --wz-sb-track with the theme-token default), and inside @supports every element\'s pair is auto (the pseudo-elements draw)', t5e, '');
const t5f = /\.mode-scroll, \.desk-frame-scroll-cap, \.board-canvas-wrap\{\s*--wz-sb-thumb: var\(--ink-on-paper-low\); --wz-sb-track: transparent;\s*\}/.test(css) && /\.board-text\{ --wz-sb-thumb: var\(--ink-on-card-low\); --wz-sb-track: transparent; \}/.test(css) && !/scrollbar-color: var\(--ink-on-paper-low\)/.test(css);
ok('T5-F [#128]: the paper-toned group (.mode-scroll, .desk-frame-scroll-cap, .board-canvas-wrap) and the card text keep their colours, now as --wz-sb-thumb / --wz-sb-track', t5f, '');

// T6 - the board wrap paints the board surface, so the vertical bar (in its gutter) and the horizontal bar (below the canvas) sit on paper, not the dark desk ground
const wrapRule = css.match(/\n\.board-canvas-wrap\{ scrollbar-gutter:stable; background:var\(--paper\); \}/);
ok('T6: .board-canvas-wrap paints var(--paper) (the canvas\'s own surface) beside its stable gutter - the paper-toned thumb is not dark-on-dark', !!wrapRule, wrapRule ? 'found' : 'rule not found');
{
  // (was: css.replace('background:var(--paper); }\n.board-canvas{', ' }\n.board-canvas{'); a rule of the Map Board's now stands between the two)
  const m = css.replace('\n.board-canvas-wrap{ scrollbar-gutter:stable; background:var(--paper); }', '\n.board-canvas-wrap{ scrollbar-gutter:stable; }');
  ok('MUTANT: the wrap loses its paper background (the dark-gutter, invisible-in-Flux-light state) - T6 must go RED', m !== css && !/\n\.board-canvas-wrap\{ scrollbar-gutter:stable; background:var\(--paper\); \}/.test(m), '');
}

// PARKED with T5-C (Fable, Dec 3, 7:40 pm). Verbatim:
//   // MUTANT - the dead webkit width rule comes back (the old 8px), OUTSIDE the one exception - T5 [successor] must go RED
//   {
//     const mutated = (css + '\n::-webkit-scrollbar{ width:8px; height:8px; }\n').replace(/\/\*[\s\S]*?\*\//g, '');
//     const outside = mutated.replace(/@supports selector\(::-webkit-scrollbar\)\{[\s\S]*?\n\}/, '');
//     ok('MUTANT: a ::-webkit-scrollbar{width:8px} rule is re-added OUTSIDE the exception - T5 [successor] must go RED (the mutation LANDED, and the real source has none outside)',
//       mutated !== cssRules && /::-webkit-scrollbar/.test(outside) && !/::-webkit-scrollbar/.test(outsideException), '');
//   }
// MUTANT - the dead webkit width rule comes back (the old 8px), outside the exception and outside the one named place - T5-C [successor] must go RED
{
  const mutated = (css + '\n::-webkit-scrollbar{ width:8px; height:8px; }\n').replace(/\/\*[\s\S]*?\*\//g, '');
  const outside = mutated.replace(/@supports selector\(::-webkit-scrollbar\)\{[\s\S]*?\n\}/, '');
  ok('MUTANT: a ::-webkit-scrollbar{width:8px} rule is re-added outside the exception and the one named place - T5-C [successor] must go RED (the mutation LANDED, and the real source has only the named rule outside)',
    mutated !== cssRules && barRulesIn(outside).length === 2 && !frontBarOnly(outside) && frontBarOnly(outsideException), '');
}
// MUTANTS of the exception itself - each rewrites the real CSS, asserts the mutation LANDED, and the successor's own predicate goes false
{
  const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '');
  const land = (from, to) => { const next = css.replace(from, to); return next === css ? null : strip(next); };
  const resetGone = land(`+ 10px - var(--wz-sb-w)); scrollbar-width:auto; scrollbar-color:auto; }`, `+ 10px - var(--wz-sb-w)); }`);
  const resetOf = (t) => { const b = (/@supports selector\(::-webkit-scrollbar\)\{([\s\S]*?)\n\}/.exec(t) || [, ''])[1]; const r = [...b.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find((m) => m[1].trim() === EXC); return !!r && /scrollbar-width:\s*auto/.test(r[2]) && /scrollbar-color:\s*auto/.test(r[2]); };
  ok('MUTANT: the auto reset is removed from the exception (the pseudo rules would be dead under Chromium >= 121) - T5 [successor] must go RED (the mutation LANDED)', resetGone !== null && !resetOf(resetGone) && resetOf(cssRules), '');
  const unscaled = land('width:var(--wz-sb-w); }', 'width:10px; }');
  ok('MUTANT: the bar is a flat 10px of layout (the scaled-up bar of 3840 returns) - T5 [r2 successor] must go RED (the mutation LANDED)', unscaled !== null && !/width:\s*var\(--wz-sb-w\)/.test(unscaled) && /width:\s*var\(--wz-sb-w\)/.test(cssRules), '');
  const noPad = land(' + 10px - var(--wz-sb-w));', ');');
  ok('MUTANT: the (10px - the bar) extra is dropped from the padding (the text column takes a different bite at every scale again) - the PAIRING check must go RED (the mutation LANDED)', noPad !== null && !PAIR.test(noPad) && PAIR.test(cssRules), '');
  const replaced = land('padding-right:calc(var(--wz-page-pad-x, 38px) * var(--paper-scale, 1) + 10px - var(--wz-sb-w));', 'padding-right:calc(10px - var(--wz-sb-w));');
  ok('MUTANT: the padding REPLACES the margin cancellation (the first r2 form: the text column grew by a page margin) - the PAIRING check must go RED (the mutation LANDED)', replaced !== null && !PAIR.test(replaced) && PAIR.test(cssRules), '');
  const uncapped = land('--wz-sb-w: min(10px, round(nearest, calc(10px / var(--wz-sb-k)), 1px));', '--wz-sb-w: round(nearest, calc(10px / var(--wz-sb-k)), 1px);');
  ok('MUTANT: the 10px cap is dropped (below scale 1 the padding would have to go negative) - T5 [r2 successor] must go RED (the mutation LANDED)', uncapped !== null && !/--wz-sb-w:\s*min\(10px,/.test(uncapped) && /--wz-sb-w:\s*min\(10px,/.test(cssRules), '');
  const unwrapped = land('@supports selector(::-webkit-scrollbar){\n', '');
  ok('MUTANT: the @supports wrapper is dropped (Firefox would lose `thin`) - T5 [successor] must go RED (the mutation LANDED)', unwrapped !== null && !/@supports selector\(::-webkit-scrollbar\)/.test(unwrapped) && /@supports selector\(::-webkit-scrollbar\)/.test(cssRules), '');
  const noZoom = land("--wz-sb-k: calc(var(--wz-k, 1) * var(--wz-zoom, 1.6));", '--wz-sb-k: var(--wz-k, 1);');
  ok('MUTANT: the zoom multiplier is dropped (the bar would scale 1.6x while the page is zoomed) - T5 [successor] must go RED (the mutation LANDED)', noZoom !== null && !/--wz-sb-k:\s*calc\(var\(--wz-k, 1\) \* var\(--wz-zoom, 1\.6\)\)/.test(noZoom) && !!zoomRule, '');
}

// MUTANT - revert to the exact pre-fix regression (the hardcoded literal ITEM 83 M3 silently broke)
{
  const mutated = css.replace(
    `margin-right:calc(-1 * ${SHARED_VAR} * var(--paper-scale));\n  padding-right:calc(${SHARED_VAR} * var(--paper-scale)); }`,
    `margin-right:calc(-38px * var(--paper-scale)); padding-right:calc(38px * var(--paper-scale)); }`,
  );
  const landed = mutated !== css;
  // r2.1: anchored to the plain rule's own line start. The unanchored probe (`/\.mode-scroll\{[^}]*\}/`) found the FIRST `.mode-scroll{` in the file - the page-scale exception's rule, which has carried no shared variable
  // until the pairing - and so went "red" for the wrong rule (a blind pass); the pairing now reads the variable too, which exposed it.
  const mutatedMatch = mutated.match(/\n\.mode-scroll\{[^}]*\}/);
  const wentRed = landed && !(mutatedMatch?.[0].includes(SHARED_VAR));
  ok('MUTANT: .mode-scroll\'s cancellation reverts to the old hardcoded 38px literal (the exact ITEM-83-M3 regression) - T1 must go RED',
    wentRed, JSON.stringify({ landed }));
}

// PARKED (HARNESS_PARKED=1) - the retired claim, quoted verbatim, with the ruled truth as its condition (successor: T5 [successor])
const parkedChecks = [];
if (process.env.HARNESS_PARKED === '1') {
  const pok = (name, pass, detail = '') => parkedChecks.push({ name, pass, detail });
  pok('PARKED (was "T5: ONE mechanism - index.css carries NO ::-webkit-scrollbar rule (they are dead under Chromium >= 121 wherever the standard properties are set, and the `*` rule sets them everywhere)") - Fable Oct 23 (3840: the page bar scales with page-size\'s transform), reading A: ONE scoped exception on `.desk-frame-stage--prose .mode-scroll`, inside @supports selector(::-webkit-scrollbar); live successor: T5 [successor]',
    // SUPERSEDED (#128, Fable Nov 24; PREPARED for Fable's word): this record's truth was "exactly three webkit selectors". #128 adds the five app-wide ones, so it went red on train-l8-1's parked leg (run 45489871289). Original condition, verbatim:
    //   webkitScrollbarRules.length > 0 && webkitSelectors.length === 3 && !/::-webkit-scrollbar/.test(outsideException)
    // Successor: T5-C [#128]'s predicate (the five app-wide, the page's own three, none outside).
    webkitScrollbarRules.length > 0 && t5c, JSON.stringify({ total: webkitScrollbarRules.length, outside: (outsideException.match(/::-webkit-scrollbar[\w-]*/g) || []).length }));
  pok('PARKED (was "T5 [successor]: the bar is 10px / the APPLIED scale, rounded to the nearest whole layout pixel (the engine truncates a fractional bar width: 10/1.74 = 5.74 painted 8.7px) (--wz-sb-k = --wz-k, times --wz-zoom while the column is zoomed - the expressions page-size\'s own transform rules use)" - the bar rule carried the width expression itself) - Fable Oct 25 (FIX\'s line-break diagnosis): the expression moved into --wz-sb-w, capped at 10px, with the bar rule reading the variable and a right padding of 10px less that width; live successors: T5 [r2 successor] x2',
    !!barRule && !/width:\s*round\(nearest/.test(barRule[1]) && /width:\s*var\(--wz-sb-w\)/.test(barRule[1]) && !!resetRule && /--wz-sb-w:\s*min\(10px, round\(nearest, calc\(10px \/ var\(--wz-sb-k\)\), 1px\)\)/.test(resetRule[1]), JSON.stringify({ barRule }));
  pok('PARKED (was "T5 [successor]: the webkit mechanism lives in EXACTLY ONE place - inside @supports selector(::-webkit-scrollbar){} (so Firefox keeps `thin`), and every ::-webkit-scrollbar selector there is on `.desk-frame-stage--prose .mode-scroll` - none anywhere else in index.css") - SUPERSEDED by #128 (Fable, Nov 24): every bar drawn by ::-webkit-scrollbar with its buttons hidden, colours on --wz-sb-thumb / --wz-sb-track', t5c, ''); // live successor: T5-C
  pok('PARKED (was "T5 [law-3 successor]: the thumb is the paper-toned --ink-on-paper-low, the track clear") - SUPERSEDED by #128 (Fable, Nov 24): every bar drawn by ::-webkit-scrollbar with its buttons hidden, colours on --wz-sb-thumb / --wz-sb-track', t5d, ''); // live successor: T5-D
  pok('PARKED (was "T5: ...and the standard mechanism IS present: the systemic `*` rule sets scrollbar-width:thin and a theme-token scrollbar-color") - SUPERSEDED by #128 (Fable, Nov 24): every bar drawn by ::-webkit-scrollbar with its buttons hidden, colours on --wz-sb-thumb / --wz-sb-track', t5e, ''); // live successor: T5-E
  pok('PARKED (was "T5: ...and the paper-toned group (.mode-scroll, .desk-frame-scroll-cap, .board-canvas-wrap) and the card text keep their scrollbar-color") - SUPERSEDED by #128 (Fable, Nov 24): every bar drawn by ::-webkit-scrollbar with its buttons hidden, colours on --wz-sb-thumb / --wz-sb-track', t5f, ''); // live successor: T5-F
  pok('PARKED (was "T5-C [#128]: the webkit mechanism lives in EXACTLY ONE place - inside @supports selector(::-webkit-scrollbar){} (Firefox keeps the standard pair) - and holds the app-wide bar (::-webkit-scrollbar, -track, -thumb, -corner, and -button hidden: no arrows) plus the page\'s own three on `.desk-frame-stage--prose .mode-scroll`; none anywhere else in index.css") - SUPERSEDED (Fable, Dec 3, 7:40 pm): one more rule outside, in one named place (styles/36-front-bar.css); live successor: T5-C [successor, back-three]', t5c, '');
  pok('PARKED (was "MUTANT: a ::-webkit-scrollbar{width:8px} rule is re-added OUTSIDE the exception - T5 [successor] must go RED (the mutation LANDED, and the real source has none outside)") - SUPERSEDED with T5-C; live successor: the MUTANT outside the one named place',
    !frontBarOnly(outsideException + '\n::-webkit-scrollbar{ width:8px; height:8px; }\n') && frontBarOnly(outsideException), '');
  console.log(JSON.stringify(parkedChecks, null, 2));
  console.log(parkedChecks.every((c) => c.pass) ? `\nSCROLLBAR-FLUSH-SOURCE PARKED: PASS (${parkedChecks.length} checks) - this FILE parks 8: T5-C and its mutant (Dec 3, the one named Front menu rule); T5's no-webkit claim; T5's bar-width expression (item 3 r2); and #128 (Nov 24): T5's one-place selector set, its paper thumb, the standard * pair and the paper group's scrollbar-color` : '\nSCROLLBAR-FLUSH-SOURCE PARKED: FAIL');
}

const bad = checks.filter((c) => !c.pass).length;
console.log(bad === 0 ? `\nSCROLLBAR-FLUSH-SOURCE VERIFY: PASS (${checks.length} checks)` : `\nSCROLLBAR-FLUSH-SOURCE VERIFY: FAIL - ${bad}/${checks.length}`);
process.exit(bad === 0 ? 0 : 1);
