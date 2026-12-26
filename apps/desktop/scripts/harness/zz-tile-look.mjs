// One picture for Fable (Dec 26, 7:31 am): the five tiles at rest, and Nomad's as it plays. A test copy, never joined.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_ANON: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), F = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : 'frames'; fs.mkdirSync(F, { recursive: true });
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js), shot = async (n) => fs.writeFileSync(path.join(F, `tile-${n}.png`), Buffer.from(await app.screenshot(), 'base64'));
  await app.emulateDpr(2, 1366, 768); await app.goto('/'); await ev("localStorage.setItem('wrizo-splash-hold','50'); null"); await ev("history.replaceState(null, '', '/?intake=1#/intake/tiles'); null"); await app.reload(); await app.waitFor("document.querySelectorAll('.wz-tiles .wz-tile').length === 5", { label: 'the tiles', timeout: 25000 }); await app.waitFor("!document.querySelector('.wz-splash')", { label: 'no splash', timeout: 25000 }).catch(() => {}); await sleep(3500); console.log('SPLASH', await ev("!!document.querySelector('.wz-splash, .wz-splash-stage, [class*=splash]')")); await app.mouseMove(5, 5); await sleep(600); await shot('rest');
  const p = await ev("(() => { const r = document.querySelector('.wz-tiles .wz-tile[data-tile=nomad] .wz-tile-pic').getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; })()"); await app.mouseMove(p[0] - 9, p[1] - 9); await app.mouseMove(p[0], p[1]); for (const ms of [1500, 1000, 700, 1200]) { await sleep(ms); await shot(`plays-${ms}`); }
});
console.log('ZZ-TILE-LOOK VERIFY: PASS - looked');
