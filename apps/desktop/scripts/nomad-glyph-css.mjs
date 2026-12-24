#!/usr/bin/env node
// nomad-glyph-css.mjs - NOMAD'S GLYPHS ON THE REORG'S OWN BUTTONS (S2b; Fable's brief S2: "one file that feeds the rail, the modes, the menus and the splash"; "Glyphs replace the words on screen: a
// word shows on hover, keyboard focus or long-press. Screen readers always hear the full name").
// READS   src/nomad/glyphs.ts (FINAL: Nick's Dec 16 set) and the tables below (which element wears which, by the set's README).
// WRITES  src/styles/nomad-glyphs.css with --write; with --stdout (no flag) prints it. nomad-s2b.mjs G1 fails when the committed sheet is not what this prints.
// HOW     each glyph is a CSS MASK of its own paths, painted in currentColor, on the element's ::before: no shared component is edited and no glyph can be orange. The sand wobble is drawn INSIDE the
//         mask's SVG (a CSS filter would run before the mask and distort a plain square). On the rail the old icon is hidden and the word stays beside or under the glyph, so the "Rail names" switch
//         (reorg/railNames.ts) works in Nomad as it does elsewhere. On the mode strip and the menu tabs the word is shrunk to nothing, never removed (screen readers read it); nothing grows it back.
//         Its name comes out in a small pop-up on hover and keyboard focus instead (src/nomad/tabTip.ts; Fable, Dec 4).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..');
const SCOPE = ":root[data-nomad][data-theme='nomad']";

const RAIL = [
  [".wz-reorg-doors > .wz-strip-item[data-category='reorg-docs']", '20-pages'], [".wz-reorg-doors > .wz-strip-item[data-category='reorg-projects']", '19-projects'], [".wz-reorg-doors > .wz-strip-item[data-category='plan']", '17-boards'],
  [".wz-reorg-doors > .wz-strip-item[data-category='journal']", '21-journal'], [".wz-reorg-doors > .wz-strip-item[data-category='reorg-unfiled']", '22-shelf'],
  // PARKED, NOT DELETED (L99, Fable, Dec 20, 1:46 pm: the Trash stands at the rail's foot since Nick's foot of Dec 15, so this matched nothing and another theme's bin showed), verbatim:
  //> [".wz-reorg-doors > .wz-strip-item[data-category='trash']", '23-trash'],
  [".wz-strip-foot .wz-strip-item[data-category='trash']", '23-trash'],
  [".wz-strip-foot .wz-strip-item[data-category='theme']", '24-themes'], [".wz-strip-foot .wz-strip-item[data-category='settings']", '25-settings'],
];
const TABS = [
  [".desk-mode-tab[data-mode-key='freewrite']", '12-free-write'], [".desk-mode-tab[data-mode-key='draft']", '13-draft'], [".desk-mode-tab[data-mode-key='revise']", '14-revise'], [".desk-mode-tab[data-mode-key='workshop']", '15-workshop'],
  [".desk-mode-tab[data-mode-key='publish']", '16-publish'], ['.page-plan-door[data-page-plan-door]', '17-boards'],
  ['.wz-drawer-tab#wz-sliver-tab-text', '02-text'], ['.wz-drawer-tab#wz-sliver-tab-ink', '27-ink'], ['.wz-drawer-tab#wz-sliver-tab-parts', '28-sections'],
  ['.wz-drawer-tab#wz-tutor-tab-plan', '29-the-plan'], // NOTES slice 3 (Fable, Dec 17, 5:25 pm; Nick, Dec 16: a place with no glyph of his stays a word): the middle tab is Notes and wears its word, so the Sources glyph is not drawn on it. The entry as it stood: ['.wz-drawer-tab#wz-tutor-tab-links', '30-sources'],
  ['.wz-drawer-tab#wz-tutor-tab-tutor', '03-feedback'], ['.wz-drawer-tab#wz-tutor-tab-export', '16-publish'],
];

