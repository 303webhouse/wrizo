// THE PHONE LISTS HER NOTES (Fable, Dec 17, 1:51 pm, item 4; on TRUST's Notes slice 1). Since slice 1 the phone writes notes and could not list them. A Notes row on the phone's Desk opens what getNotes() returns, newest first,
// read only, in the phone's present dress. THE REAL COMPANION, served as the real server serves it, with a stand-in account that keeps what is pushed and a switch that cuts the signal (as mobile-shell.mjs does);
// her rows are seeded on the stand-in SERVER and reach the app by its own sync.
//
//   ROW     the Desk has a Notes row, under Write: the word, the note's sign, 48px or more
//   EMPTY   with no notes it opens on "nothing here", and looking makes no Notes Board
//   ORDER   her notes from BOTH Boards with the mark, newest first by the day each was made (one with no made-on time goes by when it changed)
//   ONLY    a deleted note, a note on a Notes Board in the Trash and a Card on an ordinary Board are not listed
//   DAYS    each note says its day
//   OPEN    a note opens whole, on the Card screen
//   BACK    Back from it is the list
//   READ    nothing to type in and no Add Card on the list, and looking changes nothing on her account
//   SENT    a note sent from the + with no place picked is the first of the list, once
//   WAIT    one sent with no signal is there once, with its waiting mark, above the list
//   LANDED  the signal back, it is one note in the list and the mark is gone; on her account once
//   SIZE    at 390 and at 360: nothing scrolls sideways, a long unbroken note stays inside the screen, every note is 48px or more
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-notes-<screen>-<dark|light>.jpg.
//
// Run: node apps/desktop/scripts/harness/phone-notes-dec17.mjs   (Actions, or a box turn)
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
mkdirSync(FRAMES, { recursive: true });

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- the stand-in account ----
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { offline: false, tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const rows = (coll) => [...A.rows[coll].values()].map((v) => v.row);
const markedBoards = () => rows('journalEntries').filter((r) => (r.boxes || []).some((b) => b.kind === 'board-meta' && b.systemKind === 'notes'));
const onAccount = (text) => rows('journalEntries').filter((r) => !r.deletedAt).flatMap((r) => [...(r.text === text ? [r] : []), ...(r.boxes || []).filter((b) => b.text === text)]).length;

const OLD = '2026-11-20T12:00:00.000Z', OLDEST = '2026-11-02T12:00:00.000Z';
// DAYS reads the phone's own clock, so never seed or look within two minutes of local midnight: a
// 'minute ago' seed would land on yesterday, and a seed made just before could be looked at just after.
{
  const at = new Date(), sod = new Date(at.getFullYear(), at.getMonth(), at.getDate()).getTime(), eod = sod + 86400000;
  const quiet = (eod - at.getTime() < 120000) ? eod + 120000 - at.getTime() : (at.getTime() - sod < 120000) ? sod + 120000 - at.getTime() : 0;
  if (quiet > 0) await new Promise((r) => setTimeout(r, quiet));
}
const now = new Date();
const TODAY = new Date(now.getTime() - 60000).toISOString();
const YESTERDAY = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 12).toISOString();
const LONG = 'https://example.org/' + 'a'.repeat(240);
const meta = (id) => ({ id, kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes' });
const note = (id, text, z, extra) => ({ id, kind: 'text', x: 0.05, y: z * 0.14, w: 0.3, h: 0.12, z, text, ...extra });
const board = (id, boxes, extra = {}) => ({ id, text: 'Notes', projectId: null, pageType: 'board', source: 'page', origin: 'system', boxes, createdAt: OLDEST, updatedAt: TODAY, ...extra });
function seedNotes() {
  // two Boards with the mark, as two devices offline leave them; the order on each is not the order she made them
  put('journalEntries', board('nb-a', [meta('meta-a'),
    note('n-oldest', LONG, 1, { updatedAt: OLDEST }),
    note('n-yesterday', 'Harbour names\nAnnet, Gugh, Samson: the islands she can see from the quay.', 2, { madeAt: YESTERDAY, updatedAt: TODAY }),
    { id: 'n-gone', kind: 'text', x: 0, y: 0, w: 0, h: 0, z: 0, text: 'a note she deleted', deletedAt: TODAY },
  ]));
  put('journalEntries', board('nb-b', [meta('meta-b'),
    note('n-old', 'Ask who keeps the lamp', 1, { madeAt: OLD, updatedAt: OLD }),
    note('n-today', 'The ferry horn sounds like a question', 2, { madeAt: TODAY, updatedAt: TODAY }),
  ]));
  put('journalEntries', board('nb-c', [meta('meta-c'), note('n-trashed', 'a note on a Board in the Trash', 1, { madeAt: TODAY })], { deletedAt: TODAY }));
  put('journalEntries', board('b-plain', [note('c-plain', 'a Card on an ordinary Board', 1, { updatedAt: TODAY })], { text: 'Weather', origin: 'loose' }));
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon' };
function serve() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
    if (A.offline) { req.socket.destroy(); return; }   // no signal
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    let body = '';
    for await (const chunk of req) body += chunk;
    if (p === '/auth/signup-status') return send(res, 200, { open: true });
    if (p.startsWith('/auth/')) return send(res, 200, { id: 'main', email: '', name: 'main' });
    if (p === '/api/sync') {
      const b = JSON.parse(body || '{}');
      for (const c of COLLECTIONS) for (const r of b.push?.[c] ?? []) { const have = A.rows[c].get(r.id); if (!have || r.updatedAt > have.row.updatedAt) put(c, r); }
      const since = b.lastSyncAt;
      const pull = Object.fromEntries(COLLECTIONS.map((c) => [c, [...A.rows[c].values()].filter((v) => !since || v.at > since).map((v) => v.row)]));
      return send(res, 200, { serverTime: stamp(), pull: b.pull === false ? {} : pull, rejected: [] });
    }
    if (p.startsWith('/api/card-held/')) { const id = p.slice('/api/card-held/'.length); return send(res, 200, { held: rows('journalEntries').some((r) => r.id === id || (r.boxes || []).some((x) => x.id === id)) }); }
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

put('journalEntries', { id: 'p-seed', text: 'A page from the desk', projectId: null, source: 'page', origin: 'loose', createdAt: OLD, updatedAt: OLD });
const { server, url } = await serve();

try {
  await withHarness(async (app) => {
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.pathname.indexOf('/m/') === 0 && !/[?&]anew/.test(location.search)) history.replaceState(history.state, '', location.pathname + (location.search ? location.search + '&' : '?') + 'anew=0' + location.hash);" });   // THE OLD FRAME, asked for by name (MOBILE-B, Dec 27; Fable, 4:41 am: the new phone is the phone; `?anew=0` keeps the old frame, which still serves the tablet, and this check reads it)
    const js = (e) => app.evalJs(e);
    const size = (width, height) => app.cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true });
    const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* the page is changing */ } await sleep(120); } return false; };
    const click = async (sel, ms = 6000) => { if (!(await until(`document.querySelector(${JSON.stringify(sel)})`, ms))) return false; await js(`document.querySelector(${JSON.stringify(sel)}).click()`); await sleep(250); return true; };
    const goto = async (hash) => { await js(`location.hash = ${JSON.stringify(hash)}`); await sleep(350); };
    const signal = () => js("window.dispatchEvent(new Event('online'))");
    const room = (scheme) => app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
    const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-notes-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 82 })).data, 'base64'));
    const listed = () => js("[...document.querySelectorAll('[data-note]')].map((e) => e.dataset.note)");
    const send = async (words) => {
      if (!(await click('.mc-plus'))) return false;
      await until("document.querySelector('#mc-note')", 6000);
      await app.setText(words, '#mc-note'); await sleep(200);
      // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it). As it stood:
      //> return click('[data-send]');
      return click('[data-sheet-back]');
    };

    await size(390, 844);
    await until("localStorage.getItem('writer-studio-journal-entries')?.includes('p-seed')", 40000);
    await app.cdp('Page.navigate', { url: url + '/m/' }); await sleep(600);
    await until("document.querySelector('.mc-bar')", 30000);

    const row = await js(`(() => { const e = document.querySelector('[data-notes]'); if (!e) return null; const w = document.querySelector('[data-write]'); const b = e.getBoundingClientRect(); return { says: e.textContent.trim(), sign: !!e.querySelector('svg'), tall: Math.round(b.height), under: !!w && b.top > w.getBoundingClientRect().bottom }; })()`);
    ok("ROW the Desk has a Notes row under Write: the word, the note's sign, 48px or more", row && row.says === 'Notes' && row.sign && row.tall >= 48 && row.under, row);

    // no notes yet (the desk she signed in at has made her empty Notes Board; looking must add none)
    await sleep(2500);
    const hadBoards = markedBoards().length;
    await click('[data-notes]', 2000);
    await sleep(2500);
    const empty = await js("({ hash: location.hash, cards: document.querySelectorAll('.mc-main .mc-card').length, says: document.querySelector('.mc-main .mc-body > .mc-dim')?.textContent ?? '' })");
    ok('EMPTY with no notes it opens on "nothing here", and looking makes no Notes Board', empty.hash === '#/notes' && empty.cards === 0 && empty.says.length > 0 && markedBoards().length === hadBoards, { ...empty, before: hadBoards, after: markedBoards().length });

    // her notes arrive
    seedNotes();
    await app.cdp('Page.reload', {}); await sleep(900);
    await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('n-today')", 30000);
    await goto('#/desk');
    await room('light'); await sleep(250); await frame('desk-light');
    await room('dark'); await sleep(250); await frame('desk-dark');
    const before = JSON.stringify(rows('journalEntries').sort((a, b) => a.id.localeCompare(b.id)));
    await click('[data-notes]', 3000);
    await until("document.querySelector('[data-note]')", 6000);
    const order = await listed();
    ok('ORDER her notes from both Boards with the mark, newest first by the day each was made', order.join() === 'n-today,n-yesterday,n-old,n-oldest', order);
    const words = await js("document.querySelector('.mc-main').innerText");
    ok('ONLY a deleted note, a note on a Notes Board in the Trash and a Card on an ordinary Board are not listed', order.length > 0 && !/a note she deleted|a note on a Board in the Trash|a Card on an ordinary Board/.test(words), words.slice(0, 400));
    const days = await js("[...document.querySelectorAll('[data-note]')].map((e) => e.querySelector('[data-note-day]')?.textContent ?? '')");
    //> ok('DAYS each note says its day', days.length === 4 && /^today$/i.test(days[0]) && /^yesterday$/i.test(days[1]) && /^20 Nov( 2026)?$/.test(days[2]) && /^2 Nov( 2026)?$/.test(days[3]), days);
    // SUCCESSOR (MOBILE-B; Fable, Dec 24, 3:24 pm: the phone says a date as the desk does, "Dec 12")
    ok('DAYS each note says its day', days.length === 4 && /^today$/i.test(days[0]) && /^yesterday$/i.test(days[1]) && /^Nov 20(, 2026)?$/.test(days[2]) && /^Nov 2(, 2026)?$/.test(days[3]), days);
    await room('light'); await sleep(250); await frame('list-light');
    await room('dark'); await sleep(250); await frame('list-dark');
    const still = await js("({ fields: document.querySelectorAll('.mc-main input, .mc-main textarea, .mc-main [contenteditable=\"true\"]').length, add: !!document.querySelector('[data-add-card]'), hash: location.hash })");

    await click('[data-note="n-yesterday"]', 3000);
    const open = await js("({ hash: location.hash, words: document.querySelector('.mc-card-open')?.textContent ?? '' })");
    ok('OPEN a note opens whole, on the Card screen', open.hash === '#/card/nb-a/n-yesterday' && open.words.includes('Harbour names') && open.words.includes('the islands she can see from the quay.'), open);
    if (open.hash.startsWith('#/card/')) { await click('.mc-back'); await sleep(400); }
    ok('BACK from it is the list', open.hash.startsWith('#/card/') && (await until("location.hash === '#/notes' && document.querySelector('[data-note]')", 6000)), await js('location.hash'));
    await sleep(2500);
    const after = JSON.stringify(rows('journalEntries').sort((a, b) => a.id.localeCompare(b.id)));
    ok('READ nothing to type in and no Add Card on the list, and looking changes nothing on her account', still.hash === '#/notes' && still.fields === 0 && !still.add && before === after, { ...still, same: before === after });

    // one she sends now
    await goto('#/notes');
    await send('the lighthouse keeper is left-handed');
    for (let i = 0; i < 60 && onAccount('the lighthouse keeper is left-handed') === 0; i++) await sleep(500);
    await until("!document.querySelector('[data-waiting]')", 30000);
    const sent = await js("({ cards: [...document.querySelectorAll('[data-note]')].map((e) => e.textContent), waiting: document.querySelectorAll('[data-waiting]').length })");
    ok('SENT a note sent from the + with no place picked is the first of the list, once', sent.cards.length === 5 && sent.cards[0].includes('the lighthouse keeper is left-handed') && sent.cards.filter((t) => t.includes('left-handed')).length === 1 && sent.waiting === 0, sent);

    // and one with no signal
    A.offline = true;
    await send('written on the boat, no signal');
    await until("document.querySelector('[data-waiting]')", 15000);
    const wait = await js(`(() => { const main = document.querySelector('.mc-main'); const w = main.querySelector('[data-waiting]'), c = main.querySelector('[data-note]'); return { hash: location.hash, waiting: main.querySelectorAll('[data-waiting]').length, times: main.innerText.split('written on the boat, no signal').length - 1, above: !!w && !!c && !!(w.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING) }; })()`);
    ok('WAIT one sent with no signal is there once, with its waiting mark, above the list', wait.hash === '#/notes' && wait.waiting === 1 && wait.times === 1 && wait.above, wait);
    A.offline = false;
    await signal();
    await until("!document.querySelector('[data-waiting]')", 40000);
    for (let i = 0; i < 40 && onAccount('written on the boat, no signal') === 0; i++) await sleep(500);
    await sleep(800);
    const landed = await js("({ cards: [...document.querySelectorAll('[data-note]')].map((e) => e.textContent), waiting: document.querySelectorAll('[data-waiting]').length })");
    ok('LANDED the signal back, it is one note in the list and the mark is gone; on her account once', landed.cards.length === 6 && landed.cards.filter((t) => t.includes('written on the boat, no signal')).length === 1 && landed.waiting === 0 && onAccount('written on the boat, no signal') === 1, { ...landed, account: onAccount('written on the boat, no signal') });

    const sizes = [];
    for (const [w, h] of [[390, 844], [360, 800]]) {
      await size(w, h); await sleep(500);
      sizes.push(await js(`(() => { const notes = [...document.querySelectorAll('[data-note]')].map((e) => e.getBoundingClientRect()); return { W: innerWidth, sideways: document.documentElement.scrollWidth - innerWidth, n: notes.length, inside: notes.every((b) => b.left >= 0 && b.right <= innerWidth + 0.5), tall: notes.every((b) => b.height >= 47.5) }; })()`));
    }
    ok('SIZE at 390 and at 360: nothing scrolls sideways, a long unbroken note stays inside the screen, every note is 48px or more', sizes.length === 2 && sizes.every((s) => s.n > 0 && s.sideways <= 0 && s.inside && s.tall), sizes);
  }, { targetUrl: url });
} catch (e) {
  ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e));
} finally {
  server.close();
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 900)}`);
const EXPECTED = 12;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nPHONE-NOTES-DEC17 VERIFY: PASS (${checks.length} checks)` : `\nPHONE-NOTES-DEC17 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED})`}`);
process.exit(pass ? 0 : 1);
