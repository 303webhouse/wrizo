// A BOARD'S COLOUR FROM ITS ROW (VISUAL 2.9), for looking: the Project's own list with Boards wearing their tags, and a Board's row menu open, in each theme (?reorg=1).
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/visual-board-colour.mjs -f screens=rows-arbor,rows-flux,rows-machina,menu-arbor,menu-flux,menu-machina
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);
const NAMES = ['Olive beats', 'Second wall', 'Third wall', 'Fourth wall', 'Fifth wall', 'Sixth wall', 'No colour yet'];

async function open(app, theme, menu) {
  await app.evalJs(`(() => { if ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'bf-a')) return true;
    const W = window; const d = W.wrizoCreateDrawer('Fiction'); const p = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(p.id, d.id);
    W.wrizoCreateJournalPage({ id: 'bf-a', text: 'The rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    ${JSON.stringify(NAMES)}.forEach((name, i) => W.wrizoCreateJournalPage({ id: 'bf-b' + i, text: name, createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i + 1, pageType: 'board', boxes: [] }));
    W.wrizoFlushNow(); return true; })()`);
  await sleep(300);
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/bf-a'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.reorg-top')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await sleep(1200);
  if (!(await app.evalJs("!!document.querySelector('.wz-reorg-list-row[data-entry-id=\"bf-b0\"]')"))) { await click(app, '[data-reorg-rail] [data-reorg-where]'); await sleep(900); }
  // colour the first six, each through its own row menu (the six slots in order)
  for (let i = 0; i < 6; i += 1) {
    if (await app.evalJs(`!!document.querySelector('.wz-reorg-list-row[data-entry-id="bf-b${i}"] [data-colour-slot]')`)) continue;
    await click(app, `[data-row-more="bf-b${i}"]`); await sleep(400);
    await app.evalJs(`[...document.querySelectorAll('.wz-ctx [role="menuitem"]')].filter((b) => /^Colour: /.test(b.textContent.trim()))[${i}]?.click(); null`); await sleep(500);
  }
  if (menu) { await click(app, '[data-row-more="bf-b2"]'); await sleep(600); }
  await app.mouseMove(900, 400); await sleep(300);
  console.log(`BOARD-COLOUR-FRAME ${theme} ${JSON.stringify(await app.evalJs("[...document.querySelectorAll('[data-colour-slot]')].map((t) => t.getAttribute('data-colour-slot')).join('')"))}`);
}

export default {
  'rows-arbor': (app) => open(app, 'plateau', false),
  'rows-flux': (app) => open(app, 'flux', false),
  'rows-machina': (app) => open(app, 'machina', false),
  'menu-arbor': (app) => open(app, 'plateau', true),
  'menu-flux': (app) => open(app, 'flux', true),
  'menu-machina': (app) => open(app, 'machina', true),
};
