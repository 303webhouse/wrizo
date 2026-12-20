// CAMERA (POLISH, Dec 20; never merged): the rail's boxes at 1536 x 706 in Flux with her pins standing, so two refs can be diffed (own = the rail before the size line; the size line). Prints every rail child's top, height and its glyph and word sizes.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1536, 706);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'seams', timeout: 30000 }).catch(() => {});
  await ev(`(() => { const W = window; W.wrizoTheme.set('flux'); const d = W.wrizoCreateDrawer('Grants'); const p = W.wrizoCreateProject('Budget'); W.wrizoSetProjectDrawer(p.id, d.id);
    ['fs-a', 'fs-b', 'fs-c'].forEach((id, i) => W.wrizoCreateJournalPage({ id, text: 'Page ' + id, createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i })); W.wrizoFlushNow(); return true; })()`);
  await ev("history.replaceState(null, '', '/?reorg=1#/page/fs-a'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail] [data-category]')", { label: 'rail', timeout: 20000 }).catch(() => {});
  await sleep(900);
  await ev("window.wrizoPrefs.set('railNames', { on: true }); null"); await sleep(700);
  for (let i = 0; i < 3; i += 1) {
    if ((await ev("document.querySelectorAll('[data-reorg-rail] [data-reorg-pin]').length")) >= 3) break;
    await ev("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(700);
    await ev("document.querySelector('.wz-cascade-panel .wz-reorg-row-pin[aria-pressed=\"false\"]')?.click(); null"); await sleep(500);
    await ev("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(500);
  }
  await app.mouseMove(1530, 700); await sleep(900);
  const r = await ev(`(() => { const rail = document.querySelector('[data-reorg-rail]'); const q = (n) => Math.round(n * 10) / 10; const out = [];
    const walk = (el, depth) => { const b = el.getBoundingClientRect(); const lab = el.querySelector(':scope > .wz-strip-label, :scope .wz-strip-label'); const g = el.querySelector('.wz-strip-glyph svg');
      out.push('  '.repeat(depth) + (el.className && el.className.baseVal === undefined ? String(el.className).split(' ').slice(0, 2).join('.') : el.tagName) + ' top=' + q(b.top) + ' h=' + q(b.height) + ' w=' + q(b.width) + (el.matches('.wz-strip-item') ? ' label=' + (lab ? getComputedStyle(lab).fontSize : '-') + ' glyph=' + (g ? q(g.getBoundingClientRect().width) : '-') + ' pad=' + getComputedStyle(el).paddingTop + '/' + getComputedStyle(el).paddingBottom + ' margin=' + getComputedStyle(el).marginTop + '/' + getComputedStyle(el).marginBottom + ' gap=' + getComputedStyle(el).gap : ''));
      if (depth < 3 && !el.matches('.wz-strip-item')) for (const c of el.children) walk(c, depth + 1); };
    walk(rail, 0); return 'inner=' + innerHeight + ' pins=' + rail.querySelectorAll('[data-reorg-pin]').length + ' over=' + (rail.scrollHeight - rail.clientHeight) + ' stripW=' + getComputedStyle(document.documentElement).getPropertyValue('--strip-width') + '\\n' + out.join('\\n'); })()`);
  console.log('PROBE ' + r);
});
console.log('RAIL-PROBE VERIFY: PASS (camera)');
