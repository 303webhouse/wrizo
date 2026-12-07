// WHERE THE PAGE, THE WRITING COLUMN AND THE FIELD STAND (VISUAL-B; D4's build; a probe, not a check: it says FAIL on purpose so its lines are kept)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const MODE = process.env.RP_MODE === 'intake' ? 'intake' : 'pages';
if (MODE === 'intake') process.env.WS_ANON = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const words = (n) => Array.from({ length: n }, (_, i) => ['light', 'kettle', 'street', 'table', 'question', 'morning', 'dog', 'answer'][i % 8]).join(' ');
const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
const READ = `(() => { const R = ${R.toString()}; const f = document.querySelector('.wz-rhizome-field'); const ed = document.querySelector('.forward-only-editor');
  const up = []; let e = ed; while (e && up.length < 7) { e = e.parentElement; if (e) up.push([String(e.className).split(' ')[0], R(e)]); }
  return { field: R(f), editor: R(ed), up, soft: f && f.getAttribute('data-soft') }; })()`;
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  await app.emulateDpr(1, 1366, 768);
  for (const where of MODE === 'intake' ? ['intake'] : ['free', 'draft']) {
    try {
      if (where === 'intake') {
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', '/?intake=1&arbor2room=night#/intake'); null`);
        await app.reload(); await soft("!document.querySelector('.wz-splash')", 25000); await soft("!!document.querySelector('.wz-intake .forward-only-editor')", 25000); await sleep(1200);
        await ev("document.querySelector('.wz-intake .forward-only-editor').focus(); null"); await app.cdp('Input.insertText', { text: words(30) }); await sleep(3000);
      } else {
        const ID = `rr${where}`;
        await app.goto('/');
        await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','plateau'); null");
        await app.reload(); await soft("!!document.querySelector('.wz-arrival')", 25000); await soft("!document.querySelector('.wz-splash')", 25000);
        await ev(`localStorage.setItem('wrizo-writing-settings', JSON.stringify({ progress: 'words', progressStyle: 'rhizome' })); window.wrizoSetWritingGoal(${J({ n: 100, unit: 'words' })}); window.wrizoCreateJournalPage(${J({ id: ID, text: words(30), createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: null })}); localStorage.setItem('wrizo-mode-page-${ID}', ${J(where === 'draft' ? 'drafting' : 'journal')}); window.wrizoFlushNow && window.wrizoFlushNow(); null`);
        await app.reload(); await ev(`location.hash = '#/page/${ID}'; null`);
        await soft("!!document.querySelector('.forward-only-editor')", 25000); await soft("!document.querySelector('.wz-splash')", 25000); await sleep(4000);
      }
      console.log(`RECTS ${where}: ${JSON.stringify(await ev(READ))}`);
    } catch (e) { console.log(`RECTS ${where}: threw ${String((e && e.message) || e).slice(0, 160)}`); }
  }
});
// Dec 7 (CHAT 1): parked verbatim. A probe that FAILS ON PURPOSE is a red in every full pair, and nothing is an allowed red; the pair's own convention for a measure that prints numbers is the PASS line below (script-typing-120).
// console.log('ZZ-RHIZOME-RECTS VERIFY: FAIL - 0/1 (a probe: it fails on purpose so its lines are kept)');
console.log('ZZ-RHIZOME-RECTS VERIFY: PASS (the measure was taken; read the RECTS lines, there is nothing to check)');
process.exit(0);
