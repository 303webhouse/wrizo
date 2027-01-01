// THE COMIC WALK (Fable, Dec 26, 3:44 am: walk 4). Two of her stops, mended: a second ten pictures landed exactly on the first and hid them, and the Storyboard showed every picture Card as "Untitled".
//   P1  ten pictures picked, then ten more, on a Board made this moment: twenty picture Cards, none lying on another or under the tool squares, with room between them for a line to be seen, and the blank first Card has given its place
//   L1  then the Line square and two pictures: the line joins those two, and nothing is joined to a Card that is not there (the blank first Card stayed chosen after it had gone)
//   S1  the Storyboard shows each picture Card by its picture, and says "Untitled" for none
//   S2  the picture carries that word for a screen reader (the Card has no words of its own), and opens its Card by keyboard
//   C0  every step was reached
// A stand-in account and file store (copied from drop-pictures-dec4.mjs): pictures need one. Run from apps/desktop: node scripts/harness/comic-walk-dec26.mjs (dist-web built; a box turn, or Actions)
import http from 'node:http';
import { existsSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

Object.assign(process.env, { WS_PLACE: '1', WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
if (process.env.HARNESS_PARKED === '1') { console.log('COMIC-WALK PARKED: PASS (0 records)'); process.exit(0); }
const { withHarness } = await import('../runtime-verify.mjs');
const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'dist-web');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0, count = 0;
const NAMES = ['P1', 'L1', 'S1', 'S2', 'C0'];
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${JSON.stringify(got).slice(0, 700)}`}`); };

const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])), files: new Map(), names: new Map(), stall: false, full: false, held: [], out: false };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const T = (n) => new Date(Date.UTC(2026, 10, 20, 9, n)).toISOString();
const entry = (id, text, n, extra = {}) => ({ id, text, projectId: null, source: 'page', origin: 'loose', createdAt: T(n), updatedAt: T(n), ...extra });
const word = { id: 'k', kind: 'text', x: 0.04, y: 0.04, w: 0.22, h: 0.1, z: 1, text: 'The mill floods' };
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


