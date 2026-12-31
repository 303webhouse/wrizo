// A FINGER'S FIRST TAP ON A FADED MENU (MOBILE-B; Fable, Dec 26, 5:21 am, from INK's walk). After she has typed, the menus are faded. A finger has no way to point first, so on a touch screen one tap does what
// it says, faded or not: a mode on the top row, Projects on the rail, the left and right tabs, Find, on a tablet lying and upright; the gear on a phone. With a mouse nothing changes (Nick, Dec 18).
// Run (from apps/desktop, after build:web): node scripts/harness/faded-tap-dec26.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const EXPECTED = 9;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 500)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const seed = async () => {
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','machina'); null");
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
      await ev("(() => { window.wrizoCreateJournalPage({ id: 's1', text: 'The log of the keeper\\nNight one. Forty ships went out past the light.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page', pageType: 'manuscript' }); localStorage.setItem('wrizo-mode-page-s1', 'drafting'); window.wrizoFlushNow(); return null; })()");
    };
    const touchOn = async (on) => { await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: on, maxTouchPoints: on ? 5 : 1 }); };
    const open = async (w, h) => {
      await app.emulateDpr(1, w, h);
      await ev("location.hash = '#/'; null"); await sleep(500);
      await ev("location.hash = '#/page/s1'; null");
      await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 30000);
      await sleep(1500);
    };
    const at = (sel) => ev(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find((x) => x.getBoundingClientRect().width > 2); if (!e) return null; const r = e.getBoundingClientRect(); let o = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity); return { x: r.left + Math.min(r.width / 2, 40), y: r.top + r.height / 2, seen: Math.round(o * 100) / 100, takes: getComputedStyle(e).pointerEvents }; })()`);
    // she writes: a few keys into her line, and the menus go
    const write = async () => {
      await ev("(() => { const e = document.querySelector('.forward-only-editor'); if (!e) return; e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); })()");
      await app.typeKeys(' and on');
      await sleep(3400);
    };
    const tap = async (p) => { await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] }); await sleep(60); await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(1100); };
    const esc = async () => { for (let i = 0; i < 2; i += 1) { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape' }); await sleep(400); } };

    // a tap on a faded control does what the same tap does when nothing has faded: both are done, one after the other, and their outcomes set side by side
    const one = async (label, w, h, sel, state) => {
      await seed(); await open(w, h);
      const lit = await at(sel); if (lit) await tap(lit);
      const want = await ev(state);
      await seed(); await open(w, h);
      const rest = await ev(state);
      await write();
      const faded = await at(sel); if (faded) await tap(faded);
      const got = await ev(state);
      ok(label, !!lit && !!faded && faded.seen < 0.3 && JSON.stringify(want) !== JSON.stringify(rest) && JSON.stringify(got) === JSON.stringify(want), { rest, want, got, faded });
      await esc();
    };
    const MODE = "document.querySelector('.reorg-top .desk-mode-tab[aria-selected=\"true\"]')?.getAttribute('data-mode-key') || null";
    const LIST = "!!document.querySelector('.wz-cascade-panel:not([data-visible=\"false\"])')";
    const SIDE = (side, panel) => `(() => { const e = document.querySelector('.wz-pgedge--${side}'); const t = e && e.querySelector('.wz-drawer-tab'); return { open: !!document.querySelector('${panel}'), icons: !!e && e.getAttribute('data-out') === 'true' && !!t && getComputedStyle(e).opacity !== '0' }; })()`;
    const LEFT = SIDE('left', '.wz-sliver[data-open="true"]'), RIGHT = SIDE('right', '.wz-tutor-panel[data-open="true"]');
    const FIND = "!!document.querySelector('.wz-find')";
    const REVISE = '.reorg-top .desk-mode-tab[data-mode-key="revise"]';
    const PROJECTS = '.desk-frame-strip button[aria-label*="roject" i], .desk-frame-strip [title*="roject" i], .desk-frame-strip button:nth-of-type(2)';

    await app.emulateDpr(1, 1180, 820);
    await app.goto('/');
    await touchOn(true);
    await one('T1 a tablet, lying: one tap on a faded mode does what it does unfaded', 1180, 820, REVISE, MODE);
    await one('T2 the same for Projects on the rail', 1180, 820, PROJECTS, LIST);
    await one('T3 the same for the left handle', 1180, 820, '.wz-sliver-grip', LEFT);
    await one('T4 the same for the right handle', 1180, 820, '.wz-tutor-grip', RIGHT);
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it). The old line, verbatim:
    //> await one('T5 the same for Find', 1180, 820, '.reorg-top-search', FIND);
    // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
    //> await one('T5 the same for Find', 1180, 820, '[data-rail-search]', FIND);
    await one('T5 the same for the three dots', 1180, 820, '.wz-rail-more', "!!document.querySelector('[data-rail-more-menu]')");
    await one('T6 a tablet upright: a faded mode', 820, 1180, REVISE, MODE);
    await one('T7 upright: the left handle', 820, 1180, '.wz-sliver-grip', LEFT);
    await one('P1 a phone: the faded gear', 390, 844, '.mode-gear', "!!document.querySelector('.mode-gear-wrap .mode-settings')");

    // with a mouse nothing changes
    await touchOn(false);
    await seed();
    await open(1366, 768);
    await write();
    const m = await at('.reorg-top .desk-mode-tab[data-mode-key="revise"]');
    ok('M1 with a mouse a faded mode still takes no press until the mouse has moved (as before)', !!m && m.seen < 0.3 && m.takes === 'none', m);
  });
} catch (e) { console.log('ERROR ' + (e?.stack || e)); fails += 1; }
console.log(`\nFADED-TAP-DEC26 VERIFY: ${fails === 0 && count === EXPECTED ? 'PASS' : 'FAIL'} (${count - fails}/${EXPECTED})`);
process.exit(fails === 0 && count === EXPECTED ? 0 : 1);
