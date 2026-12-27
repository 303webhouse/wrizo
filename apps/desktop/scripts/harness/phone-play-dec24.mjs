// A BOARD PLAYS ON THE PHONE (MOBILE-B; Fable, Dec 24, 7:36 pm: the same player, fetched at the press, full screen, turned either way; right goes on, left back, the middle stops; no saving as a video). 390 x 844,
// the built phone at /m/ against a stand-in account. Nothing is written.
//   Q1  the mark   Q2  full screen   Q3  the presses   Q4  turned   Q5  closing
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-play-<screen>.jpg.
// Run:  node apps/desktop/scripts/harness/phone-play-dec24.mjs   (after build:web; on a runner, or a box turn on this machine)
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
const line = (p, q, r, t) => ({ points: [{ x: p, y: q }, { x: r, y: t }] });
const sheet = (id, x, y, g, strokes) => ({ id, kind: 'ink', sheet: 'frame', x, y, w: 0.3, h: 0.16875, z: 1, groupId: g, strokes });
const note = (id, x, y, g, text) => ({ id, kind: 'text', x, y, w: 0.3, h: 0.09, z: 1, groupId: g, text });
put('journalEntries', board('b-play', 'The Kettle', [
  sheet('s1', 0.02, 0.02, 'g1', [line(0.1, 0.45, 0.9, 0.45), line(0.3, 0.45, 0.3, 0.2)]), note('n1', 0.02, 0.2, 'g1', 'The kettle boils. 9s'),
  sheet('s2', 0.35, 0.02, 'g2', [line(0.2, 0.1, 0.8, 0.1)]), note('n2', 0.35, 0.2, 'g2', 'She turns to the window. 9s'),
  sheet('s3', 0.68, 0.02, 'g3', [line(0.1, 0.1, 0.9, 0.5)]), note('n3', 0.68, 0.2, 'g3', 'Morning. 9s'),
]));
put('journalEntries', board('b-one', 'One Frame', [sheet('o1', 0.05, 0.05, 'o', [line(0.1, 0.1, 0.5, 0.5)])]));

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
    const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-play-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: true })).data, 'base64'));
    const words = () => js("(document.querySelector('.mc-body')?.innerText || '').slice(0, 1200)");
    const there = () => js("Array.from(document.querySelectorAll('[data-mc-oncomputer]'), (e) => e.textContent)");
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await app.cdp('Page.navigate', { url: url + '/m/' }); await sleep(800);
    await until("document.querySelector('.mc-bar')", 30000);
    await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('b-play')", 30000);

    const player = () => js("(() => { const a = document.querySelector('[data-anim]'); if (!a) return null; const r = a.getBoundingClientRect(); return { frame: +a.dataset.animFrame, playing: a.hasAttribute('data-anim-playing'), w: Math.round(r.width), h: Math.round(r.height), save: !!a.querySelector('[data-anim-act=save]') }; })()");
    const tap = async (share) => { await js(`(() => { const st = document.querySelector('.wz-anim-stage'), r = st.getBoundingClientRect(); st.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + r.width * ${share}, clientY: r.top + r.height / 2 })); })(); null`); await sleep(350); };
    await goto('#/board/b-one/wall', "document.querySelector('[data-card], .mc-body')");
    const one = await js("!!document.querySelector('[data-mc-play]')");
    await goto('#/board/b-play/wall', "document.querySelector('[data-mc-play]')");
    ok('Q1 a Board with two or more Sheets has a Play mark; one Sheet has none', !one && await js("!!document.querySelector('[data-mc-play]')"), { one });
    await js("document.querySelector('[data-mc-play]').click(); null");
    await until("document.querySelector('[data-anim]')", 30000); await sleep(1200);
    await frame('playing');
    const up = await player();
    ok('Q2 it plays full screen, with no saving as a video on a phone', !!up && up.frame === 0 && up.playing && up.w === 390 && up.h === 844 && !up.save, { up });
    await tap(0.85); const on = await player(); await tap(0.1); const back = await player(); await tap(0.5); const held = await player(); await tap(0.5); const going = await player();
    ok('Q3 a press at the right goes on, at the left back, in the middle stops and starts', on.frame === 1 && back.frame === 0 && !held.playing && going.playing, { on, back, held, going });
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 1, mobile: true }); await sleep(900);
    await frame('turned');
    const turned = await player(), painted = await js("(() => { const c = document.querySelector('.wz-anim-stage canvas'); return c ? [c.width, c.height] : null; })()");
    ok('Q4 turned on its side it fills the screen', turned.w === 844 && turned.h === 390 && !!painted && painted[0] >= 844, { turned, painted });
    await js("document.querySelector('[data-anim-act=close]').click(); null"); await sleep(600);
    ok('Q5 closing leaves her on the Board', !(await player()) && await js("location.hash === '#/board/b-play/wall' && !!document.querySelector('[data-mc-play]')"));
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-PLAY VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
