// WHAT A PERSON'S PICTURE CARRIES (MOBILE-B; Fable, Dec 24, 4:24 pm): the name at the top, the Card's words and boxes and the family; never the lines she wrote about them. 390 x 844, the built phone at /m/ against a
// stand-in account and a stand-in share sheet; the words painted into the picture are written down as they are painted.
//   N1  the name at the top, with the words, boxes and family
//   N2  no line of her Pages
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-sharename-<screen>.jpg.
// Run:  node apps/desktop/scripts/harness/phone-share-name-dec24.mjs   (after build:web; on a runner, or a box turn on this machine)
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
const WANT = 2;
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
// the phone's share sheet, stood in: what is handed to it is opened and kept, to be looked at
const FAKE = `(() => { window.__shared = []; window.__can = true; window.__inked = []; const ink = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, x, y, ...r) { window.__inked.push([String(t), Math.round(y)]); return ink.call(this, t, x, y, ...r); };
  navigator.canShare = (d) => window.__can && !!(d && d.files);
  navigator.share = async (d) => { const out = []; for (const f of d.files) { const p = await createImageBitmap(f); out.push({ name: f.name, type: f.type, w: p.width, h: p.height }); } window.__files = d.files; window.__shared.push(out); };
  window.__saved = []; const press = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) window.__saved.push(this.download); else press.call(this); }; })();`;
put('projects', { id: 'pj-salt', title: 'The Salt Road', type: 'creative', storyPlanId: null, createdAt: AT, updatedAt: AT });
put('journalEntries', page('s-one', 'Maren Oake came down before the boats.', 0, { name: 'Chapter One' }));
put('journalEntries', board('b-people', 'People', [
  def('person', 'Person', [{ id: 'parent', name: 'Parent', type: 'link' }, { id: 'born', name: 'Born', type: 'text' }]),
  card('hesper', 'Hesper Fen', 0.1, { cardKind: 'person' }),
  card('maren', 'Maren Oake\nKeeps the harbor.', 0.3, { cardKind: 'person', fields: { born: 'Ledger 391', parent: { e: 'b-people', b: 'hesper' } } }),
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
    const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-sharename-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: true })).data, 'base64'));
    const words = () => js("(document.querySelector('.mc-body')?.innerText || '').slice(0, 1200)");
    const there = () => js("Array.from(document.querySelectorAll('[data-mc-oncomputer]'), (e) => e.textContent)");
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: FAKE });
    await app.cdp('Page.navigate', { url: url + '/m/' }); await sleep(800);
    await until("document.querySelector('.mc-bar')", 30000);
    await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('b-people')", 30000);

    await goto('#/card/b-people/maren', "document.querySelector('[data-mc-share]')");
    await until("document.querySelectorAll('[data-mc-line]').length > 0", 15000);
    const onScreen = await js("document.querySelector('.mc-body').innerText");
    await js("document.querySelector('[data-mc-share]').click(); null");
    await until('window.__shared.length >= 1', 30000);
    await frame('person');
    const inked = await js('window.__inked'), painted = inked.map((w) => w[0]).join(' '), top = [...inked].sort((p, q) => p[1] - q[1]).slice(0, 2).map((w) => w[0]).join(' ');
    ok('N1 the name stands at the top of the picture, over her words, boxes and family', top === 'Maren Oake' && /Keeps the harbor\./.test(painted) && /Ledger 391/.test(painted) && /Hesper Fen/.test(painted), { top, painted });
    ok('N2 the lines from her Pages stay home, though they stand on the screen', /came down before/.test(onScreen) && !/came down|before the boats|Lines|Chapter One/.test(painted), { painted });
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-SHARE-NAME VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