async function glyphs() {
  const require = createRequire(path.join(DESKTOP, 'package.json'));
  const { transform } = createRequire(require.resolve('vite'))('esbuild');
  const out = await transform(fs.readFileSync(path.join(DESKTOP, 'src', 'nomad', 'glyphs.ts'), 'utf8'), { loader: 'ts', format: 'esm' });
  return import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));
}
/** A glyph of the final set as a self-contained SVG: its file's own root and its file's own drawing. No filter. */
const finalSvg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="butt" stroke-linejoin="miter">${inner}</svg>`;
/** An older glyph as a self-contained SVG: v3's own strokes (24 box, 1.7, round), its dashed paths fainter, the sand wobble inside. */
function svg(g) {
  const p = (d, extra = '') => `<path d="${d}"${extra}/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><filter id="s"><feTurbulence type="fractalNoise" baseFrequency="0.014 0.026" numOctaves="2" seed="11"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter><g filter="url(#s)" fill="none" stroke="#000" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${g.paths.map((d) => p(d)).join('')}${g.dashed.map((d) => p(d, ' stroke-opacity=".42"')).join('')}</g></svg>`;
}

export async function generate() {
  const { GLYPHS: all, FINAL } = await glyphs();
  const by = (n) => { const g = all.find((x) => x.name === n); if (!g) throw new Error(`no glyph ${n}`); return g; };
  const mask = (n) => { const url = `url("data:image/svg+xml,${encodeURIComponent(FINAL[n] ? finalSvg(FINAL[n]) : svg(by(n)))}")`; return `-webkit-mask:${url} center / contain no-repeat; mask:${url}; mask-size:contain; mask-position:center; mask-repeat:no-repeat`; };
  const box = (size) => `content:''; display:inline-block; flex:0 0 auto; width:${size}px; height:${size}px; background:currentColor`;
  const lines = [`/* NOMAD'S GLYPHS, GENERATED. Do not edit: scripts/nomad-glyph-css.mjs writes this file from src/nomad/glyphs.ts, and nomad-s2b.mjs G1 fails if it drifts. */`];
  lines.push('/* ---- the rail and its foot: the glyph in place of the old icon; the word stays (the Rail names switch hides it as in every theme) ---- */');
  for (const [sel, name] of RAIL) {
    const at = `${SCOPE} .wz-reorg-rail ${sel} > .wz-strip-glyph`;
    lines.push(`${at} > *{ display:none; }`);
    lines.push(`${at}::before{ ${box(FINAL[name] ? 20 : 24)}; ${mask(name)}; }`);
  }
  lines.push('/* ---- her place, at the head of the rail: Where you are ---- */');
  lines.push(`${SCOPE} .wz-reorg-rail .wz-reorg-where-item > :not(.wz-strip-label):not(.wz-strip-readout){ display:none; }`);
  lines.push(`${SCOPE} .wz-reorg-rail .wz-reorg-where-item::before{ ${box(20)}; ${mask('18-where-you-are')}; }`);
  lines.push('/* ---- the modes, the Boards switch and the menu tabs: glyphs only; the word is shrunk, never removed; a pop-up names it (nomad/tabTip.ts) ---- */');
  // only the places in the table lose their word: a tab with no glyph must never go blank
  lines.push(`${TABS.map(([sel]) => `${SCOPE} ${sel}`).join(', ')}{ font-size:0 !important; display:inline-flex; align-items:center; justify-content:center; gap:7px; min-width:34px; min-height:34px; letter-spacing:.14em; }`);
  lines.push(`${SCOPE} .page-plan-door[data-page-plan-door] > *{ display:none; }`);
  for (const [sel, name] of TABS) lines.push(`${SCOPE} ${sel}::before{ ${box(20)}; ${mask(name)}; }`);
  lines.push('/* ---- Search in the top bar ---- */');
  lines.push(`${SCOPE} .reorg-top-search > *{ display:none; }`);
  lines.push(`${SCOPE} .reorg-top-search::before{ ${box(20)}; ${mask('optional-search')}; }`);
  lines.push('/* ---- the Board: the Grafts knob (S5 part 3); its place and colour are nomad-board.css ---- */');
  lines.push(`${SCOPE} .board-graft-knob > *{ display:none; }`);
  lines.push(`${SCOPE} .board-graft-knob::before{ ${box(20)}; ${mask('39-grafts')}; }`);
  lines.push('/* ---- in front of a word: the Front\'s rows, Presets, the Session\'s two rows, the New Page heading. The word stays. ---- */');
  for (const [sel, name] of [
    ['.wz-sliver-type > .wz-sliver-h', '31-typeface'], ['.wz-sliver-section:has(> .wz-sliver-fieldset) > .wz-sliver-h', '32-format'], ['#wz-page-kind-label', '33-page-kind'], ['.wz-sliver-templates > .wz-sliver-h', '40-templates'],
    ['.wz-foot-settings-block:not(:has([data-tracker-switch])) > h4', '34-typewriter'], ['.wz-foot-settings-block:has([data-tracker-switch]) > h4', '35-progress'],
    ["[data-session-row='progress'] .wz-reorg-default-label", '35-progress'], ["[data-session-row='timer'] .wz-reorg-default-label", '36-timer'], ['[data-new-doors] > .wz-reorg-group-head', '37-new-page'],
  ]) lines.push(`${SCOPE} ${sel}::before{ ${box(20)}; vertical-align:middle; margin-right:6px; ${mask(name)}; }`);
  lines.push('/* ---- in place of a drawing of the app\'s: the Progress switch, the plus on New Page ---- */');
  lines.push(`${SCOPE} .wz-sliver-mode-btn[data-mode-toggle='progress'] > *{ display:none; }`);
  lines.push(`${SCOPE} .wz-sliver-mode-btn[data-mode-toggle='progress']::before{ ${box(20)}; ${mask('35-progress')}; }`);
  lines.push(`${SCOPE} .wz-reorg-new[data-new='doc'] > span[aria-hidden]{ display:inline-flex; font-size:0; }`);
  lines.push(`${SCOPE} .wz-reorg-new[data-new='doc'] > span[aria-hidden]::before{ ${box(20)}; ${mask('37-new-page')}; }`);
  lines.push('/* ---- at the head of her pinned projects (drawn only when she has one) ---- */');
  lines.push(`${SCOPE} .wz-reorg-pins::before{ ${box(20)}; display:block; margin:0 auto 6px; ${mask('26-pins')}; }`);
  lines.push('/* ---- the World room (nomad-world.css): back to her Pages is a glyph in the corner, its word in a pop-up; Draw keeps its word ---- */');
  lines.push(`${SCOPE} .wz-world-pages{ font-size:0 !important; }`);
  lines.push(`${SCOPE} .wz-world-pages::before{ ${box(20)}; ${mask('20-pages')}; }`);
  lines.push(`${SCOPE} .wz-world-draw::before{ ${box(20)}; ${mask('27-ink')}; }`);
  // MENUS ON THE PAGE (round 2, D; picture 05a): each handle on the page's edge wears its menu's first tab (Front: Text; Back: The Plan); the arrow goes; the size and place are nomad-v1.css
  lines.push('/* ---- Menus on the Page (Customize Nomad): the page\'s two handles wear their menus\' first glyphs ---- */');
  lines.push(`${SCOPE}[data-nomad-on-page] :is(.wz-sliver-grip, .wz-tutor-grip) > *{ display:none; }`);
  lines.push(`${SCOPE}[data-nomad-on-page] .wz-sliver-grip::before{ ${box(20)}; ${mask('02-text')}; }`);
  lines.push(`${SCOPE}[data-nomad-on-page] .wz-tutor-grip::before{ ${box(20)}; ${mask('29-the-plan')}; }`);
  // MENUS LAID OUT AS IN ARBOR AND MACHINA (round 2, D; picture 05b): the Front's folds that wear one of his glyphs (above) show the glyph alone, where Machina has its word; the word is shrunk, never removed
  lines.push('/* ---- Menus Laid Out as in Arbor and Machina (Customize Nomad): a fold with his glyph shows the glyph where Machina has its word ---- */');
  // THE FLOATING MENU'S PARTS ROW (N2 mend B; picture 04a; components/Sliver.tsx): each part of the tab wears the glyph its fold's heading wears
  lines.push('/* ---- the floating menu\'s parts row (N2 mend B): each part wears its fold\'s glyph ---- */');
  for (const [part, name] of [['font', '31-typeface'], ['format', '32-format'], ['kind', '33-page-kind'], ['presets', '40-templates']]) lines.push(`${SCOPE} .nomad-part[data-part='${part}']::before{ ${box(20)}; ${mask(name)}; }`);
  lines.push(`${SCOPE}[data-nomad-laid-out] :is(.wz-sliver-type > .wz-sliver-h, .wz-sliver-section:has(> .wz-sliver-fieldset) > .wz-sliver-h, #wz-page-kind-label, .wz-sliver-templates > .wz-sliver-h, .wz-foot-settings-block:not(:has([data-tracker-switch])) > h4, .wz-foot-settings-block:has([data-tracker-switch]) > h4){ font-size:0 !important; letter-spacing:0; }`);
  return lines.join('\n') + '\n';
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = await generate();
  if (process.argv.includes('--write')) { fs.writeFileSync(path.join(DESKTOP, 'src', 'styles', 'nomad-glyphs.css'), out); console.log(`wrote nomad-glyphs.css: ${out.length} bytes`); }
  else process.stdout.write(out);
}
