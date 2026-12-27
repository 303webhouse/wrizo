// LETTER SIZE (MOBILE-B; the phone brief, 5; Fable, Dec 27, 5:56 am): Settings' row, her Page larger or smaller, kept in this browser only; a note keeps its one measure. On the built phone at /m/.
// Run:  node apps/desktop/scripts/harness/phone-letter-size-dec27.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'frames-letter-size');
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
put('drawers', { id: 'd-ferry', name: 'The Ferry Letters', order: 0, createdAt: at(1), updatedAt: at(1) });
put('projects', { id: 'pj', title: 'The Tide Book', type: 'creative', drawerId: 'd-ferry', storyPlanId: null, createdAt: at(1), updatedAt: at(1) });
put('journalEntries', row('p-tide', 15, { projectId: 'pj', text: 'The tide book is wrong on two days.' }));
put('journalEntries', row('p-count', 22, { projectId: 'pj', text: 'She had her mother\u2019s hands.\n\nThe bell rang, and nobody on the ferry looked up.\n\nTwelve, he said. Then he said it again.' }));
put('journalEntries', row('b-people', 14, { pageType: 'board', projectId: 'pj', text: 'People', boxes: [{ id: 'c1', kind: 'text', x: 0.05, y: 30, w: 0.4, h: 80, text: 'Hesper Oake' }] }));
put('journalEntries', row('p-loose', 10, { text: '# The Second Count\n\n*Hesper Oake* had said so.\n\n**complaint**, he called it.\n> a quoted line' }));
put('journalEntries', row('n-one', 25, { pageType: 'note', text: 'A note, not a Page.' }));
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
    const open = async (hash, wait) => { await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200); await app.cdp('Page.navigate', { url: `${url}/m/${hash}` }); await sleep(1000); await until(wait); await sleep(1500); };
    const size = (sel) => js(`parseFloat(getComputedStyle(document.querySelector('${sel}')).fontSize)`);
    await open('#/settings', "document.querySelector('[data-ph-row=\"letters\"]')");
    const rows = await js("[...document.querySelectorAll('[data-ph-row]')].map((e) => e.dataset.phRow)");
    const keys = await js("[...document.querySelectorAll('[data-letter-size]')].map((e) => ({ v: e.dataset.letterSize, on: e.getAttribute('aria-pressed'), name: e.getAttribute('aria-label'), w: e.getBoundingClientRect().width, h: e.getBoundingClientRect().height }))");
    await shot('settings');
    ok('LS1 Settings has Letter Size after Account: three letters, the middle one on, 48 to the finger', rows.join() === 'account,letters,photos,logout' && keys.map((k) => k.on).join() === 'false,true,false' && keys.every((k) => k.name && k.w >= 48 && k.h >= 48), { rows, keys });
    await open('#/doc/p-count/read', "document.querySelector('.mc-reading .mc-page p')");
    const regular = await size('.mc-reading .mc-page');
    await open('#/note', "document.querySelector('[data-note-text]')");
    const noteBefore = await size('[data-note-text]');
    await open('#/settings', "document.querySelector('[data-letter-size=\"large\"]')");
    await js("document.querySelector('[data-letter-size=\"large\"]').click(); null"); await sleep(400);
    await open('#/doc/p-count/read', "document.querySelector('.mc-reading .mc-page p')");
    const large = await size('.mc-reading .mc-page');
    await shot('page-large');
    ok('LS2 the large letter makes her Page larger, and stays when she comes back', Math.abs(large / regular - 1.2) < 0.02, { regular, large });
    await open('#/note', "document.querySelector('[data-note-text]')");
    const noteAfter = await size('[data-note-text]');
    ok('LS3 a note keeps its one measure, so her marks stay on their words', noteAfter === noteBefore, { noteBefore, noteAfter });
    const kept = await js("({ here: localStorage.getItem('wz.phoneLetters') })");
    const sent = JSON.stringify([...A.rows.journalEntries.values()]) + JSON.stringify([...A.rows.projects.values()]);
    ok('LS4 it is kept in this browser and nowhere else', kept.here === 'large' && !/phoneLetters|"large"/.test(sent), kept);
  });
} catch (e) { console.log(`FAIL  the walk stopped: ${e.message}`); } finally { server.close(); }
const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-LETTER-SIZE VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
