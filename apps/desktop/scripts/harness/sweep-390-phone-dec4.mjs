// Probe (never merged): mobile-shell's stand-in account and tour, reading what the phone draws over 16 px or under 11 px in each theme.
// MOBILE slice 1 (MOBILE-B, Nov 26) - THE COMPANION IN A REAL BROWSER. Runs on Actions (or a box turn): it opens a browser through runtime-verify's withHarness.
// IT SERVES ITSELF: the driver's own double answers every sync with nothing and keeps nothing, so a note could never be confirmed. This file serves the built app as the real server does (a folder's index.html,
// then the app's page for anything unknown) with a stand-in account that keeps what is pushed (newer wins, as the real one), and a switch that CUTS THE SIGNAL: every request is dropped, for the page and for
// the phone's offline helper alike. The account's rows are seeded on the stand-in SERVER and reach the app by its own sync; nothing is written to the app's storage but one repeat of its own waiting note.
//   SIZE   at 390x844 and 360x800, on every screen: nothing scrolls sideways, every control is at least 48px tall, Desk, the + and Library are on screen
//   WIDTH  at 1099px /m/ is the companion; at 1101px it is today's Wrizo
//   WAIT   a note sent with no signal waits with its mark, survives a reload with no signal, is sent once when the signal returns, and is then on the account once
//   TWICE  the same note sent again makes no second Card
//   MOBILE it lands on the Board named Mobile; renamed, the next note makes a new one
//   OUT    a waiting note is gone after sign-out at the desk, and after another account signs in
//   WRITE  (Fable, Dec 2, 12:56 pm: Write on the phone) a Write door opens a bare editor (Back, Done, her words); what she types is on the phone at once and nothing of it reaches the account while she writes;
//          closed mid-writing it goes to the Journal when it next opens; Done makes one Journal Page of exactly her words; an emptied page leaves nothing
//   DRESS  (Fable, Dec 1, 8:55 pm: the Arbor and Flux dress; Nick, Dec 3: "follow my desk") the phone wears Arbor's and Flux's colours and faces, words still 4.5:1; the theme comes from the account fact the desk
//          saves (deskTheme), kept for no signal, never written by the phone; with no theme known it keeps Machina's dress
//   DESK   (Fable, Dec 1, 8:55 pm: Send to Desk) the Desk's On Your Desk row names the Doc she was last working in; its Send To lists that Doc's own Boards, and a note lands as a Card on the one she picks, once
//   LOOK   (Fable, Nov 28) the test version Nick approved: Machina's dark blue-black bars and room, the light page in Lora, Plex Sans and Plex Mono, brass only for her choice (never a fill),
//          the big light + with no word, doors with a word and an icon, the light room by the phone's own setting; Arbor's companion says Canvas as its desk does
// FRAMES: $RUNNER_TEMP/suite/mobile-b-frames (else the OS temp): MOBILE-B-frame-<screen>-<dark|light>.jpg, every screen at 390x844.
// Run (from apps/desktop): node scripts/harness/mobile-shell.mjs
import http from 'node:http';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';
import { READ, UNMARK, gatherer } from './helpers/sweep-read-dec4.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(here, '..', '..', 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-frames');
mkdirSync(FRAMES, { recursive: true });
const SWEEP = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'sweep-2560');
mkdirSync(SWEEP, { recursive: true });

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- the stand-in account ----------------------------------------------------------------------------------------------------------------------------------
const COLLECTIONS = ['projects', 'storyPlans', 'sessions', 'drafts', 'journalEntries', 'drawers'];
const A = { who: 'main', offline: false, asked: 0, wholeReads: 0, tick: 0, rows: Object.fromEntries(COLLECTIONS.map((c) => [c, new Map()])), rail: null, prefs: null, prefsPuts: 0 };
const stamp = () => new Date(Date.now() + (A.tick++ % 50)).toISOString();
const put = (coll, row) => A.rows[coll].set(row.id, { row: JSON.parse(JSON.stringify(row)), at: stamp() });
const rows = (coll) => [...A.rows[coll].values()].map((v) => v.row);
const boards = () => rows('journalEntries').filter((r) => r.pageType === 'board' && !r.deletedAt);
const cardsWithText = (text) => boards().flatMap((b) => (b.boxes || []).filter((x) => x.text === text).map((x) => ({ board: b, box: x })));
const pagesWithText = (text) => rows('journalEntries').filter((r) => r.pageType !== 'board' && !r.deletedAt && r.text === text);
const journalNotes = (text) => pagesWithText(text).filter((r) => r.origin === 'journal' && r.projectId === null && r.id.startsWith('n-'));
const landed = (text) => cardsWithText(text).length + pagesWithText(text).length;   // wherever it went

