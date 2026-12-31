#!/usr/bin/env node
// fugue-css.mjs - WHAT FUGUE TAKES FROM THE OTHERS, GENERATED (Fable, Dec 31), as scripts/nomad-reorg-css.mjs made Nomad's: the app's rail, lists, menus and small windows are dressed look by look, and a look with no dress of its own has the browser's buttons.
//   1  Machina's reorg chrome, layout and type only (nomad-reorg-css.mjs `generate`), its scope rewritten to Fugue's
//   1b Machina's own rules in the other shared sheets (the World, a Card's screen, the presets, the sizes): the same filter, so what comes over is where things stand and how large they are
//   2  Nomad's own rules in the shared sheets (styles/NN-*.css): Nomad has no boxes, no borders and no shadows either, so what it takes away there Fugue takes away too. Kept by the same filter; what draws one of Nomad's signs, or speaks of its room, is left behind
//   3  What NOMAD's evening walk took away from the small windows (styles/nomad-evening.css): lines, round corners, small capitals and words under 13, and nothing of what it put there
//   WRITES styles/fugue-port.css with --write; prints it without. scripts/harness/fugue-unit.mjs P1 fails when the committed file is not what this prints. Fugue's own hand is in the other fugue-*.css, which come after it.
// Run: node apps/desktop/scripts/fugue-css.mjs --write
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generate as machinas, parse, keep, splitTop } from './nomad-reorg-css.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), STYLES = path.resolve(here, '..', 'src', 'styles');
export const OUTPUT = 'fugue-port.css';
const SCOPE = ':root[data-fugue]', FROM = [":root[data-nomad][data-theme='nomad']", ":root[data-theme='nomad'][data-nomad]", ":root[data-theme='nomad']", "[data-nomad][data-theme='nomad']", "[data-theme='nomad']"];
const MACHINA = [":is([data-theme='machina'])", ":root[data-theme='machina']", "[data-theme='machina']"], NOT = ['05-machina.css', '18-desk-rail.css', '22-reorg-rail.css', '23-reorg-back.css', '23-reorg-top.css', '70-page-edge.css'];   // (his theme's own sheet, the four the reorg's port holds, and the tabs Fugue has not)
const HIS = /nomad|mask|glyph/i;   // a rule, or a declaration, of Nomad's signs, its room or its land
const read = (f) => fs.readFileSync(path.join(STYLES, f), 'utf8').replace(/\r\n?/g, '\n');

export function generate() {
  const out = [machinas().replace(/^\/\*[\s\S]*?\*\/\n/, '').replaceAll(":root[data-nomad][data-theme='nomad']", SCOPE)];
  let kept = 0;
  const take = (file, from, also) => {
    const lines = []; let wrap = null;
    for (const r of parse(read(file))) {
      // (the doubled :not(#_) and :root some of them carry are kept: they are what lets them speak over the sheet they stand in)
      const sels = splitTop(r.sel, ',').map((s) => s.trim()).map((s) => { const up = s.match(/^:root((?::not\(#_\)|:root)+)/)?.[1] ?? '', bare = up ? `:root${s.slice(5 + up.length)}` : s, tail = bare.startsWith(':root:is(') ? bare.slice(5) : bare, hit = from.find((x) => tail.startsWith(x)); return hit ? SCOPE + up + tail.slice(hit.length) : null; }).filter((s) => s && !HIS.test(s) && !also?.test(s));
      if (!sels.length) continue;
      const decls = splitTop(r.body, ';').map((d) => { const k = d.indexOf(':'); return k < 0 || HIS.test(d) ? null : keep(d.slice(0, k), d.slice(k + 1)); }).filter(Boolean);
      if (!decls.length) continue;
      if (r.media !== wrap) { if (wrap) lines.push('}'); if (r.media) lines.push(`${r.media} {`); wrap = r.media; }
      lines.push(`${sels.join(', ')}{ ${decls.join('; ')}; }`); kept += 1;
    }
    if (wrap) lines.push('}');
    if (lines.length) out.push(`/* ---- from ${file} ---- */`, ...lines);
  };
  const sheets = fs.readdirSync(STYLES).filter((f) => /^\d\d-.*\.css$/.test(f)).sort();
  for (const file of sheets) if (!NOT.includes(file)) take(file, MACHINA, /\[data-cast|\[data-machina2|\[data-room/);
  for (const file of sheets) take(file, FROM);
  // 3: what NOMAD's evening walk took away from the small windows no other sheet names (a line round a fill, a round corner, small capitals, a word under 13): those declarations alone, never what it put there
  const LAND = ":root:not(#_):not(#_):not(#_)[data-nomad][data-nomad-land][data-theme='nomad']", OURS = ':root:not(#_):not(#_):not(#_)[data-fugue]', away = (k, v) => (/^(border(-(top|right|bottom|left))?(-(color|width))?|border-radius|box-shadow|text-transform|letter-spacing)$/.test(k) && /^(0|0px|none|transparent|normal)(\s*!important)?$/.test(v)) || (k === 'font-size' && /^1[3-9]px/.test(v));
  const lines = []; let wrap = null;
  for (const r of parse(read('nomad-evening.css'))) {
    const sels = splitTop(r.sel, ',').map((q) => q.trim()).filter((q) => q.startsWith(`${LAND} `) && !HIS.test(q.slice(LAND.length))).map((q) => OURS + q.slice(LAND.length)), decls = splitTop(r.body, ';').map((d) => { const k = d.indexOf(':'), prop = d.slice(0, k).trim(), value = d.slice(k + 1).trim(); return k > 0 && away(prop, value) ? `${prop}: ${value}` : null; }).filter(Boolean);
    if (!sels.length || !decls.length) continue;
    if (r.media !== wrap) { if (wrap) lines.push('}'); if (r.media) lines.push(`${r.media} {`); wrap = r.media; }
    lines.push(`${sels.join(', ')}{ ${decls.join('; ')}; }`); kept += 1;
  }
  if (wrap) lines.push('}');
  if (lines.length) out.push('/* ---- what nomad-evening.css takes away ---- */', ...lines);
  return `/* WHAT FUGUE TAKES FROM THE OTHERS, GENERATED. Do not edit: scripts/fugue-css.mjs writes it (Machina's reorg chrome, and Machina's and Nomad's rules in the shared sheets, layout and type only; ${kept} of those). */\n${out.join('\n')}\n`;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const text = generate();
  if (process.argv.includes('--write')) { fs.writeFileSync(path.join(STYLES, OUTPUT), text); console.log(`wrote ${OUTPUT}: ${text.split('\n').length} lines`); } else process.stdout.write(text);
}
