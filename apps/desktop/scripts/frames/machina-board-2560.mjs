// Machina's Board with the Back open, at 2560 and 1920 (side branch only; never merged).
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function shot(app, w, h) {
  await app.emulateDpr(1, w, h);
  await app.evalJs(`(() => { if (!(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'mb-1')) {
    window.wrizoCreateJournalPage({ id: 'mb-1', text: 'Plot board', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', text: 'Alpha', x: 0.02, y: 0.05, w: 0.22, h: 0.12, z: 0 }, { id: 'c2', kind: 'text', text: 'The far card', x: 0.74, y: 0.3, w: 0.22, h: 0.12, z: 1 }], createdAt: '2026-04-01T00:00:00.000Z', source: 'page' });
    window.wrizoFlushNow(); } localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); return true; })()`);
  await sleep(300);
  await app.evalJs(`window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1#/page/mb-1'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.board-canvas') && !!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')", { label: 'the Board', timeout: 20000 }).catch(() => {});
  await sleep(1800);
  const g = await app.evalJs("(() => { const e = document.querySelector('.wz-tutor-grip'); if (!e || e.getAttribute('aria-expanded') === 'true') return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()");
  if (g) { await app.mouseMove(g[0], g[1]); await app.mouseDown(g[0], g[1]); await app.mouseUp(g[0], g[1]); }
  await sleep(1500);
}

export default {
  'board-2560': (app) => shot(app, 2560, 1440),
  'board-1920': (app) => shot(app, 1920, 1080),
};
