// STORAGE STEP 2, ON A REAL BROWSER (FIX; Fable, Dec 24; docs/plans/storage-step2-indexeddb.md section 6.3): an old device moves to IndexedDB and nothing is lost.
//   M1  a device with the old keys (a Project, two Pages, one unsent) boots: the Page is on the screen with its words, and no screen of the app read the store before it was filled
//   M2  its rows are in the database (the harness reads what was committed), and the old keys are kept for one more boot, because one edit is unsent
//   M3  the second boot clears the old keys; everything is still there
//   M4  words typed, then a reload at once: they are there
//   M5  the small store holds no collection after the move, only small things (under 100,000 characters)
// Run (from apps/desktop): node scripts/harness/fix-storage-idb-dec24.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 600))); };
const KEYS = ['writer-studio-projects', 'writer-studio-journal-entries'];
const T = '2026-04-01T00:00:00.000Z';
const PROJECT = { id: 'p-old', title: 'The Old Device', type: 'creative', createdAt: T, updatedAt: T, storyPlanId: null };
const PAGES = [{ id: 'pg-one', text: 'The harbour keeps two calendars.', projectId: 'p-old', origin: 'project', source: 'page', createdAt: T, updatedAt: T }, { id: 'pg-two', text: 'Landings rose through the summer.', projectId: 'p-old', origin: 'project', source: 'page', createdAt: T, updatedAt: T }];
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const onScreen = () => js("document.querySelector('.forward-only-editor')?.textContent || ''");
    const kept = () => js(`Object.keys(localStorage).filter((k) => ${J(KEYS)}.includes(k))`);
    const rows = () => js("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').map((e) => [e.id, e.text])");
    await app.goto('/');
    await sleep(800);
    await js(`(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-intake','0'); localStorage.setItem('wrizo-splash-hold','50');
      localStorage.setItem('writer-studio-projects', ${J(J([PROJECT]))}); localStorage.setItem('writer-studio-journal-entries', ${J(J(PAGES))});
      localStorage.setItem('writer-studio-last-sync', ${J(T)}); localStorage.setItem('writer-studio-dirty-v1', ${J(J({ journalEntries: ['pg-two'] }))}); location.hash = '#/page/pg-one'; return null; })()`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor .wz-row') && !document.querySelector('.wz-splash')", { label: 'the old Page', timeout: 25000 }).catch(() => {}); await sleep(900);
    const first = { screen: await onScreen(), early: await js('(window.wrizoEarlyReads || null)') };
    if (process.env.RUNNER_TEMP) { const fs = await import('node:fs'); fs.writeFileSync(process.env.RUNNER_TEMP + '/storage-first-boot.png', Buffer.from(await app.screenshot(), 'base64')); }
    console.log('STATE ' + J(await js("({ hash: location.hash, text: document.body.innerText.slice(0, 300), editor: !!document.querySelector('.forward-only-editor'), rows: document.querySelectorAll('.forward-only-editor .wz-row').length, contentEditable: !!document.querySelector('[contenteditable=true]') })")));
    ok('M1 the old device\'s Page is on the screen with its words; nothing read the store before it was filled', first.screen.includes('two calendars') && Array.isArray(first.early) && first.early.length === 0, first);
    const r1 = await rows();
    ok('M2 the rows are in the database, and the old keys are kept one more boot (an edit is unsent)', r1.length >= 2 && r1.some(([id, t]) => id === 'pg-two' && t.includes('summer')) && (await kept()).length === 2, [r1, await kept()]);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor .wz-row') && !document.querySelector('.wz-splash')", { label: 'the second boot', timeout: 25000 }).catch(() => {}); await sleep(900);
    ok('M3 the second boot clears the old keys, and everything is still there', (await kept()).length === 0 && (await onScreen()).includes('two calendars') && (await rows()).length >= 2, [await kept(), await rows()]);
    await js("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const s = getSelection(); s.selectAllChildren(ed); s.collapseToEnd(); return null; })()");
    await app.cdp('Input.insertText', { text: ' And one more line.' });
    await sleep(350);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor .wz-row') && !document.querySelector('.wz-splash')", { label: 'after typing', timeout: 25000 }).catch(() => {}); await sleep(900);
    ok('M4 words typed, then a reload at once: they are there', (await onScreen()).includes('And one more line.'), await onScreen());
    const small = await js('Object.keys(localStorage).reduce((n, k) => n + k.length + (window.localStorage[k] || "").length, 0)');
    ok('M5 the small store holds no collection, only small things', (await kept()).length === 0 && small < 100000, small);
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === 5 ? `\nFIX-STORAGE-IDB VERIFY: PASS (${checks.length} checks)` : `\nFIX-STORAGE-IDB VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of 5)`);
process.exit(passed === checks.length && checks.length === 5 ? 0 : 1);
