// THE FRONT MENU AS IT STANDS (item 3's "look first"): Text tab on a Draft page, in each theme as it ships (?reorg=1), with a heading line selected-off and its folds shut, then open.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/front-menu-look-dec3.mjs -f screens=front-arbor,front-flux,front-machina,open-arbor,open-flux,open-machina
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);

async function open(app, theme, folds) {
  await app.evalJs(`(() => { if ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'fm-a')) return true;
    const W = window; const p = W.wrizoCreateProject('The Mill');
    W.wrizoCreateJournalPage({ id: 'fm-a', text: 'The rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoFlushNow(); return true; })()`);
  await sleep(300);
  await app.evalJs(`localStorage.removeItem('wz-text-folds'); window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-fm-a', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/fm-a'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-sliver-grip')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await sleep(1200);
  await click(app, '.wz-sliver-grip'); await sleep(900);
  await click(app, '#wz-sliver-tab-text'); await sleep(500);
  if (folds) {
    await app.evalJs("[...document.querySelectorAll('.wz-sliver-panel [aria-expanded=\"false\"]')].filter((b) => b.closest('.wz-sliver-body') && !b.classList.contains('wz-bullet-toggle')).forEach((b) => b.click()); null"); await sleep(600);
    await app.evalJs("[...document.querySelectorAll('.wz-sliver-panel [aria-expanded=\"false\"]')].filter((b) => b.closest('.wz-sliver-body') && !b.classList.contains('wz-bullet-toggle')).forEach((b) => b.click()); null"); await sleep(600);
  }
  await app.mouseMove(900, 400); await sleep(300);
}

export default {
  'front-arbor': (app) => open(app, 'plateau', false),
  'front-flux': (app) => open(app, 'flux', false),
  'front-machina': (app) => open(app, 'machina', false),
  'open-arbor': (app) => open(app, 'plateau', true),
  'open-flux': (app) => open(app, 'flux', true),
  'open-machina': (app) => open(app, 'machina', true),
};
