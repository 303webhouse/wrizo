// THE BACK MENU STAYS ON A PAGE (Fable, Dec 25, from the menu review: it shut at her first key and never came back). It fades with the rest while she types and is there again when she moves, as the Front menu does.
//   BS1  open on a tab, she types a word: the menu is still open, on the same tab, and faded with the rest
//   BS2  the pointer moves: it is back whole, and its tab answers a press
//   BS3  Esc in her words shuts it, and typing does not open it again
//   In Machina, Arbor and Flux. Run (from apps/desktop): node scripts/harness/back-stays-dec25.mjs
import { withHarness } from '../runtime-verify.mjs';
import { menuAt } from '../menu-at.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${JSON.stringify(detail).slice(0, 500)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const press = async (sel) => {
    const at = await ev(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find((x) => x.getClientRects().length); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    if (!at) return false;
    for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: type === 'mouseMoved' ? 0 : 1 });
    await sleep(350);
    return true;
  };
  const type = async (words) => { for (const c of words) { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: c, text: c }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: c }); await sleep(60); } };
  const state = () => ev(`(() => { const p = document.querySelector('.wz-tutor-panel'); return p && { open: p.getAttribute('data-open'), opacity: Number(getComputedStyle(p).opacity), tab: p.getAttribute('data-back-tab') || document.querySelector('[id^="wz-tutor-tab-"][aria-selected="true"]')?.id || null, words: document.querySelector('.forward-only-editor')?.textContent.slice(-8) }; })()`);
  await app.emulateDpr(1, 2560, 1250);
  for (const [theme, name] of [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux']]) {
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); localStorage.setItem('wrizo-mode-page-bs-1','drafting')`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoFlushNow === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoCreateJournalPage({ id: 'bs-1', text: 'The water had been in the kitchen.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); history.replaceState(null, '', '/?reorg=1#/page/bs-1')`);   // the redesign, as the site has it
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 20000 });
    await sleep(1200);
    // PARKED, NOT DELETED (NOMAD, Dec 25: the Edge; a press on the open tab's own icon shuts its menu, and the right side starts on Plan. scripts/menu-at.mjs opens it as a hand does), verbatim:
    //> if ((await state())?.open !== 'true') await press('.wz-tutor-grip');
    //> await sleep(500);
    //> await press('#wz-tutor-tab-plan');
    await menuAt(app, 'right', 'plan');
    const before = await state();
    await press('.forward-only-editor');
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'End', code: 'End', windowsVirtualKeyCode: 35 });
    await type(' It rose');
    const typed = await state();
    let faded = typed;
    for (let i = 0; i < 20 && faded.opacity > 0.1; i += 1) { await type('.'); await sleep(120); faded = await state(); }
    ok(`BS1 [${name}] she types and the menu is still open, on its tab, faded with the rest`, before?.tab === 'plan' && before?.open === 'true' && typed.open === 'true' && faded.open === 'true' && faded.tab === before.tab && faded.opacity <= 0.1, { before, typed, faded });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1200, y: 700, button: 'none' });
    await sleep(120);
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1240, y: 760, button: 'none' });
    let back = await state();
    for (let i = 0; i < 30 && back.opacity < 0.99; i += 1) { await sleep(200); back = await state(); }
    const other = await press('#wz-tutor-tab-tutor');
    const answered = await state();
    ok(`BS2 [${name}] the pointer moves: the menu is back whole, on its tab, and another tab answers a press`, back.open === 'true' && back.opacity >= 0.99 && back.tab === before.tab && other && answered.tab !== before.tab, { back, other, answered });
    await press('.forward-only-editor');
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await sleep(500);
    const shut = await state();
    await type('ab');
    await sleep(300);
    const after = await state();
    ok(`BS3 [${name}] Esc in her words shuts it, and typing does not open it again`, shut.open === 'false' && after.open === 'false', { shut, after });
  }
});
const failed = checks.filter((p) => !p).length;
console.log(`BACK-STAYS-DEC25 VERIFY: ${failed ? `FAIL (${failed} of ${checks.length})` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
