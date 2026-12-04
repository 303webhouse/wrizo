// Machina at 2560, the same Page with both menus open: as it is drawn, and with a 12 px floor on the rail's names, the mode names and the menus' tabs (side branch only; never merged).
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LINES = Array.from({ length: 18 }, (_, i) => `Paragraph ${i + 1}. The rain had not stopped for three days, and the river was up past the second step of the mill.`);

async function press(app, sel) {
  const at = await app.evalJs(`(() => { const e = document.querySelector('${sel}'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  if (!at) throw new Error(`not there: ${sel}`);
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y);
  await sleep(1500); await app.mouseMove(2, 2); await sleep(400);
}

async function open(app, tone, floor) {
  await app.emulateDpr(1, 2560, 1440);
  await app.evalJs(`(() => { if (!(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'of-1')) { const W = window;
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
    page('of-1', ${JSON.stringify(['Chapter One', ...LINES].join('\n'))}, { origin: 'project', projectId: mill.id, orderIndex: 0 });
    page('of-2', 'Chapter Two\\nThe second morning.', { origin: 'project', projectId: mill.id, orderIndex: 1 });
    W.wrizoFlushNow(); } localStorage.setItem('wrizo-mode-page-of-1', 'drafting'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); return true; })()`);
  await sleep(300);
  await app.evalJs(`window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-theme', 'machina'); window.wrizoThemePrefs && window.wrizoThemePrefs.set({ page: '${tone}' }); history.replaceState(null, '', '/?reorg=1#/page/of-1'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'page', timeout: 20000 });
  await app.evalJs('document.fonts && document.fonts.ready.then(() => true)');
  await sleep(1800);
  const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
  if (worn !== 'machina') throw new Error(`the page wears ${worn}`);
  await press(app, '.reorg-top .desk-mode-tab[data-mode-key="draft"]');
  if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press(app, '.wz-sliver-grip');
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await press(app, '.wz-tutor-grip');
  // every piece of text in the three places; with a floor, any under 12 px is raised to it. What was found is printed, so the picture can be checked against it.
  const found = await app.evalJs(`(() => {
    const places = { rail: '.desk-frame-strip', modes: '.reorg-top .desk-mode-tab', boardsDoor: '.reorg-top .page-plan-door[data-page-plan-door], .chrome-top .page-plan-door[data-page-plan-door]', frontTabs: '.wz-sliver [role="tab"]', backTabs: '.wz-tutor-panel [role="tab"]' };
    const out = {};
    for (const [name, sel] of Object.entries(places)) {
      const seen = [];
      for (const root of document.querySelectorAll(sel)) {
        const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const els = [];
        while (w.nextNode()) if (w.currentNode.textContent.trim()) els.push(w.currentNode.parentElement);
        for (const e of els) {
          const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || getComputedStyle(e).visibility !== 'visible') continue;
          const was = parseFloat(getComputedStyle(e).fontSize);
          if (${floor ? 'true' : 'false'} && was < 12) { e.style.setProperty('transition', 'none', 'important'); e.style.setProperty('font-size', '12px', 'important'); }
          seen.push([e.textContent.trim().slice(0, 18), Math.round(was * 10) / 10, Math.round(parseFloat(getComputedStyle(e).fontSize) * 10) / 10]);
        }
      }
      out[name] = seen;
    }
    return JSON.stringify(out);
  })()`);
  console.log(`INFO label-floor ${floor ? 'floor' : 'asis'} ${found}`);
  await sleep(600);
}

export default {
  asis: (app, ctx) => open(app, ctx.tone, false),
  floor: (app, ctx) => open(app, ctx.tone, true),
};
