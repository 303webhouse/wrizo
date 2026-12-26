// PUT IT BACK FROM THE TRASH TAB (FIX; Fable, Dec 25, 4:36: in the row's menu, for the mouse as much as for the keys - with no mouse nothing could be brought back).
//   P1  a thrown-away thing's menu on the Trash tab holds "Put It Back" and "Open the Trash"
//   P2  pressed with the mouse: it is back, and it leaves the Trash tab
//   P3  with keys alone (Enter on its menu, Enter on the line): a Page thrown away whole comes back whole, its Sections with it
//   P4  a Board comes back the same way
// Machina, Nomad, Flux at 1366. Run: node scripts/harness/fix-trash-put-back-dec25.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };

try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const click = async (sel, wait = 600) => { const hit = await js(`(() => { const e = document.querySelector(${J(sel)}); if (e) e.click(); return !!e; })()`); await sleep(wait); return hit; };
    const enter = async (wait = 700) => {
      await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r', unmodifiedText: '\r' });
      await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
      await sleep(wait);
    };
    const lines = () => js("[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].map((b) => b.textContent.trim())");
    // a thrown row carries its id on its mark
    // null where the Trash tab is not standing: a list that shut itself is not an empty Trash
    const rows = () => js("document.querySelector('[data-onelist=\"trash\"]') ? [...document.querySelectorAll('[data-onelist=\"trash\"] [data-row-more]')].map((r) => r.getAttribute('data-row-more')) : null");
    const gone = (ids) => js(`(() => { window.wrizoFlushNow && window.wrizoFlushNow(); const es = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); return ${J(ids)}.filter((id) => { const e = es.find((x) => x.id === id); return !e || !!e.deletedAt; }); })()`);
    await app.emulateDpr(1, 1366, 768);
    for (const theme of ['machina', 'nomad', 'flux']) {
      const T = `[${theme}]`;
      await app.goto('/');
      await js(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoParts === 'object' && !!window.wrizoTheme", { label: 'seams', timeout: 30000 });
      const ids = await js(`(() => { const W = window, P = W.wrizoParts; const at = '2026-04-03T00:00:00.000Z';
        const d = W.wrizoCreateDrawer('The Salt Road').id; const boat = W.wrizoCreateBinder('The Ninth Boat', 'book', d).id;
        const secs = ['Low Water', 'The Second Count'].map((n, i) => { const id = P.newPart(boat); W.wrizoPatchEntry(id, { text: n + ' words' }); P.renamePart(id, n); return id; });
        secs.forEach((id) => W.wrizoPatchEntry(id, { deletedAt: '2026-04-02T00:00:00.000Z' }));
        W.wrizoCreateJournalPage({ id: 'tp-here', text: 'The page she is on', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: null, shelved: true });
        W.wrizoCreateJournalPage({ id: 'tp-note', text: 'A note about gulls', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: null, shelved: true, deletedAt: at });
        W.wrizoCreateJournalPage({ id: 'tp-board', text: 'A board she threw away', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: null, shelved: true, pageType: 'board', boxes: [], deletedAt: '2026-04-01T12:00:00.000Z' });
        W.wrizoFlushNow(); return { secs }; })()`);
      await js(`window.wrizoTheme.set(${J(theme)}); localStorage.setItem('wrizo-mode-page-tp-here', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/tp-here'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 });
      await sleep(1200);
      await click('[data-reorg-rail] [data-category="trash"]', 1100);
      await click('[data-onelist="trash"] [data-row-more="tp-note"]', 600);
      const held = await lines();
      ok(`P1 ${T} a thrown-away thing's menu holds "Put It Back" and "Open the Trash"`, held.includes('Put It Back') && held.includes('Open the Trash'), held);
      await js("(() => { [...document.querySelectorAll('.wz-ctx .wz-ctx-item')].find((x) => x.textContent.trim() === 'Put It Back')?.click(); return null; })()"); await sleep(900);
      const r2 = await rows(), g2 = await gone(['tp-note']);
      ok(`P2 ${T} pressed with the mouse: it is back and leaves the Trash tab`, Array.isArray(r2) && !r2.includes('tp-note') && g2.length === 0, { rows: r2, gone: g2 });
      const whole = ((await rows()) ?? []).find((id) => ids.secs.includes(id));
      await js(`(() => { document.querySelector('[data-onelist="trash"] [data-row-more="${whole}"]')?.focus(); return null; })()`);
      await enter(); const up = await lines(); await enter(1000);
      const g3 = await gone(ids.secs), r3 = await rows();
      ok(`P3 ${T} with keys alone, a Page thrown away whole comes back whole`, up[0] === 'Put It Back' && g3.length === 0 && Array.isArray(r3) && !r3.some((id) => ids.secs.includes(id)), { whole, up, gone: g3, rows: r3 });
      await js("(() => { document.querySelector('[data-onelist=\"trash\"] [data-row-more=\"tp-board\"]')?.focus(); return null; })()");
      await enter(); await enter(1000);
      const g4 = await gone(['tp-board']), r4 = await rows();
      ok(`P4 ${T} a Board comes back the same way`, g4.length === 0 && Array.isArray(r4) && !r4.includes('tp-board'), { gone: g4, rows: r4 });
    }
  });
} catch (e) { count += 1; fails += 1; console.log('HARNESS ERROR ' + String((e && e.stack) || e).slice(0, 900)); }
const EXPECTED = 12;
console.log(!fails && count === EXPECTED ? `\nFIX-TRASH-PUT-BACK VERIFY: PASS (${count} checks)` : `\nFIX-TRASH-PUT-BACK VERIFY: FAIL - ${fails}/${count} failed (of ${EXPECTED})`);
process.exit(!fails && count === EXPECTED ? 0 : 1);
