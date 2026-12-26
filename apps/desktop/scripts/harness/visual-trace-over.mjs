// TRACE OVER (Fable, Dec 4, 2:47 pm: "Trace that lasts until she leaves the Board (the picture dimmed and held still while she draws over it)"; 4:16 pm: "the Card's menu reads 'Trace Over'"). A picture Card's
// menu only. Nothing is saved: the Board forgets it when she leaves. RED FIRST.
//   M1  a picture Card's menu offers Trace Over; a Card of words does not
//   M2  pressed: the picture is drawn dimmed, her caption is not, and her saved Cards are as they were
//   M3  held still: a drag does not move it, its corner does not resize it, a double press does not open it
//   M4  with the pen on, a line drawn across it is the Board's own ink over the picture, and the Card stands
//   M5  the menu then reads Stop Tracing: pressed, the picture is whole again and moves
//   M6  leaving the Board ends it; the Card carries no new field
//   M7  in a group, neither the traced picture nor its mate is dragged
//   T   in each theme, read back, the picture dims
//   R   every press landed on what she can see and reach
// THE REAL APP, trusted pointer events, a stand-in account and file store. Run (from apps/desktop): node scripts/harness/visual-trace-over.mjs   (dist-web built)
import http from 'node:http';
import { existsSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

Object.assign(process.env, { WS_PLACE: '1', WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });   // the live defaults
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'dist-web');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const SAVED = 3200;   // a Board saves 2 s after a change, and storage 0.3 s after that
const faint = (v) => v !== null && v >= 0.2 && v <= 0.6;   // drawn, and faint: a picture that is not there is neither

// a plain two-colour picture, made here
function png(w, h) {
  const row = (y) => { const r = Buffer.alloc(1 + w * 3); for (let x = 0; x < w; x++) r.set(x < w / 2 !== y < h / 2 ? [30, 60, 110] : [200, 90, 40], 1 + x * 3); return r; };
  const crc = (b) => { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; };
  const chunk = (type, data) => { const t = Buffer.concat([Buffer.from(type), data]); const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(t)); return Buffer.concat([len, t, sum]); };
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(Buffer.concat(Array.from({ length: h }, (_, y) => row(y))))), chunk('IEND', Buffer.alloc(0))]);
}

