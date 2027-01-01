// PAGES, ON THE NEW PHONE (MOBILE-B; Fable's phone brief, Dec 26, section 5): the Page she worked in last, with its last lines; then her Projects, Pages standing and Boards lying; a press opens the
// thing. On the built phone at /m/?anew (390 x 844) against a stand-in account.
// Run:  node apps/desktop/scripts/harness/phone-pages-dec27.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'frames-pages');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 600)}]`}`); };
const WANT = 6;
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
    const open = async () => {
      await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200);
      await app.cdp('Page.navigate', { url: `${url}/m/?anew#/library/docs` }); await sleep(1000);
      await until("document.querySelector('[data-last-page]')"); await sleep(1500);
    };
    await open();
    const top = await js("(() => { const e = document.querySelector('[data-last-page]'); return e && { id: e.dataset.lastPage, says: e.textContent }; })()");
    await shot('pages');
    ok('PG1 the Page she worked in last stands first, with its last lines and its Project', top?.id === 'p-count' && /nobody on the ferry/.test(top.says) && /Twelve, he said/.test(top.says) && /On Your Desk/.test(top.says) && /The Tide Book/.test(top.says), top);   // (the Page on her desk says so, where another says its Project: the approved drawing)
    const shelf = await js("[...document.querySelectorAll('[data-sheaf]')].map((s) => ({ name: s.querySelector('.mc-pt')?.textContent.trim(), pages: [...s.querySelectorAll('[data-page]')].map((e) => ({ id: e.dataset.page, h: Math.round(e.querySelector('.mc-pcs').getBoundingClientRect().height), w: Math.round(e.getBoundingClientRect().width) })), boards: [...s.querySelectorAll('[data-board]')].map((e) => ({ id: e.dataset.board, w: Math.round(e.getBoundingClientRect().width) })) }))");
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> const ferry = shelf.find((s) => s.name === 'The Ferry Letters'), loose = shelf.find((s) => s.name === 'Not in a Project');
    const ferry = shelf.find((s) => s.name === 'The Ferry Letters'), loose = shelf.find((s) => s.name === 'Not in Project');
    ok('PG2 her Projects with Pages standing and Boards lying, then what is in none; no note among them', ferry?.pages.length === 1 && ferry.boards.length === 1 && ferry.pages.every((p) => p.w < p.h) && ferry.boards[0].w > ferry.pages[0].w && loose?.pages.map((p) => p.id).join() === 'p-loose' && !shelf.some((s) => s.pages.some((p) => p.id === 'n-one')), shelf);
    ok('PG3 no tabs and no Find box over it: Search is its own place', !(await js("!!document.querySelector('[role=\"tablist\"], .mc-find')")));
    const small = await js("document.querySelector('[data-page=\"p-loose\"] .mc-tiny')?.textContent ?? ''");
    ok('PG5 her words are read without their marks', /The Second Count/.test(small) && /Hesper Oake/.test(small) && /complaint/.test(small) && !/[#*>]/.test(small), small);
    await js("document.querySelector('[data-board=\"b-people\"]').click(); null"); await sleep(1200);
    const board = await js('location.hash');
    await open();
    await js("document.querySelector('[data-last-page]').click(); null"); await sleep(1200);
    const page = await js('location.hash');
    ok('PG4 a press opens the thing', board.startsWith('#/board/b-people') && page.startsWith('#/doc/p-count'), { board, page });
    // (today's phone, TUTOR-B's walk: Pages pressed on a later Section put her on the first with no list and no way back) the new phone gives the list, and Back gives her Section
    await js("location.hash = '#/doc/p-count/read/p-tide'; null"); await sleep(1200);
    await js("document.querySelector('[data-row4] [data-menu]').click(); null"); await sleep(600);
    await js("document.querySelector('[data-menu-row=\"pages\"]').click(); null"); await sleep(1500);
    const listed = await js("({ at: location.hash, list: !!document.querySelector('[data-last-page]') })");
    await js('history.back(); null'); await sleep(1500);
    const returned = await js('location.hash');
    ok('PG6 Menu > Pages from a Section is the list, and the phone\'s Back is that Section again', listed.list && listed.at.startsWith('#/library') && returned.startsWith('#/doc/p-count/read/p-tide'), { listed, returned });
  });
} catch (e) { console.log(`FAIL  the walk stopped: ${e.message}`); } finally { server.close(); }
const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-PAGES VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
