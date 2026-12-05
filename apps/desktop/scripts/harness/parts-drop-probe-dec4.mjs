// PROBE (never merge): is the Page's Sections drop (the top bar's "1 / 6") seen? No scrolling of any kind; what the pointer meets, which ancestors clip, and a picture.
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 20000 });
  await ev(`(() => { const W = window; const novel = W.wrizoCreateProject('Novel');
    for (let i = 1; i <= 6; i += 1) W.wrizoCreateJournalPage({ id: 'tl-s' + i, text: 'Section ' + i + ' of the novel', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: novel.id, orderIndex: i - 1 });
    W.wrizoFlushNow(); })(); null`);
  for (const theme of ['plateau', 'machina', 'flux']) {
    await ev(`localStorage.setItem('wrizo-theme', '${theme}'); history.replaceState(null, '', '/#/page/tl-s1'); null`);
    await app.reload();
    await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.reorg-top [data-top-part-count]')", { label: theme, timeout: 20000 });
    await sleep(1500);
    const c = await ev("(() => { const r = document.querySelector('.reorg-top [data-top-part-count]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()");
    await app.mouseMove(c.x, c.y); await app.mouseDown(c.x, c.y); await app.mouseUp(c.x, c.y);
    await sleep(900);
    console.log(theme, JSON.stringify(await ev(`(() => { const d = document.querySelector('[data-top-parts-drop]'); if (!d) return { none: true };
      const R = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); };
      const up = []; for (let n = d.parentElement; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (s.overflow !== 'visible' || s.clipPath !== 'none') up.push({ c: String(n.className).slice(0, 40), o: s.overflow, clip: s.clipPath === 'none' ? null : 'clip', r: R(n), st: n.scrollTop }); }
      const rows = [...d.querySelectorAll('[data-part-row]')].map((el) => { const r = el.getBoundingClientRect(); const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { r: R(el), hit: !!at && d.contains(at), met: at ? String(at.className).slice(0, 30) : null }; });
      return { drop: R(d), clips: up, rows: rows.slice(0, 6) }; })()`)));
    const shot = await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 55, clip: { x: 0, y: 0, width: 1366, height: 520, scale: 0.6 } });
    console.log(`SHOT ${theme} ${shot.data ?? shot.result?.data}`);
  }
});
console.log('\nPARTS-DROP-PROBE-DEC4 VERIFY: PASS (probe)');
