// A ::highlight() RULE STANDS ALONE (MOBILE-B; Fable, Dec 23, 11:46 pm, after L110's first key). Browserless: every style sheet under src is read.
// Why: a highlight rule touches every element. With a root attribute in front of it, or var() inside it, Chrome works its lights out again for each element the first key redraws (keyflip-live: 1,561 for 242 in
// Flux, 1,471 for 342 in Nomad by night). So each rule is bare, with its own plain colour; a second look is a second name (reorg/greenLight.ts).
//   H1  nothing stands in front of a ::highlight() rule
//   H2  no var() stands inside one
//   H3  the reader itself sees a planted rule of each kind, and reads the sheets' own rules (it cannot pass by reading nothing)
//   H4  the Continuity Check lights her lines through reorg/greenLight.ts, with no names or painting of its own
//   H5  Search has a pair of names for each theme and page tone, and each plain colour is the theme's own declared one (the root variables stay the record)
//   H6  Search, a pressed note, a name and a figure light through reorg/search/searchLight.ts, with no highlight name of their own
//
// Run:  node apps/desktop/scripts/harness/highlight-rules-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const J = JSON.stringify;

// OLDER RULES THAT STILL STAND, each named with whose it is. A new one is not added here.
// SUCCESSOR (Fable, Dec 24, 12:55 am: SCRIPT's two are bare names now, by the same rule; nothing older stands in front). The former lines, verbatim:
//> //   SCRIPT's two (Fable: "the last of the old kind"; SCRIPT mends them with their next tip)
//> const IN_FRONT = [['styles/57-script-elements.css', '.script-sheet ::highlight(wz-rename)'], ['styles/57-script-elements.css', ":root[data-page='dark'] .script-sheet ::highlight(wz-rename)"]];
const IN_FRONT = [];
// SUCCESSOR (Fable, Dec 24, 12:04 am: Search's two are mended the same way, 17 elements each off Machina's first key). The former lines, verbatim:
//> //   Search's two (reorg's keyflip mends of Nov 22: bare, their colours in root properties; inside L109's own keyflip numbers)
//> const HAS_VAR = ['wz-search', 'wz-search-cur'];
const HAS_VAR = [];

const sheets = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? sheets(path.join(dir, e.name)) : e.name.endsWith('.css') ? [path.join(dir, e.name)] : []));
/** every highlight rule in a sheet's text: its selector part and what it declares */
function rules(css) {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, ' ');
  const out = [];
  for (const m of bare.matchAll(/([^{};]*::highlight\([^{};]*)\{([^{}]*)\}/g)) {
    for (const part of m[1].split(',')) if (part.includes('::highlight(')) out.push({ selector: part.trim().replace(/\s+/g, ' '), body: m[2] });
  }
  return out;
}
const nameOf = (selector) => /::highlight\(([\w-]+)\)/.exec(selector)?.[1] ?? '';
const inFront = (r) => !/^::highlight\([\w-]+\)$/.test(r.selector);
const hasVar = (r) => r.body.includes('var(');

const all = sheets(SRC).flatMap((f) => rules(fs.readFileSync(f, 'utf8')).map((r) => ({ ...r, file: path.relative(SRC, f).split(path.sep).join('/') })));
const front = all.filter((r) => inFront(r) && !IN_FRONT.some(([file, selector]) => file === r.file && selector === r.selector));
ok('H1 nothing stands in front of a ::highlight() rule (but the named older ones)', front.length === 0, J(front.map((r) => `${r.file}: ${r.selector}`)));
const vars = all.filter((r) => hasVar(r) && !HAS_VAR.includes(nameOf(r.selector)));
ok('H2 no var() stands inside one', vars.length === 0, J(vars.map((r) => `${r.file}: ${r.selector}`)));
const planted = rules(":root[data-page='dark'] ::highlight(a){ color:red; }\n/* ::highlight(in-a-comment) */\n::highlight(b){ color:var(--x); }\n@media (min-width:1px){ .p ::highlight(c), ::highlight(d){ color:red; } }");
ok('H3 the reader sees a planted rule of each kind, passes over a comment, and reads the sheets\' own', J(planted.map((r) => [nameOf(r.selector), inFront(r), hasVar(r)])) === J([['a', true, false], ['b', false, true], ['c', true, false], ['d', false, false]]) && all.length >= 8 && all.some((r) => r.selector === '::highlight(wz-said-here)'), J([planted.map((r) => r.selector), all.length]));
const screen = fs.readFileSync(path.join(SRC, 'reorg', 'ContinuityCheck.tsx'), 'utf8');
ok('H4 the Continuity Check lights through reorg/greenLight.ts, with no names or painting of its own', /import \{[^}]*\blightGreen\b[^}]*\} from '\.\/greenLight'/.test(screen) && !/CSS as unknown|highlights\b|wz-cc-here|wz-cc-other/.test(screen), '');

