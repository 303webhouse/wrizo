// A KEPT FACE ON A TRAIN (MOBILE-B; Fable, Dec 27, 2:43 am): the drawing is fetched as soon as the phone holds a kept value, each only where one is held: the Faces' for a face, the Silhouettes' for a
// person. On the built phone at /m/ (390 x 844) against a stand-in account.
// Run:  node apps/desktop/scripts/harness/phone-kept-face-dec27.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'frames-kept-face');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 600)}]`}`); };
const WANT = 2;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const at = (day) => `2026-12-${String(day).padStart(2, '0')}T10:00:00.000Z`;
const row = (id, day, more) => ({ id, text: '', projectId: null, source: 'page', origin: 'loose', createdAt: at(day), updatedAt: at(day), ...more });
const person = (value) => ({ id: 'b-people', pageType: 'board', text: 'People', projectId: null, source: 'page', origin: 'loose', createdAt: at(10), updatedAt: new Date().toISOString(), boxes: [{ id: 'maren', kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: 'Maren Oake', cardKind: 'person', fields: { portrait: value } }] });
const FACE = { e: '', face: { v: 1, head: 'oval', extras: [], age: 0.5, weight: 0 } };
const SIL = { e: '', sil: { v: 1, face: 'f1', hair: 'h1', beard: 'none', hat: 'none', build: 'b1', clothes: 'c1', item: 'none' } };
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
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.pathname.indexOf('/m/') === 0 && !/[?&]anew/.test(location.search)) history.replaceState(history.state, '', location.pathname + (location.search ? location.search + '&' : '?') + 'anew=0' + location.hash);" });   // THE OLD FRAME, asked for by name (MOBILE-B, Dec 27; Fable, 4:41 am: the new phone is the phone; `?anew=0` keeps the old frame, which still serves the tablet, and this check reads it)
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(150); } return false; };
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    // what the phone has fetched of each drawing, having only opened the app (no Card is opened)
    const fetchedFor = async (value) => {
      A.rows.journalEntries.clear();
      put('journalEntries', person(value));
      await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200);
      await app.cdp('Page.navigate', { url: `${url}/` }); await sleep(800); await js('localStorage.clear(); sessionStorage.clear(); null');
      await app.cdp('Page.navigate', { url: `${url}/m/` }); await sleep(1500);
      await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('b-people')", 40000);
      await sleep(6000);
      return js("(() => { const got = performance.getEntriesByType('resource').map((e) => e.name.split('/').pop()); return { face: got.some((n) => /^faceBitmap-/.test(n)), person: got.some((n) => /^(draw|kept)-/.test(n)) }; })()");
    };
    const face = await fetchedFor(FACE);
    ok('KF1 a kept Face has its drawing fetched as soon as the phone holds it, so it is there with no signal; the Silhouettes\' is not', face.face === true && face.person === false, face);
    const sil = await fetchedFor(SIL);
    ok('KF2 a kept person from the Silhouettes has theirs, and the Faces\' is not fetched', sil.person === true && sil.face === false, sil);
  });
} catch (e) { console.log(`FAIL  the walk stopped: ${e.message}`); } finally { server.close(); }
const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-KEPT-FACE VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
