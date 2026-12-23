// A PROBE, not a check (TUTOR-B): why did a Flux screenplay, opened by its address, land on the home screen? It opens one the OLD way, many times, and records every boot and every write of the Pages that leaves the new one out.
// Lives on tutor/zz-flux-open-probe only; never merges.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WATCH = `(() => { try {
  const K = 'writer-studio-journal-entries', S = Storage.prototype.setItem, R = Storage.prototype.removeItem;
  const made = () => sessionStorage.getItem('wz-made');
  const log = (m) => { const l = JSON.parse(sessionStorage.getItem('wz-boots') || '[]'); l.push(m); S.call(sessionStorage, 'wz-boots', JSON.stringify(l.slice(-14))); };
  const has = () => !made() ? '-' : (localStorage.getItem(K) || '').includes(made()) ? 'has' : 'MISSING';
  const from = () => (new Error().stack || '').split('\\n').slice(3, 7).map((x) => x.trim().replace(/https?:\\/\\/[^/]+\\//, '')).join(' < ');
  log(['boot', location.search + location.hash, has(), !!localStorage.getItem('wz.owner'), Math.round(performance.now())]);
  Storage.prototype.setItem = function (k, v) { S.call(this, k, v); if (this === localStorage && k === K && made() && !String(v).includes(made())) log(['WROTE-WITHOUT', location.hash, from()]); };
  Storage.prototype.removeItem = function (k) { R.call(this, k); if (this === localStorage && k === K && made()) log(['REMOVED', location.hash, from()]); };
  addEventListener('pagehide', () => log(['leave', location.hash, has()]));
  addEventListener('hashchange', () => log(['hash', location.hash, has()]));
} catch {} })()`;

const RUNS = 24;
const failed = [];
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: WATCH });
  for (let n = 1; n <= RUNS; n += 1) {
    const id = `pr-${Date.now().toString(36)}-${n}`;
    const [width, height] = n % 2 ? [1366, 768] : [2560, 1250];
    const page = n % 4 < 2 ? 'light' : 'dark';
    await app.emulateDpr(1, width, height);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page, fade: 'on' }))}); localStorage.setItem('wrizo-theme', 'flux'); null`);
    await app.reload();
    await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
    const made = await ev(`(() => { sessionStorage.setItem('wz-made', ${J(id)}); window.wrizoCreateJournalPage({ id: ${J(id)}, text: 'INT. OFFICE - NIGHT', pageType: 'script', origin: 'journal', source: 'page', createdAt: new Date().toISOString() }); window.wrizoFlushNow(); return { stored: (localStorage.getItem('writer-studio-journal-entries') || '').includes(${J(id)}), owner: !!localStorage.getItem('wz.owner'), at: location.hash, age: Math.round(performance.now()) }; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
    await app.reload();
    const there = await until("!!document.querySelector('.script-sheet .script-el') && !document.querySelector('.wz-splash')", 'the script page', 15000);
    if (!there) {
      const why = await ev(`({ at: location.search + location.hash, stored: (localStorage.getItem('writer-studio-journal-entries') || '').includes(${J(id)}), owner: !!localStorage.getItem('wz.owner'), aside: (localStorage.getItem('wz.aside') || '').includes(${J(id)}), log: sessionStorage.getItem('wz-boots') })`);
      failed.push(n);
      console.log(`LANDED-ELSEWHERE run ${n} (${width} ${page}) made=${J(made)} ${J(why)}`);
    }
    await sleep(200);
  }
}, { label: 'zz-flux-open-probe' });
console.log(`FLUX-OPEN-PROBE ${RUNS - failed.length}/${RUNS} opened${failed.length ? '; elsewhere on runs ' + failed.join(' ') : ''}`);
console.log(failed.length === 0 ? '\nZZ-FLUX-OPEN-PROBE VERIFY: PASS (every open landed on the script)' : `\nZZ-FLUX-OPEN-PROBE VERIFY: FAIL - ${failed.length} of ${RUNS} landed elsewhere`);
process.exit(failed.length === 0 ? 0 : 1);
