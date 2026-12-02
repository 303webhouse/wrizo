// SCRIPT item 17a, Free Write on a screenplay, as frames in Machina and Arbor, light and dark. A frame is a LOOK, never a verdict.
//   fw-draft  the script in Draft, her last line open, before Free Write
//   fw-zoom   the same page in Free Write: zoomed, the writing line held mid-column, three Backspaces struck on the open line
//   fw-back   after leaving Free Write: the script without the struck words, the sheet where it stood
// Seeded through the app's own seams (window.wrizo*), never raw storage.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);

async function stand(app, ctx) {
  try { await app.waitFor("(JSON.parse(localStorage.getItem('writer-studio-drawers') || '[]')).some((d) => /^top-drawer-/.test(d.id))", { label: 'Top Drawer', timeout: 30000 }); } catch { /* the frame shows what is there */ }
  await app.evalJs(`(() => {
    const W = window;
    const work = W.wrizoCreateDrawer('Work');
    const doc = W.wrizoCreateProject('The Long Day'); W.wrizoSetProjectDrawer(doc.id, work.id);
    const el = (id, t, text) => ({ id, t, text });
    const scenes = ['KITCHEN', 'YARD'].map((n, i) => ({ id: 's' + i, heading: el('s' + i, 'scene', 'INT. ' + n + ' - DAY'), body: [el('a' + i, 'action', 'She waits by the window and counts the boats as they come in, one after another.'), el('c' + i, 'character', 'MARA'), el('d' + i, 'dialogue', 'Not yet.')] }));
    W.wrizoCreateJournalPage({ id: 'fw1', text: scenes.flatMap((s) => [s.heading, ...s.body]).map((e) => e.text).join('\\n\\n'), createdAt: '2026-04-01T00:00:10.000Z', source: 'page', origin: 'project', pageType: 'script', projectId: doc.id, orderIndex: 0 });
    W.wrizoPatchEntry('fw1', { script: { v: 1, scenes } });
    W.wrizoFlushNow();
    return null;
  })()`);
  await sleep(500);
  await app.evalJs("history.replaceState(null, '', '/?reorg=1#/page/fw1'); null");
  await app.reload();
  try { await app.waitFor("!!document.querySelector('.script-sheet .script-el')", { label: 'the page', timeout: 15000 }); } catch { /* the frame shows what is there */ }
  await sleep(1200);
  if (ctx.theme === 'plateau') await app.evalJs(`document.documentElement.setAttribute('data-room', ${q(ctx.tone === 'dark' ? 'dark' : 'light')}); null`);
}
const press = async (app, sel) => {
  const p = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  if (!p) return;
  for (const dx of [-60, -8, 0]) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x + dx, y: p.y, buttons: 0, pointerType: 'mouse' }); await sleep(120); }
  await sleep(400);
  await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
  await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
  await sleep(900);
};
const write = async (app) => {
  await press(app, '.script-sheet .script-el[data-doc-index="1"]');
  await app.evalJs("(() => { const a = document.querySelector('.script-sheet .script-el-active'); if (!a) return null; a.focus(); const r = document.createRange(); r.selectNodeContents(a); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return null; })()");
  await app.typeKeys(' Hello brave world');
  await sleep(300);
};

export default {
  'fw-draft': async (app, ctx) => { await stand(app, ctx); await write(app); },
  'fw-zoom': async (app, ctx) => {
    await stand(app, ctx); await write(app);
    await press(app, '.reorg-top .desk-mode-strip [data-mode-key="freewrite"]');
    for (let i = 0; i < 3; i += 1) { await app.key('Backspace'); await sleep(80); }
    await app.typeKeys('sky');
    await app.key('Backspace');
    await sleep(900);
  },
  'fw-back': async (app, ctx) => {
    await stand(app, ctx); await write(app);
    await press(app, '.reorg-top .desk-mode-strip [data-mode-key="freewrite"]');
    for (let i = 0; i < 3; i += 1) { await app.key('Backspace'); await sleep(80); }
    await press(app, '.reorg-top .desk-mode-strip [data-mode-key="draft"]');
    await sleep(600);
  },
};
