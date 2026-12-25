// THE BRUSH LIBRARY (Nick's yes of Nov 23; Fable, Dec 24, wave four, part 1). The real store files, without a browser: the marks themselves on a screen are ink-brushes-dec24.mjs's.
//   B1  eleven brushes in five groups, each with its three widths and its see-through
//   B2  a window from before today reads each as the pen and hands the stroke back untouched
//   B3  grain and every mark come from the stroke's own points: the same stroke paints the same calls twice, and nothing asks chance or the clock
//   B4  the Brush Pen: six to one by pressure; with a mouse, thinner the faster she goes; both ends drawn to a point
//   B5  the Flat Brush and the Broad Nib turn thick and thin with the direction
//   B6  Printed tone stands on one grid of the Sheet: two strokes side by side meet with no seam
//   B7  every brush paints, and none of them asks a library before it is wanted
//   B8  SVG takes a textured brush as a picture and the others as paths
//   B9  the paper (Fable, Dec 24, 4:01 pm): smooth noise on the Sheet's own grid with no seam, no hard squares; the edge is rubbed harder than the body; Charcoal's runs longer along one slant
//   M*  each mutant turns its own check red
// Run: node scripts/harness/ink-brushes-unit-dec24.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const read = (p) => { try { return fs.readFileSync(new URL(p, import.meta.url), 'utf8'); } catch { return ''; } };
function load(src, stubs = {}) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (stubs[p]) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const M = load(read('../../src/store/mapLines.ts'));
const NO_NAMES = { isAlong: () => false, onName: () => false, paintAlong: () => {} };
const INK = read('../../src/store/ink.ts');
const SRC = read('../../src/store/inkBrushes.ts');
const NEW = ['fineliner', 'brushpen', 'flat', 'wash', 'airbrush', 'charcoal', 'crayon', 'dottone', 'hatching', 'broadnib', 'signpen'];

