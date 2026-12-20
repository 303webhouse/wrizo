// nomad-s2b.mjs - BROWSERLESS checks for NOMAD S2b (Fable, Dec 2: "Then S2b's glyph rail, mode fold and menus-by-door go on top"; and the 3:22 pm yes: "the chosen template takes ink with the orange underline in the day room").
//   G1-G4  the glyph sheet: generated from the registry (no drift), every place wears the Wrizors' glyph, the mask draws that glyph's own paths, no glyph is orange.
//   W1     the words stay for a screen reader: a mode or tab's word is shrunk, never display:none; nothing grows it on hover or focus; a pop-up names it (Dec 4; nomad-tabtip-live.mjs shows it in a browser).
//   H1-H3  "Here": the rail folds into the cairn bottom left; the rail is hidden only while the cairn is really there; the cairn presses, takes keyboard focus and says its state.
//   M1     the modes fold into the one she is in, bottom right; focus inside opens them.
//   E1b    (E1 parked, N1c: foldAll(true)) Esc folds both away, in the one key listener, which still returns at once for every key she writes with.
//   N1     the menus have no box: they stand on the ground's own colour.
//   T1     the chosen template in the day room is ink with the orange underline, never orange text.
//   MUT    mutants each turn their own line red.
// What is NOT here, and is said in the report: the menus placed beside their door with the thin sand line.
// Run: node apps/desktop/scripts/harness/nomad-s2b.mjs  ->  "NOMAD-S2B VERIFY: PASS (n checks)" or "NOMAD-S2B VERIFY: FAIL (x of n)".
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass }); console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`); };
const read = (p) => { try { return fs.readFileSync(path.join(SRC, p), 'utf8').replace(/\r\n?/g, '\n'); } catch { return null; } };
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { transform } = createRequire(require.resolve('vite'))('esbuild');
const loadTs = async (src) => { const out = await transform(src, { loader: 'ts', format: 'esm' }); return import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64')); };
const SCOPE = ":root[data-nomad][data-theme='nomad']";
function parseRules(text) {
  const out = []; const s = (text ?? '').replace(/\/\*[\s\S]*?\*\//g, '');
  const walk = (t) => { let i = 0; while (i < t.length) { const open = t.indexOf('{', i); if (open < 0) break; const head = t.slice(i, open).trim(); let depth = 1, j = open + 1; let q = null; while (j < t.length && depth) { const ch = t[j]; if (q) { if (ch === q) q = null; } else if (ch === '"' || ch === "'") q = ch; else if (ch === '{') depth++; else if (ch === '}') depth--; j++; } const body = t.slice(open + 1, j - 1); if (head.startsWith('@media')) walk(body); else if (!head.startsWith('@')) out.push({ sel: head, body }); i = j; } };
  walk(s); return out;
}
const splitList = (sel) => { const out = []; let d = 0, c = ''; for (const ch of sel) { if (ch === '(' || ch === '[') d++; if (ch === ')' || ch === ']') d--; if (ch === ',' && d === 0) { out.push(c.trim()); c = ''; } else c += ch; } out.push(c.trim()); return out.filter(Boolean); };
const has = (css, selPart, bodyRe) => parseRules(css).some((r) => splitList(r.sel).some((s) => s.startsWith(SCOPE) && s.includes(selPart)) && bodyRe.test(r.body));

// ================= G: THE GLYPH SHEET =================
// the Wrizors' map, place by place (nomad-glyph-map.md, Dec 1): the element -> the glyph it must wear
const PLACES = [
  ["data-category='reorg-docs'", 'Words'], ["data-category='reorg-projects'", 'Bind'], ["data-category='plan'", 'Arrange'], ["data-category='journal'", 'Remember'], ["data-category='reorg-unfiled'", 'Rest'], ["data-category='trash'", 'Trash'],
  ["data-category='theme'", 'Vibe'], ["data-category='settings'", 'Adjust'],
  ["data-mode-key='freewrite'", 'Wander'], ["data-mode-key='draft'", 'Trek'], ["data-mode-key='revise'", 'Reflect'], ["data-mode-key='workshop'", 'Commune'], ["data-mode-key='publish'", 'Share'], ['[data-page-plan-door]', 'Arrange'],
  // PARKED 2026-12-18 (TRUST, Notes slice 3 small tip; Fable, Dec 17, 5:25 pm item 3: Nomad's middle tab is Notes and wears its word, no glyph, since the final set has none; Nick, Dec 16). The line as it stood, verbatim; live successor below:
  //> ['#wz-sliver-tab-text', 'Text'], ['#wz-sliver-tab-ink', 'Ink'], ['#wz-sliver-tab-parts', 'Split'], ['#wz-tutor-tab-plan', 'Chart'], ['#wz-tutor-tab-links', 'Spring'], ['#wz-tutor-tab-tutor', 'Feedback'], ['#wz-tutor-tab-export', 'Share'],
  ['#wz-sliver-tab-text', 'Text'], ['#wz-sliver-tab-ink', 'Ink'], ['#wz-sliver-tab-parts', 'Split'], ['#wz-tutor-tab-plan', 'Chart'], ['#wz-tutor-tab-tutor', 'Feedback'], ['#wz-tutor-tab-export', 'Share'],
];
const PLACES_DEC16 = [
  ["data-category='reorg-docs'", '20-pages'], ["data-category='reorg-projects'", '19-projects'], ["data-category='plan'", '17-boards'], ["data-category='journal'", '21-journal'], ["data-category='trash'", '23-trash'],
  ["data-category='theme'", '24-themes'], ["data-category='settings'", '25-settings'], ["data-category='reorg-unfiled'", '22-shelf'],
  ["data-mode-key='freewrite'", '12-free-write'], ["data-mode-key='draft'", '13-draft'], ["data-mode-key='revise'", '14-revise'], ["data-mode-key='workshop'", '15-workshop'], ["data-mode-key='publish'", '16-publish'], ['[data-page-plan-door]', '17-boards'],
  // PARKED 2026-12-18 (TRUST, Notes slice 3 small tip; Fable, Dec 17, 5:25 pm item 3: Nomad's middle tab is Notes and wears its word, no glyph, since the final set has none; Nick, Dec 16). The line as it stood, verbatim; live successor below:
  //> ['#wz-sliver-tab-text', '02-text'], ['#wz-sliver-tab-ink', '27-ink'], ['#wz-sliver-tab-parts', '28-sections'], ['#wz-tutor-tab-plan', '29-the-plan'], ['#wz-tutor-tab-links', '30-sources'], ['#wz-tutor-tab-tutor', '03-feedback'], ['#wz-tutor-tab-export', '16-publish'],
  ['#wz-sliver-tab-text', '02-text'], ['#wz-sliver-tab-ink', '27-ink'], ['#wz-sliver-tab-parts', '28-sections'], ['#wz-tutor-tab-plan', '29-the-plan'], ['#wz-tutor-tab-tutor', '03-feedback'], ['#wz-tutor-tab-export', '16-publish'],
];
const sheet = read('styles/nomad-glyphs.css');
const registry = read('nomad/glyphs.ts');
ok('G0 premise: styles/nomad-glyphs.css exists', sheet !== null);
const maskFor = (css, part) => { for (const r of parseRules(css)) { if (!splitList(r.sel).some((s) => s.startsWith(SCOPE) && s.includes(part) && s.endsWith('::before'))) continue; const m = /mask:url\("data:image\/svg\+xml,([^"]+)"\)/.exec(r.body); if (m) return decodeURIComponent(m[1]); } return null; };
if (sheet !== null && registry !== null) {
  let printed = null;
  try { printed = execFileSync(process.execPath, [path.join(DESKTOP, 'scripts', 'nomad-glyph-css.mjs')], { encoding: 'utf8', maxBuffer: 1 << 26 }).replace(/\r\n?/g, '\n'); } catch { printed = null; }
  ok('G1 the sheet is exactly what scripts/nomad-glyph-css.mjs prints from the registry (no drift)', printed !== null && printed === sheet);
  const { FINAL } = await loadTs(registry);
  // PARKED (Dec 16, NOMAD; Fable's 12:49 am: Nick's final glyph set replaces the Wrizors' drawings), verbatim:
  // const draws = (css) => PLACES.filter(([part, name]) => { const g = GLYPHS.find((x) => x.name === name); const svg = maskFor(css, part); return !(g && svg && g.paths.every((d) => svg.includes(`d="${d}"`)) && g.dashed.every((d) => svg.includes(`d="${d}"`))); });
  // const wrong = draws(sheet);
  // ok('G2 every place wears the Wrizors\' glyph, drawn from that glyph\'s own paths (rail, foot, modes, Boards, menu tabs)', wrong.length === 0, wrong.slice(0, 4).map(([p, n]) => `${p} wants ${n}`).join(' | '));
  // const words = GLYPHS.find((x) => x.name === 'Words'), bind = GLYPHS.find((x) => x.name === 'Bind');
  // ok('MUT1 Pages wearing Projects\' glyph turns G2 red', !!words && !!bind && draws(sheet.split(encodeURIComponent(`d="${words.paths[0]}"`)).join(encodeURIComponent(`d="${bind.paths[0]}"`))).length > 0);
  const draws = (css) => PLACES_DEC16.filter(([part, slug]) => { const svg = maskFor(css, part); return !(FINAL[slug] && svg && svg.includes(FINAL[slug])); });
  const wrong = draws(sheet);
  ok('G2 (successor, Dec 16) every place wears its glyph from the final set, drawn from that glyph\'s own file, the Shelf\'s door with them', wrong.length === 0, wrong.slice(0, 4).map(([p, n]) => `${p} wants ${n}`).join(' | '));
  ok('MUT1 (successor, Dec 16) Pages wearing Projects\' glyph turns G2 red', !!FINAL['20-pages'] && !!FINAL['19-projects'] && draws(sheet.split(encodeURIComponent(FINAL['20-pages'])).join(encodeURIComponent(FINAL['19-projects']))).length > 0);
  // PARKED, NOT DELETED (round 2, N1c: the glyph is orange when it is current, by Nick's note B ("when they click, the glyph turns orange too")). G3b keeps its test: each glyph is painted in currentColor, so it takes its host's colour and turns orange only with its host:
//>  ok('G3 no glyph is orange: each is painted in currentColor', parseRules(sheet).filter((r) => /mask:/.test(r.body)).every((r) => /background(-color)?:currentColor/.test(r.body)) && !/#ff9800|var\(--brass\)|var\(--choice\)/i.test(sheet));
  ok('G3b each glyph is painted in currentColor, so it is orange only when its host is (current, by round 2) [N1c successor]', parseRules(sheet).filter((r) => /mask:/.test(r.body)).every((r) => /background(-color)?:currentColor/.test(r.body)) && !/#ff9800|var\(--brass\)|var\(--choice\)/i.test(sheet));
  ok('G4 every rule of the glyph sheet sits under Nomad\'s scope', parseRules(sheet).length > 20 && parseRules(sheet).every((r) => splitList(r.sel).every((s) => s.startsWith(SCOPE))));
  const shrunk = ["data-mode-key", 'wz-drawer-tab'].every((p) => has(sheet, p, /font-size\s*:\s*0\b/));
  const never = !parseRules(sheet).some((r) => /desk-mode-tab|wz-drawer-tab/.test(r.sel) && !/>\s*svg/.test(r.sel) && /display\s*:\s*none/.test(r.body));
  // PARKED (Dec 4, Fable 9:17 pm: "Nomad's mode and menu tabs growing a word on hover: yes, the rail's pop-up instead"), verbatim:
  //   const shows = parseRules(sheet).some((r) => /(:hover|:focus-visible)/.test(r.sel) && /desk-mode-tab|data-mode-key/.test(r.sel) && /font-size\s*:\s*1\dpx/.test(r.body));
  //   ok('W1 a mode or tab keeps its word for a screen reader (shrunk, never removed) and shows it on hover or keyboard focus', shrunk && never && shows);
  const grows = (s) => parseRules(s).some((r) => /desk-mode-tab|data-mode-key|wz-drawer-tab|wz-sliver-tab|wz-tutor-tab|page-plan-door/.test(r.sel) && /(:hover|:focus)/.test(r.sel) && /font-size\s*:\s*[1-9]/.test(r.body));
  const tipSrc = (read('nomad/tabTip.ts') ?? '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const wired = /initTabTip\(\)/.test(read('nomad/mount.tsx') ?? '') && /data-nomad-tip/.test(read('nomad/folds.ts') ?? '') && /TIP_NAMED\s*=\s*'[^']*\.desk-mode-tab\[data-mode-key\][^']*\.page-plan-door\[data-page-plan-door\][^']*\.wz-drawer-tab/.test(tipSrc) && !/['"]key(down|up|press)['"]/.test(tipSrc);
  ok('W1 a mode or tab keeps its word for a screen reader (shrunk, never removed), nothing grows it on hover or focus, and a pop-up names it instead (brought in by mount.tsx, put away with the folds on Esc, no key listener of its own)', shrunk && never && !grows(sheet) && wired);
  ok('MUT1b a word grown back on hover turns W1 red', grows(sheet + `\n${SCOPE} .desk-mode-tab[data-mode-key='draft']:hover{ font-size:11px !important; }`));
} else for (const n of ['G1', 'G2', 'MUT1', 'G3', 'G4', 'W1', 'MUT1b']) ok(`${n} (needs the glyph sheet)`, false);

// F: found by the first S2b frames (Dec 2): the Boards switch still showed its word (the ported top bar's rule outranked the sheet), her place stayed a grey "SH" tile, and the current mode's line was not orange.
ok('F1 the shrunk word beats the ported top bar\'s own type (the Boards switch showed its word)', !!sheet && has(sheet, '.page-plan-door[data-page-plan-door]', /font-size\s*:\s*0 !important/));
ok('F2 her place at the head of the rail is the cairn: the initials tile is not drawn', !!sheet && has(sheet, '.wz-reorg-where-item > :not(.wz-strip-label)', /display\s*:\s*none/) && has(sheet, '.wz-reorg-where-item::before', /mask/));
// PARKED, NOT DELETED (round 2, N1c: the mode she is in is an orange glyph in a lit circle, not an underline):
//> { const c = read('styles/nomad-v1.css'); ok('F3 the mode she is in carries the orange underline (with the ink keyline by day)', !!c && has(c, ".desk-mode-tab[aria-selected='true']::after", /var\(--brass\)/) && has(c, ".desk-mode-tab[aria-selected='true']::after", /--nomad-choice-keyline/)); }
{ const c = read('styles/nomad-v1.css'); const bare = c ? c.replace(/\/\*[\s\S]*?\*\//g, '') : ''; ok('F3b the mode she is in is an orange glyph in a lit circle, and no underline is drawn under it [N1c successor]', !!c && has(bare, ".desk-mode-strip > .desk-mode-tab[aria-selected='true']", /color:var\(--nomad-act\)/) && has(bare, ".desk-mode-strip > .desk-mode-tab[aria-selected='true']::after", /opacity:1/) && !/desk-mode-tab\[aria-selected='true'\]::after\{[^}]*var\(--brass\)/.test(bare)); }

// ================= H, M, N, T: THE FOLDS =================
const css = read('styles/nomad-v1.css');
const sign = read('nomad/HereSign.tsx');
const mount = read('nomad/mount.tsx');
const hidesRail = (c) => has(c, '[data-nomad-folds] .wz-reorg-rail', /visibility\s*:\s*hidden/) && has(c, "[data-nomad-here='open'] .wz-reorg-rail", /visibility\s*:\s*visible/);
ok('H1 the rail folds away, and opens under [data-nomad-here=open] (or while it holds the focus)', !!css && hidesRail(css) && has(css, '.wz-reorg-rail:focus-within', /visibility\s*:\s*visible/));
ok('H2 the rail is hidden ONLY while the cairn is really on the page (data-nomad-folds is set by the sign itself, and taken off with it)', !!css && !parseRules(css).some((r) => splitList(r.sel).some((s) => /\.wz-reorg-rail$/.test(s) && !s.includes('[data-nomad-folds]')) && /visibility\s*:\s*hidden/.test(r.body)) && !!sign && /setAttribute\('data-nomad-folds'/.test(sign) && /removeAttribute\('data-nomad-folds'/.test(sign));
// PARKED (Dec 16, NOMAD; the cairn draws "Where you are" from Nick's final set): the line below read /glyphByName\('Here'\)/.test(sign) where it now reads /FINAL\['18-where-you-are'\]/.test(sign); nothing else of it changed.
ok('H3 (successor, Dec 16) the cairn is a button bottom left that says its state and its place, and opens on a press, a keyboard focus or a held press', !!sign && /className="nomad-here"/.test(sign) && /aria-expanded=\{open\}/.test(sign) && /aria-label=\{/.test(sign) && /onClick=/.test(sign) && /onFocus=/.test(sign) && /onContextMenu=/.test(sign) && /FINAL\['18-where-you-are'\]/.test(sign) && !!css && has(css, '.nomad-here', /left\s*:/) && has(css, '.nomad-here', /bottom\s*:/) && !!mount && /<HereSign/.test(mount));
const foldsModes = (c) => has(c, '[data-nomad-folds] .desk-mode-strip', /position\s*:\s*fixed/) && has(c, "[aria-selected='false']", /display\s*:\s*none/) && has(c, '.desk-mode-strip:focus-within', /display\s*:\s*inline-flex/);
ok('M1 the modes fold into the one she is in, bottom right; focus among them opens them all', !!css && foldsModes(css) && has(css, '[data-nomad-folds] .desk-mode-strip', /right\s*:/) && has(css, '[data-nomad-folds] .desk-mode-strip', /bottom\s*:/));
// M2: found by the frames: the strip blew out to the LEFT of the pressed mode, so the pointer came to rest on Boards - a second press would have left her page. The mode she is in stays where she pressed it.
ok('M2 the mode she is in stays under the pointer when the others blow out (it holds the bottom-right place)', !!css && has(css, ".desk-mode-strip > .desk-mode-tab[aria-selected='true']", /(^|;)\s*order\s*:\s*10/));
const keys = (read('nomad/keys.ts') ?? '').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
const handler = /function onKey\([^)]*\)[^{]*\{([\s\S]*?)\n\}/.exec(keys);
// PARKED, NOT DELETED (N1c: Esc calls foldAll(true), so it alone shuts the modes' column under the pointer, nomad/folds.ts). The former, verbatim:
//> ok('E1 Esc folds them away in the one key listener, which still returns at once for every key she writes with', !!handler && /^\s*if \(e\.key !== 'Escape' && !\(e\.ctrlKey \|\| e\.metaKey\)\) return;/.test(handler[1]) && /foldAll\(\)/.test(handler[1]) && (keys.match(/addEventListener\(\s*'keydown'/g) ?? []).length === 1);
ok('E1b Esc folds them away in the one key listener, which still returns at once for every key she writes with', !!handler && /^\s*if \(e\.key !== 'Escape' && !\(e\.ctrlKey \|\| e\.metaKey\)\) return;/.test(handler[1]) && /foldAll\((true)?\)/.test(handler[1]) && (keys.match(/addEventListener\(\s*'keydown'/g) ?? []).length === 1);
ok('N1 the Front and Back menus have no box: they stand on the ground\'s own colour', !!css && has(css, '.wz-sliver-panel', /background\s*:\s*var\(--ink-950\)/) && has(css, '.wz-tutor-panel', /background\s*:\s*var\(--ink-950\)/));
const tmpl = (c) => has(c, "[data-nomad-room='light'] .wz-template-row[aria-pressed='true']", /color\s*:\s*var\(--ink-on-paper\)/) && has(c, ".wz-template-row[aria-pressed='true']::after", /var\(--brass\)/);
ok('T1 the chosen template in the day room is ink with the orange underline, never orange text', !!css && tmpl(css));
if (css) {
  ok('MUT2 a rail that never opens turns H1 red', hidesRail(css) && !hidesRail(css.replace(/visibility\s*:\s*visible/g, 'visibility:hidden')));
  ok('MUT3 modes left unfolded turn M1 red', foldsModes(css) && !foldsModes(css.replace(/\[aria-selected='false'\]/g, "[aria-selected='x']")));
  ok('MUT4 a template left orange turns T1 red', tmpl(css) && !tmpl(css.replace(/color\s*:\s*var\(--ink-on-paper\)/g, 'color:var(--choice)')));
} else for (const n of ['MUT2', 'MUT3', 'MUT4']) ok(`${n} (needs the stylesheet)`, false);

const failed = results.filter((r) => !r.pass);
console.log(failed.length ? `NOMAD-S2B VERIFY: FAIL (${failed.length} of ${results.length})` : `NOMAD-S2B VERIFY: PASS (${results.length} checks)`);
process.exit(failed.length ? 1 : 0);
