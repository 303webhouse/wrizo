// throwaway probe: on a Board's Storyboard, Outline and Table views, what reaches Presets?
Object.assign(process.env, { WS_REORG: '1', WS_MACHINA2: 'default', WS_ARBOR2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1600, 900); await app.goto('/');
  await ev("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','machina'); history.replaceState(null,'','/?reorg=1&plans=1'); null");
  await app.reload(); await sleep(1500);
  await ev("window.wrizoCreateJournalPage({ id: 'vp', text: 'Ideas', pageType: 'board', source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z', boxes: [{ id: 'a', kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: 'One', sizedByHand: true, updatedAt: '2026-04-01T00:00:00.000Z' }, { id: 'kind-person', kind: 'connection', x:0,y:0,w:0,h:0,z:0, updatedAt: '2026-04-01T00:00:00.000Z', cardKindDef: { id: 'person', name: 'Person', fields: [] } }] }); window.wrizoFlushNow(); location.hash = '#/page/vp'; null");
  await sleep(2500);
  const look = () => ev("JSON.stringify({ view: document.querySelector('.show-as-btn[aria-pressed=true]')?.getAttribute('data-view'), views: [...document.querySelectorAll('.show-as-btn')].map((b) => b.getAttribute('data-view') || b.textContent.trim()), squares: [...document.querySelectorAll('[data-board-edge]')].map((b) => b.dataset.boardEdge), grip: (() => { const g = document.querySelector('.wz-sliver-grip'); return g ? [Math.round(g.getBoundingClientRect().width), getComputedStyle(g).visibility] : null; })(), handles: [...document.querySelectorAll('.wz-pgedge, .wz-tutor-grip, [data-board-menu], [data-top-tools]')].map((e) => e.className || e.tagName).slice(0, 6) })");
  console.log('OPEN ' + await look());
  for (const view of ['storyboard', 'outline', 'table', 'walk']) {
    const ok = await ev(`(() => { const b = document.querySelector('.show-as-btn[data-view="${view}"]') || [...document.querySelectorAll('.show-as-btn, .show-as [role=menuitem], .wz-view-menu button')].find((x) => (x.getAttribute('data-view') || x.textContent.trim().toLowerCase()) === '${view}'); if (b) { b.click(); return true; } const m = [...document.querySelectorAll('.show-as-btn')].find((x) => /More/.test(x.textContent)); if (m) m.click(); return false; })()`);
    if (!ok) { await sleep(600); await ev(`[...document.querySelectorAll('[data-board-mode-tab="${view}"], [data-view="${view}"]')][0]?.click(); null`); }
    await sleep(1500);
    console.log(view + ' ' + await look());
    const spot = { x: 800, y: 700 };
    for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: spot.x, y: spot.y, button: 'right', buttons: type === 'mousePressed' ? 2 : 0, clickCount: 1 });
    await sleep(600);
    console.log(view + ' right-click ' + await ev("JSON.stringify([...document.querySelectorAll('[role=menuitem], .context-menu button, .wz-ctx .wz-ctx-item')].map((b) => b.textContent.trim()).slice(0, 14))"));
    await app.key('Escape'); await sleep(400);
  }
});
console.log('PROBE VERIFY: PASS');
