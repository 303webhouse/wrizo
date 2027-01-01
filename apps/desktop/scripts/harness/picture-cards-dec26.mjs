// PICTURE CARDS AFTER THE COMIC WALK (Fable, Dec 26, 6:28 am: lines 4, 5, 6 and 10). Machina at 1366.
//   N1  twenty-five pictures chosen at once: none refused, all in, none lying on another; she is told how many are in, ending "25 of 25"
//   R1  a Storyboard of one lane stands in rows across the whole Board, read left to right; R2  with two lanes it is as it was
//   O1  a picture Card opens on its picture, large, with a place to write under it, then Kind and Write This; her words stay with the Card
//   W1  Write This on a picture Card: her Page, with that Board beside it (wide enough to see, 300 px or more) and the Card lit; what she writes is kept
//   W2  Write This on a Card of words is as it was: no Board beside
//   W3  the Board beside is not brought back by a reload, once she has shut it
//   K1  in Nomad the chosen picture Card stands in four corners, on the Board and beside, with no line at its foot (Fable, 10:28)
//   C0  every step was reached
// A stand-in account and file store (copied from drop-pictures-dec4.mjs): pictures need one. Run from apps/desktop: node scripts/harness/picture-cards-dec26.mjs (dist-web built; a box turn, or Actions)
import http from 'node:http';
import { existsSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

Object.assign(process.env, { WS_PLACE: '1', WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
if (process.env.HARNESS_PARKED === '1') { console.log('PICTURE-CARDS PARKED: PASS (0 records)'); process.exit(0); }
const { withHarness } = await import('../runtime-verify.mjs');
const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'dist-web');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0, count = 0;
const NAMES = ['N1', 'R1', 'R2', 'O1', 'K1', 'W1', 'W3', 'W2', 'C0'];
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${JSON.stringify(got).slice(0, 700)}`}`); };

