process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// a probe, never joined: do her words wrap the same in a narrow desk as in a wide one, under a drawing?
await withHarness(async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  const words = Array.from({ length: 40 }, (_, i) => `The coat stayed on the seat while the river went by the window, number ${i}.`).join(' ') + ' MARKER at the end.';
  const points = (y) => ({ points: [{ x: 0.15, y }, { x: 0.5, y }, { x: 0.85, y }], tip: 'pen', size: 6 });
  for (const theme of ['machina', 'flux', 'plateau', 'nomad']) {
    await app.emulateDpr(1, 1366, 768); await app.evalJs("location.hash = '#/'"); await sleep(700);
    const id = await app.evalJs(`(() => { window.wrizoTheme?.set(${JSON.stringify(theme)}); const id = window.wrizoCreateJournalPage({ text: ${JSON.stringify(words)} }).id; window.wrizoPatchEntry(id, { strokes: ${JSON.stringify([points(0.1), points(0.5)])} }); return id; })()`);
    for (const W of [1920, 1366, 1100, 1000, 900, 700]) {
      await app.emulateDpr(1, W, 768); await app.evalJs("location.hash = '#/'"); await sleep(500);
      await app.evalJs(`location.hash = '#/page/${id}'`);
      await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the Page' }); await sleep(2000);
      const m = await app.evalJs(`(() => {
        const e = document.querySelector('.forward-only-editor'), cs = getComputedStyle(e), r = e.getBoundingClientRect(), k = r.width / e.offsetWidth;
        const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n, at = null;
        while ((n = walk.nextNode())) { const i = n.data.indexOf('MARKER'); if (i >= 0) { const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + 6); const b = g.getBoundingClientRect(); at = [Math.round((b.left - r.left) / k), Math.round((b.top - r.top) / k + e.scrollTop)]; } }
        const s = document.querySelector('.wz-ink-sheet'), q = s?.getBoundingClientRect();
        return { framed: !!document.querySelector('.desk-frame'), scale: Math.round(k * 100) / 100, wide: e.offsetWidth, fs: cs.fontSize, lh: cs.lineHeight, tall: e.scrollHeight, marker: at, ink: q ? [Math.round((q.left - r.left) / k), Math.round(q.width / k)] : null, canvases: document.querySelectorAll('canvas.ink-committed').length };
      })()`);
      console.log('PROBE', theme, W, JSON.stringify(m));
    }
  }
  return [];
});
console.log('NARROW-MEASURE VERIFY: PASS - a probe');
process.exit(0);
