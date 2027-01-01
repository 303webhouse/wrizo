// HER WHOLE MAP ON HER PHONE (Fable, Jan 1, 2027; mobile/PhoneLand.tsx, mobile/landPicture.ts). A land she made or changed in the new map is drawn on the phone by that map itself, in the look it has, with the land she has added at its sides and with every place on it.
//   L1  her Map Board: all her land, in its own shape, in color; her names are in the picture, and none is written over it a second time
//   L2  a press opens it to the width of the phone, and it shuts
//   L3  a place on the new land: its own page shows where it stands, marked alone
//   L4  a Page with her Map Section shows all her land too
// RED on L138: L1, L3, L4. On the built phone at /m/ (390 x 844) against a stand-in account. Run (from apps/desktop, after both builds; a browser that can draw the map): node scripts/harness/phone-map-whole-jan1.mjs
import { boardWith, AT, sleep } from './more-land/land.mjs';
import http from 'node:http';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { withHarness } = await import('../runtime-verify.mjs');
const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'dist-web'), FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : os.tmpdir()); mkdirSync(FRAMES, { recursive: true });
const checks = [], WANT = 5, ok = (name, pass, got) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  [${JSON.stringify(got).slice(0, 900)}]`}`); };
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'], A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) }, stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString(), put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const her = boardWith(['east', 'south'], { also: [{ id: 'ml-far', kind: 'text', x: 1.35, y: 0.3, w: 0.14, h: 0.06, z: 7, seq: 7, text: 'Tern Light\nNobody tends it now.', cardKind: 'place', updatedAt: AT }] }), own = { projectId: 'pj-salt', origin: 'project', source: 'page', createdAt: AT, updatedAt: AT }, IN = { who: { in: true, at: AT } };
put('projects', { id: 'pj-salt', title: 'The Salt Road', type: 'creative', storyPlanId: null, createdAt: AT, updatedAt: AT });
put('journalEntries', { id: 'b-map', text: 'The Salt Coast', pageType: 'board', boxes: her.boxes, strokes: her.strokes, ...own });
put('journalEntries', { id: 's-map', text: '', orderIndex: 0, pageSettings: { name: 'Map', builds: { kind: 'map', board: { id: 'b-map', at: AT }, cards: { 'ml-one': IN, 'ml-two': IN, 'ml-far': IN }, look: { v: 'board', at: AT } } }, ...own });
put('journalEntries', { id: 's-one', text: 'They reached Tern Light at dusk. Nobody spoke of it.', orderIndex: 1, pageSettings: { name: 'Chapter One' }, ...own });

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
const LOOK = (sel) => `(async () => { const i = document.querySelector(${JSON.stringify(sel)}); if (!i?.naturalWidth) return null; const c = document.createElement('canvas'), w = 300, h = Math.round(w * i.naturalHeight / i.naturalWidth); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(i, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; let col = 0; for (let k = 0; k < d.length; k += 4) if (Math.max(d[k], d[k + 1], d[k + 2]) - Math.min(d[k], d[k + 1], d[k + 2]) > 24) col += 1; return { shape: +(i.naturalWidth / i.naturalHeight).toFixed(2), color: +(col / (w * h)).toFixed(2), on: Math.round(i.getBoundingClientRect().width), sum: d.reduce((a, b) => (a * 31 + b) % 1e9, 7) }; })()`;
try {
  await withHarness(async (app) => {
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'window.wrizoAtlasSize = { tw: 512, jw: 256, ratio: 0.5 };' });
    const js = (e) => app.evalJs(e), until = async (expr, ms = 60000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* the page is changing */ } await sleep(150); } return false; };
    const goto = async (hash, waitFor) => { await js(`location.hash = ${JSON.stringify(hash)}; null`); await sleep(400); if (waitFor) await until(waitFor, 9000); await sleep(1000); }, frame = async (name) => writeFileSync(path.join(FRAMES, `phone-map-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 84 })).data, 'base64'));
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await app.cdp('Page.navigate', { url: url + '/m/' }); await sleep(900); await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('b-map')", 40000);
    await goto('#/board/b-map/list', "document.querySelector('[data-card]')"); await until("document.querySelector('img[data-mc-land]')?.naturalWidth > 0"); await sleep(500); await frame('board');
    const a = await js(LOOK('img[data-mc-land]')), over = await js("document.querySelectorAll('.mc-land [data-mc-place]').length"); ok('L1 her Map Board shows all her land, in its own shape and its own look', !!a && Math.abs(a.shape - 1.6) < 0.05 && a.color > 0.6 && a.on > 300, a); ok('L1 her names are in the picture, once', over === 0, { over });
    await js("document.querySelector('[data-mc-landopen]')?.click(); null"); await sleep(600); const full = await js("Math.round(document.querySelector('[data-mc-landfull] img')?.getBoundingClientRect().width ?? 0)"); await js("document.querySelector('[data-mc-landfull] [data-mc-landshut]')?.click(); null"); await sleep(400); ok('L2 a press opens it to the width of the phone, and it shuts', full >= 380 && await js("!document.querySelector('[data-mc-landfull]')"), { full });
    await goto('#/card/b-map/ml-far', "document.querySelector('[data-mc-person]')"); await until("document.querySelector('img[data-mc-land]')?.naturalWidth > 0"); await sleep(400); await frame('place'); const b = await js(LOOK('img[data-mc-land]')); ok('L3 a place on the new land: its own page shows where it stands, marked alone', !!b && Math.abs(b.shape - 1.6) < 0.05 && b.color > 0.6 && b.sum !== a?.sum, { b, where: await js('location.hash') });
    await goto('#/doc/s-map', "document.querySelector('.mc-body img')"); await until("[...document.querySelectorAll('.mc-body img')].some((i) => i.naturalWidth > 400)"); await sleep(600); await frame('page'); const c = await js(LOOK('.mc-body img')); ok('L4 a Page with her Map Section shows all her land too', !!c && Math.abs(c.shape - 1.6) < 0.06 && c.color > 0.6, { c, where: await js('location.hash'), html: await js("document.querySelector('.mc-body')?.innerHTML.slice(0, 300)") });
  });
} catch (e) { ok('the walk finished', false, String(e?.stack ?? e).slice(0, 500)); } finally { server.close(); }
const good = checks.filter(Boolean).length; console.log(`\nPHONE-MAP-WHOLE-JAN1 VERIFY: ${good === WANT && checks.length === WANT ? 'PASS' : 'FAIL'} - ${good} of ${checks.length}, ${WANT} expected`); process.exit(good === WANT && checks.length === WANT ? 0 : 1);
