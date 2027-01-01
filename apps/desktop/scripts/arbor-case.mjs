#!/usr/bin/env node
// arbor-case.mjs - NO CAPITALS IN ARBOR'S MENUS, GENERATED (Nick, Dec 31: "I don't like the all-caps font in Arbor for menus/headings ... title case menu/settings options"). Some 190 rules in the shared sheets set a label in small, wide-set capitals;
//   the words themselves are in Title Case already. This reads every one of them that speaks to Arbor, and writes a rule that takes the capitals and their wide setting off again, above it.
//   KEPT IN CAPITALS: what is capitals by its own form, never the menu's voice: a screenplay's scene headings and names, a play's acts, a newspaper's dateline, the two letters on a pin, the other themes' names on their own tiles.
//   WRITES styles/arbor-case.css with --write; prints it without. scripts/harness/arbor-case-unit-dec31.mjs fails when the committed file is not what this prints, so a new label in capitals can't slip in.
// Run: node apps/desktop/scripts/arbor-case.mjs --write
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, splitTop } from './nomad-reorg-css.mjs';

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src'), STYLES = path.join(SRC, 'styles');
export const OUTPUT = 'arbor-case.css';
const ON = ":root:not(#_):not(#_):not(#_):not(#_)[data-theme='plateau']";
const OTHERS = /^(\d\d-reorg-flux|05-|06-|24-|65-flux|flux|machina|nomad|fugue|arbor-case)/, ELSE = /data-theme='(?:flux|machina|nomad|volant)'|data-fugue|data-nomad|data-flux3|data-machina2/;
const FORM = /wz-theme-wm-|wz-theme-plate-closed|machina-front-tagline|wz-rn-old|data-caps|data-script|data-role='dateline'|data-role='masthead'|letters\b|data-map-look/;
/** A selector as it stands under Arbor: what scoped it to a look taken off, ours put on. Null where it never speaks to Arbor. */
export function mine(sel) {
  const s = sel.trim();
  if (ELSE.test(s) && !/plateau/.test(s)) return null;
  const scope = s.match(/^(?::root(?::not\(#_\)|:root|\[[^\]]*\]|:not\([^)]*\)|:is\([^)]*\))*|(?:\[data-theme[^\]]*\]|:is\(\[data-theme[^)]*\)))(?=\s)/);
  const rest = scope ? s.slice(scope[0].length).trim() : s;
  // what the scope says besides the look (a room, a switch) stays said
  const also = scope ? (scope[0].match(/\[data-(?!theme|arbor2\])[^\]]*\]|:not\(\[[^)]*\)/g) ?? []).join('') : '';
  return `${ON}${also} ${rest}`;
}
export function generate() {
  const files = [...fs.readdirSync(STYLES).filter((f) => f.endsWith('.css') && !OTHERS.test(f)).sort().map((f) => path.join(STYLES, f)), path.join(SRC, 'studio/atlas/atlas.css'), path.join(SRC, 'studio/map/mapStrip.css')].filter((f) => fs.existsSync(f));
  const out = []; let wrap = null, n = 0;
  for (const f of files) {
    for (const r of parse(fs.readFileSync(f, 'utf8').replace(/\r\n?/g, '\n'))) {
      const caps = /text-transform\s*:\s*uppercase/.test(r.body), small = /font-variant(-caps)?\s*:[^;]*small-caps/.test(r.body);   // (small capitals are capitals too)
      if (!caps && !small) continue;
      const sels = splitTop(r.sel, ',').filter((s) => !FORM.test(s)).map(mine).filter(Boolean);
      if (!sels.length) continue;
      if (r.media !== wrap) { if (wrap) out.push('}'); if (r.media) out.push(`${r.media} {`); wrap = r.media; }
      out.push(`${sels.join(', ')}{ text-transform:none;${small ? ' font-variant-caps:normal;' : ''} letter-spacing:.01em; font-size-adjust:.53; }`); n += sels.length;
    }
  }
  if (wrap) out.push('}');
  return `/* NO CAPITALS IN ARBOR'S MENUS (Nick, Dec 31), GENERATED: do not edit, scripts/arbor-case.mjs writes it and says what stays in capitals. ${n} labels; small letters are lower than capitals, so each stands a little larger (font-size-adjust), its box unchanged. */\n${out.join('\n')}\n`;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const text = generate();
  if (process.argv.includes('--write')) { fs.writeFileSync(path.join(STYLES, OUTPUT), text); console.log(`wrote ${OUTPUT}: ${text.split('\n').length} lines`); } else process.stdout.write(text);
}
