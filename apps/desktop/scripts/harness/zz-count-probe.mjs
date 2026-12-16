// PROBE, never merges: what stands behind the word count in bug83-count-row's own window (1366x900 at 2x, Arbor with the redesign off).
import { withHarness } from '../runtime-verify.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await withHarness(async (app) => {
  await app.emulateDpr(2, 1366, 900);
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','plateau'); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'serif', page: 'dark', fade: 'on' }));`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 15000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash', timeout: 15000 }).catch(() => {});
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'zz-count', text: 'kettle', createdAt: new Date().toISOString(), origin: 'journal', source: 'page' })})`);
  await sleep(450);
  await app.evalJs("location.hash = '#/page/zz-count'");
  await app.waitFor("!!document.querySelector('.mode-pmeta > span:first-child')", { label: 'count row', timeout: 12000 });
  for (const at of [1200, 4000]) {
    await sleep(at);
    console.log('READ ' + at + ' ' + JSON.stringify(await app.evalJs(`(() => {
      const box = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return { r: [r.left, r.top, r.width, r.height].map(Math.round), bg: c.backgroundColor, img: c.backgroundImage.slice(0, 160), z: c.zIndex, pos: c.position, mb: c.marginBottom, pad: c.padding }; };
      const a = document.querySelector('.desk-frame-rhizome-anchor'), b = a && getComputedStyle(a, '::before');
      const s = document.querySelector('.desk-frame-stage--prose');
      return { win: [innerWidth, innerHeight], stage: box('.desk-frame-stage--prose'), stageStyle: s && s.getAttribute('style'), host: box('.desk-frame-host'), page: box('.desk-frame-stage .mode-page'), anchor: box('.desk-frame-rhizome-anchor'), inst: box('.desk-frame-instrument'), pmeta: box('.mode-pmeta'), words: box('.mode-pmeta > span:first-child'),
        bar: b && { content: b.content, left: b.left, width: b.width, height: b.height, bottom: b.bottom, bg: b.backgroundColor, display: b.display, opacity: b.opacity, z: b.zIndex }, at: document.elementsFromPoint(300, 888).map((e) => e.tagName + '.' + String(e.className).slice(0, 80)) };
    })()`)));
    console.log('FRAME count-foot-' + at + ' ' + (await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 60, clip: { x: 200, y: 780, width: 980, height: 120, scale: 1 } })).data);
  }
});
console.log('\nCOUNT-PROBE VERIFY: FAIL (a probe: it always fails, so its lines are printed)');
process.exit(1);
