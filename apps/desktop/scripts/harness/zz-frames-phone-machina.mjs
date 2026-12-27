// PROBE ONLY (MOBILE-B; never joined): a picture of every screen of the new phone (?anew), in the four looks, at 412 x 892, 390 x 844 and 360 x 780. Fable looks at them before naming the branch.
import http from 'node:http';
import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'frames-phone-screens-machina');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
let theme = 'machina';
let A;
function account() {
  A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) };
  const ago = (h) => new Date(Date.now() - h * 3600e3).toISOString();
  const card = (id, text, y, h) => ({ id, kind: 'text', x: 0.05, y, w: 0.5, h: 0.2, z: 1, text, updatedAt: ago(h) });
  put('journalEntries', { id: 'b-harbor', pageType: 'board', text: 'Harbor', projectId: null, boxes: [card('c1', 'The tide book is wrong on two days.', 0.05, 30), card('c2', 'Hesper keeps the lamp oil under the stairs.', 0.3, 26)], source: 'page', origin: 'loose', createdAt: ago(40), updatedAt: ago(26) });
  put('journalEntries', { id: 'p-lamp', text: 'The lamp room\n\nThe ferryman counts heads twice, going out and coming back. Nobody has told him there is one more.\n\nAt low water the causeway shows its stones.', projectId: null, source: 'page', origin: 'loose', createdAt: ago(50), updatedAt: ago(3) });
  put('journalEntries', { id: 'p-ferry', text: 'Ferry timetable, as Hesper writes it', projectId: null, source: 'page', origin: 'loose', createdAt: ago(80), updatedAt: ago(20) });
}
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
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
    if (p.startsWith('/api/card-held/')) return send(res, 200, { held: false });
    if (p.startsWith('/api/file/') && req.method === 'PUT') return send(res, 201, { id: p.slice('/api/file/'.length) });
    if (p === '/api/prefs') return send(res, 200, { prefs: { deskTheme: { id: theme, at: new Date().toISOString() } } });
    if (p === '/api/rail') return send(res, 200, { rail: null });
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
account();
const { server, url } = await serve();
let made = 0, missed = [];
try {
  mkdirSync(FRAMES, { recursive: true });
  const picture = path.join(os.tmpdir(), 'zz-frames-phone.svg.png');
  writeFileSync(picture, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpUhwAAAABJRU5ErkJggg==', 'base64'));
  for (const look of ['machina']) {
    for (const [w, h] of [[412, 892], [390, 844], [360, 780]]) {
      theme = look;
      account();
      await withHarness(async (app) => {
        const js = (e) => app.evalJs(e);
        const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(120); } return false; };
        const openAt = async (u) => { await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200); await app.cdp('Page.navigate', { url: url + u }); await sleep(800); await until("document.querySelector('[data-note-text], .mc-head')", 30000); await sleep(2000); };
        const tap = async (sel, wait = 500) => { const at = await js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); if (!at) { missed.push(`${look} ${w} ${sel}`); return false; } for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at[0], y: at[1], button: 'left', clickCount: 1 }); await sleep(wait); return true; };
        const frame = async (name) => { writeFileSync(path.join(FRAMES, `${look}-${w}-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 78 })).data, 'base64')); made += 1; };
        const type = async (text) => { await js("(() => { const e = document.querySelector('[data-note-text]'); e?.focus(); e?.setSelectionRange(e.value.length, e.value.length); return null; })()"); await app.typeKeys(text); };
        const go = async (hash, wait = 900) => { await js(`location.hash = ${JSON.stringify(hash)}`); await sleep(wait); };
        await app.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
        await openAt('/m/?anew');
        if (await js("!!document.querySelector('[data-note-plus]')")) await tap('[data-note-plus]', 700);
        await frame('01-note-blank');
        await type('The ferryman counts heads twice. Nobody has told him there is one more aboard.');
        await sleep(900);
        await frame('02-note-words');
        await tap('[data-note-kept]');
        await frame('03-note-places');
        await tap('[data-note-kept]');
        const node = await app.cdp('Runtime.evaluate', { expression: "document.querySelector('input[data-row-input]')" });
        if (node.result?.objectId) await app.cdp('DOM.setFileInputFiles', { files: [picture], objectId: node.result.objectId });
        await until("document.querySelector('[data-note-photo]')", 15000); await sleep(1500);
        await frame('04-note-photo');
        await tap('[data-row4] [data-menu]');
        await frame('05-menu');
        await tap('[data-menu-row="new"]');
        await frame('06-menu-new');
        await tap('[data-menu-row="new"]');
        await tap('[data-menu-row="open"]', 1500);
        await frame('07-open');
        await go('#/notes'); await frame('08-notes');
        await go('#/library/docs'); await frame('09-pages');
        await go('#/find'); await frame('10-search');
        await go('#/board/b-harbor/list'); await frame('11-board');
        await go('#/doc/p-lamp/read'); await frame('12-page');
        await go('#/sketch'); await frame('13-pad');
      });
    }
  }
} finally { server.close(); }
console.log(`${made} frames; not found: ${missed.slice(0, 20).join(' | ') || 'none'}`);
console.log(`\nFRAMES-PHONE VERIFY: ${made >= 39 && !missed.length ? `PASS (${made} checks)` : `FAIL - ${missed.length} missed, ${made} frames`}`);
process.exit(made >= 39 && !missed.length ? 0 : 1);
