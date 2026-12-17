// PLANS AND MY PRESETS, ON FOR EVERYONE IN MACHINA, for looking (PRESETS-B, Dec 16): three doors the switch used to hide, each opened by a device that asked for nothing (no ?plans= in the address, no wrizo-plans on the device).
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark,light \
//      -f screens_file=apps/desktop/scripts/frames/plans-live.mjs -f screens=new-page,empty-plan,game
// A frame is a LOOK, never a verdict. Seeded through the app's own seams (window.wrizo*), never raw collection writes.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const click = async (app, sel, wait = 900) => { const hit = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return false; e.click(); return true; })()`); await sleep(wait); return hit; };

async function at(app, ctx, ready) {
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(`(() => { const has = (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).map((e) => e.id);
    if (!has.includes('pl-page')) window.wrizoCreateJournalPage({ id: 'pl-page', text: 'The harbour was quiet when she arrived.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' });
    window.wrizoFlushNow(); localStorage.removeItem('wrizo-plans'); return true; })()`);
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-pl-page', 'drafting'); history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0#/page/pl-page'); null`);
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await app.waitFor(ready, { label: 'the page', timeout: 15000 }).catch(() => {});
  await sleep(1500);
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${q(ctx.tone === 'dark' ? 'dark' : 'light')}); null`);
}
async function settle(app) {
  await app.evalJs('document.activeElement?.blur(); null');
  await app.mouseMove(1350, 750);
  await sleep(600);
}

const screens = {
  'new-page': async (app, ctx) => {
    await at(app, ctx, "!!document.querySelector('[data-reorg-rail]')");
    if (!(await app.evalJs(`!!document.querySelector('[data-new-doors] [data-door="story"]')`))) await click(app, '[data-reorg-rail] [data-category="reorg-docs"]', 1100);
    await settle(app);
  },
  'empty-plan': async (app, ctx) => {
    await at(app, ctx, "!!document.querySelector('.wz-tutor-grip')");
    if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await click(app, '.wz-tutor-grip', 900);
    await click(app, '#wz-tutor-tab-plan', 900);
    await settle(app);
  },
  game: async (app, ctx) => {
    await at(app, ctx, "!!document.querySelector('[data-reorg-rail]')");
    if (!(await app.evalJs("!!document.querySelector('.wz-reorg-projects')"))) await click(app, '[data-reorg-rail] [data-category="reorg-projects"]', 1100);
    await click(app, '[data-new=project]', 1100);
    await click(app, '[data-guide] [data-guide-more]', 800);
    await settle(app);
  },
};

export default screens;
