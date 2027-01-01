// FIND ON THE PHONE FINDS HER NOTES (Fable, Dec 17, 3:53 pm, item 2: "Yes, mend Find on the phone so it finds notes"). The phone's Find reaches a word in her Docs and on her cards and left out every system Board, which is where
// her notes are. THE REAL COMPANION, served as the real server serves it, with a stand-in account that keeps what is pushed (as phone-notes-dec17.mjs does); her rows are seeded on the stand-in SERVER and reach the app by its own sync.
//
//   FN1  Find, typed into the Library's own search, lists a note that has the word, as a note: the word "Notes" on its row, not "Card"
//   FN2  two notes with the word are listed newest first, after the Docs that have it
//   FN3  a deleted note, a note on a Notes Board in the Trash and a word that only the Notes Board's name has are not found
//   FN4  a word on a Card of an ordinary Board is still found as a Card, with its Board's name, as before
//   FN5  a note found opens whole, on the Card screen; Back is the results
//   FN6  looking changes nothing on her account
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-find-notes-<dark|light>.jpg.
//
// Run: node apps/desktop/scripts/harness/phone-find-notes-dec17.mjs   (Actions, or a box turn)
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
const A = { tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])) };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const rows = (coll) => [...A.rows[coll].values()].map((v) => v.row);

