process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// a probe, never joined: at 1366 x 768, does a docked link come back after a reload, and what lies over her left margin?
await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2', '1'); localStorage.setItem('wrizo-nomad-tour-seen', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  const words = Array.from({ length: 30 }, (_, i) => `The coat stayed on the seat while the river went by the window, number ${i}.`).join(' ');
  const ids = await app.evalJs(`(() => { const a = window.wrizoCreateJournalPage({ text: ${JSON.stringify(words)} }).id, b = window.wrizoCreateJournalPage({ text: 'Smith, a source kept beside.' }).id; localStorage.setItem('wrizo-link-dock', JSON.stringify({ [a]: { entryId: b } })); window.wrizoFlushNow(); return [a, b]; })()`);
  for (const theme of ['machina', 'flux', 'plateau', 'nomad']) {
    await app.evalJs(`window.wrizoTheme?.set(${JSON.stringify(theme)}); localStorage.setItem('wrizo-mode-page-${ids[0]}', 'drafting'); location.hash = '#/'; null`);
    await sleep(600);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
    await app.evalJs(`location.hash = '#/page/${ids[0]}'; null`);
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the Page' }); await sleep(2500);
    const m = await app.evalJs(`(() => {
      const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.right)]; };
      const page = document.querySelector('.desk-frame-stage--prose .mode-page'), ed = document.querySelector('.forward-only-editor'), p = page.getBoundingClientRect(), q = ed.getBoundingClientRect();
      const hit = (x, y) => { const e = document.elementFromPoint(x, y); return e ? (e.tagName.toLowerCase() + '.' + String(e.className && e.className.baseVal === undefined ? e.className : '').split(' ').slice(0, 3).join('.')) : null; };
      const x = p.left + (q.left - p.left) * 0.5;
      return { stage: r('.desk-frame-stage'), page: r('.desk-frame-stage--prose .mode-page'), words: [Math.round(q.left), Math.round(q.right)], dock: !!document.querySelector('.wz-link-dock'), margin: [Math.round(x), hit(x, 250), hit(x, 400), hit(x, 600)] };
    })()`);
    console.log('PROBE', theme, JSON.stringify(m));
  }
  return [];
});
console.log('L128-PROBE VERIFY: PASS - a probe');
process.exit(0);
