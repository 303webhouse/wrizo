// THE INK STUDIO 1b.1, PEN PRESSURE (data D1, ruled yes Nov 23: "how hard she pressed"; Fable, Dec 2, 11:14 pm: one optional `press: true` on a stroke, written only for a real pen;
// old strokes move no pixel; keep fewer points on straight runs). The real store/ink.ts, transpiled and run against a recording canvas.
//   R1  a stroke without `press` paints as it always has, even when its points carry p: one line, the tip's own width, nothing filled
//   R2  a `press` stroke is one filled shape, wider where she pressed harder; at half pressure it is the tip's own width
//   R3  a see-through tip (pencil) lays its body down in ONE fill, so no joint paints twice
//   R4  a marker and an eraser stay flat, whatever the stroke says
//   T1  straight runs keep fewer points: no gap over 24 px, and every point dropped lies on what is kept
//   T2  a corner keeps itself and its neighbours, so the curve drawn through it is the same
//   T3  a curve and a change of pressure keep the points that carry them
// Run: node scripts/harness/visual-1b-press-unit.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
// the pen paints a map's river, road or border through store/mapLines.ts, which loads nothing: the real one, not a stand-in (NOMAD, Dec 24)
const mapLines = (() => { const m = { exports: {} }; new Function('module', 'exports', ts.transpileModule(fs.readFileSync(new URL('../../src/store/mapLines.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(m, m.exports); return m.exports; })();
const src = fs.readFileSync(new URL('../../src/store/ink.ts', import.meta.url), 'utf8');
const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const m = { exports: {} };
new Function('require', 'module', 'exports', out)((p) => { if (/\/mapLines$/.test(p)) return mapLines; if (/\/inkAlong$/.test(p)) return { isAlong: () => false, onName: () => false, paintAlong: () => {} }; throw new Error('unstubbed import ' + p); }, m, m.exports);
const I = m.exports;

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };

function paint(stroke) {
  const got = { strokes: [], fills: [], arcs: [] };
  const ctx = {
    lineWidth: 1, strokeStyle: '', fillStyle: '', globalAlpha: 1, globalCompositeOperation: 'source-over', stack: [],
    save() { this.stack.push([this.lineWidth, this.globalAlpha, this.globalCompositeOperation]); }, restore() { [this.lineWidth, this.globalAlpha, this.globalCompositeOperation] = this.stack.pop(); },
    beginPath() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {}, closePath() {}, setLineDash() {},
    arc(x, y, r) { got.arcs.push({ x, y, r }); },
    stroke() { got.strokes.push({ w: this.lineWidth, a: this.globalAlpha }); }, fill() { got.fills.push({ a: Math.round(this.globalAlpha * 100) / 100 }); },
  };
  I.renderStroke(ctx, stroke, 1000, '#111111');
  return got;
}
const rising = Array.from({ length: 11 }, (_, i) => ({ x: 0.1 + i * 0.03, y: 0.2, p: 0.1 + i * 0.08 }));

const old = paint({ points: rising });
ok('R1 without `press`, p changes nothing: one line at the tip\'s own width, nothing filled', old.strokes.length === 1 && old.strokes[0].w === 1.4 && old.fills.length === 0 && old.arcs.length === 0, { strokes: old.strokes, fills: old.fills.length });

const hard = paint({ points: rising, press: true, size: 10 });
const near = (list, x) => list.reduce((b, a) => (Math.abs(a.x - x) < Math.abs(b.x - x) ? a : b), list[0] || { x: 0, r: 0 });
const half = paint({ points: rising.map((q) => ({ ...q, p: 0.5 })), press: true, size: 10 });
const thin = near(hard.arcs, 110).r, thick = near(hard.arcs, 390).r;
ok('R2 a `press` stroke is one filled shape, wider where pressed harder, the tip\'s own width at half pressure', hard.fills.length === 1 && hard.strokes.length === 0 && thin > 0 && thick >= thin * 2 && half.arcs.length > 0 && half.arcs.every((a) => Math.abs(a.r - 5) < 0.01), { fills: hard.fills.length, thin, thick, half: half.arcs[0] && half.arcs[0].r });

const pencil = paint({ points: rising, press: true, tip: 'pencil', size: 10 });
ok('R3 pencil: the body is one fill at the pencil\'s own alpha', pencil.fills.length === 1 && pencil.fills[0].a === 0.62, { fills: pencil.fills });

const marker = paint({ points: rising, press: true, tip: 'marker' });
const rubber = paint({ points: rising, press: true, eraser: true });
ok('R4 a marker and an eraser stay flat', marker.fills.length === 0 && marker.strokes.length === 1 && marker.strokes[0].w === 5.4 && rubber.fills.length === 0 && rubber.strokes.length === 1 && rubber.strokes[0].w === 22, { marker: marker.strokes, rubber: rubber.strokes });

const W = 1000;
const segDist = (q, a, b) => {
  const vx = (b.x - a.x) * W, vy = (b.y - a.y) * W, wx = (q.x - a.x) * W, wy = (q.y - a.y) * W, l2 = vx * vx + vy * vy;
  const t = l2 ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / l2)) : 0;
  return Math.hypot(wx - t * vx, wy - t * vy);
};
const off = (all, kept) => Math.max(...all.map((q) => Math.min(...kept.slice(1).map((k, i) => segDist(q, kept[i], k)))));
const gaps = (kept) => Math.max(...kept.slice(1).map((k, i) => Math.hypot(k.x - kept[i].x, k.y - kept[i].y) * W));
const thinned = (pts) => (I.thinStraight ? I.thinStraight(pts, W) : pts);

const line = Array.from({ length: 101 }, (_, i) => ({ x: 0.1 + i * 0.004, y: 0.3, p: 0.5 }));
const tl = thinned(line);
ok('T1 a straight run of 101 points keeps a quarter or fewer, no gap over 24 px, every dropped point on what is kept, both ends exact', tl.length <= 25 && gaps(tl) <= 24.01 && off(line, tl) <= 0.4 && tl[0] === line[0] && tl[tl.length - 1] === line[100], { kept: tl.length, gap: gaps(tl).toFixed(1), off: off(line, tl).toFixed(2) });

const corner = [...Array.from({ length: 21 }, (_, i) => ({ x: 0.1 + i * 0.005, y: 0.4, p: 0.5 })), ...Array.from({ length: 20 }, (_, i) => ({ x: 0.2, y: 0.4 + (i + 1) * 0.005, p: 0.5 }))];
const tc = thinned(corner);
ok('T2 a corner keeps itself and the point on each side', tc.length < corner.length && [19, 20, 21].every((i) => tc.includes(corner[i])), { kept: tc.length, of: corner.length, corner: [19, 20, 21].map((i) => tc.includes(corner[i])) });

const arc = Array.from({ length: 61 }, (_, i) => ({ x: 0.5 + 0.1 * Math.cos(i / 20), y: 0.5 + 0.1 * Math.sin(i / 20), p: 0.5 }));
const ta = thinned(arc);
const swell = Array.from({ length: 41 }, (_, i) => ({ x: 0.1 + i * 0.004, y: 0.6, p: i < 20 ? 0.2 : i === 20 ? 0.9 : 0.2 }));
const ts2 = thinned(swell);
ok('T3 a curve stays within 0.4 px of what is kept, and a change of pressure keeps its points', !!I.thinStraight && off(arc, ta) <= 0.4 && [19, 20, 21].every((i) => ts2.includes(swell[i])), { arcKept: ta.length, arcOff: off(arc, ta).toFixed(2), swell: [19, 20, 21].map((i) => ts2.includes(swell[i])) });

const failed = checks.filter((x) => !x.pass).length;
console.log(`\nVISUAL-1B-PRESS-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
