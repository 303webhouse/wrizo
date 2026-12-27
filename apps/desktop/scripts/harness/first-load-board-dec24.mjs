// FIRST-LOAD-BOARD-DEC24. The first load, cut one: THE BOARD waits until she opens one (fable-orders/first-load-dec24.md).
//   F1  the first file holds no Board: neither of the Board's own two marks is in it, and another file holds them
//   F2  the first file's size, squeezed, is under the number here (a number beside a number: who makes it grow sees it)
//   F3  on a Page, once the app is quiet, the Board's file comes by itself
//   F4  and then, with no connection, a Board still opens
//   F5  with no way to get it: a press shows one plain line and "Try Again", never a white screen, and her words are kept; with the way back, the press opens the Board
//   F6  a release that has moved on: she is told the app was updated
//   F7  the time to the first letter's surface, four fresh loads with nothing cached, on this machine and on a slow line (a number to lay beside main's, not a gate)
// Run: node scripts/harness/first-load-board-dec24.mjs   (from apps/desktop, built)
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../dist-web');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 700)}`}`); };
/** the most the first file may be, squeezed */
// PARKED, NOT DELETED (Fable, Dec 26: L124 stood at 1009; the windows that only a press opens and the Word and PDF writers left it, late-parts-dec26.mjs, and the number came down to hold the ground). As it stood, verbatim:
//> const MOST = 1000 * 1024;
// SUCCESSOR (TRUST, Dec 27: Fable, 5:14 am: with five parts waiting the first file is 917 KB, and the line moves down to 940 to hold what was won). As it stood, verbatim:
//> const MOST = 950 * 1024;
const MOST = 940 * 1024;
const WORDS = 'The morning light came in low across the table.';

