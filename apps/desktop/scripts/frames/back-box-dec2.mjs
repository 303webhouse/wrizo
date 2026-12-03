// THE BACK BOX (A2): a Page opened from the Pages pop-out, with the box's card open and "Last places" listed, in each theme as it ships (?reorg=1).
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=plateau -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/back-box-dec2.mjs -f screens=back-arbor,back-flux,back-machina
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);

async function back(app, theme) {
  await app.evalJs(`(() => { if ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'bf-a')) return true;
    const W = window; const p = W.wrizoCreateProject('The Mill');
    ['The ferry at six', 'Letter to Hal', 'Chapel Lane', 'The orchard gate', 'Notes from the ferry'].forEach((t, i) => W.wrizoCreateJournalPage({ id: 'bf-' + 'abcde'[i], text: t, createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i }));
    W.wrizoFlushNow(); return true; })()`);
  await sleep(300);
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/bf-a'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  await sleep(900);
  for (const k of ['b', 'e', 'c']) { await app.evalJs(`location.hash = '#/page/bf-${k}'; null`); await sleep(800); }
  await click(app, '[data-reorg-rail] [data-category="reorg-docs"]'); await sleep(800);
  await app.evalJs("(() => { const b = [...document.querySelectorAll('.wz-cascade-panel .wz-reorg-list-open')].find((x) => (x.textContent || '').includes('The orchard gate')); b?.click(); return !!b; })()"); await sleep(1500);
  const p = await app.evalJs("(() => { const b = document.querySelector('.wz-back-to-board'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  if (p) { await app.mouseMove(p.x, p.y); await sleep(500); await click(app, '[data-back-last]'); await sleep(500); }
}

export default {
  'back-arbor': (app) => back(app, 'plateau'),
  'back-flux': (app) => back(app, 'flux'),
  'back-machina': (app) => back(app, 'machina'),
};
