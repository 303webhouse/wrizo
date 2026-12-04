// THE LINE WHERE A PART CANNOT BE DRAWN: a part broken by the test switch, the Front menu in each theme as it ships (?reorg=1), at 1366 x 768.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/boundary-dec3.mjs -f screens=part-arbor,part-flux,part-machina,part-back,part-rail,part-page
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function open(app, theme, part = 'front') {
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(`(() => { if (!(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'bd-0')) { const W = window; const p = W.wrizoCreateProject('The Mill');
    W.wrizoCreateJournalPage({ id: 'bd-0', text: 'The rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoFlushNow(); } localStorage.setItem('wrizo-mode-page-bd-0', 'drafting'); return true; })()`);
  await sleep(300);
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/bd-0'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await sleep(1800);
  await app.evalJs(`window.wrizoBreak('${part}'); null`);
  await sleep(900);
}

export default {
  'part-arbor': (app) => open(app, 'plateau'),
  'part-flux': (app) => open(app, 'flux'),
  'part-machina': (app) => open(app, 'machina'),
  'part-back': (app) => open(app, 'plateau', 'back'),
  'part-rail': (app) => open(app, 'plateau', 'rail'),
  'part-page': (app) => open(app, 'plateau', 'page'),
};
