// THE LAND'S DRAWING IN A REAL BROWSER (TUTOR-B; Fable, Dec 23, 9:31 am: "Under 60 ms for a whole sheet at 2560, kept as a picture so a pan costs nothing. One sheet of six lands to me."). Nothing on a screen asks for the drawing yet, so the
// sources are put into the page here, as they are, and asked directly.
//   M1  a whole sheet (1600 by 1000, the Map's size at a 2560 window and more) is drawn and painted in under 60 ms, the middle one of six lands. THE 60 IS FOR HER PC (34 ms there, Dec 23); a hosted runner has no graphics and
//       is half as fast or worse (66 to 96 ms on the first build there), so on one the check holds 150, which only catches a drawing gone several times slower. The numbers are printed either way.
//   M2  asked again, the same picture comes back at once
//   M3  another land, size or look is another picture
//   M4  each picture has its water, its land, its coast and its streams
// Frames go to $RUNNER_TEMP/suite/map-land. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-land-screen.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
const { withHarness } = await import('../runtime-verify.mjs');

const require = createRequire(import.meta.url);
const ts = require('typescript');
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-land');
fs.mkdirSync(OUT, { recursive: true });
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });

// SUPERSEDED (MAPS, Dec 24: paint.ts also lays a star chart or a town, by their survey painter and what it reads). The former line, verbatim:
//> const FILES = ['studio/land/land', 'studio/land/lines', 'studio/land/cover', 'studio/map/draw', 'studio/map/paint'];   // cover: what grows on a land, which the drawing takes
const FILES = ['studio/land/land', 'studio/land/lines', 'studio/land/cover', 'studio/map/draw', 'studio/map/paint', 'studio/map/worlds/geo', 'studio/map/worlds/scene', 'studio/map/worlds/grow', 'studio/map/worlds/paint/brush', 'studio/map/worlds/paint/on', 'studio/map/worlds/paint/survey'];
const code = (rel) => ts.transpileModule(fs.readFileSync(new URL(`../../src/${rel}.ts`, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
// every module written out as a function of its own, so the page evaluates nothing made from a string
const PUT = `(() => {
  const made = {}, sources = { ${FILES.map((f) => `${JSON.stringify(f)}: (require, module, exports) => {\n${code(f)}\n}`).join(',\n')} };
  const near = (from, p) => { const parts = from.split('/').slice(0, -1); for (const s of p.split('/')) { if (s === '..') parts.pop(); else if (s !== '.') parts.push(s); } return parts.join('/'); };
  const load = (name) => { if (!made[name]) { const m = (made[name] = { exports: {} }); sources[name]((p) => load(near(name, p)), m, m.exports); } return made[name].exports; };
  window.__land = load('studio/land/land'); window.__paint = load('studio/map/paint'); return true;
})()`;
const LANDS = [['coast', 7], ['island', 11], ['islands', 5], ['inlandSea', 3], ['headland', 9], ['coast', 23]];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null");
  await ev(PUT);
  await ev("document.fonts.load('11px \"IBM Plex Mono\"').then(() => true)");

  const times = await ev(`(() => { const L = window.__land, P = window.__paint, lands = ${JSON.stringify(LANDS)}.map(([s, n]) => L.roll(s, n));
    window.__lands = lands;
    // the first drawing of a session also waits on the browser compiling the code: measured, and said, apart
    const t0 = performance.now(); const first = P.pictureOf(L.roll('island', 99), 1600, 1000); first.getContext('2d').getImageData(0, 0, 1, 1); const cold = performance.now() - t0;
    const each = lands.map((l) => { const t = performance.now(); const c = P.pictureOf(l, 1600, 1000); c.getContext('2d').getImageData(0, 0, 1, 1); return Math.round((performance.now() - t) * 10) / 10; });
    return { cold: Math.round(cold), each }; })()`);
  const middle = [...times.each].sort((a, b) => a - b)[3];
  console.log(`MAP-LAND-MS sheet 1600x1000: the middle of six ${middle}, each ${times.each.join(' ')}, the first of a session ${times.cold}`);
  const limit = process.env.GITHUB_ACTIONS ? 150 : 60;
  ok(`M1 a whole sheet is drawn and painted in under ${limit} ms`, middle < limit, times);

  const again = await ev(`(() => { const P = window.__paint, l = window.__lands[5]; const a = P.pictureOf(l, 1600, 1000); const t = performance.now(); const b = P.pictureOf(l, 1600, 1000); return { same: a === b, ms: performance.now() - t }; })()`);
  ok('M2 asked again, the same picture comes back at once', again.same && again.ms < 5, again);
  const other = await ev(`(() => { const P = window.__paint, l = window.__lands[5]; const a = P.pictureOf(l, 1600, 1000); return [P.pictureOf(window.__lands[4], 1600, 1000) !== a, P.pictureOf(l, 800, 500) !== a, P.pictureOf(l, 1600, 1000, { view: '3d' }) !== a]; })()`);
  ok('M3 another land, size or look is another picture', other.every(Boolean), other);

  const seen = await ev(`(() => { const P = window.__paint; return window.__lands.map((l) => { const c = P.pictureOf(l, 1600, 1000), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let water = 0, paper = 0, ink = 0, blue = 0;
    for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2]; if (r === 0xEE && g === 0xF3 && b === 0xF6) water += 1; else if (r === 0xFB && g === 0xFB && b === 0xFA) paper += 1; else if (r < 0x40 && g < 0x44 && b < 0x48) ink += 1; else if (b - r > 0x30 && r < 0xA0) blue += 1; }
    const all = d.length / 4; return { water: water / all, paper: paper / all, ink, blue }; }); })()`);
  ok('M4 each picture has its water, its land, its coast and its streams', seen.every((s) => s.water > 0.05 && s.paper > 0.2 && s.ink > 800 && s.blue > 60), seen);

  const png = async (name, js) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from((await ev(js)).split(',')[1], 'base64'));
  await png('six-lands', `(() => { const P = window.__paint, sheet = document.createElement('canvas'), gap = 24, w = 800, h = 500; sheet.width = 2 * w + 3 * gap; sheet.height = 3 * h + 4 * gap; const g = sheet.getContext('2d'); g.fillStyle = '#1F242A'; g.fillRect(0, 0, sheet.width, sheet.height);
    window.__lands.forEach((l, i) => g.drawImage(P.pictureOf(l, w, h), gap + (i % 2) * (w + gap), gap + Math.floor(i / 2) * (h + gap))); return sheet.toDataURL('image/png'); })()`);
  await png('one-land-full-size', `window.__paint.pictureOf(window.__lands[0], 1600, 1000).toDataURL('image/png')`);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 600)}]`}`);
const fails = checks.filter((c) => !c.pass).length;
console.log(fails || !checks.length ? `\nMAP-LAND-SCREEN VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nMAP-LAND-SCREEN VERIFY: PASS (${checks.length} checks)`);
process.exit(fails || !checks.length ? 1 : 0);
