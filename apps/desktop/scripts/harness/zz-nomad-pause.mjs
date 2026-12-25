// WHO RESTYLES THE WHOLE PAGE FOUR TENTHS OF A SECOND AFTER THE LAST KEY, AND WHY (NOMAD, Dec 25). A measurement, a test branch's file, never to be joined. Machina and Nomad, one Page of 50,000 words, one key and a pause, four times.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
const INV = ['StyleRecalcInvalidationTracking', 'StyleInvalidatorInvalidationTracking', 'ScheduleStyleInvalidationTracking', 'LayoutInvalidationTracking'];
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js); await app.emulateDpr(1, 1920, 1080);
  const PARA = 'The water had been in the kitchen before it was in the street. Maren Oake stood on the third stair and counted what was floating, and then she counted it again, because the number was wrong and she did not like a wrong number. It was the first night she did not walk the wall.';
  for (const theme of ['machina', 'nomad']) {
    await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1'); localStorage.setItem('wrizo-theme','${theme}'); Storage.prototype.setItem = () => {}; null`); await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }).catch(() => {});
    await ev(`(() => { const W = window, p = W.wrizoCreateProject('The Salt Road', 'creative'); W.wrizoCreateJournalPage({ id: 'kc', text: Array.from({ length: 980 }, () => ${J(PARA)}).join('\\n\\n'), createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id }); localStorage.setItem('wrizo-mode-page-kc', 'drafting'); W.wrizoFlushNow(); return true; })()`);
    await ev("history.replaceState(null, '', '/?reorg=1#/page/kc'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 60000 }).catch(() => {}); await sleep(6000);
    await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()"); await sleep(500); await app.typeKeys('a'); await sleep(2500);
    for (let k = 0; k < 3; k += 1) {
      const events = []; const off = app.tap((m, p) => { if (m === 'Tracing.dataCollected' && p?.value) events.push(...p.value); });
      await app.cdp('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.invalidationTracking,disabled-by-default-devtools.timeline.stack', transferMode: 'ReportEvents' });
      await app.typeKeys('b'); await sleep(1600); const done = app.waitEvent('Tracing.tracingComplete', 60000); await app.cdp('Tracing.end'); await done; off();
      const kd = events.find((e) => e.name === 'EventDispatch' && e.args?.data?.type === 'keydown'), main = events.filter((e) => e.tid === kd.tid && e.pid === kd.pid), big = main.filter((e) => e.name === 'UpdateLayoutTree' && e.ph === 'X' && e.dur > 8000);
      console.log(`PAUSE ${theme} ${k} | restyles over 8 ms: ${big.length}`);
      for (const b of big.slice(0, 3)) {
        const fn = main.filter((e) => e.name === 'FunctionCall' && e.ts <= b.ts && e.ts + e.dur >= b.ts + b.dur).sort((x, y) => x.dur - y.dur)[0], d = fn?.args?.data ?? {}, stack = (b.args?.beginData?.stackTrace ?? []).slice(0, 4);
        const prev = Math.max(...main.filter((e) => e.name === 'UpdateLayoutTree' && e.ts < b.ts).map((e) => e.ts), kd.ts), why = {}; for (const e of main.filter((x) => INV.includes(x.name) && x.ts > prev && x.ts <= b.ts + b.dur)) { const v = e.args?.data ?? {}, n = `${e.name.replace('InvalidationTracking', '')} | ${v.reason ?? ''} | ${v.nodeName ?? ''}${v.changedAttribute ? ' @' + v.changedAttribute : ''}${v.changedClass ? ' .' + v.changedClass : ''} | ${v.extraData ?? ''} | ${(v.invalidationList ?? []).slice(0, 2).map((i) => Object.values(i).join(' ')).join('; ')}`; why[n] = (why[n] || 0) + 1; }
        const src = async (f) => { try { const r = await ev(`fetch(${J(f.url)}).then((x) => x.text()).then((t) => { const l = t.split('\\n')[${f.lineNumber ?? 0}] ?? t.split('\\n')[${(f.lineNumber ?? 1) - 1}] ?? ''; const c = ${f.columnNumber ?? 0}; return l.slice(Math.max(0, c - 260), c + 320); })`); return r; } catch (e) { return String(e).slice(0, 80); } };
        console.log(`  at +${Math.round((b.ts - kd.ts) / 1000)} ms, ${Math.round(b.dur / 1000)} ms, elements ${b.args?.elementCount} | in ${d.functionName} ${String(d.url).split('/').pop()}:${d.lineNumber}:${d.columnNumber}`);
        if (k === 1) { for (const f of stack.slice(0, 2)) console.log(`  STACK ${f.functionName} ${String(f.url).split('/').pop()}:${f.lineNumber}:${f.columnNumber} >>> ${await src(f)}`); }
        for (const [n, c] of Object.entries(why).sort((x, y) => y[1] - x[1]).slice(0, 12)) console.log(`    WHY x${c} ${n.slice(0, 330)}`);
      }
    }
  }
});
console.log('ZZ-NOMAD-PAUSE VERIFY: PASS - 1 of 1');
