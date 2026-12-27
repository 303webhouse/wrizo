// PHOTOS FROM THE PHONE (MOBILE-B step 4; Fable placed it Dec 3, 4:22 am: one optional `file: 'file:<id>'` on a text Box, inside `boxes`; the phone redraws every photo to JPEG itself, so where it was taken never leaves the
// phone; if it can't be redrawn it isn't sent and she is told; the desk draws it on the card; a card in Trash keeps its file; the app removes no file, as DESK-FILE says below). RED FIRST.
//   PHOTO-OPEN   (Fable, Dec 4, 12:13 am: the privacy notice that names files is live) Add Photo stands on every device, with no switch to open it or shut it
// PARKED 2026-12-04 (Fable, Dec 4, 12:13 am: "When T4 is live, the notice is in force: MOBILE-B's two-line tip takes the photo gate out"). The line as it stood, verbatim; live successor PHOTO-OPEN above:
// //   PHOTO-GATE   (Fable, Dec 3, 5:15 pm: until the privacy notice that names files is live) Add Photo shows only on a device that has opened ?photos=1 once, remembered there; ?photos=0 is for tests
// IT SERVES ITSELF, as mobile-shell does: the built app, a stand-in account that keeps what is pushed (newer wins), a stand-in file store that keeps the bytes it is given, and a switch that cuts the signal.
// Every press is a real one, on a control first shown to be drawn and on top at its middle; only the picture itself is handed to the file input (no script can drive the phone's camera or library).
//   PHOTO-DOOR   the + sheet offers Add Photo, and pressing it asks for a picture
//   PHOTO-PLACE  (Fable, Dec 3, 3:25 pm: a photo goes to a Board; with none picked, her Mobile Board) from Home, Send To names Mobile, on screen without scrolling; the Journal is not offered
//   PHOTO-MOBILE with no Board picked it lands on her Mobile Board, made if she has none; the next one lands on the same Board
//   PHOTO-JPEG   what reaches the account is a JPEG of 2560 px or less, 2 MB or less, with nothing the camera wrote in it
//   PHOTO-CARD   it is one Card on the Board she picked: her words the caption, `file` naming that picture
//   PHOTO-ALONE  a photo with no words sends; a PNG goes up as a JPEG too
//   PHOTO-BAD    a file that cannot be drawn is not sent, and she is told
//   PHOTO-FULL   (Fable, Dec 3, 7:40 pm: her words for it) with her storage full it is not sent, nothing waits, and she is told: "Your storage is full, so the photo was not sent."
//   PHOTO-WAIT   with no signal it waits with its mark; later the picture goes up before its Card does
//   PHOTO-SHOWS  the phone draws it on the Board and on the Card
//   PHOTO-GONE   its Board deleted before it arrives: it goes to her Mobile Board, and no Page is made
//   DESK-DRAWS   the desk's Board draws it on the card, whole, her words under it (1366 and 1920)
//   PHOTO-CLOSED (Fable, Dec 3, 4:19 pm) the app closed while the picture is still going up: it is kept on the phone, and its Card arrives, once, at the next opening
//   DESK-FILE    (Fable, Dec 3, 4:19 pm: the app removes no file; the server's daily sweep does, and it sees every device's cards) a copied card keeps the picture; Trash and delete for good send no removal
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): PHONE-PHOTO-<name>.png
// Run (from apps/desktop): node scripts/harness/phone-photo.mjs   (dist-web built; needs a box turn on the PC)
import http from 'node:http';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(here, '..', '..', 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-frames');
const SHOTS = path.join(FRAMES, 'photo-inputs');
mkdirSync(SHOTS, { recursive: true });

const NAMES = {
  open: 'PHOTO-OPEN Add Photo stands on every device, with no switch to open it or shut it',
  // PARKED 2026-12-04 (Fable, Dec 4, 12:13 am: "When T4 is live, the notice is in force: MOBILE-B's two-line tip takes the photo gate out"). The line as it stood, verbatim; live successor `open`, above:
  // gate: 'PHOTO-GATE Add Photo stands only on a device that has opened ?photos=1 once, and it is remembered there',
  door:'PHOTO-DOOR the + sheet offers Add Photo, and pressing it asks for a picture',
  place: 'PHOTO-PLACE from Home Send To names Mobile, on screen without scrolling, and the Journal is not offered',
  mobile: 'PHOTO-MOBILE with no Board picked it lands on her Mobile Board, made once, and the next lands there too',
  jpeg: 'PHOTO-JPEG what reaches the account is a JPEG, 2560 px and 2 MB at most, with nothing the camera wrote',
  card: 'PHOTO-CARD it is one Card on the Board she picked: her words the caption, `file` naming that picture',
  alone: 'PHOTO-ALONE a photo with no words sends, and a PNG goes up as a JPEG',
  bad: 'PHOTO-BAD a file that cannot be drawn is not sent, and she is told',
  full: 'PHOTO-FULL with her storage full it is not sent, nothing waits, and she is told in those words',
  fullLeft: 'PHOTO-FULL-LEFT she left before the account said no: she is told, her words go up without the picture, and no Card is left with a missing one',
  wait: 'PHOTO-WAIT with no signal it waits with its mark, and the picture goes up before its Card',
  shows: 'PHOTO-SHOWS the phone draws it on the Board and on the Card',
  gone: 'PHOTO-GONE its Board deleted before it arrives: it goes to her Mobile Board, and no Page is made',
  draws1366: 'DESK-DRAWS [1366x768] the Board draws it on the card, whole, her words under it',
  draws1920: 'DESK-DRAWS [1920x1080] the Board draws it on the card, whole, her words under it',
  tall1366: 'DESK-DRAWS (mutant) [1366x768] a card a caption\'s room taller than hers is caught',
  tall1920: 'DESK-DRAWS (mutant) [1920x1080] a card a caption\'s room taller than hers is caught',
  copy: 'DESK-FILE a copied card keeps the picture, and Trash keeps it',
  kept: 'DESK-FILE deleted for good, the card and its copy, the app removes no file (the daily sweep does)',
  closed: 'PHOTO-CLOSED the app closed mid-upload: kept on the phone, and its Card arrives once at the next opening',
};
const results = new Map();
const ok = (key, pass, detail = '') => results.set(key, { pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- the stand-in account and file store -------------------------------------------------------------------------------------------------------------------
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { offline: false, tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])), files: new Map(), removed: [], log: [], stall: false, full: false, slow: 0, held: [] };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const rows = (coll) => [...A.rows[coll].values()].map((v) => v.row);
const row = (id) => A.rows.journalEntries.get(id)?.row;
const live = (boardId) => (row(boardId)?.boxes ?? []).filter((b) => !b.deletedAt && !b.purgedAt);
const photoCards = (boardId) => live(boardId).filter((b) => b.file);
const mobileBoards = () => rows('journalEntries').filter((r) => r.pageType === 'board' && !r.deletedAt && r.text === 'Mobile');
const mobilePhotos = () => mobileBoards().flatMap((b) => photoCards(b.id));
const T = (n) => new Date(Date.UTC(2026, 10, 20, 9, n)).toISOString();
const entry = (id, text, n, extra = {}) => ({ id, text, projectId: null, source: 'page', createdAt: T(n), updatedAt: T(n), ...extra });
const card = (id, text, n) => ({ id, kind: 'text', x: 0.05, y: 0.05 + n * 0.14, w: 0.3, h: 0.12, z: n + 1, text });
for (const [i, [id, name]] of [['b-wall', 'Harbour wall'], ['b-other', 'Second wall'], ['b-doomed', 'Doomed wall']].entries()) {
  put('journalEntries', entry(id, name, i + 1, { pageType: 'board', origin: 'loose', boxes: [card(`${id}-c`, `A card on ${name}`, 0)] }));
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webp': 'image/webp' };
function serve() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
    if (A.offline) { req.socket.destroy(); return; }
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const raw = Buffer.concat(chunks);
    if (p === '/auth/signup-status') return send(res, 200, { open: true });
    if (p.startsWith('/auth/')) return send(res, 200, { id: 'main', email: '', name: 'main' });
    if (p === '/api/sync') {
      const b = JSON.parse(raw.toString('utf8') || '{}');
      for (const c of COLLECTIONS) for (const r of b.push?.[c] ?? []) {
        const have = A.rows[c].get(r.id);
        if (!have || r.updatedAt > have.row.updatedAt) { put(c, r); for (const x of r.boxes ?? []) if (x.file) A.log.push(['card', x.file]); }
      }
      const since = b.lastSyncAt;
      const pull = Object.fromEntries(COLLECTIONS.map((c) => [c, [...A.rows[c].values()].filter((v) => !since || v.at > since).map((v) => v.row)]));
      return send(res, 200, { serverTime: stamp(), pull: b.pull === false ? {} : pull, rejected: [] });
    }
    if (p.startsWith('/api/card-held/')) { const id = p.slice('/api/card-held/'.length); return send(res, 200, { held: rows('journalEntries').some((r) => r.id === id || (r.boxes || []).some((x) => x.id === id)) }); }
    if (p.startsWith('/api/file/')) {
      const id = p.slice('/api/file/'.length);
      if (req.method === 'PUT' && A.stall) { A.held.push(res); return; }   // the upload that never finishes
      if (req.method === 'PUT' && A.full) { if (A.slow) await new Promise((r) => setTimeout(r, A.slow)); return send(res, 507, { error: 'full' }); }
      if (req.method === 'PUT') { A.files.set(id, raw); A.log.push(['file', `file:${id}`]); return send(res, 201, { id }); }
      if (req.method === 'DELETE') { A.removed.push(id); return send(res, 200, { deleted: A.files.delete(id) ? 1 : 0 }); }
      const have = A.files.get(id);
      if (!have) return send(res, 404, { error: 'not found' });
      res.writeHead(200, { 'content-type': 'image/jpeg' }); return res.end(have);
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
const isJpeg = (b) => !!b && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;

const { server, url } = await serve();

try {
  await withHarness(async (app) => {
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.pathname.indexOf('/m/') === 0 && !/[?&]anew/.test(location.search)) history.replaceState(history.state, '', location.pathname + (location.search ? location.search + '&' : '?') + 'anew=0' + location.hash);" });   // THE OLD FRAME, asked for by name (MOBILE-B, Dec 27; Fable, 4:41 am: the new phone is the phone; `?anew=0` keeps the old frame, which still serves the tablet, and this check reads it)
    const js = (e) => app.evalJs(e);
    const size = (width, height) => app.cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    const until = async (expr, label, ms = 15000) => {
      const end = Date.now() + ms;
      while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* the page is changing */ } await sleep(120); }
      console.log(`WAITED IN VAIN for ${label} :: ${await js("document.body.innerText.slice(0,300)").catch(() => '')}`);
      return false;
    };
    const goto = async (hash) => { await js(`location.hash = ${JSON.stringify(hash)}`); await sleep(300); };
    const open = async (to) => { await app.cdp('Page.navigate', { url: url + to }); await sleep(600); };
    const signal = () => js("window.dispatchEvent(new Event('online'))");
    const shot = async (name) => writeFileSync(path.join(FRAMES, `PHONE-PHOTO-${name}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
    const press = async (sel, ms = 8000) => {
      const at = `(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); if (e.disabled || !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return null; const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2; const top = document.elementFromPoint(x, y); return top === e || e.contains(top) ? { x, y } : null; })()`;
      if (!(await until(at, `${sel} seen and reachable`, ms))) return false;
      const p = await js(at); if (!p) return false;
      await mouse('mousePressed', p.x, p.y); await mouse('mouseReleased', p.x, p.y); await sleep(200); return true;
    };
    const queued = () => js("Object.keys(localStorage).filter((k) => k.startsWith('wrizo.mobile.waiting.')).flatMap((k) => JSON.parse(localStorage.getItem(k)).notes)");
    /** Hand a picture to the file input (the camera and the library cannot be driven). */
    const choose = async (file) => {
      const r = await app.cdp('Runtime.evaluate', { expression: "document.querySelector('input[data-photo-input]')" });
      if (!r.result?.objectId) return false;
      await app.cdp('DOM.setFileInputFiles', { files: [file], objectId: r.result.objectId });
      await sleep(900);
      return true;
    };
    const preview = "document.querySelector('img[data-photo-preview]')?.naturalWidth > 0";

    await size(390, 844);
    await until("localStorage.getItem('writer-studio-journal-entries')?.includes('b-doomed')", 'the desk to pull her Boards');

    // the pictures: a large JPEG that carries camera notes (a place), a PNG, and a file that is not a picture
    const made = await js(`(() => { const draw = (w, h, type) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#c33'; g.fillRect(0, 0, w, h); g.fillStyle = '#36c'; g.fillRect(w * 0.2, h * 0.2, w * 0.6, h * 0.6); g.fillStyle = '#fc3'; g.beginPath(); g.arc(w / 2, h / 2, Math.min(w, h) / 6, 0, 7); g.fill(); return c.toDataURL(type, 0.9).split(',')[1]; }; return { jpg: draw(4000, 3000, 'image/jpeg'), png: draw(600, 800, 'image/png') }; })()`);
    const notes = Buffer.from('Exif\0\0GPSMARK 39.7392N 104.9903W the place this was taken');
    const app1 = Buffer.concat([Buffer.from([0xff, 0xe1, (notes.length + 2) >> 8, (notes.length + 2) & 255]), notes]);
    const jpg = Buffer.from(made.jpg, 'base64');
    const pictures = { jpg: path.join(SHOTS, 'harbour.jpg'), png: path.join(SHOTS, 'tall.png'), bad: path.join(SHOTS, 'broken.heic') };
    writeFileSync(pictures.jpg, Buffer.concat([jpg.subarray(0, 2), app1, jpg.subarray(2)]));
    writeFileSync(pictures.png, Buffer.from(made.png, 'base64'));
    writeFileSync(pictures.bad, Buffer.from('this is not a picture at all, whatever its name says'));

    await open('/m/');
    await until("document.querySelector('.mc-bar')", 'the companion');
    await sleep(1200);

    // ---- no switch: a device that never asked is offered a photo ----------------------------------------------------------------------------------------------
    const offered = async (to) => {
      await open(to);
      await until("document.querySelector('.mc-bar')", 'the companion');
      await press('.mc-plus');
      await until("document.querySelector('[data-send-to]')", 'the sheet', 8000);
      const there = await js("(() => { const n = ['button[data-photo]', 'input[data-photo-input]'].filter((s) => document.querySelector(s)).length; return document.querySelector('[data-send-to]') ? (n === 2 ? 'yes' : n === 0 ? 'no' : 'half') : 'no sheet'; })()");
      await shot(`0-switch-${there}`);
      await press('[data-sheet-back]');
      return there;
    };
    // PARKED 2026-12-04 (Fable, Dec 4, 12:13 am: "When T4 is live, the notice is in force: MOBILE-B's two-line tip takes the photo gate out"). The line as it stood, verbatim; live successor follows:
    // const gate = { never: await offered('/m/'), asked: await offered('/m/?photos=1'), after: await offered('/m/'), off: await offered('/m/?photos=0'), again: await offered('/m/?photos=1') };
    // ok('gate', gate.never === 'no' && gate.asked === 'yes' && gate.after === 'yes' && gate.off === 'no' && gate.again === 'yes', gate);
    const free = { never: await offered('/m/'), oldOff: await offered('/m/?photos=0') };
    ok('open', free.never === 'yes' && free.oldOff === 'yes', free);
    await open('/m/');
    await until("document.querySelector('.mc-bar')", 'the companion');
    await sleep(1200);
    await app.cdp('Page.setInterceptFileChooserDialog', { enabled: true });

    // ---- from Home: the door, the place, the send --------------------------------------------------------------------------------------------------------
    await press('.mc-plus');
    const door = await js("(() => { const d = document.querySelector('button[data-photo]'); const i = document.querySelector('input[data-photo-input]'); if (!d || !i) return null; window.__asked = 0; i.addEventListener('click', () => { window.__asked += 1; }); const b = d.getBoundingClientRect(); return { word: d.textContent.trim(), w: Math.round(b.width), h: Math.round(b.height), accept: i.accept }; })()");
    // read before the press: afterwards the pointer rests on the button and its pop-up is showing
    const doorSign = door ? await js("(() => { const e = document.querySelector('button[data-photo]'); return e ? { shown: e.innerText.trim(), name: e.getAttribute('aria-label') } : null; })()") : null;
    if (door) await press('button[data-photo]');
    const asked = door ? await js('window.__asked') : 0;
    // PARKED 2026-12-04 (Fable, Dec 4, 8:32 pm: "Wall · List, Sketch, Add Photo (a camera), Add Card as its icon alone, Undo in Sketch"). The line as it stood, verbatim; live successor follows:
    // ok('door', !!door && door.word === 'Add Photo' && door.h >= 48 && door.w >= 48 && door.accept === 'image/*' && asked === 1, { door, asked });
    ok('door', !!door && doorSign?.shown === '' && doorSign.name === 'Add Photo' && door.h >= 48 && door.w >= 48 && door.accept === 'image/*' && asked === 1, { door, doorSign, asked });
    if (!door) return;   // nothing further can be tried: every other check stays "not reached"

    await choose(pictures.jpg);
    const place = await js("(() => { const v = document.querySelector('.mc-sheet-scroll').getBoundingClientRect(); const d = document.querySelector('[data-change]'); const r = d?.getBoundingClientRect(); return { preview: document.querySelector('img[data-photo-preview]')?.naturalWidth > 0, sendOff: !!document.querySelector('[data-send]')?.disabled, to: document.querySelector('[data-send-to]')?.textContent.trim(), seen: !!r && r.top >= v.top - 1 && r.bottom <= v.bottom + 1, sketch: !!document.querySelector('[data-sketch]') }; })()");
    await shot('1-sheet-to-mobile');
    await press('[data-change]');
    const journal = await js("!!document.querySelector('[data-place=\"journal\"], [data-to-journal]')");
    await press('[data-change]');
    ok('place', place.preview && !place.sendOff && place.to === 'Mobile' && place.seen && !journal && !place.sketch, { ...place, journal });
    const had = mobileBoards().length;
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it). As it stood:
    //> await press('[data-send]');
    await press('[data-sheet-back]');
    for (let i = 0; i < 60 && mobilePhotos().length === 0; i += 1) await sleep(300);
    await sleep(800);
    await goto('#/desk');
    await press('.mc-plus');
    await choose(pictures.png);
    await until(preview, 'the second preview', 8000);
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it). As it stood:
    //> await press('[data-send]');
    await press('[data-sheet-back]');
    for (let i = 0; i < 60 && mobilePhotos().length < 2; i += 1) await sleep(300);
    await sleep(800);
    const home = mobileBoards();
    ok('mobile', had === 0 && home.length === 1 && home[0].origin === 'loose' && home[0].projectId === null && mobilePhotos().length === 2 && (await queued()).length === 0, { had, boards: home.length, photos: mobilePhotos().length });
    const filesSoFar = A.files.size;
    await goto('#/desk');
    await press('.mc-plus');
    await choose(pictures.jpg);
    await until(preview, 'the preview again', 8000);
    await press('[data-change]');
    await press('[data-place="b-wall"]');
    await app.setText('The ferry at dawn', '#mc-note');
    await shot('2-sheet-ready');
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it). As it stood:
    //> await press('[data-send]');
    await press('[data-sheet-back]');
    for (let i = 0; i < 60 && photoCards('b-wall').length === 0; i += 1) await sleep(300);
    await sleep(800);
    const [first] = photoCards('b-wall');
    const bytes = first ? A.files.get(first.file.slice(5)) : null;
    const dims = bytes ? jpegSize(bytes) : null;
    ok('jpeg', isJpeg(bytes) && !!dims && Math.max(dims.width, dims.height) <= 2560 && Math.abs(dims.width / dims.height - 4 / 3) < 0.01 && bytes.length <= 2 * 1024 * 1024 && !bytes.includes('GPSMARK') && !bytes.includes('Exif'), { dims, bytes: bytes?.length });
    ok('card', photoCards('b-wall').length === 1 && first.kind === 'text' && first.text === 'The ferry at dawn' && /^file:[A-Za-z0-9_-]{8,64}$/.test(first.file) && A.files.size === filesSoFar + 1 && first.h > 0.2 && (await queued()).length === 0, { cards: photoCards('b-wall'), files: A.files.size });

    // ---- from a Board: a photo alone, a PNG ---------------------------------------------------------------------------------------------------------------
    await goto('#/board/b-other/wall');
    await press('[data-add-card]');
    await choose(pictures.png);
    const ready = await until(preview, 'the PNG preview', 8000);
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it). As it stood:
    //> await press('[data-send]');
    await press('[data-sheet-back]');
    for (let i = 0; i < 60 && photoCards('b-other').length === 0; i += 1) await sleep(300);
    const [alone] = photoCards('b-other');
    const png = alone ? A.files.get(alone.file.slice(5)) : null;
    ok('alone', ready && !!alone && alone.text === '' && isJpeg(png), { alone, jpeg: isJpeg(png) });

    // ---- a file that cannot be drawn ----------------------------------------------------------------------------------------------------------------------
    await goto('#/board/b-wall/wall');
    const before = A.files.size;
    await press('[data-add-card]');
    await choose(pictures.bad);
    const told = await js("(() => ({ alert: [...document.querySelectorAll('.mc-sheet [role=\"alert\"]')].map((e) => e.textContent.trim()).join(' '), preview: !!document.querySelector('img[data-photo-preview]'), sendOff: !!document.querySelector('[data-send]')?.disabled }))()");
    await shot('3-sheet-cannot-draw');
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it): there is no Send to stand disabled. As it stood:
    //> ok('bad', told.alert.includes('not sent') && !told.preview && told.sendOff && A.files.size === before && (await queued()).length === 0, told);
    ok('bad', told.alert.includes('not sent') && !told.preview && !(await js("!!document.querySelector('.mc-sheet [data-send]')")) && A.files.size === before && (await queued()).length === 0, told);
    await press('[data-sheet-back]');

    // ---- her storage is full ------------------------------------------------------------------------------------------------------------------------------
    const cardsNow = photoCards('b-wall').length;
    A.full = true;
    await press('[data-add-card]');
    await choose(pictures.jpg);
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it). As it stood:
    //> await until(preview, 'the preview with no room', 8000);
    // the account is asked as soon as she chooses it: the line about room comes on the sheet, with nothing to press
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it). As it stood:
    //> await press('[data-send]');
    // (and nothing is pressed here: leaving would take the sheet, and the line with it, away)
    //> await press('[data-sheet-back]');
    await until("document.querySelector('.mc-sheet [role=\"alert\"]')", 'the line about room', 10000);
    const room = await js("[...document.querySelectorAll('.mc-sheet [role=\"alert\"]')].map((e) => e.textContent.trim()).join(' ')");
    await shot('3b-sheet-storage-full');
    ok('full', room === 'Your storage is full, so the photo was not sent.' && A.files.size === before && photoCards('b-wall').length === cardsNow && (await queued()).length === 0, { room, files: A.files.size - before, queued: (await queued()).length });
    A.full = false;
    await press('[data-sheet-back]');

    // ---- she left before the account said no (MOBILE-B, Dec 26: with no Send she may be gone by then) --------------------------------------------------------
    const cardsThen = photoCards('b-wall').length, filesThen = A.files.size;
    A.full = true; A.slow = 2500;
    await press('[data-add-card]');
    await app.setText('The tide at the harbor wall', '#mc-note');
    await choose(pictures.jpg);
    await press('[data-sheet-back]');
    await until("document.querySelector('[data-mc-lost]')", 'the line on the Desk', 12000).catch(() => {});
    await sleep(3500);
    const lost = await js("document.querySelector('[data-mc-lost]')?.textContent.trim() ?? ''");
    const words = live('b-wall').filter((b) => b.text === 'The tide at the harbor wall');
    ok('fullLeft', lost.includes('Your storage is full') && words.length === 1 && !words[0].file && photoCards('b-wall').length === cardsThen && A.files.size === filesThen && (await queued()).length === 0, { lost, words, queued: (await queued()).length });
    A.full = false; A.slow = 0;
    await js("document.querySelector('[data-mc-lost] button')?.click()");

    // ---- no signal ----------------------------------------------------------------------------------------------------------------------------------------
    const logAt = A.log.length;
    await press('[data-add-card]');
    A.offline = true;
    await choose(pictures.jpg);
    await until(preview, 'the preview with no signal', 8000);
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it). As it stood:
    //> await press('[data-send]');
    await press('[data-sheet-back]');
    const marked = await until("[...document.querySelectorAll('[data-waiting] .mc-note-text')].some((e) => e.textContent === 'Photo')", 'the waiting photo', 10000);
    const held = await queued();
    const nothing = A.files.size === before && photoCards('b-wall').length === 1;
    A.offline = false; await signal();
    for (let i = 0; i < 80 && photoCards('b-wall').length < 2; i += 1) await sleep(300);
    await sleep(1000);
    const second = photoCards('b-wall').find((c) => c.id !== first?.id);
    const order = second ? A.log.slice(logAt).filter((e) => e[1] === second.file).map((e) => e[0]) : [];
    ok('wait', marked && held.length === 1 && !!held[0].file && nothing && !!second && order[0] === 'file' && order.includes('card') && A.files.has(second.file.slice(5)) && (await queued()).length === 0, { marked, queued: held.length, nothing, order });

    // ---- the phone draws it -------------------------------------------------------------------------------------------------------------------------------
    await goto('#/desk'); await goto('#/board/b-wall/wall');
    const painted = (sel) => `(() => { const i = document.querySelector(${JSON.stringify(sel)}); return !!i && i.complete && i.naturalWidth > 0 && i.getBoundingClientRect().height > 20 && i.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }); })()`;
    const onWall = first ? await until(painted(`[data-card="${first.id}"] img`), 'the picture on the wall', 10000) : false;
    await shot('4-phone-board');
    if (first) await press(`[data-card="${first.id}"]`);
    const onCard = await until(painted('.mc-card-open img'), 'the picture on the card', 10000);
    const caption = await js("document.querySelector('.mc-card-open')?.textContent.trim()");
    await shot('5-phone-card');
    ok('shows', onWall && onCard && caption === 'The ferry at dawn', { onWall, onCard, caption });

    // ---- the app is closed while the picture is still going up -------------------------------------------------------------------------------------------
    await goto('#/desk'); await goto('#/board/b-wall/wall');
    A.stall = true;
    await press('[data-add-card]');
    await choose(pictures.png);
    await until(preview, 'the preview before closing', 8000);
    await app.setText('Kept through closing', '#mc-note');
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it). As it stood:
    //> await press('[data-send]');
    await press('[data-sheet-back]');
    for (let i = 0; i < 40 && A.held.length === 0; i += 1) await sleep(200);
    await sleep(800);
    const going = A.held.length;
    const arrivedEarly = live('b-wall').filter((c) => c.text === 'Kept through closing').length;
    await open('/m/');   // closed and opened again
    A.stall = false; for (const r of A.held.splice(0)) r.destroy();
    await until("document.querySelector('.mc-bar')", 'the companion again');
    await sleep(1500); await signal();
    const later = () => live('b-wall').filter((c) => c.text === 'Kept through closing');
    for (let i = 0; i < 60 && later().length === 0; i += 1) await sleep(500);
    await sleep(1500);
    const [kept] = later();
    ok('closed', going >= 1 && arrivedEarly === 0 && later().length === 1 && !!kept.file && A.files.has(kept.file.slice(5)) && (await queued()).length === 0, { going, arrivedEarly, cards: later().length, queued: (await queued()).length });

    // ---- its Board goes before it arrives -----------------------------------------------------------------------------------------------------------------
    await goto('#/board/b-doomed/wall');
    await press('[data-add-card]');
    A.offline = true;
    await choose(pictures.png);
    await until(preview, 'the preview', 8000);
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it). As it stood:
    //> await press('[data-send]');
    await press('[data-sheet-back]');
    await sleep(800);
    const pagesBefore = rows('journalEntries').length;
    const mobileBefore = mobilePhotos().length;
    put('journalEntries', { ...row('b-doomed'), deletedAt: stamp(), updatedAt: stamp() });
    A.offline = false; await signal(); await sleep(9500); await signal(); await sleep(2000);
    const still = await queued();
    ok('gone', still.length === 0 && mobilePhotos().length === mobileBefore + 1 && rows('journalEntries').length === pagesBefore && photoCards('b-doomed').length === 0, { queued: still.length, onMobile: mobilePhotos().length - mobileBefore, rows: rows('journalEntries').length - pagesBefore });
    await js("Object.keys(localStorage).filter((k) => k.startsWith('wrizo.mobile.waiting.')).forEach((k) => localStorage.removeItem(k))");

    // ---- the desk ------------------------------------------------------------------------------------------------------------------------------------------
    if (!first) return;
    const cardSel = `.board-box[data-box-id="${first.id}"], .board-box:has(img.board-photo)`;
    for (const [w, h] of [[1366, 768], [1920, 1080]]) {
      await size(w, h);
      await open('/#/page/b-wall');
      await until("document.querySelector('.board-canvas') && !document.querySelector('.wz-splash')", 'the Board at the desk', 20000);
      await until("[...document.querySelectorAll('img.board-photo')].some((i) => i.complete && i.naturalWidth > 0)", 'the picture on the desk card', 12000);
      await sleep(1200);
      const at = await js(`(() => {
        const card = [...document.querySelectorAll('.board-box')].find((b) => b.querySelector('img.board-photo') && b.textContent.includes('The ferry at dawn'));
        if (!card) return null;
        const face = card.querySelector('.board-text'), img = card.querySelector('img.board-photo'), words = card.querySelector('.board-photo-words');
        const c = card.getBoundingClientRect(), i = img.getBoundingClientRect(), t = words?.getBoundingClientRect();
        return { drawn: img.complete && img.naturalWidth > 0, shape: i.width / i.height, inside: i.left >= c.left - 1 && i.right <= c.right + 1 && i.top >= c.top - 1 && i.bottom <= c.bottom + 1, whole: face.scrollHeight - face.clientHeight <= 2, under: !!t && t.top >= i.bottom - 1 && t.bottom <= c.bottom + 1, words: words?.textContent, spare: t ? Math.round(c.bottom - t.bottom) : null, cardW: Math.round(c.width), top: document.elementFromPoint(i.left + i.width / 2, i.top + i.height / 2)?.closest('.board-box') === card };
      })()`);
      await shot(`6-desk-${w}x${h}`);
      // SUPERSEDED (POLISH, Dec 5, for CHAT 1's L52; the cause is POLISH 20065b246: in Machina and Arbor the Board takes the room, 1098 -> 1731 px at 1920). A card is a share of the Board's width (addNote.ts: 0.3 wide,
      // 0.06 of that width under the picture for her words), so the room under them grows with the Board: 42 px then, 80 now, and the limit was a fixed 80. The line as it stood, verbatim:
      // ok(`draws${w}`, !!at && at.drawn && Math.abs(at.shape - 4 / 3) < 0.03 && at.inside && at.whole && at.under && at.words === 'The ferry at dawn' && at.spare < 80 && at.top, at ?? cardSel);
      const SNUG = (m) => m.spare < 0.2 * m.cardW;   // no more under her words than the caption's own room: 0.06 of the Board is 0.2 of the card
      ok(`draws${w}`, !!at && at.drawn && Math.abs(at.shape - 4 / 3) < 0.03 && at.inside && at.whole && at.under && at.words === 'The ferry at dawn' && SNUG(at) && at.top, at ?? cardSel);
      const tall = at ? await js(`(() => {
        const card = [...document.querySelectorAll('.board-box')].find((b) => b.querySelector('img.board-photo') && b.textContent.includes('The ferry at dawn'));
        const was = card.style.cssText, c0 = card.getBoundingClientRect(), taller = (c0.height + 0.2 * c0.width) + 'px';
        card.style.height = taller; card.style.minHeight = taller;
        const c = card.getBoundingClientRect(), t = card.querySelector('.board-photo-words').getBoundingClientRect();
        const m = { spare: Math.round(c.bottom - t.bottom), cardW: Math.round(c.width) };
        card.style.cssText = was;
        return m;
      })()`) : null;
      ok(`tall${w}`, !!tall && !SNUG(tall), tall ?? cardSel);
    }
    await app.waitFor("typeof window.wrizoCopyCardToBoard === 'function' && !!document.querySelector('.board-canvas')", { timeout: 20000, label: 'the desk, before its seams are used' });
    const fileId = first.file.slice(5);
    const copied = await js(`(() => { const c = window.wrizoCopyCardToBoard('b-wall', ${JSON.stringify(first.id)}, 'b-other'); return c ? { id: c.id, file: c.file ?? null } : null; })()`);
    await js(`window.wrizoStashDeleted('b-wall', [${JSON.stringify(first.id)}])`);
    await sleep(1500);
    ok('copy', !!copied && copied.file === first.file && !A.removed.includes(fileId) && A.files.has(fileId), { copied, removed: A.removed });
    await js(`window.wrizoPurgeDeleted('b-wall', ${JSON.stringify(first.id)})`);
    await sleep(800);
    if (copied) { await js(`window.wrizoStashDeleted('b-other', [${JSON.stringify(copied.id)}])`); await js(`window.wrizoPurgeDeleted('b-other', ${JSON.stringify(copied.id)})`); }
    await sleep(2500);
    ok('kept', !!copied?.file && A.removed.length === 0 && A.files.has(fileId), { removed: A.removed });
  }, { targetUrl: url });
} catch (e) {
  console.log(`the walk stopped: ${e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)}`);
} finally {
  server.close();
}

const checks = Object.entries(NAMES).map(([key, name]) => ({ name, ...(results.get(key) ?? { pass: false, detail: 'not reached' }) }));
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${c.detail.slice(0, 900)}]` : ''}`);
const bad = checks.filter((c) => !c.pass);
console.log(`FRAMES: ${FRAMES}`);
console.log(bad.length ? `\nPHONE-PHOTO VERIFY: FAIL - ${bad.length}/${checks.length} failed` : `\nPHONE-PHOTO VERIFY: PASS (${checks.length} checks)`);
process.exit(bad.length ? 1 : 0);
