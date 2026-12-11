// A BOARD'S PRESETS WINDOW OVER A STORYBOARD, as a frame (FIX, Dec 10). A frame is a LOOK, never a verdict. Seeded through the app's own seams. No switch.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark,light -f screens_file=apps/desktop/scripts/frames/board-presets-window.mjs -f screens=storyboard-1366
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = async (app, sel, ms = 700) => { await app.evalJs(`document.querySelector(${JSON.stringify(sel)})?.click(); null`); await sleep(ms); };

export default {
  'storyboard-1366': async (app, ctx) => {
    await app.emulateDpr(1, 1366, 768);
    await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
    await app.evalJs(`(() => { if (localStorage.getItem('pw-seeded')) return null;
      const names = ['Low water', 'The stone road appears', 'Ilse walks out past the posts', 'The warden calls them home'];
      window.wrizoCreateJournalPage({ id: 'pw-frame', text: 'Tidebreak', pageType: 'board', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose',
        boxes: names.map((t, i) => ({ id: 'pw-' + i, kind: 'text', x: 0.05, y: 0.05 + i * 0.14, w: 0.28, h: 0.1, z: i + 1, text: t, seq: i })) });
      localStorage.setItem('pw-seeded', '1'); window.wrizoFlushNow(); return null; })()`);
    await app.evalJs("window.wrizoTheme.set('machina'); history.replaceState(null, '', '/#/page/pw-frame'); null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-sliver-grip') && !!document.querySelector('.show-as-btn')", { label: 'the board', timeout: 20000 }).catch(() => {});
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
    await app.evalJs(`document.documentElement.setAttribute('data-room', '${ctx.tone === 'light' ? 'light' : 'dark'}'); null`);
    await sleep(700);
    await click(app, '.show-as-btn[data-view="storyboard"]', 700);
    if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await click(app, '.wz-sliver-grip', 700);
    await app.evalJs("[...document.querySelectorAll('.wz-sliver .wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/i.test(x.textContent || ''))?.click(); null");
    await sleep(900);
    console.log(`PW ${ctx.tone} ${JSON.stringify(await app.evalJs("({ view: document.querySelector('.show-as-btn[aria-pressed=\"true\"]')?.getAttribute('data-view'), window: !!document.querySelector('.deck-wizard-dialog') })"))}`);
  },
};
