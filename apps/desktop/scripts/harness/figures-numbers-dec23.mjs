// THE FIGURES' NUMBERS, THE COUNT (INK, Dec 23; Fable's 9:42 pm order, item 1): store/figureNumbers.ts, browserless. numbersFor works out each figure's number in the order they stand (pictures and charts together are "Figure", tables alone are "Table"), the Sections above starting the count;
// numberFigures sets it on each caption as `data-no`, and only where it differs (a stable page is not written to). Each check goes red first: its mutant is a line of the source made wrong.
// Run: node scripts/harness/figures-numbers-dec23.mjs   (from apps/desktop; no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..'), SRC = path.join(ROOT, 'src');
const esbuild = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('vite'))('esbuild');
const SRCTEXT = fs.readFileSync(path.join(SRC, 'store', 'figureNumbers.ts'), 'utf8').split('\r\n').join('\n');
let n = 0;
async function load(over) {
  const res = await esbuild.build({ stdin: { contents: "export * from './store/figureNumbers';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node',
    plugins: [{ name: 'src', setup(b) { b.onLoad({ filter: /figureNumbers\.ts$/ }, () => ({ contents: over ?? SRCTEXT, loader: 'ts' })); } }] });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
}
const mut = (from, to) => { if (!SRCTEXT.includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 50)); return SRCTEXT.replace(from, to); };
// a caption standing in for the page's: only what the module reads and writes
const cap = (w) => ({ dataset: { w }, writes: 0 });
const root = (caps) => ({ querySelectorAll: () => caps });
const proxy = (caps) => caps.map((c) => new Proxy(c.dataset, { set(t, k, v) { t[k] = v; c.writes++; return true; } })).map((d, i) => ({ dataset: d, src: caps[i] }));

async function checks(src) {
  const M = await load(src), out = [], ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  const five = [false, false, true, false, true];            // picture, picture, table, chart, table
  ok('A1 two pictures, a chart and two tables in one Section: 1, 2, 1, 3, 2 (the pictures and the chart count together, the tables alone)', JSON.stringify(M.numbersFor(five, { f: 0, t: 0 })) === JSON.stringify([1, 2, 1, 3, 2]), M.numbersFor(five, { f: 0, t: 0 }));
  ok('A2 the Sections above start the count: 3 figures and 2 tables before, so this one runs 4, 5, 3, 6, 4', JSON.stringify(M.numbersFor(five, { f: 3, t: 2 })) === JSON.stringify([4, 5, 3, 6, 4]));
  ok('A3 no figures, no numbers', M.numbersFor([], { f: 2, t: 2 }).length === 0);
  const caps = [cap('Figure'), cap('Table'), cap('Figure'), cap('Figure'), cap('Table')], els = caps.map((c) => ({ dataset: c.dataset, c }));
  const r = { querySelectorAll: () => els };
  M.numberFigures(r, { f: 5, t: 0 });
  ok('B1 numberFigures sets data-no on each caption by its word (after five figures: Figure 6, Table 1, Figure 7, Figure 8, Table 2)', els.map((e) => e.dataset.no).join() === '6,1,7,8,2', els.map((e) => e.dataset.no));
  M.numberFigures(r, { f: 2, t: 0 });
  ok('B2 the base moves the numbers on, in place', els.map((e) => e.dataset.no).join() === '3,1,4,5,2', els.map((e) => e.dataset.no));
  let writes = 0; const watched = els.map((e) => ({ dataset: new Proxy(e.dataset, { set(t, k, v) { writes++; t[k] = v; return true; } }) }));
  M.numberFigures({ querySelectorAll: () => watched }, { f: 2, t: 0 });
  ok('B3 a number already right is not written again (a stable page is left alone)', writes === 0, writes);
  return out;
}
const MUTANTS = [
  ['pictures and tables count together', mut('return isTable.map((table) => (table ? ++t : ++f));', 'return isTable.map(() => ++f);'), /^A1\b|^A2\b|^B1\b/],
  ['the Sections above do not start the count', mut('let f = base.f, t = base.t;', 'let f = 0, t = 0;'), /^A2\b|^B2\b/],
  ['tables start from the figures', mut('let f = base.f, t = base.t;', 'let f = base.f, t = base.f;'), /^A2\b/],
  ['every caption is written every time', mut('if (c.dataset.no !== shows) c.dataset.no = shows;', 'c.dataset.no = shows;'), /^B3\b/],
  ['a table is told by the wrong word', mut("c.dataset.w === 'Table'", "c.dataset.w === 'Figure'"), /^B1\b/],
];
let total = 0, failed = 0;
for (const [name, pass, detail] of await checks(undefined)) { total++; if (!pass) failed++; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '  ' + JSON.stringify(detail ?? {})}`); }
for (const [what, src, re] of MUTANTS) {
  const res = await checks(src).catch((e) => [['CRASH ' + String(e.message).slice(0, 60), false]]);
  const red = res.some(([name, pass]) => (re.test(name) || name.startsWith('CRASH')) && !pass);
  total++; if (!red) failed++;
  console.log(`${red ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}`);
}
console.log(`\nFIGURES-NUMBERS-DEC23 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