// H5: each look's two rules against the colours its theme declares on the root
const sheet = (f) => fs.readFileSync(path.join(SRC, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ' ');
const declared = (file, selector) => {
  const out = {};
  for (const m of sheet(file).matchAll(/([^{};]+)\{([^{}]*)\}/g)) if (m[1].trim() === selector) for (const d of m[2].matchAll(/(--wz-search-[a-z-]+):\s*([^;]+);?/g)) out[d[1].slice('--wz-search-'.length)] = d[2].trim();
  return out;
};
const flux = sheet('styles/04-flux.css');
const token = (n) => new RegExp(`${n}:\\s*(#[0-9A-Fa-f]{6})`).exec(flux)?.[1];
const plain = (v) => {
  let c = String(v ?? '').trim().replace(/var\((--flux-glow(?:-deep)?)\)/g, (_, n) => token(n));
  const mix = /^color-mix\(in srgb,\s*(#[0-9A-Fa-f]{6})\s+(\d+)%,\s*#000\)$/.exec(c);
  if (mix) c = '#' + [0, 2, 4].map((i) => Math.round(parseInt(mix[1].slice(1 + i, 3 + i), 16) * Number(mix[2]) / 100).toString(16).padStart(2, '0')).join('');
  return c.toLowerCase() === 'black' ? '#000000' : c.toLowerCase();
};
const LOOKS = [
  ['brass', 'styles/23-reorg-top.css', ":root[data-theme='machina']"], ['bronze', 'styles/23-reorg-top.css', ":root[data-theme='machina'][data-page='light']"],
  ['brass', 'styles/nomad-reorg-port.css', ":root[data-nomad][data-theme='nomad']"], ['bronze', 'styles/nomad-reorg-port.css', ":root[data-nomad][data-theme='nomad'][data-page='light']"],
  ['glow', 'styles/24-reorg-flux.css', ":root[data-flux3][data-theme='flux']"], ['deep', 'styles/24-reorg-flux.css', ":root[data-flux3][data-theme='flux'][data-page='light']"],
  ['olive', 'styles/25-reorg-arbor-back.css', ":root[data-arbor2][data-theme='plateau']"], ['honey', 'styles/25-reorg-arbor-back.css', ":root[data-arbor2][data-theme='plateau'][data-page='dark']"],
];
const wrong = [];
for (const [look, file, selector] of LOOKS) {
  const v = declared(file, selector);
  for (const [name, bg, ink, px] of [[`wz-search-${look}`, v.hl, v['hl-ink'], 2], [`wz-search-cur-${look}`, v['hl-cur'], v['hl-cur-ink'], 4]]) {
    const r = all.filter((x) => x.selector === `::highlight(${name})`);
    const got = (re) => plain(re.exec(r[0]?.body ?? '')?.[1]);
    const line = new RegExp(`text-decoration:\\s*underline ${px}px\\s+(#[0-9A-Fa-f]{3,6}|black)`);
    if (r.length !== 1 || !v.hl || got(/background-color:\s*([^;]+)/) !== plain(bg) || got(/(?:^|;)\s*color:\s*([^;]+)/) !== plain(ink) || got(line) !== plain(v.edge)) wrong.push([name, selector, r.length]);
  }
}
ok('H5 a pair of names for each theme and page tone, each plain colour the theme\'s own declared one', wrong.length === 0, J(wrong.slice(0, 6)));
// H7: Nomad's pair (Fable, Dec 26: "lit as chosen words are, a thin line under the one she is on"): the two rows of nomad-reorg-port.css above are Machina's colours as the port prints them, worn only in the old Nomad now
const ember = ['wz-search-ember', 'wz-search-cur-ember'].map((n) => all.filter((x) => x.selector === `::highlight(${n})`)), said = (r, re) => plain(re.exec(r[0]?.body ?? '')?.[1]);
ok('H7 Nomad has a pair of its own: one ground and one ink for both, a line of 2 px under the one she is on and none under the others', ember.every((r) => r.length === 1 && said(r, /background-color:\s*([^;]+)/) === '#ff9800' && said(r, /(?:^|;)\s*color:\s*([^;]+)/) === '#1c1610') && !/text-decoration/.test(ember[0][0]?.body ?? 'text-decoration') && /text-decoration:\s*underline 2px #1C1610/.test(ember[1][0]?.body ?? '') && /'data-nomad-land'\)\) return 'ember'/.test(fs.readFileSync(path.join(SRC, 'reorg/search/searchLight.ts'), 'utf8')), J(ember.map((r) => r.map((x) => x.body))));
const lighters = ['reorg/search/searchMarks.ts', 'pages/PageEditor.tsx', 'reorg/FiguresTab.tsx', 'reorg/StoryNamesTab.tsx'];
const own = lighters.filter((f) => { const t = fs.readFileSync(path.join(SRC, f), 'utf8'); return /'wz-search[a-z-]*'/.test(t) || !/from '[./]*(?:reorg\/)?(?:search\/)?searchLight'/.test(t); });
ok('H6 Search, a pressed note, a name and a figure light through reorg/search/searchLight.ts, with no highlight name of their own', own.length === 0, J(own));

const failed = checks.filter((c) => !c.pass).length + (checks.length === 7 ? 0 : 1);
console.log(`\nHIGHLIGHT-RULES-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
