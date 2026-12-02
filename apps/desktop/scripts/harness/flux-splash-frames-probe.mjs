// PROBE ONLY, never for a train: real frames of Flux's splash at held moments. Prints FRAME <name> <base64 png>, then exits 1 on purpose so the output is kept.
import { withHarness } from '../runtime-verify.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
process.env.WS_ANON = '1';
const frames = [];
try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const open = async (w, h) => {
    await app.emulateDpr(1, w, h);
    await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','flux'); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ page: 'dark' })); history.replaceState(null, '', '/?flux3=1&reorg=1#/'); null");
    await app.reload();
    try { await app.waitFor("!!document.querySelector('.wz-flux5')", { timeout: 15000, label: 'flux5' }); } catch {}
  };
  const shot = async (name, ms) => { await ev(`window.wrizoFluxSplash.seek(${ms}); null`); await sleep(120); frames.push([name, await app.screenshot()]); };
  await open(1366, 768);
  for (const [n, ms] of [['a-1000', 1000], ['b-2900', 2900], ['c-3500-tear', 3500], ['d-3910-brown', 3910], ['e-4260-out', 4260]]) await shot(n + '-1366', ms);
  await open(1536, 864);
  await shot('f-3000-1536', 3000);
}); } catch (e) { console.log('HARNESS ERROR', e && e.stack || e); }
for (const [n, d] of frames) console.log(`FRAME ${n} ${d}`);
console.log('FLUX-SPLASH-FRAMES PROBE: FAIL - on purpose, so the frames are kept');
process.exit(1);
