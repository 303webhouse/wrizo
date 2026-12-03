// NO BROWSER-LOOK CONTROLS (item 2): Find and Replace open and the Board's storyboard view, in each theme as it ships (?reorg=1).
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/native-controls-dec2.mjs -f screens=replace-arbor,replace-flux,lanes-arbor,lanes-flux,lanes-machina
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);

async function open(app, theme, id) {
  await app.evalJs(`(() => { if ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'nf-a')) return true;
    const W = window; const p = W.wrizoCreateProject('The Mill');
    W.wrizoCreateJournalPage({ id: 'nf-a', text: 'The rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoCreateJournalPage({ id: 'nf-b', text: 'Plan', pageType: 'board', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 1, boxes: [
      { id: 'nf-m', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, lanes: [{ id: 'l1', title: 'Act one' }] },
      { id: 'nf-1', kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.14, z: 1, text: 'The mill floods' }, { id: 'nf-2', kind: 'text', x: 0.4, y: 0.1, w: 0.2, h: 0.14, z: 2, text: 'She leaves' } ] });
    W.wrizoFlushNow(); return true; })()`);
  await sleep(300);
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  await sleep(1400);
}
async function replace(app, theme) {
  await open(app, theme, 'nf-a');
  await click(app, '[data-top-search]'); await sleep(900);
  await app.evalJs("(() => { const i = document.querySelector('[data-search-q]'); if (!i) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, 'rain'); i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()"); await sleep(900);
  await click(app, '[data-replace-toggle]'); await sleep(700);
}
async function lanes(app, theme) {
  await open(app, theme, 'nf-b');
  await click(app, '.show-as [data-view="storyboard"]'); await sleep(1200);
}

export default {
  'replace-arbor': (app) => replace(app, 'plateau'),
  'replace-flux': (app) => replace(app, 'flux'),
  'lanes-arbor': (app) => lanes(app, 'plateau'),
  'lanes-flux': (app) => lanes(app, 'flux'),
  'lanes-machina': (app) => lanes(app, 'machina'),
};
