// SCRIPT batch 3, item 18 and the screenplay's Boards switch, as frames in the three themes. A frame is a LOOK, never a verdict.
//   beside-doc    a Doc open beside the script, the top row with its Boards switch
//   beside-board  the Page's Plan Board open beside the script
// Seeded through the app's own seams (window.wrizo*), never raw storage.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function stand(app, ctx, tab, press) {
  try { await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  await app.evalJs(`(() => {
    const W = window;
    localStorage.setItem('wz.sources.open', JSON.stringify(['boards','cards','documents','images','linked']));
    const work = W.wrizoCreateDrawer('Work');
    const doc = W.wrizoCreateProject('The Long Day'); W.wrizoSetProjectDrawer(doc.id, work.id);
    const el = (id, t, text) => ({ id, t, text });
    const scenes = ['KITCHEN', 'YARD', 'HALL', 'FERRY SLIP'].map((n, i) => ({ id: 's' + i, heading: el('s' + i, 'scene', 'INT. ' + n + ' - DAY'), body: [el('a' + i, 'action', 'She waits by the window and counts the boats as they come in, one after another.'), el('c' + i, 'character', 'MARA'), el('d' + i, 'dialogue', 'Not yet.')] }));
    W.wrizoCreateJournalPage({ id: 'fb1', text: scenes.flatMap((s) => [s.heading, ...s.body]).map((e) => e.text).join('\\n\\n'), createdAt: '2026-04-01T00:00:10.000Z', source: 'page', origin: 'project', pageType: 'script', projectId: doc.id, orderIndex: 0 });
    W.wrizoPatchEntry('fb1', { script: { v: 1, scenes } });
    W.wrizoCreateJournalPage({ id: 'fbd', text: 'Notes on Mara\\nShe has not spoken to her brother since the autumn.\\nThe boats are late.', createdAt: '2026-04-01T00:00:11.000Z', source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'fbp', text: 'Plot board', createdAt: '2026-04-01T00:00:12.000Z', source: 'page', origin: 'loose', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', x: 0.08, y: 0.08, w: 0.35, h: 0.12, z: 1, text: 'The boat comes in', seq: 0 }, { id: 'c2', kind: 'text', x: 0.5, y: 0.3, w: 0.35, h: 0.12, z: 2, text: 'She does not meet it', seq: 1 }] });
    W.wrizoPatchEntry('fb1', { planBoardId: 'fbp' });
    W.wrizoAddPageLink('fb1', { bEntryId: 'fbd' });
    W.wrizoFlushNow();
    return null;
  })()`);
  await sleep(500);
  await app.evalJs("history.replaceState(null, '', '/?reorg=1#/page/fb1'); null");
  await app.reload();
  try { await app.waitFor("!!document.querySelector('.script-sheet .script-el')", { label: 'the page', timeout: 15000 }); } catch { /* the frame shows what is there */ }
  await sleep(1200);
  if (ctx.theme === 'plateau') await app.evalJs(`document.documentElement.setAttribute('data-room', ${JSON.stringify(ctx.tone === 'dark' ? 'dark' : 'light')}); null`);
  await app.evalJs("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(900);
  await app.evalJs(`document.getElementById('wz-tutor-tab-${tab}')?.click(); null`); await sleep(700);
  await app.evalJs(`document.querySelector(${JSON.stringify(press)})?.click(); null`); await sleep(1200);
}

export default {
  'beside-doc': async (app, ctx) => { await stand(app, ctx, 'links', '[data-back-asset][data-graft-entry="fbd"] [data-back-beside]'); },
  'beside-board': async (app, ctx) => { await stand(app, ctx, 'plan', '[data-plan-split]'); },
};
