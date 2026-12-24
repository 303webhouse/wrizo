// A ::highlight() RULE STANDS ALONE (MOBILE-B; Fable, Dec 23, 11:46 pm, after L110's first key). Browserless: every style sheet under src is read.
// Why: a highlight rule touches every element. With a root attribute in front of it, or var() inside it, Chrome works its lights out again for each element the first key redraws (keyflip-live: 1,561 for 242 in
// Flux, 1,471 for 342 in Nomad by night). So each rule is bare, with its own plain colour; a second look is a second name (reorg/greenLight.ts).
//   H1  nothing stands in front of a ::highlight() rule
//   H2  no var() stands inside one
//   H3  the reader itself sees a planted rule of each kind, and reads the sheets' own rules (it cannot pass by reading nothing)
//   H4  the Continuity Check lights her lines through reorg/greenLight.ts, with no names or painting of its own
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
//   SCRIPT's two (Fable: "the last of the old kind"; SCRIPT mends them with their next tip)
const IN_FRONT = [['styles/57-script-elements.css', '.script-sheet ::highlight(wz-rename)'], ['styles/57-script-elements.css', ":root[data-page='dark'] .script-sheet ::highlight(wz-rename)"]];
//   Search's two (reorg's keyflip mends of Nov 22: bare, their colours in root properties; inside L109's own keyflip numbers)
const HAS_VAR = ['wz-search', 'wz-search-cur'];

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
ok('H2 no var() stands inside one (but Search\'s own)', vars.length === 0, J(vars.map((r) => `${r.file}: ${r.selector}`)));
const planted = rules(":root[data-page='dark'] ::highlight(a){ color:red; }\n/* ::highlight(in-a-comment) */\n::highlight(b){ color:var(--x); }\n@media (min-width:1px){ .p ::highlight(c), ::highlight(d){ color:red; } }");
ok('H3 the reader sees a planted rule of each kind, passes over a comment, and reads the sheets\' own', J(planted.map((r) => [nameOf(r.selector), inFront(r), hasVar(r)])) === J([['a', true, false], ['b', false, true], ['c', true, false], ['d', false, false]]) && all.length >= 8 && all.some((r) => r.selector === '::highlight(wz-said-here)'), J([planted.map((r) => r.selector), all.length]));
const screen = fs.readFileSync(path.join(SRC, 'reorg', 'ContinuityCheck.tsx'), 'utf8');
ok('H4 the Continuity Check lights through reorg/greenLight.ts, with no names or painting of its own', /import \{[^}]*\blightGreen\b[^}]*\} from '\.\/greenLight'/.test(screen) && !/CSS as unknown|highlights\b|wz-cc-here|wz-cc-other/.test(screen), '');

const failed = checks.filter((c) => !c.pass).length + (checks.length === 4 ? 0 : 1);
console.log(`\nHIGHLIGHT-RULES-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
