// nomad-glyphs-dec16.mjs - BROWSERLESS checks for Nomad's FINAL glyphs (Nick approved the set Dec 16; Fable's order of Dec 16, 12:49 am, item 4b). The set as delivered is
// docs/theme-foundations/nomad/glyphs-final-dec16/ and is read here, so "copied exactly, never redrawn, never smoothed" is compared against the files and not taken on trust.
//   N1  all 44 drawings are in nomad/glyphs.ts, each character for character what its file holds, and nothing else is
//   N2  no drawing carries a colour of its own
//   N3  every place that draws a glyph today wears its file from the README's table: the rail and its foot, her place, the modes, the Boards switch, the Front and Back tabs
//   N4  Search in the top bar wears his Search glyph (Fable, 12:49 am)
//   N5  each of those is 20 px, drawn with the files' own line (2 units, flat ends, sharp corners), with no sand filter
//   N6  the cairn (HereSign) draws "Where you are" from the same table, with no sand filter
//   N7  HELD for Nick: the Shelf's door and the Grafts knob still wear the old drawings
//   N8  HELD for Nick: the words each place is called by are unchanged
//   N9  NOT YET: the splash and the theme tile draw what they drew (Fable: "Plan the splash; do not build it yet")
//   N10 every rule that draws one sits under Nomad and paints in currentColor
//   MUT a single coordinate changed in one drawing turns N1 red
// Run: node apps/desktop/scripts/harness/nomad-glyphs-dec16.mjs  ->  "NOMAD-GLYPHS-DEC16 VERIFY: PASS (n checks)" or "NOMAD-GLYPHS-DEC16 VERIFY: FAIL (x of n)".
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const SET = path.resolve(DESKTOP, '..', '..', 'docs', 'theme-foundations', 'nomad', 'glyphs-final-dec16', 'svg');
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass }); console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`); };
const lf = (s) => s.replace(/\r\n?/g, '\n');
const read = (p) => { try { return lf(fs.readFileSync(path.join(SRC, p), 'utf8')); } catch { return ''; } };
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);

const files = {};
for (const f of fs.readdirSync(SET).filter((f) => f.endsWith('.svg'))) {
  const t = lf(fs.readFileSync(path.join(SET, f), 'utf8'));
  files[f.replace(/\.svg$/, '')] = t.slice(t.indexOf('</title>') + 8, t.lastIndexOf('</svg>')).trim();
}
ok('N0 premise: the delivered set is here, 44 files, each with a drawing', Object.keys(files).length === 44 && Object.values(files).every((v) => /^<(path|circle|rect)/.test(v)), String(Object.keys(files).length));

// FINAL is read out of the source as data: one line an entry, "slug": "drawing"
const finalOf = (src) => {
  const m = /export const FINAL: Record<string, string> = \{\n([\s\S]*?)\n\};/.exec(src);
  if (!m) return {};
  try { return JSON.parse(`{${m[1].replace(/,\s*$/, '')}}`); } catch { return {}; }
};
const wrongIn = (got) => [...new Set([...Object.keys(files), ...Object.keys(got)])].filter((k) => got[k] !== files[k]);
const glyphSrc = read('nomad/glyphs.ts');
const FINAL = finalOf(glyphSrc);
ok('N1 all 44 drawings are in nomad/glyphs.ts, character for character the files\'', wrongIn(FINAL).length === 0, wrongIn(FINAL).slice(0, 5).join(', '));
ok('N2 no drawing carries a colour of its own', Object.keys(FINAL).length === 44 && Object.values(FINAL).every((v) => !/#[0-9a-f]{3,8}|rgb|hsl/i.test(v) && [...v.matchAll(/(?:fill|stroke)="([^"]+)"/g)].every((a) => a[1] === 'currentColor' || a[1] === 'none')));

const SCOPE = ":root[data-nomad][data-theme='nomad']";
function parseRules(text) {
  const out = []; const s = text.replace(/\/\*[\s\S]*?\*\//g, '');
  const walk = (t) => { let i = 0; while (i < t.length) { const open = t.indexOf('{', i); if (open < 0) break; const head = t.slice(i, open).trim(); let depth = 1, j = open + 1; let q = null; while (j < t.length && depth) { const ch = t[j]; if (q) { if (ch === q) q = null; } else if (ch === '"' || ch === "'") q = ch; else if (ch === '{') depth++; else if (ch === '}') depth--; j++; } const body = t.slice(open + 1, j - 1); if (head.startsWith('@media')) walk(body); else if (!head.startsWith('@')) out.push({ sel: head, body }); i = j; } };
  walk(s); return out;
}
const splitList = (sel) => { const out = []; let d = 0, c = ''; for (const ch of sel) { if (ch === '(' || ch === '[') d++; if (ch === ')' || ch === ']') d--; if (ch === ',' && d === 0) { out.push(c.trim()); c = ''; } else c += ch; } out.push(c.trim()); return out.filter(Boolean); };
const sheet = read('styles/nomad-glyphs.css');
const rules = parseRules(sheet);
const drawn = (part) => {
  for (const r of rules) {
    if (!splitList(r.sel).some((s) => s.startsWith(SCOPE) && s.includes(part) && s.endsWith('::before'))) continue;
    const m = /mask:url\("data:image\/svg\+xml,([^"]+)"\)/.exec(r.body);
    if (m) return { svg: decodeURIComponent(m[1]), body: r.body, sel: r.sel };
  }
  return null;
};
const PLACES = [
  ["data-category='reorg-docs'", '20-pages'], ["data-category='reorg-projects'", '19-projects'], ["data-category='plan'", '17-boards'], ["data-category='journal'", '21-journal'], ["data-category='trash'", '23-trash'],
  ["data-category='theme'", '24-themes'], ["data-category='settings'", '25-settings'], ['.wz-reorg-where-item::before', '18-where-you-are'],
  ["data-mode-key='freewrite'", '12-free-write'], ["data-mode-key='draft'", '13-draft'], ["data-mode-key='revise'", '14-revise'], ["data-mode-key='workshop'", '15-workshop'], ["data-mode-key='publish'", '16-publish'], ['[data-page-plan-door]', '17-boards'],
  ['#wz-sliver-tab-text', '02-text'], ['#wz-sliver-tab-ink', '27-ink'], ['#wz-sliver-tab-parts', '28-sections'],
  ['#wz-tutor-tab-plan', '29-the-plan'], ['#wz-tutor-tab-links', '30-sources'], ['#wz-tutor-tab-tutor', '03-feedback'], ['#wz-tutor-tab-export', '16-publish'],
];
const unworn = PLACES.filter(([part, slug]) => { const d = drawn(part); return !(d && files[slug] && d.svg.includes(files[slug])); });
ok('N3 every place that draws a glyph wears its file from the README\'s table', unworn.length === 0, unworn.slice(0, 4).map(([p, s]) => `${p} wants ${s}`).join(' | '));
const search = drawn('.reorg-top-search');
ok('N4 Search in the top bar wears his Search glyph, and its old magnifier is not drawn', !!search && search.svg.includes(files['optional-search']) && rules.some((r) => splitList(r.sel).some((s) => s.startsWith(SCOPE) && s.includes('.reorg-top-search > *')) && /display\s*:\s*none/.test(r.body)));
const all = [...PLACES.map(([p]) => drawn(p)), search];
ok('N5 each is 20 px, on the files\' own line (2 units, flat ends, sharp corners), with no sand filter', all.every((d) => !!d && /width:20px; height:20px/.test(d.body) && d.svg.includes('stroke-width="2" stroke-linecap="butt" stroke-linejoin="miter"') && !/filter|feTurbulence|feDisplacementMap/.test(d.svg)), String(all.filter((d) => !d || !/width:20px; height:20px/.test(d.body)).length));
const sign = read('nomad/HereSign.tsx');
ok('N6 the cairn draws "Where you are" from the same table, with the files\' own line and no sand filter', /FINAL\['18-where-you-are'\]/.test(sign) && /strokeWidth="2"/.test(sign) && /strokeLinecap="butt"/.test(sign) && !/nomad-sand|glyphByName/.test(sign));

const held = (part, firstPath) => { const d = drawn(part); return !!d && d.svg.includes(`d="${firstPath}"`) && d.svg.includes('feDisplacementMap'); };
ok('N7 HELD for Nick: the Shelf\'s door and the Grafts knob still wear the old drawings', held("data-category='reorg-unfiled'", 'M3.2 19 L20.8 18.8') && held('.board-graft-knob::before', 'M17.4 12 a5.4 5.4 0 1 0 -10.8 0 a5.4 5.4 0 1 0 10.8 0'));
const slice = (re) => (re.exec(glyphSrc) || [''])[0];
const words = slice(/export const WORD_GLYPH: Record<string, string> = \{[\s\S]*?\n\};/);
ok('N8 HELD for Nick: the words each place is called by are unchanged', sha(words) === '5a97802e13a90f99', sha(words));
const old = slice(/export const GLYPHS: Glyph\[\] = \[[\s\S]*?\n\];/);
ok('N9 NOT YET: the splash and the theme tile draw what they drew', sha(old) === '1aa9b9de1405de89' && /glyphByName\(stage\.name\)/.test(read('nomad/SplashBraid.tsx')) && /glyphByName\(n\.name\)/.test(read('nomad/Plate.tsx')) && !/FINAL/.test(read('nomad/SplashBraid.tsx') + read('nomad/Plate.tsx')), sha(old));
const masked = rules.filter((r) => /mask:/.test(r.body));
ok('N10 every rule that draws one sits under Nomad and paints in currentColor', masked.length >= PLACES.length && masked.every((r) => /background:currentColor/.test(r.body) && splitList(r.sel).every((s) => s.startsWith(SCOPE))) && !/#ff9800|var\(--brass\)|var\(--choice\)/i.test(sheet));

const bent = { ...files, '27-ink': files['27-ink'].replace('17.5 12', '17.6 12') };
ok('MUT one coordinate changed in one drawing turns N1 red', bent['27-ink'] !== files['27-ink'] && wrongIn(bent).join() === '27-ink');

const failed = results.filter((r) => !r.pass).length;
console.log(failed === 0 && results.length === 12 ? `\nNOMAD-GLYPHS-DEC16 VERIFY: PASS (${results.length} checks)` : `\nNOMAD-GLYPHS-DEC16 VERIFY: FAIL (${failed} of ${results.length})`);
process.exit(failed === 0 && results.length === 12 ? 0 : 1);
