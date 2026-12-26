// MOBILE-B: what stands above her Page on a phone with the keys up. A diagnostic, not a check.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 390, 844);
  await app.goto('/');
  for (const theme of ['machina', 'plateau']) {
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); null`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
    for (const mode of ['journal', 'drafting']) {
      await ev(`(() => { window.wrizoCreateJournalPage({ id: 'p-${theme}-${mode}', text: 'My mother kept bees for thirty years.\\nThe second hive woke late.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page' }); localStorage.setItem('wrizo-mode-page-p-${theme}-${mode}', '${mode}'); window.wrizoFlushNow(); return null; })()`);
      await app.emulateDpr(1, 390, 844);
      await ev("location.hash = '#/'; null"); await sleep(600);
      await ev(`location.hash = '#/page/p-${theme}-${mode}'; null`); await sleep(2500);
      for (const h of [844, 544]) {
        await app.emulateDpr(1, 390, h); await sleep(900);
        const out = await ev(`(() => {
          const page = document.querySelector('.mode-page') || document.querySelector('.forward-only-editor');
          if (!page) return 'no page';
          const top = page.getBoundingClientRect().top;
          const chain = [];
          for (let n = page; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n), r = n.getBoundingClientRect(); chain.push([String(n.className || n.tagName).slice(0, 40), Math.round(r.top), Math.round(r.height), s.paddingTop, s.marginTop, s.display, s.alignItems, s.justifyContent]); }
          const above = [...document.querySelectorAll('.app-main *')].filter((e) => { const r = e.getBoundingClientRect(); return r.height > 8 && r.bottom <= top + 1 && e.parentElement && e.parentElement.getBoundingClientRect().bottom > top; }).map((e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); let o = 1; for (let n = e; n; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity || 1); return [String(e.className || e.tagName).slice(0, 40), Math.round(r.top), Math.round(r.height), Math.round(o * 100) / 100, s.position]; });
          return { pageTop: Math.round(top), chain, above: above.slice(0, 14) };
        })()`);
        console.log(`DIAG ${theme} ${mode} ${h}: ${JSON.stringify(out)}`);
      }
    }
  }
  return [];
});
console.log('PHONE-TOP-DIAG VERIFY: PASS (a diagnostic)');
process.exit(0);
