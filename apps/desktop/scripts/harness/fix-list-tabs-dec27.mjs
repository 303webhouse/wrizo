// THE ONE LIST'S FIVE TABS AT 320 (FIX; Fable, Dec 26, 11:18 pm: the Trash lay right under the ×; he mended it at L128's join and asked for its check). A tablet on its side, 1180 x 820 under a finger, four looks:
//   T1  no tab lies within 12 px of the × that closes the list, and every tab stands whole inside the list
// Red on 368628f30 (before the mend). Run: node scripts/harness/fix-list-tabs-dec27.mjs (from apps/desktop; Actions or a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : null;
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
const checks = [], ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS  ' : 'FAIL  ') + name + (pass || detail === undefined ? '' : '  ' + J(detail).slice(0, 700))); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 1180, height: 820, deviceScaleFactor: 1, mobile: true });
    for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','0'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); true`);
      await app.reload();
      await app.waitFor('!!window.wrizoCreateJournalPage', { timeout: 30000, label: 'up' });
      await app.waitFor("!document.querySelector('.wz-splash')", { timeout: 30000, label: 'past the splash' });
      await ev("window.wrizoCreateJournalPage({ id: 't1', text: 'The harbor lamp burned over the water.', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-t1', 'drafting'); location.hash = '#/page/t1'; true");
      await app.waitFor("!!document.querySelector('.desk-frame-stage .forward-only-editor')", { timeout: 30000, label: 'her Page' });
      await sleep(1500);
      const open = await ev("(() => { const b = document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]'); if (!b) return false; b.click(); return true; })()");
      await app.waitFor("!!document.querySelector('.wz-cascade-panel:not([data-visible=\"false\"]) .wz-one-tabs button')", { timeout: 20000, label: 'the list' }).catch(() => {});
      await sleep(1200);
      const m = await ev(`(() => { const p = document.querySelector('.wz-cascade-panel:not([data-visible="false"])'), x = p?.querySelector('.wz-cascade-dock-btn'), tabs = [...(p?.querySelectorAll('.wz-one-tabs button') ?? [])]; if (!p || !x) return null;
        const q = p.getBoundingClientRect(), c = x.getBoundingClientRect();
        const gap = (r) => Math.max(0, c.left - r.right, r.left - c.right, c.top - r.bottom, r.top - c.bottom);
        return { list: Math.round(q.width), n: tabs.length, near: tabs.map((t) => [t.getAttribute('data-tab'), Math.round(gap(t.getBoundingClientRect()))]).filter(([, g]) => g < 12), out: tabs.filter((t) => { const r = t.getBoundingClientRect(); return r.right > q.right + 0.5 || r.left < q.left - 0.5; }).map((t) => t.getAttribute('data-tab')) }; })()`);
      if (FRAMES) fs.writeFileSync(path.join(FRAMES, `tabs-${theme}.png`), Buffer.from(await app.screenshot(), 'base64'));
      ok(`[${theme}] T1 no tab of the five lies within 12 px of the ×, and every tab stands whole in the list`, open && !!m && m.n >= 4 && m.near.length === 0 && m.out.length === 0, m);
    }
  });
} catch (e) { ok('the run ended by itself', false, String(e?.stack || e).slice(0, 400)); }
const fails = checks.filter((x) => !x).length;
console.log(`\nFIX-LIST-TABS-DEC27 VERIFY: ${fails ? 'FAIL' : 'PASS'} (${checks.length - fails}/${checks.length})`);
process.exit(fails ? 1 : 0);
