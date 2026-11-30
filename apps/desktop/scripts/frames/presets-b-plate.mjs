// PRESETS-B, presets look part 2, B2 "It makes", as frames for Nick: Story open with the pointer resting on Novel, night and day at 1366 x 768 and 1536 x 706.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f screens=plate-1366,plate-1536 -f themes=plateau,flux,machina -f tones=light,dark -f widths=1366 -f screens_file=apps/desktop/scripts/frames/presets-b-plate.mjs
// A frame is a LOOK, never a verdict. Seeded through the app's own seams (window.wrizo*), never raw collection writes.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const SIZES = { 1366: [1366, 768], 1536: [1536, 706] };

async function plate(app, tone, size) {
  const [w, h] = SIZES[size];
  await app.emulateDpr(1, w, h);
  await app.evalJs(`window.wrizoCreateJournalPage({ id: 'plate-frame', text: 'The harbour was quiet when she arrived.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); null`);
  await app.evalJs("localStorage.setItem('wrizo-mode-page-plate-frame', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/plate-frame'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('[data-reorg-rail]')", { label: 'the page', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${q(tone === 'dark' ? 'dark' : 'light')}); null`);
  await sleep(900);
  await app.evalJs("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]').click(); null");
  await app.waitFor("!!document.querySelector('[data-new-doors]')", { label: 'the door cards', timeout: 8000 });
  await sleep(900);
  await app.evalJs("document.querySelector('[data-door=\"story\"]').click(); null");
  await sleep(900);
  const p = await app.evalJs("(() => { const r = document.querySelector('[data-door-preset=\"novel\"]').getBoundingClientRect(); return { x: r.left + 40, y: r.top + 12 }; })()");
  await app.mouseMove(p.x, p.y);
  await app.waitFor("!!document.querySelector('[data-door-plate=\"novel\"]')", { label: 'the plate', timeout: 5000 });
  await sleep(500);
}

const screens = {};
for (const size of Object.keys(SIZES)) screens[`plate-${size}`] = async (app, ctx) => { await plate(app, ctx.tone, Number(size)); };

export default screens;
