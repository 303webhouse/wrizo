// A BOARD'S PRESETS WINDOW OVER A STORYBOARD, as a frame (FIX, Dec 10). A frame is a LOOK, never a verdict. Seeded through the app's own seams. No switch.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina -f widths=1366 -f tones=dark,light -f screens_file=apps/desktop/scripts/frames/board-presets-window.mjs -f screens=storyboard-1366
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = async (app, sel, ms = 700) => { await app.evalJs(`document.querySelector(${JSON.stringify(sel)})?.click(); null`); await sleep(ms); };

const screens = {
  'storyboard-1366': async (app, ctx) => {
    await app.emulateDpr(1, 1366, 768);
    await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
    await app.evalJs(`(() => { if (localStorage.getItem('pw-seeded')) return null;
      const lanes = [{ id: 'l1', title: 'Act One' }, { id: 'l2', title: 'Act Two' }, { id: 'l3', title: 'Act Three' }];
      const names = ['Low water', 'The stone road appears', 'Ilse walks out past the posts', 'The warden calls them home', 'The first bargain', 'Night on the road', 'The drowned gate', 'What the warden said'];
      const boxes = [{ id: 'pw-m', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, lanes }];
      lanes.forEach((l, k) => names.forEach((t, i) => boxes.push({ id: 'pw-' + k + '-' + i, kind: 'text', x: 0.02 + k * 0.32, y: 0.02 + i * 0.11, w: 0.28, h: 0.09, z: k * 8 + i + 1, text: t, seq: k * 8 + i, laneId: l.id })));
      window.wrizoCreateJournalPage({ id: 'pw-frame', text: 'Tidebreak', pageType: 'board', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose', boxes });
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

// AFTER SHE PICKS: a Board with two Cards of hers, shown as a Storyboard or an Outline, "From a Preset" in Tools, Story, Three-Act. What can she see?
const after = (view, row) => async (app, ctx) => {
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs("localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
  const id = 'pw-' + view + '-' + ctx.tone;
  await app.evalJs(`(() => { window.wrizoCreateJournalPage({ id: '${id}', text: 'Tidebreak', pageType: 'board', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose',
    boxes: ['Low water', 'The stone road appears'].map((t, i) => ({ id: '${id}-' + i, kind: 'text', x: 0.05, y: 0.05 + i * 0.14, w: 0.28, h: 0.1, z: i + 1, text: t, seq: i })) }); window.wrizoFlushNow(); return null; })()`);
  await app.evalJs(`window.wrizoTheme.set('machina'); history.replaceState(null, '', '/#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-sliver-grip') && !!document.querySelector('.show-as-btn')", { label: 'the board', timeout: 20000 }).catch(() => {});
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await app.evalJs(`document.documentElement.setAttribute('data-room', '${ctx.tone === 'light' ? 'light' : 'dark'}'); null`);
  await sleep(700);
  await click(app, `.show-as-btn[data-view="${view}"]`, 700);
  const TEXT = "(document.querySelector('.board-area') || document.querySelector('.board-page'))?.innerText.replace(/\s+/g, ' ').trim().slice(0, 260) || null";
  const was = await app.evalJs(TEXT);
  if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await click(app, '.wz-sliver-grip', 700);
  await app.evalJs("[...document.querySelectorAll('.wz-sliver .wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/i.test(x.textContent || ''))?.click(); null");
  await sleep(900);
  await click(app, '.deck-wizard-dialog [data-door="story"]', 600);
  await click(app, '.deck-wizard-dialog [data-deck-id="three-act"]', 800);
  await click(app, '.deck-wizard-dialog .deck-wizard-option-btn', 1500);
  console.log(`PW text ${view} ${ctx.tone} ${JSON.stringify({ was, now: await app.evalJs(TEXT) })}`);
  console.log(`PW after ${view} ${ctx.tone} ${JSON.stringify(await app.evalJs(`(() => { const all = [...document.querySelectorAll('${row}')]; const seen = all.filter((e) => { const r = e.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) return false; const h = document.elementFromPoint(Math.min(innerWidth - 1, r.left + r.width / 2), Math.min(innerHeight - 1, r.top + r.height / 2)); return !!h && e.contains(h); });
    return { rows: all.length, seen: seen.length, tools: document.querySelector('.wz-sliver')?.getAttribute('data-open'), window: !!document.querySelector('.deck-wizard-dialog') }; })()`))}`);
};
screens['after-storyboard-1366'] = after('storyboard', '[data-sb-card]');
screens['after-outline-1366'] = after('outline', '[data-outline-row]');
screens['after-walk-1366'] = after('walk', '[data-walk-card]');
export default screens;
