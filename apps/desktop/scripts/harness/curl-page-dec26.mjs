// CURL THIS PAGE'S QUOTES (Fable, Dec 26, 11:58): for a Page written before today or brought in. Real Find or Do, real keys.
//   CP1  every Section's straight quotes curl, code is left, and it says how many
//   CP2  one Ctrl+Z puts every Section back as it was
//   CP3  run again after that, then again with nothing straight left, it says so and changes nothing
// Run: node scripts/harness/curl-page-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [], EXPECTED = 3;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };
const ONE = 'He said "no" and \'yes\'.\n```\nx = "y"\n```', TWO = "Maren's boat, in the '90s.";

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload(); await until("typeof window.wrizoCreateProject === 'function'", 'the seams');
  await ev(`(() => { const W = window, p = W.wrizoCreateProject('The Ferry', 'creative'); W.wrizoCreateJournalPage({ id: 'c1', text: ${J(ONE)}, projectId: p.id, origin: 'project', source: 'page', orderIndex: 0, createdAt: '2026-04-01T00:00:00.000Z' });
    W.wrizoCreateJournalPage({ id: 'c2', text: ${J(TWO)}, projectId: p.id, origin: 'project', source: 'page', orderIndex: 1, createdAt: '2026-04-02T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-c1', 'drafting'); W.wrizoFlushNow(); return null; })()`);
  await ev("location.hash = '#/page/c1'; null"); await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000); await sleep(1500);
  const texts = async () => { await sleep(900); return ev("(() => { window.wrizoFlushNow(); const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); return ['c1', 'c2'].map((id) => all.find((e) => e.id === id)?.text ?? null); })()"); };
  const curl = async () => {
    await app.keyCombo('k'); await until("!!document.querySelector('[data-find-q]')", 'Find', 6000);
    await app.cdp('Input.insertText', { text: 'curly quotes' }); await sleep(500);
    const offered = await ev("!!document.querySelector('[data-find-row=\"curlquotes\"]')");
    await ev("window.__said = []; new MutationObserver(() => { const t = document.body.innerText.match(/Curled \\d+ quotes?\\.|No straight quotes on this Page\\./); if (t && !window.__said.includes(t[0])) window.__said.push(t[0]); }).observe(document.body, { subtree: true, childList: true, characterData: true }); null");
    await ev("document.querySelector('[data-find-row=\"curlquotes\"]')?.click(); null"); await sleep(900);
    return { offered, said: await ev('window.__said') };
  };
  const a = await curl(), after = await texts();
  ok('CP1: every Section curls, code is left, and it says how many', a.offered && after[0] === 'He said “no” and ‘yes’.\n```\nx = "y"\n```' && after[1] === 'Maren’s boat, in the ’90s.' && a.said.includes('Curled 6 quotes.'), { a, after });

  await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); return true; })()"); await sleep(300);
  await app.keyCombo('z'); const back = await texts();
  ok('CP2: one Ctrl+Z puts every Section back', back[0] === ONE && back[1] === TWO, back);

  await curl(); await texts();
  const c = await curl(), still = await texts();
  ok('CP3: with nothing straight left it says so and changes nothing', c.said.includes('No straight quotes on this Page.') && still[0] === 'He said “no” and ‘yes’.\n```\nx = "y"\n```' && still[1] === 'Maren’s boat, in the ’90s.', { c, still });
});
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nCURL-PAGE VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nCURL-PAGE VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
