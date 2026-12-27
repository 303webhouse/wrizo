// HER NOTES ON THE NEW PHONE (MOBILE-B; Fable's phone brief, Dec 26, section 5, and Dec 27, 12:27 am): a wall of small sheets, two across, newest first; a drawing looks like the drawing; the floor
// follows the phone's own day and night; a press stands the note up where she writes. On the built phone at /m/?anew (390 x 844) against a stand-in account.
// Run:  node apps/desktop/scripts/harness/phone-notes-wall-dec27.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'frames-notes-wall');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 600)}]`}`); };
const WANT = 4;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const at = (day) => `2026-12-${String(day).padStart(2, '0')}T10:00:00.000Z`;
const row = (id, day, more) => ({ id, text: '', projectId: null, source: 'page', origin: 'loose', createdAt: at(day), updatedAt: at(day), ...more });
const line = (ink, y) => ({ points: [{ x: 0.1, y }, { x: 0.5, y: y + 0.04 }, { x: 0.9, y }], tip: 'pen', nib: 'broad', ink });
put('journalEntries', row('w-old', 17, { pageType: 'note', text: 'The oldest: lamp oil under the stairs.' }));
put('journalEntries', row('w-draw', 18, { pageType: 'note', text: '', strokes: [line('walnut', 0.1), line('sea', 0.25)] }));
put('journalEntries', row('w-long', 19, { pageType: 'note', text: 'A long one.\n' + 'At low water the causeway shows its stones. '.repeat(20) }));
put('journalEntries', row('w-new', 20, { pageType: 'note', text: 'The newest: two days are wrong.' }));
put('journalEntries', row('p-not', 21, { text: 'A Page, not a note.' }));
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
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(150); } return false; };
    const shot = async (name) => writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    const open = async (dress, dark) => {
      await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }] });
      await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200);
      await app.cdp('Page.navigate', { url: `${url}/m/?anew#/notes` }); await sleep(1000);
      await until("document.querySelectorAll('.mc-notes [data-note]').length >= 4"); await sleep(1500);
      if (dress) { await js(`document.documentElement.setAttribute('data-dress', '${dress}'); null`); await sleep(600); }
    };
    await open('machina', true);
    const wall = await js("[...document.querySelectorAll('.mc-notes [data-note]')].map((e) => { const r = e.getBoundingClientRect(); return { id: e.dataset.note, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width) }; })");
    await shot('machina-night');
    const cols = [...new Set(wall.map((s) => s.x))];
    ok('W1 her notes are a wall of small sheets, two across, newest first, and no Page among them', wall.map((s) => s.id).join() === 'w-new,w-long,w-draw,w-old' && cols.length === 2 && wall.every((s) => s.w < 195) && wall[0].y <= wall[1].y + 1, wall);
    const drawn = await js("(() => { const e = document.querySelector('[data-note=\"w-draw\"] canvas'); return e && e.getBoundingClientRect().height > 10 && e.width > 10; })()");
    ok('W2 a drawing looks like the drawing', !!drawn, drawn);
    const floor = async () => js("(() => { let e = document.querySelector('.mc-noteswall'); while (e) { const c = getComputedStyle(e).backgroundColor; if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c.match(/[\\d.]+/g).slice(0, 3).map(Number); e = e.parentElement; } return null; })()");
    const night = await floor();
    await open('machina', false);
    const day = await floor();
    await shot('machina-day');
    const lum = (c) => c ? 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] : -1;
    ok('W3 the floor under them follows the phone\'s day and night', lum(night) >= 0 && lum(night) < 80 && lum(day) > 150, { night, day });
    await open(null, true);
    await js("document.querySelector('.mc-notes [data-note=\"w-long\"]').click(); null"); await sleep(1500);
    const up = await js("({ at: location.hash, words: document.querySelector('[data-note-text]')?.value.slice(0, 11) ?? null })");
    await shot('opened');
    ok('W4 a press stands that note up where she writes', up.at === '#/note' && up.words === 'A long one.', up);
  });
} catch (e) { console.log(`FAIL  the walk stopped: ${e.message}`); } finally { server.close(); }
const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-NOTES-WALL VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
