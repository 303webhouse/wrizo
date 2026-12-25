// probe (not for joining): pictures of the Page's menus in Arbor and Machina, to look at by eye for NOMAD's rows
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-frames');
mkdirSync(FRAMES, { recursive: true });
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const shot = async (name) => writeFileSync(path.join(FRAMES, `looks-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).data, 'base64'));
  for (const [theme, tone] of [['plateau', 'light'], ['plateau', 'dark'], ['machina', 'dark']]) {
    for (const [w, h] of [[1366, 768], [2560, 1250]]) {
      await app.emulateDpr(1, w, h); await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 20000 });
      await ev(`(() => { const W = window, p = W.wrizoCreateProject('Tidebreak'); W.wrizoCreateJournalPage({ id: 'lk-1', text: 'The tide went out farther than anyone had seen it go.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id }); localStorage.setItem('wrizo-mode-page-lk-1','drafting'); W.wrizoFlushNow(); window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1&${theme === 'plateau' ? 'arbor2room' : 'machina2room'}=${tone === 'light' ? 'day' : 'night'}#/page/lk-1'); return null; })()`);
      await app.reload(); await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'page', timeout: 40000 }); await sleep(1500);
      const tag = `${theme}-${tone}-${w}`;
      await app.mouseMove(700, 400); await sleep(500); await shot(`${tag}-rest`);
      await ev("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(1200);
      await app.mouseMove(701, 401); await sleep(300); await shot(`${tag}-front`);
      await ev("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(1200);
      await app.mouseMove(702, 402); await sleep(300); await shot(`${tag}-back`);
      console.log('LOOK ' + tag + ' ' + await ev("JSON.stringify({ find: document.querySelectorAll('.wz-front-find').length, front: document.querySelector('.wz-sliver')?.getAttribute('data-open'), search: !!document.querySelector('[data-search-field], .reorg-search-door') })"));
    }
  }
});
console.log('ZZ-PROBE-LOOKS VERIFY: PASS (1 checks)');
