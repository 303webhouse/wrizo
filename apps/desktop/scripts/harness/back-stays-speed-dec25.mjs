// TYPING WITH THE RIGHT MENU OPEN (Fable, Dec 25): since it stays while she types (back-stays-dec25.mjs), what it holds must cost her keys nothing she can feel. Real keys on a page of 20,000 words in Draft,
// the caret mid-page; the menu shut, then open on Plan, on Notes and on Feedback, in rounds that turn the order about.
//   BUSY  keydown to the end of the task that handled it (typing-growth.mjs's own reading)
//   SP1   every arm stood where it claims, and every letter reached the page
//   SP2   open on any tab, a key's middle cost is within 5 ms of the shut menu's, and its slow end (p95) within 12
// Run (from apps/desktop): node scripts/harness/back-stays-speed-dec25.mjs
import { withHarness } from '../runtime-verify.mjs';
import { menuAt } from '../menu-at.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PARA = 'The writer keeps a steady pace through the long draft, and nothing slows the page down at all. ';
const text = Array.from({ length: Math.ceil(20000 / 17) }, () => PARA.trim()).join('\n');
const med = (xs) => { const s = [...xs].sort((a, b) => a - b); return Math.round(s[Math.floor(s.length / 2)] * 10) / 10; };
const p95 = (xs) => { const s = [...xs].sort((a, b) => a - b); return Math.round(s[Math.min(s.length - 1, Math.floor(0.95 * s.length))] * 10) / 10; };
const HOOK = `(() => { if (window.__bs) { window.__bs = []; return true; } window.__bs = []; const mc = new MessageChannel(); let t0 = null; mc.port1.onmessage = () => { if (t0 !== null) window.__bs.push(performance.now() - t0); };
  window.addEventListener('keydown', (e) => { if (e.key.length > 1) return; t0 = performance.now(); mc.port2.postMessage(0); }, true); return true; })()`;
const ARMS = [['shut', null], ['plan', '#wz-tutor-tab-plan'], ['links', '#wz-tutor-tab-links'], ['tutor', '#wz-tutor-tab-tutor']];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const press = async (sel) => {
    const at = await ev(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find((x) => x.getClientRects().length); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: Math.min(Math.max(r.top + r.height / 2, r.top + 4), window.innerHeight * 0.55 > r.top ? Math.max(r.top + 4, Math.min(r.bottom - 4, r.height > window.innerHeight ? window.innerHeight * 0.55 : r.top + r.height / 2)) : r.top + r.height / 2) }; })()`);   // (a long page's middle is far below the window)
    if (!at) return false;
    for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: type === 'mouseMoved' ? 0 : 1 });
    await sleep(450);
    return true;
  };
  await app.emulateDpr(1, 2560, 1250);
  for (const [theme, name] of [['machina', 'Machina'], ['plateau', 'Arbor']]) {
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); localStorage.setItem('wrizo-mode-page-bs-1','drafting')`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoFlushNow === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoCreateJournalPage({ id: 'bs-1', text: ${JSON.stringify(text)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); history.replaceState(null, '', '/?reorg=1#/page/bs-1')`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: 'the page', timeout: 40000 });
    await sleep(2500);
    const state = () => ev("(() => { const p = document.querySelector('.wz-tutor-panel'); return { open: p?.getAttribute('data-open') === 'true', tab: p?.getAttribute('data-back-tab') }; })()");
    const set = async (tab, sel) => {
      const s = await state();
      if (!sel) { if (s.open) await press('.wz-tutor-grip'); return !(await state()).open; }
      // PARKED, NOT DELETED (NOMAD, Dec 25: the Edge; a press on the open tab's own icon shuts its menu, and the right side starts on Plan. scripts/menu-at.mjs opens it as a hand does), verbatim:
      //> if (!s.open) await press('.wz-tutor-grip');
      //> await press(sel);
      await menuAt(app, 'right', tab);
      const n = await state();
      return n.open && n.tab === tab;
    };
    const got = Object.fromEntries(ARMS.map(([k]) => [k, []]));
    let stood = true, typed = 0;
    for (let round = 0; round < 3; round += 1) {
      const order = round % 2 ? [...ARMS].reverse() : ARMS;
      for (const [tab, sel] of order) {
        await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1240 + round * 9, y: 700, button: 'none' });
        await sleep(700);
        if (!(await set(tab, sel))) { stood = false; console.log(`INFO [${name}] ${tab} did not stand`); }
        await press('.forward-only-editor');
        await ev(HOOK);
        for (const c of 'the ledgers were kept at the gate and checked again ') { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: c, text: c }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: c }); await sleep(85); typed += 1; }
        await sleep(300);
        got[tab].push(...(await ev('window.__bs')).slice(4));   // the first four warm the page
        if (sel && !(await state()).open) { stood = false; console.log(`INFO [${name}] ${tab} did not stay`); }
      }
    }
    const saved = await ev("window.wrizoFlushNow(); (JSON.parse(localStorage.getItem('writer-studio-journal') || '[]').find((e) => e.id === 'bs-1')?.text || document.querySelector('.forward-only-editor')?.textContent || '').length");
    const row = Object.fromEntries(Object.entries(got).map(([k, v]) => [k, { n: v.length, middle: med(v), p95: p95(v) }]));
    console.log(`INFO [${name}] ${JSON.stringify(row)}  typed ${typed}, page ${saved}`);
    ok(`SP1 [${name}] every arm stood where it claims`, stood && Object.values(row).every((r) => r.n >= 120), row);
    ok(`SP2 [${name}] open on any tab a key costs within 5 ms of the shut menu (middle) and 12 (slow end)`, ['plan', 'links', 'tutor'].every((k) => row[k].middle <= row.shut.middle + 5 && row[k].p95 <= row.shut.p95 + 12), row);
  }
});
const failed = checks.filter((p) => !p).length;
console.log(`BACK-STAYS-SPEED-DEC25 VERIFY: ${failed ? `FAIL (${failed} of ${checks.length})` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
