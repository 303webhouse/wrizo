// TRUST: pictures of Notes, slice 1, to hold against wrizors-dec16-notes R1 and R5. A screens file for frames.yml; nothing in the app reads it, and it does not ride with the slice.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=trust/notes-s1-frames -f screens=notes-popout,notes-box,notes-board,notes-moved -f themes=plateau,machina,flux -f tones=light,dark -f widths=1366 \
//     -f screens_file=apps/desktop/scripts/frames/trust-notes-s1.mjs
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return false; b.click(); return true; })()`);

async function room(app, ctx) {
  const day = ctx.tone === 'light';
  if (ctx.theme === 'nomad') {
    await app.evalJs(`document.documentElement.setAttribute('data-room', ${J(day ? 'light' : 'dark')}); true`);
    await sleep(500);
    const worn = await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-nomad-room')]");
    console.log('nomad', ctx.tone, J(worn));
    if (worn[0] !== 'nomad') throw new Error('not wearing Nomad: ' + J(worn));
    return;
  }
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${J(day ? 'light' : 'dark')}); true`);
  if (ctx.theme === 'plateau') await app.waitFor(`document.documentElement.getAttribute('data-arbor2-room') === ${J(day ? 'day' : 'night')}`, { label: `Arbor's ${day ? 'day' : 'night'} room`, timeout: 10000 });
  if (ctx.theme === 'machina') await app.waitFor(`document.documentElement.getAttribute('data-machina2-room') === ${J(day ? 'light' : 'dark')}`, { label: `Machina's ${day ? 'day' : 'night'} room`, timeout: 10000 });
}

async function open(app, ctx) {
  if (ctx.theme === 'nomad') await app.evalJs("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); true");
  await app.evalJs(`(() => {
    const W = window;
    W.wrizoCreateJournalPage({ id: 'fr-ch1', text: 'Salt on his coat when he came in, and the lamp already lit. She did not ask where he had been.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' });
    W.wrizoCreateJournalPage({ id: 'fr-notes', text: 'Notes', origin: 'system', source: 'page', pageType: 'board', boxes: [
      { id: 'm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes', journalMoved: '2026-12-01T00:00:00.000Z' },
      { id: 'n1', kind: 'text', x: 0.05, y: 0.06, w: 0.3, h: 0.1, z: 1, text: 'The bell tower only rings when the wind is from the east', madeAt: new Date(Date.now() - 4 * 86400000).toISOString() },
      { id: 'n2', kind: 'text', x: 0.05, y: 0.19, w: 0.3, h: 0.1, z: 2, text: 'Ask Mara what the ferry cost in 1961', madeAt: new Date(Date.now() - 2 * 86400000).toISOString() },
      { id: 'n3', kind: 'text', x: 0.05, y: 0.32, w: 0.3, h: 0.1, z: 3, text: 'He never takes the gloves off indoors #gloves', madeAt: new Date(Date.now() - 5400000).toISOString() },
      { id: 'n4', kind: 'text', x: 0.05, y: 0.45, w: 0.3, h: 0.1, z: 4, text: 'Chapter two opens on the lamp, not the door', madeAt: new Date(Date.now() - 120000).toISOString() },
    ] });
    W.wrizoFlushNow(); return true; })()`);
  await app.evalJs("localStorage.setItem('wrizo-mode-page-fr-ch1', 'drafting'); history.replaceState(null, '', '/?reorg=1" + (ctx.theme === 'nomad' ? '&nomad=1' : '') + "#/page/fr-ch1'); true");
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail]') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 25000 });
  await room(app, ctx);
  await sleep(1800);
}

const screens = {
  'notes-popout': async (app, ctx) => {
    await open(app, ctx);
    if (!(await click(app, '[data-reorg-rail] [data-category="journal"]'))) throw new Error('no Notes door on the rail');
    await app.waitFor("document.querySelectorAll('[data-notes-row]').length === 4", { label: 'four notes in the pop-out', timeout: 10000 });
    await sleep(900);
  },
  'notes-box': async (app, ctx) => {
    await open(app, ctx);
    if (!(await click(app, '[data-top-notes]'))) throw new Error('no New Note button in the top bar');
    await app.waitFor("!!document.querySelector('[data-new-note] textarea')", { label: 'the box', timeout: 8000 });
    await sleep(300);
    await app.type('She keeps his letters in the flour tin #letters');
    await sleep(700);
  },
  'notes-board': async (app, ctx) => {
    await open(app, ctx);
    await app.evalJs("location.hash = '#/page/fr-notes'; true");
    await sleep(2600);
    await room(app, ctx);
  },
  'notes-moved': async (app, ctx) => {
    await app.evalJs("window.wrizoCreateJournalPage({ id: 'fr-j1', text: 'Monday, early', origin: 'journal', source: 'page' }); window.wrizoCreateJournalPage({ id: 'fr-j2', text: 'Tuesday, late', origin: 'journal', source: 'page' }); window.wrizoFlushNow(); true");
    await open(app, ctx);
    await app.evalJs("window.wrizoNotes.unmark(); window.wrizoNotes.move(); true");
    await app.reload();
    await app.waitFor("!!document.querySelector('[data-notes-moved]') && !document.querySelector('.wz-splash')", { label: 'the line about the move', timeout: 25000 });
    await room(app, ctx);
    await sleep(1500);
  },
};

for (const k of Object.keys(screens)) { const run = screens[k]; screens[k.replace('notes-', 'nomad-')] = (app, ctx) => run(app, { ...ctx, theme: 'nomad' }); }
export default screens;
