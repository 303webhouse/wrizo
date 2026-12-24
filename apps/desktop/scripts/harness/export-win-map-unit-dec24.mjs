// EXPORT: THE MAP SECTION'S PURE PARTS (Fable, Dec 24). No browser.
//   U1  the files set her Map in the shape MAPS cuts its picture (store/figureOut.ts mapShape against studio/map/looks/pagePlan.ts pageSize), at every page width her margins give
//   U2  turned, it takes no more than her text block, either way
//   U3  Markdown and plain text write nothing of it; the web page holds the picture, described by its title only, with no heading
//   U4  the page count: a picture with no room left starts the next page, and no page ends inside it; before a turned Map the file's title keeps its own page
// Run: node scripts/harness/export-win-map-unit-dec24.mjs (from apps/desktop)
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const checks = [];
const NAMES = ['U1', 'U2', 'U3', 'U4'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: JSON.stringify(detail) });
try {
  const res = await build({ stdin: { contents: "export { mapShape, turnedRoom, figureMd, figureTxt, figureHtml } from './store/figureOut'; export { pageSize } from './studio/map/looks/pagePlan'; export { paginate } from './store/pageBreaks';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
  const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
  const widths = [6.5, 7.13, 5.47, 9, 8.3];   // normal, narrow and wide text widths, and a turned one's long side
  const off = widths.map((w) => { const p = m.pageSize(w); return Math.abs(m.mapShape(w) - p.h / p.w); });
  ok('U1', off.every((d) => d < 1e-9), off);
  const rooms = widths.map((w) => { const h = 11 - (8.5 - w); const got = m.turnedRoom(w, h, m.mapShape(h)); return got.w <= w + 1e-9 && got.h <= h + 1e-9 && got.h > h * 0.6; });
  ok('U2', rooms.every(Boolean), rooms);
  const f = { kind: 'map', id: 'x', above: [], below: [], head: [], rows: [], right: [], part: 1, alt: 'The Salt Road', words: { picture: '', missing: 'Missing' }, map: { wish: {}, textW: 6.5, textH: 9 }, art: { jpeg: new Uint8Array([0xff, 0xd8]), w: 1950, h: 1201 } };
  const html = m.figureHtml(f, (s) => s);
  ok('U3', m.figureMd(f) === '' && m.figureTxt(f) === '' && html.startsWith('<figure class="wz-fig wz-map"><img src="data:image/jpeg;base64,') && html.includes('alt="The Salt Road"') && !/<h\d/.test(html)
    && m.figureHtml({ ...f, sheet: { w: 5.4, h: 8.8 } }, (s) => s).startsWith('<figure class="wz-fig wz-map wz-map-turned">'), { md: m.figureMd(f), html: html.slice(0, 80) });
  const line = (n) => ({ h: 16 * n, n, starts: Array.from({ length: n }, (_, k) => k * 10), base: 0 });
  const pic = { h: 300, n: 1, starts: [0], base: 0 };
  const H = 800;
  const fits = m.paginate([{ units: [line(10)], H, newPage: false }, { units: [pic], H, newPage: false, whole: true }]);
  const over = m.paginate([{ units: [line(40)], H, newPage: false }, { units: [pic], H, newPage: false, whole: true }, { units: [line(3)], H, newPage: false }]);
  const titled = m.paginate([{ units: [{ ...pic, h: H, lead: 60 }], H, newPage: false, whole: true }, { units: [line(3)], H, newPage: true }]);
  ok('U4', fits.total === 1 && fits.parts[1].breaks.length === 0 && over.total === 2 && over.parts[1].before === 1 && over.parts[1].startsPage && over.parts[1].breaks.length === 0 && over.parts[2].before === 1
    && titled.total === 3 && titled.parts[0].before === 1 && titled.parts[0].breaks.length === 0 && titled.parts[1].before === 2, { fits, over, titled });
} catch (e) { for (const n of NAMES) if (!checks.some((c) => c.name === n)) ok(n, false, String((e && e.stack) || e).slice(0, 600)); }
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  ${c.detail.slice(0, 700)}`}`);
const failed = checks.filter((c) => !c.pass).length + NAMES.filter((n) => !checks.some((c) => c.name === n)).length;
console.log(failed ? `\nEXPORT-WIN-MAP-UNIT VERIFY: FAIL (${failed}/${NAMES.length} failed)` : `\nEXPORT-WIN-MAP-UNIT VERIFY: PASS (${checks.length} checks)`);
process.exit(failed ? 1 : 0);