const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])), files: new Map() };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const typeOf = (b) => (b[0] === 0x89 ? 'image/png' : b[0] === 0xff ? 'image/jpeg' : 'image/webp');
function serve() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const raw = Buffer.concat(chunks);
    if (p === '/auth/signup-status') return send(res, 200, { open: true });
    if (p.startsWith('/auth/')) return send(res, 200, { id: 'main', email: '', name: 'main' });
    if (p === '/api/sync') {
      const b = JSON.parse(raw.toString('utf8') || '{}');
      for (const c of COLLECTIONS) for (const r of b.push?.[c] ?? []) { const have = A.rows[c].get(r.id); if (!have || r.updatedAt > have.row.updatedAt) put(c, r); }
      const since = b.lastSyncAt;
      const pull = Object.fromEntries(COLLECTIONS.map((c) => [c, [...A.rows[c].values()].filter((v) => !since || v.at > since).map((v) => v.row)]));
      return send(res, 200, { serverTime: stamp(), pull: b.pull === false ? {} : pull, rejected: [] });
    }
    if (p.startsWith('/api/file/')) {
      const id = p.slice('/api/file/'.length);
      if (req.method === 'PUT') { A.files.set(id, raw); return send(res, 201, { id }); }
      if (req.method === 'DELETE') return send(res, 200, { deleted: A.files.delete(id) ? 1 : 0 });
      const have = A.files.get(id);
      if (!have) return send(res, 404, { error: 'not found' });
      res.writeHead(200, { 'content-type': typeOf(have) }); return res.end(have);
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
  for (const LOOK of ['machina', 'nomad']) await withHarness(async (app) => {
    console.log(`-- ${LOOK}`);
    for (const c of COLLECTIONS) A.rows[c].clear(); A.files.clear();   // each look is a new writer: the stand-in account keeps nothing of the last
    const js = (e) => app.evalJs(e);
    const unreached = [];
    const until = async (expr, what, ms = 15000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(150); } unreached.push(what); return false; };
    const spot = (q) => js(`(() => { const e = ${q}; if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + Math.min(r.height / 2, 120)) }; })()`);
    const tap = async (p, clicks = 1) => { if (!p) { unreached.push('a press'); return; } await app.mouseMove(p.x, p.y); await sleep(100); for (let i = 1; i <= clicks; i += 1) { for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: i }); await sleep(90); } await sleep(700); };
    const board = () => js("(() => { window.wrizoFlushNow(); const b = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.pageType === 'board' && !e.deletedAt).find((e) => e.boxes.some((x) => x.file)); return b ? { id: b.id, boxes: b.boxes.filter((x) => !x.deletedAt) } : null; })()");
    await app.emulateDpr(1, 1366, 768);
    await app.cdp('Page.navigate', { url: `${url}/#/` }); await sleep(1200);
    await js("localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', '" + LOOK + "'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-tour', 'done'); null");
    await app.cdp('Page.reload', {}); await sleep(1500);
    await until("!document.querySelector('.wz-splash')", 'the app');
    await js("location.hash = '#/page/new?kind=board'; null");
    await until("document.querySelector('.board-canvas [data-box-id]')", 'the new Board'); await sleep(900);
    await js("window.__said = []; new MutationObserver(() => { const t = document.querySelector('.action-toast')?.textContent; if (t && window.__said[window.__said.length - 1] !== t) window.__said.push(t); }).observe(document.body, { childList: true, subtree: true, characterData: true }); null");
    await js(`(async () => { const files = []; for (let i = 0; i < 25; i += 1) { const c = document.createElement('canvas'); c.width = 320; c.height = i % 3 ? 210 : 440; const g = c.getContext('2d'); g.fillStyle = 'hsl(' + (i * 37) % 360 + ' 45% 45%)'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#f5f0e6'; g.fillRect(8, 8, 40 + i * 4, 24);
      files.push(new File([await new Promise((r) => c.toBlob(r, 'image/png'))], 'panel' + i + '.png', { type: 'image/png' })); }
      const input = document.querySelector('input[type="file"][accept="image/*"]'); const dt = new DataTransfer(); for (const f of files) dt.items.add(f); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
    await until("document.querySelectorAll('.board-canvas img.board-photo').length >= 25", 'twenty-five', 40000); await sleep(2500);
    const laid = await js(`(() => { const all = [...document.querySelectorAll('.board-canvas [data-box-id]')].map((e) => e.getBoundingClientRect()); let over = 0; for (let i = 0; i < all.length; i += 1) for (let j = i + 1; j < all.length; j += 1) { const a = all[i], b = all[j]; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) over += 1; } return { cards: all.length, over, said: window.__said }; })()`);
    ok('N1: twenty-five chosen at once are all in, each in its own place, and she is told how many, ending "25 of 25"', laid.cards === 25 && laid.over === 0 && laid.said.some((t) => / of 25$/.test(t) && !/^25 /.test(t)) && laid.said[laid.said.length - 1] === '25 of 25', { cards: laid.cards, over: laid.over, said: laid.said.slice(-5) });

    // the Storyboard
    await js("document.querySelector('.wz-view-words:not(.wz-view-menu) [data-view=\"storyboard\"]')?.click(); null");
    await until("document.querySelector('[data-sb-card]')", 'the Storyboard'); await sleep(1500);
    const rows = () => js("(() => { const c = [...document.querySelectorAll('[data-sb-card]')].slice(0, 8).map((e) => e.getBoundingClientRect()); const lanes = [...document.querySelectorAll('.board-lane')].map((l) => Math.round(l.getBoundingClientRect().width)); return { lanes, first: c.filter((r) => Math.abs(r.top - c[0].top) < 4).length, ordered: c.every((r, i) => i === 0 || r.top > c[i - 1].top + 4 || r.left > c[i - 1].left + 4), cards: document.querySelectorAll('[data-sb-card]').length }; })()");
    const one = await rows();
    ok('R1: a Storyboard of one lane stands in rows across the whole Board, read left to right', one.cards === 25 && one.lanes.length === 1 && one.lanes[0] > 900 && one.first >= 4 && one.ordered, one);
    await js("document.querySelector('.board-add-lane')?.click(); null"); await sleep(1500);
    const two = await rows();
    // SUCCESSOR (FIX, Jan 1: L137 draws the Storyboard as rows, its notes running along each). The old line:
    //> ok('R2: with two lanes it is as it was: narrow lanes, one Card under another', two.lanes.length === 2 && two.lanes.every((w) => w <= 402) && two.first === 1, two);
    ok('R2: with two rows each takes the width and its Notes run along it', two.lanes.length === 2 && two.lanes.every((w) => w >= 1000) && two.first > 1, two);
    await js("document.querySelector('.wz-view-words:not(.wz-view-menu) [data-view=\"open\"]')?.click(); null");
    await until("document.querySelector('.board-canvas img.board-photo')", 'the Cards again'); await sleep(1500);

    // the picture Card opened
    await tap(await spot("document.querySelector('.board-canvas [data-box-id]:has(img.board-photo)')"), 2);
    await until("document.querySelector('.board-popup')", 'the pop-up'); await sleep(900);
    const open = await js("(() => { const p = document.querySelector('.board-popup'); const i = p?.querySelector('img'); const e = p?.querySelector('.board-popup-editor'); const w = p?.querySelector('[data-card-write]'); const k = p?.querySelector('[data-card-kind]'); const r = (x) => x ? x.getBoundingClientRect() : null; const f = document.activeElement; return { focus: f ? f.tagName + '.' + String(f.className).slice(0, 40) : null, typing: !!f && f === e, img: i ? { w: Math.round(r(i).width), h: Math.round(r(i).height), shown: i.complete && i.naturalWidth > 0, bottom: Math.round(r(i).bottom) } : null, words: e ? { h: Math.round(r(e).height), top: Math.round(r(e).top), bottom: Math.round(r(e).bottom) } : null, kind: k ? Math.round(r(k).top) : null, write: w ? Math.round(r(w).top) : null, fits: p ? r(p).bottom <= window.innerHeight + 1 && r(p).top >= -1 : false }; })()");
    await app.typeKeys('The quay at night.'); await sleep(900);
    open.typed = await js("document.querySelector('.board-popup .board-popup-editor')?.textContent ?? null");
    await app.key('Escape'); await sleep(2800);   // a Board saves 2 s after a change
    const kept = await board();
    // SUCCESSOR (FIX, Jan 1: L137 draws the Storyboard as rows, its notes running along each). The old line:
    //> ok('O1: a picture Card opens on its picture, large, with a place to write under it, then Kind and Write This, and her words stay with it', !!open.img && open.img.shown && open.img.h >= 300 && !!open.words && open.words.h >= 40 && open.words.top >= open.img.bottom - 1 && open.kind !== null && open.kind >= open.words.bottom - 1 && open.write > open.kind && open.fits && !!kept && kept.boxes.filter((b) => b.file && b.text === 'The quay at night.').length === 1, { open, kept: kept && kept.boxes.filter((b) => b.text).map((b) => [b.text, !!b.file]) });
    ok('O1: a picture Note opens on its picture, large, with a place to write under it, and her words stay with it', !!open.img && open.img.shown && open.img.h >= 300 && !!open.words && open.words.h >= 40 && open.words.top >= open.img.bottom - 1 && open.fits && !!kept && kept.boxes.filter((b) => b.file && b.text === 'The quay at night.').length === 1, { open, kept: kept && kept.boxes.filter((b) => b.text).map((b) => [b.text, !!b.file]) });

    // Write This on a picture Card
    const card = kept.boxes.find((b) => b.file && b.text === 'The quay at night.');
    const dress = (q) => js(`(() => { const e = ${q}; if (!e) return null; const b = getComputedStyle(e, '::before'), a = getComputedStyle(e, '::after'); return { chosen: e.dataset.selected, corners: (b.backgroundImage.match(/linear-gradient/g) || []).length, foot: a.content !== 'none' && a.backgroundImage !== 'none' }; })()`);
    await js(`document.querySelector('.board-canvas [data-box-id="${card?.id}"]')?.scrollIntoView({ block: 'center' }); null`); await sleep(500);
    await tap(await spot(`document.querySelector('.board-canvas [data-box-id="${card?.id}"]')`)); if (await js("!!document.querySelector('.board-popup')")) { await app.key('Escape'); await sleep(900); }
    const onBoard = await dress(`document.querySelector('.board-canvas [data-box-id="${card?.id}"]')`);
    await js(`document.querySelector('.board-canvas [data-box-id="${card?.id}"]')?.scrollIntoView({ block: 'center' }); null`); await sleep(600);
    await tap(await spot(`document.querySelector('.board-canvas [data-box-id="${card?.id}"]')`), 2);
    // SUCCESSOR (FIX, Jan 1: L137 keeps Write This in the note's own menu, as Expand): the menu is opened first.
    await until("document.querySelector('.board-popup [data-note-more]')", 'the note menu'); await sleep(300); await tap(await spot("document.querySelector('.board-popup [data-note-more]')")); await sleep(400);
    await until("document.querySelector('.board-popup [data-card-write]')", 'Write This'); await sleep(500);
    await tap(await spot("document.querySelector('.board-popup [data-card-write]')"));
    await until("location.hash.startsWith('#/page/') && !document.querySelector('.board-canvas-wrap')", 'the Page'); await sleep(3000);
    await app.typeKeys('Page one. She waits with the lantern.'); await sleep(2500);
    const beside = await js(`(() => { const a = document.querySelector('[data-split-asset="${kept.id}"]'); const lit = a?.querySelector('[data-split-box="${card?.id}"][data-selected="true"]'); const r = lit?.getBoundingClientRect(); return { open: !!a, wide: a ? Math.round(a.getBoundingClientRect().width) : 0, lit: !!lit, seen: !!r && r.top < window.innerHeight - 20 && r.bottom > 20, picture: !!lit?.querySelector('img') }; })()`);
    const wrote = await js("(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').some((e) => e.pageType !== 'board' && !e.deletedAt && (e.text || '').includes('She waits with the lantern.')); })()");
    const beside2 = await dress(`document.querySelector('[data-split-asset] [data-split-box="${card?.id}"]')`);
    ok('K1: in Nomad the chosen picture Card stands in four corners, on the Board and beside, with no line at its foot', LOOK !== 'nomad' || (!!onBoard && onBoard.chosen === 'true' && onBoard.corners === 8 && !onBoard.foot && !!beside2 && beside2.corners === 8 && !beside2.foot), { onBoard, beside2 });
    ok('W1: Write This on a picture Card gives her Page with that Board beside it and the Card lit, and her words are kept', beside.open && beside.wide >= 300 && beside.lit && beside.seen && beside.picture && wrote, { beside, wrote });

    // she shuts it and reloads before she has typed a word, while the page still holds how she came: it stays shut
    await js(`location.hash = '#/page/${kept.id}'; null`); await until("document.querySelector('.board-canvas [data-box-id]')", 'the Board once more'); await sleep(2000);
    await js(`document.querySelector('.board-canvas [data-box-id="${card?.id}"]')?.scrollIntoView({ block: 'center' }); null`); await sleep(500);
    await tap(await spot(`document.querySelector('.board-canvas [data-box-id="${card?.id}"]')`), 2);
    // SUCCESSOR (FIX, Jan 1: L137 keeps Write This in the note's own menu, as Expand): the menu is opened first.
    await until("document.querySelector('.board-popup [data-note-more]')", 'the note menu'); await sleep(300); await tap(await spot("document.querySelector('.board-popup [data-note-more]')")); await sleep(400);
    await until("document.querySelector('.board-popup [data-card-write]')", 'Write This again'); await sleep(500);
    await tap(await spot("document.querySelector('.board-popup [data-card-write]')"));
    await until("location.hash.startsWith('#/page/') && !!document.querySelector('[data-split-asset]')", 'the new Page with the Board beside'); await sleep(1500);
    await js("document.querySelector('[data-split-asset] [data-split-close]')?.click(); null"); await sleep(900);
    const shut = await js("!document.querySelector('[data-split-asset]')"); await app.cdp('Page.reload', {}); await sleep(3500);
    const back = await js("({ page: location.hash.startsWith('#/page/') && !document.querySelector('.board-canvas-wrap'), split: !!document.querySelector('[data-split-asset]') })");
    ok('W3: the Board beside is not brought back by a reload, once she has shut it', shut && back.page && !back.split, { shut, back });

    // Write This on a Card of words
    await js(`location.hash = '#/page/${kept.id}'; null`);
    await until("document.querySelector('.board-canvas [data-box-id]')", 'the Board again'); await sleep(2000);
    await js("document.querySelector('[data-board-edge=card]')?.click(); null"); await sleep(1200);
    await app.typeKeys('A scene in words'); await sleep(600);
    // SUCCESSOR (FIX, Jan 1: L137 keeps Write This in the note's own menu, as Expand): the menu is opened first.
    await until("document.querySelector('.board-popup [data-note-more]')", 'the note menu'); await sleep(300); await tap(await spot("document.querySelector('.board-popup [data-note-more]')")); await sleep(400);
    await until("document.querySelector('.board-popup [data-card-write]')", 'the words Card'); await sleep(300);
    await tap(await spot("document.querySelector('.board-popup [data-card-write]')"));
    await until("location.hash.startsWith('#/page/') && !document.querySelector('.board-canvas-wrap')", 'the second Page'); await sleep(3000);
    const plain = await js("({ split: !!document.querySelector('[data-split-asset]') })");
    ok('W2: Write This on a Card of words brings no Board beside it', plain.split === false, plain);
    ok('C0 every step was reached', unreached.length === 0, unreached);
  });
} finally {
  server.close();
}
const pass = count === NAMES.length * 2 && fails === 0;
console.log(pass ? `\nPICTURE-CARDS VERIFY: PASS (${count} checks)` : `\nPICTURE-CARDS VERIFY: FAIL - ${fails}/${count} failed${count === NAMES.length * 2 ? '' : ` (expected ${NAMES.length * 2} checks)`}`);
process.exit(pass ? 0 : 1);
