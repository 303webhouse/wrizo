// A LINK, A PICTURE, WORDS AND A FILE FROM OUTSIDE (MOBILE-B; Fable, Dec 24, 1:06 am). The built app against a stand-in account. The drags are the browser's own (CDP Input.dispatchDragEvent) at a spot first
// shown to be what a pointer would reach; the pastes are the browser's own paste of its own clipboard (Ctrl+V). What a drag from another window carries is a person's hand proof.
//   B1  a link dropped on a Board's ground becomes a Card there: its title, then its address
//   B2  a pasted address becomes a Card
//   B3  words dropped and pasted add nothing, and the wall says its line
//   B4  a PDF dropped adds nothing and gets one line
//   S1  a link dropped into Sources becomes a Source Card on a new sources Board, listed under Not Cited Yet
//   S2  an address pasted there goes on the same Board
//   S3  a picture dropped into Sources becomes a Photo Card on that Board, and she is told where
//   S4  words dropped into Sources add nothing, with the wall's line
//   S5  a PDF dropped there adds nothing and gets one line
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-drop-<board|sources>.png
// Run:  node apps/desktop/scripts/harness/outside-drop-live-dec24.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import { deflateSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

Object.assign(process.env, { WS_PLACE: '1', WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(here, '..', '..', 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-frames');
mkdirSync(FRAMES, { recursive: true });

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 900)}]`}`); };
const WANT = 9;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = JSON.stringify;

const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])), files: new Map() };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const AT = '2026-12-01T12:00:00.000Z';
put('projects', { id: 'pj', title: 'The Salt Road', type: 'creative', storyPlanId: null, docSettings: { styleGuide: 'apa' }, createdAt: AT, updatedAt: AT });
put('journalEntries', { id: 'p-1', text: 'The count came out one higher.', projectId: 'pj', origin: 'project', source: 'page', orderIndex: 0, createdAt: AT, updatedAt: AT, pageSettings: { name: 'Chapter One' } });
put('journalEntries', { id: 'b-1', text: 'Harbour', projectId: null, origin: 'loose', source: 'page', pageType: 'board', createdAt: AT, updatedAt: AT, boxes: [{ id: 'k', kind: 'text', x: 0.04, y: 0.04, w: 0.22, h: 0.1, z: 1, text: 'The quay' }] });

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
function serve() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const raw = Buffer.concat(chunks);
    if (p === '/auth/signup-status') return send(res, 200, { open: true });
    if (p.startsWith('/auth/')) return send(res, 200, { id: 'main', email: '', name: 'main' });
    if (p === '/api/sync') {
      const b = JSON.parse(raw.toString('utf8') || '{}');
      for (const c of COLLECTIONS) for (const r of b.push?.[c] ?? []) { const have = A.rows[c].get(r.id); if (!have || r.updatedAt > have.row.updatedAt) put(c, r); }
      const pull = Object.fromEntries(COLLECTIONS.map((c) => [c, [...A.rows[c].values()].filter((v) => !b.lastSyncAt || v.at > b.lastSyncAt).map((v) => v.row)]));
      return send(res, 200, { serverTime: stamp(), pull: b.pull === false ? {} : pull, rejected: [] });
    }
    if (p.startsWith('/api/file/')) {
      const id = p.slice('/api/file/'.length);
      if (req.method === 'PUT') { A.files.set(id, raw); return send(res, 201, { id }); }
      const have = A.files.get(id);
      if (!have) return send(res, 404, { error: 'not found' });
      res.writeHead(200, { 'content-type': have[0] === 0x89 ? 'image/png' : 'image/jpeg' }); return res.end(have);
    }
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

