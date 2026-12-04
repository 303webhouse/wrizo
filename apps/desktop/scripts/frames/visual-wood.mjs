// ARBOR'S WOOD, for looking: the top bar's cut ends and brass "/", the cut handles, and the Front and Back menus with their brass tab and outline, by day and by night (?reorg=1).
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/visual-wood.mjs -f screens=shut-day,front-day,back-day,shut-night,front-night,back-night
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);

async function open(app, room, grip) {
  await app.evalJs(`(() => { if ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'wf-a')) return true;
    const W = window; const d = W.wrizoCreateDrawer('Fiction'); const p = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(p.id, d.id);
    W.wrizoCreateJournalPage({ id: 'wf-a', text: 'The rain had not stopped for three days, and the mill wheel had not turned once.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoFlushNow(); return true; })()`);
  await sleep(300);
  await app.evalJs(`localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-mode-page-wf-a', 'drafting'); window.wrizoTheme.set('plateau'); history.replaceState(null, '', '/?reorg=1&arbor2room=${room}#/page/wf-a'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.chrome-top.sprint-nav')", { label: 'the bar', timeout: 20000 }).catch(() => {});
  await sleep(1500);
  if (grip) { await click(app, grip); await sleep(1500); }
  await app.mouseMove(700, 420); await sleep(600);
  console.log(`WOOD-FRAME ${room} ${JSON.stringify(await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room'), document.querySelectorAll('.arbor2-c2 .wz-drawer-tab').length]"))}`);
}

export default {
  'shut-day': (app) => open(app, 'day', null),
  'front-day': (app) => open(app, 'day', '.wz-sliver-grip'),
  'back-day': (app) => open(app, 'day', '.wz-tutor-grip'),
  'shut-night': (app) => open(app, 'night', null),
  'front-night': (app) => open(app, 'night', '.wz-sliver-grip'),
  'back-night': (app) => open(app, 'night', '.wz-tutor-grip'),
};
