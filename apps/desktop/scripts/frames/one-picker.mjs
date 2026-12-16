// MY PRESETS AS ONE PICKER, for looking (PRESETS-B, Dec 15; mockup A1): the New Page box on My Presets and on each door that has presets. Behind ?plans=1, Machina.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark,light \
//      -f screens_file=apps/desktop/scripts/frames/one-picker.mjs -f screens=a1-mine,a1-story,a1-script,a1-paper,a1-work
// A frame is a LOOK, never a verdict. Seeded through the app's own seams (window.wrizo*), never raw collection writes.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const click = async (app, sel, wait = 800) => { const hit = await app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return false; e.click(); return true; })()`); await sleep(wait); return hit; };

async function box(app, ctx, door) {
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs("(() => { if (!(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'op-page')) { window.wrizoCreateJournalPage({ id: 'op-page', text: 'The harbour was quiet when she arrived.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' }); window.wrizoFlushNow(); } return true; })()");
  await app.evalJs("localStorage.setItem('wrizo-mode-page-op-page', 'drafting'); history.replaceState(null, '', '/?reorg=1&plans=1#/page/op-page'); null");
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await sleep(1500);
  await app.evalJs(`document.documentElement.setAttribute('data-room', ${q(ctx.tone === 'dark' ? 'dark' : 'light')}); null`);
  await app.evalJs("(() => { const M = window.wrizoMyPresets; if (M && !M.list().length) { M.save('op-page', 'Weekly Column'); M.save('op-page', 'Harbour Stories'); } return true; })()");
  await sleep(600);
  await click(app, '[data-reorg-rail] [data-category="reorg-docs"]', 1200);
  await click(app, '[data-new-kind="mine"]', 1000);
  if (door) await click(app, `[data-mine-door="${door}"]`, 900);
  await app.evalJs('document.activeElement?.blur(); null');
  await app.mouseMove(1350, 750);
  await sleep(500);
  console.log('PICKED ' + door + ' ' + await app.evalJs("JSON.stringify([...document.querySelectorAll('.wz-mine-card')].slice(0, 2).map((c) => { const s = getComputedStyle(c); return [c.getAttribute('aria-pressed'), s.borderTopColor, s.outlineStyle + ' ' + s.outlineColor, c.getAnimations().length, document.documentElement.getAttribute('data-room'), document.documentElement.getAttribute('data-theme')]; }))"));
}

const screens = Object.fromEntries([['mine', null], ['story', 'story'], ['script', 'script'], ['paper', 'paper'], ['work', 'work']].map(([name, door]) => [`a1-${name}`, (app, ctx) => box(app, ctx, door)]));

export default screens;
