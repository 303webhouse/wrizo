// THE INK STUDIO 1b.3, SELECT, the geometry alone (Fable, Dec 2, 2:08 pm: "loop, box, move, resize, copy, delete"). The real store/ink.ts and store/inkSelection.ts, without a browser.
//   G1  a loop or a box takes a stroke with half or more of its length inside, and leaves the rest
//   G2  an erase that touches what is taken comes with it; one far away does not
//   G3  a tap takes the one stroke under it
//   G4  resize scales about the fixed corner, the line weight with it (a client that reads only the nib gets the nearest); a resized erase keeps its gap in proportion
//   G5  copy: new strokes beside the old, which are untouched; with an erase among them the copy goes clear below and cannot rub the originals
//   G6  delete takes the ink and any erase left with nothing to rub; an erase still rubbing other ink stays
//   G7  nothing here listens for a key, saves or sends
// Run: node scripts/harness/visual-1b-select-unit.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
// the pen paints a map's river, road or border through store/mapLines.ts, which loads nothing: the real one, not a stand-in (NOMAD, Dec 24)
const mapLines = (() => { const m = { exports: {} }; new Function('module', 'exports', ts.transpileModule(fs.readFileSync(new URL('../../src/store/mapLines.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(m, m.exports); return m.exports; })();
const read = (p) => { try { return fs.readFileSync(new URL(p, import.meta.url), 'utf8'); } catch { return ''; } };
function load(src, stubs = {}) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (stubs[p]) return stubs[p]; if (/\/mapLines$/.test(p)) return mapLines; if (/\/inkAlong$/.test(p)) return { isAlong: () => false, onName: () => false, paintAlong: () => {} }; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, fn) => {
  let pass = false, detail = '';
  try { const got = fn(); pass = !!got.pass; detail = JSON.stringify(got.detail ?? ''); } catch (e) { detail = String(e.message || e).slice(0, 120); }
  checks.push({ name, pass });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail && detail !== '""' ? `  [${detail}]` : ''}`);
};

const I = load(read('../../src/store/ink.ts'));
const S = load(read('../../src/store/inkSelection.ts') || 'export {};', { './ink': I });
const W = 1000;
const line = (x0, y0, x1, y1, extra = {}) => ({ points: [{ x: x0, y: y0 }, { x: x1, y: y1 }], ...extra });
const poly = [{ x: 0.05, y: 0.05 }, { x: 0.4, y: 0.05 }, { x: 0.4, y: 0.3 }, { x: 0.05, y: 0.3 }];
const A = line(0.1, 0.1, 0.3, 0.1), B = line(0.1, 0.2, 0.3, 0.2), C = line(0.6, 0.6, 0.8, 0.6), HALF = line(0.3, 0.25, 0.48, 0.25), MOSTLY_OUT = line(0.35, 0.15, 0.9, 0.15);
const near = line(0.2, 0.09, 0.2, 0.11, { eraser: true }), far = line(0.7, 0.59, 0.7, 0.61, { eraser: true });

ok('G1 half or more inside is taken, less is left', () => { const got = S.pickInShape([A, B, C, HALF, MOSTLY_OUT], poly, W); return { pass: JSON.stringify(got) === '[0,1,3]', detail: got }; });
ok('G2 a touching erase comes along; a far one stays', () => { const got = S.pickInShape([A, C, near, far], poly, W); return { pass: JSON.stringify(got) === '[0,2]', detail: got }; });
ok('G3 a tap takes the one stroke under it', () => { const got = S.pickAt([A, B, C], 0.2, 0.201, W), none = S.pickAt([A, B, C], 0.5, 0.45, W); return { pass: JSON.stringify(got) === '[1]' && none.length === 0, detail: { got, none } }; });
ok('G4 resize scales points and weights about the fixed corner', () => {
  const list = [line(0.1, 0.1, 0.3, 0.1, { nib: 'fine' }), near, C];
  const next = S.scaleSelection(list, [0, 1], { x: 0.1, y: 0.1 }, 2);
  const a = next[0], e = next[1];
  return { pass: Math.abs(a.points[1].x - 0.5) < 1e-9 && a.points[0].x === 0.1 && Math.abs(a.size - 1.8) < 1e-9 && a.nib === 'regular' && I.strokeWidth(e) === 44 && next[2] === C && list[0].points[1].x === 0.3 && I.strokeWidth(near) === I.ERASER_WIDTH, detail: { size: a.size, nib: a.nib, eraser: I.strokeWidth(e) } };
});
ok('G5 copy leaves the originals; with an erase it goes clear below, behind', () => {
  const plain = S.copySelection([A, B, C], [0, 1], W);
  const p = plain.next[plain.indices[0]];
  const clean = plain.next.length === 5 && plain.next[0] === A && plain.next[2] === C && JSON.stringify(plain.indices) === '[3,4]' && Math.abs((p.points[0].x - A.points[0].x) * W - 12) < 0.01 && Math.abs((p.points[0].y - A.points[0].y) * W - 12) < 0.01;
  const rubbed = S.copySelection([A, near, C], [0, 1], W);
  const ink = rubbed.next[rubbed.indices[0]], rub = rubbed.next[rubbed.indices[1]];
  const below = rubbed.next.length === 5 && JSON.stringify(rubbed.indices) === '[0,1]' && !!rub.eraser && ink.points[0].y > A.points[0].y + 0.01 && rubbed.next[2] === A;
  return { pass: clean && below, detail: { clean, below } };
});
ok('G6 delete takes the ink and the erase left idle; one still rubbing other ink stays', () => {
  const idle = S.deleteSelection([A, near, C], [0, 1]);
  const wide = line(0.2, 0.05, 0.2, 0.25, { eraser: true });
  const busy = S.deleteSelection([A, B, wide], [0, 2]);
  return { pass: idle.length === 1 && idle[0] === C && busy.length === 2 && busy[0] === B && busy[1] === wide, detail: { idle: idle.length, busy: busy.length } };
});
ok('G7 no key, no save, nothing sent', () => {
  const src = [read('../../src/store/inkSelection.ts'), read('../../src/components/ink/inkSelect.ts'), read('../../src/components/ink/inkTool.ts')];
  const code = src.join('\n').replace(/\/\/.*$/gm, '');
  return { pass: src.every((s) => s.length > 0) && !/key(down|up|press)|localStorage|sessionStorage|indexedDB|fetch\(|saveJournalEntry|setPref/.test(code), detail: src.map((s) => s.length > 0) };
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-1B-SELECT-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
