// THE DOT THAT HUNG ON (MAPS, the walk, Dec 25). Writing in Free Write, the page count under the Page goes out of sight, and its dot stayed: "107 words ·".
//   Q1  while she writes, the words are still counted, the page count is unseen and so is its dot
//   Q2  out of Free Write, the dot and the page count are back
// RED on l121-joined 73e6afa20 as it was. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/write-quiet-dot-dec25.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: J(detail) });

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const seen = () => q(`(() => { const s = (sel) => { const e = document.querySelector(sel); return !e ? 'absent' : getComputedStyle(e).visibility; };
    return { write: document.documentElement.hasAttribute('data-wz-write'), words: s('[data-session-door]'), count: s('.wz-pagecount'), dot: s('.wz-pagecount-sep') }; })()`);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await q('window.__was = 1; null');
  await app.reload();
  await until("!window.__was && document.readyState === 'complete' && !!window.wrizoCreateProject && !!window.wrizoTheme && !document.querySelector('.wz-splash')", 'a new document', 45000);
  await q("window.wrizoTheme.set('nomad'); null");
  await sleep(400);
  await q("(() => { const at = new Date().toISOString(), set = window.wrizoCreateProject({ name: 'The Salt Road' }); window.wrizoCreateJournalPage({ id: 'wq-page', text: 'The road runs to Ossa.', projectId: set.id, createdAt: at, origin: 'project', source: 'page' }); window.wrizoFlushNow(); })(); location.hash = '#/page/wq-page'; null");
  const up = await until("!!document.querySelector('[data-mode-key=\"freewrite\"]')", 'the page', 20000);
  await sleep(600);
  if (!up) console.log('no mode strip: ' + J(await q("({ hash: location.hash, theme: document.documentElement.dataset.theme, keys: [...document.querySelectorAll('[data-mode-key]')].map((e) => e.dataset.modeKey), body: document.body.innerText.slice(0, 200) })")));
  await q("document.querySelector('[data-mode-key=\"freewrite\"]')?.click(); null");
  await until("!!document.querySelector('[contenteditable=true]')", 'the writing surface', 10000);
  await app.type(' Salt and more salt.');
  const writing = await until("document.documentElement.hasAttribute('data-wz-write')", 'writing', 8000);
  await sleep(700);
  const quiet = await seen();
  ok('Q1: while she writes, the words are counted, the page count is unseen and so is its dot', writing && quiet.words === 'visible' && quiet.count === 'hidden' && quiet.dot === 'hidden', quiet);
  for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await until("!document.documentElement.hasAttribute('data-wz-write')", 'out of Free Write', 8000);
  await sleep(700);
  const back = await seen();
  ok('Q2: out of Free Write, the dot and the page count are back', !back.write && back.count === 'visible' && back.dot === 'visible', back);
});

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`); }
console.log(fails === 0 && checks.length === 2 ? `\nWRITE-QUIET-DOT-DEC25 VERIFY: PASS (${checks.length} checks)` : `\nWRITE-QUIET-DOT-DEC25 VERIFY: FAIL - ${fails}/${checks.length} failed`);
if (process.env.HARNESS_PARKED === '1') console.log('\nWRITE-QUIET-DOT-DEC25 PARKED: PASS (0 records) - a new file; it parks nothing');
process.exit(fails === 0 && checks.length === 2 ? 0 : 1);
