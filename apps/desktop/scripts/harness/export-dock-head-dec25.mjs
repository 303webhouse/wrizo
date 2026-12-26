// A DOCKED CARD'S "UNDOCK" CAN BE PRESSED (EXPORT, found on Fable's walk, Dec 25: a student pressed + in Sources and the new card stood beside her Page
// with "Undock" half hidden under the menu's × handle. A press there undocked all the same, through the handle; the word read as struck out).
//   DH1  the card stands beside her Page, and its Undock is its own to press: its middle and both its ends are not under the handle or anything else
//   DH2  pressed, she has her Sources list back and the menu is still open
// the looks as they are released are set before the harness is read
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const at = (sel) => ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getClientRects().length); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    const press = async (sel, wait = 800) => { let p = null; for (let i = 0; i < 25 && !p; i += 1) { p = await at(sel); if (!p) await sleep(200); } if (!p) return false; await app.mouseMove(p.x, p.y); await sleep(300); p = (await at(sel)) || p; await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };

    for (const [look, w, h] of [['machina', 1366, 768], ['plateau', 1366, 768], ['plateau', 2560, 1250]]) {
      const tag = `[${look} ${w}]`;
      try {
        await app.emulateDpr(1, w, h);
        await app.goto('/journal');
        await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); null");
        await app.reload();
        await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoDocSettings", { label: 'the seams', timeout: 30000 });
        await ev("window.wrizoCreateJournalPage({ id: 'dh', source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z', text: 'A new paper.' }); window.wrizoDocSettings.set('dh', { menuType: 'paper' }); window.wrizoFlushNow(); null");
        await ev(`window.wrizoTheme?.set(${J(look)}); window.machina2Clock?.('23:00'); localStorage.setItem('wrizo-mode-page-dh', 'drafting'); location.hash = '#/page/dh'; null`);
        await app.reload();
        await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip') && !document.querySelector('.wz-splash')", { label: 'the Page', timeout: 30000 });
        await sleep(900);
        // the way there is not the thing under test: the menu and its Sources tab are pressed from the page, as cite-button-dec23 does
        if (!(await ev("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await ev("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(900); }
        await ev("document.getElementById('wz-tutor-tab-links')?.click(); null"); await sleep(900);
        const there = await ev("({ look: document.documentElement.getAttribute('data-theme'), open: document.querySelector('.wz-tutor-panel')?.getAttribute('data-open'), plus: !!document.querySelector('[data-cite-new]'), tabs: [...document.querySelectorAll('[id^=wz-tutor-tab-]')].map((t) => t.id.slice(13) + ':' + t.getAttribute('aria-selected')) })");
        await press('[data-cite-new]', 1600);
        const seen = await ev(`(() => {
          const b = [...document.querySelectorAll('.wz-link-dock-close')].find((x) => x.getClientRects().length); if (!b) return null;
          const r = b.getBoundingClientRect(); const y = r.top + r.height / 2;
          const who = (x) => { const e = document.elementFromPoint(x, y); return e === b || b.contains(e) ? 'itself' : e ? e.tagName + '.' + (e.getAttribute('class') || '') : null; };
          return { words: b.textContent.trim(), left: who(r.left + 2), mid: who(r.left + r.width / 2), right: who(r.right - 2), at: { x: r.left + r.width / 2, y } };
        })()`);
        ok(`${tag} DH1 the card stands beside her Page and its Undock is its own to press`, !!seen && seen.left === 'itself' && seen.mid === 'itself' && seen.right === 'itself', seen || there);
        if (seen) { await app.mouseMove(seen.at.x, seen.at.y); await sleep(300); await app.mouseDown(seen.at.x, seen.at.y); await app.mouseUp(seen.at.x, seen.at.y); await sleep(900); }
        const back = await ev("({ list: !!document.querySelector('[data-cite-sources]'), open: document.querySelector('.wz-tutor-panel')?.getAttribute('data-open'), dock: !!document.querySelector('.wz-link-dock') })");
        ok(`${tag} DH2 pressed, she has her Sources list back and the menu is still open`, !!seen && back.list && back.open === 'true' && !back.dock, back);
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
  }, { label: 'export-dock-head-dec25' });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`EXPORT-DOCK-HEAD-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
