// ZOOMING OUT PAST THE BOARD, THE PURE HALF (MOBILE-B; Fable, Dec 24, zoom-out-build-brief-dec24.md). Browserless: the real studio/zoomOut/layout.ts bundled with esbuild.
// Where the tiles stand on her Project's sheet: rows left to right, smaller until forty fit, a scroll past that, one alone never larger than 560 across.
//   Z1  one tile is in the middle and no wider than 560
//   Z2  forty fit on the stage with no scroll; more are no smaller, and eighty scroll
//   Z3  rows run left to right, in the order given
//   Z4  no two tiles, names and all, touch
//
// Run:  node apps/desktop/scripts/harness/zoom-out-layout-unit.mjs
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
const WANT = 4;
if (!fs.existsSync(path.join(SRC, 'studio', 'zoomOut', 'layout.ts'))) {
  console.log('FAIL  src/studio/zoomOut/layout.ts does not exist yet\n\nZOOM-OUT-LAYOUT-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
const res = await build({ stdin: { contents: "export * from './studio/zoomOut/layout';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
const run = (name, fn) => { try { const [pass, detail] = fn(); ok(name, pass, detail); } catch (e) { ok(name, false, String(e && e.stack || e)); } };
const STAGES = [{ w: 2100, h: 1050 }, { w: 1150, h: 620 }];
const touch = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

run('Z1 one tile is in the middle and no wider than 560', () => {
  const got = STAGES.map((s) => m.layout(1, s));
  return [got.every((g, i) => g.cells.length === 1 && g.cells[0].w <= 560 && Math.abs(g.cells[0].x + g.cells[0].w / 2 - STAGES[i].w / 2) < 2 && !g.scrolls), JSON.stringify(got.map((g) => g.cells[0]))];
});
run('Z2 forty fit with no scroll; more are no smaller, and eighty scroll', () => {
  const got = STAGES.map((s) => [m.layout(40, s), m.layout(80, s)]);
  return [got.every(([a, b], i) => !a.scrolls && a.cells.every((c) => c.x >= 0 && c.x + c.w <= STAGES[i].w + 0.5 && c.y + c.h <= STAGES[i].h + 0.5) && b.scrolls && b.height > STAGES[i].h && b.cells[0].w === a.cells[0].w), JSON.stringify(got.map(([a, b]) => [a.cells[0].w, a.scrolls, b.cells[0].w, b.height]))];
});
run('Z3 rows run left to right in the order given', () => {
  const g = m.layout(9, STAGES[0]);
  const inOrder = g.cells.every((c, i) => i === 0 || c.y > g.cells[i - 1].y || (c.y === g.cells[i - 1].y && c.x > g.cells[i - 1].x));
  return [inOrder, JSON.stringify(g.cells.map((c) => [Math.round(c.x), Math.round(c.y)]))];
});
run('Z4 no two tiles touch', () => {
  const bad = [];
  for (const s of STAGES) for (const n of [2, 5, 13, 40, 77]) { const g = m.layout(n, s); for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) if (touch(g.cells[i], g.cells[j])) bad.push([n, i, j]); }
  return [bad.length === 0, JSON.stringify(bad.slice(0, 5))];
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nZOOM-OUT-LAYOUT-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
