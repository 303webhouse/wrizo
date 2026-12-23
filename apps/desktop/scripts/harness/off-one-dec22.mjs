// WORDS row 13 (Fable, Dec 22): ONE "off". A control that is off keeps one of two shares of its ink, named once at the root:
// --off-word (.6, a word or a button in the bright ink) and --off-mark (.75, a mark in the middle ink). No rule chooses its own faintness.
// Browserless: reads the style sheets as text. The contrast itself is read by words-readable-dec22 (3 to 1 for a control that is off).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const STYLES = path.resolve(here, '../../src/styles');
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: pass ? '' : String(detail) });

const OFF_SEL = /:disabled|\[disabled\]|aria-disabled|data-disabled|\.is-off\b/;
const rulesOf = (css) => {
  const s = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const out = []; const re = /([^{}]+)\{([^{}]*)\}/g; let m;
  while ((m = re.exec(s))) out.push({ sel: m[1].trim(), decl: m[2] });
  return out;
};
const scan = (files) => {
  const own = [], names = new Set(), refs = [];
  for (const [f, css] of files) for (const r of rulesOf(css)) {
    if (!OFF_SEL.test(r.sel)) continue;
    for (const d of r.decl.split(';')) {
      const m = /^\s*opacity\s*:\s*(.+?)\s*$/.exec(d); if (!m) continue;
      const v = m[1];
      if (/^var\(--off-(word|mark)\)$/.test(v)) { names.add(v); refs.push({ f, sel: r.sel }); }
      else if (/^[0-9.]+$/.test(v) && parseFloat(v) < 1) own.push({ f, sel: r.sel.slice(0, 90), v });
      else if (/^var\(/.test(v)) own.push({ f, sel: r.sel.slice(0, 90), v });
    }
  }
  return { own, names, refs };
};
const load = () => fs.readdirSync(STYLES).filter((f) => f.endsWith('.css')).map((f) => [f, fs.readFileSync(path.join(STYLES, f), 'utf8')]);
const files = load();
const tokens = files.find(([f]) => f === '01-tokens.css')?.[1] || '';
const root = scan(files);

ok('O1 no rule for a control that is off chooses its own faintness (every one reads --off-word or --off-mark)', root.own.length === 0, JSON.stringify(root.own.slice(0, 8)));
ok('O2 the two names are at the root, once each, at .6 and .75', /:root\s*\{[^}]*--off-word:\s*\.6\s*;/.test(tokens) && /:root\s*\{[^}]*--off-mark:\s*\.75\s*;/.test(tokens) && (tokens.match(/--off-word\s*:/g) || []).length === 1 && (tokens.match(/--off-mark\s*:/g) || []).length === 1, 'tokens');
ok('O3 both names are used (the sheet is not decoration)', root.names.has('var(--off-word)') && root.names.has('var(--off-mark)'), [...root.names].join());
ok('O4 the census sees the rules (at least 55 rules for a control that is off read one of the two)', root.refs.length >= 55, `refs=${root.refs.length}`);
ok('O5 no theme redefines either name (one token at the root, the same in every theme)', files.every(([f, css]) => f === '01-tokens.css' || !/--off-(word|mark)\s*:/.test(css)), 'redefined');
const bright = files.flatMap(([f, css]) => rulesOf(css).filter((r) => OFF_SEL.test(r.sel) && /opacity\s*:\s*var\(--off-mark\)/.test(r.decl) && /color\s*:\s*var\(--text-hi\)/.test(r.decl)).map((r) => f + ' ' + r.sel.slice(0, 60)));
ok('O6 no bright-ink rule takes the mark share (.75 is for a mark in the middle ink)', bright.length === 0, bright.join(' | '));

// the mutants: the scan must go red on each of these
const mut = (name, tweak, want) => {
  const t = files.map(([f, css]) => [f, f === '09-board-card.css' ? tweak(css) : css]);
  const r = scan(t); ok(`M ${name}`, want(r), JSON.stringify(r.own.slice(0, 2)));
};
mut('a rule that chooses .5 again is found', (c) => c.replace(/(\.wz-btn:disabled\{\s*)opacity:var\(--off-word\)/, '$1opacity:.5'), (r) => r.own.length > 0);
mut('a rule with its own variable is found', (c) => c.replace(/(\.wz-btn:disabled\{\s*)opacity:var\(--off-word\)/, '$1opacity:var(--faint)'), (r) => r.own.length > 0);
mut('an unmutated sheet is clean (control)', (c) => c, (r) => r.own.length === 0);
ok('M a root without the name fails O2', !/--off-word:\s*\.6/.test(tokens.replace('--off-word', '--off-wrd')), 'tokens');

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail}`);
const pass = checks.every((c) => c.pass);
console.log(pass ? `\nOFF-ONE-DEC22 VERIFY: PASS (${checks.length} checks)` : `\nOFF-ONE-DEC22 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length}`);
process.exit(pass ? 0 : 1);
