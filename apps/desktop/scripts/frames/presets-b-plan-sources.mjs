// PRESETS-B: the Plan tab and Sources (Nick's Nov 30 review, section 10), as frames to look at. Each theme: the Plan with its Plan Board; Sources with every group closed; Sources with Boards and Cards open.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f screens=plan,sources-closed,sources-open -f themes=plateau,flux,machina -f tones=light,dark -f widths=1366 -f screens_file=apps/desktop/scripts/frames/presets-b-plan-sources.mjs
// A frame is a LOOK, never a verdict. Seeded through the app's own seams (window.wrizo*), never raw collection writes.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const card = (id, text, seq, y) => ({ id, kind: 'text', x: 0.05, y, w: 0.3, h: 0.1, z: seq + 1, text, seq });

async function open(app, tone, tab) {
  await app.emulateDpr(1, 1536, 864);
  await app.evalJs(`(() => {
    const W = window;
    const mk = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose', ...extra });
    mk('fr-own', 'Three-Act Structure', { pageType: 'board', boxes: ${q([card('a1', 'Opening', 0, 0.05), card('a2', 'Inciting Incident', 1, 0.2), card('a3', 'First Turning Point', 2, 0.35)])} });
    mk('fr-x', 'Orchard map', { pageType: 'board', boxes: [] });
    mk('fr-y', 'Cast', { pageType: 'board', boxes: ${q([card('y1', 'The ferryman', 0, 0.05)])} });
    mk('fr-doc', 'Letter from the council', {});
    mk('fr-ln', 'Notes from the ferry', {});
    mk('fr-1', 'The wind came in off the water before anyone was awake.', {});
    W.wrizoPatchEntry('fr-doc', { importedAt: '2026-04-02T00:00:00.000Z' });
    W.wrizoPatchEntry('fr-1', { planBoardId: 'fr-own' });
    W.wrizoAddPageLink('fr-1', { bEntryId: 'fr-x' });
    W.wrizoAddPageLink('fr-1', { bEntryId: 'fr-y', bBoxId: 'y1' });
    W.wrizoAddPageLink('fr-1', { bEntryId: 'fr-doc' });
    W.wrizoAddPageLink('fr-1', { bEntryId: 'fr-ln' });
    W.wrizoFlushNow();
    return true;
  })()`);
  await app.evalJs("localStorage.removeItem('wz.sources.open'); localStorage.setItem('wrizo-mode-page-fr-1', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/fr-1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${q(tone === 'dark' ? 'dark' : 'light')}); null`);
  await sleep(900);
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(700); }
  await app.evalJs(`document.getElementById('wz-tutor-tab-${tab}')?.click(); null`);
  await sleep(900);
}
const openKind = async (app, kind) => { await app.evalJs(`document.querySelector('[data-source-group="${kind}"] [data-source-toggle][aria-expanded="false"]')?.click(); null`); await sleep(500); };

export default {
  plan: async (app, ctx) => { await open(app, ctx.tone, 'plan'); },
  'sources-closed': async (app, ctx) => { await open(app, ctx.tone, 'links'); },
  'sources-open': async (app, ctx) => { await open(app, ctx.tone, 'links'); await openKind(app, 'boards'); await openKind(app, 'cards'); },
};
