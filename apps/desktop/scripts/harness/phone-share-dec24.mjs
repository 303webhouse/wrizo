// SHARE (MOBILE-B; Fable, hand-over-brief-dec24.md, part 1): one mark on what she has open; the phone's own share sheet with a clean picture of it, named after it. 390 x 844, the built phone at /m/ against a
// stand-in account and a stand-in share sheet. The app sends nothing anywhere itself; nothing is written.
//   S1  a Section: one mark, one picture, clean, named after it
//   S2  a long one: ten pictures, and it says so first
//   S3  a Board, whole
//   S4  a person, under their name
//   S5  where files can't be shared, the press saves the picture
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-share-<screen>.jpg.
// Run:  node apps/desktop/scripts/harness/phone-share-dec24.mjs   (after build:web; on a runner, or a box turn on this machine)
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
// the phone's share sheet, stood in: what is handed to it is opened and kept, to be looked at
const FAKE = `(() => { window.__shared = []; window.__can = true;
  navigator.canShare = (d) => window.__can && !!(d && d.files);
  navigator.share = async (d) => { const out = []; for (const f of d.files) { const p = await createImageBitmap(f); out.push({ name: f.name, type: f.type, w: p.width, h: p.height }); } window.__files = d.files; window.__shared.push(out); };
  window.__saved = []; const press = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) window.__saved.push(this.download); else press.call(this); }; })();`;
put('projects', { id: 'pj-salt', title: 'The Salt Road', type: 'creative', storyPlanId: null, createdAt: AT, updatedAt: AT });
const WORDS = 'Maren Oake came down before the boats.\nThe count came out one higher at dusk.';
put('journalEntries', page('s-one', WORDS, 0, { name: 'Chapter One', marks: [{ id: 'cm', q: 'came down before', pre: 'Maren Oake ', post: ' the boats.\nThe count c', c: 2, note: 'How early?', at: AT }] }));
put('journalEntries', page('s-long', Array.from({ length: 700 }, (_, i) => `The bell rang ${i + 1} times over the water.`).join('\n'), 1, { name: 'The Long One' }));
put('journalEntries', board('b-harbor', 'The Harbor', Array.from({ length: 14 }, (_, i) => card(`c${i}`, `Card ${i + 1}\nSomething about the tide.`, 0.05 + i * 0.1, {}))));
put('journalEntries', board('b-people', 'People', [def('person', 'Person', [{ id: 'born', name: 'Born', type: 'text' }]), card('maren', 'Maren Oake\nKeeps the harbor.', 0.1, { cardKind: 'person', fields: { born: 'Ledger 391' } })]));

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
    const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-share-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80, captureBeyondViewport: true })).data, 'base64'));
    const words = () => js("(document.querySelector('.mc-body')?.innerText || '').slice(0, 1200)");
    const there = () => js("Array.from(document.querySelectorAll('[data-mc-oncomputer]'), (e) => e.textContent)");
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: FAKE });
    await app.cdp('Page.navigate', { url: url + '/m/' }); await sleep(800);
    await until("document.querySelector('.mc-bar')", 30000);
    await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('b-harbor')", 30000);

    const press = async (sel, wait = 500) => { await js(`document.querySelector(${JSON.stringify(sel)})?.click(); null`); await sleep(wait); };
    const shared = async (n) => { await until(`window.__shared.length >= ${n}`, 30000); return js(`window.__shared[${n - 1}] ?? null`); };
    // what is in a picture: dark pixels (her words) and pixels of the comment's rose ground
    const inside = () => js("(async () => { const p = await createImageBitmap(window.__files[0]); const c = document.createElement('canvas'); c.width = p.width; c.height = p.height; const x = c.getContext('2d'); x.drawImage(p, 0, 0); const d = x.getImageData(0, 0, p.width, p.height).data; let dark = 0, rose = 0; for (let i = 0; i < d.length; i += 4) { const [r, g, b] = [d[i], d[i + 1], d[i + 2]]; if (r < 110 && g < 110 && b < 110) dark++; else if (r > 225 && g > 195 && g < 222 && b > 200 && b < 232 && r - g > 22) rose++; } return { dark, rose }; })()");
    await goto('#/doc/s-one/read', "document.querySelector('[data-mc-share]')");
    const marks = await js("Array.from(document.querySelectorAll('[data-mc-share]'), (e) => e.getAttribute('aria-label'))");
    await press('[data-mc-share]', 1500);
    const one = await shared(1), seen = await inside();
    await frame('section');
    ok('S1 one mark, Share; a Section goes as one clean picture named after it: her words, no comment color', JSON.stringify(marks) === JSON.stringify(['Share']) && one?.length === 1 && one[0].name === 'Chapter One.png' && one[0].type === 'image/png' && one[0].w >= 900 && Math.max(one[0].w, one[0].h) <= 3000 && seen.dark > 500 && seen.rose < 50, { marks, one, seen });
    await goto('#/doc/s-long/read', "document.querySelector('[data-mc-share]')");
    await press('[data-mc-share]', 200);
    await until("document.querySelector('[data-mc-sharesome]')", 40000);
    const line = await js("document.querySelector('[data-mc-sharesome]')?.textContent ?? ''"), before = await js('window.__shared.length');
    await press('[data-mc-sharego]', 500);
    const many = await shared(2);
    ok('S2 a long Section goes as ten pictures, and says so before the sheet opens', /^10 of \d+ pictures will go\.$/.test(line) && before === 1 && many?.length === 10 && many.every((p) => Math.max(p.w, p.h) <= 3000) && many[0].name === 'The Long One 1.png', { line, before, n: many?.length, first: many?.[0] });
    await goto('#/board/b-harbor/wall', "document.querySelector('[data-mc-share]')");
    await press('[data-mc-share]', 1500);
    const wall = await shared(3);
    ok('S3 a Board goes whole, one picture, no longer than 3,000 either way', wall?.length === 1 && wall[0].name === 'The Harbor.png' && Math.max(wall[0].w, wall[0].h) <= 3000 && wall[0].h > wall[0].w * 1.2, { wall });
    await goto('#/card/b-people/maren', "document.querySelector('[data-mc-share]')");
    await press('[data-mc-share]', 1500);
    const who = await shared(4);
    ok('S4 a person goes under their name', who?.[0]?.name === 'Maren Oake.png', { who });
    await js('window.__can = false; null');
    await press('[data-mc-share]', 2500);
    const saved = await js('window.__saved'), still = await js('window.__shared.length');
    ok('S5 where a phone cannot share files, the press saves the picture', JSON.stringify(saved) === JSON.stringify(['Maren Oake.png']) && still === 4, { saved, still });
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-SHARE VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