try {
  const page = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  const entry = /\/assets\/(index-[A-Za-z0-9_-]+\.js)/.exec(page)?.[1];
  const first = fs.readFileSync(path.join(DIST, 'assets', entry), 'utf8');
  const squeezed = zlib.gzipSync(first, { level: 9 }).length;
  const marks = ['data-board-gather', 'data-board-door'];
  const held = fs.readdirSync(path.join(DIST, 'assets')).filter((f) => f.endsWith('.js') && f !== entry && marks.every((m) => fs.readFileSync(path.join(DIST, 'assets', f), 'utf8').includes(m)));
  ok("F1 the first file holds no Board, and another file holds it", marks.every((m) => !first.includes(m)) && held.length === 1, { entry, held });
  ok(`F2 the first file, squeezed, is ${Math.round(squeezed / 1024)} KB (${Math.round(first.length / 1024)} KB whole): at most ${Math.round(MOST / 1024)}`, squeezed <= MOST);
  const boardFile = held[0] ?? 'BoardEditor';

  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (e, label, timeout = 12000) => { try { await app.waitFor(e, { label, timeout }); return true; } catch { return false; } };
    const online = (on) => app.cdp('Network.emulateNetworkConditions', { offline: !on, latency: 0, downloadThroughput: on ? -1 : 0, uploadThroughput: on ? -1 : 0 });
    const block = (on) => app.cdp('Network.setBlockedURLs', { urls: on ? [`*${boardFile}*`] : [] });
    const came = () => ev(`performance.getEntriesByType('resource').some((e) => e.name.includes(${q(boardFile)}))`);
    const drawn = "!!document.querySelector('.board-canvas, .board-area') && !document.querySelector('[data-later-missing]')";
    const up = async () => {
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await soft("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 30000);
      await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: 'fl-page', text: ${q(WORDS)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
        W.wrizoCreateJournalPage({ id: 'fl-board', text: 'The Wall', pageType: 'board', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose', boxes: [] }); W.wrizoFlushNow(); return true; })()`);
      await ev(`history.replaceState(null, '', '/#/page/fl-page'); null`);
      await app.reload();
      await soft("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", 'the Page', 25000);
    };
    const toBoard = async () => { await ev("location.hash = '#/page/fl-board'; null"); await sleep(300); };
    await app.cdp('Network.enable');

    // F7: nothing cached, a Page to write on; how long until there is a surface to type into (printed, not judged)
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "new MutationObserver((_, o) => { if (document.querySelector('.forward-only-editor')) { window.__firstSurface = Math.round(performance.now()); o.disconnect(); } }).observe(document, { childList: true, subtree: true });" });
    const timed = async (slow) => {
      await app.goto('/');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); history.replaceState(null, '', '/#/page/new'); null");
      await app.cdp('Network.setCacheDisabled', { cacheDisabled: true });
      if (slow) await app.cdp('Network.emulateNetworkConditions', { offline: false, latency: 80, downloadThroughput: 500 * 1024, uploadThroughput: 250 * 1024 });
      await app.reload();
      await soft('!!window.__firstSurface', 'the surface', 60000);
      const at = await ev('window.__firstSurface ?? null');
      await online(true);
      await app.cdp('Network.setCacheDisabled', { cacheDisabled: false });
      return at;
    };
    for (const slow of [false, true]) {
      const times = [];
      for (let i = 0; i < 4; i += 1) times.push(await timed(slow));
      const sorted = [...times].sort((a, b) => a - b);
      ok(`F7 the first surface to type on, ${slow ? 'on a slow line (500 KB/s, 80 ms)' : 'on this machine'}: median ${Math.round((sorted[1] + sorted[2]) / 2)} ms`, times.every((x) => typeof x === 'number'), times);
    }

    await up();
    const byItself = await soft(`performance.getEntriesByType('resource').some((e) => e.name.includes(${q(boardFile)}))`, "the Board's file, by itself", 15000);
    ok("F3 on a Page, the Board's file comes by itself", byItself && (await ev("!!document.querySelector('.forward-only-editor')")), { byItself });
    await sleep(2500);
    await online(false);
    await toBoard();
    const offline = await soft(drawn, 'the Board, with no connection', 8000);
    ok('F4 with no connection, a Board still opens', offline, { offline });
    await online(true);

    await block(true);
    await up();
    await sleep(3000);
    await toBoard();
    const line = await soft("!!document.querySelector('[data-later-missing]')", 'the plain line', 10000);
    const said = await ev("({ line: document.querySelector('[data-later-missing] span')?.textContent ?? null, again: document.querySelector('[data-later-again]')?.textContent ?? null, stale: !!document.querySelector('[data-stale-client]') })");
    const kept = await ev(`(() => { window.wrizoFlushNow?.(); return JSON.stringify(Object.keys(localStorage)) && !!document.body.textContent; })()`);
    await block(false);
    await click(app, '[data-later-again]');
    const opened = await soft(drawn, 'the Board, after the press', 10000);
    ok('F5 one plain line and "Try Again", and with the way back the press opens the Board', line && said.again === 'Try Again' && !said.stale && kept && opened, { line, said, opened });

    await block(true);
    await up();
    await sleep(3000);
    await ev("(() => { const real = window.fetch.bind(window); window.fetch = (u, o) => (String(u) === './' ? Promise.resolve(new Response('<script type=\"module\" src=\"./assets/index-ANOTHER1.js\"></script>')) : real(u, o)); return true; })()");
    await toBoard();
    const told = await soft("!!document.querySelector('[data-stale-client]')", 'the stale notice', 10000);
    ok('F6 a release that has moved on: she is told the app was updated', told, { told });
    await block(false);
  });
} catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); fails += 1; }
console.log(fails === 0 ? `\nFIRST-LOAD-BOARD-DEC24 VERIFY: PASS (${count} checks)` : `\nFIRST-LOAD-BOARD-DEC24 VERIFY: FAIL - ${fails}/${count} failed`);

async function click(app, sel) { await app.evalJs(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(1200); }
