// SCRIPT batch 3, item 14: THE SCENE LIST as frames, in Arbor and Flux (Fable, Nov 30, 10:20 pm: "one look by eye in Arbor and Flux"), through the frames job's --screens-file.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f screens=scene-list,scene-list-open -f themes=plateau,flux -f tones=light,dark -f widths=1366,1920 -f screens_file=apps/desktop/scripts/frames/script-scenes.mjs
// A frame is a LOOK, never a verdict. scene-list: the Section she is in open, the others folded. scene-list-open: another opened, the keyboard on a scene (its focus ring and grip).
// Seeded through the app's own seams (window.wrizo*), never raw storage.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function seed(app) {
  try { await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  await app.evalJs(`(() => {
    const W = window;
    let n = 0;
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:' + String(10 + n++) + '.000Z', source: 'page', origin: 'project', ...extra });
    const scene = (id, head) => ({ id, heading: { id, t: 'scene', text: head }, body: [{ id: id + 'a', t: 'action', text: 'The room is quiet. She waits by the window and counts the boats.' }, { id: id + 'c', t: 'character', text: 'MARA' }, { id: id + 'd', t: 'dialogue', text: 'Not yet.' }] });
    const script = (id, scenes, extra) => { page(id, scenes.flatMap((s) => [s.heading, ...s.body]).map((e) => e.text).join('\\n\\n'), { pageType: 'script', ...extra }); W.wrizoPatchEntry(id, { script: { v: 1, scenes } }); };
    const work = W.wrizoCreateDrawer('Work');
    const doc = W.wrizoCreateProject('The Long Day'); W.wrizoSetProjectDrawer(doc.id, work.id);
    script('fs1', [scene('k', 'INT. KITCHEN - DAY'), scene('y', 'EXT. YARD BEHIND THE HOUSE ON THE HARBOUR ROAD - CONTINUOUS'), scene('h', 'INT. HALL - NIGHT')], { projectId: doc.id, orderIndex: 0 });
    script('fs2', [scene('f', 'EXT. FERRY SLIP - DAWN'), scene('o', 'INT. TICKET OFFICE - MORNING')], { projectId: doc.id, orderIndex: 1 });
    page('fsn', 'Private notes about the ferry.', { projectId: doc.id, orderIndex: 2 });
    script('fs3', [scene('l', 'INT. LIGHTHOUSE - DUSK')], { projectId: doc.id, orderIndex: 3 });
    W.wrizoFlushNow();
    return null;
  })()`);
  await sleep(500);
}

async function openList(app, ctx) {
  await seed(app);
  await app.evalJs("history.replaceState(null, '', '/?reorg=1#/page/fs1'); null");
  await app.reload();
  try { await app.waitFor("!!document.querySelector('.script-sheet .script-el')", { label: 'the page', timeout: 15000 }); } catch { /* the frame shows what is there */ }
  await sleep(1200);
  if (ctx.theme === 'plateau') await app.evalJs(`document.documentElement.setAttribute('data-room', ${JSON.stringify(ctx.tone === 'dark' ? 'dark' : 'light')}); null`);
  if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(900); }
  await app.evalJs("document.getElementById('wz-sliver-tab-parts')?.click(); null");
  await sleep(900);
}

export default {
  'scene-list': async (app, ctx) => { await openList(app, ctx); },
  'scene-list-open': async (app, ctx) => {
    await openList(app, ctx);
    await app.evalJs("document.querySelector('.wz-sliver [data-scene-fold=\"fs2\"]')?.click(); null");
    await sleep(500);
    await app.evalJs("document.querySelector('.wz-sliver [data-scene=\"y\"]')?.focus({ focusVisible: true }); null");
    await sleep(500);
  },
};
