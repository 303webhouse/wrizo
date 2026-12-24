// THE MAP ZOOMED OUT: WHAT STAYS AND WHAT GOES (MOBILE-B; Fable, Dec 23, terrain-build-brief-dec23.md part C, `studio/map/zoomPlan.ts`). Browserless: the real studio/map/zoomPlan.ts bundled with esbuild.
// Pure: from her places (a point in map units, 1600 by 1000; the width of the name as it is drawn; the Size word; the order made) and the step, which names stand and on which side, and which places are dots.
//   Z1  at 100 every name stands; no name touches another or another place's sign
//   Z2  at 64 hamlets, towers, bridges and ruins are dots; at 51 and 41 villages and places with no Size too; cities and towns keep theirs
//   Z3  she never loses everything: all hamlets, all towers or none with a Size keep their names at every step while none would touch
//   Z4  two names never touch: the bigger place keeps its name; between equals, the Card made first
//   Z5  a name keeps its side from step to step when it can
//   Z6  names never shrink, and stay inside the picture at every step
//   Z7  the same places in any order give the same plan, and nothing given is changed
//   Z8  a step between two of the five takes the one below; past the last takes the last
//   Z9  a Size word it does not know counts as none
//   Z10 200 places are planned quickly (the middle of nine runs under 5 ms at the farthest step)
//
// Run:  node apps/desktop/scripts/harness/zoom-plan-unit.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const J = (v) => JSON.stringify(v);
const WANT = 10;
if (!fs.existsSync(path.join(SRC, 'studio', 'map', 'zoomPlan.ts'))) {
  console.log('FAIL  src/studio/map/zoomPlan.ts does not exist yet\n\nZOOM-PLAN-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
const res = await build({ stdin: { contents: "export * from './studio/map/zoomPlan';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const run = (label, fn) => { try { const [pass, detail] = fn(); ok(label, pass, detail); } catch (e) { ok(label, false, `threw: ${e && e.message}`); } };
const P = (id, x, y, size, made, width = id.length * 10) => ({ id, x, y, size, made, width });
const STEPS = [100, 80, 64, 51, 41];
const named = (plan) => Object.keys(plan.names).sort();
const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
const boxes = (plan) => Object.values(plan.names).map((n) => n.box);
const noneTouch = (plan) => { const bs = boxes(plan); return bs.every((a, i) => bs.every((b, j) => i >= j || !hit(a, b))); };
// one of each, far apart: the whole sheet is theirs
const WORLD = () => [P('varn', 800, 500, 'city', 1), P('harl', 300, 200, 'town', 2), P('saltmere', 1250, 750, 'town', 3), P('kettle', 650, 820, 'village', 4), P('nine', 1300, 250, null, 5),
  P('pell', 250, 520, 'hamlet', 6), P('light', 950, 880, 'tower', 7), P('ford', 560, 340, 'bridge', 8), P('stair', 1100, 130, 'ruin', 9)];

run('Z1: at 100 every name stands, and none touches another or another\'s sign', () => {
  const plan = m.zoomPlan(WORLD(), 100);
  return [named(plan).length === 9 && noneTouch(plan) && plan.dots.length === 0, J([named(plan), plan.dots])];
});
run('Z2: at 64 the small places are dots; at 51 and 41 villages and places with no Size too', () => {
  const at = Object.fromEntries(STEPS.map((s) => [s, m.zoomPlan(WORLD(), s)]));
  const dots = (s) => [...at[s].dots].sort();
  return [J(dots(80)) === J([]) && J(dots(64)) === J(['ford', 'light', 'pell', 'stair']) && J(dots(51)) === J(['ford', 'kettle', 'light', 'nine', 'pell', 'stair']) && J(dots(41)) === J(dots(51))
    && ['varn', 'harl', 'saltmere'].every((id) => at[41].names[id]) && ['kettle', 'nine'].every((id) => at[64].names[id]), J(STEPS.map((s) => [s, dots(s), named(at[s])]))];
});
run('Z3: she never loses everything', () => {
  const all = (size) => [P('a', 300, 300, size, 1), P('b', 900, 700, size, 2), P('c', 1300, 250, size, 3)];
  const out = [all('hamlet'), all('tower'), all(null)].map((ps) => STEPS.map((s) => named(m.zoomPlan(ps, s)).length + ':' + m.zoomPlan(ps, s).dots.length));
  return [out.every((r) => r.every((x) => x === '3:0')), J(out)];
});
run('Z4: two names never touch: the bigger keeps it; between equals, the Card made first', () => {
  // three on one spot with names too long to stand beside them: there is room over and under, and no more
  const long = 900;
  const equal = m.zoomPlan([P('third', 800, 500, 'town', 3, long), P('first', 800, 500, 'town', 1, long), P('second', 800, 500, 'town', 2, long)], 100);
  const bigger = m.zoomPlan([P('village', 800, 500, 'village', 1, long), P('city', 800, 500, 'city', 2, long)], 100);
  return [J(named(equal)) === J(['first', 'second']) && noneTouch(equal) && J(named(bigger)) === J(['city']) && bigger.dots.length === 0, J([named(equal), named(bigger), bigger.dots])];
});
run('Z5: a name keeps its side from step to step when it can', () => {
  const sides = STEPS.map((s) => Object.fromEntries(Object.entries(m.zoomPlan(WORLD().filter((p) => ['varn', 'harl', 'saltmere'].includes(p.id)), s).names).map(([id, n]) => [id, n.side])));
  const same = ['varn', 'harl', 'saltmere'].every((id) => sides.every((x) => x[id] === sides[0][id]));
  return [same, J(sides)];
});
run('Z6: names never shrink, and stay inside the picture', () => {
  const places = WORLD();
  const out = STEPS.map((s) => {
    const plan = m.zoomPlan(places, s), k = [1, .8, .64, .512, .4096][STEPS.indexOf(s)];
    return Object.entries(plan.names).every(([id, n]) => Math.abs((n.box[2] - n.box[0]) - places.find((p) => p.id === id).width) < 1e-9 && n.box[0] >= 34 * k - 1e-9 && n.box[2] <= 1264 * k - 34 * k + 1e-9 && n.box[1] >= 30 * k - 1e-9 && n.box[3] <= 790 * k - 30 * k + 1e-9);
  });
  return [out.every(Boolean), J(out)];
});
run('Z7: any order in gives the same plan, and nothing given is changed', () => {
  const places = WORLD(), before = J(places);
  const a = STEPS.map((s) => m.zoomPlan(places, s)), b = STEPS.map((s) => m.zoomPlan([...places].reverse(), s));
  const same = a.every((p, i) => J(Object.entries(p.names).sort()) === J(Object.entries(b[i].names).sort()) && J([...p.dots].sort()) === J([...b[i].dots].sort()));
  return [same && J(places) === before, J([same, J(places) === before])];
});
run('Z8: a step between takes the one below; past the last takes the last', () => {
  const eq = (a, b) => J(m.zoomPlan(WORLD(), a)) === J(m.zoomPlan(WORLD(), b));
  return [eq(70, 64) && eq(90, 80) && eq(20, 41) && eq(120, 100), ''];
});
run('Z9: a Size word it does not know counts as none', () => {
  const a = m.zoomPlan([P('a', 400, 400, 'burrow', 1), P('b', 1000, 600, 'city', 2)], 51), b = m.zoomPlan([P('a', 400, 400, null, 1), P('b', 1000, 600, 'city', 2)], 51);
  return [J(a) === J(b) && a.dots.includes('a'), J([a.dots, b.dots])];
});
run('Z10: 200 places are planned quickly', () => {
  const words = ['city', 'town', 'village', 'hamlet', 'tower', 'bridge', 'ruin', null];
  const places = Array.from({ length: 200 }, (_, i) => P(`p${i}`, 60 + ((i * 733) % 1480), 50 + ((i * 457) % 900), words[i % 8], i, 40 + (i % 5) * 10));
  const times = [];
  for (let i = 0; i < 9; i += 1) { const from = performance.now(); m.zoomPlan(places, 41); times.push(performance.now() - from); }
  const mid = times.sort((a, b) => a - b)[4];
  return [mid < 5, `${Math.round(mid * 100) / 100} ms`];
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nZOOM-PLAN-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
