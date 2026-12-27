// a probe, never joined: what makes the top bar measure its way again while she types
process.env.WS_REORG = '1'; process.env.WS_ARBOR2 = 'default'; process.env.WS_MACHINA2 = 'default'; process.env.WS_FLUX3 = 'default'; process.env.WS_PLACE = '1'; process.env.WS_RAIL_GROWS = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WATCH = `(() => { window.__c = []; const nav = document.querySelector('nav.reorg-top-names'); if (!nav) return false; let was = nav.textContent + '|' + nav.getElementsByTagName('*').length;
  new MutationObserver((ms) => { for (const m of ms) if (m.attributeName === 'data-fit') window.__c.push('fit=' + nav.getAttribute('data-fit')); }).observe(nav, { attributes: true });
  new MutationObserver(() => { const now = nav.textContent + '|' + nav.getElementsByTagName('*').length; if (now !== was) { window.__c.push('words: ' + now); was = now; } }).observe(nav, { subtree: true, childList: true, characterData: true });
  new ResizeObserver((e) => window.__c.push('box ' + Math.round(e[0].contentRect.width) + 'x' + Math.round(e[0].contentRect.height))).observe(nav.parentElement);
  new MutationObserver((ms) => { for (const m of ms) window.__c.push('root ' + m.attributeName + '=' + document.documentElement.getAttribute(m.attributeName)); }).observe(document.documentElement, { attributes: true });
  return true; })()`;
await withHarness(async (app) => {
  for (const [W, theme] of [[1366, 'machina'], [1366, 'plateau'], [820, 'machina']]) {
    await app.emulateDpr(1, W, 768); await app.goto('/'); await sleep(800);
    await app.evalJs(`localStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); null`); await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
    const id = await app.evalJs(`(() => { window.wrizoTheme.set(${JSON.stringify(theme)}); const id = window.wrizoCreateJournalPage({ text: 'The harbor was quiet when the ferry came in at last, late again.', source: 'page', origin: 'loose' }).id; window.wrizoFlushNow(); return id; })()`);
    for (const [label, hash] of [['a Page with words', `#/page/${id}`], ['a new Page', '#/page/new']]) {
      await app.evalJs("location.hash = '#/'; null"); await sleep(600);
      await app.evalJs(`location.hash = '${hash}'; null`); await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the Page' }); await sleep(2500);
      await app.evalJs("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()");
      const seen = await app.evalJs(WATCH);
      for (const ch of ' and she') { await app.type(ch); await sleep(250); }
      await sleep(1200);
      console.log(`CRUMBS ${W} ${theme} ${label} ${seen} ${JSON.stringify(await app.evalJs('window.__c'))}`);
    }
  }
  return [];
});
console.log('CRUMBS VERIFY: PASS - a probe');
process.exit(0);
