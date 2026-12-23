// POLISH: FRAMES OF THE PAGE'S TWO ENDS (page 1's header, the last page's footer). A CAMERA, never merged.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'ends-frames-dec23');
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const PARA = 'The morning light came in low across the table, and she began to write what she had been carrying for weeks: the long walk to the mill, the way the water sounded under the boards, and the one sentence that had refused to come until now';
const TEXT = Array.from({ length: 16 }, (_, i) => `${PARA}. ${PARA.slice(0, PARA.indexOf(' ', 60 + (i % 5) * 23))}.`).join('\n');
const SETUP = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: true, text: 'Chapter One' }, footers: { on: true, text: 'The Mill · Draft 2' } };
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    fs.mkdirSync(OUT, { recursive: true });
    for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
      for (const [w, h] of [[2560, 1250], [1366, 768]]) {
        await app.emulateDpr(1, w, h);
        await app.goto('/');
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
        await app.reload();
        await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
        await ev(`(() => { const W = window; if (${q(theme)} !== 'nomad') W.wrizoTheme.set(${q(theme)});
          const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
          W.wrizoCreateJournalPage({ id: 'pn-a', text: ${q(TEXT)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id });
          W.wrizoPatchEntry('pn-a', { pageSettings: ${q(SETUP)} });
          localStorage.setItem('wrizo-mode-page-pn-a', 'revise'); W.wrizoFlushNow(); return true; })()`);
        await ev(`${theme === 'nomad' ? "localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1');" : ''} history.replaceState(null, '', '/?reorg=1&plans=1&notes=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/pn-a'); null`);
        await app.reload();
        await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor .wz-seam')", { label: 'the seam', timeout: 25000 }).catch(() => {});
        await sleep(2000);
        if (theme !== 'flux') { await ev(`['data-room', 'data-arbor2-room', 'data-machina2-room'].forEach((a) => document.documentElement.setAttribute(a, 'dark')); null`); await sleep(900); }
        for (const [which, js] of [['top', "document.querySelector('.mode-scroll').scrollTop = 0"], ['end', "(() => { const m = document.querySelector('.mode-scroll'); m.scrollTop = m.scrollHeight; })()"]]) {
          await ev(js + '; null'); await sleep(900);
          const seen = await ev("(() => { const e = document.querySelector('.wz-page-end[data-end=\"" + (which === 'top' ? 'head' : 'foot') + "\"]'); if (!e) return null; const r = e.getBoundingClientRect(), m = document.querySelector('.mode-scroll').getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom), Math.round(m.top), Math.round(m.bottom)]; })()");
          ok(`F [${theme} ${w} ${which}] the end is in the window`, !!seen && seen[0] >= seen[2] - 2 && seen[1] <= seen[3] + 2, seen);
          const s = await app.cdp('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(path.join(OUT, `${theme}-${w}-${which}.png`), Buffer.from(s.data, 'base64'));
        }
      }
    }
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); fails += 1; }
console.log(fails === 0 ? `\nENDS-FRAMES-DEC23: PASS (${count} checks)` : `\nENDS-FRAMES-DEC23: FAIL - ${fails}/${count}`);
process.exit(fails === 0 ? 0 : 1);
