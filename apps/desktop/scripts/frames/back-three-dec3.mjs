// THE RETURN ARROW BY SEARCH, AND THE FRONT MENU'S THIN BAR, each theme as it ships (?reorg=1), a Section reached from a Board, at 1366 x 768.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/back-three-dec3.mjs -f screens=three-arbor,three-flux,three-machina
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function open(app, theme) {
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(`(() => { if (!(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'bt-0')) { const W = window; const p = W.wrizoCreateProject('The Mill');
    for (let i = 0; i < 15; i += 1) W.wrizoCreateJournalPage({ id: 'bt-' + i, text: 'Section ' + (i + 1) + ' of the ferry, with words of its own.', createdAt: new Date(Date.now() + i).toISOString(), source: 'page', origin: 'project', projectId: p.id, orderIndex: i });
    W.wrizoFlushNow(); } localStorage.setItem('wrizo-mode-page-bt-0', 'drafting'); return true; })()`);
  await sleep(300);
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState({ usr: { fromBoardId: 'bt-board', fromBoardTitle: 'The Mill Board' }, key: 'bt', idx: 0 }, '', '/?reorg=1#/page/bt-0'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-back-box]') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await sleep(1800);
  // the Front menu on Sections, scrolled a little so its bar shows
  await app.evalJs("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(1100);
  await app.evalJs("document.getElementById('wz-sliver-tab-parts')?.click(); null"); await sleep(1200);
  await app.evalJs("(() => { const p = document.querySelector('.wz-sliver-panel'); if (p) p.scrollTop = 60; return true; })()"); await sleep(150);
}

export default {
  'three-arbor': (app) => open(app, 'plateau'),
  'three-flux': (app) => open(app, 'flux'),
  'three-machina': (app) => open(app, 'machina'),
};
