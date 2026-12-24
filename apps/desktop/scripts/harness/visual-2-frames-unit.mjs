// THE INK STUDIO 2.2, FRAMES, the parts with no browser (data D2, Nick, Nov 23: "shapes, arrows, frames ... saved as things she can still change tomorrow, not as flat ink"; slice 2's line: "draw, Cut,
// gutters, screen shapes, reading order"). The real store/inkFrame.ts, store/inkShape.ts and the read in store/ink.ts.
//   U1  a frame is a shape the read understands: four sharp corners like a box, and its corners are its handles
//   U2  screen shapes: Free keeps the drag; 4:3, 16:9, 2.39:1 and 9:16 hold their shape whichever way she drags
//   U3  a drag across parts top from bottom, a drag down parts left from right, the gutter between; her brush and ink kept
//   U4  a cut that misses (outside, covering less than half, or leaving a sliver) changes nothing
//   U5  a drag across a row cuts each frame it crosses; the other strokes stay, in their order
//   U6  reading order: tiers from the top, left to right; two stacked beside one tall are read down their column first
//   U7  nothing here listens for a key, saves or sends
// Run: node scripts/harness/visual-2-frames-unit.mjs   (from apps/desktop; browserless)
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
  new Function('require', 'module', 'exports', out)((p) => { if (stubs[p]) return stubs[p]; if (/\/mapLines$/.test(p)) return mapLines; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, fn) => {
  let pass = false, detail = '';
  try { const got = fn(); pass = !!got.pass; detail = JSON.stringify(got.detail ?? ''); } catch (e) { detail = String(e.message || e).slice(0, 120); }
  checks.push({ name, pass });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail && detail !== '""' ? `  [${detail}]` : ''}`);
};

const any = new Proxy({}, { get: () => ({}) });
const Ink = load(read('../../src/store/ink.ts'), any);
const Shape = load(read('../../src/store/inkShape.ts'), { './ink': Ink });
const F = load(read('../../src/store/inkFrame.ts') || 'export {};', { './ink': Ink, './inkShape': Shape });
const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const frame = (x0, y0, x1, y1, more = {}) => Shape.shapeStroke({ points: [], tip: 'pen', nib: 'regular', ink: 'sea', ...more }, { kind: 'frame', a: { x: x0, y: y0 }, b: { x: x1, y: y1 } }, 600);
const rect = (s) => ({ x0: Math.min(s.shape.a.x, s.shape.b.x), y0: Math.min(s.shape.a.y, s.shape.b.y), x1: Math.max(s.shape.a.x, s.shape.b.x), y1: Math.max(s.shape.a.y, s.shape.b.y) });
const round = (s) => { const r = rect(s); return [r.x0, r.y0, r.x1, r.y1].map((v) => Math.round(v * 1000) / 1000).join(); };
const GUT = 0.02;

ok('U1 a frame is read as a shape: a box\'s four sharp corners, handles at the corners', () => {
  const f = frame(0.1, 0.1, 0.5, 0.4);
  const box = Shape.shapeStroke({ points: [] }, { kind: 'box', a: f.shape.a, b: f.shape.b }, 600);
  return { pass: Ink.shapeOf(f)?.kind === 'frame' && f.points.length === 8 && JSON.stringify(f.points) === JSON.stringify(box.points) && Shape.shapeHandles(f.shape).length === 4 && Shape.moveHandle(f.shape, 2, { x: 0.7, y: 0.6 }).kind === 'frame' && !Shape.SHAPE_KINDS.includes('frame'), detail: { read: Ink.shapeOf(f)?.kind ?? null, n: f.points.length } };
});
ok('U2 Free keeps the drag; the screen shapes hold their shape in any direction', () => {
  const a = { x: 0.4, y: 0.4 };
  const ids = F.SCREEN_SHAPES.map((s) => s.id);
  const free = F.frameEnd(a, { x: 0.9, y: 0.45 }, F.screenRatio('free'));
  const held = ['4:3', '16:9', '2.39:1', '9:16'].map((id) => [[0.3, 0.05], [-0.3, 0.2], [0.05, -0.3], [-0.2, -0.2]].map(([dx, dy]) => {
    const b = F.frameEnd(a, { x: a.x + dx, y: a.y + dy }, F.screenRatio(id));
    const w = Math.abs(b.x - a.x), h = Math.abs(b.y - a.y);
    return near(w / h, F.screenRatio(id), 1e-6) && Math.sign(b.x - a.x) === Math.sign(dx) && Math.sign(b.y - a.y) === Math.sign(dy) && w >= Math.abs(dx) - 1e-9 && h >= Math.abs(dy) - 1e-9;
  }).every(Boolean));
  return { pass: ids.join() === 'free,4:3,16:9,2.39:1,9:16' && near(free.x, 0.9) && near(free.y, 0.45) && held.every(Boolean) && near(F.screenRatio('16:9'), 16 / 9) && near(F.screenRatio('2.39:1'), 2.39), detail: { ids, held } };
});
ok('U3 across parts top from bottom, down parts left from right, the gutter between; brush and ink kept', () => {
  const one = [frame(0.1, 0.1, 0.9, 0.7, { tip: 'marker', hex: '#AA3300', ink: undefined })];
  const across = F.cutFrames(one, { x: 0.05, y: 0.4 }, { x: 0.95, y: 0.42 }, GUT);
  const down = F.cutFrames(one, { x: 0.5, y: 0.05 }, { x: 0.52, y: 0.75 }, GUT);
  const kept = across.length === 2 && across.every((s) => s.tip === 'marker' && s.hex === '#AA3300' && s.shape.kind === 'frame' && s.points.length === 8);
  return { pass: across.map(round).join(';') === '0.1,0.1,0.9,0.4;0.1,0.42,0.9,0.7' && down.map(round).join(';') === '0.1,0.1,0.5,0.7;0.52,0.1,0.9,0.7' && kept, detail: { across: across.map(round), down: down.map(round) } };
});
ok('U4 a cut that misses changes nothing', () => {
  const one = [frame(0.1, 0.1, 0.9, 0.7), { points: [{ x: 0.2, y: 0.4 }, { x: 0.8, y: 0.4 }], tip: 'pen' }];
  const tries = [
    [{ x: 0.05, y: 0.85 }, { x: 0.95, y: 0.85 }],   // below it
    [{ x: 0.05, y: 0.4 }, { x: 0.35, y: 0.4 }],     // less than half across
    [{ x: 0.05, y: 0.115 }, { x: 0.95, y: 0.115 }], // would leave a sliver
    [{ x: 0.5, y: 0.4 }, { x: 0.5, y: 0.4 }],       // a tap
  ].map(([a, b]) => F.cutFrames(one, a, b, GUT) === one);
  return { pass: tries.every(Boolean), detail: tries };
});
ok('U5 a drag across a row cuts each it crosses; the rest stay in their order', () => {
  const line = { points: [{ x: 0.1, y: 0.9 }, { x: 0.9, y: 0.9 }], tip: 'pencil' };
  const rub = { points: [{ x: 0.2, y: 0.2 }], eraser: true };
  const all = [frame(0.05, 0.1, 0.45, 0.6), line, frame(0.55, 0.1, 0.95, 0.6), rub];
  const out = F.cutFrames(all, { x: 0.02, y: 0.35 }, { x: 0.98, y: 0.35 }, GUT);
  return { pass: out.length === 6 && out[2] === line && out[5] === rub && [out[0], out[1], out[3], out[4]].every((s) => s.shape?.kind === 'frame'), detail: out.map((s) => (s.shape ? round(s) : s.eraser ? 'rub' : 'ink')) };
});
ok('U6 reading order: tiers from the top, left to right; a stacked column before the tall one beside it', () => {
  const grid = [frame(0.52, 0.52, 0.9, 0.9), frame(0.1, 0.1, 0.48, 0.48), { points: [{ x: 0, y: 0 }], tip: 'pen' }, frame(0.1, 0.52, 0.48, 0.9), frame(0.52, 0.1, 0.9, 0.48)];
  const tall = [frame(0.52, 0.1, 0.9, 0.9), frame(0.1, 0.52, 0.48, 0.9), frame(0.1, 0.1, 0.48, 0.48)];
  const leftTall = [frame(0.52, 0.52, 0.9, 0.9), frame(0.1, 0.1, 0.48, 0.9), frame(0.52, 0.1, 0.9, 0.48)];
  const got = [F.readingOrder(grid), F.readingOrder(tall), F.readingOrder(leftTall)].map((x) => x.join());
  return { pass: got.join(';') === '1,4,3,0;2,1,0;1,2,0', detail: got };
});
ok('U7 no key, no save, nothing sent', () => {
  const src = read('../../src/store/inkFrame.ts');
  const code = src.replace(/\/\/.*$/gm, '');
  return { pass: src.length > 0 && !/key(down|up|press)|localStorage|sessionStorage|indexedDB|fetch\(|saveJournalEntry|saveBoardBoxes|setPref|document\.|window\./.test(code), detail: src.length };
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-2-FRAMES-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
