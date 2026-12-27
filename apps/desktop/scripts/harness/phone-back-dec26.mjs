// BACK CLOSES WHAT LIES OVER HER PAGE (MOBILE-B; Fable, Dec 26, 10:54 pm: "ask yourself the like of it on every screen that lies over another"). The Menu, New, Open and "Kept in" are phone-row's R17 and
// R18; here the other four: the add-a-Card sheet, Share, a map at full size and a comment's sheet. Back closes it and her screen stays; closed by its own button, no dead step is left for a later Back.
// On the built phone at /m/?anew (390 x 844) against a stand-in account.
// Run:  node apps/desktop/scripts/harness/phone-back-dec26.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const DIST = path.join(DESKTOP, 'dist-web');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const made = await build({ stdin: { contents: "export { roll, hold } from './studio/land/land';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const lands = await import('data:text/javascript;base64,' + Buffer.from(made.outputFiles[0].text).toString('base64'));

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 600)}]`}`); };
const WANT = 4;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const AT = '2026-12-01T12:00:00.000Z';
const def = (id, name) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields: [] } });
const card = (id, text, y, extra = {}) => ({ id, kind: 'text', x: 0.3, y, w: 0.2, h: 0.08, z: 1, text, ...extra });
put('projects', { id: 'pj-salt', title: 'The Salt Road', type: 'creative', storyPlanId: null, createdAt: AT, updatedAt: AT });
put('journalEntries', { id: 'b-map', text: 'Map', projectId: 'pj-salt', pageType: 'board', source: 'page', origin: 'project', createdAt: AT, updatedAt: AT, boxes: [
  { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, land: { held: lands.hold(lands.roll('island', 3)), at: AT } }, def('studio-place', 'Place'), card('harbour', 'Harbour\nShut in winter.', 0.2, { cardKind: 'studio-place' }), card('note', 'The tide tables.', 0.4)] });
put('journalEntries', { id: 's-one', text: 'They reached Varn at dusk. The count came out one higher.\nNobody spoke of it.', projectId: 'pj-salt', origin: 'project', source: 'page', orderIndex: 1, createdAt: AT, updatedAt: AT, pageSettings: { name: 'Chapter One' } });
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
      for (const c of COLLECTIONS) for (const row of msg.push?.[c] ?? []) put(c, row);
      const since = msg.lastSyncAt;
      return send(res, 200, { serverTime: stamp(), pull: Object.fromEntries(COLLECTIONS.map((c) => [c, [...A.rows[c].values()].filter((v) => !since || v.at > since).map((v) => v.row)])), rejected: [] });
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

try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(120); } return false; };
    const openAt = async (u) => { await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200); await app.cdp('Page.navigate', { url: url + u }); await sleep(800); await until("document.querySelector('[data-note-text], .mc-head')", 30000); await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('s-one')", 30000); await sleep(1500); };
    const goto = async (hash, waitFor) => { await js(`location.hash = ${JSON.stringify(hash)}`); await sleep(500); if (waitFor) await until(waitFor, 10000); await sleep(600); };
    const press = async (sel, wait = 700) => { await js(`document.querySelector(${JSON.stringify(sel)})?.click(); null`); await sleep(wait); };
    const back = async () => { await js('(() => { history.back(); return null; })()'); await sleep(800); };
    const there = (sel) => js(`({ hash: location.hash, over: !!document.querySelector(${JSON.stringify(sel)}) })`);
    // one screen: back closes what lies over it and it stays; opened again and closed by its own press, one Back then goes to the screen before
    const walk = async (name, hash, sheet, open, shutSel) => {
      try {
        await openAt('/m/?anew#/notes');
        for (let i = 0; i < 3; i += 1) { await goto('#/library/docs'); await goto('#/notes'); }
        await goto(hash);
        await open();
        const up = await there(sheet);
        await back();
        const after = await there(sheet);
        await open();
        await press(shutSel);
        const shut = await there(sheet);
        await back();
        const then = await there(sheet);
        ok(name, up.over && !after.over && after.hash === up.hash && !shut.over && shut.hash === up.hash && then.hash.startsWith('#/notes'), { up, after, shut, then });
      } catch (e) { ok(name, false, e.message); }
    };
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });

    await walk('B1 the add-a-Card sheet: Back closes it and the Board stays', '#/board/b-map/list', '.mc-sheet [data-sheet-back]',
      async () => { await until("document.querySelector('[data-row4] [data-add-card]')", 10000); await press('[data-row4] [data-add-card]'); }, '.mc-sheet [data-sheet-back]');
    await walk('B2 Share: Back closes its panel and the Page stays', '#/doc/s-one/read/s-one', '[data-mc-sharego]',
      async () => { await js("(() => { navigator.canShare = () => true; navigator.share = async () => { const e = new Error('no'); e.name = 'NotAllowedError'; throw e; }; return null; })()"); await until("document.querySelector('[data-mc-share]')", 10000); await press('[data-mc-share]', 200); await until("document.querySelector('[data-mc-sharego]')", 30000); await sleep(500); }, '.mc-sheet .mc-btn:not([data-mc-sharego])');
    await walk('B3 a map at full size: Back closes it and the Board stays', '#/board/b-map/wall', '.mc-landfull',
      async () => { await until("document.querySelector('[data-mc-landopen]')", 40000); await press('[data-mc-landopen]'); }, '[data-mc-landshut]');
    await walk('B4 a comment\'s sheet: Back closes it and her words stay', '#/doc/s-one/read/s-one', '[data-mc-markshut]',
      async () => { await until("document.querySelector('[data-mc-words]')", 10000); await js("(() => { const root = document.querySelector('[data-mc-words]'); const walkT = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n, hit; while ((n = walkT.nextNode())) { const i = n.data.indexOf('Nobody'); if (i >= 0) { hit = [n, i]; break; } } if (!hit) return null; const r = document.createRange(); r.setStart(hit[0], hit[1]); r.setEnd(hit[0], hit[1] + 6); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); document.dispatchEvent(new Event('selectionchange')); return null; })()"); await sleep(900); await press('[data-mc-markbar] [data-mc-newcomment]'); }, '[data-mc-markshut]');
  });
} catch (e) { console.log(`FAIL  the walk stopped: ${e.message}`); } finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-BACK VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
