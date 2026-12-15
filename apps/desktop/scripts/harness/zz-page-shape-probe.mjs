// PROBE, never merges: the drawn page's width and height against the Letter paper it stands for (Fable, Dec 15, FIX item 3). Changes nothing.
process.env.WS_ARBOR2 = process.env.WS_ARBOR2 || 'default';
process.env.WS_PLACE = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const READ = `(() => {
  const p = document.querySelector('.desk-frame-stage .mode-page'); if (!p) return null;
  const r = p.getBoundingClientRect();
  return { w: Math.round(r.width), h: Math.round(r.height), zoom: !!document.querySelector('.mode-pagecol[data-zoom="true"]'),
    front: !!document.querySelector('.wz-sliver[data-open="true"]'), inner: [innerWidth, innerHeight],
    theme: document.documentElement.getAttribute('data-theme') };
})()`;
const GRIP = `(() => { const g = document.querySelector('.wz-sliver-grip'); if (!g) return 'none'; const r = g.getBoundingClientRect(), s = getComputedStyle(g);
  if (s.visibility === 'hidden' || s.display === 'none' || !r.width) return 'hidden'; g.click(); return 'clicked'; })()`;
const rows = [];
await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => { window.wrizoCreateJournalPage({ id: 'ps-a', text: 'The rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'journal' }); window.wrizoFlushNow(); return true; })()`);
  for (const [W, H] of [[1366, 768], [1920, 1080], [2560, 1440]]) {
    await app.emulateDpr(1, W, H);
    for (const theme of ['plateau', 'machina', 'flux']) {
      for (const [mode, label] of [['journal', 'Free Write'], ['drafting', 'Draft']]) {
        await app.evalJs(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-ps-a', '${mode}'); history.replaceState(null, '', '/#/page/ps-a'); null`);
        await app.reload();
        await app.waitFor(`!!document.querySelector('.desk-frame-stage .mode-page')`, { label: `page ${W} ${theme} ${mode}`, timeout: 20000 }).catch(() => {});
        await sleep(2600);
        const closed = await app.evalJs(READ);
        let how = await app.evalJs(GRIP);
        if (how !== 'clicked') {
          await app.evalJs(`(document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: '/', code: 'Slash', ctrlKey: true, bubbles: true, cancelable: true })); null`);
          how = 'Ctrl+/';
        }
        await sleep(2000);
        const open = await app.evalJs(READ);
        rows.push({ W, H, theme, label, closed, open, how });
      }
    }
  }
});
const cell = (m) => {
  if (!m) return 'no page read';
  const full = Math.round(m.w * 11 / 8.5);
  return `${m.w} x ${m.h} | w:h ${(m.w / m.h).toFixed(2)} | a whole Letter this wide is ${full} tall | ${Math.round(100 * m.h / full)}% of it drawn${m.zoom ? ' | zoomed' : ''}`;
};
for (const r of rows) {
  const name = { plateau: 'Arbor', machina: 'Machina', flux: 'Flux' }[r.theme];
  console.log(`SHAPE ${r.W}x${r.H} | ${name} | ${r.label} | closed | ${cell(r.closed)}`);
  console.log(`SHAPE ${r.W}x${r.H} | ${name} | ${r.label} | Front open (${r.how}${r.open && r.open.front ? '' : ', it did NOT open'}) | ${cell(r.open)}`);
}
console.log('\nPAGE-SHAPE-PROBE VERIFY: FAIL (a probe: it always fails, so its lines are printed)');
process.exit(1);
