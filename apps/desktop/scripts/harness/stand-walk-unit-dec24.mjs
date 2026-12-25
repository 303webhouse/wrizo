// STAND HERE, HER WALKING (MAPS; Fable, next-wave-5-brief-dec24.md §3). Browserless: the real studio/map/stand/walk.ts bundled with esbuild, on a grid of ours made here by hand (so every height is known):
// sea west of x 400, ground rising eastward to a ridge at x 1000 (60 high) with a valley beyond it.
//   W1  she never goes under the ground: walking over the ridge, her eye keeps a person's height over it
//   W2  she never goes into the sea: walking west she stops at the shore, and along it she slides
//   W3  she faces the place asked: a step along that heading brings her nearer to it, by the step
//   W4  a place a little way into the water puts her on the nearest dry ground
//   W5  from the shore she looks inland, at her own ground, not out to sea
//   W6  a press on the ground ahead finds that ground; a press on the sky finds nothing
//   W7  she never leaves the sheet
// Run (from apps/desktop): node scripts/harness/stand-walk-unit-dec24.mjs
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
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail && !pass ? `  [${String(detail).slice(0, 600)}]` : ''}`); };
const J = (v) => JSON.stringify(v);
const WANT = 7;
const done = () => { const failed = checks.filter((c) => !c.pass).length, short = checks.length !== WANT; console.log(failed || short ? `\nSTAND-WALK-UNIT VERIFY: FAIL - ${Math.max(failed, 1)}/${checks.length} failed` : `\nSTAND-WALK-UNIT VERIFY: PASS (${checks.length} checks)`); process.exit(failed || short ? 1 : 0); };
const WALK = path.join(SRC, 'studio', 'map', 'stand', 'walk.ts');
if (!fs.existsSync(WALK)) { ok('W0 src/studio/map/stand/walk.ts exists', false); done(); }
const res = await build({ stdin: { contents: "export * from './walk';", resolveDir: path.dirname(WALK), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const NX = 321, NY = 201;
const height = new Float32Array(NX * NY), sea = new Uint8Array(NX * NY), out = new Float32Array(NX * NY);
for (let j = 0; j < NY; j += 1) for (let i = 0; i < NX; i += 1) {
  const x = i * 5, p = j * NX + i;
  if (x < 400) { sea[p] = 1; out[p] = 400 - x; continue; }
  height[p] = x < 1000 ? ((x - 400) / 600) * 60 : x < 1200 ? 60 - ((x - 1000) / 200) * 50 : 10;
}
const g = m.walkOn({ nx: NX, ny: NY, height, sea, out });
const near = (a, b, by) => Math.abs(a - b) <= by;

let p = { x: 500, y: 500 }, under = 0, eyes = [];
for (let k = 0; k < 140; k += 1) { p = m.step(g, p, 0, 5); const eye = m.eyeAt(g, p); eyes.push(eye - m.heightAt(g, p.x, p.y)); if (eye - m.heightAt(g, p.x, p.y) < m.EYE - 0.01) under += 1; }
ok('W1 walking over the ridge her eye keeps a person’s height over the ground, never under it', near(p.x, 1200, 3) && under === 0 && near(m.heightAt(g, 1000, 500), 60 * m.TALL, 1) && near(Math.min(...eyes), m.EYE, 0.6), J({ p, under, ridge: m.heightAt(g, 1000, 500), least: Math.min(...eyes) }));

const shore = m.step(g, { x: 440, y: 500 }, Math.PI, 300);
const slid = m.step(g, shore, Math.PI * 0.75, 100);   // south-west: she cannot go west, so she goes south along the shore
ok('W2 walking west she stops at the shore, and along it she slides, never into the sea', !m.wetAt(g, shore.x, shore.y) && shore.x >= 397 && shore.x < 404 && !m.wetAt(g, slid.x, slid.y) && slid.y > shore.y + 50 && slid.x >= 397 && slid.x < 404, J({ shore, slid }));

const her = { x: 700, y: 800 }, there = { x: 1300, y: 300 }, h = m.headingTo(her, there), on = m.step(g, her, h, 20);
ok('W3 she faces the place asked: a step that way brings her nearer by the step', near(Math.hypot(there.x - her.x, there.y - her.y) - Math.hypot(there.x - on.x, there.y - on.y), 20, 0.5), J({ h, on }));

const wet = m.standOn(g, { x: 380, y: 500 }), far = m.standOn(g, { x: 20, y: 500 }), dry = m.standOn(g, { x: 700, y: 500 });
ok('W4 a place a little way into the water puts her on the nearest dry ground; a dry place keeps her', !!wet && !m.wetAt(g, wet.x, wet.y) && near(wet.x, 400, 6) && near(wet.y, 500, 12) && far === null && dry.x === 700 && dry.y === 500, J({ wet, far, dry }));

const looks = m.lookOut(g, { x: 410, y: 500 });
ok('W5 from the shore she looks inland, at her own ground', Math.cos(looks) > 0.8, J({ deg: (looks * 180) / Math.PI }));

const eye = { x: 500, y: 500, z: m.eyeAt(g, { x: 500, y: 500 }) };
const hit = m.groundHit(g, eye, { x: 1, y: 0, z: -0.05 }), sky = m.groundHit(g, eye, { x: 1, y: 0, z: 0.6 });
ok('W6 a press on the ground ahead finds that ground; a press on the sky finds nothing', !!hit && near(hit.y, 500, 0.5) && hit.x > 505 && hit.x < 1000 && near(m.heightAt(g, hit.x, hit.y), eye.z + -0.05 * (hit.x - eye.x), 1) && sky === null, J({ hit, sky }));

const edge = m.step(g, { x: 1550, y: 500 }, 0, 400), corner = m.step(g, { x: 1550, y: 950 }, Math.PI / 4, 400);
ok('W7 she never leaves the sheet', edge.x <= 1596 && edge.x > 1590 && corner.x <= 1596 && corner.y <= 996, J({ edge, corner }));
done();
