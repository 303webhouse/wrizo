// PROBE (FIX, Dec 9; never merges). Is the Board's left drawer grip reachable after she switches to Open from another view, on main as it stands?
//   open-loaded   a plain Board loaded in Open
//   back-to-open  the same Board loaded in Storyboard, then Open picked with no load between
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const card = (id, x, text) => ({ id, kind: 'text', x, y: 0.08, w: 0.2, h: 0.16, z: 1, text });
async function seed(app) {
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }).catch(() => {});
  await app.evalJs(`(() => {
    const W = window;
    const drawer = W.wrizoCreateDrawer('Salt Crown').id;
    const doc = W.wrizoCreateBinder('Tidebreak', 'book', drawer).id;
    W.wrizoCreateJournalPage({ id: 'pg-board', text: 'The Crossing', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: null, projectId: doc, pageType: 'board', boxes: ${JSON.stringify([card('pg-1', 0.05, 'Low water'), card('pg-2', 0.3, 'The road')])} });
    W.wrizoFlushNow();
    return null;
  })()`);
  await sleep(400);
}
async function open(app) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 }).catch(() => {});
  await app.evalJs("window.wrizoTheme.set('machina')");
  await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow()');
  await app.evalJs("history.replaceState(null, '', '/?reorg=1#/page/pg-board')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.show-as-btn')", { label: 'the Board', timeout: 20000 }).catch(() => {});
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await sleep(1500);
}
const view = async (app, v) => { await app.evalJs(`document.querySelector('.show-as-btn[data-view="${v}"]')?.click(); null`); await sleep(1800); };
// every grip the page holds, written at the foot of the frame: where it is and what lies over its middle
const tell = (app) => app.evalJs(`(() => {
  const rows = [...document.querySelectorAll('.wz-sliver-grip')].map((g) => { const r = g.getBoundingClientRect(); const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return Math.round(r.x) + ',' + Math.round(r.y) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' under ' + (top ? top.tagName.toLowerCase() + '.' + String(top.className).split(' ')[0] : 'nothing') + (g.contains(top) ? ' (itself)' : ''); });
  const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:100px;bottom:4px;z-index:99999;background:#000;color:#fff;font:13px monospace;padding:4px 8px'; d.textContent = 'grips: ' + (rows.join(' | ') || 'none'); document.body.appendChild(d); return null;
})()`);
export default {
  'open-loaded': async (app) => { await seed(app); await open(app); await view(app, 'open'); await open(app); await tell(app); },
  'back-to-open': async (app) => { await seed(app); await open(app); await view(app, 'storyboard'); await open(app); await view(app, 'open'); await tell(app); },
};
