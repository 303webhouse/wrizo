// FLUX'S RAIL IN A SHORT WINDOW, as a frame to look at (VISUAL-B, Dec 16; Fable, 9:06 am): 1366 x 706, her pins standing, the rail's names on, the Trash with its full space under it.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=flux -f widths=1366 -f tones=dark -f screens_file=apps/desktop/scripts/frames/flux-short-rail-dec16.mjs -f screens=rail-706,rail-768
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (h) => async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); history.replaceState(null, '', '/#/'); null");
  await app.reload();
  try {
    await app.waitFor("typeof window.wrizoCreateDrawer === 'function' && !document.querySelector('.wz-splash')", { label: 'the Desk', timeout: 30000 });
    await app.evalJs(`(() => {
      const W = window;
      const d = W.wrizoCreateDrawer('Grants');
      const p = W.wrizoCreateProject('Budget'); W.wrizoSetProjectDrawer(p.id, d.id);
      ['fs-a', 'fs-b', 'fs-c'].forEach((id, i) => W.wrizoCreateJournalPage({ id, text: 'Page ' + id, createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i }));
      W.wrizoFlushNow(); return true; })()`);
    await app.evalJs("window.wrizoTheme.set('flux'); history.replaceState(null, '', '/?reorg=1#/page/fs-a'); null");
    await app.reload();
    await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category]')", { label: 'the rail', timeout: 25000 });
    await sleep(900);
    await app.evalJs("window.wrizoPrefs.set('railNames', { on: true }); null");
    await sleep(700);
    for (let i = 0; i < 3; i += 1) {
      if ((await app.evalJs("document.querySelectorAll('[data-reorg-rail] [data-reorg-pin]').length")) >= 3) break;
      await app.evalJs("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(700);
      await app.evalJs("document.querySelector('.wz-cascade-panel .wz-reorg-row-pin[aria-pressed=\"false\"]')?.click(); null"); await sleep(500);
      await app.evalJs("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(500);
    }
  } catch { /* the frame shows what is there */ }
  await app.emulateDpr(1, 1366, h);
  await app.mouseMove(1360, h - 6);
  await sleep(1200);
};
export default { 'rail-706': shot(706), 'rail-768': shot(768) };
