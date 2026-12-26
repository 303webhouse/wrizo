// EVERY-SWITCH-TURNS-DEC26 (Fable, Dec 26): in Nomad the Page-Turn Sound switch in Settings did nothing (store/pageTurnSound.ts kept a choice for three looks of the four). A control that does nothing is never shown,
// so every switch in Settings is pressed, in all four looks:
//   EV1  Machina · EV2 Arbor · EV3 Flux · EV4 Nomad: each turns at one press and turns back at the next, by a real pointer
//   EV5  Page-Turn Sound is kept: on in Nomad, it is still on after a reload, and Machina's own choice is not touched
// (Leave me out of the totals asks the server first, so it is let go here: its own check has it.)
// Run: node scripts/harness/every-switch-turns-dec26.mjs   (from apps/desktop, built)
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${got === undefined ? '' : `  ${J(got)?.slice(0, 1000)}`}`); };
const LET_GO = /totals/i;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (e, label, timeout = 15000) => { try { await app.waitFor(e, { label, timeout }); return true; } catch { return false; } };
    const ALL = "[...document.querySelectorAll('.wz-cascade-panel [role=\"switch\"]')]", name = "(e) => (e.getAttribute('aria-label') || e.textContent).replace(/\\s+/g, ' ').trim()";
    const read = (n) => ev(`(() => { const e = ${ALL}.find((x) => (${name})(x) === ${J(n)}); return e ? e.getAttribute('aria-checked') : null; })()`);
    const press = async (n) => {
      const at = await ev(`(() => { const e = ${ALL}.find((x) => (${name})(x) === ${J(n)}); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
      if (!at) return false; await sleep(120); await app.mouseMove(at[0], at[1]); await app.mouseDown(at[0], at[1]); await app.mouseUp(at[0], at[1]); return true;
    };
    const settings = async () => { await ev("document.querySelector('[data-reorg-rail] [data-category=\"settings\"]')?.click(); null"); await soft(`${ALL}.length > 5`, 'Settings', 8000); await ev("[...document.querySelectorAll('.wz-cascade-panel [aria-expanded=\"false\"]')].forEach((b) => b.click()); null"); await sleep(600); };
    const open = async (look) => {
      await ev(`window.wrizoTheme.set(${J(look)}); history.replaceState(null, '', '/?reorg=1&plans=1#/page/ev-1'); null`); await app.reload();
      await soft("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", `the Page in ${look}`, 25000); await sleep(900); await settings();
    };
    await app.emulateDpr(1, 1920, 970);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-first-run-done', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '9'); localStorage.setItem('wrizo-nomad-tour-seen', '1'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-mode-page-ev-1', 'drafting'); null");
    await app.reload(); await soft("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 30000);
    await ev("window.wrizoCreateJournalPage({ id: 'ev-1', text: 'The tide was late.', pageType: 'manuscript', origin: 'loose', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' }); window.wrizoFlushNow(); null"); await sleep(2600);

    for (const [i, look] of ['machina', 'plateau', 'flux', 'nomad'].entries()) {
      await open(look);
      const names = (await ev(`${ALL}.map(${name})`)).filter((n) => !LET_GO.test(n)), stuck = [];
      for (const n of names) {
        const was = await read(n), other = was === 'true' ? 'false' : 'true';
        for (const want of [other, was]) { await press(n); let got = null; for (let k = 0; k < 12 && got !== want; k += 1) { await sleep(100); got = await read(n); } if (got !== want) { stuck.push([n, was, want, got]); break; } }
      }
      ok(`EV${i + 1} ${({ machina: 'Machina', plateau: 'Arbor', flux: 'Flux', nomad: 'Nomad' })[look]}: every switch in Settings turns and turns back`, names.length >= 12 && !stuck.length, { switches: names.length, stuck });
    }
    const SOUND = 'Page-Turn Sound', before = await ev("window.wrizoTurnSound.get('machina')");
    await press(SOUND); await sleep(400); const on = await read(SOUND); await open('nomad'); const still = await read(SOUND), machina = await ev("window.wrizoTurnSound.get('machina')");
    ok('EV5 Page-Turn Sound is kept in Nomad over a reload, and Machina\'s own choice stays', on === 'true' && still === 'true' && machina === before, { on, still, machina, before });
  }, { label: 'every-switch-turns-dec26' });
} catch (e) { ok('the run held', false, String(e).slice(0, 300)); }
console.log(`\nEVERY-SWITCH-TURNS-DEC26 VERIFY: ${fails ? `FAIL - ${fails}/${count} failed` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
