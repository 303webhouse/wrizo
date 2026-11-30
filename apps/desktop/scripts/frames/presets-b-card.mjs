// PRESETS-B, presets look part 2, B3 the "?" card, as frames for Nick: Memoir (an example), Poem (a mark) and Class Essay (a "must" line), night and day at 1366 x 768.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f screens=card-memoir,card-poem,card-essay -f themes=plateau,flux,machina -f tones=light,dark -f widths=1366 -f screens_file=apps/desktop/scripts/frames/presets-b-card.mjs
// A frame is a LOOK, never a verdict. Seeded through the app's own seams (window.wrizo*), never raw collection writes.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);

async function card(app, tone, door, id) {
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(`window.wrizoCreateJournalPage({ id: 'card-frame', text: 'The harbour was quiet when she arrived.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); null`);
  await app.evalJs("localStorage.setItem('wrizo-mode-page-card-frame', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/card-frame'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('[data-reorg-rail]')", { label: 'the page', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${q(tone === 'dark' ? 'dark' : 'light')}); null`);
  await sleep(900);
  await app.evalJs("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]').click(); null");
  await app.waitFor("!!document.querySelector('[data-new-doors]')", { label: 'the door cards', timeout: 8000 });
  await sleep(900);
  await app.evalJs(`document.querySelector(${q(`[data-door="${door}"]`)}).click(); null`);
  await sleep(700);
  await app.evalJs(`document.querySelector(${q(`[data-door-note="${id}"]`)}).click(); null`);
  await app.waitFor("!!document.querySelector('[data-note-card]')", { label: 'the card', timeout: 5000 });
  await sleep(700);
}

const screens = {
  'card-memoir': async (app, ctx) => { await card(app, ctx.tone, 'story', 'memoir'); },
  'card-poem': async (app, ctx) => { await card(app, ctx.tone, 'story', 'poem'); },
  'card-essay': async (app, ctx) => { await card(app, ctx.tone, 'paper', 'class-essay'); },
};

export default screens;
