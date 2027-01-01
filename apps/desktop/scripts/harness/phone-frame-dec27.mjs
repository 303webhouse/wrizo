// THE NEW FRAME ON THE NEW PHONE (MOBILE-B; Fable's phone brief, 6, and Dec 27, 3:10, 3:33 and 3:45 am): a Page and a Board (back at the left, Sections at the right, words large on the room), the row
// there, New > Board, heads with no band, waiting notes in the wall, Open's names, a Board's small picture, Flux's rows. On the built phone at /m/?anew (390 x 844) against a stand-in account.
// Run:  node apps/desktop/scripts/harness/phone-frame-dec27.mjs   (after build:web; on a runner, or a box turn on this machine)
import http from 'node:http';
import { existsSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(here, '..', '..'), 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'suite', 'frames-frame');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 600)}]`}`); };
const WANT = 19;
const OFF = { on: false };   // the signal gone: nothing goes up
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
put('journalEntries', row('p-count', 22, { projectId: 'pj', text: 'She had her mother\u2019s hands. The bell rang, and nobody on the ferry looked up.' }));
put('journalEntries', row('b-people', 23, { pageType: 'board', projectId: 'pj', text: 'People', boxes: [{ id: 'c1', kind: 'text', x: 0.05, y: 0.05, w: 0.3, h: 0.12, z: 1, text: 'Maren Oake' }, { id: 'c2', kind: 'text', x: 0.65, y: 0.07, w: 0.3, h: 0.12, z: 2, text: 'Dob' }] }));
put('journalEntries', row('n-one', 25, { pageType: 'note', text: 'Eleven aboard, he says.' }));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
function serve() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    let body = '';
    for await (const chunk of req) body += chunk;
    if (p === '/auth/signup-status') return send(res, 200, { open: true });
    if (p.startsWith('/auth/')) return send(res, 200, { id: 'main', email: '', name: 'main' });
    if (p === '/api/sync' && OFF.on) return send(res, 500, {});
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
    // a voice on the phone itself, so Listen has something to say her words with
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (window.speechSynthesis) { const v = { name: 'Test', lang: 'en-US', localService: true, default: true, voiceURI: 'test' }; window.speechSynthesis.getVoices = () => [v]; window.speechSynthesis.speak = () => {}; window.speechSynthesis.cancel = () => {}; window.speechSynthesis.resume = () => {}; window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } }; }" });
    const open = async (hash, wait = "document.querySelector('[data-row4]')") => {
      await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(200);
      await app.cdp('Page.navigate', { url: `${url}/m/?anew${hash}` }); await sleep(1000);
      await until(wait); await sleep(1800);
    };
    const press = async (sel, wait = 700) => { const at = await js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; e.click(); return true; })()`); await sleep(wait); return at; };
    const row = () => js("[...document.querySelectorAll('[data-row4] .mc-b4 .mc-wd')].map((e) => e.textContent.trim()).join()");

    await open('#/doc/p-count/read', "document.querySelector('.mc-bigname')");
    await until("document.querySelector('.mc-reading .mc-page p, .mc-reading .mc-page')");
    const room = () => js("(() => { const n = document.querySelector('.mc-bigname'), r = n.getBoundingClientRect(), range = document.createRange(); range.selectNodeContents(n); const t = range.getBoundingClientRect(); const next = [...document.querySelectorAll('.mc-reading .mc-ph, .mc-reading .mc-page p, .mc-boardcards [data-card]')].map((e) => e.getBoundingClientRect().top).sort((a, b) => a - b)[0]; return { left: Math.round(t.left), air: next === undefined ? null : Math.round(next - r.bottom) }; })()");
    const page = await js("({ back: document.querySelector('[data-back]')?.textContent.trim(), title: document.querySelector('.mc-bigname')?.textContent.trim(), old: !!document.querySelector('.mc-tabs, .mc-strip'), size: parseFloat(getComputedStyle(document.querySelector('.mc-reading .mc-page')).fontSize), ground: getComputedStyle(document.querySelector('.mc-reading .mc-page')).backgroundColor })");
    await shot('page');
    const pageRoom = await room();
    ok('F1 a Page: back to its Project at the left, its title large, her words at 21 to 23 on the room, and no tabs or boxes of Sections', page.back === 'The Ferry Letters' && page.title === 'The Tide Book' && !page.old && page.size >= 21 && page.size <= 23 && page.ground === 'rgba(0, 0, 0, 0)' && pageRoom.left === 24 && pageRoom.air >= 12, { page, pageRoom });
    await press('[data-sections]');
    const sheet = await js("({ parts: [...document.querySelectorAll('.mc-sheet [data-part]')].map((e) => e.dataset.part), views: [...document.querySelectorAll('.mc-sheet [data-view]')].map((e) => e.dataset.view) })");
    await shot('sections');
    await js('history.back(); null'); await sleep(700);
    const shut = await js("({ sheet: !!document.querySelector('.mc-sheet'), at: location.hash })");
    await press('[data-sections]'); await press('.mc-sheet [data-part=\"p-tide\"]', 1200);
    const other = await js("({ at: location.hash, words: document.querySelector('.mc-reading .mc-page')?.textContent || '' })");
    ok('F2 Sections rise in a sheet with the Plan and Notes under them; Back closes it and she stays; a press takes her to the Section', sheet.parts.length === 2 && sheet.views.join() === 'plan,assets' && !shut.sheet && shut.at.startsWith('#/doc/p-count') && other.at.startsWith('#/doc/p-count/read/p-tide') && /wrong on two days/.test(other.words), { sheet, shut, other });
    await open('#/doc/p-count/read', "document.querySelector('[data-row-listen]')");
    const rowPage = await row();
    await press('[data-row-listen]', 900);
    const aloud = await js("!!document.querySelector('.mc-aloud-row')");
    await press('[data-row-edit]', 1200);
    const edit = await js('location.hash');
    ok('F3 the row on a Page is Edit, Listen, Menu; Listen reads, Edit writes at its end', rowPage === 'Edit,Listen,Menu' && aloud && edit.startsWith('#/append/p-count'), { rowPage, aloud, edit });

    await open('#/board/b-people', "document.querySelector('.mc-boardcards [data-card]')");
    const board = await js("({ back: document.querySelector('[data-back]')?.textContent.trim(), title: document.querySelector('.mc-bigname')?.textContent.trim(), toggle: !!document.querySelector('.mc-showas'), ground: getComputedStyle(document.querySelector('.mc-boardcards')).backgroundColor, cols: new Set([...document.querySelectorAll('.mc-boardcards [data-card]')].map((e) => Math.round(e.getBoundingClientRect().left))).size })");
    await shot('board');
    const boardRoom = await room();
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok('F4 a Board in the same frame: back to its Project, its name large, its Cards two across on the room', board.back === 'The Ferry Letters' && board.title === 'People' && !board.toggle && board.ground === 'rgba(0, 0, 0, 0)' && board.cols === 2 && boardRoom.left === 24 && boardRoom.air >= 12 && (await row()) === 'New Card,Photo,Menu', { board, boardRoom });
    ok('F4 a Board in the same frame: back to its Project, its name large, its Cards two across on the room', board.back === 'The Ferry Letters' && board.title === 'People' && !board.toggle && board.ground === 'rgba(0, 0, 0, 0)' && board.cols === 2 && boardRoom.left === 24 && boardRoom.air >= 12 && (await row()) === 'New Note,Photo,Menu', { board, boardRoom });

    const boards = () => [...A.rows.journalEntries.values()].map((v) => v.row).filter((e) => e.pageType === 'board' && !e.deletedAt).length;
    const local = () => js("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.pageType === 'board' && !e.deletedAt).map((e) => ({ id: e.id, cards: (e.boxes || []).map((b) => b.text) }))");
    await open('#/note', "document.querySelector('[data-note-text]')");
    const before = (await local()).length;
    await press('[data-row4] [data-menu]'); await press('[data-menu-row=\"new\"]'); await press('[data-menu-row=\"board\"]', 1200);
    const ready = await js("document.activeElement === document.querySelector('[data-new-card]')");
    await js('history.back(); null'); await sleep(1500);
    const untouched = (await local()).length;
    await press('[data-row4] [data-menu]'); await press('[data-menu-row=\"new\"]'); await press('[data-menu-row=\"board\"]', 1200);
    await app.typeKeys('A first card'); await sleep(1800);
    const offered = await row();
    await js("location.hash = '#/note'; null"); await sleep(3000);
    const after = await local();
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok('F5 New > Board opens blank with one Card ready to type, and is kept only when something is on it', ready && untouched === before && after.length === before + 1 && after.some((b) => b.cards.join() === 'A first card') && /New Card/.test(offered), { ready, before, untouched, after, offered });
    ok('F5 New > Board opens blank with one Card ready to type, and is kept only when something is on it', ready && untouched === before && after.length === before + 1 && after.some((b) => b.cards.join() === 'A first card') && /New Note/.test(offered), { ready, before, untouched, after, offered });

    await open('#/notes', "document.querySelector('.mc-noteswall')");
    const head = await js("(() => { const h = document.querySelector('.mc-head'), t = h.querySelector('.mc-h'), r = t.getBoundingClientRect(); return { left: Math.round(r.left), size: parseFloat(getComputedStyle(t).fontSize), band: getComputedStyle(h).backgroundColor, back: !!h.querySelector('.mc-back') }; })()");
    await shot('notes');
    ok('F6 no band across the top: the head stands large on the room at the margin of 24', Math.abs(head.left - 24) <= 3 && head.size === 28 && head.band === 'rgba(0, 0, 0, 0)' && !head.back, head);
    OFF.on = true;
    await open('#/note', "document.querySelector('[data-note-text]')");
    if (await js("!!document.querySelector('[data-note-plus]')")) await press('[data-note-plus]');
    await js("document.querySelector('[data-note-text]').focus(); null"); await app.typeKeys('Waiting for the signal.'); await sleep(1500);
    await js("location.hash = '#/notes'; null"); await sleep(2000);
    const waits = await js("(() => { const w = document.querySelector('.mc-noteswall [data-waiting]'); return { inWall: !!w, clock: !!w?.querySelector('.mc-clock'), said: w?.title, rows: !!document.querySelector('.mc-waiting'), words: w?.textContent || '' }; })()");
    await shot('waiting');
    ok('F7 a note that waits is a note like every other, in the wall, with a small clock', waits.inWall && waits.clock && waits.said === 'Waiting' && !waits.rows && /Waiting for the signal/.test(waits.words), waits);
    OFF.on = false;

    await open('#/note', "document.querySelector('[data-row4]')");
    await press('[data-row4] [data-menu]'); await press('[data-menu-row=\"open\"]', 1500);
    const tiles = await js("[...document.querySelectorAll('[data-open-tile]')].map((e) => ({ kind: e.dataset.kind, name: !!e.querySelector('.mc-tt'), under: e.querySelector('.mc-tk')?.textContent.trim() }))");
    ok('F8 Open says a note\'s words once: under it its kind and when; a Page and a Board keep their names', tiles.filter((x) => x.kind === 'note').every((x) => !x.name && /^Note/.test(x.under)) && tiles.filter((x) => x.kind !== 'note').every((x) => x.name) && tiles.some((x) => /^Note · /.test(x.under)), tiles);
    const fill = await js("(() => { const t = document.querySelector('[data-open-tile=\"b-people\"] .mc-small'); if (!t) return null; const a = t.getBoundingClientRect(), c = [...t.children].map((e) => e.getBoundingClientRect()); const l = Math.min(...c.map((r) => r.left)), r = Math.max(...c.map((r) => r.right)), u = Math.min(...c.map((r) => r.top)), d = Math.max(...c.map((r) => r.bottom)); return { wide: (r - l) / a.width, tall: (d - u) / a.height, mid: Math.abs((u + d) / 2 - (a.top + a.bottom) / 2) }; })()");
    await shot('open');
    ok('F9 a Board\'s small picture is drawn from the box round its Cards, in the middle of its sheet', !!fill && Math.max(fill.wide, fill.tall) > 0.95 && fill.mid <= 2, fill);
    await open('#/note', "document.querySelector('[data-row4]')");
    await js("document.documentElement.setAttribute('data-dress', 'flux'); null"); await sleep(600);
    await press('[data-row4] [data-menu]');
    const heights = await js("[...document.querySelectorAll('.mc-list4 .mc-li4')].map((e) => Math.round(e.getBoundingClientRect().height))");
    ok('F10 Flux\'s Menu rows are 48 to the finger', heights.length >= 5 && heights.every((h) => h >= 48), heights);
    // handing over and sharing a picture are rows of the Menu on a Page, and nothing hangs under her name
    await open('#/doc/p-count/read', "document.querySelector('.mc-bigname')");
    const hung = await js("[...document.querySelectorAll('.mc-shell [data-mc-share], .mc-shell [data-mc-show]')].filter((e) => e.getBoundingClientRect().width > 0).length");
    await press('[data-row4] [data-menu]');
    const rows = await js("[...document.querySelectorAll('[data-menu-row]')].map((e) => e.dataset.menuRow)");
    ok('F11 handing over and sharing are rows of the Menu; nothing hangs under her name', hung === 0 && rows.includes('show') && rows.includes('share'), { hung, rows });
    // by day, every head can be read, and Find's field is not a dark bar
    await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
    const read = [];
    for (const dress of ['plateau', 'machina', 'flux']) {
      for (const [hash, sel] of [['#/notes', '.mc-head .mc-h'], ['#/find/', '.mc-find'], ['#/library/docs', '.mc-head .mc-h'], ['#/doc/p-count/read', '.mc-backline']]) {
        await open(hash, `document.querySelector('${sel}')`);
        await js(`document.documentElement.setAttribute('data-dress', '${dress}'); null`); await sleep(500);
        const c = await js(`(() => { const e = document.querySelector('${sel}'); const rgb = (v) => (v.match(/[\\d.]+/g) || []).slice(0, 4).map(Number); const under = (el) => { while (el) { const b = rgb(getComputedStyle(el).backgroundColor); if (b.length === 3 || b[3] > 0.5) return b; el = el.parentElement; } return rgb(getComputedStyle(document.body).backgroundColor); }; const lum = (v) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(v[0]) + 0.7152 * f(v[1]) + 0.0722 * f(v[2]); }; const ink = lum(rgb(getComputedStyle(e.matches('.mc-find') ? e.querySelector('input') : e).color)), ground = lum(under(e)); return { ratio: (Math.max(ink, ground) + 0.05) / (Math.min(ink, ground) + 0.05), ground }; })()`);
        read.push({ dress, hash, ratio: Math.round(c.ratio * 10) / 10, light: c.ground > 0.4 });
      }
    }
    await shot('by-day');
    await app.cdp('Emulation.setEmulatedMedia', { features: [] });
    ok('F12 by day every head reads at 4.5 to 1 or better on a light ground, Find\'s field too', read.every((r) => r.ratio >= 4.5 && (r.light || r.dress === 'flux')), read.filter((r) => r.ratio < 4.5 || (!r.light && r.dress !== 'flux')));
    // one rule for every head, and what stands under it begins at the same edge
    const heads = {};
    for (const [hash, h, under] of [['#/notes', '.mc-head .mc-h', '.mc-noteswall > li'], ['#/library/docs', '.mc-head .mc-h', '[data-last-page]'], ['#/find/', '.mc-head .mc-h', '.mc-find'], ['#/themes', '.ph-h', '.ph-tile'], ['#/settings', '.ph-h', '.ph-set']]) {
      await open(hash, `document.querySelector('${h}')`);
      heads[hash] = await js(`(() => { const e = document.querySelector('${h}'), r = e.getBoundingClientRect(), s = getComputedStyle(e), u = document.querySelector('${under}'); return { left: Math.round(r.left), top: Math.round(r.top), size: parseFloat(s.fontSize), weight: s.fontWeight, under: u ? Math.round(u.getBoundingClientRect().left) : null }; })()`);
    }
    const all = Object.values(heads);
    ok('F13 every head on one line, at one left edge (24), one size and weight; what is under it begins at that edge', all.every((x) => Math.abs(x.left - 24) <= 1 && Math.abs(x.top - all[0].top) <= 1 && x.size === 28 && x.weight === all[0].weight && x.under !== null && Math.abs(x.under - 24) <= 1), heads);
    // held sideways, the phone is still the phone
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true });
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 1, mobile: true });
    await open('#/note', "document.querySelector('[data-row4]')");
    const sideways = await js("({ two: !!document.querySelector('.mc-two'), anew: document.documentElement.hasAttribute('data-anew'), note: !!document.querySelector('[data-note-text]') })");
    await shot('sideways');
    ok('F14 a phone held sideways wears the same frame: the Note, the row at the foot, no panes', !sideways.two && sideways.anew && sideways.note, sideways);
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    OFF.on = true;
    await open('#/note', "document.querySelector('[data-note-text]')");
    if (await js("!!document.querySelector('[data-note-plus]')")) await press('[data-note-plus]');
    await js("document.querySelector('[data-note-text]').focus(); null"); await app.typeKeys('Still waiting.'); await sleep(1500);
    await press('[data-row4] [data-menu]'); await press('[data-menu-row=\"open\"]', 1500);
    const waiting = await js("[...document.querySelectorAll('[data-open-tile] .mc-tk')].map((e) => e.textContent.trim()).filter((x) => /Waiting/.test(x))");
    OFF.on = false;
    ok('F15 where Waiting stands the day is left out, so it keeps to one line', waiting.length >= 1 && waiting.every((x) => x === 'Note · Waiting'), waiting);
    // against the approved sheet: by night nothing is a white box in a dark room; at 360 the reading row is one line; her Page's name keeps to one line beside Done
    await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 360, height: 780, deviceScaleFactor: 1, mobile: true });
    const bright = (sel) => js(`(() => { let e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const lum = (v) => 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; while (e) { const m = (getComputedStyle(e).backgroundColor.match(/[\\d.]+/g) || []).map(Number); if (m.length === 3 || m[3] > 0.5) return lum(m); e = e.parentElement; } return lum((getComputedStyle(document.body).backgroundColor.match(/[\\d.]+/g) || [0, 0, 0]).map(Number)); })()`);
    const fields = [], sheets = [];
    for (const dress of ['machina', 'plateau', 'flux']) {
      await open('#/append/p-count', "document.querySelector('[data-mc-append]')");
      await js(`document.documentElement.setAttribute('data-dress', '${dress}'); null`); await sleep(500);
      fields.push({ dress, lum: await bright('[data-mc-append]') });
      await open('#/board/b-people', "document.querySelector('.mc-boardcards [data-card]')");
      await js(`document.documentElement.setAttribute('data-dress', '${dress}'); null`); await sleep(500);
      sheets.push({ dress, lum: await bright('.mc-boardcards [data-card]') });
    }
    await shot('board-by-night');
    ok('F16 by night the field she writes in is the room, not a white box', fields.every((x) => x.lum !== null && x.lum < 60), fields);
    ok('F17 by night a Board\'s Cards are dark sheets', sheets.every((x) => x.lum !== null && x.lum < 70), sheets);
    await open('#/append/p-count', "document.querySelector('[data-mc-append]')");
    // SUCCESSOR (Fable, Dec 31: both writing screens stand under the one top line of a Page she reads; her Page's name is the way back to it, and the room it took goes to her words). The old lines, verbatim:
//>     const name = await js("(() => { const h = document.querySelector('.mc-write .mc-h'), s = getComputedStyle(h); return { lines: Math.round(h.getBoundingClientRect().height / parseFloat(s.lineHeight)), size: parseFloat(s.fontSize), cut: s.textOverflow }; })()");
    const name = await js("(() => { const h = document.querySelector('.mc-write .mc-head [data-back] span'), s = getComputedStyle(h); const r = h.getBoundingClientRect(), d = document.querySelector('.mc-write [data-done]').getBoundingClientRect(); return { lines: Math.round(r.height / (parseFloat(s.fontSize) * 1.4)), says: h.textContent, cut: s.textOverflow, wrap: s.whiteSpace, clear: r.right <= d.left, level: Math.abs((r.top + r.height / 2) - (d.top + d.height / 2)) <= 3, again: [...document.querySelectorAll('.mc-write h1, .mc-write .mc-h')].length }; })()");
    await shot('edit');
//>     ok('F18 in Edit her Page\'s name is one line at the size it has on the Page, cut at its end', name.lines === 1 && name.size === 28 && name.cut === 'ellipsis', name);
    ok('F18 in Edit her Page\'s name is one line, the way back to it, cut at its end and clear of Done, and is not said twice', name.lines === 1 && name.says.length > 0 && name.cut === 'ellipsis' && name.wrap === 'nowrap' && name.clear && name.level && name.again === 0, name);
    await open('#/doc/p-count/read', "document.querySelector('[data-row-listen]')");
    await press('[data-row-listen]', 1000);
    const tops = await js("[...document.querySelectorAll('.mc-aloud-row > *')].map((e) => { const r = e.getBoundingClientRect(); return { mid: Math.round(r.top + r.height / 2), w: Math.round(r.width), right: Math.round(r.right) }; })");
    await shot('reading-360');
    ok('F19 at 360 the reading row is one line, each mark whole on the screen', tops.length === 7 && new Set(tops.map((x) => x.mid)).size === 1 && tops.every((x) => x.right <= 360) && tops.filter((x) => x.w >= 48).length >= 6, tops);
    await app.cdp('Emulation.setEmulatedMedia', { features: [] });
  });
} catch (e) { console.log(`FAIL  the walk stopped: ${e.message}`); } finally { server.close(); }
const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nPHONE-FRAME VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
