// THE TABLET'S TWO PANES (MOBILE-B; Fable, Dec 24, 7:15 pm: yes to the ten lines): a finger for a pointer and 700 px or more; lists at the left (320 px), what she opened at the right, each scrolling by itself; the installed
// app stays at any width, a browser tab keeps today's rule. The built app at /m/ against a stand-in account. Nothing is written.
//   P1  two panes   P2  opened at the right, the list stays   P3  another list leaves it   P4  a phone's width is one column   P5  held wide
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-panes-<screen>.jpg.
// Run:  node apps/desktop/scripts/harness/phone-panes-dec24.mjs   (after build:web; on a runner, or a box turn on this machine)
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
const WANT = 5;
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
put('journalEntries', page('s-one', Array.from({ length: 80 }, (_, i) => `Line ${i + 1} of the chapter.`).join('\n'), 0, { name: 'Chapter One' }));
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
    const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-panes-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: true })).data, 'base64'));
    const words = () => js("(document.querySelector('.mc-body')?.innerText || '').slice(0, 1200)");
    const there = () => js("Array.from(document.querySelectorAll('[data-mc-oncomputer]'), (e) => e.textContent)");
    const size = async (width, height, finger) => { await app.cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: finger }); await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: finger, ...(finger ? { maxTouchPoints: 5 } : {}) }); };
    // by an empty page first: the same address with another #… is no fresh load, and P5 reads what a fresh load does (Fable, the L118 join)
    const boot = async (at) => { await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200); await app.cdp('Page.navigate', { url: url + at }); await sleep(2000); };
    const panes = () => js("(() => { const l = document.querySelector('.mc-left'), r = document.querySelector('.mc-right'); return { two: !!document.querySelector('.mc-two'), path: location.pathname, left: l ? { wide: Math.round(l.getBoundingClientRect().width), words: l.innerText.slice(0, 600) } : null, right: r ? { wide: Math.round(r.getBoundingClientRect().width), words: r.innerText.slice(0, 600) } : null }; })()");
    await size(834, 1194, true);
    await boot('/m/#/desk');
    await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('b-harbor')", 30000);
    await sleep(1200);
    await frame('desk');
    const first = await panes();
    ok('P1 a tablet held upright stands in two panes: the list at the left, 320 wide', first.two && first.left?.wide === 320 && first.right?.wide > 480, { first });
    await goto('#/library/docs', "document.querySelector('.mc-left')");
    await goto('#/doc/s-one/read/s-one', "document.querySelector('.mc-right .mc-page')");
    await frame('read');
    const read = await panes();
    const scrolls = await js("(() => { const r = document.querySelector('.mc-right'), l = document.querySelector('.mc-left'); const before = l.scrollTop; r.scrollTop = 600; return { right: r.scrollTop, left: l.scrollTop - before, page: window.scrollY }; })()");
    ok('P2 what she opens stands at the right, her list stays, and the right scrolls by itself', /Line 1 of the chapter/.test(read.right?.words ?? '') && /Chapter One|The Salt Road/.test(read.left?.words ?? '') && !/Line 1 of the chapter/.test(read.left?.words ?? '') && scrolls.right > 300 && scrolls.left === 0 && scrolls.page === 0, { read, scrolls });
    await goto('#/board/b-harbor/wall', "document.querySelector('.mc-right [data-card]')");
    await goto('#/library/docs', "document.querySelector('.mc-left')");
    const board = await panes();
    ok('P3 another list at the left leaves what she had open at the right', /Card one/.test(board.right?.words ?? '') && /Chapter One|The Salt Road|The Harbor/.test(board.left?.words ?? ''), { board });
    await size(390, 844, true); await sleep(800);
    const phone = await panes();
    ok('P4 turned to a phone\'s width it is one column again', !phone.two, { phone });
    await size(1180, 820, true);
    await boot('/m/#/desk');
    const tab = await panes();
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "const mm = window.matchMedia.bind(window); window.matchMedia = (q) => (q.includes('display-mode: standalone') ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : mm(q));" });
    await boot('/m/#/desk');
    await until("document.querySelector('.mc-two')", 20000);
    await frame('wide');
    const app2 = await panes();
    ok('P5 held wide: a browser tab goes to the desk as today; the installed app stays, in two panes', tab.path === '/' && app2.path === '/m/' && app2.two, { tab: tab.path, app: app2.path, two: app2.two });
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-PANES VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
