// A Board with its Back menu open, at 1366 and 2560, in Machina and Flux (side branch only; never merged).
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SIZE = { 1366: 768, 2560: 1440 };

async function open(app, tone, w, theme) {
  await app.emulateDpr(1, w, SIZE[w]);
  await app.evalJs(`(() => { if (!(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'bh-b')) { const W = window;
    W.wrizoCreateJournalPage({ id: 'bh-b', text: 'Plot board', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', text: 'Alpha', x: 0.02, y: 0.05, w: 0.22, h: 0.12, z: 0 }, { id: 'c2', kind: 'text', text: 'The flood', x: 0.35, y: 0.3, w: 0.22, h: 0.12, z: 1 }] });
    W.wrizoFlushNow(); } localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); return true; })()`);
  await sleep(300);
  await app.evalJs(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-theme', '${theme}'); window.wrizoThemePrefs && window.wrizoThemePrefs.set({ page: '${tone}' }); history.replaceState(null, '', '/?reorg=1#/page/bh-b'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.board-canvas') && !!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')", { label: `${theme} ${w}`, timeout: 20000 }).catch(() => {});
  await app.evalJs('document.fonts && document.fonts.ready.then(() => true)');
  await sleep(1500);
  const isOpen = await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'");
  if (!isOpen) {
    const g = await app.evalJs("(() => { const e = document.querySelector('.wz-tutor-grip'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()");
    if (g) { await app.mouseMove(g.x, g.y); await app.mouseDown(g.x, g.y); await app.mouseUp(g.x, g.y); await sleep(1500); await app.mouseMove(2, 2); await sleep(400); }
  }
  const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
  if (worn !== theme) throw new Error(`asked ${theme}, the page wears ${worn}`);
}

const screens = {};
for (const w of [1366, 2560]) {
  screens[`machina-${w}`] = (app, ctx) => open(app, ctx.tone, w, 'machina');
  screens[`flux-${w}`] = (app, ctx) => open(app, ctx.tone, w, 'flux');
}
export default screens;
