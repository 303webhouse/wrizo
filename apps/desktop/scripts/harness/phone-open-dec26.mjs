// MENU > OPEN (MOBILE-B; Fable's phone brief, Dec 26, section 2): over the faded page, above the row, "Most Recent" large with when, then thumbnails three across, newest to oldest, each with its name
// and its kind, drawn from the thing itself (her first words, her drawing, her photo, a Board's Cards small). No blank gray boxes. The order is Recent's: nothing new is kept. Behind ?anew.
// On the built phone at /m/ (390 x 844) against a stand-in account.
// Run:  node apps/desktop/scripts/harness/phone-open-dec26.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'frames-phone-open');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 600)}]`}`); };
const WANT = 9;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const ago = (h) => new Date(Date.now() - h * 3600e3).toISOString();
const card = (id, text, y, h) => ({ id, kind: 'text', x: 0.05, y, w: 0.5, h: 0.2, z: 1, text, updatedAt: ago(h) });
const loose = (id, text, h, more = {}) => ({ id, text, projectId: null, source: 'page', origin: 'loose', createdAt: ago(h + 1), updatedAt: ago(h), ...more });
put('journalEntries', { id: 'b-harbor', pageType: 'board', text: 'Harbor', projectId: null, boxes: [card('c1', 'The tide book is wrong on two days.', 0.05, 30), card('c2', 'Lamp oil under the stairs.', 0.3, 30)], source: 'page', origin: 'loose', createdAt: ago(40), updatedAt: ago(30) });
put('journalEntries', loose('p-lamp', 'The ferryman counts heads twice, going out and coming back.\n\nAt low water the causeway shows its stones.', 3));
put('journalEntries', { id: 'b-mobile', pageType: 'board', text: 'Mobile', projectId: null, boxes: [{ ...card('c-lost', 'The lost print.', 0.05, 200), file: 'file:never-there' }], source: 'page', origin: 'loose', createdAt: ago(300), updatedAt: ago(200) });
const FILES = new Map();   // what she sent
put('journalEntries', loose('p-draw', '', 5, { strokes: [{ points: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ x: 0.1 + i * 0.08, y: 0.1 + (i % 3) * 0.06, p: 0.5, t: i * 20 })) }] }));
for (let i = 0; i < 8; i += 1) put('journalEntries', loose(`p-old-${i}`, `Old leaf number ${i}: the harbor at night.`, 100 + i));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
let theme = 'machina';
function serve() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = Buffer.concat(chunks).toString();
    if (p === '/auth/signup-status') return send(res, 200, { open: true });
    if (p.startsWith('/auth/')) return send(res, 200, { id: 'main', email: '', name: 'main' });
    if (p === '/api/sync') {
      const msg = JSON.parse(body || '{}');
      for (const c of COLLECTIONS) for (const row of msg.push?.[c] ?? []) put(c, row);
      const since = msg.lastSyncAt;
      return send(res, 200, { serverTime: stamp(), pull: Object.fromEntries(COLLECTIONS.map((c) => [c, [...A.rows[c].values()].filter((v) => !since || v.at > since).map((v) => v.row)])), rejected: [] });
    }
    if (p.startsWith('/api/card-held/')) { const id = p.slice('/api/card-held/'.length); return send(res, 200, { held: A.rows.journalEntries.has(id) || [...A.rows.journalEntries.values()].some((v) => (v.row.boxes ?? []).some((b) => b.id === id)) }); }
    if (p.startsWith('/api/file/') && req.method === 'PUT') { FILES.set(p, Buffer.concat(chunks)); return send(res, 201, { id: p.slice('/api/file/'.length) }); }
    if (p.startsWith('/api/file/') && FILES.has(p)) { res.writeHead(200, { 'content-type': 'image/png' }); return res.end(FILES.get(p)); }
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
const { server, url } = await serve();

