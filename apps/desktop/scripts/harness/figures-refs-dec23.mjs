// FIGURES TIP 6, "SEE FIGURE 1" AFTER A MOVE, BROWSERLESS (INK, Dec 23): store/figureRefs.ts, the pure half.
//   M  MARKS     a piece's figures in order with their block's own words and their number as the list numbers them (pictures and charts together, tables alone)
//   R  RENUMBER  the same figures in another order give the old to new number map (a swap is two entries); an addition, a removal, an edit, or no change gives null; two alike figures are one another's
//   F  FIND      "Figure 3" and "Table 2" in her sentences in any case; never in a figure's own lines, "Figure 3.2", "Figures 1 and 2" or a longer number
//   P  PLACES    each sentence that still says an old number, with the words round it, old and new, by Section
//   C  CHANGE    all of a Section's stale numbers changed at once from the old words, a swap really swapping; every other character as it was
// Run: node scripts/harness/figures-refs-dec23.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(path.resolve(here, '..', '..'), 'src');
const esbuild = createRequire(createRequire(path.join(path.resolve(here, '..', '..'), 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const J = JSON.stringify;
const REAL = lf(fs.readFileSync(path.join(SRC, 'store', 'figureRefs.ts'), 'utf8'));
let n = 0, total = 0, failed = 0;
async function load(src) {
  try {
    const res = await esbuild.build({ stdin: { contents: "export * from './store/figureRefs'; export * from './store/figures';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node',
      plugins: [{ name: 'src', setup(b) { b.onLoad({ filter: /store[\\/]figureRefs\.ts$/ }, () => ({ contents: src, loader: 'ts' })); } }] });
    return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 140) }; }
}
const mut = (from, to) => { if (!REAL.includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 60)); return REAL.replace(from, to); };

async function checks(src) {
  const F = await load(src);
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (F.error) { ok('M: the module loads', false, F.error); return out; }
  const P1 = F.makePicture('ab12cd34ef', 640, 480, 'Quay');
  const T1 = F.makeTable(['Port', 'Tonnes'], [['Salt', '12']], 'Cargo');
  const C1 = F.makeChart('bars', [{ label: 'a', value: 1 }, { label: 'b', value: 2 }], 'Sales');
  const T2 = F.makeTable(['Year', 'Boats'], [['1841', '9']], 'Boats');
  const page = (...parts) => parts.join('\n\n');
  const A = [{ id: 's1', text: page('Intro, see Figure 2 and Table 1.', P1, 'Middle.', T1, C1, T2, 'End, as Figure 1 shows.') }];
  const marks = F.marksOf(A);
  ok('M1 figures in order: pictures and charts count together, tables alone; each carries its own block\'s words', marks.length === 4 && J(marks.map((m) => m.label)) === J(['Figure 1', 'Table 1', 'Figure 2', 'Table 2']) && marks[0].sig === P1 && marks[1].sig === T1 && marks[2].sig === C1, marks.map((m) => m.label));
  const two = F.marksOf([{ id: 'a', text: page(P1) }, { id: 'b', text: page(T1, C1) }]);
  ok('M2 the numbers run on over the Sections of a piece', J(two.map((m) => m.label)) === J(['Figure 1', 'Table 1', 'Figure 2']), two.map((m) => m.label));

  const moved = F.marksOf([{ id: 's1', text: page('x', C1, 'y', T1, P1, T2) }]);   // C1 first, then T1, then P1, T2: chart is Figure 1, picture Figure 2
  const map = F.renumbered(marks, moved);
  ok('R1 the same figures in another order: the old numbers go to the new (a swap is two entries); a table that did not move is not in it', !!map && map.get('Figure 1') === 'Figure 2' && map.get('Figure 2') === 'Figure 1' && !map.has('Table 1') && !map.has('Table 2') && map.size === 2, map && [...map]);
  ok('R2 nothing moved, a figure added, a figure taken out, a figure\'s words changed: no map', F.renumbered(marks, marks) === null && F.renumbered(marks, moved.slice(0, 3)) === null && F.renumbered(marks, [...moved, { sig: 'x', label: 'Figure 3' }]) === null && F.renumbered(marks, moved.map((m, i) => (i === 0 ? { ...m, sig: m.sig + ' ' } : m))) === null);
  const twin = F.marksOf([{ id: 's', text: page(P1, T1, P1) }]);
  ok('R3 two figures with the same words are one another\'s: a piece of twins that did not move gives no map; one that did, moved, gives one', F.renumbered(twin, twin) === null && F.renumbered(F.marksOf([{ id: 's', text: page(P1, T1, C1) }]), F.marksOf([{ id: 's', text: page(C1, T1, P1) }]))?.size === 2);

  const refs = F.referencesIn(page('See Figure 1, then table 2 and FIGURE 3. Not Figure 3.2, not Figure 1234, not Figures 1 and 2, not Figure one.', T1, 'See Figure 9.'));
  ok('F1 "Figure n" and "Table n" in her sentences in any case; never a decimal, a longer number, a plural or a word; never in a figure\'s own lines', J(refs.map((r) => [r.word, r.n])) === J([['Figure', 1], ['table', 2], ['FIGURE', 3], ['Figure', 9]]), refs);
  const lookalike = F.referencesIn(F.makeTable(['Figure 1', 'x'], [['Table 2', 'y']], 'Figure 3 in the lines'));
  ok('F2 a figure\'s own lines that say "Figure 1" are not her sentences', lookalike.length === 0, lookalike);

  const text = page('Before the new year (see Figure 1). Too shallow (Figure 2). As in figure 1, and Table 1.', P1, 'More.', C1);
  const swap = new Map([['Figure 1', 'Figure 2'], ['Figure 2', 'Figure 1']]);
  const places = F.stalePlaces([{ id: 's1', text }, { id: 's2', text: 'Later: Figure 2.' }], swap);
  ok('P1 each sentence with an old number that changed is a place, with the words round it, old and new, and its Section; a number that did not change is not', places.length === 4 && J(places.map((p) => [p.section, p.old, p.next])) === J([['s1', 'Figure 1', 'Figure 2'], ['s1', 'Figure 2', 'Figure 1'], ['s1', 'figure 1', 'figure 2'], ['s2', 'Figure 2', 'Figure 1']]) && places[0].before.endsWith('(see ') && places[0].after.startsWith(').'), places);
  ok('P2 words far from the place are cut at the edge with a mark and never in the middle of a word', (() => { const long = F.stalePlaces([{ id: 's', text: 'abcdefghij klmnopqrst uvwxyzabcd efghijklmn opqrstuvwx see Figure 1 and then some more words follow here for a good while longer' }], swap)[0]; return long.before === '…opqrstuvwx see ' && long.after.endsWith('…') && long.before.length <= 26; })());

  const changed = F.changeAll(text, swap);
  ok('C1 every stale number is changed at once from the old words (a swap swaps); the case is kept; nothing else is touched, the figures\' own lines least', changed === text.replace('Figure 1).', 'Figure 2).').replace('(Figure 2)', '(Figure 1)').replace('figure 1,', 'figure 2,') && changed.includes(P1) && F.changeAll(text, new Map()) === text, changed);
  ok('C2 a second change with the new map brings the words back (a move and its undo)', F.changeAll(changed, swap) === text);
  return out;
}

const MUTANTS = [
  ['a table is numbered with the pictures', mut("label: `${table ? 'Table' : 'Figure'} ${table ? (tables += 1) : (figures += 1)}`", "label: `${table ? 'Table' : 'Figure'} ${(figures += 1)}`"), /^M1\b|^M2\b/],
  ['a figure added is taken for a move', mut("if (before.length !== after.length || before.length < 2) return null;", "if (before.length < 2) return null;"), /^R2\b/],
  ['a figure with other words is taken for the same', mut("if (!q || q.length === 0) return null;", "if (!q || q.length === 0) continue;"), /^R2\b/],
  ['twins are matched to the first', mut("const was = q.shift() as string;", "const was = q[0] as string;"), /^R3\b/],
  ['a decimal is taken for a number', mut("(?![\\d.]\\d|\\d)", "(?!\\d)"), /^F1\b/],
  ['a figure\'s own lines are read as sentences', mut("if (skip.some(([a, b]) => start >= a && start < b)) continue;", ""), /^F1\b|^F2\b/],
  ['a stale number is read one by one from the new words (a swap is lost)', mut("  let out = text;\n  const refs = referencesIn(text).reverse();", "  let out = text;\n  for (const [o, w] of map) out = out.split(o).join(w);\n  const refs = referencesIn(out).filter(() => false);"), /^C1\b/],
  ['the case of her word is not kept', mut("`${asCase(word, label.slice(0, at))} ${label.slice(at + 1)}`", "label"), /^C1\b/],
  ['a word is cut in half at the edge', mut("`…${cut.replace(/^\\S*\\s/, '')}`", "`…${cut}`"), /^P2\b/],
];
const base = await checks(REAL);
for (const [name, pass, detail] of base) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '  ' + J(detail ?? {}).slice(0, 700)}`); }
for (const [what, src, re] of MUTANTS) {
  const res = await checks(src).catch((e) => [['CRASH ' + String(e.message).slice(0, 60), false]]);
  const red = res.some(([name, pass]) => (re.test(name) || name.startsWith('CRASH')) && !pass);
  total += 1; if (!red) failed += 1;
  console.log(`${red ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}`);
}
console.log(`\nFIGURES-REFS-DEC23 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
