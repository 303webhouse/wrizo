// PROBE, never merges: what Arbor's rail menus, Front menu and Back menu wear today (grounds, borders, tab geometry), both rooms, 1366 x 768.
process.env.WS_ARBOR2 = process.env.WS_ARBOR2 || 'default';
process.env.WS_PLACE = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const say = (k, v) => console.log('PROBE ' + k + ' ' + JSON.stringify(v));

const READ = (sel) => `(() => {
  const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null;
  const R = (x) => { const r = x.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((n) => Math.round(n * 10) / 10); };
  const s = getComputedStyle(e);
  let p = e, painted = null;
  while (p) { const c = getComputedStyle(p); if (c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.backgroundImage !== 'none') { painted = { el: p.tagName + '.' + String(p.className).split(' ').slice(0, 2).join('.'), bg: c.backgroundColor, img: c.backgroundImage.slice(0, 120) }; break; } p = p.parentElement; }
  const b = getComputedStyle(e, '::before'), a = getComputedStyle(e, '::after');
  const ps = (q) => q.content === 'none' || q.content === 'normal' ? null : { bg: q.backgroundColor, img: q.backgroundImage.slice(0, 120), mix: q.mixBlendMode, op: q.opacity, z: q.zIndex, shadow: q.boxShadow };
  return { rect: R(e), bg: s.backgroundColor, img: s.backgroundImage.slice(0, 120), ground: s.getPropertyValue('--desk-ground').trim(), chrome: s.getPropertyValue('--chrome-surface').trim(), painted,
    shadow: s.boxShadow, border: [s.borderTopWidth, s.borderRightWidth, s.borderBottomWidth, s.borderLeftWidth].join(' ') + ' ' + s.borderTopColor, pad: s.padding, clip: s.clipPath.slice(0, 160), before: ps(b), after: ps(a) };
})()`;
const HIT = (sel) => `(() => {
  const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null;
  const r = e.getBoundingClientRect(); const out = [];
  for (const fy of [0.3, 0.9]) { let p = document.elementFromPoint(r.left + r.width * 0.5, r.top + r.height * fy); const chain = [];
    while (p && chain.length < 8) { const c = getComputedStyle(p); if (c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.backgroundImage !== 'none') chain.push(p.tagName + '.' + String(p.className).split(' ').slice(0, 2).join('.') + ' ' + c.backgroundColor + (c.backgroundImage !== 'none' ? ' +img' : '')); p = p.parentElement; }
    out.push(chain.slice(0, 3)); }
  return out;
})()`;
const TABS = (scope) => `(() => [...document.querySelectorAll(${JSON.stringify(scope)} + ' .wz-drawer-tab')].map((t) => { const r = t.getBoundingClientRect(), s = getComputedStyle(t), b = getComputedStyle(t, '::before');
  return { id: t.id, word: (t.textContent || '').trim(), on: t.getAttribute('data-on'), rect: [r.left, r.top, r.width, r.height].map((n) => Math.round(n * 10) / 10), bottom: Math.round(r.bottom * 10) / 10, bg: s.backgroundColor, ink: s.webkitTextFillColor || s.color, pad: s.padding, clip: s.clipPath.slice(0, 160), before: b.content === 'none' ? null : b.backgroundColor, font: s.fontSize + ' ' + s.letterSpacing }; }))()`;

async function visit(app, room) {
  await app.evalJs(`localStorage.setItem('wrizo-theme', 'plateau'); history.replaceState(null, '', '/?reorg=1&arbor2room=${room}#/page/mf-a'); null`);
  await app.reload();
  await app.waitFor(`!!document.querySelector('.chrome-top.sprint-nav')`, { label: 'bar', timeout: 20000 }).catch(() => {});
  await sleep(1800);
  await app.mouseMove(700, 420); await sleep(400);
}

await withHarness(async (app) => {
  const { press } = presser(app, sleep);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => { const W = window; const d = W.wrizoCreateDrawer('Fiction'); const p = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(p.id, d.id);
    W.wrizoCreateJournalPage({ id: 'mf-a', text: 'The rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoFlushNow(); localStorage.setItem('wrizo-mode-page-mf-a', 'drafting'); return true; })()`);
  for (const room of ['night', 'day']) {
    await visit(app, room);
    const cats = await app.evalJs(`[...document.querySelectorAll('[data-reorg-rail] [data-category]')].filter((b) => !b.closest('.wz-cascade-panel') && b.getBoundingClientRect().width > 0).map((b) => b.getAttribute('data-category'))`);
    say(room + ' rail categories', cats);
    for (const c of cats) {
      await visit(app, room);
      try { await press(`[data-reorg-rail] [data-category="${c}"]`, 1300); } catch (e) { say(room + ' rail ' + c, 'press failed: ' + e.message); continue; }
      await app.mouseMove(900, 700); await sleep(500);
      say(room + ' rail ' + c, await app.evalJs(READ('.wz-cascade-panel')));
      say(room + ' rail ' + c + ' hit', await app.evalJs(HIT('.wz-cascade-panel')));
    }
    await visit(app, room);
    await press('.wz-sliver-grip', 1500);
    await app.mouseMove(900, 700); await sleep(500);
    for (const id of ['text', 'ink', 'parts']) {
      const there = await app.evalJs(`!!document.querySelector('#wz-sliver-tab-${id}')`);
      if (!there) { say(room + ' front ' + id, 'no such tab'); continue; }
      await app.evalJs(`document.querySelector('#wz-sliver-tab-${id}').click(); null`); await sleep(900);
      say(room + ' front[' + id + '] tabs', await app.evalJs(TABS('.arbor2-c2--left')));
      say(room + ' front[' + id + '] slide', await app.evalJs(READ('.wz-drawer-slide--left')));
      say(room + ' front[' + id + '] hit', await app.evalJs(HIT('.wz-drawer-slide--left')));
    }
    say(room + ' front panel', await app.evalJs(READ('.wz-sliver-panel')));
    say(room + ' front anchor', await app.evalJs(READ('.desk-frame-sliver-anchor')));
    say(room + ' front tabrow', await app.evalJs(READ('.arbor2-c2--left')));
    await visit(app, room);
    await press('.wz-tutor-grip', 1500);
    await app.mouseMove(300, 700); await sleep(500);
    const ids = await app.evalJs(`[...document.querySelectorAll('.arbor2-c2--right .wz-drawer-tab')].map((t) => t.id)`);
    say(room + ' back tab ids', ids);
    for (const id of ids) {
      await app.evalJs(`document.getElementById(${JSON.stringify(id)}).click(); null`); await sleep(900);
      say(room + ' back[' + id + '] tabs', await app.evalJs(TABS('.arbor2-c2--right')));
      say(room + ' back[' + id + '] slide', await app.evalJs(READ('.wz-drawer-slide--right')));
      say(room + ' back[' + id + '] hit', await app.evalJs(HIT('.wz-drawer-slide--right')));
    }
    say(room + ' back panel', await app.evalJs(READ('.wz-tutor-panel')));
  }
});
console.log('\nMENUS-PROBE VERIFY: FAIL (a probe: it always fails, so its lines are printed)');
process.exit(1);
