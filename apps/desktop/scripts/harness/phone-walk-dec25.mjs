// WHAT THE WALK FOUND ON THE PHONE (MOBILE-B; Fable, Dec 25, 1:38 pm, THE WALK): five small faults, each as she met it. 390 x 844, the built phone at /m/ against a stand-in account that keeps what it is sent.
//   W1  Send To, on an account with no Pages: the Pages heading says so, as Boards does
//   W2  a note shows as Waiting only until it has gone, not until the companion's next look
//   W3  the same for a page she wrote: the look comes while she writes, she leaves, and the mark goes when the page has
//   W4  a drawing with no words is "A sketch", as the computer's lists name it
//   W5  Write at the End says the Page's name as its own screen does (her first line where she gave none)
//   W6  the bar over picked words: Comment stands on one line, the bar inside the screen
//   W7  Show, on a Page of one Section: that Section is already ticked, and four digits light Hand It Over (Fable, Dec 25, 3:16 pm)
//   W8  a lot in it: a letter typed in the Library's Find box draws no list again
//   W9  a lot in it: the companion's 8-second look, with nothing waiting, draws the Desk no more
// ("Drawn again" is read from the lists' own sorting: every draw of a list compares her dates and names, so the comparisons are counted.)
// The companion's 8-second look is HELD here and called by the check, so that what clears a mark is what she did, never the clock.
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-walk-<screen>.jpg.
// Run:  node apps/desktop/scripts/harness/phone-walk-dec25.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const DIST = path.join(DESKTOP, 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-frames');
mkdirSync(FRAMES, { recursive: true });

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 300)}]` : ''}`); };
const WANT = 9;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// ---- the stand-in account: empty, and it keeps what it is sent ----
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
function serve() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    let body = '';
    for await (const chunk of req) body += chunk;
    if (p === '/auth/signup-status') return send(res, 200, { open: true });
    if (p.startsWith('/auth/')) return send(res, 200, { id: 'main', email: '', name: 'main' });
    if (p === '/api/sync') {
      const msg = JSON.parse(body || '{}');
      for (const c of COLLECTIONS) for (const row of msg.push?.[c] ?? []) put(c, row);
      const since = msg.lastSyncAt;
      return send(res, 200, { serverTime: stamp(), pull: Object.fromEntries(COLLECTIONS.map((c) => [c, [...A.rows[c].values()].filter((v) => !since || v.at > since).map((v) => v.row)])), rejected: [] });
    }
    // the phone's one yes-or-no before it calls a note sent: does the account hold this Page or Card?
    if (p.startsWith('/api/card-held/')) { const id = p.slice('/api/card-held/'.length); return send(res, 200, { held: A.rows.journalEntries.has(id) || [...A.rows.journalEntries.values()].some((v) => (v.row.boxes ?? []).some((b) => b.id === id)) }); }
    if (p === '/api/rail') return send(res, 200, { rail: null });
    if (p === '/api/prefs') return send(res, 200, { prefs: null });
    if (p.startsWith('/api/')) return send(res, 404, { error: 'not found' });
    let file = path.join(DIST, p);
    if (!file.startsWith(DIST)) { res.writeHead(404); return res.end(); }
    if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!existsSync(file)) file = path.join(DIST, 'index.html');
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(await readFile(file));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` })));
}
const { server, url } = await serve();

try {
  await withHarness(async (app) => {
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.pathname.indexOf('/m/') === 0 && !/[?&]anew/.test(location.search)) history.replaceState(history.state, '', location.pathname + (location.search ? location.search + '&' : '?') + 'anew=0' + location.hash);" });   // THE OLD FRAME, asked for by name (MOBILE-B, Dec 27; Fable, 4:41 am: the new phone is the phone; `?anew=0` keeps the old frame, which still serves the tablet, and this check reads it)
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* the page is changing */ } await sleep(120); } return false; };
    const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-walk-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).data, 'base64'));
    const press = async (sel, wait = 500) => { await js(`document.querySelector(${JSON.stringify(sel)})?.click(); null`); await sleep(wait); };
    const fill = async (sel, value) => { await js(`(() => { const i = document.querySelector(${JSON.stringify(sel)}); if (!i) return; Object.getOwnPropertyDescriptor(Object.getPrototypeOf(i), 'value').set.call(i, ${JSON.stringify(value)}); i.dispatchEvent(new Event('input', { bubbles: true })); })(); null`); await sleep(300); };
    const desk = async () => { await js("location.hash = '#/desk'"); await until("document.querySelector('[data-write]')", 8000); await sleep(600); };
    const waiting = () => js("Array.from(document.querySelectorAll('[data-waiting]'), (e) => e.innerText.replace(/\\s+/g, ' '))");
    const gone = () => until("!document.querySelector('[data-waiting]')", 5000);

    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'const __si = window.setInterval; window.setInterval = function (fn, ms, ...rest) { if (ms === 8000) { window.__look = fn; return 0; } return __si.call(window, fn, ms, ...rest); };' });
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await app.cdp('Page.navigate', { url: url + '/m/' }); await sleep(800);
    await until("document.querySelector('.mc-bar') && window.__look", 30000);
    await sleep(1500);

    // W1: no Pages yet
    await press('.mc-plus');
    await press('[data-change]');
    const pages = await js("(() => { const h = document.querySelector('.mc-pick h2'); return h ? { head: h.innerText.trim(), under: h.nextElementSibling?.innerText.trim() ?? null } : null; })()");
    await frame('send-to');
    ok('W1 Send To on an account with no Pages: the Pages heading says there is nothing, as Boards does', !!pages && !!pages.under, pages);
    await press('[data-sheet-back]');

    // W2: a note to Notes, with a signal
    await press('.mc-plus');
    await fill('#mc-note', 'Why does she count twice?');
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it). As it stood:
    //> await press('[data-send]', 100);
    await press('[data-sheet-back]', 100);
    const went = await gone();
    ok('W2 a note shows as Waiting only until it has gone', went && [...A.rows.journalEntries.values()].some((v) => JSON.stringify(v.row).includes('count twice')), { went, waiting: await waiting() });

    // W3: a page she writes; the companion looks while she is still writing
    await desk();
    await press('[data-write]', 800);
    await fill('[data-write-page]', 'The lighthouse keeper counted the ships twice.');
    await js('window.__look(); null'); await sleep(500);
    await press('[data-done]', 200);
    await until("document.querySelector('[data-write]')", 8000);
    const left = await gone();
    await frame('after-write');
    ok('W3 the page she wrote: its Waiting mark goes when the page has, without waiting for the next look', left, { waiting: await waiting() });

    // W4: a drawing, no words
    await press('.mc-plus');
    await press('[data-sketch]', 800);
    await js(`(() => { const c = document.querySelector('[data-sketch-page]'); const r = c.getBoundingClientRect(); const e = (type, x, y) => c.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, pointerType: 'touch', button: 0, pressure: 0.5, clientX: r.left + x * r.width, clientY: r.top + y * r.height })); e('pointerdown', 0.3, 0.2); for (let i = 1; i <= 8; i += 1) e('pointermove', 0.3 + i * 0.05, 0.2 + i * 0.03); e('pointerup', 0.7, 0.44); })(); null`);
    await sleep(400);
    await press('[data-done]', 200);
    await until("document.querySelector('[data-write]')", 8000);
    await sleep(2500);
    const rows = await js("Array.from(document.querySelectorAll('.mc-list [data-row] .mc-name'), (e) => e.textContent)");
    await frame('desk-sketch');
    // SUCCESSOR (FIX, Jan 1: L138 took "a" out of names). The old line:
    //> ok('W4 a drawing with no words is "A sketch" on the Desk, as the computer names it', rows.includes('A sketch') && !rows.includes('Untitled'), rows);
    ok('W4 a drawing with no words is "Sketch" on the Desk, as the computer names it', rows.includes('Sketch') && !rows.includes('Untitled'), rows);

    // W5: a Page from the computer, known by its first line
    put('journalEntries', { id: 'walk-log', text: "The keeper's log\nNight one. Forty ships, forty counted back.", projectId: null, source: 'page', origin: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    await js("window.dispatchEvent(new Event('online')); null");
    await until("document.querySelector('[data-row=\"walk-log\"]')", 30000);
    await js("location.hash = '#/doc/walk-log/read'"); await until("document.querySelector('[data-mc-writeon]')", 8000); await sleep(600);
    const named = await js("document.querySelector('.mc-h')?.textContent");
    await press('[data-mc-writeon]', 900);
    // SUCCESSOR (Fable, Dec 31: both writing screens stand under the one top line of a Page she reads, and the name is the way back to it). The old line, verbatim:
//>     const onAppend = await js("document.querySelector('.mc-h')?.textContent");
    const onAppend = await js("document.querySelector('.mc-head [data-back] span')?.textContent");
    await frame('write-on');
    ok('W5 Write at the End says the Page\'s name as its own screen does', named === "The keeper's log" && onAppend === named, { named, onAppend });
    await press('[data-done]', 900);

    // W6: the bar over picked words
    await js("location.hash = '#/doc/walk-log/read'"); await until("document.querySelector('[data-mc-words]')", 8000); await sleep(900);
    await js("(() => { const w = document.querySelector('[data-mc-words]'); const it = document.createTreeWalker(w, NodeFilter.SHOW_TEXT); let n; while ((n = it.nextNode())) { const i = n.data.indexOf('Forty ships'); if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 11); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return; } } })(); null");
    await until("document.querySelector('[data-mc-markbar]')", 8000); await sleep(400);
    const bar = await js("(() => { const b = document.querySelector('[data-mc-markbar]').getBoundingClientRect(); const c = document.querySelector('[data-mc-newcomment]').getBoundingClientRect(); return { bar: [Math.round(b.left), Math.round(b.width), Math.round(b.height)], comment: [Math.round(c.width), Math.round(c.height)], vw: innerWidth }; })()");
    await frame('mark-bar');
    ok('W6 the bar over picked words: Comment on one line, the bar inside the screen', !!bar && bar.comment[1] <= 56 && bar.comment[0] > bar.comment[1] && bar.bar[0] >= 0 && bar.bar[0] + bar.bar[1] <= bar.vw, bar);

    // W7: Show a Page of one Section
    await js("getSelection().removeAllRanges(); location.hash = '#/show/walk-log'"); await until("document.querySelector('[data-mc-pick]')", 8000); await sleep(500);
    const ticks = await js("Array.from(document.querySelectorAll('[data-mc-pick]'), (i) => i.checked)");
    await fill('[data-mc-newcode]', '4821');
    const lit = await js("!document.querySelector('[data-mc-showgo]').disabled");
    await frame('show-one');
    ok('W7 Show on a Page of one Section: it is already ticked, and four digits light Hand It Over', ticks.length === 1 && ticks[0] === true && lit, { ticks, lit });

    // W8 and W9: what is drawn again, counted by the comparisons the lists make when they are drawn
    const count = (act) => js(`(async () => { const plain = String.prototype.localeCompare; let n = 0; String.prototype.localeCompare = function (...a) { n += 1; return plain.apply(this, a); }; try { ${act}; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); } finally { String.prototype.localeCompare = plain; } return n; })()`);
    await js("location.hash = '#/library/docs'"); await until("document.querySelector('.mc-find input') && document.querySelector('.mc-list [data-row]')", 8000); await sleep(1200);
    const rowsThere = await js("document.querySelectorAll('.mc-list [data-row]').length");
    const letters = await count("const i = document.querySelector('.mc-find input'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, 'k'); i.dispatchEvent(new Event('input', { bubbles: true }))");
    ok('W8 a letter in the Library\'s Find box draws no list again', rowsThere > 1 && letters === 0 && await js("document.querySelector('.mc-find input').value === 'k'"), { rowsThere, comparisons: letters });
    await desk(); await gone(); await sleep(1500);
    const look = await count('window.__look()');
    ok('W9 the 8-second look with nothing waiting draws the Desk no more', await js("!document.querySelector('[data-waiting]') && document.querySelectorAll('.mc-list [data-row]').length > 1") && look === 0, { comparisons: look });
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-WALK VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
