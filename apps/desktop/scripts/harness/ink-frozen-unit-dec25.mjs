// STORED POINTS ARE NEVER CHANGED IN PLACE (Fable, Dec 25, 7:14: a Page's copy now shares her drawing's points with the store). The real store files, without a browser; her hand on them is ink-frozen-live-dec25.mjs's.
// Her drawing is frozen all the way down, and every act runs over a copy of it: any act that wrote into a point, a shape or a letter she already had would throw, and the drawing must read the same afterwards.
//   F0  a copy of a stored Page shares its points with the store (the premise: freezing the store's freezes every reader's)
//   F1  draw, rub, delete   F2  move   F3  resize, turn, flip   F4  a shape's and a letter's handle   F5  Group, take apart, copy, regroup
//   F6  line up, send back, bring forward   F7  Undo and Redo of each
//   M1  the mutant: a move that writes into her points turns F2 red
// Run: node scripts/harness/ink-frozen-unit-dec25.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
function load(src, stubs = {}) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (stubs[p]) return stubs[p]; if (/\/inkAlong$/.test(p)) return { isAlong: () => false, onName: () => false, paintAlong: () => {} }; throw new Error('unexpected import ' + p); }, m, m.exports);
  return m.exports;
}
const J = JSON.stringify;
const INK = read('../../src/store/ink.ts');
const core = read('../../src/store/persistence/core.ts');
const block = core.slice(core.indexOf('const COPY_LATER'), core.indexOf('export function generateId'));
const { clone } = load("import { cloneJson } from './cloneJson';\n" + block, { './cloneJson': load(read('../../src/store/persistence/cloneJson.ts')) });

const freeze = (v) => { if (v && typeof v === 'object' && !Object.isFrozen(v)) { for (const k of Object.keys(v)) freeze(v[k]); Object.freeze(v); } return v; };
const W = 1000, PAPER = { minX: 0, maxX: 1, minY: 0, maxY: 1.4 };
const line = (x0, y0, x1, y1, extra = {}) => ({ points: [{ x: x0, y: y0 }, { x: x1, y: y1 }], ...extra });

