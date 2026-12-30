// MOVING (MOBILE-B; Fable's phone brief, Dec 26, section 4): a long pull moves her. On the Note: right to the Note before, left to the one after (past the newest, a blank one), up to her last Page,
// down to her last Board; on that Page down comes back, on that Board up. Half the screen across, three tenths up or down; the next surface follows her finger; let go early and it slides back. Up and
// down only from the end of what scrolls. Never from the row or the top line; the outer 20 px are the phone's own Back. While Draw is lit one finger draws and two move. A pen never moves anything.
// On the built phone at /m/?anew (390 x 844) with real touches, against a stand-in account.
// Run:  node apps/desktop/scripts/harness/phone-swipe-dec27.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'frames-swipe');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 600)}]`}`); };
const WANT = 13;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const at = (day) => `2026-12-${String(day).padStart(2, '0')}T10:00:00.000Z`;
const row = (id, day, more) => ({ id, text: '', projectId: null, source: 'page', origin: 'loose', createdAt: at(day), updatedAt: at(day), ...more });
put('journalEntries', row('n-new', 20, { pageType: 'note', text: 'Newest: the tide book is wrong on two days.' }));
put('journalEntries', row('n-mid', 19, { pageType: 'note', text: 'Middle: lamp oil under the stairs.' }));
put('journalEntries', row('n-old', 18, { pageType: 'note', text: 'Oldest: ' + Array.from({ length: 60 }, (_, i) => `line ${i} of the long one`).join('\n') }));
put('journalEntries', row('p-last', 21, { text: 'The ferryman counts heads twice.' }));
put('journalEntries', row('b-last', 17, { pageType: 'board', text: 'Harbor', boxes: [{ id: 'c1', kind: 'text', x: 0.05, y: 30, w: 0.4, h: 80, text: 'Low water at six.' }] }));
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
      for (const c of COLLECTIONS) for (const r of msg.push?.[c] ?? []) put(c, r);
      const since = msg.lastSyncAt;
      return send(res, 200, { serverTime: stamp(), pull: Object.fromEntries(COLLECTIONS.map((c) => [c, [...A.rows[c].values()].filter((v) => !since || v.at > since).map((v) => v.row)])), rejected: [] });
    }
    if (p.startsWith('/api/card-held/')) return send(res, 200, { held: A.rows.journalEntries.has(p.slice('/api/card-held/'.length)) });
    if (p === '/api/rail') return send(res, 200, { rail: null });
    if (p === '/api/prefs') return send(res, 200, { prefs: {} });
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
  mkdirSync(FRAMES, { recursive: true });
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(150); } return false; };
    const shot = async (name) => writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true });
    const openNote = async () => {
      await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200);
      await app.cdp('Page.navigate', { url: `${url}/m/?anew` }); await sleep(1000);
      await until("document.querySelector('[data-note-text]')"); await sleep(2500);
    };
    const touches = (pts) => pts.map(([x, y], id) => ({ x, y, id }));
    // one finger (or two) from here to there in twelve steps; `held` leaves it down
    const pull = async (from, to, { fingers = 1, held = false } = {}) => {
      const spread = fingers === 2 ? [[-30, 0], [30, 0]] : [[0, 0]];
      const here = (k) => touches(spread.map(([dx, dy]) => [from[0] + (to[0] - from[0]) * k + dx, from[1] + (to[1] - from[1]) * k + dy]));
      await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: here(0) });
      for (let i = 1; i <= 12; i += 1) await app.cdp('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: here(i / 12) });
      if (!held) { await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(900); }
    };
    const rightward = (o) => pull([60, 420], [330, 420], o), leftward = (o) => pull([330, 420], [60, 420], o);
    const upward = (o) => pull([195, 640], [195, 300], o), downward = (o) => pull([195, 250], [195, 590], o);
    const words = () => js("document.querySelector('[data-note-text]')?.value.slice(0, 12) ?? null");
    const where = () => js('location.hash');

    await openNote();
    ok('S0 the Note opens blank', (await words()) === '', await words());
    await rightward();
    const first = await words();
    await rightward();
    const second = await words();
    await shot('older');
    ok('S1 a long pull to the right brings the Note before, and again the one before that', first === 'Newest: the ' && second === 'Middle: lamp', { first, second });
    await leftward();
    const back = await words();
    await leftward();
    const blank = await words();
    await leftward();
    ok('S2 to the left the one after, past the newest a blank one, and past that nothing', back === 'Newest: the ' && blank === '' && (await words()) === '' && (await where()) === '#/note', { back, blank });
    await pull([60, 420], [220, 420]);
    ok('S3 let go short of half the screen and she stays, with nothing left over it', (await words()) === '' && !(await js("!!document.querySelector('.mc-peek')")), await words());
    const rowAt = await js("Math.round(document.querySelector('[data-row4]').getBoundingClientRect().left)");
    await rightward({ held: true });
    const mid = await js("(() => { const p = document.querySelector('.mc-peek'), s = document.querySelector('#mc-main .mc-sheet4'); return p && s && { at: Math.round(p.getBoundingClientRect().left), says: p.querySelector('p')?.textContent.slice(0, 12), leaving: Math.round(s.getBoundingClientRect().left), ground: getComputedStyle(p).backgroundColor, row: Math.round(document.querySelector('[data-row4]').getBoundingClientRect().left) }; })()");
    await shot('following');
    await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(900);
    ok('S4 the next Note follows her finger; the one she leaves goes out by as much; neither has a ground, and the row stands still', !!mid && Math.abs(mid.at - (270 - 390)) <= 3 && Math.abs(mid.leaving - 270) <= 3 && mid.ground === 'rgba(0, 0, 0, 0)' && mid.row === rowAt && mid.says === 'Newest: the ', mid);

    await openNote();
    await rightward();
    const leaving = await words();   // (within ten minutes the Note opens where she was, so the words asked for are the ones she leaves)
    await upward();
    const page = await where();
    await shot('page');
    await downward();
    ok('S5 up is her last Page, and down on it (begun on its words) comes back to the same Note', page.startsWith('#/doc/p-last') && (await where()) === '#/note' && !!leaving && (await words()) === leaving, { page, then: await where(), leaving, words: await words() });
    await downward();
    const board = await where();
    await upward();
    ok('S6 down is her last Board, and up on it comes back', board.startsWith('#/board/b-last') && (await where()) === '#/note', { board, then: await where() });

    // PARKED - SUPERSEDED (MOBILE-B, Dec 27; the new frame: writing at the end is the row's Edit, so her Page holds no button). As it stood:
    //> await openNote();
    //> await upward();
    //> const button = await js("(() => { const b = [...document.querySelectorAll('.mc-reading button')].find((e) => /Write at the End/.test(e.textContent)); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()");
    //> if (button) { await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: touches([button]) }); await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(900); }
    //> ok('S12 a tap on a button of her Page is still a tap', !!button && (await where()).startsWith('#/append/p-last'), { button, at: await where() });
    await openNote();
    await downward();
    const button = await js("(() => { const e = document.querySelector('.mc-boardcards .mc-card'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()");
    if (button) { await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: touches([button]) }); await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(900); }
    ok('S12 a tap on a Card of her Board is still a tap', !!button && (await where()).startsWith('#/card/b-last'), { button, at: await where() });

    await openNote();
    const stood = await words();
    await pull([10, 420], [330, 420]);
    const edge = await words();
    const rowY = await js("Math.round(document.querySelector('[data-row4]').getBoundingClientRect().top + 24)");
    await pull([60, rowY], [330, rowY]);
    await pull([60, 30], [330, 30]);
    ok('S7 nothing moves from the outer edge, the row or the top line', edge === stood && (await words()) === stood && (await where()) === '#/note', { edge, words: await words(), at: await where() });

    await js("Object.defineProperty(window.visualViewport, 'height', { configurable: true, get: () => 420 }); document.querySelector('[data-note-text]').focus(); null");
    await downward();
    const typing = await where();
    await js("delete window.visualViewport.height; null");
    ok('S8 with the keyboard up, up and down do nothing', typing === '#/note', typing);

    await openNote();
    const was = await words();
    await js("document.querySelector('[data-row4] [data-row-draw]').click(); null"); await sleep(700);
    await pull([60, 400], [330, 420]);
    const drew = await js("(() => { const c = document.querySelector('canvas.mc-note-ink'); if (!c || !c.width) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) n += 1; return n; })()");
    const still = await words();
    await pull([60, 420], [330, 420], { fingers: 2 });
    ok('S9 while Draw is lit one finger draws and two move', drew > 50 && still === was && (await words()) !== was, { drew, was, still, then: await words() });

    await openNote();
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: 120, y: 500, button: 'left', clickCount: 1, pointerType: 'pen' });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 120, y: 500, button: 'left', clickCount: 1, pointerType: 'pen' });
    await sleep(100);
    await pull([60, 420], [330, 420]);
    ok('S10 a pen never moves anything, nor a hand resting just after it', (await words()) !== 'Newest: the ' && (await where()) === '#/note', await words());

    // only from the end of what scrolls: the long old Note
    await openNote();
    for (let i = 0; i < 3; i += 1) await rightward();
    const long = await words();
    await upward();
    const midway = await where();
    await js('window.scrollTo(0, document.documentElement.scrollHeight); null'); await sleep(500);
    await upward();
    ok('S11 up and down only from the end of what scrolls', long === 'Oldest: line' && midway === '#/note' && (await where()).startsWith('#/doc/p-last'), { long, midway, then: await where() });
  });
} catch (e) { console.log(`FAIL  the walk stopped: ${e.message}`); } finally { server.close(); }
const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-SWIPE VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
