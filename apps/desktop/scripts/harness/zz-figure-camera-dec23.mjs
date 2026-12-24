// POLISH: A CAMERA, never merged. A figure that moves whole to the next page, in Revise and in Publish. Machina by night, 2560 x 1250.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'figure-camera-dec23');
let fails = 0;
const PARA = 'The morning light came in low across the table, and she began to write what she had been carrying for weeks: the long walk to the mill, the way the water sounded under the boards, and the one sentence that had refused to come until now';
const text = (n) => Array.from({ length: n }, (_, i) => `${PARA}. ${PARA.slice(0, PARA.indexOf(' ', 60 + (i % 5) * 23))}.`).join('\n');
const SETUP = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: true, text: 'Working copy' }, footers: { on: true, text: 'Draft 2' } };
const CHART = '```figure:chart bars Boats landed\nJan | 41\nFeb | 38\nMar | 52\nApr | 77\n```';
const BODY = `${text(6)}\n${CHART}\n${text(4)}`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    fs.mkdirSync(OUT, { recursive: true });
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(s.data, 'base64')); };
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
    await ev(`(() => { const W = window; W.wrizoTheme.set('machina');
      const drawer = W.wrizoCreateDrawer('Fiction'); const set = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(set.id, drawer.id);
      W.wrizoCreateJournalPage({ id: 'fc-1', text: ${q(BODY)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: set.id }); W.wrizoPatchEntry('fc-1', { pageSettings: ${q(SETUP)} });
      localStorage.setItem('wrizo-mode-page-fc-1', 'revise'); W.wrizoFlushNow(); return true; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/fc-1'); null`);
    await app.reload();
    await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor .md-fig')", { label: 'the page', timeout: 40000 }).catch(() => {});
    await sleep(2500);
    await ev(`document.documentElement.setAttribute('data-room', 'dark'); document.documentElement.setAttribute('data-machina2-room', 'dark'); null`);
    await sleep(900);
    await ev(`(() => { const s = document.querySelector('.forward-only-editor .md-fig-head').closest('.wz-row'), sc = document.querySelector('.mode-scroll'); sc.scrollTop += s.getBoundingClientRect().top - window.innerHeight * 0.45; return true; })()`);
    await sleep(900);
    await shot('revise-figure-opens-page-2-machina-night-2560');
    await ev(`(() => { const b = [...document.querySelectorAll('button, [role=tab]')].find((x) => x.textContent.trim().toLowerCase() === 'publish'); if (b) b.click(); return !!b; })()`);
    await app.waitFor("!!document.querySelector('.reorg-pub figure.wz-fig')", { label: 'the publishing view', timeout: 25000 }).catch(() => {});
    await sleep(2500);
    await ev(`(() => { const f = document.querySelector('.reorg-pub figure.wz-fig'), sc = document.querySelector('.reorg-pub-scroll'); sc.scrollTop += f.getBoundingClientRect().top - window.innerHeight * 0.45; return true; })()`);
    await sleep(900);
    await shot('publish-figure-opens-page-2-machina-night-2560');
    console.log('PASS  C1 two pictures taken');
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); fails += 1; }
console.log(fails === 0 ? '\nFIGURE-CAMERA-DEC23: PASS (1 checks)' : `\nFIGURE-CAMERA-DEC23: FAIL - ${fails}/1`);
process.exit(fails === 0 ? 0 : 1);
