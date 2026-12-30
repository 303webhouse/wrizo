// A NEW BOARD ON THE PHONE, EMPTIED AGAIN (Fable, Dec 30, from TRUST's reading of L130): while something is on it the row offers another Card; once she has emptied it, it does not, so that no press can
// take her to a Board that is on its way to the Trash; left empty it is not kept. On the built phone at /m/ (390 x 844) against a stand-in account.
// Run:  node apps/desktop/scripts/harness/phone-new-board-dec30.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'frames-new-board');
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
    await app.cdp('Page.navigate', { url: `${url}/m/#/newboard` }); await sleep(1500);
    const NEW = "document.querySelector('[data-new-card]')", ROW = "[...document.querySelectorAll('[data-add-card]')].find((e) => e.getClientRects().length)";
    const type = async (text) => { await js(`(() => { const e = ${NEW}; Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(e, ${JSON.stringify(text)}); e.dispatchEvent(new Event('input', { bubbles: true })); })(); null`); await sleep(1100); };
    const boards = () => [...A.rows.journalEntries.values()].map((v) => v.row).filter((r) => r.pageType === 'board');
    await until(NEW);
    await type('The harbor');
    const first = await js(`!!(${ROW})`);
    ok('N1 something is on the new Board: the row offers another Card', first === true, first);
    await type('');
    const emptied = await js(`!!(${ROW})`); await shot('emptied');
    ok('N2 she empties it: the row no longer offers a Card on it', emptied === false, emptied);
    await type('The harbor at five');
    const again = await js(`!!(${ROW})`);
    await js(`(${ROW})?.click(); null`); await sleep(5200);
    const there = await js("({ at: location.hash })"); await shot('another');
    const kept = boards();
    ok('N3 words again, and New Card: she stands on that Board, and it is not in the Trash', again === true && /^#\/board\//.test(there.at) && kept.length === 1 && !kept[0].deletedAt && there.at.includes(kept[0].id), { again, there, kept });
    await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(300);
    await app.cdp('Page.navigate', { url: `${url}/m/#/newboard` }); await sleep(1500); await until(NEW);
    await type('A mistake'); await type('');
    await js("location.hash = '#/note'; null"); await sleep(5200);
    const both = boards();
    ok('N4 another, emptied and left: that one is not kept, and the first still stands', both.filter((b) => !b.deletedAt).length === 1 && both.find((b) => b.id === kept[0]?.id && !b.deletedAt) !== undefined, both.map((b) => ({ id: b.id, gone: b.deletedAt ?? null })));
  });
} catch (e) { console.log(`FAIL  the walk stopped: ${e.message}`); } finally { server.close(); }
const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-NEW-BOARD VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