const URL1 = 'https://example.org/tides';
const LINK = [{ mimeType: 'text/uri-list', data: URL1 }, { mimeType: 'text/plain', data: URL1 }, { mimeType: 'text/html', data: `<a href="${URL1}">The Tide Tables</a>` }];
const WORDS = [{ mimeType: 'text/plain', data: 'The harbour was shut all winter.' }];
const input = (name, bytes) => { const f = path.join(FRAMES, name); writeFileSync(f, bytes); return f; };
const PDF = input('ledger.pdf', Buffer.from('%PDF-1.4\n%%EOF\n'));
// a 40 x 30 green picture, made here so that its checksums are right
const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; } return (~c) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const body = Buffer.concat([Buffer.from(type), data]); const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body)); return Buffer.concat([len, body, sum]); };
const head = Buffer.alloc(13); head.writeUInt32BE(40, 0); head.writeUInt32BE(30, 4); head.set([8, 2, 0, 0, 0], 8);
const rows = Buffer.concat(Array.from({ length: 30 }, () => Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({ length: 40 }, () => [34, 119, 68]).flat())])));
const PNG = input('quay.png', Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', head), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]));

try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* the page is changing */ } await sleep(120); } return false; };
    const entries = () => js("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')");
    const cards = async (id) => ((await entries()).find((e) => e.id === id)?.boxes ?? []).filter((b) => b.kind === 'text' && !b.deletedAt && !b.purgedAt);
    const refsBoards = async () => (await entries()).filter((e) => e.pageType === 'board' && e.id !== 'b-1' && (e.text ?? '').startsWith('References'));
    const wall = () => js("document.querySelector('.vw-whisper')?.textContent ?? null");
    const toast = () => js("document.querySelector('.action-toast')?.textContent ?? null");
    // the middle of an element's clear ground: a point of it that no card, button or field covers
    const spot = (sel, skip) => js(`(() => { const c = document.querySelector(${q(sel)}); if (!c) return null; const r = c.getBoundingClientRect();
      for (let fy = 0.15; fy < 0.95; fy += 0.07) for (const fx of [0.55, 0.3, 0.8]) { const x = Math.round(r.left + fx * r.width), y = Math.round(r.top + fy * Math.min(r.height, innerHeight - r.top));
        const hit = document.elementFromPoint(x, y); if (hit && c.contains(hit) && !hit.closest(${q(skip)})) return { x, y }; }
      return null; })()`);
    // a Board saves 2 s after a change, and storage 0.3 s after that: nothing is read, and nothing is called absent, before then
    const drop = async (p, items = [], files = []) => { for (const type of ['dragEnter', 'dragOver', 'dragOver', 'drop']) await app.cdp('Input.dispatchDragEvent', { type, x: p.x, y: p.y, data: { items, files, dragOperationsMask: 19 } }); await sleep(3200); };
    const paste = async (text) => {
      await js(`navigator.clipboard.writeText(${q(text)})`);
      await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'v', code: 'KeyV', modifiers: 2, windowsVirtualKeyCode: 86, commands: ['paste'] });
      await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'v', code: 'KeyV', modifiers: 2, windowsVirtualKeyCode: 86 });
      await sleep(3200);
    };
    const shot = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-drop-${name}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    const load = async (hash, ready) => { await app.cdp('Page.navigate', { url: `${url}/${hash}` }); await sleep(300); await app.cdp('Page.reload', {}); await sleep(1500); await until(`document.querySelector(${q(ready)}) && !document.querySelector('.wz-splash')`, 30000); await sleep(900); };

    await app.cdp('Browser.grantPermissions', { permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'], origin: url });
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false });
    await load('#/', 'body');
    await until("localStorage.getItem('writer-studio-journal-entries')?.includes('b-1')", 30000);

    // ---- the Board
    await load('#/page/b-1', '.board-canvas');
    const ground = await spot('.board-canvas', '.board-box, button, input');
    await drop(ground, LINK);
    let have = await cards('b-1');
    ok('B1 a link dropped on a Board\'s ground becomes a Card: its title, then its address', have.length === 2 && have[1].text === `The Tide Tables\n${URL1}`, { have, ground });
    await paste('https://example.org/second');
    have = await cards('b-1');
    ok('B2 a pasted address becomes a Card', have.length === 3 && have[2].text === 'https://example.org/second', { have });
    await drop((await spot('.board-canvas', '.board-box, button, input')) ?? ground, WORDS);
    const said = await wall();
    await paste('Words from a web page.');
    ok('B3 words dropped and pasted add nothing, and the wall says its line', (await cards('b-1')).length === 3 && /Outside text stays outside/.test(said ?? ''), { said });
    await drop((await spot('.board-canvas', '.board-box, button, input')) ?? ground, [], [PDF]);
    const boardLine = await toast();
    ok('B4 a PDF dropped adds nothing and gets one line', (await cards('b-1')).length === 3 && boardLine === 'Only pictures can be added here for now.', { boardLine });
    await shot('board');

    // ---- the Sources tab of a Page
    await load('#/page/p-1', '.forward-only-editor');
    if (!(await js("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await js("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(800); }
    await js("document.getElementById('wz-tutor-tab-links')?.click(); null");
    await until("document.querySelector('[data-source-drop]')", 8000); await sleep(800);
    const pane = () => spot('[data-source-drop]', 'button, input, li, a');
    const first = await pane();
    if (!first) { ok('S1 a link dropped into Sources becomes a Source Card', false, 'no clear ground in the tab'); return; }
    await drop(first, LINK);
    let refs = await refsBoards();
    let src = refs.length ? await cards(refs[0].id) : [];
    const listed = await js("document.querySelector('[data-cite-list=\"not\"]')?.textContent ?? ''");
    ok('S1 a link dropped into Sources becomes a Source Card on a new sources Board, listed under Not Cited Yet', refs.length === 1 && src.length === 1 && src[0].cardKind === 'source' && src[0].fields?.['src-link'] === URL1 && src[0].fields?.['src-title'] === 'The Tide Tables' && listed.includes('The Tide Tables'), { refs: refs.map((r) => r.text), src, listed });
    const again = await pane();
    await app.mouseDown(again.x, again.y); await app.mouseUp(again.x, again.y); await sleep(400);
    await paste('https://example.org/second');
    refs = await refsBoards(); src = refs.length ? await cards(refs[0].id) : [];
    ok('S2 an address pasted there goes on the same Board', refs.length === 1 && src.length === 2 && src[1].fields?.['src-link'] === 'https://example.org/second', { n: refs.length, src });
    await drop(await pane(), [], [PNG]);
    const told = await toast();
    refs = await refsBoards(); src = refs.length ? await cards(refs[0].id) : [];
    ok('S3 a picture dropped into Sources becomes a Photo Card on that Board, and she is told where', refs.length === 1 && src.length === 3 && /^file:/.test(src[2].file ?? '') && !src[2].cardKind && told === 'Added to References.', { src, told });
    await drop(await pane(), WORDS);
    const sourceWall = await wall();
    ok('S4 words dropped into Sources add nothing, with the wall\'s line', (await cards(refs[0]?.id)).length === 3 && /Outside text stays outside/.test(sourceWall ?? ''), { sourceWall });
    await drop(await pane(), [], [PDF]);
    const sourceLine = await toast();
    ok('S5 a PDF dropped there adds nothing and gets one line', (await cards(refs[0]?.id)).length === 3 && sourceLine === 'Only pictures can be added here for now.', { sourceLine });
    await shot('sources');
  });
} finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nOUTSIDE-DROP-LIVE VERIFY: ${failed ? `FAIL - ${failed}/${Math.max(checks.length, WANT)} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
