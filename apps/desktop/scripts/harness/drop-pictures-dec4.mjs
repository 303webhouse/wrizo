// A PICTURE DROPPED OR PASTED ONTO A BOARD (Fable, Dec 4, 11:12 am: "A dropped or pasted JPEG, PNG or WebP becomes the Add Photo Card, redrawn on the device; nothing new is saved ... the plain stored name (her
// file's own name is not kept), 10 at a time, an ordinary Board's canvas only, only the picture's file from a web drag (no address, no HTML) ... Every other file is refused with one quiet line ... A drop while a
// Sheet, a Card's pop-up or a menu stands open over the Board adds nothing"; src/components/board/useBoardPictures.ts). RED FIRST.
//
// WHAT THIS BROWSER CANNOT SHOW: a real file dragged in from the desktop or from another window. The drags here are the browser's own (CDP Input.dispatchDragEvent, naming files on disk; no event is made in the
// page) at a spot first shown to be what a pointer would reach; the pastes are the browser's own paste of its own clipboard (Ctrl+V). The hand proof of a drag from outside is a person's.
//
//   DROP    a large JPEG with camera notes becomes one picture Card where it was dropped: the Add Photo Card and no new field, 2560 px and 2 MB at most, the notes gone, stored as photo.jpg, drawn
//   TWO     a PNG and a WebP at once: two Cards, one step apart, stored as photo.png and photo.webp
//   WEB     a picture dragged with an address and HTML beside it: the picture only; no address, no words
//   PASTE   a picture on the clipboard becomes a picture Card in the middle of what is in view
//   WORDS   a clipboard with words (alone, or beside a picture) adds nothing
//   ONLY    a GIF, a PDF, a text file: no Card, "Only pictures can be added here for now."
//   MIXED   a picture and a text file: the picture lands, and she is told about the other
//   LARGE   over 10 MB: no Card, "That picture is over 10 MB."
//   BAD     a picture that cannot be drawn, and an empty file: no Card, "That couldn't be added."
//   MANY    eleven at once are all added, and she is told how many are in (Fable, Dec 26: nothing is refused for being many; was: none added, "Add up to 10 at a time."); ten are all added
//   FIRST   with the upload never finishing, the Card is already on the Board (so closing the app loses nothing)
//   FULL    no room: the Card is taken back, "There's no room for more pictures."; also when she has left the Board before the answer
//   COVERED with a Card's pop-up, a Sheet or a menu standing open over the Board, a drop and a paste add nothing
//   INK     with the pen out, a dropped picture still lands, as a Card under her ink, and the pen stays out (VISUAL-B's line, Fable, Dec 4, 11:41 am)
//   ELSE    a system Board (the Trash) takes no picture
//   THEME   it works in each of the three themes, at 1366 and 1920, each page wearing the theme set
//   OUT     signed out: no Card, "Sign in to add pictures."
// FRAMES: $RUNNER_TEMP/suite/drop-pictures-frames (else the OS temp).
// Run (from apps/desktop): node scripts/harness/drop-pictures-dec4.mjs   (dist-web built; a box turn on the PC, or the Actions harness)
import http from 'node:http';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

Object.assign(process.env, { WS_PLACE: '1', WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });   // the live defaults
const { withHarness } = await import('../runtime-verify.mjs');

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(here, '..', '..', 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'drop-pictures-frames');
const SHOTS = path.join(FRAMES, 'inputs');
mkdirSync(path.join(SHOTS, 'a-folder'), { recursive: true });

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const SAVED = 3200;   // a Board saves 2 s after a change, and storage 0.3 s after that: nothing is read, and nothing is called absent, before then

