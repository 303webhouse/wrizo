// VISUAL 5.3, GROUP (Nick's yes of Dec 24: "the drawing remembers which strokes belong together"). The real store files, without a browser; her hand on the row is visual-5-arrange.mjs's.
//   G1  make them one: two or more taken strokes of ink get one short id; one stroke, or a group already whole, is nothing to do; a rub gets none
//   G2  take them apart: the word goes and nothing else of a stroke changes
//   G3  a catch of any of a group takes all of it (and Select lays the rubs over the whole with it)
//   G4  copied, a group is a group of its own: new ids, two groups stay two, what was copied from keeps its own
//   G5  a group is one thing to Line Up, and Select's row offers Group or Take Apart as it should
//   G6  every other act keeps the word: move, resize, turn, flip, a step back or forward
//   G7  what is read: a short plain id on ink and nothing else; anything else is left on the stroke and ignored
//   G8  her Undo knows a grouping from none, so an old step never writes over a grouping made elsewhere
//   M*  each mutant turns its own check red
// Run: node scripts/harness/visual-5-group-unit.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
function load(src, stubs = {}) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (stubs[p]) return stubs[p]; if (/\/inkAlong$/.test(p)) return { isAlong: () => false, onName: () => false, paintAlong: () => {} }; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const I = load(read('../../src/store/ink.ts'), { './mapLines': { MAP_LINES: [], paintMapLine: () => {} } });
const Sh = load(read('../../src/store/inkShape.ts'), { './ink': I });
const L = load(read('../../src/store/inkLetter.ts'), { './ink': I, './inkShape': Sh, './markRuns': { readLead: () => ({ tokens: [], length: 0 }), stripLine: (s) => s } });
const S = load(read('../../src/store/inkSelection.ts'), { './ink': I });
const SRC = { group: read('../../src/store/inkGroup.ts'), arrange: read('../../src/store/inkArrange.ts'), history: read('../../src/store/inkHistory.ts'), select: read('../../src/components/ink/inkSelect.ts') };

const W = 1000, PAPER = { minX: 0, maxX: 1, minY: 0, maxY: 1.4 };
const line = (x0, y0, x1, y1, extra = {}) => ({ points: [{ x: x0, y: y0 }, { x: x1, y: y1 }], ...extra });
const bare = ({ group, ...s }) => s;
const J = JSON.stringify;

