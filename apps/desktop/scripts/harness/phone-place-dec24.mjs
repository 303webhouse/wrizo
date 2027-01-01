// A PLACE'S OWN PAGE ON THE PHONE (MOBILE-B; Fable, next-wave-3-brief-dec24.md, part 7: "the same shape: its picture or its spot on the map, its facts, every line that names it"). 390 x 844, the built phone at /m/
// against a stand-in account. The phone only reads; nothing is written.
//   Q1  the page: name, picture, words, facts
//   Q2  its spot on the map, alone
//   Q3  the lines, counted
//   Q4  another kind of Card opens as before
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-place-<screen>.jpg.
// Run:  node apps/desktop/scripts/harness/phone-place-dec24.mjs   (after build:web; on a runner, or a box turn on this machine)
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
// a 40 x 30 green picture, made here so that its checksums are right
const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; } return (~c) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const body = Buffer.concat([Buffer.from(type), data]); const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body)); return Buffer.concat([len, body, sum]); };
const head = Buffer.alloc(13); head.writeUInt32BE(40, 0); head.writeUInt32BE(30, 4); head.set([8, 2, 0, 0, 0], 8);
const rows = Buffer.concat(Array.from({ length: 30 }, () => Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({ length: 40 }, () => [34, 119, 68]).flat())])));
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', head), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]);
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const card = (id, text, y, extra) => ({ id, kind: 'text', x: 0.3, y, w: 0.2, h: 0.08, z: 1, text, ...extra });
const board = (id, text, boxes) => ({ id, text, projectId: 'pj-salt', pageType: 'board', source: 'page', origin: 'project', boxes, createdAt: AT, updatedAt: AT });
const page = (id, text, order, pageSettings) => ({ id, text, projectId: 'pj-salt', origin: 'project', source: 'page', orderIndex: order, createdAt: AT, updatedAt: AT, pageSettings });
const builds = (kind, boardId, more = {}) => ({ kind, board: { id: boardId, at: AT }, ...more });
put('projects', { id: 'pj-salt', title: 'The Salt Road', type: 'creative', storyPlanId: null, createdAt: AT, updatedAt: AT });
const field = (id, name, type) => ({ id, name, type });
put('journalEntries', page('s-one', 'They came down to the Harbour before the boats.\nNobody spoke.', 0, { name: 'Chapter One' }));
put('journalEntries', page('s-two', 'By noon the **Harbour** was shut.', 1, { name: 'Chapter Two' }));
put('journalEntries', board('b-map', 'Varn', [
  { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, land: { held: lands.hold(lands.roll('island', 3)), at: AT } },
  def('studio-place', 'Place', [field('condition', 'Condition', 'text'), field('picture', 'Picture', 'link')]),
  card('harbour', 'Harbour\nShut in winter.', 0.2, { cardKind: 'studio-place', fields: { condition: 'Silting up', picture: { e: 'b-map', b: 'ph1' } } }),
  card('fen', 'Fen End', 0.4, { cardKind: 'studio-place' }),
  card('oake', 'Oake', 0.5, { cardKind: 'house' }),
  { id: 'ph1', kind: 'text', x: 0.7, y: 0.1, w: 0.2, h: 0.1, z: 3, text: '', file: `file:${PIC}` },
]));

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
      const since = JSON.parse(body || '{}').lastSyncAt;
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
    const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-place-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: true })).data, 'base64'));
    const words = () => js("(document.querySelector('.mc-body')?.innerText || '').slice(0, 1200)");
    const there = () => js("Array.from(document.querySelectorAll('[data-mc-oncomputer]'), (e) => e.textContent)");
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await app.cdp('Page.navigate', { url: url + '/m/' }); await sleep(800);
    await until("document.querySelector('.mc-bar')", 30000);
    await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('b-map')", 30000);

    const title = () => js("document.querySelector('.mc-head .mc-h')?.textContent ?? ''");
    await goto('#/card/b-map/harbour', "document.querySelector('.mc-body')");
    await until("(document.querySelector('.mc-person img.mc-card-photo')?.naturalWidth ?? 0) > 0", 20000);
    await until("(document.querySelector('.mc-person img[data-mc-land]')?.naturalWidth ?? 0) > 0", 40000);
    await until("document.querySelectorAll('[data-mc-line]').length > 0", 15000);
    await frame('place');
    const head = await title(), body = await words(), picture = await js("document.querySelector('.mc-person img.mc-card-photo')?.naturalWidth ?? 0");
    ok('Q1 a Place Card opens as its page: the name, the picture, the words and the facts', head === 'Harbour' && picture > 0 && body.includes('Shut in winter.') && body.includes('Silting up'), { head, picture, body: body.slice(0, 300) });
    const spot = await js("(() => { const i = document.querySelector('.mc-person img[data-mc-land]'); return i ? { wide: i.naturalWidth, places: Array.from(document.querySelectorAll('.mc-person [data-mc-place]'), (p) => p.textContent) } : null; })()");
    ok('Q2 its spot on the map: the land with that place alone marked', !!spot && spot.wide >= 480 && JSON.stringify(spot.places) === JSON.stringify(['Harbour']), { spot });
    const lines = await js("Array.from(document.querySelectorAll('[data-mc-line]'), (e) => e.textContent.trim())"), count = await js("document.querySelector('[data-mc-count]')?.textContent ?? ''"), kin = await js("document.querySelectorAll('[data-mc-kin]').length");
    ok('Q3 every line that names it, counted, with no family', JSON.stringify(lines) === JSON.stringify(['They came down to the Harbour before the boats.', 'By noon the Harbour was shut.']) && /2 Lines/.test(count) && kin === 0, { lines, count, kin });
    await goto('#/card/b-map/oake', "document.querySelector('.mc-card-open')");
    const other = await title(), page1 = await js("!!document.querySelector('.mc-person')");
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok('Q4 a Card that is neither a person nor a place opens as a Card, as before', other === 'Card' && !page1, { other, page1 });
    ok('Q4 a Card that is neither a person nor a place opens as a Card, as before', other === 'Note' && !page1, { other, page1 });
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-PLACE VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
