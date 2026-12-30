// HER PEOPLE'S FACES ON THE PHONE (MOBILE-B; Fable, Dec 27, 6:47 am): on a Board's wall, in Open and in Pages; a person's Card with every screen's head and no empty Lines. At /m/ (390 x 844).
// Run:  node apps/desktop/scripts/harness/phone-faces-dec27.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'frames-faces');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 600)}]`}`); };
const WANT = 7;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const at = (day) => `2026-12-${String(day).padStart(2, '0')}T10:00:00.000Z`;
const row = (id, day, more) => ({ id, text: '', projectId: null, source: 'page', origin: 'loose', createdAt: at(day), updatedAt: at(day), ...more });
const SIL = { v: 1, face: 'plain', hair: 'bob', beard: 'none', hat: 'none', build: 'slight', clothes: 'cloak', item: 'none' };
const def = { id: 'kind-person', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id: 'person', name: 'Person', fields: [{ id: 'portrait', name: 'Portrait', type: 'link' }] } };
const who = (id, text, y, more = {}) => ({ id, kind: 'text', x: 0.05, y, w: 0.4, h: 0.12, z: 1, text, cardKind: 'person', fields: { portrait: { e: '', sil: SIL } }, ...more });
put('journalEntries', row('b-varn', 23, { pageType: 'board', text: 'People of Varn', boxes: [def, who('maren', 'Maren Oake', 0.05), who('jory', 'Jory Oake', 0.2), who('ilse', 'Brother Ilse the Hull-Counter of Varn', 0.35), who('hesper', 'Hesper Oake', 0.5, { fields: { portrait: { e: '', face: { v: 1, head: 'square' } } } }), { id: 'note', kind: 'text', x: 0.5, y: 0.05, w: 0.4, h: 0.12, z: 2, text: 'The ferry runs at six.' }] }));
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
    const open = async (hash, wait) => { await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200); await app.cdp('Page.navigate', { url: `${url}/m/${hash}` }); await sleep(1000); await until(wait); await sleep(2000); };
    await open('#/board/b-varn', "document.querySelector('.mc-facecard svg')");
    const wall = await js("[...document.querySelectorAll('.mc-boardcards [data-card]')].map((e) => { const f = e.querySelector('.mc-face'), n = e.querySelector('.mc-face-name'), r = e.getBoundingClientRect(), a = f?.getBoundingClientRect(); return { id: e.dataset.card, drawn: !!f?.querySelector('svg'), square: a ? Math.abs(a.width - a.height) <= 1 && a.width >= r.width - 3 && Math.abs(a.top - r.top) <= 5 : null, oneLine: n ? n.getBoundingClientRect().height < 40 && n.scrollHeight <= n.clientHeight + 1 : null, words: e.textContent.trim().slice(0, 20) }; })");
    await shot('wall');
    ok('FC1 on the wall a person is their face from the top of the Card, the name on one line under it; a Card with no picture stays as it is', ['maren', 'jory', 'ilse', 'hesper'].every((id) => wall.some((c) => c.id === id && c.drawn && c.square && c.oneLine)) && wall.some((c) => c.id === 'note' && c.square === null && /ferry runs/.test(c.words)), wall);
    await open('#/note', "document.querySelector('[data-row4]')");
    await js("document.querySelector('[data-row4] [data-menu]').click(); null"); await sleep(500);
    await js("document.querySelector('[data-menu-row=\"open\"]').click(); null"); await sleep(2500);
    const tile = await js("document.querySelectorAll('[data-open-tile=\"b-varn\"] .mc-faces .mc-face svg').length");
    await shot('open');
    ok('FC2 in Open a Board of people is its faces, four at most', tile === 4, tile);
    await open('#/library/docs', "document.querySelector('[data-board=\"b-varn\"]')");
    const standing = await js("document.querySelectorAll('[data-board=\"b-varn\"] .mc-faces .mc-face svg').length");
    await shot('pages');
    ok('FC3 and in Pages', standing === 4, standing);
    await open('#/board/b-varn', "document.querySelector('[data-card=\"maren\"]')");
    await js("document.querySelector('[data-card=\"maren\"]').click(); null"); await until("document.querySelector('[data-mc-own]')"); await sleep(2000);
    const person = await js("(() => { const n = document.querySelector('.mc-bigname'), r = document.createRange(); if (!n) return null; r.selectNodeContents(n); return { back: document.querySelector('[data-back]')?.textContent.trim(), name: n.textContent, left: Math.round(r.getBoundingClientRect().left), says: document.querySelector('[data-mc-person]')?.textContent || '' }; })()");
    await shot('person');
    ok('FC4 a person\'s Card: back and where she came from, the name at the left margin, and no Lines where no line names them', !!person && person.back === 'People of Varn' && person.name === 'Maren Oake' && person.left === 24 && !/Lines|No lines/.test(person.says), person);
    // the DRAWING is measured, not its frame (a frame that spanned the Card once held a 200 px face)
    const MEASURE = "(() => { const card = document.querySelector('[data-mc-own]'), s = card?.querySelector('.mc-face > svg'), c = card?.getBoundingClientRect(), a = s?.getBoundingClientRect(); const px = s?.querySelector('image'); return s ? { card: Math.round(c.width), w: Math.round(a.width), h: Math.round(a.height), top: Math.round(a.top - c.top), paper: getComputedStyle(s).backgroundColor, face: !!px } : null; })()";
    const own = await js(MEASURE);
    ok('FC5 on her own Card the drawing fills the width, square, from its top', !!own && own.w >= own.card - 3 && Math.abs(own.w - own.h) <= 1 && own.top <= 3 && own.paper === 'rgb(247, 243, 232)', own);
    // by day and by night: the kept face's own picture, and the paper behind it
    const lit = async (scheme) => {
      await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
      await open('#/board/b-varn', "document.querySelector('[data-card=\"hesper\"] svg[data-face] image')");
      await shot(`wall-${scheme}`);
      return js("(async () => { const svg = document.querySelector('[data-card=\"hesper\"] svg[data-face]'); if (!svg) return null; const img = new Image(); img.src = svg.querySelector('image').getAttribute('href'); await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let blue = 0, n = 0; for (let i = 0; i < d.length; i += 16) if (d[i + 3] > 200) { blue += d[i + 2] - d[i]; n++; } return { blue: n ? Math.round(blue / n) : 0, n, paper: getComputedStyle(svg).backgroundColor }; })()");
    };
    const day = await lit('light'), night = await lit('dark');
    ok('FC6 by night the face is lit by the moon, on a dim paper; by day as before', !!day && !!night && night.blue > day.blue + 15 && day.paper === 'rgb(247, 243, 232)' && night.paper === 'rgb(43, 58, 85)', { day, night });
    // and on her own Card by night: a kept face (moonlit, on the dim paper) and a Silhouette (on its middle grey)
    const card = async (id) => { await open(`#/board/b-varn`, `document.querySelector('[data-card="${id}"] svg')`); await js(`document.querySelector('[data-card="${id}"]').click(); null`); await until("document.querySelector('[data-mc-own] .mc-face > svg')"); await sleep(2000); await shot(`card-${id}-night`); return js(MEASURE); };
    const kept = await card('hesper'), shape = await card('maren');
    ok('FC7 and on her own Card by night the drawing still fills it, on a dim paper', !!kept && kept.face && kept.w >= kept.card - 3 && kept.paper === 'rgb(43, 58, 85)' && !!shape && shape.w >= shape.card - 3 && shape.paper === 'rgb(141, 147, 160)', { kept, shape });
  });
} catch (e) { console.log(`FAIL  the walk stopped: ${e.message}`); } finally { server.close(); }
const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-FACES VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