try {
  mkdirSync(FRAMES, { recursive: true });
  const picture = path.join(os.tmpdir(), 'phone-open-dec26.png');
  writeFileSync(picture, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpUhwAAAABJRU5ErkJggg==', 'base64'));
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(120); } return false; };
    const openAt = async (u) => { await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200); await app.cdp('Page.navigate', { url: url + u }); await sleep(800); await until("document.querySelector('[data-note-text], .mc-head')", 30000); await sleep(2000); };
    const tap = async (sel, wait = 500) => { const at = await js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); if (!at) return false; for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at[0], y: at[1], button: 'left', clickCount: 1 }); await sleep(wait); return true; };
    const frame = async (name) => writeFileSync(path.join(FRAMES, `${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).data, 'base64'));
    const type = async (text) => { await js("(() => { const e = document.querySelector('[data-note-text]'); e?.focus(); e?.setSelectionRange(e.value.length, e.value.length); return null; })()"); await app.typeKeys(text); };
    const size = (width, height) => app.cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true });
    // PARKED - SUPERSEDED (MOBILE-B, Dec 27; Fable, 3:10 am: a note has no name under it now; a picture note is known by its picture's label). As it stood:
    //> const tiles = () => js(`[...document.querySelectorAll('[data-open-tile]')].map((e) => { const r = e.getBoundingClientRect(), s = e.querySelector('.mc-pcs'); return { id: e.dataset.openTile, kind: e.querySelector('.mc-tk')?.textContent.trim(), name: e.querySelector('.mc-tt')?.textContent.trim(), sheet: s?.textContent.trim().slice(0, 60), img: !!s?.querySelector('img'), canvas: !!s?.querySelector('canvas'), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width) }; })`);
    const tiles = () => js(`[...document.querySelectorAll('[data-open-tile]')].map((e) => { const r = e.getBoundingClientRect(), s = e.querySelector('.mc-pcs'); return { id: e.dataset.openTile, kind: e.querySelector('.mc-tk')?.textContent.trim(), name: e.querySelector('.mc-tt')?.textContent.trim() ?? e.querySelector('.mc-pcs img')?.alt, sheet: s?.textContent.trim().slice(0, 60), img: !!s?.querySelector('img'), canvas: !!s?.querySelector('canvas'), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width) }; })`);
    const openMenu = async () => { await tap('[data-row4] [data-menu]'); await tap('[data-menu-row="open"]', 900); };

    await size(390, 844);
    await openAt('/m/?anew');
    await type('Eleven aboard, he says.'); await sleep(900);
    await tap('[data-note-plus]', 700);
    const node = await app.cdp('Runtime.evaluate', { expression: "document.querySelector('input[data-row-input]')" });
    if (node.result?.objectId) await app.cdp('DOM.setFileInputFiles', { files: [picture], objectId: node.result.objectId });
    await until("document.querySelector('[data-note-photo]')", 15000); await sleep(1500);
    await type('This is how Hesper writes.'); await sleep(900);
    await tap('[data-note-plus]', 1500);
    const hash = await js('location.hash');
    await openMenu();
    await frame('open');
    const shown = await js("({ panel: !!document.querySelector('[data-open-panel]'), rows: [...document.querySelectorAll('[data-menu-row]')].map((e) => e.dataset.menuRow), lit: !!document.querySelector('[data-menu-row=\"open\"].mc-lit'), head: document.querySelector('[data-open-panel] [data-most]')?.textContent.trim(), hash: location.hash, row: (() => { const p = document.querySelector('[data-open-panel]')?.getBoundingClientRect(), n = document.querySelector('[data-row4]')?.getBoundingClientRect(), o = document.querySelector('[data-menu-row=\"open\"]')?.getBoundingClientRect(); return p && n && o ? [Math.round(p.bottom), Math.round(o.top), Math.round(n.top)] : null; })() })");
    ok('O1 Menu > Open stays where she is: the list gives way to Open, lit, with what she can open above it and "Most Recent" at its head', shown.panel && shown.rows.join() === 'open' && shown.lit && /^Most Recent/.test(shown.head || '') && shown.hash === hash && shown.row && shown.row[0] <= shown.row[1] + 1 && shown.row[1] < shown.row[2], shown);
    const t = await tiles();
    const at = (id) => t.findIndex((x) => x.id === id);
    ok('O2 newest to oldest: her two notes, then the Pages by when they were changed, then the Board', t.length >= 13 && /Hesper/.test(t[0]?.sheet || t[0]?.name || '') && /Eleven aboard/.test(t[1]?.name || t[1]?.sheet || '') && at('p-lamp') === 2 && at('p-draw') === 3 && at('b-harbor') > at('p-draw') && at('p-old-0') > at('b-harbor'), t.slice(0, 6).map((x) => x.id + ':' + x.name));
    const three = t.slice(1, 4), wide = await js('document.documentElement.scrollWidth - innerWidth');
    ok('O3 the first stands alone, the rest three across and alike, nothing sideways', t[0] && t[0].w > 300 && three.length === 3 && new Set(three.map((x) => x.y)).size === 1 && three[0].x < three[1].x && three[1].x < three[2].x && new Set(three.map((x) => x.w)).size === 1 && three[0].w > 90 && wide <= 0, { first: t[0]?.w, three, wide });
    const p = t[at('p-lamp')], d = t[at('p-draw')], b = t[at('b-harbor')];
    ok('O4 each is drawn from the thing itself with its name and kind: her picture, her first words, her drawing, a Board\'s Cards', t[0]?.img && t[0]?.kind === 'Note' && /Eleven aboard/.test(t[1]?.sheet || '') && /ferryman counts/.test(p?.sheet || '') && p?.kind === 'Page' && d?.canvas && b?.kind === 'Board' && /tide book/.test(b?.sheet || '') && b?.name === 'Harbor' && t.every((x) => x.sheet || x.img || x.canvas), { first: t[0], p, d, b });
    // long: the panel scrolls, the row is never covered; Open again is the list; the faded page shuts it
    const long = await js("(() => { const p = document.querySelector('[data-open-panel]'); if (!p) return null; p.scrollTop = 5000; return { scrolls: p.scrollHeight > p.clientHeight, moved: p.scrollTop > 0, windowY: window.scrollY }; })()");
    await tap('[data-menu-row="open"]');
    const back = await js("({ rows: [...document.querySelectorAll('[data-menu-row]')].map((e) => e.dataset.menuRow).join(), panel: !!document.querySelector('[data-open-panel]') })");
    await tap('[data-menu-row="open"]', 900);
    for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: 6, y: 6, button: 'left', clickCount: 1 });
    await sleep(400);
    const shut = await js("!document.querySelector('[data-menu-row]') && !document.querySelector('[data-open-panel]') && !document.querySelector('[data-fog]')");
    //> ok('O5 a long list scrolls inside itself; Open pressed again is the list; the faded edge shuts it all', long?.scrolls && long.moved && long.windowY === 0 && back.rows === 'new,open,notes,pages,search' && !back.panel && shut, { long, back, shut });
    ok('O5 a long list scrolls inside itself; Open pressed again is the list; the faded edge shuts it all', long?.scrolls && long.moved && long.windowY === 0 && back.rows === 'new,open,notes,pages,search,themes,settings,minimal' && !back.panel && shut, { long, back, shut });
    await openMenu();
    await tap('[data-open-tile="p-lamp"]', 1200);
    const went = await js("({ hash: location.hash, panel: !!document.querySelector('[data-open-panel]'), text: (document.querySelector('.mc-page')?.textContent || '').includes('ferryman') })");
    ok('O6 a press on one opens it and puts the Menu away', went.hash.startsWith('#/doc/p-lamp') && !went.panel && went.text, went);
    await openMenu();   // (the one above went to a Page: the list is opened again)
    const lost = await js("(() => { const e = document.querySelector('[data-open-tile=\"c-lost\"]'); if (!e) { return null; } e.scrollIntoView(); const i = e.querySelector('img'); return { broken: !!i && i.complete && i.naturalWidth === 0, sheet: e.querySelector('.mc-pcs')?.textContent.trim() }; })()");
    await openAt('/m/?anew#/notes'); await openMenu();
    const first = await js("(() => { const i = document.querySelector('[data-open-tile] .mc-pcs img'); return i ? { ok: i.complete && i.naturalWidth > 0 } : null; })()");
    ok('O7 her picture is drawn; one that cannot be had shows her words, never a broken picture', first?.ok && lost && !lost.broken && /lost print/.test(lost.sheet || ''), { first, lost });
    const inks = {}, solid = {};
    for (const look of ['plateau', 'flux', 'nomad']) {
      theme = look; await openAt('/m/?anew#/notes'); await openMenu(); await frame(`open-${look}`);
      inks[look] = await js("(() => { const n = (c) => (c.match(/[\\d.]+/g) || []).map(Number); const lum = (c) => { const [r, g, b] = c.slice(0, 3).map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }; const cv = document.querySelector('[data-open-tile=\"p-draw\"] canvas'); if (!cv) { return null; } let at = cv.parentElement, bg = [0, 0, 0, 0]; while (at && !(bg.length === 3 || bg[3] > 0.5)) { bg = n(getComputedStyle(at).backgroundColor); at = at.parentElement; } const a = lum(n(getComputedStyle(cv).color)), b = lum(bg); return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 10) / 10; })()");
      solid[look] = await js("(() => { const p = document.querySelector('[data-open-panel]'); if (!p) { return null; } const c = (getComputedStyle(p).backgroundColor.match(/[\\d.]+/g) || []).map(Number); return c.length === 3 || c[3] === 1; })()");
    }
    ok('O8 her drawing shows on its sheet in every look', Object.values(inks).every((v) => v >= 3), inks);
    ok('O9 what she can open stands on the room\'s own ground: nothing under it shows through', Object.values(solid).every((v) => v === true), solid);
  });
} catch (e) { console.log(`FAIL  the walk stopped: ${e.message}`); } finally { server.close(); }

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-OPEN VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