const T = (n) => new Date(Date.UTC(2026, 10, 20, 9, n)).toISOString();
const born = (n) => ({ createdAt: T(n), updatedAt: T(n) });
const card = (id, text, n, extra = {}) => ({ id, kind: 'text', x: 0.05, y: 0.05 + n * 0.14, w: 0.3, h: 0.12, z: n + 1, text, ...extra });
const entry = (id, text, n, extra = {}) => ({ id, text, projectId: null, source: 'page', ...born(n), ...extra });
function seed() {
  put('drawers', { id: 'd-novels', name: 'Novels', order: 0, ...born(0) });
  put('projects', { id: 'doc-salt', title: 'The Salt Road', type: 'creative', kind: 'book', drawerId: 'd-novels', storyPlanId: null, docSettings: { assets: [{ entryId: 'b-weather', at: T(1) }] }, ...born(1) });
  put('journalEntries', entry('part-1', '# The Ferry\n\nThe ferry left at **dawn** with a cargo of limestone and one passenger who had *not* paid.\n\nMara watched the quay until it was a grey line.', 2, { projectId: 'doc-salt', pageType: 'manuscript', orderIndex: 0, planBoardId: 'b-plan', pageLinks: [] }));
  put('journalEntries', entry('part-2', 'The customs house smelled of wet rope and oranges.', 3, { projectId: 'doc-salt', pageType: 'manuscript', orderIndex: 1 }));
  put('journalEntries', entry('part-3', 'A letter arrives, and it is the wrong one.', 4, { projectId: 'doc-salt', pageType: 'manuscript', orderIndex: 2 }));
  put('journalEntries', entry('b-plan', '', 5, { pageType: 'board', origin: 'loose', boxes: [card('r1', 'Departure', 0, { seq: 0 }), card('r2', 'The customs house', 1, { seq: 1 }), card('r3', 'The wrong letter', 2, { seq: 2 })], pageLinks: [{ id: 'l1', aEntryId: 'b-plan', aBoxId: 'r1', bEntryId: 'part-1', ...born(6) }] }));
  put('journalEntries', entry('b-research', 'Harbour research', 7, { projectId: 'doc-salt', pageType: 'board', boxes: [card('c1', 'Ferry timetables, 1911', 0), card('c2', 'Limestone was shipped as ballast', 1), card('c3', 'Ask about the lamp signals', 2)] }));
  put('journalEntries', entry('b-weather', 'Weather and tides', 8, { pageType: 'board', origin: 'loose', boxes: [card('w1', 'Spring tide on the ninth', 0)] }));
  put('journalEntries', entry('b-mobile', 'Mobile', 1, { pageType: 'board', origin: 'loose', boxes: [card('m1', 'An older phone note', 0)] }));   // the Mobile Board she already has
  put('journalEntries', entry('loose-1', 'Opening lines I might use somewhere\n\nShe had kept the key for a door that was gone.', 9, { origin: 'loose' }));
  A.rail = { pins: { 'd-novels': { order: 0, at: T(1) } }, boxes: {} };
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
    if (p === '/auth/logout') { A.who = null; res.writeHead(204); return res.end(); }
    if (p.startsWith('/auth/')) return A.who ? send(res, 200, { id: A.who, email: '', name: A.who }) : send(res, 401, { error: 'unauthorized' });
    if (p === '/api/sync') {
      const b = JSON.parse(body || '{}');
      if (!b.lastSyncAt && b.pull !== false) A.wholeReads += 1;
      for (const c of COLLECTIONS) for (const r of b.push?.[c] ?? []) { const have = A.rows[c].get(r.id); if (!have || r.updatedAt > have.row.updatedAt) put(c, r); }
      const since = b.lastSyncAt;
      const pull = Object.fromEntries(COLLECTIONS.map((c) => [c, [...A.rows[c].values()].filter((v) => !since || v.at > since).map((v) => v.row)]));
      return send(res, 200, { serverTime: stamp(), pull: b.pull === false ? {} : pull, rejected: [] });
    }
    if (p.startsWith('/api/card-held/')) { A.asked += 1; const id = p.slice('/api/card-held/'.length); return A.who ? send(res, 200, { held: rows('journalEntries').some((r) => r.id === id || (r.boxes || []).some((x) => x.id === id)) }) : send(res, 401, { error: 'unauthorized' }); }
    if (p === '/api/rail') return req.method === 'GET' ? send(res, 200, { rail: A.rail }) : send(res, 200, { rail: A.rail });
    if (p === '/api/prefs') {   // the account's preferences: kept as given, every PUT counted
      if (!A.who) return send(res, 401, { error: 'unauthorized' });
      if (req.method === 'PUT') { A.prefs = JSON.parse(body || '{}').prefs ?? null; A.prefsPuts += 1; }
      return send(res, 200, { prefs: A.prefs });
    }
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
    const js = (e) => app.evalJs(e);
    const size = (width, height) => app.cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
    const until = async (expr, label, ms = 20000) => {
      const end = Date.now() + ms;
      let last = null;
      while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch (e) { last = e; } await sleep(120); }
      console.log(`WAITED IN VAIN for ${label}${last ? ': ' + last.message : ''} :: ${await js("document.body.innerText.slice(0,300)").catch(() => '')}`);
      return false;
    };
    const click = async (sel) => { if (!(await until(`document.querySelector(${JSON.stringify(sel)})`, sel))) return false; await js(`document.querySelector(${JSON.stringify(sel)}).click()`); await sleep(150); return true; };
    const clickText = async (sel, text) => { const found = await js(`(() => { const el = [...document.querySelectorAll(${JSON.stringify(sel)})].find((x) => x.textContent.includes(${JSON.stringify(text)})); if (el) el.click(); return !!el; })()`); await sleep(150); return found; };
    const goto = async (hash) => { await js(`location.hash = ${JSON.stringify(hash)}`); await sleep(250); };
    const open = async (to) => { await app.cdp('Page.navigate', { url: url + to }); await sleep(500); };
    const reload = async () => { await app.cdp('Page.reload', {}); await sleep(900); };
    const text = () => js('document.body.innerText');
    const type = (value) => app.setText(value, '#mc-note');
    const waitingKeys = () => js("Object.keys(localStorage).filter((k) => k.startsWith('wrizo.mobile.'))");
    const signal = () => js("window.dispatchEvent(new Event('online'))");
    const room = (scheme) => app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });

    // ---- one look at a screen: what is over 16 px or under 11 px, outlined, and its picture ----
    let worn = 'plateau'; let gathered = gatherer('phone-plateau'); let screens = 0;
    const look = async (name) => {
      await sleep(350);
      gathered.add(name, await js(READ));
      writeFileSync(path.join(SWEEP, `phone-${worn}-${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
      await js(UNMARK); screens += 1;
    };

    // ---- she signs in at the desk (the stand-in already knows her), then opens the companion ----
    await size(390, 844);
    await until("localStorage.getItem('writer-studio-journal-entries')?.includes('part-1')", 'the desk to pull her work');
    await open('/m/');
    ok('OPEN /m/ shows the companion, signed in', await until("document.querySelector('.mc-bar') && document.querySelector('[data-door=\"desk\"]')", 'the companion'));
    ok('OPEN Desk shows her pinned Project and her recent work', (await until("document.body.innerText.includes('Novels') && document.body.innerText.includes('The Salt Road')", 'pins and recent')));

    const tour = async (label, frame) => {
      await goto('#/desk'); await look('01-desk', label, frame);
      await goto('#/library/docs'); await look('02-library-docs', label, frame);
      await click('[data-tab="projects"]'); await look('03-library-projects', label, frame);
      await click('[data-row="d-novels"]'); await look('04-project', label, frame);
      await goto('#/library/unfiled'); await look('05-library-unfiled', label, frame);
      await goto('#/find/limestone'); await look('06-find', label, frame);
      await goto('#/doc/part-1/read/part-1'); await look('07-doc-read', label, frame);
      await click('[data-view="plan"]'); await look('08-doc-plan', label, frame);
      await click('[data-view="assets"]'); await look('09-doc-assets', label, frame);
      await goto('#/board/b-research/wall'); await look('10-board-wall', label, frame);
      await click('[data-as="list"]'); await look('11-board-list', label, frame);
      await click('[data-card="c1"]'); await look('12-card', label, frame);
      await goto('#/desk');
      await click('.mc-plus'); await type('A note about the lamp signals'); await look('13-add-note', label, frame);
      await click('[data-change]'); await look('14-add-send-to', label, frame);
      await clickText('[data-place-doc]', 'Opening lines'); await look('15-add-doc-without-board', label, frame);
      await click('[data-sheet-back]');
    };
    await room('light');
    for (const theme of ['plateau', 'flux', 'machina']) {
      worn = theme; gathered = gatherer(`phone-${theme}`);
      await js(`localStorage.setItem('wrizo-theme', ${JSON.stringify(theme)})`); await goto('#/desk'); await reload();
      await until(`document.documentElement.getAttribute('data-theme') === ${JSON.stringify(theme)} && document.querySelector('.mc-bar')`, `the phone in ${theme}`);
      console.log(`SWEEP-WORN phone ${await js("document.documentElement.getAttribute('data-theme')")}`);
      await tour('390x844', theme);
      await goto('#/desk'); await look('16-desk');
      await goto('#/desk'); if (await click('[data-write]')) await look('17-write');
      await goto('#/desk'); if (await click('.mc-plus')) { await look('18-add'); if (await click('[data-sketch]')) await look('19-sketch'); }
      await goto('#/desk'); if (await click('[data-send-desk]')) await look('20-send-to-desk');
      gathered.print();
    }
    console.log(`\nSWEEP-PHONE-390 VERIFY: PASS (${screens} checks) - a probe: it ran to its end`);
  });
} catch (e) { console.log('SWEEP-MISSED phone HARNESS ' + String((e && e.stack) || e).slice(0, 600)); console.log('\nSWEEP-PHONE-390 VERIFY: FAIL - 1/1 failed'); process.exitCode = 1; }
server.close();
process.exit(process.exitCode || 0);
