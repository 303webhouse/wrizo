// STORAGE STEP 2, THE BROWSER KILLED RIGHT AFTER A KEY (FIX; Fable, Dec 24, 7:22: "the survival run (plan 6.2: the browser killed right after a key, and what is there on opening)"). The whole browser process is
// killed (no unload, no flush, no goodbye) at three moments after her write, and the same profile is opened again. Said for three things written in the same instant: her Page's words through the app (journal and
// database), the database with its journal taken away, and a plain key in the small store - what today's app keeps her words in. The rates are the finding; the one verdict is that the new store is never worse
// than the old.
// Run (from apps/desktop): node scripts/harness/fix-storage-kill-dec24.mjs (Actions; on the box only with a turn, and it opens many browsers)
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
// (three lives a moment in the suite: twelve took ten and a half minutes of a pair's shard, and the table of twelve is in reports/FIX.md, Dec 24; KILL_RUNS=12 measures it again)
const RUNS = Number(process.env.KILL_RUNS || 3);
const PORT = 41733;
const MOMENTS = [['at once', 0], ['after 60 ms', 60], ['after 2 s', 2000], ['after 7 s', 7000]];
const boot = async (app) => { await app.goto('/'); await app.waitFor("typeof window.wrizoPatchEntry === 'function'", { label: 'the app', timeout: 30000 }).catch(() => {}); };
const long = 'The harbour keeps two calendars. '.repeat(600);
let fresh = true;
// one browser's life: open the kept profile, do `act`, and (if it asks) kill it
const life = async (act) => { let out; await withHarness(async (app) => { out = await act(app); }, { keepProfile: !fresh, leaveProfile: true, port: PORT, verifyRows: false }).catch((e) => { if (!/kill/i.test(String(e && e.message))) console.log('  (a life ended: ' + String(e && e.message).slice(0, 160) + ')'); }); fresh = false; return out; };
const rates = {};
let worse = [];
await life(async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-intake','0'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload(); await boot(app);
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'sv', text: 'start', origin: 'loose' }); window.wrizoFlushNow(); null");
  await sleep(8000);   // everything settled before the first kill
});
for (const alone of [false, true]) {
  for (const [when, ms] of MOMENTS) {
    let page = 0, raw = 0, asked = 0;
    for (let i = 0; i < RUNS; i++) {
      const mark = `${alone ? 'a' : 'j'}-${ms}-${i}`;
      await life(async (app) => {
        await boot(app);
        const drop = alone ? "Object.keys(localStorage).filter((k) => k.startsWith('wrizo-waj:')).forEach((k) => localStorage.removeItem(k));" : '';
        await app.evalJs(`window.wrizoPatchEntry('sv', { text: ${J(long)} + ${J(mark)} }); localStorage.setItem('zz-raw', ${J(mark)}); ${drop} null`);
        if (ms) await sleep(ms);
        app.killBrowser();
      });
      const got = await life(async (app) => { await boot(app); return app.evalJs("(() => ({ page: (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'sv') || {}).text || '', raw: localStorage.getItem('zz-raw') || '' }))()"); });
      if (got) { asked += 1; if (got.page.endsWith(mark)) page += 1; if (got.raw === mark) raw += 1; }
    }
    rates[`${alone ? 'database alone' : 'with the journal'}, ${when}`] = { page: `${page}/${asked}`, smallStore: `${raw}/${asked}` };
    if (!alone && page < raw) worse.push(`${when}: page ${page} < small store ${raw}`);
    console.log('SO FAR ' + J(rates));
  }
}
// (Fable, Dec 24, 10:15) Chrome puts the small store on the disk five seconds after its first change and then about once a minute: a second write, seven seconds after the first, and the browser killed eight later
{
  let page = 0, raw = 0, asked = 0;
  for (let i = 0; i < RUNS; i++) {
    const mark = `s-${i}`;
    await life(async (app) => {
      await boot(app);
      await app.evalJs(`window.wrizoPatchEntry('sv', { text: 'first ' + ${J(mark)} }); localStorage.setItem('zz-first', ${J(mark)}); null`);
      await sleep(7000);
      await app.evalJs(`window.wrizoPatchEntry('sv', { text: ${J(long)} + ${J(mark)} }); localStorage.setItem('zz-raw', ${J(mark)}); null`);
      await sleep(8000);
      app.killBrowser();
    });
    const got = await life(async (app) => { await boot(app); return app.evalJs("(() => ({ page: (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'sv') || {}).text || '', raw: localStorage.getItem('zz-raw') || '' }))()"); });
    if (got) { asked += 1; if (got.page.endsWith(mark)) page += 1; if (got.raw === mark) raw += 1; }
  }
  rates['a second write 7 s after the first, killed 8 s later'] = { page: `${page}/${asked}`, smallStore: `${raw}/${asked}` };
  if (page < raw) worse.push(`a second write: page ${page} < small store ${raw}`);
}
console.log('RATES ' + J(rates));
const all = Object.values(rates).every((r) => !r.page.endsWith('/0'));
console.log((all && !worse.length ? 'PASS ' : 'FAIL ') + 'K1 the Page is never kept less often than a plain key of the small store, at any moment' + (worse.length ? ' | ' + J(worse) : ''));
console.log(all && !worse.length ? '\nFIX-STORAGE-KILL VERIFY: PASS (1 checks)' : '\nFIX-STORAGE-KILL VERIFY: FAIL - 1/1 failed');
process.exit(all && !worse.length ? 0 : 1);
