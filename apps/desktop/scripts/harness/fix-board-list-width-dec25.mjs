// ON A BOARD THE LIST IS AS WIDE AS ELSEWHERE (FIX; PRESETS-B's walk, 9; Fable, Dec 25, 5:31).
//   W1  at 2560 the list opened on a Board is as wide as the list opened on a Page (within a pixel)
// Machina, Arbor, Flux, Nomad. Run: node scripts/harness/fix-board-list-width-dec25.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'seams', timeout: 30000 });
    await js("window.wrizoCreateJournalPage({ id: 'bw-page', text: 'A page.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: null, shelved: true }); window.wrizoCreateJournalPage({ id: 'bw-board', text: 'Her board', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: null, shelved: true, pageType: 'board', boxes: [{ id: 'c1', kind: 'text', x: 60, y: 60, w: 200, h: 120, z: 1, text: 'A card' }] }); window.wrizoFlushNow(); null");
    const read = () => js("(() => { const p = document.querySelector('.wz-cascade-panel:not([data-leaving]) [data-onelist]')?.closest('.wz-cascade-panel'); if (!p) return null; const r = p.getBoundingClientRect(); const cs = getComputedStyle(p); return { w: Math.round(r.width), max: cs.maxWidth, room: getComputedStyle(p.parentElement).getPropertyValue('--wz-rail-room') || null, stage: String(document.querySelector('.desk-frame-stage')?.className).slice(0, 90) }; })()");
    for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
      const got = {};
      for (const id of ['bw-page', 'bw-board']) {
        await js(`window.wrizoTheme.set(${J(theme)}); localStorage.setItem('wrizo-mode-page-bw-page', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
        await app.reload();
        await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.desk-frame-stage')", { label: id, timeout: 25000 });
        await sleep(1600);
        await js("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(1500);
        got[id] = await read();
      }
      ok(`W1 [${theme}] at 2560 the list on a Board is as wide as on a Page`, !!got['bw-page'] && !!got['bw-board'] && Math.abs(got['bw-page'].w - got['bw-board'].w) <= 1, got);
    }
  });
} catch (e) { count += 1; fails += 1; console.log('HARNESS ERROR ' + String((e && e.stack) || e).slice(0, 900)); }
const EXPECTED = 4;
console.log(!fails && count === EXPECTED ? `\nFIX-BOARD-LIST-WIDTH VERIFY: PASS (${count} checks)` : `\nFIX-BOARD-LIST-WIDTH VERIFY: FAIL - ${fails}/${count} failed (of ${EXPECTED})`);
process.exit(!fails && count === EXPECTED ? 0 : 1);