function run(src) {
  const G = load(src.group), A = load(src.arrange, { './ink': I, './inkShape': Sh, './inkLetter': L, './inkSelection': S, './inkGroup': G }), H = load(src.history);
  const results = [];
  const ok = (name, fn) => {
    let pass = false, detail = '';
    try { const got = fn(); pass = !!got.pass; detail = J(got.detail ?? ''); } catch (e) { detail = String(e.message || e).slice(0, 160); }
    results.push({ name, pass, detail });
  };
  // three things far apart, and a rub over the first
  const a = line(0.1, 0.1, 0.2, 0.1, { tip: 'pencil', ink: 'sea' }), b = line(0.5, 0.5, 0.6, 0.5, { nib: 'broad' }), c = line(0.8, 0.9, 0.9, 0.9), r = line(0.12, 0.1, 0.14, 0.1, { eraser: true });
  const list = [a, b, c, r];
  const two = G.groupStrokes(list, [0, 1, 3], 'g-one');

  ok('G1 two or more taken strokes get one short id; one, or a group already whole, is nothing to do; a rub gets none', () => {
    const made = G.newGroup(), auto = G.groupStrokes(list, [0, 1]);
    return { pass: !!two && two[0].group === 'g-one' && two[1].group === 'g-one' && !('group' in two[2]) && !('group' in two[3]) && two[2] === c && G.groupStrokes(list, [0, 3], 'x') === null && G.groupStrokes(two, [0, 1], 'y') === null && /^[a-z0-9]{6,8}$/.test(made) && made !== G.newGroup() && auto[0].group === auto[1].group && G.groupStrokes(two, [0, 1, 2], 'all')?.filter((s) => s.group === 'all').length === 3 && a.group === undefined, detail: { made } };
  });
  ok('G2 taken apart, the word goes and nothing else of a stroke changes', () => {
    const back = G.ungroupStrokes(two, [0, 1, 3]);
    return { pass: !!back && J(back) === J(list) && back.every((s) => !('group' in s)) && G.ungroupStrokes(list, [0, 1]) === null && G.oneGroup(back, [0, 1]) === null, detail: {} };
  });
  ok('G3 a catch of any of a group takes all of it, in order; others stay out; Select lays the rubs over the whole with it', () => {
    const got = G.withGroups(two, [1]), rubbed = got.length && S.withErasers(two, got);
    return { pass: J(got) === '[0,1]' && J(G.withGroups(two, [2])) === '[2]' && J(G.withGroups(list, [1])) === '[1]' && J(rubbed) === '[0,1,3]'
      && /const ink = found\.filter\(\(i\) => !strokesRef\.current\[i\]\.eraser\), all = withGroups\(strokesRef\.current, ink\);\n\s*return all\.length === ink\.length \? found : withErasers\(strokesRef\.current, all\);/.test(src.select)
      && (src.select.match(/chosen = whole\(pick/g) ?? []).length === 2, detail: { got, rubbed } };
  });
  ok('G4 copied, a group is a group of its own: new ids, two groups stay two, and what was copied from keeps its own', () => {
    let n = 0; const id = () => `n${++n}`;
    const many = [{ ...a, group: 'p' }, { ...b, group: 'p' }, { ...c, group: 'q' }];
    const made = S.copySelection(many, [0, 1, 2], W), again = G.regrouped(made.next, made.indices, id);
    const [o, k] = [again.slice(0, 3), again.slice(3)];
    return { pass: again.length === 6 && J(o) === J(many) && k[0].group === 'n1' && k[1].group === 'n1' && k[2].group === 'n2' && n === 2 && /commit\(regrouped\(made\.next, made\.indices\), made\.indices\);/.test(src.select), detail: { groups: again.map((s) => s.group) } };
  });
  ok('G5 a group is one thing to Line Up; the row offers Group for two strokes and Take Apart for a whole group', () => {
    const offers = (l, t) => A.canArrange(l, t, W, PAPER).split(' ');
    const three = [{ ...a, group: 'p' }, { ...b, group: 'p' }, c];
    const lined = A.lineUp(three, [0, 1, 2], 'left', W);
    const gap = (l) => l[1].points[0].x - l[0].points[0].x;
    return { pass: A.piecesOf(three, [0, 1, 2], W).length === 2 && A.piecesOf(list, [0, 1, 2], W).length === 3 && !!lined && Math.abs(gap(lined) - gap(three)) < 1e-9 && Math.abs(Math.min(...lined[2].points.map((p) => p.x)) - 0.1) < 1e-9
      && offers(two, [0, 1]).includes('ungroup') && !offers(two, [0, 1]).includes('group') && offers(two, [0, 1, 2]).includes('group') && !offers(two, [0, 1, 2]).includes('ungroup') && offers(list, [0, 1]).includes('group') && !offers(list, [0]).includes('group') && !offers(list, [0]).includes('ungroup')
      && !offers(two, [0, 1]).includes('line') && /if \(act === 'group' \|\| act === 'ungroup'\) \{ const to = act === 'group' \? groupStrokes\(strokes, chosen\) : ungroupStrokes\(strokes, chosen\); if \(to\) commit\(to, chosen\); return; \}/.test(src.select), detail: { a: offers(two, [0, 1]), b: offers(two, [0, 1, 2]) } };
  });
  ok('G6 every other act keeps the word', () => {
    const kept = (l) => !!l && l.filter((s) => s.group === 'g-one').length === 2;
    const stepped = A.stepOrder([two[0], two[1], line(0.15, 0.05, 0.15, 0.15)], [0, 1], 'forward', W);
    return { pass: kept(I.translateGroup(two, [0, 1], 0.05, 0.05)) && kept(S.scaleSelection(two, [0, 1], { x: 0, y: 0 }, 1.2)) && kept(A.turnSelection(two, [0, 1], 'turn', W, PAPER)) && kept(A.turnSelection(two, [0, 1], 'flip', W, PAPER)) && kept(stepped?.next), detail: {} };
  });
  ok('G7 what is read is a short plain id on ink; anything else stays on the stroke and is ignored', () => {
    const odd = [{ ...a, group: 7 }, { ...a, group: 'x'.repeat(41) }, { ...a, group: 'two words' }, { ...a, group: '' }, { ...r, group: 'p' }, { ...a, group: { id: 'p' } }];
    const none = odd.every((s) => G.groupOf(s) === null) && G.groupOf({ ...a, group: 'ab-12' }) === 'ab-12' && G.groupOf(undefined) === null;
    const left = J(G.withGroups(odd, [0])) === '[0]' && G.ungroupStrokes(odd, [0, 1]) === null;
    return { pass: none && left, detail: { none, left } };
  });
  ok('G8 her Undo knows a grouping from none', () => ({ pass: H.inkMark(list) !== H.inkMark(two) && H.inkMark(two) === H.inkMark(JSON.parse(J(two))) && H.inkMark(list) === H.inkMark(list.map(bare)), detail: {} }));
  return results;
}

const checks = [...run(SRC)];
const MUTANTS = [
  ['M1 one stroke is a group', 'G1', 'group', 'if (taken.size < 2 || oneGroup(strokes, indices)) return null;', 'if (!taken.size) return null;'],
  ['M2 a rub is grouped', 'G1', 'group', "const ink = (strokes: Stroke[], indices: number[]) => indices.filter((i) => strokes[i] && !strokes[i].eraser);", 'const ink = (strokes: Stroke[], indices: number[]) => indices.filter((i) => strokes[i]);'],
  ['M3 taken apart, the word stays', 'G2', 'group', 'const { group: _gone, ...rest } = s; return rest;', 'return { ...s };'],
  ['M4 a catch takes one of them', 'G3', 'group', 'if (!want.size) return indices;', 'return indices;'],
  ['M5 a copy joins what it was copied from', 'G4', 'group', 'return { ...s, group: made.get(g)! };', 'return s;'],
  ['M6 two groups copied become one', 'G4', 'group', 'if (!made.has(g)) made.set(g, id());', "if (!made.has(g)) made.set(g, 'same');"],
  ['M7 Line Up takes a group apart', 'G5', 'arrange', 'if (had === undefined) first.set(g, i); else join(i, had);', 'first.set(g, i);'],
  ['M8 no way to take them apart', 'G5', 'arrange', "if (oneGroup(strokes, indices)) out.push('ungroup'); else if (ink.length > 1) out.push('group');", "if (ink.length > 1) out.push('group');"],
  ['M9 any word is a group', 'G7', 'group', "(s && !s.eraser && typeof s.group === 'string' && ID.test(s.group) ? s.group : null)", '((s?.group ? String(s.group) : null))'],
  ['M10 Undo is blind to grouping', 'G8', 'history', 'if (s.group) mark += `g${s.group}`;', ''],
];
for (const [name, target, file, from, to] of MUTANTS) {
  if (SRC[file].split(from).length !== 2) { checks.push({ name: `${name}: its line is in the file once`, pass: false, detail: from }); continue; }
  let red = [];
  try { red = run({ ...SRC, [file]: SRC[file].replace(from, () => to) }).filter((q) => !q.pass).map((q) => q.name.split(' ')[0]); } catch { red = [target]; }
  checks.push({ name: `${name} turns ${target} red`, pass: red.includes(target), detail: red.includes(target) ? '' : `red: ${red.join(' ') || 'none'}` });
}
for (const q of checks) console.log(`${q.pass ? 'PASS' : 'FAIL'}  ${q.name}${q.detail && q.detail !== '""' && q.detail !== '{}' ? `  [${q.detail}]` : ''}`);
const failed = checks.filter((q) => !q.pass).length;
console.log(`\nVISUAL-5-GROUP-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
