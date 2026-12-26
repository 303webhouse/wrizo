// DOWN FROM FIND INTO WHAT IT FOUND (FIX; Fable, Dec 25, 4:36: "Down goes from Find into what it found, Up from the first back to Find, Enter opens the one she is on, as in Find or Do").
//   F1  Down from Find puts the keyboard on the first row found; Down again on the second
//   F2  Up walks back, and from the first row into Find, its words still there
//   F3  Enter opens the row she is on (the second), not the first
// Machina, Nomad, Flux at 1366. Run: node scripts/harness/fix-find-arrows-dec25.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };

try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const key = async (k) => {
      if (k === 'Enter') { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r', unmodifiedText: '\r' }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }); } else await app.key(k);
      await sleep(400);
    };
    const on = () => js("(() => { const a = document.activeElement; if (a?.matches?.('[data-one-find]')) return { find: a.value }; const li = a?.closest?.('.wz-one-found li'); return li ? { row: li.getAttribute('data-entry-id') } : { other: String(a?.className).slice(0, 30) }; })()");
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'seams', timeout: 30000 });
    await js(`(() => { const W = window; W.wrizoCreateJournalPage({ id: 'fa-here', text: 'The page she is on', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: null, shelved: true });
      ['one', 'two', 'three'].forEach((n, i) => W.wrizoCreateJournalPage({ id: 'fa-' + n, text: 'Gull ' + n, createdAt: '2026-04-0' + (2 + i) + 'T00:00:00.000Z', source: 'page', origin: null, shelved: true, pageType: 'board', boxes: [] })); W.wrizoFlushNow(); return null; })()`);
    for (const theme of ['machina', 'nomad', 'flux']) {
      const T = `[${theme}]`;
      await js(`window.wrizoTheme.set(${J(theme)}); localStorage.setItem('wrizo-mode-page-fa-here', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/fa-here'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 });
      await sleep(1200);
      await js("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(1000);
      await js("document.querySelector('[data-onelist] [data-one-find]')?.focus(); null");
      await app.setText('gull', '[data-onelist] [data-one-find]'); await sleep(800);
      const ids = await js("[...document.querySelectorAll('.wz-one-found li[data-entry-id]')].map((li) => li.getAttribute('data-entry-id'))");
      await key('ArrowDown'); const d1 = await on(); await key('ArrowDown'); const d2 = await on();
      ok(`F1 ${T} Down from Find puts the keyboard on the first found; Down again on the second`, ids.length >= 3 && d1.row === ids[0] && d2.row === ids[1], { ids, d1, d2 });
      await key('ArrowUp'); const u1 = await on(); await key('ArrowUp'); const u2 = await on();
      ok(`F2 ${T} Up walks back, and from the first into Find, its words still there`, u1.row === ids[0] && u2.find === 'gull', { u1, u2 });
      await key('ArrowDown'); await key('ArrowDown'); await key('Enter'); await sleep(900);
      const hash = await js('location.hash');
      ok(`F3 ${T} Enter opens the one she is on, the second`, hash === `#/page/${ids[1]}`, { hash, ids });
    }
  });
} catch (e) { count += 1; fails += 1; console.log('HARNESS ERROR ' + String((e && e.stack) || e).slice(0, 900)); }
const EXPECTED = 9;
console.log(!fails && count === EXPECTED ? `\nFIX-FIND-ARROWS VERIFY: PASS (${count} checks)` : `\nFIX-FIND-ARROWS VERIFY: FAIL - ${fails}/${count} failed (of ${EXPECTED})`);
process.exit(!fails && count === EXPECTED ? 0 : 1);
