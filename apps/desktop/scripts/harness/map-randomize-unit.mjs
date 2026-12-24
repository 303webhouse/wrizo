// BROWSERLESS CHECK for Randomize Terrain's arithmetic (TUTOR-B; terrain-build-brief-dec23.md, part A): five lands at a time, a locked part shared by all five, and the Sea and Hills sliders. Loaded through
// TypeScript and run as it is.
//   Z1  five lands, one of each shape, in the strip's order; the same seed the same five, another seed others
//   Z2  with a part locked all five share it to the cell, and are of the shape in front of her
//   Z3  Sea: up to 25 off or onto every height; none changes nothing
//   Z4  Hills: every height above the shore times 0.6 to 1.4; the sea and what is land stay
//   Z5  the land given is never changed
// Run (from apps/desktop): node scripts/harness/map-randomize-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = new URL('../../src/', import.meta.url);
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail && !cond ? `  [${String(detail).slice(0, 300)}]` : ''}`); if (!cond) fails += 1; };
const verdict = () => { console.log(fails === 0 ? `\nMAP-RANDOMIZE-UNIT VERIFY: PASS (${checks} checks)` : `\nMAP-RANDOMIZE-UNIT VERIFY: FAIL - ${fails}/${checks} failed`); };
if (!fs.existsSync(new URL('studio/map/randomize.ts', SRC))) { ok(false, 'Z0 apps/desktop/src/studio/map/randomize.ts exists'); verdict(); process.exit(1); }
const cache = new Map();
const load = (rel) => {
  if (cache.has(rel)) return cache.get(rel).exports;
  const out = ts.transpileModule(fs.readFileSync(new URL(`${rel}.ts`, SRC), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} }; cache.set(rel, m);
  new Function('require', 'module', 'exports', out)((p) => load(path.posix.join(path.posix.dirname(rel), p)), m, m.exports);
  return m.exports;
};
const R = load('studio/map/randomize'), L = load('studio/land/land');
const { W, H, SEA } = L;
const same = (a, b) => Buffer.from(a.z).equals(Buffer.from(b.z));
const dry = (l) => l.z.reduce((n, v) => n + (v >= SEA ? 1 : 0), 0);
const part = (try_) => { try { try_(); } catch (e) { ok(false, `a part could not run`, e.message); } };
part(() => {
  const a = R.five(77), b = R.five(77), c = R.five(78);
  ok(a.length === 5 && a.map((l) => l.shape).join() === L.SHAPES.join(), 'Z1 five lands, one of each shape, in order', a.map((l) => l.shape).join());
  ok(a.length === 5 && a.every((l, i) => same(l, b[i])) && a.some((l, i) => !same(l, c[i])), 'Z1b the same seed gives the same five, another seed others');
});
part(() => {
  const base = L.roll('coast', 5), lock = [{ x: 0.3, y: 0.6, r: 0.08 }];
  const around = R.fiveAround(base, lock, 9);
  const inside = (i) => { const dx = (i % W) / (W - 1) - 0.3, dy = (Math.floor(i / W) / (H - 1) - 0.6) / 1.6; return Math.sqrt(dx * dx + dy * dy) <= 0.08; };
  const cells = Array.from({ length: W * H }, (_, i) => i).filter(inside);
  ok(around.length === 5 && cells.length > 20 && around.every((l) => l.shape === 'coast' && cells.every((i) => l.z[i] === base.z[i])), 'Z2 all five share the locked part to the cell, in her land’s shape', around.length);
  ok(around.length === 5 && new Set(around.map((l) => Buffer.from(l.z).toString('base64'))).size === 5, 'Z2b and the five differ');
});
part(() => {
  const base = L.roll('island', 3), still = Uint8Array.from(base.z);
  ok(same(R.tune(base, 0, 1), base), 'Z3 no slider moved: the same land');
  const up = R.tune(base, 15, 1), down = R.tune(base, -15, 1);
  ok(dry(up) < dry(base) && dry(down) > dry(base) && up.z.every((v, i) => v === Math.max(0, base.z[i] - 15)), 'Z3b more sea drowns land, less shows more: every height moved by the same', `${dry(down)} ${dry(base)} ${dry(up)}`);
  ok(same(R.tune(base, 60, 1), R.tune(base, 25, 1)) && same(R.tune(base, -60, 1), R.tune(base, -25, 1)), 'Z3c 25 is the most');
  const tall = R.tune(base, 0, 1.4), low = R.tune(base, 0, 0.6);
  ok(base.z.every((v, i) => (v >= SEA ? tall.z[i] === Math.min(255, Math.round(SEA + (v - SEA) * 1.4)) && low.z[i] === Math.round(SEA + (v - SEA) * 0.6) : tall.z[i] === v && low.z[i] === v)), 'Z4 heights above the shore grow and shrink; the sea floor stays');
  ok(dry(tall) === dry(base) && dry(low) === dry(base) && same(R.tune(base, 0, 9), tall) && same(R.tune(base, 0, 0), low), 'Z4b what is land stays land, and 0.6 to 1.4 are the ends');
  ok(Buffer.from(base.z).equals(Buffer.from(still)) && tall.z !== base.z, 'Z5 the land given is never changed');
});
verdict();
process.exit(fails ? 1 : 0);
