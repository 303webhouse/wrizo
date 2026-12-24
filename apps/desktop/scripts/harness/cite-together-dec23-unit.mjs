// TWO CITES SIDE BY SIDE ARE ONE, AS THEY LEAVE HER PAGE (TRUST; Fable, Dec 23, 10:32 am): APA "(Alder, 2019; Brandt & Oyelaran, 2021)" in the alphabet's order; MLA "(Alder 41; Brandt and Oyelaran 88)" in
// hers; Chicago one number and one note with a semicolon between. A cite with the name in her sentence stands alone. The real modules, with her store stood in. No browser.
// Run (from apps/desktop): node scripts/harness/cite-together-dec23-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const EXPECTED = 7;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 500))); };
const cards = [['c-alder', 'Alder, R.', '2019', 'Tide and Ledger'], ['c-brandt', 'Brandt, K.; Oyelaran, T.', '2021', 'Two Clocks'], ['c-zed', 'Zed, Q.', '1999', 'Last Words']]
  .map(([id, authors, year, title]) => ({ id, kind: 'text', text: title, cardKind: 'source', fields: { 'src-type': 'Book', 'src-authors': authors, 'src-year': year, 'src-title': title, 'src-publisher': 'P' } }));
let guide = 'apa';
const stubs = {
  persistence: { getJournalEntries: () => [{ id: 'b', pageType: 'board', boxes: cards }], getJournalEntry: (id) => (id === 'p' ? { id: 'p', pageSettings: { styleGuide: guide } } : undefined), getProject: () => undefined, isAutoSet: () => false },
  deskLexicon: { deskTerm: (k) => k },
};
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.React } }).outputText;
  const m = { exports: {} }; cache.set(file, m);
  new Function('require', 'module', 'exports', out)((p) => {
    const base = p.split('/').pop();
    if (stubs[base]) return stubs[base];
    if (!p.startsWith('.')) return require(p);
    const at = path.resolve(path.dirname(file), p);
    const real = [`${at}.ts`, `${at}.tsx`, path.join(at, 'index.ts')].find((f) => fs.existsSync(f));
    return load(real);
  }, m, m.exports);
  return m.exports;
}
try {
  const P = load(path.join(SRC, 'store', 'citePrinter.ts'));
  const out = (t) => P.citesOut(t, 'p');
  const a = out('As said [@c-brandt] [@c-alder|p. 4].');
  ok('G1 APA joins two side by side in one pair of brackets, in the alphabet\'s order', a === 'As said (Alder, 2019, p. 4; Brandt & Oyelaran, 2021).', a);
  const three = out('All [@c-zed][@c-brandt] [@c-alder] agree.');
  ok('G2 three side by side, with or without a space, are one', three === 'All (Alder, 2019; Brandt & Oyelaran, 2021; Zed, 1999) agree.', three);
  const apart = out('One [@c-brandt], two [@c-alder] and [@c-zed||sentence] said [@c-alder].');
  ok('G3 words or a comma between keep them apart, and a name in her sentence stands alone', apart === 'One (Brandt & Oyelaran, 2021), two (Alder, 2019) and Zed (1999) said (Alder, 2019).', apart);
  guide = 'mla';
  const mla = out('As said [@c-brandt|p. 88] [@c-alder|p. 41].');
  ok('G4 MLA joins them in her order', mla === 'As said (Brandt and Oyelaran 88; Alder 41).', mla);
  guide = 'chicago';
  const chi = out('As said [@c-brandt] [@c-alder]. Then [@c-zed].');
  const lines = chi.split('\n').filter((l) => l.startsWith('[^'));
  ok('G5 Chicago gives them one number, after the stop', chi.startsWith('As said.[^cite-1] Then.[^cite-2]') && lines.length === 2, chi);
  ok('G6 and one note, both in it with a semicolon between, ending once', lines.length === 2 && /Brandt.*; .*Alder.*\.$/.test(lines[0]) && !/\.;/.test(lines[0]) && lines[0].split('; ').length >= 2, lines[0]);
  const again = out('First [@c-alder]. Again [@c-alder] [@c-brandt].').split('\n').filter((l) => l.startsWith('[^'));
  const first = (again[1] || '').replace(/^\[\^[^\]]*\]: /, '').split('; ')[0];
  ok('G7 a source noted before takes its short form inside a pair too', again.length === 2 && first.startsWith('Alder') && !first.includes('2019'), again);
} catch (e) { ok('G0 the reader loads', false, String(e.stack || e.message).slice(0, 400)); }
const n = checks.filter(Boolean).length;
console.log(n === checks.length && checks.length === EXPECTED ? `CITE-TOGETHER VERIFY: PASS - ${n}/${EXPECTED}` : `CITE-TOGETHER VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`);
process.exit(n === checks.length && checks.length === EXPECTED ? 0 : 1);
