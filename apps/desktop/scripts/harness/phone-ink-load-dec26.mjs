// A FULL SHEET OF INK ON THE PHONE'S NOTE (MOBILE-B; Fable, Dec 26, 11:18 pm): 400 lines of 60 points. A move of the living line costs under 4 ms with the processor four times slower (the finished lines
// are not drawn again); the whole drawing stays under 700 KB in the phone's own small store (four decimals, no point nearer than a third of a pixel to the last, and "where she was" holding only the
// Note's id while the queue holds the rest); and she finds every line again within ten minutes. The lines are drawn by real pointer events on the sheet, made in the page (nothing of hers is written by
// the check). On the built phone at /m/?anew (390 x 844) against a stand-in account that takes nothing, so the Note stays on the phone's queue.
// Run:  node apps/desktop/scripts/harness/phone-ink-load-dec26.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 600)}]`}`); };
const WANT = 4;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
function serve() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    for await (const chunk of req) void chunk;
    if (p === '/auth/signup-status') return send(res, 200, { open: true });
    if (p.startsWith('/auth/')) return send(res, 200, { id: 'main', email: '', name: 'main' });
    if (p === '/api/sync') return send(res, 200, { serverTime: new Date().toISOString(), pull: Object.fromEntries(COLLECTIONS.map((c) => [c, []])), rejected: [] });
    if (p.startsWith('/api/card-held/')) return send(res, 503, { error: 'not now' });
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
// one line of 60 points from the pen, close together as a pencil gives them (about a quarter of a pixel apart, in runs), laid across and down the sheet
const LINE = `(at, i, more) => { const sheet = document.querySelector('.mc-sheet4'), r = sheet.getBoundingClientRect(); const fire = (type, x, y) => sheet.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerId: 40 + (i % 3), pointerType: 'pen', button: 0, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: y, pressure: 0.5 }));
  const x0 = r.left + 24 + (i % 8) * 40, y0 = r.top + 60 + Math.floor(i / 8) * 9;
  fire('pointerdown', x0, y0);
  for (let k = 1; k < 60; k += 1) fire('pointermove', x0 + k * 0.45, y0 + Math.sin(k / 5) * 3);
  if (more) return { fire, x: x0 + 27, y: y0 };
  fire('pointerup', x0 + 27, y0); return null; }`;

try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(120); } return false; };
    const openAt = async (u) => { await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200); await app.cdp('Page.navigate', { url: url + u }); await sleep(800); await until("document.querySelector('[data-note-text]')", 30000); await sleep(2000); };
    const mine = () => js("Object.keys(localStorage).filter((k) => k.startsWith('wrizo.mobile.')).reduce((n, k) => n + k.length + localStorage.getItem(k).length, 0)");
    const held = () => js("(() => { const q = Object.keys(localStorage).filter((k) => k.startsWith('wrizo.mobile.waiting.')).flatMap((k) => JSON.parse(localStorage.getItem(k)).notes); const w = Object.keys(localStorage).filter((k) => k.startsWith('wrizo.mobile.note.')).map((k) => localStorage.getItem(k))[0] || ''; const strokes = q[0]?.strokes || []; return { notes: q.length, lines: strokes.length, points: strokes.reduce((n, s) => n + s.points.length, 0), strokes, was: w.length, wasHasLines: /points/.test(w) }; })()");
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await openAt('/m/?anew');
    await js(`(() => { window.__line = ${LINE}; return null; })()`);
    for (let i = 0; i < 400; i += 50) await js(`(() => { for (let i = ${i}; i < ${i + 50}; i += 1) window.__line(null, i, false); return null; })()`);
    await sleep(1500);
    const full = await held(), bytes = await mine();
    const close = full.strokes.flatMap((s) => s.points.slice(1).map((p, k) => Math.hypot(p.x - s.points[k].x, p.y - s.points[k].y) * 390)).filter((d) => d < 0.3).length;
    const long = full.strokes.flatMap((s) => s.points).filter((p) => String(p.x).replace(/^-?\d+\.?/, '').length > 4 || String(p.y).replace(/^-?\d+\.?/, '').length > 4).length;
    ok('L1 the whole drawing, 400 lines, stays under 700 KB in the phone\'s small store', full.lines === 400 && bytes < 700 * 1024, { lines: full.lines, points: full.points, bytes });
    ok('L2 a point is kept to four decimals, and none nearer than a third of a pixel to the last', long === 0 && close === 0 && full.points > 400 * 10, { long, close, points: full.points });
    // a move of the living line, with the processor four times slower
    await app.cdp('Emulation.setCPUThrottlingRate', { rate: 4 });
    const cost = await js("(() => { const t = window.__line(null, 401, true); const times = []; for (let k = 1; k <= 40; k += 1) { const a = performance.now(); t.fire('pointermove', t.x + k * 2, t.y + (k % 2) * 4); times.push(performance.now() - a); } t.fire('pointerup', t.x + 80, t.y); times.sort((a, b) => a - b); return { middle: Math.round(times[20] * 100) / 100, most: Math.round(times[37] * 100) / 100 }; })()");
    await app.cdp('Emulation.setCPUThrottlingRate', { rate: 1 });
    ok('L3 with 400 lines on the sheet a move of the living line costs under 4 ms at four times slower', cost.middle < 4 && cost.most < 4, cost);
    await sleep(800);
    const before = await held();
    await openAt('/m/?anew');
    await js(`(() => { window.__line = ${LINE}; window.__line(null, 402, false); return null; })()`);
    await sleep(800);
    const back = await held();
    ok('L4 "where she was" holds only the Note\'s id, and she finds every line again within ten minutes', !before.wasHasLines && before.was < 400 && back.lines === before.lines + 1 && back.notes === 1, { was: before.was, has: before.wasHasLines, before: before.lines, back: back.lines, notes: back.notes });
  });
} catch (e) { console.log(`FAIL  the walk stopped: ${e.message}`); } finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-INK-LOAD VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
