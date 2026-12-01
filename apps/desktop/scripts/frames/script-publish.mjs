// SCRIPT batch 3, item 12: the screenplay's Publish sheet with its two new buttons, as frames in the three themes. A frame is a LOOK, never a verdict.
// Seeded through the app's own seams (window.wrizo*), never raw storage.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default {
  'script-publish': async (app, ctx) => {
    try { await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 }); } catch { /* the frame shows what is there */ }
    await app.evalJs(`(() => {
      const W = window;
      const work = W.wrizoCreateDrawer('Work');
      const doc = W.wrizoCreateProject('The Long Day'); W.wrizoSetProjectDrawer(doc.id, work.id);
      const heading = { id: 'k', t: 'scene', text: 'INT. KITCHEN - DAY' };
      const body = [{ id: 'ka', t: 'action', text: 'The room is quiet.' }];
      W.wrizoCreateJournalPage({ id: 'pf1', text: 'INT. KITCHEN - DAY\\n\\nThe room is quiet.', createdAt: '2026-04-01T00:00:10.000Z', source: 'page', origin: 'project', pageType: 'script', projectId: doc.id, orderIndex: 0 });
      W.wrizoPatchEntry('pf1', { script: { v: 1, scenes: [{ id: 'k', heading, body }] } });
      W.wrizoFlushNow();
      return null;
    })()`);
    await sleep(500);
    await app.evalJs("history.replaceState(null, '', '/?reorg=1#/page/pf1'); null");
    await app.reload();
    try { await app.waitFor("!!document.querySelector('.script-sheet .script-el')", { label: 'the page', timeout: 15000 }); } catch { /* the frame shows what is there */ }
    await sleep(1200);
    if (ctx.theme === 'plateau') await app.evalJs(`document.documentElement.setAttribute('data-room', ${JSON.stringify(ctx.tone === 'dark' ? 'dark' : 'light')}); null`);
    await app.evalJs("document.querySelector('[data-mode-key=\"publish\"]')?.click(); null");
    await sleep(900);
  },
};
