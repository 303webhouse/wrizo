#!/usr/bin/env node
// arbor-case.mjs - WHICH OF ARBOR'S LABELS ARE IN CAPITALS, GENERATED. Nick, Dec 31: "I don't like the all-caps font in Arbor for menus/headings ... title case menu/settings options". Nick, Jan 1, of the sans that took the serif's place: "let's try the sans serif
//   headings in all caps. It was mostly just the serif font that I didn't like in all caps", and "Let's make the writing mode labels all caps, too". Some 190 rules in the shared sheets set a label in small, wide-set capitals; the words themselves are in Title Case already.
//   This reads every one of them that speaks to Arbor: a HEADING (the list HEADS) and a writing mode (MODES) stand in capitals, in the sans; everything else, a menu's line, a setting, a field's name, a tag, has its capitals and their wide setting taken off again, above the rule that gave them.
//   What a heading says that she named herself (a row of her Board, an outline's part) is never in capitals. A new label in capitals is in Title Case until it is put on a list.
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
const HEADS = /(?:^|[\s>])(?:\.eyebrow|\.arbor2-bar-head|\.board-popup-dock-h|\.deck-wizard-room-heading|\.guide-or-head|\.hb1-ceremony-eyebrow|\.help-kicker|\.mode-rail-h|\.mode-settings h4|\.reorg-dockind-grouphead|\.reorg-parts-head|\.reorg-search-title|\.reorg-top-drop-head|\.reorg-attach-head|\.scenes-kicker|\.wz-an-over|\.wz-bp-kicker|\.wz-cascade-panel-title|\.wz-cascade-survey-(?:section|title)|\.wz-cf-head|\.wz-dice-over|\.wz-drawers-cluster-title|\.wz-export h3|\.wz-export-(?:bx-head|title)|\.wz-graft-gh|\.wz-index-section|\.wz-ink-group|\.wz-inside-head|\.wz-lens-head|\.wz-marks-title|\.wz-pfs-colhead|\.wz-more-head|\.wz-names-head|\.wz-note-head|\.wz-pc-strip-head|\.wz-pin-menu-head|\.wz-plan-(?:set|switch)-head|\.wz-reorg-box-settings-head|\.wz-rn-title|\.wz-room-group-head|\.wz-said-(?:title|listhead|grouphead)|\.wz-sb-head|\.wz-sections-heading|\.wz-shows-title|\.wz-sliver-h|\.wz-studio-(?:h|over)|\.wz-ts-title|\.wz-tutor-disclosure-title|\.wz-tutor-h|\.wz-walk-head)$/;
const MODES = /(?:^|[\s>])\.(?:desk-mode-tab|board-mode-tab|board-door|page-plan-door)$/;
// the headings that the shared sheets have in Title Case: a menu's own name, a group in it, a window's name, a part of a person's page, a room's name
const TITLES = [['.wz-pgedge-word', '.wz-new-head h2', '.wz-pgs-head .wz-win-head', '.wz-refs-head.wz-win-head'], 'letter-spacing:.1em; font-size:18px; font-weight:600;'], GROUPS = [['.wz-tutor-panel strong', '.wz-tutor-panel:not(#_) .wz-marks-title:not(#_)', '.wz-reorg-group-head', '.wz-set-head', '.wz-one-pins-head', '.wz-notes-newest > span:first-child', '.wz-keys-head', '.wz-find-head', '.wz-ink-studio-word', '.wz-nw-set h4', '.wz-cast-rest > h4', '.wz-cast-places > h4', '.wz-roll-card > h3', '.wz-you-block > header > h2'], 'letter-spacing:.09em; font-size:13px; font-weight:600;'], SHELVES = [['.wz-pg-list h3', '.wz-pgs-h', '.wz-who-right h2'], 'letter-spacing:.09em; font-size:15px; font-weight:600;'], ROOMS = [['.wz-noteshome .wz-tagview-tag'], 'letter-spacing:.08em; font-size:22px; font-weight:600;'];
/** `a :is(b, c)` as `a b` and `a c`: each is a heading, or is not, by itself. */
const each = (sel) => { const m = sel.match(/^(.*?):is\(([^()]*)\)$/); return m && /(^|\s)$/.test(m[1]) ? splitTop(m[2], ',').map((x) => `${m[1]}${x.trim()}`) : [sel]; };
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
      const all = splitTop(r.sel, ',').filter((s) => !FORM.test(s)).flatMap((s) => each(s.trim())).map(mine).filter(Boolean), heads = all.filter((s) => HEADS.test(s)), modes = all.filter((s) => MODES.test(s)), sels = all.filter((s) => !HEADS.test(s) && !MODES.test(s));
      if (!all.length) continue;
      if (r.media !== wrap) { if (wrap) out.push('}'); if (r.media) out.push(`${r.media} {`); wrap = r.media; }
      if (sels.length) out.push(`${sels.join(', ')}{ text-transform:none;${small ? ' font-variant-caps:normal;' : ''} letter-spacing:.01em; font-size-adjust:.53; }`);
      if (heads.length) out.push(`${heads.join(', ')}{ text-transform:uppercase; font-variant-caps:normal; letter-spacing:.09em; font-size-adjust:none; }`);
      if (modes.length) out.push(`${modes.join(', ')}{ text-transform:uppercase; letter-spacing:.08em; font-size-adjust:none; }`);
      n += all.length;
    }
  }
  if (wrap) out.push('}');
  out.push(`${ON} .wz-view-words:not(.wz-view-menu) .show-as-word{ text-transform:uppercase; letter-spacing:.08em; font-size:14px; font-size-adjust:none; }`);   // a Board's views stand where a Page's modes do
  for (const [sels, set] of [TITLES, GROUPS, SHELVES, ROOMS]) out.push(`${sels.map((s) => `${ON} ${s}`).join(', ')}{ text-transform:uppercase; font-variant-caps:normal; ${set} font-size-adjust:none; }`);
  return `/* ARBOR'S CAPITALS (Nick, Dec 31 and Jan 1): a heading and a writing mode have them, a menu's line, a setting and a tag don't. GENERATED: do not edit, scripts/arbor-case.mjs writes it and holds the lists. ${n} labels; small letters are lower than capitals, so one in Title Case stands a little larger (font-size-adjust), its box unchanged. */\n${out.join('\n')}\n`;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const text = generate();
  if (process.argv.includes('--write')) { fs.writeFileSync(path.join(STYLES, OUTPUT), text); console.log(`wrote ${OUTPUT}: ${text.split('\n').length} lines`); } else process.stdout.write(text);
}
