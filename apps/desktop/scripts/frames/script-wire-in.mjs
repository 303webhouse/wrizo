// SCRIPT item 17b, Wire In on a screenplay, as frames in Flux. A frame is a LOOK, never a verdict.
//   wi-signal  Wire In after six lines of her own: the page held dark, the lines two up compiled into signal, the open line struck
//   wi-back    after an Esc tap: Draft, the script without the struck words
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

const lines = ['The kettle ticks.', 'A boat horn, far off.', 'She does not move.', 'The light goes grey.', 'Still she waits.', 'The boat is late.'];
const go = async (app) => {
  await press(app, '.reorg-top .desk-mode-strip [data-mode-key="freewrite"]');
  await sleep(900);
  for (const l of lines) { await app.key('Enter'); await sleep(150); await app.typeKeys(l); await sleep(100); }
  for (let i = 0; i < 3; i += 1) { await app.key('Backspace'); await sleep(80); }
  await sleep(2200);
};
export default {
  'wi-signal': async (app, ctx) => { await stand(app, ctx); await write(app); await go(app); },
  'wi-back': async (app, ctx) => { await stand(app, ctx); await write(app); await go(app); await app.key('Escape'); await sleep(1200); },
};
