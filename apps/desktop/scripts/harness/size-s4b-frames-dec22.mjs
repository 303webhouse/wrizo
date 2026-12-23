// CAMERA (never merged) FOR S4b: the floor, as she sees it. Arbor, Machina, Flux at 2560 x 1250, then 1366 x 768: the Front menu's Text tab with Page Setup and the font list open (the Section foot under the
// page), the Ink tab with Colour open, the Sections list, and the rail's Projects pop-out.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const WORDS = 'The morning light came in low across the table, and she began to write. The harbour was full of boats.';
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 600) => { await ev(`(() => { const b = document.querySelector(${q(sel)}); if (b) b.click(); return !!b; })()`); await sleep(wait); };
    const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'size-s4b-frames-dec22');
    fs.mkdirSync(OUT, { recursive: true });
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(s.data, 'base64')); };
    for (const [W, H] of [[2560, 1250], [1366, 768]]) {
      for (const [theme, name] of [['plateau', 'arbor'], ['machina', 'machina'], ['flux', 'flux']]) {
        await app.emulateDpr(1, W, H);
        await app.goto('/');
        await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
        await app.reload();
        await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'seams', timeout: 30000 });
        await ev(`(() => { const Wn = window; Wn.wrizoTheme.set(${q(theme)}); const d = Wn.wrizoCreateDrawer('Fiction'); const m = Wn.wrizoCreateProject('The Mill'); Wn.wrizoSetProjectDrawer(m.id, d.id);
          ['Chapter 1', 'Chapter 2', 'Chapter 3'].forEach((t, i) => { Wn.wrizoCreateJournalPage({ id: 'w-ch' + (i + 1), text: t + '\\n${WORDS}', createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: m.id, orderIndex: i }); localStorage.setItem('wrizo-mode-page-w-ch' + (i + 1), 'drafting'); }); Wn.wrizoFlushNow(); return true; })()`);
        const page = async () => { await ev("history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/w-ch1'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'page', timeout: 25000 }).catch(() => {}); await sleep(1500); };
        const front = async () => { if (await ev("document.querySelector('.wz-sliver-grip')?.parentElement?.getAttribute('data-open') !== 'true'")) await click('.wz-sliver-grip', 1200); };
        await page(); await front(); await click('#wz-sliver-tab-text', 700); await click('[data-text-fold="pagesetup"]', 700); await shot(`${name}-${W}-pagesetup`);
        await click('.wz-type-face', 600); await click('.wz-type-add', 600); await shot(`${name}-${W}-fonts`);
        await page(); await front(); await click('#wz-sliver-tab-ink', 700); const up = await ev("document.querySelector('[data-ink-row][aria-expanded=\"true\"]')?.getAttribute('data-ink-row') || null"); if (up && up !== 'colour') await click(`[data-ink-row="${up}"]`, 600); await click('[data-ink-row="colour"]', 700); await shot(`${name}-${W}-ink`);
        await page(); await front(); await click('#wz-sliver-tab-parts', 800); await shot(`${name}-${W}-sections`);
        await page(); await click('.wz-reorg-rail .wz-strip-item[data-category="reorg-projects"]', 1000); await shot(`${name}-${W}-projects`);
        ok(`frames ${name} ${W}`, true);
      }
    }
  });
} catch (e) {
  count += 1; fails += 1; console.log('HARNESS ERROR: ' + String(e && e.stack || e).slice(0, 1000));
}
console.log(fails ? `SIZE-S4B-FRAMES CAMERA: FAIL - ${fails}/${count}` : `SIZE-S4B-FRAMES CAMERA: PASS (${count} checks)`);
process.exit(fails ? 1 : 0);
