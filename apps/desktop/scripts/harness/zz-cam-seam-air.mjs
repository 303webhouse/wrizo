// POLISH: A CAMERA, never merged. Page Settings' seam note and what is drawn under it, at 2560, in four looks.
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'seam-air-dec24');
const TEXT = 'The morning light came in low across the table, and she began to write.';
const SETUP = { menuType: 'poem', margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: true, text: 'Chapter One' }, footers: { on: true, text: 'Draft 2' } };
let fails = 0;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    fs.mkdirSync(OUT, { recursive: true });
    const click = async (sel, wait = 700) => { const hit = await ev(`(() => { const b = [...document.querySelectorAll(${q(sel)})].find((e) => e.getClientRects().length); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    await app.emulateDpr(1, 2560, 1250);
    for (const theme of ['machina', 'flux', 'plateau', 'nomad']) {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; W.wrizoTheme.set(${q(theme)});
        const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
        W.wrizoCreateJournalPage({ id: 'pn-a', text: ${q(TEXT)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id });
        W.wrizoPatchEntry('pn-a', { pageSettings: ${q(SETUP)} });
        localStorage.setItem('wrizo-mode-page-pn-a', 'drafting'); W.wrizoFlushNow(); return true; })()`);
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/pn-a'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(2000);
      if (theme === 'nomad') { await ev(`(() => { const b = document.elementFromPoint(41, 1222)?.closest('button'); if (b) b.click(); return !!b; })()`); await sleep(1500); }
      if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200);
      await click('#wz-sliver-tab-text', 700);
      await click('[data-text-fold="pagesetup"]', 900);
      await ev(`document.querySelector('[data-seam-hint]')?.scrollIntoView({ block: 'center' }); null`);
      await sleep(600);
      const seen = await ev(`(() => { const n = document.querySelector('[data-seam-hint]'); if (!n) return null; const h = n.getBoundingClientRect(); const R = (r) => [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)];
        const under = [...document.querySelectorAll('*')].map((el) => { const r = el.getBoundingClientRect(); if (!r.width && !r.height) return null; if (r.top < h.bottom - 3 || r.top > h.bottom + 70 || r.right < h.left || r.left > h.right) return null; const s = getComputedStyle(el); const drawn = parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== 'none' || el.tagName === 'HR' || parseFloat(s.borderBottomWidth) > 0; return drawn ? { el: el.tagName.toLowerCase() + '.' + String(el.className?.baseVal ?? el.className).slice(0, 80), r: R(r), top: s.borderTopWidth + ' ' + s.borderTopColor, shadow: s.boxShadow.slice(0, 60), bottom: s.borderBottomWidth } : null; }).filter(Boolean).slice(0, 12);
        return { note: R(h), marginBottom: getComputedStyle(n).marginBottom, parent: n.parentElement.className, next: n.nextElementSibling ? n.nextElementSibling.className : null, under }; })()`);
      console.log(`CAM [${theme}] ${JSON.stringify(seen)}`);
      const s = await app.cdp('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(OUT, `${theme}.png`), Buffer.from(s.data, 'base64'));
      await ev(`(() => { const n = document.querySelector('[data-seam-hint]'); if (n) n.style.marginBottom = '0px'; return true; })()`);
      await sleep(400);
      const b = await app.cdp('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(OUT, `${theme}-before.png`), Buffer.from(b.data, 'base64'));
      if (!seen) fails += 1;
    }
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); fails += 1; }
console.log(fails === 0 ? '\nZZ-CAM-SEAM-AIR VERIFY: PASS' : `\nZZ-CAM-SEAM-AIR VERIFY: FAIL - ${fails}`);
