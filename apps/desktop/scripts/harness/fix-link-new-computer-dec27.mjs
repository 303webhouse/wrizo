// A LINK TO A PAGE, ON A NEW COMPUTER (FIX; Fable, Dec 27, 2:50 and 3:02 am: it opened her last Page before the first fetch had brought the one she asked for). Signed in, with nothing here yet:
//   L1  she lands on the Page her link names, with its words, once the first fetch has brought it
//   L2  a link to a Page that is nowhere still goes to the front door, as before
//   L3  a Page she has here opens at once (no wait)
// Run: node scripts/harness/fix-link-new-computer-dec27.mjs (from apps/desktop; Actions or a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
const checks = [], ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS  ' : 'FAIL  ') + name + (detail === undefined ? '' : '  ' + J(detail).slice(0, 500))); };
const ROW = { id: 'ln-far', text: 'The harbor kept her words for her until she came back.', createdAt: '2026-04-01T00:00:00.000Z', updatedAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' };
const AT = `({ hash: location.hash, words: document.querySelector('.forward-only-editor')?.textContent || '' })`;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const newComputer = async () => { await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','0'); localStorage.setItem('wrizo-theme','machina'); true"); };
    const follow = async (id, wait) => { await ev(`location.hash = '#/page/${id}'; true`); await app.reload(); await sleep(wait); return ev(AT); };
    await newComputer();
    await ev(`fetch('/api/_sync_mode', { method: 'POST', body: JSON.stringify({ pull: { journalEntries: [${J(ROW)}] } }) }).then((r) => r.json()).then(() => true)`);
    await newComputer();
    const far = await follow('ln-far', 5000);
    ok('L1 a link to a Page on a new computer opens that Page, once the first fetch has brought it', far.hash === '#/page/ln-far' && far.words.startsWith('The harbor kept'), far);
    await newComputer();
    const none = await follow('ln-nowhere', 6000);
    ok('L2 a link to a Page that is nowhere still goes to the front door', none.hash === '#/' || none.hash === '', none);
    await newComputer();
    await ev("window.wrizoCreateJournalPage({ id: 'ln-here', text: 'Here already.', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); true");
    const here = await follow('ln-here', 700);
    ok('L3 a Page she has here opens at once', here.hash === '#/page/ln-here' && here.words.startsWith('Here already'), here);
    await ev("fetch('/api/_sync_mode', { method: 'POST', body: '{}' }).then((r) => r.json()).then(() => true)");
  });
} catch (e) { ok('the run ended by itself', false, String(e?.stack || e).slice(0, 400)); }
const fails = checks.filter((x) => !x).length;
console.log(`\nFIX-LINK-NEW-COMPUTER-DEC27 VERIFY: ${fails ? 'FAIL' : 'PASS'} (${checks.length - fails}/${checks.length})`);
process.exit(fails ? 1 : 0);
