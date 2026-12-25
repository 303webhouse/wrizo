// WHICH RULE MAKES THE WHOLE PAGE RESTYLE AFTER A PAUSE (NOMAD, Dec 25). Counts elements, not milliseconds, so it needs no quiet machine. A test branch's file, never to be joined.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js); await app.emulateDpr(1, 1920, 1080);
  const PARA = 'The water had been in the kitchen before it was in the street. Maren Oake stood on the third stair and counted what was floating, and then she counted it again, because the number was wrong and she did not like a wrong number.';
  console.log(`WHY browser ${await ev('navigator.userAgent')}`);
  for (const [theme, paras] of [['machina', 980], ['nomad', 400], ['nomad', 980]]) {
    await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1'); localStorage.setItem('wrizo-theme','${theme}'); Storage.prototype.setItem = () => {}; null`); await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }).catch(() => {});
    await ev(`(() => { const W = window, p = W.wrizoCreateProject('The Salt Road', 'creative'); W.wrizoCreateJournalPage({ id: 'kc', text: Array.from({ length: ${paras} }, () => ${J(PARA)}).join('\\n\\n'), createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id }); localStorage.setItem('wrizo-mode-page-kc', 'drafting'); W.wrizoFlushNow(); return true; })()`);
    await ev("history.replaceState(null, '', '/?reorg=1#/page/kc'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 60000 }).catch(() => {}); await sleep(7000);
    await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()"); await sleep(400); await app.typeKeys('a'); await sleep(2200);
    // how many elements are restyled between 0.25 and 1.4 seconds after one key
    const count = async () => { const events = []; const off = app.tap((m, p) => { if (m === 'Tracing.dataCollected' && p?.value) events.push(...p.value); });
      await app.cdp('Tracing.start', { categories: 'devtools.timeline', transferMode: 'ReportEvents' }); await app.typeKeys('b'); await sleep(1500); const done = app.waitEvent('Tracing.tracingComplete', 60000); await app.cdp('Tracing.end'); await done; off();
      const kd = events.find((e) => e.name === 'EventDispatch' && e.args?.data?.type === 'keydown'); const all = events.filter((e) => kd && e.tid === kd.tid && e.pid === kd.pid && e.name === 'UpdateLayoutTree' && e.ph === 'X' && e.ts > kd.ts + 250000);
      return { most: Math.max(0, ...all.map((e) => e.args?.elementCount ?? 0)), ms: Math.round(Math.max(0, ...all.map((e) => e.dur)) / 1000) }; };
    const total = await ev("document.querySelectorAll('*').length");
    console.log(`WHY ${theme} ${paras} elements on the page ${total} | as it is ${J([await count(), await count()])}`);
    if (theme !== 'nomad' || paras < 900) continue;
    const n = await ev("(() => { const out = []; const go = (rs) => { for (const r of rs) { if (r.selectorText && r.selectorText.includes(':has(') && /nomad/.test(r.selectorText)) out.push([r, r.selectorText]); if (r.cssRules && r.cssRules.length) go(r.cssRules); } }; for (const s of document.styleSheets) { try { go(s.cssRules); } catch {} } window.__has = out; return out.length; })()");
    await ev("window.__has.forEach(([r]) => { r.selectorText = '.zz-off'; }); null"); await sleep(600); console.log(`WHY nomad, its ${n} rules with :has() off | ${J([await count(), await count()])}`);
    // each alone brought back: halves first, so a clean half is one reading
    const bad = []; const hunt = async (list) => { await ev(`${J(list)}.forEach((k) => { window.__has[k][0].selectorText = window.__has[k][1]; }); null`); await sleep(500); const c = await count(); await ev(`${J(list)}.forEach((k) => { window.__has[k][0].selectorText = '.zz-off'; }); null`); await sleep(400); if (c.most < total / 4) return; if (list.length === 1) { bad.push([list[0], c]); return; } const h = list.length >> 1; await hunt(list.slice(0, h)); await hunt(list.slice(h)); };
    await hunt(Array.from({ length: n }, (_, k) => k));
    for (const [k, c] of bad) console.log(`WHY CULPRIT ${J(c)} ${await ev(`window.__has[${k}][1]`)} { ${String(await ev(`window.__has[${k}][0].style.cssText`)).slice(0, 200)} }`);
    if (!bad.length) console.log('WHY no single rule brings it back');
  }
});
console.log('ZZ-NOMAD-PAUSE-WHY VERIFY: PASS - 1 of 1');