// ---- the stand-in account and file store ----
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])), files: new Map([['visualtracepicture', png(400, 300)]]) };   // a file's id is 8 characters or more, or the app asks for nothing
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const T = (n) => new Date(Date.UTC(2026, 10, 20, 9, n)).toISOString();
const picture = (name, extra = {}) => ({ id: `${name}-p`, kind: 'text', text: 'Her caption', file: 'file:visualtracepicture', x: 0.34, y: 0.04, w: 0.3, h: 0.25, z: 2, ...extra });
const words = (name, extra = {}) => ({ id: `${name}-k`, kind: 'text', x: 0.72, y: 0.04, w: 0.22, h: 0.1, z: 1, text: 'The mill floods', ...extra });
const BOARDS = {
  trace: [words('trace'), picture('trace')],
  group: [words('group', { groupId: 'g1' }), picture('group', { groupId: 'g1' })],
  plateau: [picture('plateau')], flux: [picture('flux')], machina: [picture('machina')],
};
Object.entries(BOARDS).forEach(([name, boxes], i) => put('journalEntries', { id: `b-${name}`, text: `Board ${name}`, projectId: null, source: 'page', origin: 'loose', createdAt: T(i), updatedAt: T(i), pageType: 'board', boxes }));

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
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
      const have = A.files.get(p.slice('/api/file/'.length));
      if (!have) return send(res, 404, { error: 'not found' });
      res.writeHead(200, { 'content-type': 'image/png' }); return res.end(have);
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
    const { press, doublePress, unreached } = presser(app, sleep);
    const until = async (expr, ms = 8000) => {
      const end = Date.now() + ms;
      while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* the page is changing */ } await sleep(120); }
      return false;
    };
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false });
    await app.cdp('Page.navigate', { url: `${url}/#/` }); await sleep(300); await app.cdp('Page.reload', {}); await sleep(1500);
    await until("localStorage.getItem('writer-studio-journal-entries')?.includes('b-machina')", 20000);

    const openBoard = async (name) => {
      await js("location.hash = '#/'");
      await sleep(600);
      await js(`location.hash = ${q(`#/page/b-${name}`)}`);
      await until("document.querySelector('.board-canvas') && !document.querySelector('.wz-splash')", 20000);
      await until("[...document.querySelectorAll('img.board-photo')].some((i) => i.complete && i.naturalWidth > 0)", 10000);
      await sleep(900);
    };
    const saved = async (name) => { await sleep(SAVED); return js(`(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${q(`b-${name}`)}) ?? {})`); };
    const box = async (name, id) => ((await saved(name)).boxes ?? []).find((b) => b.id === id) ?? null;
    const place = (b) => (b ? [b.x, b.y, b.w, b.h].map((v) => v.toFixed(4)).join() : null);
    const sel = (id) => `.board-box[data-box-id="${id}"]`;
    // how strongly the picture and the caption are drawn (every ancestor's opacity counted), and whether the picture is there to be seen
    const strength = (id) => js(`(() => { const all = (e) => { let o = 1; for (let n = e; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity); return +o.toFixed(2); };
      const i = document.querySelector(${q(`${sel(id)} img.board-photo`)}), w = document.querySelector(${q(`${sel(id)} .board-photo-words`)});
      return { picture: i && i.naturalWidth > 0 ? all(i) : null, caption: w ? all(w) : null }; })()`);
    // the middle of an element on the screen, and what a pointer would meet there
    const mid = (selector) => js(`(() => { const e = document.querySelector(${q(selector)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    const meets = (x, y, selector) => js(`!!document.elementFromPoint(${x}, ${y})?.closest(${q(selector)})`);
    const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
    // press on `selector` and carry it by (dx, dy); `over` is what must be under the press
    const drag = async (selector, dx, dy, over = selector) => {
      const at = await mid(selector);
      if (!at || !(await meets(at.x, at.y, over))) { unreached.push({ selector, why: at ? 'covered' : 'not there' }); return false; }
      await mouse('mousePressed', at.x, at.y);
      for (let n = 1; n <= 5; n++) await mouse('mouseMoved', at.x + (dx * n) / 5, at.y + (dy * n) / 5);
      await mouse('mouseReleased', at.x + dx, at.y + dy);
      await sleep(600);
      return true;
    };
    // SUCCESSOR (VISUAL-B, Dec 26; the walk, Dec 25: Trace Over puts the pen in her hand, so it is put down again before she takes hold of anything).
    const penDown = async () => { if (await js("document.querySelector('.wz-board-ink-sheet')?.getAttribute('data-ink') === 'true' && !!document.querySelector('[data-board-edge=draw]')")) await press('[data-board-edge=draw]', 900); };
    // the card's own menu, by its three dots; answers the labels it offers
    const menu = async (id) => {
      await press(`${sel(id)} .board-text`, 500);
      await press(`${sel(id)} .board-card-more`, 500);
      return js("[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].map((e) => e.textContent.trim())");
    };
    const shut = async () => { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(400); };
    const choose = async (id, label) => {
      const items = await menu(id);
      const n = items.indexOf(label);
      if (n < 0) { await shut(); return false; }
      await js(`document.querySelectorAll('.wz-ctx .wz-ctx-item')[${n}].setAttribute('data-vt', 'pick'); null`);
      return press('.wz-ctx [data-vt="pick"]', 700);
    };

    // ---- the Board with one picture and one Card of words ----
    await openBoard('trace');
    const onWords = await menu('trace-k'); await shut();
    const onPicture = await menu('trace-p'); await shut();
    ok('M1 a picture Card\'s menu offers Trace Over; a Card of words does not', onPicture.includes('Trace Over') && !onWords.includes('Trace Over') && onWords.length > 0, { onPicture, onWords });

    const before = JSON.stringify((await saved('trace')).boxes);
    const was = await strength('trace-p');
    await choose('trace-p', 'Trace Over');
    await penDown();
    const dim = await strength('trace-p');
    ok('M2 the picture is drawn dimmed, her caption is not, and her saved Cards are as they were', was.picture === 1 && faint(dim.picture) && dim.caption === 1 && JSON.stringify((await saved('trace')).boxes) === before, { was, dim });

    const stood = place(await box('trace', 'trace-p'));
    const dragged = await drag(`${sel('trace-p')} img.board-photo`, 60, 90, sel('trace-p'));
    const afterDrag = place(await box('trace', 'trace-p'));
    const pressed = await press(`${sel('trace-p')} .board-photo-card`, 400);   // the picture itself takes no pointer: she presses the Card's face
    const hadCorner = await js(`!!document.querySelector(${q(`${sel('trace-p')} .board-handle`)})`);
    if (hadCorner) await drag(`${sel('trace-p')} .board-handle`, 60, 60, sel('trace-p'));
    await shut();
    const afterCorner = place(await box('trace', 'trace-p'));
    await sleep(300);
    const twice = await doublePress(`${sel('trace-p')} .board-photo-card`, 900);
    const opened = await js("!!document.querySelector('.board-popup')");
    if (opened) await shut();
    ok('M3 held still: a drag does not move it, its corner does not resize it, a double press does not open it', faint(dim.picture) && dragged && afterDrag === stood && afterCorner === stood && pressed && twice && !opened, { dragged, stood, afterDrag, afterCorner, hadCorner, pressed, twice, opened });

    // the pen: the Ink Studio's own door
    const pen = async () => {
      // SUCCESSOR (POLISH, Dec 25: a Board's pen is its Draw square now; the handle and the tab below stand for a tree without it).
      if (await js("!!document.querySelector('[data-board-edge=draw]')")) { await press('[data-board-edge=draw]', 1500); return js("document.querySelector('.wz-board-ink-sheet')?.getAttribute('data-ink') === 'true'"); }
      if (await js("document.querySelector('.wz-sliver-grip')?.getAttribute('aria-expanded') === 'false'")) await press('.wz-sliver-grip', 700);
      await press('#wz-sliver-tab-ink', 1500);
      return js("document.querySelector('.wz-board-ink-sheet')?.getAttribute('data-ink') === 'true'");
    };
    const penOn = await pen();
    const at = await mid(`${sel('trace-p')} img.board-photo`);
    const overInk = at ? await meets(at.x, at.y, '.wz-board-ink-sheet') : false;
    const strokes0 = ((await saved('trace')).strokes ?? []).length;
    if (overInk) await drag(`${sel('trace-p')} img.board-photo`, 70, 30, '.wz-board-ink-sheet');
    const e4 = await saved('trace');
    const dimStill = await strength('trace-p');
    ok('M4 with the pen on, a line drawn across it is the Board\'s own ink over the picture, and the Card stands', penOn && overInk && (e4.strokes ?? []).length === strokes0 + 1 && place(e4.boxes.find((b) => b.id === 'trace-p')) === stood && faint(dimStill.picture), { penOn, overInk, strokes: (e4.strokes ?? []).length - strokes0, dimStill });
    // the pen down again
    // SUCCESSOR (the pen down again is Draw pressed again).
    //> await press(await js("(() => { const t = [...document.querySelectorAll('[id^=\"wz-sliver-tab-\"]')].find((e) => e.id !== 'wz-sliver-tab-ink'); return t ? '#' + t.id : '#none'; })()"), 1200);
    if (await js("!!document.querySelector('[data-board-edge=draw]')")) await press('[data-board-edge=draw]', 1200); else await press(await js("(() => { const t = [...document.querySelectorAll('[id^=\"wz-sliver-tab-\"]')].find((e) => e.id !== 'wz-sliver-tab-ink'); return t ? '#' + t.id : '#none'; })()"), 1200);
    if (await js("document.querySelector('.wz-sliver-grip')?.getAttribute('aria-expanded') === 'true'")) await press('.wz-sliver-grip', 900);

    const offers = await menu('trace-p'); await shut();
    await choose('trace-p', 'Stop Tracing');
    const whole = await strength('trace-p');
    await drag(`${sel('trace-p')} img.board-photo`, 0, 90, sel('trace-p'));
    const moved = place(await box('trace', 'trace-p'));
    ok('M5 the menu reads Stop Tracing: pressed, the picture is whole again and moves', offers.includes('Stop Tracing') && !offers.includes('Trace Over') && whole.picture === 1 && moved !== stood, { offers, whole, stood, moved });

    await choose('trace-p', 'Trace Over');
    await penDown();
    const on = await strength('trace-p');
    await openBoard('trace');   // she leaves for the Desk and comes back
    const back = await strength('trace-p');
    const keys = Object.keys((await box('trace', 'trace-p')) ?? {}).filter((k) => k !== 'updatedAt').sort().join();
    ok('M6 leaving the Board ends it, and the Card carries no new field', faint(on.picture) && back.picture === 1 && keys === 'file,h,id,kind,text,w,x,y,z', { on, back, keys });

    await openBoard('group');
    await choose('group-p', 'Trace Over');
    await penDown();
    const g0 = (await saved('group')).boxes.map(place).join(';');
    const pulled = await drag(`${sel('group-k')} .board-text`, -40, 150, sel('group-k'));
    await drag(`${sel('group-p')} img.board-photo`, 40, 120, sel('group-p'));
    const g1 = (await saved('group')).boxes.map(place).join(';');
    const held = await strength('group-p');
    ok('M7 in a group, neither the traced picture nor its mate is dragged', held.picture !== null && faint(held.picture) && pulled && g1 === g0, { held, pulled, g0, g1 });

    const themes = [];
    for (const theme of ['machina', 'flux', 'plateau']) {
      await until("typeof window.wrizoTheme === 'object'", 15000);
      await js(`window.wrizoTheme.set(${q(theme)}); null`);
      // Arbor's room is chosen, never left to the hour: the room pin (arbor2/flag.ts) is read as the app loads with Arbor on
      if (theme === 'plateau') { await sleep(600); await js("history.replaceState(null, '', '/?arbor2room=day#/'); null"); await app.cdp('Page.reload', {}); await sleep(1800); }
      await openBoard(theme);
      const worn = await js("document.documentElement.getAttribute('data-theme')");
      const room = await js("document.documentElement.getAttribute('data-arbor2-room')");
      const a = await strength(`${theme}-p`);
      await choose(`${theme}-p`, 'Trace Over');
      const b = await strength(`${theme}-p`);
      themes.push({ theme, worn, room, before: a.picture, traced: b.picture, caption: b.caption });
    }
    ok('T in each theme, read back (Arbor by day), the picture dims and the caption does not', themes.every((t) => t.worn === t.theme && (t.theme !== 'plateau' || t.room === 'day') && t.before === 1 && faint(t.traced) && t.caption === 1), themes);
    ok('R every press landed on what she can see and reach', unreached.length === 0, unreached);
  }, { targetUrl: url });
} catch (e) {
  console.log(`the walk stopped: ${e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)}`);
} finally {
  server.close();
}

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-TRACE-OVER VERIFY: ${checks.length === 9 && !failed ? `PASS - ${checks.length}/${checks.length}` : `FAIL - ${failed}/${checks.length} failed`}`);
process.exit(checks.length === 9 && !failed ? 0 : 1);
