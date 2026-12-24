// FIGURES TIP 1b, THE LIST'S ROWS, BROWSERLESS (INK, Dec 23): store/figureRows.ts, the pure half of the Figures tab's list.
//   R  ROWS     every figure of the piece in order across Sections, each with its Section, its place, its caption and its kind; a plain Page has no rows
//   N  NUMBERS  worked out over the WHOLE piece: pictures and charts count together, tables on their own, carrying on from the Section above
//   P  PAGES    the caller's page list is asked once per figure with its Section and place; no list, no page
//   U  PURE     imports only the engine
// Run: node scripts/harness/figures-rows-dec23.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(path.resolve(here, '..', '..'), 'src');
const esbuild = createRequire(createRequire(path.join(path.resolve(here, '..', '..'), 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const J = JSON.stringify;
const REAL = lf(fs.readFileSync(path.join(SRC, 'store', 'figureRows.ts'), 'utf8'));
let n = 0, total = 0, failed = 0;
async function load(src) {
  try {
    const res = await esbuild.build({ stdin: { contents: "export * from './store/figureRows'; export * from './store/figures';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
      plugins: [{ name: 'src', setup(b) { b.onLoad({ filter: /store[\\/]figureRows\.ts$/ }, () => ({ contents: src, loader: 'ts' })); } }] });
    return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 140) }; }
}
const mut = (from, to) => { if (!REAL.includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 60)); return REAL.replace(from, to); };

async function checks(src) {
  const F = await load(src);
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (F.error) { ok('R: the module loads', false, F.error); return out; }
  const pic = (c) => F.makePicture('ab12cd34', 10, 10, c), tab = (c) => F.makeTable(['a'], [['1']], c), cht = (c) => F.makeChart('pie', [{ label: 'A', value: 1 }], c);
  const s1 = { id: 's1', text: ['Words.', pic('First'), tab('Costs'), 'More.'].join('\n') };
  const s2 = { id: 's2', text: ['Intro.', cht('Shares'), pic('Second picture'), tab('Later table')].join('\n') };
  const rows = F.figureRows([s1, s2]);
  ok('R1 every figure of the piece in order across Sections, with its Section, its kind and its caption', J(rows.map((r) => [r.section, r.kind, r.caption])) === J([['s1', 'picture', 'First'], ['s1', 'table', 'Costs'], ['s2', 'chart', 'Shares'], ['s2', 'picture', 'Second picture'], ['s2', 'table', 'Later table']]));
  ok('R2 a place is the figure\'s own lines in its Section\'s words', rows.every((r) => { const t = [s1, s2].find((s) => s.id === r.section).text; return t.slice(r.start, r.end).includes(r.caption) && t[r.start] !== '\n'; }));
  ok('R3 a chart says its kind of chart; a plain Page has no rows; nothing in is nothing out', rows[2].chart === 'pie' && F.figureRows([{ id: 'x', text: 'Just words.\nAnd more.' }]).length === 0 && F.figureRows([]).length === 0);
  ok('N1 the numbers are over the whole piece: pictures and charts count together, tables on their own, carrying on into the second Section', J(rows.map((r) => r.label)) === J(['Figure 1', 'Table 1', 'Figure 2', 'Figure 3', 'Table 2']));
  ok('N2 the order of the Sections is the order of the numbers (a Section moved down renumbers)', J(F.figureRows([s2, s1]).map((r) => r.label)) === J(['Figure 1', 'Figure 2', 'Table 1', 'Figure 3', 'Table 2']));
  const asked = [];
  const paged = F.figureRows([s1, s2], (id, at) => { asked.push([id, at]); return id === 's1' ? 4 : 9; });
  ok('P1 the page is the caller\'s answer, asked once per figure with its Section and its place', J(paged.map((r) => r.page)) === J([4, 4, 9, 9, 9]) && asked.length === 5 && asked[0][1] === rows[0].start);
  ok('P2 with no page list, no page', rows.every((r) => r.page === null));
  ok('U1 pure: imports only the engine', /^import \{[^}]*\} from '\.\/figures';$/m.test(src) && (src.match(/^import /gm) ?? []).length === 1);
  return out;
}
const MUTANTS = [
  ['tables are counted with the pictures', mut("const n = table ? (tables += 1) : (pictures += 1);", "const n = (pictures += 1);"), /^N1\b|^N2\b/],
  ['the numbers start again in each Section', mut("for (const s of sections) {", "for (const s of sections) { pictures = 0; tables = 0;"), /^N1\b|^N2\b/],
  ['a figure carries the wrong Section', mut("section: s.id, start", "section: sections[0].id, start"), /^R1\b/],
  ['the page is asked for the end, not the start', mut("pageIn(s.id, f.start)", "pageIn(s.id, f.end)"), /^P1\b/],
];
const base = await checks(REAL);
for (const [name, pass, detail] of base) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '  ' + J(detail ?? {})}`); }
for (const [what, src, re] of MUTANTS) {
  const res = await checks(src);
  const red = res.some(([name, pass]) => re.test(name) && !pass);
  total += 1; if (!red) failed += 1;
  console.log(`${red ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}`);
}
console.log(`\nFIGURES-ROWS-DEC23 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