const LINE = {
  only: 'Only pictures can be added here for now.', large: 'That picture is over 10 MB.', bad: "That couldn’t be added.", many: 'Add up to 10 at a time.',
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> only: 'Only pictures can be added here for now.', large: 'That picture is over 10 MB.', bad: "That couldn't be added.", many: 'Add up to 10 at a time.',
  full: "There’s no room for more pictures.", out: 'Sign in to add pictures.',
  // SUPERSEDED (PRESETS-B, Dec 26: Nick, the app's quotes and apostrophes are curly). As it stood:
  //> full: "There's no room for more pictures.", out: 'Sign in to add pictures.',
};
const CARD_KEYS = ['file', 'h', 'id', 'kind', 'text', 'updatedAt', 'w', 'x', 'y', 'z'];

// ---- the stand-in account and file store ---------------------------------------------------------------------------------------------------------------------
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])), files: new Map(), names: new Map(), stall: false, full: false, held: [], out: false };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const T = (n) => new Date(Date.UTC(2026, 10, 20, 9, n)).toISOString();
const entry = (id, text, n, extra = {}) => ({ id, text, projectId: null, source: 'page', origin: 'loose', createdAt: T(n), updatedAt: T(n), ...extra });
const word = { id: 'k', kind: 'text', x: 0.04, y: 0.04, w: 0.22, h: 0.1, z: 1, text: 'The mill floods' };
const BOARDS = ['drop', 'two', 'web', 'paste', 'words', 'only', 'mixed', 'large', 'bad', 'many', 'ten', 'first', 'full', 'away', 'other', 'popup', 'menu', 'sheet', 'ink', 'plateau', 'flux', 'machina', 'out'];
BOARDS.forEach((name, i) => {
  const boxes = [{ ...word, id: `${name}-k` }];
  if (name === 'sheet') boxes.push({ id: 'sheet-s', kind: 'ink', sheet: 'page', x: 0.04, y: 0.18, w: 0.16, h: 0.22, z: 2, strokes: [] });
  put('journalEntries', entry(`b-${name}`, `Board ${name}`, i + 1, { pageType: 'board', boxes }));
});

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
    if (p.startsWith('/auth/')) return A.out ? send(res, 401, { error: 'signed out' }) : send(res, 200, { id: 'main', email: '', name: 'main' });
    if (p === '/api/sync') {
      if (A.out) return send(res, 401, { error: 'signed out' });
      const b = JSON.parse(raw.toString('utf8') || '{}');
      for (const c of COLLECTIONS) for (const r of b.push?.[c] ?? []) { const have = A.rows[c].get(r.id); if (!have || r.updatedAt > have.row.updatedAt) put(c, r); }
      const since = b.lastSyncAt;
      const pull = Object.fromEntries(COLLECTIONS.map((c) => [c, [...A.rows[c].values()].filter((v) => !since || v.at > since).map((v) => v.row)]));
      return send(res, 200, { serverTime: stamp(), pull: b.pull === false ? {} : pull, rejected: [] });
    }
    if (p.startsWith('/api/file/')) {
      const id = p.slice('/api/file/'.length);
      if (req.method === 'PUT') {
        const keep = () => { A.files.set(id, raw); A.names.set(id, decodeURIComponent(String(req.headers['x-file-name'] ?? ''))); };
        if (A.stall) { A.held.push({ res, keep }); return; }
        if (A.full) return send(res, 507, { error: 'full' });
        keep(); return send(res, 201, { id });
      }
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

/** A JPEG's width and height, from its first start-of-frame. */
function jpegSize(b) {
  for (let i = 2; i + 9 <= b.length;) {
    if (b[i] !== 0xff) return null;
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
}

const { server, url } = await serve();

try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const size = (width, height) => app.cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    const until = async (expr, ms = 8000) => {
      const end = Date.now() + ms;
      while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* the page is changing */ } await sleep(120); }
      return false;
    };
    const load = async () => { await app.cdp('Page.navigate', { url: `${url}/#/` }); await sleep(300); await app.cdp('Page.reload', {}); await sleep(1500); await until("!document.querySelector('.wz-splash')", 15000); };   // a real load: the same address after the # alone loads nothing
    const openBoard = async (name, hash = `#/page/b-${name}`) => {
      await js(`location.hash = ${q(hash)}`);
      await until("document.querySelector('.board-canvas') && !document.querySelector('.wz-splash')", 20000);
      await sleep(900);
    };
    const boxes = (name) => js(`(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${q(`b-${name}`)})?.boxes ?? []).filter((b) => !b.deletedAt && !b.purgedAt)`);
    const pictures = async (name) => (await boxes(name)).filter((b) => b.file);
    const line = () => js("document.querySelector('.action-toast')?.textContent ?? null");
    const drawn = () => js("[...document.querySelectorAll('img.board-photo')].filter((i) => i.complete && i.naturalWidth > 0).length");
    /** A clear spot of the Board's canvas, and whether a pointer there reaches it; `fx`, `fy` as fractions of the canvas's width. */
    const spot = (fx = 0.5, fy = 0.12) => js(`(() => { const c = document.querySelector('.board-canvas'); if (!c) return { reached: false, why: 'no canvas' };
      const r = c.getBoundingClientRect(); const x = Math.round(r.left + ${fx} * r.width), y = Math.round(r.top + ${fy} * r.width);
      const hit = document.elementFromPoint(x, y);
      return { x, y, reached: !!hit && !!hit.closest('.board-canvas-wrap') && !hit.closest('.board-box'), fx: (x - r.left) / r.width, fy: (y - r.top) / r.width, hit: hit ? hit.tagName + '.' + String(hit.className).slice(0, 80) : null }; })()`);
    const drag = async (p, files, items = []) => { for (const type of ['dragEnter', 'dragOver', 'dragOver', 'drop']) await app.cdp('Input.dispatchDragEvent', { type, x: p.x, y: p.y, data: { items, files, dragOperationsMask: 19 } }); };
    /** Drop on a clear spot and wait for a Card or a line; what the Board then holds. */
    const dropOn = async (name, files, { at, items, wait = SAVED, p } = {}) => {
      const where = p ?? (await spot(...(at ?? [])));
      if (where.reached) await drag(where, files, items);
      await sleep(wait);
      return { where, cards: await pictures(name), line: await line() };
    };
    const mouse = (type, x, y, button = 'left', clickCount = 1) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button, buttons: type === 'mouseReleased' ? 0 : (button === 'right' ? 2 : 1), clickCount });
    const click = async (p, button = 'left', count = 1) => { for (let n = 1; n <= count; n++) { await mouse('mousePressed', p.x, p.y, button, n); await mouse('mouseReleased', p.x, p.y, button, n); } await sleep(700); };
    const middleOf = (sel) => js(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (e === hit || e.contains(hit)) ? { x, y } : null; })()`);
    const shot = async (name) => writeFileSync(path.join(FRAMES, `DROP-PICTURES-${name}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));

    /** The browser's own paste of its own clipboard. `what`: kinds to put there first. */
    const paste = async (what) => {
      const wrote = await js(`(async () => { try { const parts = {};
        if (${q(what)}.includes('picture')) { const c = document.createElement('canvas'); c.width = 400; c.height = 300; const g = c.getContext('2d'); g.fillStyle = '#274'; g.fillRect(0, 0, 400, 300); parts['image/png'] = await new Promise((r) => c.toBlob(r, 'image/png')); }
        if (${q(what)}.includes('words')) parts['text/plain'] = new Blob(['words from somewhere else'], { type: 'text/plain' });
        await navigator.clipboard.write([new ClipboardItem(parts)]); return true; } catch (e) { return String(e); } })()`);
      await js("if (!window.__pasted) { window.__pasted = []; addEventListener('paste', (e) => window.__pasted.push({ files: e.clipboardData?.files.length ?? 0, words: e.clipboardData?.types.includes('text/plain') ?? false }), true); } window.__pasted.length = 0");
      await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'v', code: 'KeyV', modifiers: 2, windowsVirtualKeyCode: 86, commands: ['paste'] });
      await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'v', code: 'KeyV', modifiers: 2, windowsVirtualKeyCode: 86 });
      await sleep(SAVED);
      const state = await js(`({ active: document.activeElement?.tagName ?? null, standing: [...document.querySelectorAll('[role="menu"], [role="dialog"], [role="alertdialog"]')].filter((e) => e.getClientRects().length > 0).map((e) => String(e.className).slice(0, 60)), line: document.querySelector('.action-toast')?.textContent ?? null, boxes: document.querySelectorAll('.board-box').length })`);
      return { wrote, seen: await js('window.__pasted'), state };
    };

    await app.cdp('Browser.grantPermissions', { permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'], origin: url });
    await size(1366, 768);
    await load();
    await until("localStorage.getItem('writer-studio-journal-entries')?.includes('b-out')", 20000);

    // the files she might drop
    const made = await js(`(() => { const draw = (w, h, type) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#c33'; g.fillRect(0, 0, w, h); g.fillStyle = '#36c'; g.fillRect(w * 0.2, h * 0.2, w * 0.6, h * 0.6); return c.toDataURL(type, 0.95).split(',')[1]; };
      return { jpg: draw(3200, 2400, 'image/jpeg'), png: draw(300, 600, 'image/png'), webp: draw(400, 300, 'image/webp') }; })()`);
    const file = (name, bytes) => { const f = path.join(SHOTS, name); writeFileSync(f, bytes); return f; };
    const notes = Buffer.from('Exif\0\0GPSMARK 39.7392N 104.9903W the place this was taken');
    const app1 = Buffer.concat([Buffer.from([0xff, 0xe1, (notes.length + 2) >> 8, (notes.length + 2) & 255]), notes]);
    const jpg = Buffer.from(made.jpg, 'base64'), png = Buffer.from(made.png, 'base64');
    const F = {
      jpg: file('My Harbour Trip.jpg', Buffer.concat([jpg.subarray(0, 2), app1, jpg.subarray(2)])),
      png: file('tall.png', png),
      webp: file('small.webp', Buffer.from(made.webp, 'base64')),
      gif: file('moving.gif', Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64')),
      pdf: file('script.pdf', Buffer.from('%PDF-1.4\n%%EOF\n')),
      txt: file('words.txt', Buffer.from('the river at the second stair')),
      large: file('large.png', Buffer.concat([png, Buffer.alloc(10 * 1024 * 1024)])),
      broken: file('broken.jpg', Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from('not a picture at all')])),
      empty: file('empty.png', Buffer.alloc(0)),
      folder: path.join(SHOTS, 'a-folder'),
    };

    // DROP
    await openBoard('drop');
    const d = await dropOn('drop', [F.jpg], { wait: 3500 });
    const card = d.cards[0];
    const sent = card ? A.files.get(card.file.slice(5)) : null;
    const dims = sent ? jpegSize(sent) : null;
    await shot('1-dropped-1366');
    ok('DROP a large JPEG becomes one picture Card where it was dropped: no new field, 2560 px and 2 MB at most, camera notes gone, stored as photo.jpg, drawn',
      d.where.reached && d.cards.length === 1 && JSON.stringify(Object.keys(card).sort()) === JSON.stringify(CARD_KEYS) && card.kind === 'text' && card.text === '' && card.w === 0.3 &&
      Math.abs(card.x - d.where.fx) < 0.01 && Math.abs(card.y - d.where.fy) < 0.01 && Math.abs(card.h - (0.3 * 0.75 + 0.02)) < 0.005 &&
      !!sent && sent.length <= 2 * 1024 * 1024 && !!dims && dims.width === 2560 && dims.height === 1920 && !sent.includes('GPSMARK') && A.names.get(card.file.slice(5)) === 'photo.jpg' && (await drawn()) === 1 && !d.line,
      { where: d.where, card, bytes: sent?.length, dims, name: card && A.names.get(card.file.slice(5)), line: d.line });
    // PARKED Dec 16 (the Arbor splash v2.1 is shorter, so the drop comes sooner after the app starts). The app pushes on a 20 s tick: the wait has to hold one whole tick. Was, verbatim:
    //> const synced = await (async () => { for (let i = 0; i < 40; i++) { const r = A.rows.journalEntries.get('b-drop')?.row; if (r?.boxes?.some((b) => b.file)) return true; await sleep(250); } return false; })();
    const synced = await (async () => { for (let i = 0; i < 110; i++) { const r = A.rows.journalEntries.get('b-drop')?.row; if (r?.boxes?.some((b) => b.file)) return true; await sleep(250); } return false; })();
    ok('DROP the Card reaches her account', synced);

    // TWO
    await openBoard('two');
    const two = await dropOn('two', [F.png, F.webp], { wait: 3500 });
    const names = two.cards.map((c) => A.names.get(c.file.slice(5)));
    ok('TWO a PNG and a WebP at once: two Cards one step apart, stored as photo.png and photo.webp', two.cards.length === 2 && JSON.stringify(names) === JSON.stringify(['photo.png', 'photo.webp']) &&
      Math.abs(two.cards[1].x - two.cards[0].x - 0.02) < 0.002 && Math.abs(two.cards[1].y - two.cards[0].y - 0.02) < 0.002 && two.cards[1].z > two.cards[0].z && !two.line, { cards: two.cards, names, line: two.line });

    // WEB
    await openBoard('web');
    const web = await dropOn('web', [F.png], { wait: SAVED, items: [{ mimeType: 'text/uri-list', data: `${url}/someone-elses.png` }, { mimeType: 'text/html', data: '<img src="x"> a caption from a web page' }, { mimeType: 'text/plain', data: `${url}/someone-elses.png` }] });
    const webAll = JSON.stringify(await boxes('web'));
    ok("WEB a picture dragged with an address and HTML beside it: the picture only, no address and no words", web.cards.length === 1 && web.cards[0].text === '' && !webAll.includes('someone-elses') && !webAll.includes('caption from a web') && (await boxes('web')).length === 2, { all: webAll.slice(0, 600), line: web.line });

    // PASTE and WORDS
    await openBoard('paste');
    const view = await js("(() => { const c = document.querySelector('.board-canvas').getBoundingClientRect(), w = document.querySelector('.board-canvas-wrap').getBoundingClientRect(); const x = (Math.max(w.left, 0) + Math.min(w.right, innerWidth)) / 2, y = (Math.max(w.top, 0) + Math.min(w.bottom, innerHeight)) / 2; return { fx: (x - c.left) / c.width, fy: (y - c.top) / c.width }; })()");
    const pasted = await paste(['picture']);
    const pc = (await pictures('paste'))[0];
    ok('PASTE a picture on the clipboard becomes a picture Card in the middle of what is in view', pasted.wrote === true && pasted.seen[0]?.files === 1 && !!pc && (await pictures('paste')).length === 1 &&
      Math.abs(pc.x + pc.w / 2 - view.fx) < 0.02 && Math.abs(pc.y + pc.h / 2 - view.fy) < 0.02 && A.names.get(pc.file.slice(5)) === 'photo.png', { pasted, card: pc, view });
    await openBoard('words');
    const wordsOnly = await paste(['words']);
    const both = await paste(['words', 'picture']);
    ok('WORDS a clipboard with words, alone or beside a picture, adds nothing', wordsOnly.wrote === true && both.wrote === true && wordsOnly.seen[0]?.words === true && both.seen[0]?.words === true && (await boxes('words')).length === 1, { wordsOnly, both });

    // ONLY, MIXED, LARGE, BAD, MANY
    await openBoard('only');
    const only = [];
    for (const f of [F.gif, F.pdf, F.txt]) { await openBoard('only', '#/page/b-other'); await openBoard('only'); const r = await dropOn('only', [f]); only.push({ f: path.basename(f), reached: r.where.reached, cards: r.cards.length, line: r.line }); }
    ok(`ONLY a GIF, a PDF and a text file: no Card, "${LINE.only}"`, only.every((r) => r.reached && r.cards === 0 && r.line === LINE.only), only);
    await openBoard('mixed');
    const mixed = await dropOn('mixed', [F.txt, F.png], { wait: SAVED });
    ok('MIXED a picture and a text file: the picture lands and she is told about the other', mixed.cards.length === 1 && mixed.line === LINE.only, { cards: mixed.cards.length, line: mixed.line });
    await openBoard('large');
    const large = await dropOn('large', [F.large]);
    ok(`LARGE over 10 MB: no Card, "${LINE.large}"`, large.where.reached && large.cards.length === 0 && large.line === LINE.large, { cards: large.cards.length, line: large.line });
    const bad = [];
    for (const f of [F.broken, F.empty, F.folder]) { await openBoard('bad', '#/page/b-other'); await openBoard('bad'); const r = await dropOn('bad', [f]); bad.push({ f: path.basename(f), reached: r.where.reached, cards: r.cards.length, line: r.line }); }
    ok(`BAD a picture that cannot be drawn, an empty file and a folder: no Card, "${LINE.bad}"`, bad.every((r) => r.reached && r.cards === 0 && r.line === LINE.bad), bad);
    await openBoard('many');
    // PARKED (Fable, Dec 26, the comic walk: nothing is refused for being many; they go in ten at a time). As it stood, verbatim:
    //> const many = await dropOn('many', Array(11).fill(F.png));
    //> ok(`MANY eleven at once: none are added, "${LINE.many}"`, many.where.reached && many.cards.length === 0 && many.line === LINE.many, { cards: many.cards.length, line: many.line });
    const many = await dropOn('many', Array(11).fill(F.png), { wait: 3600 });   // the line is read while it stands (4.2 s after the last one is in)
    ok('MANY eleven at once are all added, and she is told "11 of 11"', many.where.reached && many.cards.length === 11 && many.line === '11 of 11', { cards: many.cards.length, line: many.line });
    await openBoard('ten');
    const ten = await dropOn('ten', Array(10).fill(F.png), { wait: 6000 });
    ok('MANY ten at once are all added', ten.cards.length === 10 && new Set(ten.cards.map((c) => c.file)).size === 10 && !ten.line, { cards: ten.cards.length, line: ten.line });

    // FIRST, FULL
    await openBoard('first');
    A.stall = true;
    const first = await dropOn('first', [F.png], { wait: SAVED });
    ok('FIRST with the upload never finishing, the Card is already on the Board and drawn', first.cards.length === 1 && (await drawn()) === 1 && A.held.length === 1 && !A.files.has(first.cards[0].file.slice(5)), { cards: first.cards.length, held: A.held.length });
    A.stall = false;
    for (const h of A.held.splice(0)) { h.keep(); h.res.writeHead(201, { 'content-type': 'application/json' }); h.res.end('{}'); }
    await openBoard('full');
    A.full = true;
    const full = await dropOn('full', [F.png], { wait: SAVED });
    ok(`FULL no room: no Card stays, "${LINE.full}"`, full.where.reached && full.cards.length === 0 && full.line === LINE.full && (await drawn()) === 0, { cards: full.cards.length, line: full.line });
    A.full = false;
    await openBoard('away');
    A.stall = true;
    const away = await dropOn('away', [F.png], { wait: SAVED });
    await openBoard('other');
    for (const h of A.held.splice(0)) { h.res.writeHead(507, { 'content-type': 'application/json' }); h.res.end('{}'); }
    A.stall = false;
    await sleep(SAVED);
    ok('FULL when she has left the Board before the answer, the Card is still taken back, and the Board she is on gets nothing', away.cards.length === 1 && (await pictures('away')).length === 0 && (await boxes('other')).length === 1, { where: away.where, line: away.line, before: away.cards.length, after: (await pictures('away')).length, stalled: A.held.length });

    // COVERED
    for (const [name, label, openIt] of [
      ['popup', "a Card's pop-up", async () => { const p = await middleOf('.board-box[data-box-id="popup-k"]'); if (p) await click(p, 'left', 2); }],
      ['sheet', 'a Sheet', async () => { const p = await middleOf('.board-box[data-box-id="sheet-s"]'); if (p) await click(p, 'left', 2); }],
      ['menu', 'a menu', async () => { const p = await spot(0.4, 0.2); if (p.reached) await click(p, 'right'); }],
    ]) {
      await openBoard(name);
      const clear = await spot(0.75, 0.1);   // on the canvas before anything opens
      await openIt();
      const open = await js("[...document.querySelectorAll('[role=\"menu\"], [role=\"dialog\"], [role=\"alertdialog\"]')].some((e) => e.getClientRects().length > 0)");
      if (clear.reached) await drag(clear, [F.png]);
      await js('document.activeElement?.blur(); null');
      const stood = await js("[...document.querySelectorAll('[role=\"menu\"], [role=\"dialog\"], [role=\"alertdialog\"]')].some((e) => e.getClientRects().length > 0)");
      const pp = await paste(['picture']);
      await sleep(800);
      ok(`COVERED with ${label} standing open over the Board, a drop and a paste add nothing`, clear.reached && open && stood && pp.wrote === true && (await pictures(name)).length === 0, { clear, open, stood, cards: (await pictures(name)).length, pp });
      await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });   // put away what was opened: leaving a Board does not close a menu
      await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await openBoard('other');
      await load();
    }

    // INK
    await openBoard('ink');
    // PARKED (INK, Dec 25: a Board's Ink is behind its Draw square: one press, no handle and no tab). As it stood, verbatim:
    //> const gripAt = await middleOf('.wz-sliver-grip');
    //> if (gripAt) await click(gripAt);
    //> const tabAt = await js(`(() => { const e = [...document.querySelectorAll('.wz-drawer-tab')].find((b) => /ink/i.test(b.textContent)); if (!e) return null; const r = e.getBoundingClientRect(); const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); return e.contains(document.elementFromPoint(x, y)) ? { x, y } : null; })()`);
    //> if (tabAt) await click(tabAt);
    const gripAt = await middleOf('[data-board-edge="draw"]');
    if (gripAt) await click(gripAt);
    const tabAt = null;
    const penOut = await until("document.querySelector('.wz-board-ink-sheet')?.dataset.ink === 'true'");
    // PARKED (INK, Dec 25: the Board's Ink menu stands over its left side while the pen is out, so the picture is dropped clear of it). As it stood, verbatim:
    //> const over = await spot(0.25, 0.2);
    const over = await spot(0.6, 0.2);
    const inked = await dropOn('ink', [F.png], { p: over });
    const onTop = await js("(() => { const img = document.querySelector('img.board-photo'); if (!img) return null; const r = img.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + 20, r.top + 20); return !!hit?.closest('.wz-board-ink-sheet'); })()");
    ok('INK with the pen out, a dropped picture lands as a Card under her ink, and the pen stays out', penOut && over.reached && inked.cards.length === 1 && onTop === true && (await js("document.querySelector('.wz-board-ink-sheet')?.dataset.ink")) === 'true', { gripAt, tabAt, penOut, over, cards: inked.cards.length, onTop, line: inked.line });
    await openBoard('other');
    await load();

    // ELSE
    await openBoard('trash', '#/trash');   // a system Board; the Journal opens as a book
    const before = await js("JSON.stringify(JSON.parse(localStorage.getItem('writer-studio-journal-entries')).flatMap((e) => (e.boxes ?? []).filter((b) => b.file).map((b) => b.id)).length)");
    const j = await spot(0.5, 0.12);
    if (j.reached) await drag(j, [F.png]);
    const jp = await paste(['picture']);
    await sleep(800);
    const after = await js("JSON.stringify(JSON.parse(localStorage.getItem('writer-studio-journal-entries')).flatMap((e) => (e.boxes ?? []).filter((b) => b.file).map((b) => b.id)).length)");
    ok("ELSE the Trash's Board takes no picture, dropped or pasted", j.reached && jp.wrote === true && before === after, { j, before, after });

    // THEMES
    for (const [theme, w, h] of [['plateau', 1366, 768], ['flux', 1920, 1080], ['machina', 1366, 768]]) {
      await size(w, h);
      await until("typeof window.wrizoTheme === 'object'", 15000);
      await js(`window.wrizoTheme.set(${q(theme)}); null`);
      await sleep(600);
      await load();
      await openBoard(theme);
      const wears = await js("document.documentElement.getAttribute('data-theme')");
      const r = await dropOn(theme, [F.png], { wait: SAVED, at: [0.5, 0.12] });
      await shot(`2-${theme}-${w}`);
      ok(`THEME [${theme}, ${w}] the page wears it, and a dropped picture is one drawn Card`, wears === theme && r.where.reached && r.cards.length === 1 && (await drawn()) === 1 && !r.line, { wears, where: r.where, cards: r.cards.length, line: r.line });
    }

    // OUT
    await size(1366, 768);
    A.out = true;
    await load();
    // PARKED (was, Dec 6: piece D locks a device that holds an account's marks on the sign-in form at boot, so a 401 and a reload never reach the Board; the drop code is unchanged):
    //   await openBoard('out');
    //   const out = await dropOn('out', [F.png], { wait: SAVED });
    //   ok(`OUT signed out: no Card, "${LINE.out}"`, out.where.reached && out.cards.length === 0 && out.line === LINE.out, { where: out.where, cards: out.cards.length, line: out.line });
    await sleep(600);
    const lock = await js(`(() => { const a = document.querySelector('.wz-arrival'); return { stage: a ? a.getAttribute('data-stage') : null, board: !!document.querySelector('.board-canvas') }; })()`);
    const noCard = await pictures('out'); const kept = await pictures('drop');   // the seeded Board 'out' holds its one word Card (out-k); a picture Card is what a drop makes
    ok("OUT signed out on a device that holds an account's marks: it is locked on the sign-in form, no Card was made, the Cards made before are still stored", lock.stage === 'signin' && !lock.board && noCard.length === 0 && kept.length >= 1, { lock, outPictures: noCard.length, keptPictures: kept.length });

    // OUT2 (TRUST piece D, the second row Fable asked for, Dec 6, 1:15 am): a NEVER-USED device, signed out. It holds no account's marks (who held it, when it last synced, the lock),
    // so it is not locked: it reaches a Board, a drop makes no Card, and the line is the one she has always met. The device above is made never-used by forgetting those marks and reloading.
    await js("localStorage.removeItem('wz.owner'); localStorage.removeItem('writer-studio-last-sync'); localStorage.removeItem('wz.signedOutHere'); null");
    await load();
    await openBoard('out');
    const out2 = await dropOn('out', [F.png], { wait: SAVED });
    ok(`OUT2 signed out on a device that never held an account: it reaches a Board, no Card is made, "${LINE.out}"`, out2.where.reached && out2.cards.length === 0 && out2.line === LINE.out, { where: out2.where, cards: out2.cards.length, line: out2.line });
  }, { targetUrl: url });
} catch (e) {
  console.log(`the walk stopped: ${e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)}`);
} finally {
  server.close();
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 1200)}`);
// 24 until TRUST's second OUT row (piece D, Dec 6): 25. As it stood, verbatim: const EXPECTED = 24;
const EXPECTED = 25;
const bad = checks.filter((c) => !c.pass);
console.log(`FRAMES: ${FRAMES}`);
const pass = checks.length === EXPECTED && bad.length === 0;
console.log(pass ? `\nDROP-PICTURES VERIFY: PASS (${checks.length} checks)` : `\nDROP-PICTURES VERIFY: FAIL - ${bad.length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED})`}`);
process.exit(pass ? 0 : 1);
