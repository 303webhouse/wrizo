// DIAGNOSTIC CAPTURE, NOT A CHECK (Fable, Dec 2, 3:00 am: "VISUAL-B: yes, take a box turn for Machina's splash (two screenshots, 1.5 s and 2.85 s)"). A real launch of Machina with
// the production flags at 1366x768; two screenshots into the folder named by MS_OUT. Not committed.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const OUT = process.env.MS_OUT;
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-ambiance-dial','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-machina-cast','cool')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-splash .wz-splash-machina')", { label: 'the splash', timeout: 8000 });
  const t0 = Date.now();
  const shot = async (name, at) => {
    const wait = at - (Date.now() - t0);
    if (wait > 0) await sleep(wait);
    const st = await ev("(() => { const r = document.querySelector('.wz-splash .wz-splash-machina'); return r ? { on: r.querySelectorAll('.ma-unit.on').length, closed: !!r.querySelector('.ma-strip.closed'), lit: [...r.querySelectorAll('.ma-station')].map((s) => s.classList.contains('on')) } : null; })()");
    writeFileSync(join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
    console.log(name, 'at', Date.now() - t0, 'ms', JSON.stringify(st));
  };
  await shot('machina-splash-1500ms', 1500);
  await shot('machina-splash-2850ms', 2850);
});
