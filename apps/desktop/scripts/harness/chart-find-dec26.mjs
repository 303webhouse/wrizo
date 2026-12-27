// "CHART", ONE PRESS (INK; Fable, Dec 26, 3:11: "one press from 'chart' to an empty chart in her Page, the caret in its first box").
//   CF1  searching "chart" lists Chart first
//   CF2  one press: an empty chart's boxes, the keyboard in the first
//   CF3  what she types is a chart where her caret was, and Figures has the middle of her menu
//   CF4  from Free Write it lands the same way, in Draft
//   CF5  on a Page with no words yet too
// Run: node scripts/harness/chart-find-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [], EXPECTED = 5;
const ok = (name, pass, got) => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got).slice(0, 900)}`}`); };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const open = async (text, mode, caretAfter) => {
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
    await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 40000);
    await ev("window.wrizoTheme.set('machina'); history.replaceState(null, '', '/?reorg=1#/'); null");
    await app.reload(); await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams again', 40000);
    await ev(`window.wrizoCreateJournalPage({ id: 'cf', text: ${J(text)}, source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-cf', ${J(mode)}); window.wrizoFlushNow(); null`);
    await ev("location.hash = '#/page/cf'; null");
    await until("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 'the page', 60000);
    await sleep(1800);
    if (caretAfter) await ev(`(() => { const ed = document.querySelector('.forward-only-editor'), r = [...ed.querySelectorAll('.wz-row')].find((x) => x.textContent.startsWith(${J(caretAfter)})); ed.focus(); const g = document.createRange(); g.selectNodeContents(r); g.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(g); return true; })()`);
  };
  const find = async () => {
    await app.keyCombo('k'); await until("!!document.querySelector('[data-find-q]')", 'Find', 8000);
    await app.cdp('Input.insertText', { text: 'chart' }); await sleep(700);
    return ev("[...document.querySelectorAll('[data-find-row]')].map((r) => r.getAttribute('data-find-row')).slice(0, 4)");
  };
  const where = () => ev("(() => { const a = document.activeElement; return { focus: a?.getAttribute('aria-label') ?? a?.tagName, boxes: !!document.querySelector('[data-chart-grid]'), ghost: !!document.querySelector('[data-chart-ghost]') }; })()");
  const saved = async () => { await sleep(2800); return ev("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'cf')?.text ?? null"); };

  await app.emulateDpr(1, 1366, 768);
  await open('We counted them.\nThen we went home.', 'drafting', 'We counted');
  const rows = await find();
  ok('CF1: searching "chart" lists Chart first', rows[0] === 'chart', rows);
  await app.key('Enter'); await sleep(2000);
  const at = await where();
  ok('CF2: one press: an empty chart, the keyboard in its first box', at.boxes && at.ghost && /1$/.test(at.focus ?? '') && !/Number/.test(at.focus), at);
  await app.typeKeys('Monday'); await app.key('Tab'); await app.typeKeys('12');
  const text = await saved();
  const tab = await ev("(() => { const t = document.querySelector('#wz-sliver-tab-figures'); return t ? ['aria-pressed','aria-selected','aria-expanded'].map((a) => t.getAttribute(a)).join() : null; })()");
  ok('CF3: what she types is a chart where her caret was, and Figures has the middle of her menu', !!text && /^We counted them\.\n+```figure:chart bars\nMonday \| 12\n```\n+Then we went home\.$/.test(text) && !!tab, { text, tab });

  await open('We counted them.', 'freewrite');
  await find(); await app.key('Enter'); await sleep(3000);
  const fw = await where();
  await app.typeKeys('Monday'); await app.key('Tab'); await app.typeKeys('12');   // a row is written when it has its number too
  const fwText = await saved();
  ok('CF4: from Free Write it lands the same way, in Draft', fw.boxes && /1$/.test(fw.focus ?? '') && !!fwText && fwText.includes('```figure:chart') && fwText.includes('Monday') && fwText.startsWith('We counted them.'), { fw, fwText });

  await open('', 'drafting');
  const bare = await find(); await app.key('Enter'); await sleep(2500);
  const b = await where();
  await app.typeKeys('Monday'); await app.key('Tab'); await app.typeKeys('3');
  const bText = await saved();
  ok('CF5: on a Page with no words yet too', bare[0] === 'chart' && b.boxes && !!bText && bText.includes('Monday | 3'), { bare, b, bText });
});
const fails = checks.filter((c) => !c).length + (checks.length === EXPECTED ? 0 : 1);
console.log(fails ? `\nCHART-FIND VERIFY: FAIL - ${fails}/${EXPECTED} failed` : `\nCHART-FIND VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