function run(inkSrc) {
  const I = load(inkSrc, { './mapLines': { MAP_LINES: [], paintMapLine: () => {} } });
  const Sh = load(read('../../src/store/inkShape.ts'), { './ink': I });
  const L = load(read('../../src/store/inkLetter.ts'), { './ink': I, './inkShape': Sh, './markRuns': { readLead: () => ({ tokens: [], length: 0 }), stripLine: (s) => s } });
  const S = load(read('../../src/store/inkSelection.ts'), { './ink': I });
  const G = load(read('../../src/store/inkGroup.ts'));
  const A = load(read('../../src/store/inkArrange.ts'), { './ink': I, './inkShape': Sh, './inkLetter': L, './inkSelection': S, './inkGroup': G });
  const H = load(read('../../src/store/inkHistory.ts'));

  // a drawing of seventy strokes (past the line where the copy is put off), a shape, a balloon, a group and a rub
  const strokes = Array.from({ length: 66 }, (_, i) => line(0.05 + (i % 11) * 0.08, 0.05 + Math.floor(i / 11) * 0.09, 0.1 + (i % 11) * 0.08, 0.08 + Math.floor(i / 11) * 0.09, i < 2 ? { group: 'g-a' } : {}));
  strokes.push(Sh.shapeStroke({ points: [], ink: 'sea' }, { kind: 'box', a: { x: 0.2, y: 0.7 }, b: { x: 0.4, y: 0.9 } }, W));
  strokes.push(L.letterStroke({ points: [] }, { ...L.newLetter('speech', { x: 0.5, y: 0.7 }, { x: 0.8, y: 0.9 }, W, false), text: 'Low water.' }));
  strokes.push(line(0.06, 0.06, 0.09, 0.07, { eraser: true }), line(0.9, 1.1, 0.95, 1.2));
  const record = { id: 'p', text: 'x', strokes };
  strokes.push(line(0.45, 0.08, 0.5, 0.05));
  freeze(record);
  const was = J(record);
  const results = [];
  const ok = (name, fn) => {
    let pass = false, detail = '';
    try {
      const copy = clone(record).strokes;
      const got = fn(copy), all = got === true || (!!got && Object.values(got).every(Boolean));
      pass = all && J(record) === was; detail = J({ got, unchanged: J(record) === was });
    } catch (e) { detail = String(e.message || e).slice(0, 160); }
    results.push({ name, pass, detail });
  };
  const steps = (before, after) => { const h = H.inkHistoryFor('k' + Math.random(), before); H.inkStep(h, before, after); const back = H.inkTurn(h, after, 'undo'), again = back && H.inkTurn(h, back, 'redo'); return !!back && !!again && J(back) === J(before) && J(again) === J(after); };
  const idx = [0, 1, 66, 67];

  results.push({ name: "F0 a copy of a stored Page shares its points with the store", pass: (() => { const c = clone(record).strokes; return c.length === strokes.length && c !== strokes && c[0] !== strokes[0] && c[0].points !== strokes[0].points && c[0].points[0] === strokes[0].points[0]; })(), detail: '' });
  ok('F1 draw, rub, delete: nothing she had is written into', (c) => { const drawn = [...c, line(0.3, 0.3, 0.35, 0.4)], rubbed = [...drawn, line(0.1, 0.1, 0.2, 0.2, { eraser: true })]; const gone = S.deleteSelection(rubbed, S.withErasers(rubbed, [3])); return drawn.length === c.length + 1 && gone.length < rubbed.length && steps(c, drawn) && steps(drawn, rubbed) && steps(rubbed, gone); });
  ok('F2 move', (c) => { const moved = I.translateGroup(c, idx, 0.05, 0.02), one = I.mapStroke(c[67], (p) => ({ x: p.x + 0.1, y: p.y })); return J(moved) !== J(c) && J(one) !== J(c[67]) && steps(c, moved); });
  ok('F3 resize, turn, flip', (c) => { const sized = S.scaleSelection(c, idx, { x: 0, y: 0 }, 1.3), few = [0, 1, 2, 66], turn = A.turnSelection(c, few, 'turn', W, PAPER), flip = A.turnSelection(c, few, 'flip', W, PAPER); return { sized: J(sized) !== J(c) && steps(c, sized), turn: !!turn && steps(c, turn), flip: !!flip && steps(c, flip) }; });
  ok("F4 a shape's and a letter's handle", (c) => { const a = L.withHandle(c[66], 1, { x: 0.45, y: 0.95 }, W), b = L.withHandle(c[67], 1, { x: 0.85, y: 0.95 }, W); const next = c.map((s, i) => (i === 66 ? a : i === 67 ? b : s)); return J(a) !== J(c[66]) && J(b) !== J(c[67]) && steps(c, next); });
  ok('F5 Group, take apart, copy, regroup', (c) => { const made = G.groupStrokes(c, [2, 3, 4], 'g-b'), apart = made && G.ungroupStrokes(made, [2, 3, 4]); const cp = S.copySelection(c, [0, 1], W), again = G.regrouped(cp.next, cp.indices, () => 'g-c'); return !!made && !!apart && again.length === c.length + 2 && steps(c, made) && steps(made, apart) && steps(c, again); });
  ok('F6 line up, send back, bring forward', (c) => { const up = A.lineUp(c, [2, 14, 27], 'left', W), over = A.stepOrder(c, [5], 'forward', W), under = A.stepOrder(c, [c.length - 1], 'back', W); return { up: !!up && steps(c, up), forward: !!over && steps(c, over.next), back: !!under && steps(c, under.next) }; });
  ok('F7 Undo and Redo over several steps', (c) => { const h = H.inkHistoryFor('many', c); let now = c; const states = [c]; for (let k = 0; k < 4; k++) { const next = I.translateGroup(now, [k], 0.01, 0.01); H.inkStep(h, now, next); now = next; states.push(next); } for (let k = 3; k >= 0; k--) { now = H.inkTurn(h, now, 'undo'); if (J(now) !== J(states[k])) return false; } for (let k = 1; k <= 4; k++) { now = H.inkTurn(h, now, 'redo'); if (J(now) !== J(states[k])) return false; } return true; });
  return results;
}

const real = run(INK);
const bad = real.filter((r) => !r.pass);
const mutant = INK.replace('points: stroke.points.map((p) => ({ ...p, ...at(p) }))', 'points: stroke.points.map((p) => Object.assign(p, at(p)))');
const m1 = mutant !== INK && run(mutant).find((r) => r.name === 'F2 move')?.pass === false;
for (const r of real) console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}${r.pass ? '' : '  -- ' + r.detail}`);
console.log(`${m1 ? 'PASS' : 'FAIL'}  M1 a move that writes into her points turns F2 red`);
const fails = bad.length + (m1 ? 0 : 1);
console.log(fails ? `\nINK-FROZEN-UNIT VERIFY: FAIL - ${fails}/${real.length + 1} failed` : `\nINK-FROZEN-UNIT VERIFY: PASS (${real.length + 1} checks)`);
process.exit(fails ? 1 : 0);
