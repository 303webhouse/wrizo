// THE ICON'S PLUMBING (MOBILE-B; Fable, Dec 26, 3:43 pm): the manifest has a one-color icon for Android's own tinting, and a long press offers New Note, Photo, Drawing and Pages. M1: both manifests name a
// monochrome icon that is there, white on clear. M2: the phone's manifest names the four, each inside its scope. S1-S4: each opens where it says, on the built phone at /m/ (390 x 844) against a stand-in
// account. (A phone opens no camera without her press: Photo brings the sheet up with the camera's button holding the focus.)
// Run:  node apps/desktop/scripts/harness/phone-shortcuts-dec26.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 400)}]`}`); };
const WANT = 7;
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
    if (p.startsWith('/api/')) return send(res, 200, { rail: null, prefs: null });
    let file = path.join(DIST, p);
    if (!file.startsWith(DIST)) { res.writeHead(404); return res.end(); }
    if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!existsSync(file)) file = path.join(DIST, 'index.html');
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(await readFile(file));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` })));
}
const manifest = (p) => { try { return JSON.parse(readFileSync(path.join(DIST, p), 'utf8')); } catch { return null; } };
const { server, url } = await serve();

try {
  const root = manifest('manifest.webmanifest'), phone = manifest('m/manifest.webmanifest');
  const mono = [root, phone].map((m) => m?.icons?.find((i) => i.purpose === 'monochrome')?.src ?? null);
  ok('M1 both manifests name a one-color icon, and it is there', mono.every((s) => s && existsSync(path.join(DIST, s))), { mono });
  // every icon the two manifests name is there, at the size it says (a PNG's width and height stand in its first chunk)
  const wrong = [root, phone].flatMap((m) => m?.icons ?? []).filter((i) => { const f = path.join(DIST, i.src); if (!existsSync(f)) return true; const b = readFileSync(f); return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}` !== i.sizes; });
  ok('M3 every icon the manifests name is there, at the size it says', wrong.length === 0, wrong);
  const four = phone?.shortcuts ?? [];
  ok('M2 a long press offers New Note, Photo, Drawing and Pages, each inside the phone\'s scope', four.map((s) => s.name).join() === 'New Note,Photo,Drawing,Pages' && four.every((s) => s.url.startsWith(phone.scope) && s.icons?.length), four);
  await withHarness(async (app) => {
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.pathname.indexOf('/m/') === 0 && !/[?&]anew/.test(location.search)) history.replaceState(history.state, '', location.pathname + (location.search ? location.search + '&' : '?') + 'anew=0' + location.hash);" });   // THE OLD FRAME, asked for by name (MOBILE-B, Dec 27; Fable, 4:41 am: the new phone is the phone; `?anew=0` keeps the old frame, which still serves the tablet, and this check reads it)
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(120); } return false; };
    const openAt = async (u) => { await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200); await app.cdp('Page.navigate', { url: url + u }); await sleep(800); await until("document.querySelector('.mc-bar, .mc-sheet, [data-sketch-page]')", 30000); await sleep(1500); };
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await openAt(four[0]?.url ?? '/m/#/new');
    const note = await js("({ sheet: !!document.querySelector('#mc-note'), focus: document.activeElement?.id ?? null, hash: location.hash })");
    ok('S1 New Note: the note is open with the cursor in it', note.sheet && note.focus === 'mc-note', note);
    await openAt(four[1]?.url ?? '/m/#/new/photo');
    const photo = await js("({ sheet: !!document.querySelector('#mc-note'), focus: document.activeElement?.hasAttribute('data-photo') ?? false })");
    ok('S2 Photo: the note is open with the camera\'s button holding the focus, and no keyboard', photo.sheet && photo.focus, photo);
    await openAt(four[2]?.url ?? '/m/#/sketch');
    ok('S3 Drawing: the pad is open', await js("!!document.querySelector('[data-sketch-page]')"));
    await openAt(four[3]?.url ?? '/m/#/library/docs');
    ok('S4 Pages: her list of Pages', await js("location.hash.startsWith('#/library') && !!document.querySelector('.mc-find, .mc-list')"));
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-SHORTCUTS VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
