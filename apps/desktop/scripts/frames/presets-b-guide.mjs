// PRESETS-B, presets look part 2: the Guide in the door cards' dress, as frames for Nick (night and day at 1366 x 768, 1536 x 706 and 1920; each theme's first question, "Something Else" open, and the landing).
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f screens=guide-q1-1366,... -f themes=plateau,flux,machina -f tones=light,dark -f widths=1366 -f screens_file=apps/desktop/scripts/frames/presets-b-guide.mjs
// The job knows 1366 and 1920 only, so every screen sets its own size (widths=1366 is dispatched once). A frame is a LOOK, never a verdict. Seeded through the app's own seams (window.wrizo*), never raw collection writes.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const SIZES = { 1366: [1366, 768], 1536: [1536, 706], 1920: [1920, 1080] };

async function openGuide(app, tone, size) {
  const [w, h] = SIZES[size];
  await app.emulateDpr(1, w, h);
  await app.evalJs(`window.wrizoCreateJournalPage({ id: 'guide-frame', text: 'The harbour was quiet when she arrived.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); null`);
  await app.evalJs("localStorage.setItem('wrizo-mode-page-guide-frame', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/guide-frame'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('[data-reorg-rail]')", { label: 'the page', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${q(tone === 'dark' ? 'dark' : 'light')}); null`);
  await sleep(900);
  await app.evalJs("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]').click(); null");
  await app.waitFor("!!document.querySelector('[data-new-doors]')", { label: 'the door cards', timeout: 8000 });
  await sleep(900);
  await app.evalJs("document.querySelector('[data-new-kind=\"guide\"]').click(); null");
  await app.waitFor("!!document.querySelector('[data-guide]')", { label: 'the Guide', timeout: 8000 });
  await sleep(900);
}
const click = async (app, sel) => { await app.evalJs(`document.querySelector(${q(sel)})?.click(); null`); await sleep(600); };

const LOOKS = {
  q1: async () => {},
  more: async (app) => { await click(app, '[data-guide-more]'); },
  landing: async (app) => { for (const id of ['story', 'book', 'person']) await click(app, `[data-guide-option="${id}"]`); },
};

const screens = {};
for (const size of Object.keys(SIZES)) {
  for (const [look, act] of Object.entries(LOOKS)) screens[`guide-${look}-${size}`] = async (app, ctx) => { await openGuide(app, ctx.tone, Number(size)); await act(app); await sleep(400); };
}

export default screens;
