// THE INK STUDIO 2.4, SHAPES, the parts with no browser (data D2, Nick, Nov 23: "shapes, arrows ... saved as things she can still change tomorrow, not as flat ink"; Fable, Dec 3, 5:25 am: one optional
// `shape` on the stroke). The real store/ink.ts, store/inkShape.ts, store/inkSelection.ts and store/persistence/boards.ts.
//   U1  a `shape` that is not understood is not there: the stroke is read as ink
//   U2  line, arrow, box and circle make the points they should, from two ends
//   U3  painted by the same painter as ink, a box keeps sharp corners and an arrow a sharp tip (so a client that knows no shapes shows them rightly)
//   U4  move, resize, copy and the port to a Board carry the shape with the points, so the two never disagree
//   U5  a changed end moves that end alone; a dragged corner keeps the opposite corner
//   U6  a shape is drawn with the stroke she would have drawn: brush, ink and width kept, no pressure
//   U7  nothing here listens for a key, saves or sends
// Run: node scripts/harness/visual-2-shapes-unit.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
// the pen paints a map's river, road or border through store/mapLines.ts, which loads nothing: the real one, not a stand-in (NOMAD, Dec 24)
const mapLines = (() => { const m = { exports: {} }; new Function('module', 'exports', ts.transpileModule(fs.readFileSync(new URL('../../src/store/mapLines.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(m, m.exports); return m.exports; })();
const read = (p) => { try { return fs.readFileSync(new URL(p, import.meta.url), 'utf8'); } catch { return ''; } };
const anything = () => new Proxy(() => '', { get: (t, k) => (k === '__esModule' ? true : anything()) });
function load(src, stubs = {}, loose = false) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (stubs[p]) return stubs[p]; if (loose) return anything(); if (/\/mapLines$/.test(p)) return mapLines; if (/\/inkAlong$/.test(p)) return { isAlong: () => false, onName: () => false, paintAlong: () => {} }; throw new Error('unstubbed import ' + p); }, m, m.exports);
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
let S = {};
try { S = load(read('../../src/store/inkShape.ts') || 'export {};', { './ink': I }); } catch (e) { console.log('inkShape.ts did not load:', e.message); }
const Sel = load(read('../../src/store/inkSelection.ts'), { './ink': I, './inkShape': S });
const Boards = load(read('../../src/store/persistence/boards.ts'), { '../inkShape': S, '../ink': I }, true);

const W = 1000;
const near = (a, b, t = 0.001) => !!a && !!b && Math.abs(a.x - b.x) <= t && Math.abs(a.y - b.y) <= t;
const P = (x, y) => ({ x, y });
const A = P(0.1, 0.2), B = P(0.4, 0.3);
const made = (kind, a = A, b = B, base = {}) => S.shapeStroke(base, { kind, a, b }, W);
const bounds = (pts) => ({ x0: Math.min(...pts.map((p) => p.x)), y0: Math.min(...pts.map((p) => p.y)), x1: Math.max(...pts.map((p) => p.x)), y1: Math.max(...pts.map((p) => p.y)) });
// the painter's own path, sampled: what actually reaches the canvas
function painted(stroke) {
  const path = [];
  let at = { x: 0, y: 0 };
  const lineTo = (x, y) => { for (let k = 1; k <= 100; k++) path.push({ x: at.x + ((x - at.x) * k) / 100, y: at.y + ((y - at.y) * k) / 100 }); at = { x, y }; };
  const ctx = new Proxy({
    moveTo: (x, y) => { at = { x, y }; path.push(at); },
    lineTo,
    quadraticCurveTo: (cx, cy, x, y) => { const s = at; for (let k = 1; k <= 100; k++) { const t = k / 100, u = 1 - t; path.push({ x: u * u * s.x + 2 * u * t * cx + t * t * x, y: u * u * s.y + 2 * u * t * cy + t * t * y }); } at = { x, y }; },
  }, { get: (o, k) => o[k] ?? (() => {}), set: () => true });
  I.renderStroke(ctx, stroke, W, '#000000');
  return path;
}
const reaches = (path, p) => Math.min(...path.map((q) => Math.hypot(q.x - p.x * W, q.y - p.y * W)));

ok('U1 an unknown or broken shape is read as plain ink', () => {
  const good = S.shapeOf({ points: [], shape: { kind: 'box', a: A, b: B } });
  const bad = [undefined, null, 'box', { kind: 'star', a: A, b: B }, { kind: 'line', a: A }, { kind: 'line', a: A, b: { x: 'x', y: 1 } }].map((shape) => S.shapeOf({ points: [], shape }));
  return { pass: good?.kind === 'box' && bad.every((x) => x === null), detail: { good: good?.kind ?? null, bad } };
});
ok('U2 four shapes from two ends', () => {
  const line = made('line').points, box = made('box').points, oval = made('circle').points, arrow = made('arrow').points;
  const bb = bounds(box), ob = bounds(oval);
  const onBox = box.every((p) => Math.abs(p.x - A.x) < 1e-9 || Math.abs(p.x - B.x) < 1e-9 || Math.abs(p.y - A.y) < 1e-9 || Math.abs(p.y - B.y) < 1e-9);
  const cx = (A.x + B.x) / 2, cy = (A.y + B.y) / 2, rx = (B.x - A.x) / 2, ry = (B.y - A.y) / 2;
  const onOval = oval.every((p) => Math.abs(Math.hypot((p.x - cx) / rx, (p.y - cy) / ry) - 1) < 0.01);
  const head = arrow.filter((p) => !near(p, A) && !near(p, B));
  const behind = head.every((h) => Math.hypot(h.x - B.x, h.y - B.y) * W <= 40 && (h.x - B.x) * (A.x - B.x) + (h.y - B.y) * (A.y - B.y) > 0);
  return {
    pass: line.length === 2 && near(line[0], A) && near(line[1], B) && onBox && near(P(bb.x0, bb.y0), A) && near(P(bb.x1, bb.y1), B) && oval.length >= 24 && onOval && near(P(ob.x0, ob.y0), A, 0.002) && near(P(ob.x1, ob.y1), B, 0.002) && near(arrow[0], A) && arrow.some((p) => near(p, B)) && head.length >= 2 && behind,
    detail: { line: line.length, box: box.length, oval: oval.length, head: head.length, onBox, onOval, behind },
  };
});
ok('U3 the ink painter keeps the corners and the tip sharp', () => {
  const corners = [A, P(B.x, A.y), B, P(A.x, B.y)], box = painted(made('box'));
  const arrow = made('arrow'), tip = reaches(painted(arrow), B);
  const wings = arrow.points.filter((p) => !near(p, A) && !near(p, B)).map((p) => reaches(painted(arrow), p));
  const off = corners.map((c) => Math.round(reaches(box, c) * 100) / 100);
  return { pass: off.every((d) => d <= 0.5) && tip <= 0.5 && wings.every((d) => d <= 0.5), detail: { off, tip, wings } };
});
ok('U4 move, resize, copy and the port keep the shape with its points', () => {
  const s = made('box');
  const agree = (st) => { const b = bounds(st.points), e = st.shape; return !!e && near(P(b.x0, b.y0), P(Math.min(e.a.x, e.b.x), Math.min(e.a.y, e.b.y))) && near(P(b.x1, b.y1), P(Math.max(e.a.x, e.b.x), Math.max(e.a.y, e.b.y))); };
  const moved = I.translateGroup([s], [0], 0.2, 0.1)[0];
  const sized = Sel.scaleSelection([s], [0], A, 2)[0];
  const copied = Sel.copySelection([s], [0], W).next[1];
  const ported = Boards.renormalizeStrokesForBox([s]).strokes[0];
  const changed = moved.shape && near(moved.shape.a, P(0.3, 0.3)) && near(sized.shape.b, P(0.7, 0.4)) && near(copied.shape.a, P(A.x + 0.012, A.y + 0.012)) && near(ported.shape.a, P(0, 0));
  return { pass: !!changed && [moved, sized, copied, ported].every(agree), detail: { moved: agree(moved), sized: agree(sized), copied: agree(copied), ported: agree(ported) } };
});
ok('U5 an end moves alone; a corner keeps the opposite corner', () => {
  const to = P(0.7, 0.6);
  const line = { kind: 'line', a: A, b: B }, box = { kind: 'box', a: A, b: B };
  const ends = S.shapeHandles(line), corners = S.shapeHandles(box);
  const l = S.moveHandle(line, 1, to), b = S.moveHandle(box, 1, to);   // corner 1 is (b.x, a.y); its opposite is (a.x, b.y)
  const bc = S.shapeHandles(b);
  return { pass: ends.length === 2 && corners.length === 4 && near(l.a, A) && near(l.b, to) && l.kind === 'line' && bc.some((c) => near(c, P(A.x, B.y))) && bc.some((c) => near(c, to)), detail: { ends: ends.length, corners: corners.length, l, b } };
});
ok('U6 drawn with her brush, ink and width; no pressure; a near-square circle is round', () => {
  const s = made('arrow', A, B, { tip: 'marker', nib: 'broad', hex: '#336699', alpha: 0.5, press: true, points: [{ x: 0, y: 0, p: 0.2 }] });
  const round = S.roundEnd(P(0.1, 0.1), P(0.3, 0.29)), oval = S.roundEnd(P(0.1, 0.1), P(0.3, 0.18));
  return { pass: s.tip === 'marker' && s.nib === 'broad' && s.hex === '#336699' && s.alpha === 0.5 && s.press === undefined && s.points.every((p) => p.p === undefined) && s.shape.kind === 'arrow' && near(round, P(0.3, 0.3)) && near(oval, P(0.3, 0.18)), detail: { round, oval } };
});
ok('U7 no key, no save, nothing sent', () => {
  const src = read('../../src/store/inkShape.ts');
  const code = src.replace(/\/\/.*$/gm, '');
  return { pass: src.length > 0 && !/key(down|up|press)|localStorage|sessionStorage|indexedDB|fetch\(|saveJournalEntry|setPref/.test(code), detail: src.length };
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-2-SHAPES-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
