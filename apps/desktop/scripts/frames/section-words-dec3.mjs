// THE SECTION'S FOOT AND A LONG TITLE (item 6), in each theme as it ships (?reorg=1).
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/section-words-dec3.mjs -f screens=foot-arbor,foot-flux,foot-machina,title-arbor,title-flux,title-machina
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LONG = 'The Hour Replaces the Day: Railway Timetables and the Remaking of Time in Nineteenth Century Britain';
const FULL = "{ margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, template: 'title' }";

async function open(app, theme, id) {
  await app.evalJs(`(() => { if ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'sf-1')) return true;
    const W = window; const p = W.wrizoCreateProject('The Mill');
    [['sf-1', 'The ferry at six\\nShe waited on the slip.'], ['sf-2', 'The flood\\nThe water came up past the second step of the mill, and nobody slept.'], ['sf-3', 'The orchard gate, long after the water had gone down again\\nLast.']].forEach(([i, text], n) => W.wrizoCreateJournalPage({ id: i, text, createdAt: '2026-04-0' + (n + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: n }));
    const q = W.wrizoCreateProject('A paper');
    W.wrizoCreateJournalPage({ id: 'sf-t', text: '>> \\n\\n>< ${LONG}\\n>< by\\n>< Ada Marsh', createdAt: '2026-04-05T00:00:00.000Z', source: 'page', origin: 'project', projectId: q.id, orderIndex: 0 });
    W.wrizoPatchEntry('sf-t', { pageSettings: ${FULL} });
    W.wrizoFlushNow(); return true; })()`);
  await sleep(300);
  await app.evalJs(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.mode-page')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await sleep(1500);
  await app.mouseMove(900, 300); await sleep(300);
}

export default {
  'foot-arbor': (app) => open(app, 'plateau', 'sf-2'),
  'foot-flux': (app) => open(app, 'flux', 'sf-2'),
  'foot-machina': (app) => open(app, 'machina', 'sf-2'),
  'title-arbor': (app) => open(app, 'plateau', 'sf-t'),
  'title-flux': (app) => open(app, 'flux', 'sf-t'),
  'title-machina': (app) => open(app, 'machina', 'sf-t'),
};
