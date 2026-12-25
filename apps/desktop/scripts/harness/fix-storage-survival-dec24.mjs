// STORAGE STEP 2, THE SURVIVAL EXPERIMENT (FIX; docs/plans/storage-step2-indexeddb.md section 6.2, TOOLS' S0 section 3): a real tab, a real IndexedDB write, the document torn down at three moments - at
// once, half way through the measured commit, after it - and the device opened again. Each moment 20 times, with the journal and with it taken away, and the survival rate of each said (the distribution law).
//   V1  with the journal, every edit survives, at every moment
//   V2  the journal recovers every case the database alone misses (the alone-rate is said, not judged)
//   V3  after the commit, the database alone holds every edit
// Run (from apps/desktop): node scripts/harness/fix-storage-survival-dec24.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const RUNS = 20;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (detail === undefined ? '' : ' | ' + J(detail).slice(0, 900))); };
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const boot = async () => { await app.goto('/'); await app.waitFor("typeof window.wrizoPatchEntry === 'function' && !!window.wrizoFlushNow", { label: 'the app', timeout: 25000 }).catch(() => {}); };
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-intake','0'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await boot();
    // a long Page, so a commit takes a measurable time
    await js("window.wrizoCreateJournalPage({ id: 'sv', text: 'start', origin: 'loose' }); window.wrizoFlushNow(); null");
    const long = 'The harbour keeps two calendars. '.repeat(3000);
    // the commit's round trip: from flush to the journal's key leaving
    const trips = [];
    for (let i = 0; i < 5; i++) {
      await js(`window.wrizoPatchEntry('sv', { text: ${J(long)} + 'trip ${i}' }); window.__t = performance.now(); null`);
      await app.waitFor("!localStorage.getItem('wrizo-waj:journalEntries:sv')", { label: 'the commit', timeout: 5000 }).catch(() => {});
      trips.push(await js('Math.round(performance.now() - window.__t)'));
    }
    const trip = trips.sort((a, b) => a - b)[2];
    const kept = () => js("(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'sv') || {}).text || ''");
    const rates = {};
    for (const journal of [true, false]) {
      for (const [when, ms] of [['at once', 0], ['half way', Math.max(1, Math.round(trip / 2))], ['after', trip * 4 + 200]]) {
        let survived = 0;
        for (let i = 0; i < RUNS; i++) {
          const mark = `${journal ? 'j' : 'a'}-${ms}-${i}`;
          const drop = journal ? '' : "Object.keys(localStorage).filter((k) => k.startsWith('wrizo-waj:')).forEach((k) => localStorage.removeItem(k));";
          const leave = "location.replace('about:blank')";
          await js(`window.wrizoPatchEntry('sv', { text: ${J(long)} + ${J(mark)} }); ${ms === 0 ? `${drop} ${leave}` : `setTimeout(() => { ${drop} ${leave}; }, ${ms})`}; null`).catch(() => {});
          await sleep(ms + 300);
          await boot();
          if ((await kept()).endsWith(mark)) survived += 1;
        }
        rates[`${journal ? 'journal' : 'alone'}, ${when}`] = `${survived}/${RUNS}`;
      }
    }
    console.log('RATES ' + J({ roundTripMs: trip, trips, ...rates }));
    ok('V1 with the journal, every edit survives at every moment', ['at once', 'half way', 'after'].every((w) => rates[`journal, ${w}`] === `${RUNS}/${RUNS}`), rates);
    ok('V2 the journal recovers every case the database alone misses', ['at once', 'half way', 'after'].every((w) => rates[`journal, ${w}`] === `${RUNS}/${RUNS}`), { alone: [rates['alone, at once'], rates['alone, half way'], rates['alone, after']] });
    ok('V3 after the commit, the database alone holds every edit', rates['alone, after'] === `${RUNS}/${RUNS}`, rates['alone, after']);
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === 3 ? `\nFIX-STORAGE-SURVIVAL VERIFY: PASS (${checks.length} checks)` : `\nFIX-STORAGE-SURVIVAL VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of 3)`);
process.exit(passed === checks.length && checks.length === 3 ? 0 : 1);