const { server, url } = await serve();
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const unreached = [];
    const until = async (expr, what, ms = 15000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* changing */ } await sleep(150); } unreached.push(what); return false; };
    await app.emulateDpr(1, 1366, 768);
    await app.cdp('Page.navigate', { url: `${url}/#/` }); await sleep(1200);
    await js("localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'machina'); null");
    await app.cdp('Page.reload', {}); await sleep(1500);
    await until("!document.querySelector('.wz-splash')", 'the app');
    await js("location.hash = '#/page/new?kind=board'; null");
    await until("document.querySelector('.board-canvas [data-box-id]')", 'the new Board'); await sleep(900);
    // her ten panels, then ten more, chosen in the Picture square's own file field
    const pick = (from) => js(`(async () => { const files = []; for (let i = ${from}; i < ${from} + 10; i += 1) { const c = document.createElement('canvas'); c.width = 320; c.height = i % 3 ? 210 : 440; const g = c.getContext('2d'); g.fillStyle = 'hsl(' + (i * 37) % 360 + ' 45% 45%)'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#f5f0e6'; g.fillRect(8, 8, 60 + i * 3, 24);
      files.push(new File([await new Promise((r) => c.toBlob(r, 'image/png'))], 'panel' + i + '.png', { type: 'image/png' })); }
      const input = document.querySelector('input[type="file"][accept="image/*"]'); if (!input) return false; const dt = new DataTransfer(); for (const f of files) dt.items.add(f); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
    if (!await pick(0)) unreached.push('the file field');
    await until("document.querySelectorAll('.board-canvas img.board-photo').length >= 10", 'the first ten', 20000); await sleep(1200);
    await pick(10);
    await until("document.querySelectorAll('.board-canvas img.board-photo').length >= 20", 'the second ten', 20000); await sleep(3000);
    const laid = await js(`(() => { const all = [...document.querySelectorAll('.board-canvas [data-box-id]')].map((e) => e.getBoundingClientRect()); let over = 0; for (let i = 0; i < all.length; i += 1) for (let j = i + 1; j < all.length; j += 1) { const a = all[i], b = all[j]; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) over += 1; } const strip = document.querySelector('[data-board-strip]')?.getBoundingClientRect(); let gap = 1e9; for (const a of all) for (const b of all) if (b.left > a.left + 1 && Math.abs(b.top - a.top) < 4) gap = Math.min(gap, b.left - a.right); return { gap: Math.round(gap), under: strip ? all.filter((c) => c.left < strip.right - 1 && c.top < strip.bottom).length : -1, cards: all.length, pictures: document.querySelectorAll('.board-canvas img.board-photo').length, over }; })()`);
    ok('P1: ten pictures and then ten more lie each in its own place, twenty Cards and no blank one, none on another', laid.cards === 20 && laid.pictures === 20 && laid.over === 0 && laid.under === 0 && laid.gap >= 20, laid);
    const spot = (q) => js(`(() => { const e = ${q}; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + Math.min(r.height / 2, 140), id: e.getAttribute('data-box-id') }; })()`);
    const tap = async (p) => { if (!p) { unreached.push('a press'); return; } await app.mouseMove(p.x, p.y); await sleep(100); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(700); };
    const one = await spot("document.querySelectorAll('.board-canvas [data-box-id]')[0]"), two = await spot("document.querySelectorAll('.board-canvas [data-box-id]')[1]");
    await tap(await spot("document.querySelector('[data-board-edge=line]')")); await tap(one); await tap(two); await sleep(2800);
    const joined = await js("(() => { window.wrizoFlushNow(); const b = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.pageType === 'board' && !e.deletedAt).find((e) => e.boxes.some((x) => x.file)); if (!b) return null; const here = new Set(b.boxes.filter((x) => x.kind !== 'connection' && !x.deletedAt).map((x) => x.id)); return b.boxes.filter((x) => x.kind === 'connection' && !x.deletedAt && x.connA).map((x) => ({ a: x.connA, b: x.connB, lost: !here.has(x.connA) || !here.has(x.connB) })); })()");
    ok('L1: the Line square and two pictures join those two, and nothing is joined to a Card that is not there', !!one && !!two && !!joined && joined.length === 1 && !joined[0].lost && [joined[0].a, joined[0].b].sort().join() === [one.id, two.id].sort().join(), { joined, one: one && one.id, two: two && two.id });
    await js("document.querySelector('.wz-view-words:not(.wz-view-menu) [data-view=\"storyboard\"]')?.click(); null");
    await until("document.querySelector('[data-sb-card]')", 'the Storyboard'); await sleep(1500);
    // SUCCESSOR (FIX, Jan 1: L137 draws the Storyboard as rows of frames; a wordless picture is said as A frame by the frame's own label). The old line:
    //> const sb = await js(`(() => { const rows = [...document.querySelectorAll('[data-sb-card]')]; return { rows: rows.length, shown: rows.filter((r) => { const i = r.querySelector('img.board-sb-photo'); return !!i && i.complete && i.naturalWidth > 0 && i.getBoundingClientRect().height > 20; }).length, untitled: rows.filter((r) => /Untitled/.test(r.textContent)).length, said: rows.filter((r) => { const i = r.querySelector('img.board-sb-photo'); return !!i && i.alt === 'Untitled' && i.getAttribute('role') === 'button' && i.tabIndex === 0; }).length }; })()`);
    const sb = await js(`(() => { const rows = [...document.querySelectorAll('[data-sb-card]')]; return { rows: rows.length, shown: rows.filter((r) => { const i = r.querySelector('.wz-srow-pic img'); return !!i && i.complete && i.naturalWidth > 0 && i.getBoundingClientRect().height > 20; }).length, untitled: rows.filter((r) => /Untitled/.test(r.textContent)).length, said: rows.filter((r) => { const i = r.querySelector('.board-sb-card-label'); return !!i && i.getAttribute('aria-label') === 'A frame' && i.getAttribute('role') === 'button' && i.tabIndex === 0; }).length }; })()`);
    ok('S1: the Storyboard shows each of the twenty by its picture, and calls none Untitled', sb.rows === 20 && sb.shown === 20 && sb.untitled === 0, sb);
    // SUCCESSOR (FIX, Jan 1: L137 draws the Storyboard as rows of frames; a wordless picture is said as A frame by the frame's own label). The old line:
    //> await js("document.querySelector('[data-sb-card] img.board-sb-photo')?.focus(); null"); await app.key('Enter'); await sleep(1200);
    await js("document.querySelector('[data-sb-card] .board-sb-card-label')?.focus(); null"); await app.key('Enter'); await sleep(1200);
    //> const opened = await js("!!document.querySelector('[data-card-kind]')");
    const opened = await js("!!document.querySelector('.board-popup')");
    ok('S2: a screen reader hears the word for a Card with no words on each picture, and Enter on one opens its Card', sb.said === 20 && opened === true, { said: sb.said, opened });
    ok('C0 every step was reached', unreached.length === 0, unreached);
  });
} finally {
  server.close();
}
const pass = count === NAMES.length && fails === 0;
console.log(pass ? `\nCOMIC-WALK VERIFY: PASS (${count} checks)` : `\nCOMIC-WALK VERIFY: FAIL - ${fails}/${count} failed${count === NAMES.length ? '' : ` (expected ${NAMES.length} checks)`}`);
process.exit(pass ? 0 : 1);
