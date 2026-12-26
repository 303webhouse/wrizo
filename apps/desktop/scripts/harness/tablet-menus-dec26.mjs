// MENUS FROM THE FOOT ON AN UPRIGHT TABLET (MOBILE-B; Fable, Dec 26, 1:18 pm: "a Front menu, a Back menu or a list of the rail's comes up from the foot, full width, at most half the screen, with its own
// scroll; the line her caret is on stays in sight above it. One at a time."). 820 x 1180, a finger, Draft, a long Page with her caret at its end. S1-S3: the Front menu, the Back menu, the rail's Settings each
// stand at the foot, full width, at most half; her Page does not move or shrink; her caret line is above the menu. O1: opening the next leaves one. L1: lying down (1180 x 820) the menus stand as before.
// Run (from apps/desktop, after build:web): node scripts/harness/tablet-menus-dec26.mjs (a box turn, or Actions)
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-tablet-menus');
mkdirSync(FRAMES, { recursive: true });
const EXPECTED = 6;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 600)}`}`); };
const PARA = 'My mother kept bees for thirty years and never once wrote down how she did it, and this spring the second hive woke late. ';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const frame = async (name) => writeFileSync(path.join(FRAMES, `${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 70 })).data, 'base64'));
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    const open = async (w, h) => {
      await app.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
      await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','machina'); null");
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
      await ev(`(() => { window.wrizoCreateJournalPage({ id: 'p1', text: ${JSON.stringify((PARA + PARA + '\n').repeat(9) + 'The end.')}, createdAt: new Date().toISOString(), origin: 'loose', source: 'page' }); localStorage.setItem('wrizo-mode-page-p1', 'drafting'); window.wrizoFlushNow(); return null; })()`);
      await ev("location.hash = '#/page/p1'; null");
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'page', timeout: 30000 });
      await sleep(1800);
      // her caret at the very end
      await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); const sc = document.querySelector('.mode-scroll'); sc.scrollTop = sc.scrollHeight; return null; })()");
      await sleep(700);
    };
    const pageBox = () => ev("(() => { const r = document.querySelector('.mode-page').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; })()");
    const SHEETS = ".wz-sliver-panel[data-open=\"true\"], .wz-tutor-panel[data-open=\"true\"], .desk-frame-cascade-anchor > .wz-cascade-panel:not([data-visible=\"false\"]), .desk-frame-cascade-anchor > .wz-cascade-survey";
    const read = () => ev(`(() => {
      const list = [...document.querySelectorAll(${JSON.stringify(SHEETS)})].filter((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.5; });
      const sel = getSelection(); let caret = null; if (sel.rangeCount) { const r = sel.getRangeAt(0); let q = r.getClientRects()[0]; if (!q) { const n = r.startContainer; q = (n.nodeType === 1 ? n : n.parentElement).getBoundingClientRect(); } caret = Math.round(q.bottom); }
      return { win: [innerWidth, innerHeight], n: list.length, caret, sheets: list.map((e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); const hit = (x, y) => { const h = document.elementFromPoint(x, y); return !!h && e.contains(h); }; const words = [...e.querySelectorAll('button, label, span, p, h2, h3, input')].filter((w) => { const q = w.getBoundingClientRect(); return q.width > 2 && q.top >= r.top - 1 && q.bottom <= r.bottom + 1 && (w.textContent || w.placeholder || '').trim(); }).length; return { c: String(e.className).split(' ')[0], l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), scroll: /auto|scroll/.test(s.overflowY), onTop: hit(r.left + r.width / 2, r.top + 20) && hit(20, r.top + 24) && hit(r.left + r.width / 2, r.bottom - 6), tall: r.height >= innerHeight * 0.4, words }; }) };
    })()`);
    const footed = (g) => !!g && g.n >= 1 && g.sheets.every((s) => s.l <= 1 && s.r >= g.win[0] - 1 && s.b >= g.win[1] - 1 && s.t >= g.win[1] / 2 - 2 && s.tall && s.scroll && s.onTop && s.words >= 3) && g.caret !== null && g.caret <= Math.min(...g.sheets.map((s) => s.t));
    await open(820, 1180);
    const rest = await pageBox();
    for (const [n, what, press] of [[1, 'the Front menu', ".wz-pgedge--left .wz-drawer-tab, .desk-frame-sliver-anchor .wz-sliver-grip"], [2, 'the Back menu', ".wz-pgedge--right .wz-drawer-tab, .desk-frame-tutor-anchor .wz-tutor-grip"], [3, 'the rail\'s Settings', ".wz-strip-item[data-category=\"settings\"]"]]) {
      await ev(`document.querySelector(${JSON.stringify(press)})?.click(); null`); await sleep(1600);
      const got = await read(), box = await pageBox();
      await frame(`menu-${n}`);
      ok(`S${n} ${what} comes up from the foot, full width, at most half the screen, with its own scroll; her Page stays where and as big as it was; her caret line is above it`, footed(got) && JSON.stringify(box) === JSON.stringify(rest), { got, box, rest });
    }
    // each menu shows its own close in its top right corner, and a finger shuts it there
    const shut = [];
    for (const press of [".wz-pgedge--left .wz-drawer-tab, .desk-frame-sliver-anchor .wz-sliver-grip", ".wz-pgedge--right .wz-drawer-tab, .desk-frame-tutor-anchor .wz-tutor-grip", ".wz-strip-item[data-category=\"settings\"]"]) {
      await ev("document.querySelector('.wz-cascade-dock-btn, [aria-label=\"Close\"]')?.click(); null"); await sleep(500);
      await ev(`document.querySelector(${JSON.stringify(press)})?.click(); null`); await sleep(1600);
      const x = await ev(`(() => { const sheet = document.querySelector(${JSON.stringify(SHEETS)}); if (!sheet) return null; const q = sheet.getBoundingClientRect(); for (const e of document.querySelectorAll('button')) { if (!/close/i.test(e.getAttribute('aria-label') || '')) continue; const r = e.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2; if (cx < q.right - 90 || cx > q.right || cy < q.top || cy > q.top + 90) continue; const h = document.elementFromPoint(cx, cy); if (h && (h === e || e.contains(h))) return { x: cx, y: cy }; } return { none: true }; })()`);
      if (x && !x.none) { await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x.x, y: x.y }] }); await sleep(60); await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(1500); }
      shut.push({ press: press.slice(0, 30), x, left: (await read()).n });
    }
    ok('C1 each menu has its close in its top right corner, and a finger shuts it there', shut.every((g) => g.x && !g.x.none && g.left === 0), shut);
    await ev(`document.querySelector(".wz-strip-item[data-category=\"settings\"]")?.click(); null`); await sleep(1600);
    const last = await read();
    ok('O1 one menu at a time: after the third, one stands', last.n === 1, last);
    await open(1180, 820);
    await ev("document.querySelector('.wz-pgedge--right .wz-drawer-tab, .desk-frame-tutor-anchor .wz-tutor-grip')?.click(); null"); await sleep(1600);
    const flat = await read();
    ok('L1 lying down (1180 x 820) the menu stands beside the Page as before, not at the foot', flat.n >= 1 && flat.sheets.every((s) => !(s.l <= 1 && s.r >= flat.win[0] - 1)), flat);
  });
} catch (e) { console.log('ERROR ' + (e?.stack || e)); fails += 1; }
console.log(`\nTABLET-MENUS-DEC26 VERIFY: ${fails === 0 && count === EXPECTED ? 'PASS' : 'FAIL'} (${count - fails}/${EXPECTED})`);
process.exit(fails === 0 && count === EXPECTED ? 0 : 1);
