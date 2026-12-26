// DIAG (not a check): while the bars are faded at 820 x 1180 on a touch screen, what that she cannot see would still take her finger? (effective opacity under .12 AND the point at its middle is its own)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await app.cdp('Emulation.setDeviceMetricsOverride', { width: 820, height: 1180, deviceScaleFactor: 1, mobile: true });
  await app.goto('/');
  for (const theme of ['machina', 'plateau', 'flux']) for (const mode of ['drafting', 'journal']) {
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); null`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
    await ev(`(() => { window.wrizoCreateJournalPage({ id: 'p1', text: 'My mother kept bees.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page' }); localStorage.setItem('wrizo-mode-page-p1', '${mode}'); window.wrizoFlushNow(); return null; })()`);
    await ev("location.hash = '#/'; null"); await sleep(500); await ev("location.hash = '#/page/p1'; null");
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'page', timeout: 30000 });
    await sleep(1500);
    await ev("document.querySelector('.forward-only-editor').focus(); null"); await app.typeKeys(' She sang to them.'); await sleep(4200);
    const got = await ev(`(() => { const op = (e) => { let o = 1; for (let n = e; n && n !== document.documentElement; n = n.parentElement) o *= Number(getComputedStyle(n).opacity); return o; };
      return { faded: !!document.querySelector('.desk-frame[data-writing="true"], .mode-stage[data-writing="true"]'), takes: [...document.querySelectorAll('button, a[href], input, select, [role=button], [role=tab], [role=menuitem], [role=switch]')].filter((e) => { const r = e.getBoundingClientRect(); if (r.width < 3 || r.height < 3) return false; if (op(e) >= 0.12) return false; const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === e || e.contains(h)); }).map((e) => (e.getAttribute('aria-label') || e.textContent || e.className).toString().trim().slice(0, 24) + ' .' + String(e.className).split(' ')[0]).slice(0, 12) }; })()`);
    console.log(`DIAG ${theme} ${mode} ${JSON.stringify(got)}`);
  }
});
console.log('DIAG VERIFY: done');
