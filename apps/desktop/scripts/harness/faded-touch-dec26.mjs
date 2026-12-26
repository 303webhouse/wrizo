// A FADED HANDLE TAKES NO FINGER (MOBILE-B; Fable, Dec 26, 1:18 pm: "While the bars are faded on a touch screen they take no press; a touch anywhere off her words brings them back, and that touch does only
// that."). A finger at 820 x 1180, three looks in Draft: she types, the bars fade; a touch where the hand tools' handle (and then the Back menu's) stands brings the bars back and opens nothing; the
// next touch opens it. M1: a mouse at 1366 is as it was.
// Run (from apps/desktop, after build:web): node scripts/harness/faded-touch-dec26.mjs (a box turn, or Actions)
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-faded-touch');
mkdirSync(FRAMES, { recursive: true });
const EXPECTED = 4;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 600)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const tablet = () => app.cdp('Emulation.setDeviceMetricsOverride', { width: 820, height: 1180, deviceScaleFactor: 1, mobile: true });
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await app.goto('/');
    const open = async (theme, mode) => {
      await tablet();
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
      await ev(`(() => { window.wrizoCreateJournalPage({ id: 'p1', text: 'My mother kept bees.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page' }); localStorage.setItem('wrizo-mode-page-p1', '${mode}'); window.wrizoFlushNow(); return null; })()`);
      await ev("location.hash = '#/'; null"); await sleep(500); await ev("location.hash = '#/page/p1'; null");
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'page', timeout: 30000 });
      await sleep(1500);
    };
    const touch = async (x, y) => { await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(60); await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(1300); };
    const fade = async () => { await ev("document.querySelector('.forward-only-editor').focus(); null"); await app.typeKeys(' She sang to them.'); await sleep(3600); };
    const at = (sel) => ev(`(() => { const e = document.querySelector('${sel}'); if (!e) return null; const r = e.getBoundingClientRect(); if (r.width < 2) return null; return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    const state = () => ev(`(() => ({ faded: !!document.querySelector('.desk-frame[data-writing="true"], .mode-stage[data-writing="true"]'), open: !!document.querySelector('.wz-sliver-panel[data-open="true"], .wz-tutor-panel[data-open="true"]') }))()`);
    // everything she cannot see that the point at its own middle would still reach
    const takes = () => ev(`(() => { const op = (e) => { let o = 1; for (let n = e; n && n !== document.documentElement; n = n.parentElement) o *= Number(getComputedStyle(n).opacity); return o; }; return [...document.querySelectorAll('button, a[href], input, select, [role=button], [role=tab], [role=menuitem], [role=switch]')].filter((e) => { const r = e.getBoundingClientRect(); if (r.width < 3 || r.height < 3 || op(e) >= 0.12) return false; const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === e || e.contains(h)); }).map((e) => (e.getAttribute('aria-label') || String(e.className)).slice(0, 30)); })()`);
    for (const [n, theme, mode] of [[1, 'machina', 'drafting'], [2, 'plateau', 'drafting'], [3, 'flux', 'drafting']]) {
      const got = [];
      for (const sel of ['.wz-sliver-grip', '.wz-tutor-grip']) {
        await open(theme, mode);
        const p = await at(sel);
        if (!p) { got.push({ sel, none: true }); continue; }
        await fade();
        const faded = await state();
        const unseen = await takes();
        await touch(p.x, p.y);
        const first = await state();
        await touch(p.x, p.y);
        const second = await state();
        got.push({ sel, unseen, faded, first, second });
      }
      const good = got.filter((g) => !g.none);
      ok(`T${n} ${theme}, Draft: with the bars faded nothing she cannot see takes a finger; a touch where a handle stands brings them back and opens nothing; the next one opens it`,
        good.length > 0 && good.every((g) => g.faded.faded && g.unseen.length === 0 && !g.first.faded && !g.first.open && g.second.open), got);
    }
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
    await app.emulateDpr(1, 1366, 900);
    await ev("location.hash = '#/'; null"); await sleep(500); await ev("location.hash = '#/page/p1'; null"); await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'page', timeout: 20000 }); await sleep(1500);
    await fade();
    const g = await at('.wz-sliver-grip');
    let clicked = null;
    if (g) { await app.mouseDown(g.x, g.y); await app.mouseUp(g.x, g.y); await sleep(1200); clicked = await state(); }
    ok('M1 a mouse at 1366 is as it was: a press on the handle wakes the bars and opens it', !!clicked && !clicked.faded && clicked.open, { g, clicked });
  });
} catch (e) { console.log('ERROR ' + (e?.stack || e)); fails += 1; }
console.log(`\nFADED-TOUCH-DEC26 VERIFY: ${fails === 0 && count === EXPECTED ? 'PASS' : 'FAIL'} (${count - fails}/${EXPECTED})`);
process.exit(fails === 0 && count === EXPECTED ? 0 : 1);
