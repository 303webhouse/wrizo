// THE BOARD ON A 32-INCH SCREEN (item 7; Nick, Dec 2, A11: the Board a little narrower so the Back menu's tab shows), each theme as it ships (?reorg=1).
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau -f widths=2560 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/board-wide-dec3.mjs -f screens=board-arbor,board-flux,board-machina
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function open(app, theme) {
  await app.emulateDpr(1, 2560, 1440);
  await app.evalJs(`(() => { if ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'bw-1')) return true;
    const W = window; const m = W.wrizoCreateProject('The Mill');
    const card = (n, lane, y) => ({ id: 'bw-k' + n, kind: 'text', x: 0.04 + 0.3 * ((n - 1) % 3), y, w: 0.24, h: 0.12, z: n, text: 'The mill floods ' + n + '\\nThe sandbags hold until noon.', laneId: lane });
    W.wrizoCreateJournalPage({ id: 'bw-1', text: 'Plot', createdAt: '2026-04-01T00:00:00.000Z', origin: 'project', projectId: m.id, source: 'page', pageType: 'board',
      boxes: [card(1, 'l1', 0.06), card(2, 'l1', 0.24), card(3, 'l1', 0.42), card(4, 'l2', 0.6), { id: 'bw-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, lanes: [{ id: 'l1', title: 'Cards 1' }, { id: 'l2', title: 'Cards 2' }] }] });
    W.wrizoFlushNow(); return true; })()`);
  await sleep(300);
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/bw-1'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.board-canvas, .board-storyboard')", { label: 'the Board', timeout: 20000 }).catch(() => {});
  await sleep(2000);
  const geo = await app.evalJs(`(() => { const out = { w: innerWidth, h: innerHeight }; for (const s of ['.board-canvas', '.board-storyboard', '.wz-tutor-grip', '.wz-sliver-grip', '.desk-frame-stage', '.mode-page', '.wz-tutor']) { const e = document.querySelector(s); if (!e) { out[s] = null; continue; } const r = e.getBoundingClientRect(); const at = document.elementFromPoint(Math.min(innerWidth - 1, r.left + r.width / 2), r.top + r.height / 2); out[s] = { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), seen: !!at && (e === at || e.contains(at)) }; } return JSON.stringify(out); })()`);
  console.log(`GEO ${theme} ${geo}`);
  await app.mouseMove(1200, 600); await sleep(300);
}

export default {
  'board-arbor': (app) => open(app, 'plateau'),
  'board-flux': (app) => open(app, 'flux'),
  'board-machina': (app) => open(app, 'machina'),
};
