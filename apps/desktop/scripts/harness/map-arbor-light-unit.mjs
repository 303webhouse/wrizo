// map-arbor-light-unit.mjs - ARBOR'S MAP, ITS LIGHT, BROWSERLESS (VISUAL-B; the recipe's layer 3, studio/map/arbor/light.ts). Heights made here by hand, so each claim has one cause:
//   A1  flat land is not shaded at all
//   A2  a round hill is darker on the side away from the upper left light than on the side toward it
//   A3  a wall throws a shadow to its lower right, no farther than its reach, and none to its upper left
//   A4  a pit is darker than the flat ground round it
//   A5  the same slope is weaker on low ground (.66) than high up
//   A6  pure: the heights are left as they were, and the same heights give the same darkness
// Run: node scripts/harness/map-arbor-light-unit.mjs      (browserless; Actions, or a box turn)
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const PARKED = process.env.HARNESS_PARKED === '1';
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail === '' ? '' : `  [${JSON.stringify(detail).slice(0, 300)}]`}`); };

let m = null;
try {
  const res = await build({ stdin: { contents: "export * from './src/studio/map/arbor/light';", resolveDir: DESKTOP, loader: 'ts' }, bundle: true, format: 'esm', write: false, logLevel: 'silent' });
  m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
} catch (e) { console.log(`the module did not build: ${String(e.message).split('\n')[0]}`); }

if (PARKED) {
  console.log('MAP-ARBOR-LIGHT-UNIT PARKED: PASS (0 records)');
} else {
  if (!m) for (const id of ['A1', 'A2', 'A3', 'A4', 'A5', 'A6']) ok(`${id} (no studio/map/arbor/light to read)`, false);
  else {
    const W = 80, H = 80, cell = 1;
    const field = (f) => { const z = new Float32Array(W * H); for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) z[y * W + x] = f(x, y); return { w: W, h: H, z, cell }; };
    const d = (r) => m.darkness(r);
    const mean = (a, f) => { let s = 0, n = 0; for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) if (f(x, y)) { s += a[y * W + x]; n += 1; } return n ? s / n : 0; };

    const flat = d(field(() => 30));
    ok('A1 flat land is not shaded', flat.every((v) => v === 0), Math.max(...flat));

    const hill = field((x, y) => Math.max(0, 30 - Math.hypot(x - 40, y - 40)) + 20), dh = d(hill);
    const ring = (x, y) => { const r = Math.hypot(x - 40, y - 40); return r > 6 && r < 24; };
    const toward = mean(dh, (x, y) => ring(x, y) && x < 36 && y < 36), away = mean(dh, (x, y) => ring(x, y) && x > 44 && y > 44);
    ok('A2 a round hill is darker on the side away from the light', away > 0.2 && toward < 0.05, { away, toward });

    // a wall running across the light, from the lower left to the upper right (the line x + y = 80), 6 units high
    const wall = field((x, y) => (Math.abs(x + y - 80) <= 1 ? 56 : 50)), dw = d(wall);
    const lee = (from, to) => mean(dw, (x, y) => x > 25 && x < 55 && y > 25 && y < 55 && x + y - 80 >= from && x + y - 80 <= to);
    const near = lee(4, 7), far = lee(20, 26), before = lee(-9, -5);
    ok('A3 a wall throws its shadow to the lower right, no farther than its reach, none to the upper left', near > 0.15 && far < 0.02 && before < near / 2, { near, far, before });

    const pit = field((x, y) => (Math.hypot(x - 40, y - 40) < 6 ? 44 : 50)), dp = d(pit);
    const floor = mean(dp, (x, y) => Math.hypot(x - 40, y - 40) < 3), round = mean(dp, (x, y) => { const r = Math.hypot(x - 40, y - 40); return r > 24 && r < 36; });
    ok('A4 a pit is darker than the flat ground round it', floor > round + 0.05, { floor, round });

    const slope = (base) => mean(d(field((x, y) => base + 0.4 * (80 - x - y / 2) * 0.5)), (x, y) => x > 30 && x < 50 && y > 30 && y < 50);
    const lowWest = mean(d(field((x) => 2 + 0.5 * (79 - x) / 10)), (x, y) => x > 30 && x < 50), highWest = mean(d(field((x) => 60 + 0.5 * (79 - x) / 10)), (x, y) => x > 30 && x < 50);
    const low = mean(d(field((x) => (79 - x) * 0.2)), (x) => x > 68 && x < 76), high = mean(d(field((x) => 60 + (79 - x) * 0.2)), (x) => x > 68 && x < 76);
    ok('A5 the same slope is weaker on low ground than high up', high > 0 && low < high * 0.8, { low, high, lowWest, highWest, slope: slope(10) });

    const before6 = Float32Array.from(hill.z), one = d(hill), two = d(hill);
    ok('A6 pure: heights left as they were; the same heights, the same darkness', before6.every((v, i) => v === hill.z[i]) && one.every((v, i) => v === two[i]));
  }
  const failed = checks.filter((c) => !c.pass).length + (checks.length === 6 ? 0 : 1);
  console.log(failed ? `MAP-ARBOR-LIGHT-UNIT VERIFY: FAIL (${failed} of ${checks.length})` : `MAP-ARBOR-LIGHT-UNIT VERIFY: PASS (${checks.length} checks)`);
  process.exitCode = failed ? 1 : 0;
}