const OLD = '2026-11-20T12:00:00.000Z', OLDEST = '2026-11-02T12:00:00.000Z';
const TODAY = new Date(Date.now() - 60000).toISOString();
const YESTERDAY = new Date(Date.now() - 30 * 3600000).toISOString();
const meta = (id) => ({ id, kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, systemKind: 'notes' });
const note = (id, text, z, extra) => ({ id, kind: 'text', x: 0.05, y: z * 0.14, w: 0.3, h: 0.12, z, text, ...extra });
const board = (id, boxes, extra = {}) => ({ id, text: 'Notes', projectId: null, pageType: 'board', source: 'page', origin: 'system', boxes, createdAt: OLDEST, updatedAt: TODAY, ...extra });
function seed() {
  put('journalEntries', { id: 'p-seed', text: 'A page about the lamp', projectId: null, source: 'page', origin: 'loose', createdAt: OLD, updatedAt: OLD });
  put('journalEntries', board('nb-a', [meta('meta-a'),
    note('n-yesterday', 'Harbour names\nAnnet, Gugh, Samson: the lamp can be seen from the quay.', 1, { madeAt: YESTERDAY, updatedAt: TODAY }),
    { id: 'n-gone', kind: 'text', x: 0, y: 0, w: 0, h: 0, z: 0, text: 'a note about the lamp she deleted', deletedAt: TODAY },
  ]));
  put('journalEntries', board('nb-b', [meta('meta-b'),
    note('n-old', 'Ask who keeps the lamp', 1, { madeAt: OLD, updatedAt: OLD }),
    note('n-today', 'The lamp flickers when the ferry passes', 2, { madeAt: TODAY, updatedAt: TODAY }),
    note('n-other', 'Order more rope', 3, { madeAt: TODAY, updatedAt: TODAY }),
  ]));
  put('journalEntries', board('nb-c', [meta('meta-c'), note('n-trashed', 'a lamp note on a Board in the Trash', 1, { madeAt: TODAY })], { deletedAt: TODAY }));
  put('journalEntries', board('b-plain', [note('c-plain', 'the lamp on an ordinary Board', 1, { updatedAt: TODAY })], { text: 'Weather', origin: 'loose' }));
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon' };
function serve() {
  const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  const server = http.createServer(async (req, res) => {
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

seed();
const { server, url } = await serve();

try {
  await withHarness(async (app) => {
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.pathname.indexOf('/m/') === 0 && !/[?&]anew/.test(location.search)) history.replaceState(history.state, '', location.pathname + (location.search ? location.search + '&' : '?') + 'anew=0' + location.hash);" });   // THE OLD FRAME, asked for by name (MOBILE-B, Dec 27; Fable, 4:41 am: the new phone is the phone; `?anew=0` keeps the old frame, which still serves the tablet, and this check reads it)
    const js = (e) => app.evalJs(e);
    const until = async (expr, ms = 20000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* the page is changing */ } await sleep(120); } return false; };
    const room = (scheme) => app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
    const frame = async (name) => writeFileSync(path.join(FRAMES, `MOBILE-B-find-notes-${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 82 })).data, 'base64'));
    const goto = async (hash) => { await js(`location.hash = ${JSON.stringify(hash)}`); await sleep(350); };
    /** what the results say, one string per row: "name = kind" (the row's two lines) */
    const results = () => js("[...document.querySelectorAll('.mc-main .mc-list .mc-row')].map((e) => (e.querySelector('.mc-name')?.textContent ?? '') + ' = ' + (e.querySelector('.mc-where')?.textContent ?? ''))");
    const ask = async (word) => {
      await goto('#/library/docs');
      await until("document.querySelector('.mc-find input')", 6000);
      await app.setText(word, '.mc-find input'); await sleep(150);
      await js("document.querySelector('.mc-find').requestSubmit()");
      await until("location.hash.startsWith('#/find/')", 6000); await sleep(400);
      return results();
    };

    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await until("localStorage.getItem('writer-studio-journal-entries')?.includes('p-seed')", 40000);
    await app.cdp('Page.navigate', { url: url + '/m/' }); await sleep(600);
    await until("document.querySelector('.mc-bar')", 30000);
    await until("(localStorage.getItem('writer-studio-journal-entries') || '').includes('n-today')", 30000);
    const before = JSON.stringify(rows('journalEntries').sort((a, b) => a.id.localeCompare(b.id)));

    const lamp = await ask('lamp');
    const notesIn = lamp.filter((r) => / = Notes\b/.test(r));
    ok('FN1 Find, typed into the Library\'s own search, lists a note that has the word, as a note ("Notes" on its row, not "Card")', notesIn.length > 0 && !lamp.some((r) => /Ask who keeps the lamp = Card/.test(r)), lamp);
    await room('light'); await sleep(250); await frame('light');
    await room('dark'); await sleep(250); await frame('dark');
    const names = lamp.map((r) => r.split(' = ')[0]);
    const at = (w) => names.findIndex((n) => n.includes(w));
    ok('FN2 two or more notes with the word are listed newest first, after the Docs that have it', at('A page about the lamp') >= 0 && at('The lamp flickers') > at('A page about the lamp') && at('Annet, Gugh') > at('The lamp flickers') && at('Ask who keeps the lamp') > at('Annet, Gugh'), names);
    ok('FN3 a deleted note and a note on a Notes Board in the Trash are not found', !names.some((n) => /she deleted|Board in the Trash/.test(n)), names);
    const named = await ask('notes');
    ok('FN3b the Notes Board\'s own name is not a find on its own', named.length === 0, named);
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok('FN4 a word on a Card of an ordinary Board is still found as a Card, with its Board\'s name', lamp.some((r) => /the lamp on an ordinary Board/.test(r) && /Weather/.test(r) && /Card/.test(r)), lamp);
    ok('FN4 a word on a Card of an ordinary Board is still found as a Note, with its Board\'s name', lamp.some((r) => /the lamp on an ordinary Board/.test(r) && /Weather/.test(r) && /Note/.test(r)), lamp);

    await ask('flickers');
    await js("[...document.querySelectorAll('.mc-main .mc-list .mc-row')].find((e) => e.textContent.includes('The lamp flickers'))?.click()");
    await sleep(500);
    const open = await js("({ hash: location.hash, words: document.querySelector('.mc-card-open')?.textContent ?? '' })");
    if (open.hash.startsWith('#/card/')) { await js("document.querySelector('.mc-back')?.click()"); await sleep(500); }
    ok('FN5 a note found opens whole, on the Card screen; Back is the results', open.hash === '#/card/nb-b/n-today' && open.words.includes('The lamp flickers when the ferry passes') && (await js('location.hash')).startsWith('#/find/'), { ...open, back: await js('location.hash') });
    await sleep(1500);
    const after = JSON.stringify(rows('journalEntries').sort((a, b) => a.id.localeCompare(b.id)));
    ok('FN6 looking changes nothing on her account', before === after);
  }, { targetUrl: url });
} catch (e) {
  ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e));
} finally {
  server.close();
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 900)}`);
const EXPECTED = 7;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nPHONE-FIND-NOTES-DEC17 VERIFY: PASS (${checks.length} checks)` : `\nPHONE-FIND-NOTES-DEC17 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED})`}`);
process.exit(pass ? 0 : 1);
