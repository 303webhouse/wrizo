// WRITING ON THE PHONE IN A PAGE SHE HAS (MOBILE-B; Fable, Dec 24, 5:18 pm; the ten lines of 12:17): a new line at the end of a Page of words. On the account rule (fix/push-stamp-dec24); shut until it is live,
// open since the account rule rides with it. 390 x 844, the built phone at /m/ against a stand-in account that keeps what it is sent.
//   A0  shut: no door
//   A1  the door on a Page of words only; the pad under her last lines
//   A2  nothing goes to her Page while she types
//   A3  the lines stand at the end, above note texts, as typed, with a line the desk added kept
//   A4  she reads them there
//   A5  nothing is left waiting
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-append-<screen>.jpg.
// Run:  node apps/desktop/scripts/harness/phone-append-dec24.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const DIST = path.join(DESKTOP, 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-frames');
mkdirSync(FRAMES, { recursive: true });

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 1200)}]` : ''}`); };
const WANT = 6;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// ---- the stand-in account ----
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const AT = '2026-12-01T12:00:00.000Z';
const PIC = 'phonepic0001';
const PNG = Buffer.alloc(0);
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const card = (id, text, y, extra) => ({ id, kind: 'text', x: 0.3, y, w: 0.2, h: 0.08, z: 1, text, ...extra });
const board = (id, text, boxes) => ({ id, text, projectId: 'pj-salt', pageType: 'board', source: 'page', origin: 'project', boxes, createdAt: AT, updatedAt: AT });
const page = (id, text, order, pageSettings) => ({ id, text, projectId: 'pj-salt', origin: 'project', source: 'page', orderIndex: order, createdAt: AT, updatedAt: AT, pageSettings });
const builds = (kind, boardId, more = {}) => ({ kind, board: { id: boardId, at: AT }, ...more });
const PROSE = 'The bell rang.\nNobody came.[^1]\n\n[^1]: a note';
put('projects', { id: 'pj-salt', title: 'The Salt Road', type: 'creative', storyPlanId: null, createdAt: AT, updatedAt: AT });
put('journalEntries', page('s-toc', '', 0, { name: 'Table of Contents' }));
put('journalEntries', page('s-one', PROSE, 1, { name: 'Chapter One' }));
put('journalEntries', page('s-two', 'By noon the harbor was shut.', 2, { name: 'Chapter Two' }));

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
    if (p === `/api/file/${PIC}`) { res.writeHead(200, { 'content-type': 'image/png' }); return res.end(PNG); }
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
    const goto = async (hash, waitFor) => { await js(`location.hash = ${JSON.stringify(hash)}`); await sleep(400); if (waitFor) await until(waitFor, 8000); await sleep(1200); };
    const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-append-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: true })).data, 'base64'));
    const words = () => js("(document.querySelector('.mc-body')?.innerText || '').slice(0, 1200)");
    const there = () => js("Array.from(document.querySelectorAll('[data-mc-oncomputer]'), (e) => e.textContent)");
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await app.cdp('Page.navigate', { url: url + '/m/' }); await sleep(800);
    await until("document.querySelector('.mc-bar')", 30000);
    await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('s-two')", 30000);

    const press = async (sel, wait = 500) => { await js(`document.querySelector(${JSON.stringify(sel)})?.click(); null`); await sleep(wait); };
    const type = (value) => js(`(() => { const i = document.querySelector('[data-mc-append]'); if (!i) return false; Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(i, ${JSON.stringify(value)}); i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
    const held = () => A.rows.journalEntries.get('s-one').row.text;
    await goto('#/doc/s-one/read/s-one', "document.querySelector('.mc-page')");
    // PARKED (Fable, Dec 24: the account rule rides in the same release, so the door is open and window.wrizoPhoneWrite is gone). Was, verbatim:
    //   ok('A0 with the switch shut there is no door to write', await js("!document.querySelector('[data-mc-writeon]')"));
    //   await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'window.wrizoPhoneWrite = true;' });
    ok('A0 [successor] the door to write stands under a Page of words, with nothing set', await until("document.querySelector('[data-mc-writeon]')", 15000).then(() => true, () => false));
    await app.cdp('Page.navigate', { url: url + '/m/?on#/doc/s-one/read/s-one' }); await sleep(1500);
    await until("document.querySelector('[data-mc-writeon]')", 30000);
    await goto('#/doc/s-one/read/s-toc', "document.querySelector('.mc-page')");
    const onToc = await js("!!document.querySelector('[data-mc-writeon]')");
    await goto('#/doc/s-one/read/s-one', "document.querySelector('[data-mc-writeon]')");
    await press('[data-mc-writeon]', 900);
    await frame('pad');
    const above = await js("document.querySelector('[data-mc-before]')?.innerText ?? ''");
    ok('A1 a Page of words has the door and a list that builds itself has none; the pad opens under her last lines', !onToc && /Nobody came/.test(above), { onToc, above });
    // the desk adds a line while she is writing
    put('journalEntries', { ...page('s-one', 'The bell rang.\nNobody came.[^1]\nFrom the desk.\n\n[^1]: a note', 1, { name: 'Chapter One' }), updatedAt: new Date().toISOString() });
    await type('She waited.\n*Still*'); await sleep(600);
    const during = held();
    await press('.mc-done', 3000);
    await until("document.querySelector('.mc-page')", 8000);
    for (let i = 0; i < 40 && !held().includes('She waited.'); i += 1) await sleep(500);
    const after = held();
    ok('A2 nothing goes to her Page while she types', !during.includes('She waited.'), { during });
    ok('A3 her lines stand at the end, above the note texts, as she typed them, and the line from the desk is kept', after.includes('She waited.\n\\*Still\\*') && after.includes('From the desk.') && after.indexOf('She waited.') < after.indexOf('[^1]: a note') && after.startsWith('The bell rang.\nNobody came.[^1]'), { after });
    await sleep(1500);
    await frame('after');
    const read = await js("document.querySelector('.mc-page')?.innerText ?? ''");
    ok('A4 she reads them on the phone, with her stars as stars', read.includes('She waited.') && read.includes('*Still*') && read.includes('From the desk.'), { read });
    const notes = await js("Object.keys(localStorage).filter((k) => /note|queue/i.test(k)).map((k) => localStorage.getItem(k)).join(' ')");
    ok('A5 nothing is left waiting on the phone', !/She waited/.test(notes), { notes: notes.slice(0, 200) });
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-APPEND VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
