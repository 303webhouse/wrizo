// DIAG (not a check): does a finger carry a Card at 820 x 1180? Holds of 80, 300 and 700 ms before the move; at 1180 too.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.cdp('Emulation.setDeviceMetricsOverride', { width: 820, height: 1180, deviceScaleFactor: 1, mobile: true });
  await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await app.goto('/');
  for (const theme of ['machina', 'plateau']) {
    for (const [w, h] of [[820, 1180], [1180, 820]]) {
      for (const hold of [80, 300, 700]) {
        await app.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); null`);
        await app.reload();
        await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
        await ev("window.wrizoCreateJournalPage({ id: 'bd', text: '', pageType: 'board', source: 'page', origin: 'loose', boxes: [{ id: 'c1', kind: 'text', x: 0.2, y: 0.2, w: 0.3, h: 0.08, z: 1, text: 'The smoker.' }], createdAt: new Date().toISOString() }); window.wrizoFlushNow(); null");
        await ev("location.hash = '#/page/bd'; null");
        await app.waitFor("!!document.querySelector('.board-canvas [data-box-id]') && !document.querySelector('.wz-splash')", { label: 'board', timeout: 30000 });
        await sleep(1200);
        const at = () => ev("(() => { const e = document.querySelector('.board-canvas [data-box-id=\"c1\"]'); const r = e.getBoundingClientRect(); const x = r.left + 30, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return { x, y, left: Math.round(r.left), top: Math.round(r.top), hit: String(h && h.className).slice(0, 40), ta: getComputedStyle(e).touchAction }; })()");
        const a = await at();
        const t = (type, pts) => app.cdp('Input.dispatchTouchEvent', { type, touchPoints: pts });
        await t('touchStart', [{ x: a.x, y: a.y }]); await sleep(hold);
        for (let i = 1; i <= 16; i += 1) { await t('touchMove', [{ x: a.x + 140 * i / 16, y: a.y + 220 * i / 16 }]); await sleep(30); }
        await sleep(120); await t('touchEnd', []); await sleep(900);
        const b = await at();
        const popup = await ev("!!document.querySelector('.board-popup-editor')");
        console.log(`DIAG ${theme} ${w}x${h} hold ${hold}: ${a.left},${a.top} -> ${b.left},${b.top} popup=${popup} hit=${a.hit} touchAction=${a.ta}`);
      }
    }
  }
});
console.log('DIAG VERIFY: done');
