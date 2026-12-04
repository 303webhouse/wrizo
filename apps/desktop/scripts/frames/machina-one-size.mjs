// Machina's chrome at one size: a Page in Draft, a Board and the two menus open, at 1366, 1920 and 2560 (side branch only; never merged).
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LINES = Array.from({ length: 18 }, (_, i) => `Paragraph ${i + 1}. The rain had not stopped for three days, and the river was up past the second step of the mill.`);
const SIZE = { 1366: 768, 1920: 1080, 2560: 1440 };

async function open(app, tone, id, w, ready) {
  await app.emulateDpr(1, w, SIZE[w]);
  await app.evalJs(`(() => { if (!(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'of-1')) { const W = window;
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
    page('of-1', ${JSON.stringify(['Chapter One', ...LINES].join('\n'))}, { origin: 'project', projectId: mill.id, orderIndex: 0 });
    page('of-2', 'Chapter Two\\nThe second morning.', { origin: 'project', projectId: mill.id, orderIndex: 1 });
    page('of-b', 'Plot board', { origin: 'loose', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', text: 'Alpha', x: 0.02, y: 0.05, w: 0.22, h: 0.12, z: 0 }, { id: 'c2', kind: 'text', text: 'The flood', x: 0.35, y: 0.3, w: 0.22, h: 0.12, z: 1 }] });
    W.wrizoFlushNow(); } localStorage.setItem('wrizo-mode-page-of-1', 'drafting'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); return true; })()`);
  await sleep(300);
  await app.evalJs(`window.wrizoTheme.set('machina'); window.wrizoThemePrefs && window.wrizoThemePrefs.set({ page: '${tone}' }); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
  await app.reload();
  await app.waitFor(`!!document.querySelector('${ready}') && !document.querySelector('.wz-splash')`, { label: id, timeout: 20000 }).catch(() => {});
  await sleep(1800);
  if (id === 'of-1') {
    const at = await app.evalJs("(() => { const e = document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()");
    if (at) { await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(800); await app.mouseMove(2, 2); await sleep(600); }
  }
}
async function grip(app, sel) {
  const at = await app.evalJs(`(() => { const e = document.querySelector('${sel}'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  if (!at) return;
  const open = await app.evalJs(`document.querySelector('${sel === '.wz-sliver-grip' ? '.wz-sliver' : '.wz-tutor-panel'}')?.getAttribute('data-open') === 'true'`);
  if (!open) { await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(1500); await app.mouseMove(2, 2); await sleep(300); }
}

const screens = {};
for (const w of [1366, 1920, 2560]) {
  screens[`page-${w}`] = (app, ctx) => open(app, ctx.tone, 'of-1', w, '.forward-only-editor');
  screens[`board-${w}`] = (app, ctx) => open(app, ctx.tone, 'of-b', w, '.board-canvas');
  screens[`menus-${w}`] = async (app, ctx) => { await open(app, ctx.tone, 'of-1', w, '.forward-only-editor'); await grip(app, '.wz-sliver-grip'); await grip(app, '.wz-tutor-grip'); };
}
export default screens;
