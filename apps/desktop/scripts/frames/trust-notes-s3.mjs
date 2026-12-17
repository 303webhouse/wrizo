// TRUST: pictures of Notes, slice 3 (the Back menu's Notes tab), to hold against wrizors-dec16-notes R2. A screens file for frames.yml; nothing in the app reads it, and it does not ride with the slice.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=trust/notes-s3-frames -f screens=notes-tab -f themes=plateau,machina,flux -f tones=light,dark -f widths=1366 -f screens_file=apps/desktop/scripts/frames/trust-notes-s3.mjs
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return false; b.click(); return true; })()`);

async function room(app, ctx) {
  const day = ctx.tone === 'light';
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${J(day ? 'light' : 'dark')}); true`);
  if (ctx.theme === 'nomad') {
    await sleep(500);
    const worn = await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-nomad-room')]");
    if (worn[0] !== 'nomad') throw new Error('not wearing Nomad: ' + J(worn));
    return;
  }
  if (ctx.theme === 'plateau') await app.waitFor(`document.documentElement.getAttribute('data-arbor2-room') === ${J(day ? 'day' : 'night')}`, { label: 'Arbor room', timeout: 10000 });
  if (ctx.theme === 'machina') await app.waitFor(`document.documentElement.getAttribute('data-machina2-room') === ${J(day ? 'light' : 'dark')}`, { label: 'Machina room', timeout: 10000 });
}

async function open(app, ctx) {
  if (ctx.theme === 'nomad') await app.evalJs("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); true");
  const ago = (ms) => `new Date(Date.now() - ${ms}).toISOString()`;
  await app.evalJs(`(() => {
    const W = window;
    W.wrizoCreateJournalPage({ id: 'fr-ch1', text: 'Salt on his coat when he came in, and the lamp already lit. She did not ask where he had been.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' });
    W.wrizoCreateJournalPage({ id: 'fr-ch2', text: 'The bell tower, the second morning.', createdAt: '2026-04-02T00:00:00.000Z', origin: 'loose', source: 'page' });
    W.wrizoCreateJournalPage({ id: 'fr-notes', text: 'Notes', origin: 'system', source: 'page', pageType: 'board', boxes: [
      { id: 'm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes', journalMoved: '2026-12-01T00:00:00.000Z' },
      { id: 'n1', kind: 'text', x: 0.05, y: 0.06, w: 0.3, h: 0.1, z: 1, text: 'Odren coat, salt dried white on the shoulders #ch3', madeAt: ${ago(3 * 86400000)}, fromPage: 'fr-ch1' },
      { id: 'n2', kind: 'text', x: 0.05, y: 0.19, w: 0.3, h: 0.1, z: 2, text: 'What if the Warden was a diver from Corrow, and nobody in the village knew', madeAt: ${ago(5400000)}, fromPage: 'fr-ch1' },
      { id: 'n3', kind: 'text', x: 0.05, y: 0.32, w: 0.3, h: 0.1, z: 3, text: 'The bell tolls slow for the dead', madeAt: ${ago(7200000)}, fromPage: 'fr-ch2' },
    ] });
    W.wrizoFlushNow(); return true; })()`);
  await app.evalJs("localStorage.setItem('wrizo-mode-page-fr-ch1', 'drafting'); history.replaceState(null, '', '/?reorg=1" + (ctx.theme === 'nomad' ? '&nomad=1' : '') + "#/page/fr-ch1'); true");
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail]') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 25000 });
  await room(app, ctx);
  await sleep(1500);
}

const screens = {
  'notes-tab': async (app, ctx) => {
    await open(app, ctx);
    if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await click(app, '.wz-tutor-grip'); await sleep(900); }
    if (!(await click(app, '#wz-tutor-tab-links'))) throw new Error('no Notes tab');
    await app.waitFor("!!document.querySelector('[data-notes-here]')", { label: 'From This Page', timeout: 10000 });
    await sleep(900);
  },
};
for (const k of Object.keys(screens)) { const run = screens[k]; screens[k.replace('notes-', 'nomad-')] = (app, ctx) => run(app, { ...ctx, theme: 'nomad' }); }
export default screens;
