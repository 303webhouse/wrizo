// DIAG (not a check): the phone's top row, what stands in it and how wide, at 390x544 and 360x640, in three looks. Frames to $RUNNER_TEMP/suite/mobile-b-phone-row.
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-phone-row');
mkdirSync(FRAMES, { recursive: true });
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await app.goto('/');
  for (const theme of ['machina', 'plateau', 'flux']) {
    for (const mode of ['journal', 'drafting']) {
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
      await ev(`(() => { window.wrizoCreateJournalPage({ id: 'p1', text: 'Bartholomew keeps the long valley hives through winter', createdAt: new Date().toISOString(), origin: 'loose', source: 'page' }); localStorage.setItem('wrizo-mode-page-p1', '${mode}'); window.wrizoFlushNow(); return null; })()`);
      for (const [w, h] of [[390, 544], [360, 640]]) {
        await app.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
        await ev("location.hash = '#/'; null"); await sleep(500); await ev("location.hash = '#/page/p1'; null");
        await app.waitFor("!!document.querySelector('.mode-page') && !document.querySelector('.wz-splash')", { label: 'page', timeout: 30000 }); await sleep(1500);
        const tree = await ev(`(() => {
          const nav = document.querySelector('.page > .sprint-nav'); if (!nav) return 'no nav';
          const out = [];
          const walk = (e, d) => { if (d > 4) return; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
            if (cs.display === 'none') return;
            out.push('  '.repeat(d) + e.tagName.toLowerCase() + '.' + [...e.classList].join('.') + ' [' + Math.round(r.left) + ',' + Math.round(r.top) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ']' + (cs.flexWrap === 'wrap' ? ' wrap' : '') + (cs.position === 'absolute' ? ' abs' : '') + (e.children.length ? '' : ' "' + (e.textContent || '').trim().slice(0, 24) + '"'));
            for (const c of e.children) if (c.tagName !== 'svg') walk(c, d + 1); };
          walk(nav, 0);
          return out.join('\\n');
        })()`);
        console.log(`DIAG ${theme} ${mode} ${w}x${h}\n${tree}`);
        writeFileSync(path.join(FRAMES, `${theme}-${mode}-${w}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 70 })).data, 'base64'));
      }
      await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    }
  }
});
console.log('DIAG VERIFY: done');
