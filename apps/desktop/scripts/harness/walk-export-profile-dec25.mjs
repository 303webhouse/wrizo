// EXPORT's walk found the export window freezing for 16 seconds in a Project of 300 Pages. This times the opening at 75, 150 and 300 Pages and prints where the time goes
// (the browser's own profiler, read back against the built script). A diagnostic, not a check.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1', WS_ACCOUNT_FOLD: '1', WS_FLOURISH: '1', WS_KEEP_BOOK: '1', WS_LANDING: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PARA = 'A keeper trimmed the wick every four hours and wrote in the log what the weather did and which boats came home, and on the nights when none did she wrote that too. ';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const cdp = async (m, p) => { const r = await app.cdp(m, p); return r && r.result !== undefined && r.id !== undefined ? r.result : r; };
  const until = async (cond, ms = 90000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await ev(cond)) return Date.now() - t; await sleep(30); } return -1; };
  await app.emulateDpr(1, 1366, 768);
  await cdp('Debugger.enable', {});
  for (const n of [75, 150, 300]) {
    await app.goto('/journal');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
    await ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Keeper'), p = W.wrizoCreateBinder('Three Hundred Nights', 'thesis', d.id, 'academic');
      for (let i = 0; i < ${n}; i += 1) W.wrizoCreateJournalPage({ id: 'night-' + i, text: 'Night ' + (i + 1) + '\\n' + ${J(PARA)}, origin: 'project', source: 'page', projectId: p.id, orderIndex: i, createdAt: '2026-04-04T00:00:00.000Z' });
      W.wrizoFlushNow(); return true; })()`);
    await ev("location.hash = '#/page/night-0'; null");
    await until("!!document.querySelector('.forward-only-editor') && (document.querySelector('.forward-only-editor').innerText || '').includes('Night 1')");
    await sleep(3000);
    await cdp('Profiler.enable', {});
    await cdp('Profiler.setSamplingInterval', { interval: 1000 });
    await cdp('Profiler.start', {});
    const t0 = Date.now();
    await app.keyCombo('e', { shift: true });
    await until("!!document.querySelector('[data-export-window]')");
    const shown = Date.now() - t0;
    await sleep(1500);
    const stopped = await cdp('Profiler.stop', {});
    const profile = stopped.profile ?? stopped.result?.profile;
    console.log(`\n===== ${n} Pages: the window shown in ${shown} ms; ${profile.samples.length} samples =====`);
    const byId = new Map(profile.nodes.map((x) => [x.id, x])), parent = new Map();
    for (const x of profile.nodes) for (const c of x.children ?? []) parent.set(c, x.id);
    const self = new Map();
    profile.samples.forEach((s, i) => { self.set(s, (self.get(s) ?? 0) + (profile.timeDeltas[i] ?? 0)); });
    const key = (f) => `${f.scriptId}:${f.lineNumber}:${f.columnNumber}:${f.functionName}`;
    const selfBy = new Map(), inclBy = new Map(), frame = new Map();
    for (const [id, us] of self) {
      const seen = new Set();
      for (let at = id; at !== undefined; at = parent.get(at)) {
        const f = byId.get(at).callFrame, k = key(f);
        frame.set(k, f);
        if (at === id) selfBy.set(k, (selfBy.get(k) ?? 0) + us);
        if (!seen.has(k)) { inclBy.set(k, (inclBy.get(k) ?? 0) + us); seen.add(k); }
      }
    }
    const sources = new Map();
    const snippet = async (f) => {
      if (!f.url && !f.scriptId) return '';
      if (!sources.has(f.scriptId)) { try { const r = await cdp('Debugger.getScriptSource', { scriptId: f.scriptId }); sources.set(f.scriptId, (r.scriptSource ?? r.result?.scriptSource ?? '').split('\n')); } catch { sources.set(f.scriptId, []); } }
      const line = sources.get(f.scriptId)[f.lineNumber] ?? '';
      return line.slice(Math.max(0, f.columnNumber - 10), f.columnNumber + 190);
    };
    const top = (m, k) => [...m].sort((a, b) => b[1] - a[1]).slice(0, k);
    console.log('--- own time');
    for (const [k, us] of top(selfBy, 14)) { const f = frame.get(k); console.log(`${Math.round(us / 1000)} ms  ${f.functionName || '(anon)'} ${f.url.split('/').pop()}:${f.lineNumber}:${f.columnNumber}  ${await snippet(f)}`); }
    console.log('--- with what it calls (the app\'s own script)');
    for (const [k, us] of top(new Map([...inclBy].filter(([k]) => /assets|index|\.js/.test(frame.get(k).url))), 40)) { const f = frame.get(k); console.log(`${Math.round(us / 1000)} ms  ${f.functionName || '(anon)'} ${f.url.split('/').pop()}:${f.lineNumber}:${f.columnNumber}  ${(await snippet(f)).slice(0, 150)}`); }
    await app.key('Escape'); await sleep(600);
  }
}, { label: 'walk-export-profile' });
console.log('WALK-EXPORT-PROFILE-DEC25 VERIFY: PASS (profiled)');
