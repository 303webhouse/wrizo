// DIAG (not a check): what stands under her Page and over the Format bar on a phone.
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-phone-foot');
mkdirSync(FRAMES, { recursive: true });
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await app.goto('/');
  for (const theme of ['machina', 'plateau']) {
    for (const mode of ['journal', 'drafting']) {
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
      await ev(`(() => { window.wrizoCreateJournalPage({ id: 'p1', text: 'Bartholomew keeps the long valley hives through winter', createdAt: new Date().toISOString(), origin: 'loose', source: 'page' }); localStorage.setItem('wrizo-mode-page-p1', '${mode}'); window.wrizoFlushNow(); return null; })()`);
      for (const [w, h] of [[390, 544], [390, 844], [360, 640]]) {
        await app.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
        await ev("location.hash = '#/'; null"); await sleep(500); await ev("location.hash = '#/page/p1'; null");
        await app.waitFor("!!document.querySelector('.mode-page') && !document.querySelector('.wz-splash')", { label: 'page', timeout: 30000 }); await sleep(1500);
        const tree = await ev(`(() => {
          const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(), cs = getComputedStyle(e); if (cs.display === 'none') return 'none'; return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom), Number(cs.opacity).toFixed(1)].join(','); };
          const q = (s) => document.querySelector(s);
          let op = 1; const nav = [...document.querySelectorAll('nav, .desk-rail, [class*=rail]')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > innerWidth * .8 && r.bottom >= innerHeight - 2 && r.height < 120; })[0];
          for (let e = nav; e; e = e.parentElement) op *= Number(getComputedStyle(e).opacity);
          const am = q('.app-main'), pg = q('.app-main .page');
          const btns = [...document.querySelectorAll('.mode-bar:not([data-pen]) .mode-tbtn')].map((e) => { const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return (e.title || e.textContent).slice(0, 6) + '@' + Math.round(r.left) + '-' + Math.round(r.right) + (h === e || e.contains(h) ? '' : ' UNDER ' + String(h && h.className).slice(0, 24)); });
          return JSON.stringify({ win: innerHeight, amPad: am && getComputedStyle(am).paddingBottom, pageEl: pg && [String(pg.className), getComputedStyle(pg).paddingTop, getComputedStyle(pg).paddingBottom], bottomBar: nav && [String(nav.className).slice(0, 40), box(nav), op.toFixed(2)],
            stage: box(q('.mode-stage')), row: box(q('.mode-row')), col: box(q('.mode-pagecol')), bar: box(q('.mode-bar')), page: box(q('.mode-page')), foot: box(q('.mode-incentive-row')), gear: box(q('.mode-gear-wrap')), scrollH: document.documentElement.scrollHeight, btns });
        })()`);
        console.log(`DIAG ${theme} ${mode} ${w}x${h} ${tree}`);
        writeFileSync(path.join(FRAMES, `${theme}-${mode}-${w}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 70 })).data, 'base64'));
      }
      await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    }
  }
});
console.log('DIAG VERIFY: done');