// a canvas that writes down what it is told
function pad() {
  const log = [];
  const ctx = { globalAlpha: 1, globalCompositeOperation: 'source-over', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', strokeStyle: '', fillStyle: '' };
  for (const f of ['save', 'restore', 'beginPath', 'closePath', 'stroke', 'fill', 'setLineDash', 'drawImage', 'fillRect', 'scale']) ctx[f] = (...a) => log.push([f, ...a.map((x) => (typeof x === 'number' ? Math.round(x * 1000) / 1000 : typeof x === 'object' ? '' : x)), ctx.lineWidth, ctx.globalAlpha, ctx.globalCompositeOperation]);
  for (const f of ['moveTo', 'lineTo', 'quadraticCurveTo', 'arc']) ctx[f] = (...a) => log.push([f, ...a.map((x) => Math.round(x * 1000) / 1000)]);
  return { ctx, log };
}
// the brushes asked for by ink.ts's door, loaded straight
function engine(inkSrc = INK, brushSrc = SRC) {
  // `./inkAlong` (MAPS, L118: a name along a line) draws a map's names; no brush is one, so it stands in as one that draws none
  const I = load(inkSrc, { './mapLines': M, './inkAlong': NO_NAMES });
  const B = load(brushSrc, { './ink': I });
  return { I, B, code: brushSrc };
}
const line = (pts, extra = {}) => ({ points: pts.map(([x, y, p]) => (p === undefined ? { x, y } : { x, y, p })), ...extra });
const job = (B, I, stroke, ctx) => ({ ctx, stroke, tip: stroke.tip, P: stroke.points.map((p) => ({ x: p.x * 600, y: p.y * 600 })), paint: '#112233', width: I.strokeWidth(stroke), unit: 1, alpha: I.alphaOf(stroke), pressed: I.pressedOf(stroke) });
const paint = (B, I, stroke) => { const { ctx, log } = pad(); B.paintBrush(job(B, I, stroke, ctx)); return log; };
// the breadth of what was painted, across a direction
const spread = (log, nx, ny) => { const at = log.filter((l) => l[0] === 'moveTo' || l[0] === 'lineTo').map((l) => l[1] * nx + l[2] * ny); return Math.max(...at) - Math.min(...at); };

function run(E) {
  const { I, B } = E;
  const results = [];
  const ok = (name, fn) => {
    let pass = false, detail = '';
    try { const got = fn(); pass = !!got.pass; detail = JSON.stringify(got.detail ?? ''); } catch (e) { detail = String(e.message || e).slice(0, 160); }
    results.push({ name, pass, detail });
  };

  ok('B1 eleven brushes in five groups, each with its widths and see-through', () => {
    const all = I.BRUSH_GROUPS.flat();
    const sizes = NEW.every((t) => ['fine', 'regular', 'broad'].every((n) => I.nibWidth(t, n) > 0) && I.nibWidth(t, 'fine') < I.nibWidth(t, 'broad'));
    return { pass: I.BRUSH_GROUPS.length === 5 && all.length === 14 && new Set(all).size === 14 && NEW.every((t) => all.includes(t) && I.inLibrary(t) && I.tipOf({ points: [], tip: t }) === t && I.TIP_ALPHA[t] > 0) && sizes && !['pen', 'pencil', 'marker'].some((t) => I.inLibrary(t)), detail: { n: all.length, sizes } };
  });

  ok('B2 a window from before today reads each as the pen and hands it back untouched', () => {
    // the read boundary as it stood before this tip, verbatim from main (store/ink.ts tipOf)
    const TIPS = ['pen', 'pencil', 'marker'], TIP_DEFAULT = 'pen';
    const tipOfBefore = (stroke) => (TIPS.includes(stroke.tip) ? stroke.tip : TIP_DEFAULT);
    const strokes = NEW.map((tip) => line([[0.1, 0.1], [0.2, 0.2]], { tip, size: 6 }));
    const reads = strokes.every((s) => tipOfBefore(s) === 'pen');
    const moved = strokes.every((s) => I.mapStroke(s, (p) => ({ x: p.x + 0.1, y: p.y })).tip === s.tip && JSON.stringify(JSON.parse(JSON.stringify(s))) === JSON.stringify(s));
    return { pass: reads && moved, detail: { reads, moved } };
  });

  ok('B3 the same stroke paints the same marks twice, and nothing asks chance or the clock', () => {
    const same = NEW.every((tip) => { const s = line([[0.1, 0.1, 0.3], [0.15, 0.12, 0.8], [0.3, 0.1, 0.5]], { tip, press: true }); return JSON.stringify(paint(B, I, s)) === JSON.stringify(paint(B, I, s)); });
    const code = E.code.replace(/\/\/.*$/gm, '');
    const still = !/Math\.random|Date\.now|performance\.now|new Date/.test(code);
    const grain = B.grainAt(3, 7) === B.grainAt(3, 7) && B.grainAt(3, 7) !== B.grainAt(7, 3) && [...Array(500)].every((_, i) => { const g = B.grainAt(i, i * 7); return g >= 0 && g < 1; });
    return { pass: same && still && grain, detail: { same, still, grain } };
  });

  ok('B4 the Brush Pen: six to one by pressure, thinner the faster with a mouse, both ends to a point', () => {
    const pts = Array.from({ length: 40 }, (_, i) => [0.05 + i * 0.01, 0.3]);
    const press = (p) => B.brushPenDots(job(B, I, line(pts.map(([x, y]) => [x, y, p]), { tip: 'brushpen', press: true, size: 12 }), pad().ctx));
    const mid = (dots) => dots[Math.floor(dots.length / 2)].r;
    const ratio = mid(press(1)) / mid(press(0));
    const fast = B.brushPenDots(job(B, I, line(Array.from({ length: 10 }, (_, i) => [0.05 + i * 0.045, 0.3]), { tip: 'brushpen', size: 12 }), pad().ctx));
    const slow = B.brushPenDots(job(B, I, line(pts, { tip: 'brushpen', size: 12 }), pad().ctx));
    const full = press(1), ends = full[0].r < full[Math.floor(full.length / 2)].r / 4 && full.at(-1).r < full[Math.floor(full.length / 2)].r / 4;
    return { pass: Math.abs(ratio - 6) < 0.05 && mid(slow) > mid(fast) * 1.8 && ends, detail: { ratio: Math.round(ratio * 100) / 100, slow: mid(slow), fast: mid(fast), ends } };
  });

  ok('B5 the Flat Brush and the Broad Nib turn thick and thin with the direction', () => {
    const got = ['flat', 'broadnib'].map((tip) => {
      // along the edge's own slant it is thin, across it broad
      const a = tip === 'flat' ? 45 : 40, r = (a * Math.PI) / 180, along = { x: Math.cos(r), y: -Math.sin(r) }, across = { x: Math.sin(r), y: Math.cos(r) };
      const run = (d) => line([[0.3, 0.3], [0.3 + d.x * 0.2, 0.3 + d.y * 0.2]], { tip, size: 12 });
      const thin = spread(paint(B, I, run(along)), across.x, across.y), broad = spread(paint(B, I, run(across)), along.x, along.y);
      return { tip, thin, broad };
    });
    return { pass: got.every((g) => g.thin < 4 && g.broad > 11), detail: got.map((g) => [g.tip, Math.round(g.thin * 10) / 10, Math.round(g.broad * 10) / 10]) };
  });

  ok('B6 printed tone stands on one grid of the Sheet: side by side it meets with no seam', () => {
    const a = B.toneDots({ x0: 0, y0: 0, x1: 60, y1: 20 }, 1), b = B.toneDots({ x0: 40, y0: 0, x1: 100, y1: 20 }, 1);
    const key = (d) => `${d.x.toFixed(4)},${d.y.toFixed(4)}`;
    const inBoth = (list, x0, x1) => list.filter((d) => d.x >= x0 && d.x <= x1).map(key).sort().join();
    const slant = a.some((d) => a.some((e) => Math.abs(e.x - d.x - 6 / Math.SQRT2) < 1e-6 && Math.abs(e.y - d.y - 6 / Math.SQRT2) < 1e-6));
    return { pass: inBoth(a, 45, 55) === inBoth(b, 45, 55) && inBoth(a, 45, 55).length > 0 && slant, detail: { dots: a.length, slant } };
  });

  ok('B7 every brush paints; ink.ts asks for the library only when one is wanted', () => {
    const painted = NEW.filter((tip) => !paint(B, I, line([[0.1, 0.1], [0.2, 0.15]], { tip })).some((l) => l[0] === 'fill' || l[0] === 'stroke' || l[0] === 'drawImage'));
    const statically = /^import .*inkBrushes/m.test(INK);
    return { pass: !painted.length && !statically && /import\('\.\/inkBrushes'\)/.test(INK), detail: { unpainted: painted, statically } };
  });

  ok('B8 SVG takes a textured brush as a picture, the others as paths', () => {
    const Sh = load(read('../../src/store/inkShape.ts'), { './ink': I });
    const L = load(read('../../src/store/inkLetter.ts'), { './ink': I, './inkShape': Sh, './inkAlong': NO_NAMES, './markRuns': { readLead: () => ({ tokens: [], length: 0 }), stripLine: (s) => s } });
    void L;
    const S = load(read('../../src/store/inkSvg.ts'), { './ink': I });
    const strokes = NEW.map((tip, i) => line([[0.1, 0.05 * i + 0.05], [0.3, 0.05 * i + 0.06]], { tip }));
    const asked = [];
    const got = S.svgOfDrawing(strokes, 600, { x0: 0, y0: 0, w: 600, h: 600 }, { paper: null, color: '#000000', dark: null, letter: { paper: '#ffffff', family: 'serif' }, measure: () => 0, picture: (s) => { asked.push(s.tip); return `<image data-tip="${s.tip}"/>`; } });
    const want = ['flat', 'wash', 'airbrush', 'charcoal', 'crayon', 'dottone', 'hatching'];
    return { pass: JSON.stringify([...asked].sort()) === JSON.stringify([...want].sort()) && JSON.stringify([...I.RASTER_TIPS].sort()) === JSON.stringify([...want].sort()) && want.every((t) => got.includes(`data-tip="${t}"`)) && (got.match(/<path /g) ?? []).length >= 4, detail: { asked } };
  });
  ok('B9 the paper is smooth, seamless and on the Sheet\'s own grid; the edge is rubbed harder; Charcoal runs longer along one slant', () => {
    const kinds = ['charcoal', 'crayon'];
    const smooth = kinds.every((k) => [...Array(400)].every((_, i) => { const x = (i * 13.7) % 190, y = (i * 7.9) % 190; return Math.abs(B.paperAt(k, x + 0.1, y) - B.paperAt(k, x, y)) < 0.2; }));
    const seam = kinds.every((k) => [...Array(100)].every((_, i) => { const x = (i * 1.37) % 200, y = (i * 2.11) % 200; return Math.abs(B.paperAt(k, x + 200, y) - B.paperAt(k, x, y)) < 1e-9 && Math.abs(B.paperAt(k, x, y + 200) - B.paperAt(k, x, y)) < 1e-9 && B.paperAt(k, x, y) >= 0 && B.paperAt(k, x, y) <= 1; }));
    const mean = (k, which) => { let s = 0; for (let i = 0; i < 4000; i++) s += B.rubAt(k, B.paperAt(k, (i * 0.731) % 200, (i * 1.913) % 200))[which]; return s / 4000; };
    const bites = kinds.every((k) => mean(k, 1) > mean(k, 2) + 0.08 && mean(k, 2) > mean(k, 0) + 0.02 && mean(k, 0) > 0.15 && mean(k, 0) < 0.5);
    const change = (dx, dy) => { let s = 0; for (let i = 0; i < 3000; i++) { const x = (i * 0.577) % 190, y = (i * 1.307) % 190; s += Math.abs(B.paperAt('charcoal', x + dx, y + dy) - B.paperAt('charcoal', x, y)); } return s / 3000; };
    const along = change(1.5, -1.5), across = change(1.5, 1.5), slant = across > along * 1.4;
    return { pass: smooth && seam && bites && slant, detail: { smooth, seam, means: kinds.map((k) => [0, 2, 1].map((w) => Math.round(mean(k, w) * 100) / 100)), along: Math.round(along * 1000) / 1000, across: Math.round(across * 1000) / 1000 } };
  });
  return results;
}

const checks = [...run(engine(INK, SRC || 'export {};'))];
const MUTANTS = [
  ['M1 a brush read back as a pen', 'B1', 'INK', "return TIPS.includes(stroke.tip as StrokeTip) ? (stroke.tip as StrokeTip) : TIP_DEFAULT;", "return ['pen', 'pencil', 'marker'].includes(stroke.tip as string) ? (stroke.tip as StrokeTip) : TIP_DEFAULT;"],
  // PARKED (Dec 24, the tooth is smooth noise now): ['M2 grain by chance', 'B3', 'SRC', 'const h = grainAt(x, y + (kind === \'crayon\' ? 131 : 0));', 'const h = Math.random();'],
  ['M2 grain by chance', 'B3', 'SRC', 'const at = (i: number, j: number) => grainAt(', 'const at = (i: number, j: number) => Math.random() + 0 * grainAt('],
  ['M7 the paper in hard squares', 'B9', 'SRC', 'sx = soft(0, 1, x - ix), sy = soft(0, 1, y - iy);', 'sx = 0, sy = 0;'],
  ['M8 the paper has a seam', 'B9', 'SRC', '(((i % nu) + nu) % nu) + seed', 'i + seed'],
  ['M9 the edge is rubbed like the body', 'B9', 'SRC', 'soft(0.32, 0.54, n), 0.9', '0.9 * soft(0.4, 0.74, n), 0.9'],
  ['M10 charcoal with no slant', 'B9', 'SRC', 'const u = x + y, v = x - y;', 'const u = x, v = y;'],
  ['M3 the brush pen two to one', 'B4', 'SRC', 'r: (width / 2) * (1 / 6 + (5 / 6) * mix(how, d.at))', 'r: (width / 2) * (1 / 2 + (1 / 2) * mix(how, d.at))'],
  ['M4 the flat edge flat on', 'B5', 'SRC', 'const v = { x: Math.cos(rad) * half, y: -Math.sin(rad) * half };', 'const v = { x: half, y: 0 };'],
  ['M5 tone on the stroke\'s own grid', 'B6', 'SRC', 'out.push({ x: i * h, y: j * h })', 'out.push({ x: i * h + box.x0, y: j * h })'],
  ['M6 every brush a path in SVG', 'B8', 'INK', "export const RASTER_TIPS: readonly StrokeTip[] = ['flat', 'wash', 'airbrush', 'charcoal', 'crayon', 'dottone', 'hatching'];", 'export const RASTER_TIPS: readonly StrokeTip[] = [];'],
];
for (const [name, target, file, from, to] of MUTANTS) {
  const src = file === 'INK' ? INK : SRC, lf = src.replace(/\r\n/g, '\n');
  if (lf.split(from).length !== 2) { checks.push({ name: `${name}: its line is in the file once`, pass: false, detail: from }); continue; }
  const bad = lf.replace(from, () => to);
  const red = run(engine(file === 'INK' ? bad : INK, file === 'SRC' ? bad : SRC)).filter((c) => !c.pass).map((c) => c.name.split(' ')[0]);
  checks.push({ name: `${name} turns ${target} red`, pass: red.includes(target), detail: red.includes(target) ? '' : `red: ${red.join(' ') || 'none'}` });
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail && c.detail !== '""' ? `  [${c.detail}]` : ''}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(`\nINK-BRUSHES-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
