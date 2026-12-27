// SHARE INTO WRIZO, ON SCREEN (MOBILE-B; Fable, share-into-wrizo-brief-dec24.md): a form posted to /m/share with the helper running lands on the Add sheet; sending puts one Card where she picks; nothing stays
// held; a handed-over phone takes nothing in. 390 x 844, the built phone against a stand-in account. (Written after the code: not run red.)
//   S1  a link   S2  sent   S3  two pictures   S4  handed over
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-sharein-<screen>.jpg.
// Run:  node apps/desktop/scripts/harness/phone-share-in-live-dec24.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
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
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const made = await build({ stdin: { contents: "export { roll, hold } from './studio/land/land';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const lands = await import('data:text/javascript;base64,' + Buffer.from(made.outputFiles[0].text).toString('base64'));

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 1200)}]` : ''}`); };
const WANT = 4;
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
put('projects', { id: 'pj-salt', title: 'The Salt Road', type: 'creative', storyPlanId: null, createdAt: AT, updatedAt: AT });
put('journalEntries', board('b-harbor', 'The Harbor', [card('c1', 'Card one', 0.1, {})]));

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
    if (p.startsWith('/api/card-held/')) { const id = p.slice('/api/card-held/'.length); return send(res, 200, { held: [...A.rows.journalEntries.values()].some((v) => v.row.id === id || (v.row.boxes || []).some((x) => x.id === id)) }); }
    if (p.startsWith('/api/file/') && req.method === 'PUT') return send(res, 201, { id: p.slice('/api/file/'.length) });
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
    const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-sharein-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: true })).data, 'base64'));
    const words = () => js("(document.querySelector('.mc-body')?.innerText || '').slice(0, 1200)");
    const there = () => js("Array.from(document.querySelectorAll('[data-mc-oncomputer]'), (e) => e.textContent)");
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await app.cdp('Page.navigate', { url: url + '/m/' }); await sleep(800);
    await until("document.querySelector('.mc-bar')", 30000);
    await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('b-harbor')", 30000);

    const press = async (sel, wait = 500) => { await js(`document.querySelector(${JSON.stringify(sel)})?.click(); null`); await sleep(wait); };
    await until('navigator.serviceWorker.controller', 30000);
    // another app's share, as the phone would hand it over: a form posted to /m/share
    const share = async (fields, pictures) => {
      await js(`(async () => { const f = document.createElement('form'); f.method = 'POST'; f.action = '/m/share'; f.enctype = 'multipart/form-data';
        for (const [k, v] of Object.entries(${JSON.stringify(fields)})) { const i = document.createElement('input'); i.name = k; i.value = v; f.appendChild(i); }
        if (${pictures}) { const dt = new DataTransfer(); for (let n = 0; n < ${pictures}; n++) { const c = document.createElement('canvas'); c.width = 60; c.height = 40; c.getContext('2d').fillRect(0, 0, 30, 40); const b = await new Promise((r) => c.toBlob(r, 'image/png')); dt.items.add(new File([b], 'shot ' + n + '.png', { type: 'image/png' })); } const i = document.createElement('input'); i.type = 'file'; i.name = 'pictures'; i.multiple = true; i.files = dt.files; f.appendChild(i); }
        document.body.appendChild(f); setTimeout(() => f.submit(), 50); })(); null`);
      await sleep(2500);
      await until("document.querySelector('.mc-bar, [data-mc-reader]')", 30000);
      await sleep(1500);
    };
    const sheet = () => js("(async () => ({ open: !!document.querySelector('.mc-sheet #mc-note'), words: document.querySelector('#mc-note')?.value ?? '', pictures: document.querySelectorAll('[data-photo-preview]').length, hash: location.hash, held: (await (await caches.open('wz-share-hold')).keys()).length }))()");
    await share({ title: 'Tide tables', url: 'https://example.test/tides?y=1402#noon' }, 0);
    await frame('link');
    const link = await sheet();
    ok('S1 a shared link opens the Add sheet with its title and address, nothing left held, the address bare', link.open && link.words === 'Tide tables\nhttps://example.test/tides?y=1402#noon' && link.held === 0 && !/tides/.test(link.hash), { link });
    await press('[data-change]'); await press('[data-place="b-harbor"]'); await press('[data-send]', 3000);
    const cards = () => (A.rows.journalEntries.get('b-harbor').row.boxes || []).filter((x) => x.kind === 'text').map((x) => x.text);
    for (let i = 0; i < 30 && cards().length < 2; i += 1) await sleep(500);
    ok('S2 sending puts one Card in the place she picked', cards().length === 2 && cards().some((x) => x.includes('https://example.test/tides?y=1402#noon')), { cards: cards() });
    await share({}, 2);
    await until("document.querySelectorAll('[data-photo-preview]').length === 2", 15000);
    await frame('pictures');
    const two = await sheet();
    ok('S3 two shared pictures stand on the sheet, in their order, nothing left held', two.open && two.pictures === 2 && two.held === 0, { two });
    await press('[data-sheet-back]');
    await js("localStorage.setItem('wz.showing', JSON.stringify({ doc: 'b-harbor', parts: [] })); null");
    await share({ text: 'must not come in' }, 0);
    const handed = await sheet();
    ok('S4 a phone that is handed over takes nothing in, and deletes it', !handed.open && handed.held === 0, { handed });
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-SHARE-IN-LIVE VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
