// BROWSERLESS CHECK: THE PAPER'S INK LAYER MEASURES NOTHING ON THE TYPING PATH (Fable's read of fix-ink-edge, Nov 30 8:15 pm). Every Enter on a growing page
// reaches paintMargins through paintCommitted (#101 made that path cheap). With no layer yet and nothing outside the column, it must not read style or
// layout. The real components/ink/inkMargins.ts, bundled, over a fake sheet that counts every read.
//
//   M1  no layer, no outline, no strokes: nothing at all is read
//   M2  ink in the column only (the usual inked page): no style or layout is read
//   M3  a point beside the column is found without measuring
//   M4  a point above the text's start is measured once, to tell the zoom's own lead-in (inside the sheet) from the paper's margin
//
// Run (from anywhere):  node apps/desktop/scripts/harness/ink-margins-measure-unit.mjs
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, '..', '..', 'src');
const require = createRequire(import.meta.url);
const esbuild = createRequire(require.resolve('vite'))('esbuild');
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: JSON.stringify(detail) });

const reads = { style: 0, layout: 0, tree: 0 };
const reset = () => { reads.style = 0; reads.layout = 0; reads.tree = 0; };
globalThis.getComputedStyle = () => { reads.style += 1; return { paddingTop: '100px', getPropertyValue: () => '' }; };
globalThis.window = { devicePixelRatio: 1 };
globalThis.document = { documentElement: { getAttribute: () => null }, createElement: () => { throw new Error('a layer was made'); } };
const sheet = {
  dataset: {},
  get offsetWidth() { reads.layout += 1; return 500; },
  getBoundingClientRect() { reads.layout += 1; return { left: 0, top: 0, width: 500, height: 800, right: 500, bottom: 800 }; },
  closest() { reads.tree += 1; return null; },   // no paper: nothing can be made, so a call that gets this far shows only in `tree`
};
const code = (await esbuild.build({ entryPoints: [path.join(SRC, 'components/ink/inkMargins.ts')], bundle: true, format: 'esm', write: false, platform: 'node', logLevel: 'silent' })).outputFiles[0].text;
const m = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
const stroke = (...pts) => ({ points: pts.map(([x, y]) => ({ x, y })) });

// M1, M2: with a paper in reach, so that only the early return keeps the reads at nothing
const paper = { appendChild() { throw new Error('a layer was made'); } };
const onPaper = { ...Object.getOwnPropertyDescriptors({}), dataset: {}, closest: () => paper };
Object.defineProperty(onPaper, 'offsetWidth', { get() { reads.layout += 1; return 500; } });
onPaper.getBoundingClientRect = () => { reads.layout += 1; return { left: 0, top: 0, width: 500, height: 800 }; };
const paint = (strokes) => { try { m.paintMargins(onPaper, strokes); return 'ok'; } catch (e) { return String(e.message); } };

reset(); const r1 = paint([]);
ok('M1 no layer, no outline, no strokes: nothing at all is read', r1 === 'ok' && reads.style === 0 && reads.layout === 0, { r1, ...reads });
reset(); const r2 = paint([stroke([0.1, 0.2], [0.9, 0.3]), stroke([0, 0], [1, 2.5])]);
ok('M2 ink in the column only (the usual inked page): no style or layout is read', r2 === 'ok' && reads.style === 0 && reads.layout === 0, { r2, ...reads });
reset(); const side = m.outsideColumn(sheet, [stroke([0.5, 0.2]), stroke([-0.05, 0.2])]);
ok('M3 a point beside the column is found without measuring', side === true && reads.style === 0 && reads.layout === 0, { side, ...reads });
// padding 100 px over a 500 px column: the sheet's top is at y = -0.2
reset(); const lead = m.outsideColumn(sheet, [stroke([0.5, -0.1], [0.6, -0.15])]);
const leadReads = { ...reads };
reset(); const above = m.outsideColumn(sheet, [stroke([0.5, -0.1], [0.6, -0.3])]);
ok('M4 a point above the text\'s start is measured once, to tell the zoom\'s lead-in (inside the sheet) from the paper\'s margin', lead === false && above === true && leadReads.style === 1 && reads.style === 1, { lead, above, leadReads, reads });

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + c.detail}`);
const EXPECTED = 4;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass
  ? `\nINK-MARGINS-MEASURE VERIFY: PASS (${checks.length} checks)`
  : `\nINK-MARGINS-MEASURE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
