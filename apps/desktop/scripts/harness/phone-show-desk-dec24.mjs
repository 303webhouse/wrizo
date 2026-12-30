// THE DESK'S DOOR TO SHOW (MOBILE-B; Fable, Dec 24, 4:53 pm: Publish, in the row with Copy Text and Export; a touch screen only; behind the same switch). A wide tablet: the same Show and reader as the phone, in one
// column, and back to the Page on the desk. Against a stand-in account. Nothing of hers is written.
//   D0  the door stands (the switch opened, Dec 24)
//   D1  the door beside Copy Text
//   D2  Show and the reader, on a wide screen
//   D3  back to the Page on the desk
//   D4  a mouse: no door
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-deskshow-<screen>.jpg.
// Run:  node apps/desktop/scripts/harness/phone-show-desk-dec24.mjs   (after build:web; on a runner, or a box turn on this machine)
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
put('journalEntries', page('s-toc', '', 0, { name: 'Table of Contents' }));
put('journalEntries', page('s-one', 'Maren Oake came down before the boats.', 1, { name: 'Chapter One', marks: [{ id: 'cm', q: 'came down', pre: 'Maren Oake ', post: ' before the boats.', c: 2, note: 'Private thought.', at: AT }] }));
put('journalEntries', page('s-two', 'By noon the harbor was shut.', 2, { name: 'Chapter Two' }));
put('journalEntries', page('s-mine', 'Do not show this to anyone.', 3, { name: 'Notes To Self' }));

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
function serve() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    let body = '';
    for await (const chunk of req) body += chunk;
    if (p === '/auth/signup-status') return send(res, 200, { open: true });
    if (p === '/auth/login') return JSON.parse(body || '{}').password === 'stand-in' ? send(res, 200, { id: 'main', email: 'writer@example.test', name: 'main' }) : send(res, 401, { error: 'Invalid email or password' });
    if (p.startsWith('/auth/')) return send(res, 200, { id: 'main', email: 'writer@example.test', name: 'main' });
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
    const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-deskshow-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: true })).data, 'base64'));
    const words = () => js("(document.querySelector('.mc-body')?.innerText || '').slice(0, 1200)");
    const there = () => js("Array.from(document.querySelectorAll('[data-mc-oncomputer]'), (e) => e.textContent)");
    // a wide tablet: 1180 x 820, a finger for a pointer
    const size = (mobile) => app.cdp('Emulation.setDeviceMetricsOverride', { width: 1180, height: 820, deviceScaleFactor: 1, mobile }).then(() => app.cdp('Emulation.setTouchEmulationEnabled', { enabled: mobile, ...(mobile ? { maxTouchPoints: 5 } : {}) }));
    await size(true);
    const boot = async (at) => { await app.cdp('Page.navigate', { url: url + at }); await sleep(1800); };
    const press = async (sel, wait = 500) => { await js(`document.querySelector(${JSON.stringify(sel)})?.click(); null`); await sleep(wait); };
    const type = (sel, value) => js(`(() => { const i = document.querySelector(${JSON.stringify(sel)}); if (!i) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ${JSON.stringify(value)}); i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
    await boot('/');
    await js("localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); null");
    await boot('/?reorg=1');
    await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('s-two')", 30000);
    const publish = async () => { await boot('/?reorg=1#/page/s-one'); await until("document.querySelector('.reorg-top .desk-mode-strip [data-mode-key=\"publish\"]') && !document.querySelector('.wz-splash')", 60000); await sleep(800); await press('.reorg-top .desk-mode-strip [data-mode-key="publish"]', 1200); await until("document.querySelector('[data-reorg-pub]')", 15000); };
    // SUPERSEDED (EXPORT; Fable, Dec 25, the way out: the two Copies stand in the Export window, so Show stands beside Export), the old line verbatim:
    // const door = () => js("(() => { const b = document.querySelector('[data-pub-show]'); return b ? { words: b.textContent.trim(), beside: !!b.parentElement.querySelector('[data-pub-copy]') } : null; })()");
    const door = () => js("(() => { const b = document.querySelector('[data-pub-show]'); return b ? { words: b.textContent.trim(), beside: !!b.parentElement.querySelector('[data-pub-window]') } : null; })()");
    await publish();
    //> ok('D0 with the switch shut there is no door on the desk', await door() === null);
    // SUCCESSOR (MOBILE-B; Nick's yes, Dec 24, 5:12 pm: the switch is open)
    ok('D0 the door stands in Publish on a touch screen', !!(await door()));
    await frame('publish');   // (Publish is open already: opened again at the same address, its own press would shut it. Fable, the L118 join)
    const found = await door();
    // SUPERSEDED (EXPORT; Fable, Dec 25, the way out), the old line verbatim:
    // ok('D1 Publish has Show beside Copy Text on a touch screen', found?.words === 'Show' && found.beside, { found });
    ok('D1 Publish has Show beside Export on a touch screen', found?.words === 'Show' && found.beside, { found });
    await press('[data-pub-show]', 2500);
    await until("document.querySelector('[data-mc-pick]')", 20000);
    const picker = await js("({ path: location.pathname, hash: location.hash, picks: document.querySelectorAll('[data-mc-pick]').length })");
    for (const id of ['s-one', 's-two']) await press(`[data-mc-pick="${id}"]`, 100);
    await type('[data-mc-newcode]', '4321'); await sleep(150); await press('[data-mc-showgo]', 1500);
    await frame('reader');
    const read = await js("(() => { const p = document.querySelector('[data-mc-reader] .mc-page'); return p ? { wide: Math.round(p.getBoundingClientRect().width), words: document.querySelector('[data-mc-reader]').innerText } : null; })()");
    ok('D2 the same Show and reader, in one column on a wide screen', picker.path === '/m/' && picker.hash === '#/show/s-one' && picker.picks >= 3 && !!read && read.wide <= 680 && read.words.includes('harbor was shut'), { picker, read: read && read.wide });
    await press('[data-mc-done]'); await type('[data-mc-code]', '4321'); await sleep(100); await press('[data-mc-codego]', 3000);
    const home = await js("({ path: location.pathname, hash: location.hash, reader: !!document.querySelector('[data-mc-reader]') })");
    ok('D3 Done Reading returns her to that Page on the desk', home.path === '/' && home.hash === '#/page/s-one' && !home.reader, { home });
    await size(false);
    await publish();
    ok('D4 with a mouse for a pointer the desk has no door', await door() === null);
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-SHOW-DESK VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
