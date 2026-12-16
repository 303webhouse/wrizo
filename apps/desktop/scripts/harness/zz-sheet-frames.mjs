// PROBE, never merges: screenshots of the running sheet from the real build, at Nick's window (2044x998 at 125%) and at 1366, three themes, both rooms.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WORDS = 'The ferry came in late and nobody on the quay looked up from what they were doing. A boy coiled rope by the bollard. Two women argued over a crate of plums and the price of the crossing, and the gulls stood about as if they had paid. ';
const SHORT = [WORDS, WORDS + WORDS, WORDS].join('\n\n');
const LONG = Array.from({ length: 14 }, (_, i) => `${i + 1}. ${WORDS}${WORDS}`).join('\n\n');
const SIZES = [['his-window', 1.25, 2044, 998], ['1366', 1, 1366, 768]];
const LOOKS = [['arbor-day', 'plateau', 'day', 'light'], ['arbor-night', 'plateau', 'night', 'dark'], ['flux-day', 'flux', 'day', 'light'], ['flux-night', 'flux', 'night', 'dark'], ['machina-day', 'machina', 'day', 'light'], ['machina-night', 'machina', 'night', 'dark']];
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams' });
  for (const [id, text] of [['sf-short', SHORT], ['sf-long', LONG]]) await ev(`window.wrizoCreateJournalPage(${JSON.stringify({ id, text, createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: 'page', shelved: true })}); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); window.wrizoFlushNow(); null`);
  await ev("(() => { const s = JSON.parse(localStorage.getItem('wrizo-writing-settings') || '{}'); Object.assign(s, { instrumentsOn: true, progress: 'words', themeTracker: true }); localStorage.setItem('wrizo-writing-settings', JSON.stringify(s)); })()");
  const shoot = async (name) => {
    const r = await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 55 });
    console.log('FRAME ' + name + ' ' + r.data);
  };
  const scrollTo = async (y) => { for (let i = 0; i < 3; i++) { await ev(`(() => { const sc = document.querySelector('.desk-frame-stage .mode-scroll'); if (sc) sc.scrollTop = ${y}; })()`); await sleep(500); } };
  for (const [size, dpr, w, h] of SIZES) {
    await app.emulateDpr(dpr, w, h);
    for (const [look, theme, room, tone] of LOOKS) {
      for (const [id, states] of [['sf-short', [['1-top', 0], ['2-end', 999999]]], ['sf-long', [['3-middle', 520]]]]) {
        const name = `${size}-${look}-${states[0][0]}`;
        try {
          await ev(`location.hash = '#/'; null`); await sleep(200);
          await ev(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ page: '${tone}' })); history.replaceState(null, '', '/?reorg=1&arbor2room=${room}#/page/${id}'); null`);
          await app.reload();
          await app.waitFor("!!document.querySelector('.desk-frame-stage .forward-only-editor')", { label: name, timeout: 20000 });
          await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash', timeout: 15000 });
          if (theme === 'machina') await ev(`document.documentElement.setAttribute('data-room', '${room === 'day' ? 'light' : 'dark'}'); null`);
          await app.mouseMove(w - 40, 60);
          await sleep(7500);
          for (const [state, y] of states) {
            await scrollTo(y);
            await sleep(400);
            console.log('READ ' + `${size}-${look}-${state} ` + JSON.stringify(await ev("(() => { const p = document.querySelector('.desk-frame-stage .mode-page'), c = p.parentElement, r = p.getBoundingClientRect(); return { box: [r.left, r.top, r.width, r.height].map(Math.round), col: c.getAttributeNames().join(' '), style: c.getAttribute('style') }; })()")));
            await shoot(`${size}-${look}-${state}`);
          }
        } catch (e) { console.log('READ ' + name + ' failed: ' + String(e && e.message || e).slice(0, 300)); }
      }
    }
  }
});
console.log('\nSHEET-FRAMES VERIFY: FAIL (a probe: it always fails, so its lines are printed)');
process.exit(1);
