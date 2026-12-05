#!/usr/bin/env node
// nomad-glyph-css.mjs - NOMAD'S GLYPHS ON THE REORG'S OWN BUTTONS (S2b; Fable's brief S2: "one file that feeds the rail, the modes, the menus and the splash"; "Glyphs replace the words on screen: a
// word shows on hover, keyboard focus or long-press. Screen readers always hear the full name").
// READS   src/nomad/glyphs.ts (the registry: Fable's v3 glyphs and the Wrizors' six) and the table below (which element wears which, the Wrizors' map).
// WRITES  src/styles/nomad-glyphs.css with --write; with --stdout (no flag) prints it. nomad-s2b.mjs G1 fails when the committed sheet is not what this prints.
// HOW     each glyph is a CSS MASK of its own paths, painted in currentColor, on the element's ::before: no shared component is edited and no glyph can be orange. The sand wobble is drawn INSIDE the
//         mask's SVG (a CSS filter would run before the mask and distort a plain square). On the rail the old icon is hidden and the word stays beside or under the glyph, so the "Rail names" switch
//         (reorg/railNames.ts) works in Nomad as it does elsewhere. On the mode strip and the menu tabs the word is shrunk to nothing, never removed (screen readers read it), and returns on hover or
//         keyboard focus.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..');
const SCOPE = ":root[data-nomad][data-theme='nomad']";

const RAIL = [
  [".wz-reorg-doors > .wz-strip-item[data-category='reorg-docs']", 'Words'], [".wz-reorg-doors > .wz-strip-item[data-category='reorg-projects']", 'Bind'], [".wz-reorg-doors > .wz-strip-item[data-category='plan']", 'Arrange'],
  [".wz-reorg-doors > .wz-strip-item[data-category='journal']", 'Remember'], [".wz-reorg-doors > .wz-strip-item[data-category='reorg-unfiled']", 'Rest'], [".wz-reorg-doors > .wz-strip-item[data-category='trash']", 'Trash'],
  [".wz-strip-foot .wz-strip-item[data-category='theme']", 'Vibe'], [".wz-strip-foot .wz-strip-item[data-category='settings']", 'Adjust'],
];
const TABS = [
  [".desk-mode-tab[data-mode-key='freewrite']", 'Wander'], [".desk-mode-tab[data-mode-key='draft']", 'Trek'], [".desk-mode-tab[data-mode-key='revise']", 'Reflect'], [".desk-mode-tab[data-mode-key='workshop']", 'Commune'],
  [".desk-mode-tab[data-mode-key='publish']", 'Share'], ['.page-plan-door[data-page-plan-door]', 'Arrange'],
  ['.wz-drawer-tab#wz-sliver-tab-text', 'Text'], ['.wz-drawer-tab#wz-sliver-tab-ink', 'Ink'], ['.wz-drawer-tab#wz-sliver-tab-parts', 'Split'],
  ['.wz-drawer-tab#wz-tutor-tab-plan', 'Chart'], ['.wz-drawer-tab#wz-tutor-tab-links', 'Spring'], ['.wz-drawer-tab#wz-tutor-tab-tutor', 'Feedback'], ['.wz-drawer-tab#wz-tutor-tab-export', 'Share'],
];

async function glyphs() {
  const require = createRequire(path.join(DESKTOP, 'package.json'));
  const { transform } = createRequire(require.resolve('vite'))('esbuild');
  const out = await transform(fs.readFileSync(path.join(DESKTOP, 'src', 'nomad', 'glyphs.ts'), 'utf8'), { loader: 'ts', format: 'esm' });
  return (await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'))).GLYPHS;
}
/** The glyph as a self-contained SVG: v3's own strokes (24 box, 1.7, round), its dashed paths fainter, the sand wobble inside. */
function svg(g) {
  const p = (d, extra = '') => `<path d="${d}"${extra}/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><filter id="s"><feTurbulence type="fractalNoise" baseFrequency="0.014 0.026" numOctaves="2" seed="11"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter><g filter="url(#s)" fill="none" stroke="#000" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${g.paths.map((d) => p(d)).join('')}${g.dashed.map((d) => p(d, ' stroke-opacity=".42"')).join('')}</g></svg>`;
}

export async function generate() {
  const all = await glyphs();
  const by = (n) => { const g = all.find((x) => x.name === n); if (!g) throw new Error(`no glyph ${n}`); return g; };
  const mask = (n) => { const url = `url("data:image/svg+xml,${encodeURIComponent(svg(by(n)))}")`; return `-webkit-mask:${url} center / contain no-repeat; mask:${url}; mask-size:contain; mask-position:center; mask-repeat:no-repeat`; };
  const box = (size) => `content:''; display:inline-block; flex:0 0 auto; width:${size}px; height:${size}px; background:currentColor`;
  const lines = [`/* NOMAD'S GLYPHS, GENERATED. Do not edit: scripts/nomad-glyph-css.mjs writes this file from src/nomad/glyphs.ts, and nomad-s2b.mjs G1 fails if it drifts. */`];
  lines.push('/* ---- the rail and its foot: the glyph in place of the old icon; the word stays (the Rail names switch hides it as in every theme) ---- */');
  for (const [sel, name] of RAIL) {
    const at = `${SCOPE} .wz-reorg-rail ${sel} > .wz-strip-glyph`;
    lines.push(`${at} > *{ display:none; }`);
    lines.push(`${at}::before{ ${box(24)}; ${mask(name)}; }`);
  }
  lines.push('/* ---- her place, at the head of the rail: the cairn ---- */');
  lines.push(`${SCOPE} .wz-reorg-rail .wz-reorg-where-item > :not(.wz-strip-label):not(.wz-strip-readout){ display:none; }`);
  lines.push(`${SCOPE} .wz-reorg-rail .wz-reorg-where-item::before{ ${box(24)}; ${mask('Here')}; }`);
  lines.push('/* ---- the modes, the Boards switch and the menu tabs: glyphs only; the word is shrunk, never removed, and returns on hover or keyboard focus ---- */');
  // only the places in the table lose their word: a tab with no glyph must never go blank
  lines.push(`${TABS.map(([sel]) => `${SCOPE} ${sel}`).join(', ')}{ font-size:0 !important; display:inline-flex; align-items:center; justify-content:center; gap:7px; min-width:34px; min-height:34px; letter-spacing:.14em; }`);
  lines.push(`${SCOPE} .page-plan-door[data-page-plan-door] > *{ display:none; }`);
  for (const [sel, name] of TABS) lines.push(`${SCOPE} ${sel}::before{ ${box(22)}; ${mask(name)}; }`);
  lines.push(`${TABS.flatMap(([sel]) => [`${SCOPE} ${sel}:hover`, `${SCOPE} ${sel}:focus-visible`]).join(', ')}{ font-size:11px !important; }`);
  lines.push('/* ---- the Board: the Connect knob (S5 part 3); its place and colour are nomad-board.css ---- */');
  lines.push(`${SCOPE} .board-graft-knob > *{ display:none; }`);
  lines.push(`${SCOPE} .board-graft-knob::before{ ${box(22)}; ${mask('Connect')}; }`);
  return lines.join('\n') + '\n';
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = await generate();
  if (process.argv.includes('--write')) { fs.writeFileSync(path.join(DESKTOP, 'src', 'styles', 'nomad-glyphs.css'), out); console.log(`wrote nomad-glyphs.css: ${out.length} bytes`); }
  else process.stdout.write(out);
}
