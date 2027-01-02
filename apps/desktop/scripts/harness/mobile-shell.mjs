// SUPERSEDED IN PART (POLISH, Dec 13: the house rule, Title Case on buttons: "Full Screen", "Sign Out", "Log Out", "Ask Before Deleting", "Delete My Account", "Download Everything"; Fable, 6:55 am, item 2).
// The lines below stood as follows, verbatim (line numbers are those of the file before this header); the live lines carry the new words:
//   677: const signOut = "[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Sign out')";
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

const here = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(here, '..', '..', 'dist-web');
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-frames');
mkdirSync(FRAMES, { recursive: true });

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
// PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
//> const journalNotes = (text) => pagesWithText(text).filter((r) => r.origin === 'journal' && r.projectId === null && r.id.startsWith('n-'));
const journalNotes = (text) => cardsWithText(text).filter((c) => c.box.id.startsWith('n-') && (c.board.boxes || []).some((b) => b.kind === 'board-meta' && b.systemKind === 'notes')).map((c) => c.box);   // successor: an unfiled phone note is a Card in Notes, under its own id
// (MOBILE-B, Dec 26) what she wrote through Write: a loose Page of her own, with the id the phone gave it
const writtenPages = (text) => pagesWithText(text).filter((r) => r.origin === 'loose' && r.projectId === null && r.id.startsWith('n-'));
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
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.pathname.indexOf('/m/') === 0 && !/[?&]anew/.test(location.search)) history.replaceState(history.state, '', location.pathname + (location.search ? location.search + '&' : '?') + 'anew=0' + location.hash);" });   // THE OLD FRAME, asked for by name (MOBILE-B, Dec 27; Fable, 4:41 am: the new phone is the phone; `?anew=0` keeps the old frame, which still serves the tablet, and this check reads it)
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

    // ---- one look at a screen: sizes, and its frame ----
    const problems = [];
    const look = async (name, label, frame) => {
      const r = await js(`(() => {
        const W = window.innerWidth, H = window.innerHeight;
        const sheet = document.querySelector('.mc-sheet');
        const scope = sheet || document.querySelector('.mc-shell');
        const short = [...scope.querySelectorAll('button, a.mc-btn, input, textarea')].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && b.height < 47.5; }).map((e) => (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 24) + ' ' + Math.round(e.getBoundingClientRect().height));
        const wide = document.documentElement.scrollWidth - W;
        const bar = [...document.querySelectorAll('.mc-bar button')].map((e) => e.getBoundingClientRect()).every((b) => b.left >= 0 && b.right <= W + 0.5 && b.bottom <= H + 0.5 && b.top >= 0);
        // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it). As it stood:
        //> const send = sheet ? (() => { const b = sheet.querySelector('[data-send]').getBoundingClientRect(); return b.bottom <= H + 0.5 && b.right <= W + 0.5 && b.top >= 0; })() : true;
        const send = sheet ? (() => { const b = sheet.querySelector('[data-send], [data-sheet-back]').getBoundingClientRect(); return b.bottom <= H + 0.5 && b.right <= W + 0.5 && b.top >= 0; })() : true;
        return { short, wide, bar, send };
      })()`);
      if (r.short.length || r.wide > 0 || !r.bar || !r.send) problems.push(`${label}/${name}: ${JSON.stringify(r)}`);
      if (frame) writeFileSync(path.join(FRAMES, `MOBILE-B-frame-${name}-${frame}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 82 })).data, 'base64'));
    };

    // ---- she signs in at the desk (the stand-in already knows her), then opens the companion ----
    await size(390, 844);
    await until("localStorage.getItem('writer-studio-journal-entries')?.includes('part-1')", 'the desk to pull her work');
    await open('/m/');
    ok('OPEN /m/ shows the companion, signed in', await until("document.querySelector('.mc-bar') && document.querySelector('[data-door=\"desk\"]')", 'the companion'));
    ok('OPEN Desk shows her pinned Project and her recent work', (await until("document.body.innerText.includes('Novels') && document.body.innerText.includes('The Salt Road')", 'pins and recent')));
    // THE PLACES' ORDER ON THE PHONE (Nick, Dec 4: Projects, Pages, Boards, a break, Journal, Shelf, Trash): the Library's tabs are its places
    await goto('#/library/docs');
    await until("document.querySelector('[data-tab=\"unfiled\"]')", 'the Library tabs');
    const tabOrder = await js("[...document.querySelectorAll('[data-tab]')].map((e) => e.dataset.tab).join()");
    ok("ORDER the Library's tabs read Projects, Pages, Shelf, as the desk's rail does", tabOrder === 'projects,docs,unfiled', tabOrder);
    await goto('#/desk');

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
    await room('light'); await tour('390x844', 'light');
    await room('dark'); await tour('390x844', 'dark');
    const plan = await (async () => { await goto('#/doc/part-1/plan/part-1'); return text(); })();
    // SUPERSEDED (Fable, Nov 27, 9:55 am: the Part words follow the desk, and Arbor's desk says Section). The original, verbatim:
    // ok('PLAN a written Part is ticked and named; a row with no Part says so', plan.includes('✓') && plan.includes('No Part yet'), plan.replace(/\n+/g, ' / ').slice(0, 200));
    ok('PLAN a written Part is ticked and named; a row with no Part says so', plan.includes('✓') && plan.includes('No Section yet'), plan.replace(/\n+/g, ' / ').slice(0, 200));
    // DESKWORDS (Fable, Nov 26, 10:15 pm, and Nov 27, 9:55 am): the Doc's Plan and Assets tabs, and a row with no Part, say what the desk says in her theme
    const docSays = async (theme) => {
      await js(`localStorage.setItem('wrizo-theme', ${JSON.stringify(theme)})`); await reload();
      await until(`document.documentElement.getAttribute('data-theme') === ${JSON.stringify(theme)} && document.querySelector('.mc-plan .mc-where')`, `the Doc's Plan in ${theme}`);
      return js(`['[data-view="plan"]', '[data-view="assets"]', '.mc-plan .mc-where'].map((s) => document.querySelector(s)?.textContent ?? '').join(' · ')`);
    };
    const inFlux = await docSays('flux');
    // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2): the original, verbatim:
    // ok("DESKWORDS in Flux: Spine, Inputs, No Track yet", inFlux === 'Spine · Inputs · No Track yet', inFlux);
    // SUPERSEDED (Dec 9, Nick at 4:28 pm: the tab reads "Plan"): as it stood, verbatim:
    // ok("DESKWORDS in Flux: The Plan, Sources, No Section yet", inFlux === 'The Plan · Sources · No Section yet', inFlux);
    // SUPERSEDED (FIX, Dec 22; Fable: "The phone's third tab says Notes"). As it stood, verbatim:
    //ok("DESKWORDS in Flux: Plan, Sources, No Section yet", inFlux === 'Plan · Sources · No Section yet', inFlux);
    ok('DESKWORDS in Flux: Plan, Notes, No Section yet', inFlux === 'Plan · Notes · No Section yet', inFlux);
    const inMachina = await docSays('machina');
    // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2): the original, verbatim:
    // ok('DESKWORDS in Machina: Plan, Assets, No Part yet', inMachina === 'Plan · Assets · No Part yet', inMachina);
    // SUPERSEDED (Dec 9, Nick at 4:28 pm: the tab reads "Plan"): as it stood, verbatim:
    // ok('DESKWORDS in Machina: The Plan, Sources, No Section yet', inMachina === 'The Plan · Sources · No Section yet', inMachina);
    // SUPERSEDED (FIX, Dec 22; Fable: "The phone's third tab says Notes"). As it stood, verbatim:
    //ok('DESKWORDS in Machina: Plan, Sources, No Section yet', inMachina === 'Plan · Sources · No Section yet', inMachina);
    ok('DESKWORDS in Machina: Plan, Notes, No Section yet', inMachina === 'Plan · Notes · No Section yet', inMachina);
    const inArbor = await docSays('plateau');
    // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2): the original, verbatim:
    // ok('DESKWORDS in Arbor: Plan, Grafts, No Section yet', inArbor === 'Plan · Grafts · No Section yet', inArbor);
    // SUPERSEDED (Dec 9, Nick at 4:28 pm: the tab reads "Plan"): as it stood, verbatim:
    // ok('DESKWORDS in Arbor: The Plan, Sources, No Section yet', inArbor === 'The Plan · Sources · No Section yet', inArbor);
    // SUPERSEDED (FIX, Dec 22; Fable: "The phone's third tab says Notes"). As it stood, verbatim:
    //ok('DESKWORDS in Arbor: Plan, Sources, No Section yet', inArbor === 'Plan · Sources · No Section yet', inArbor);
    ok('DESKWORDS in Arbor: Plan, Notes, No Section yet', inArbor === 'Plan · Notes · No Section yet', inArbor);

    // SUPERSEDED (Fable, Dec 1, 8:55 pm: the Arbor and Flux dress; Nick, Dec 3: the phone follows her desk's theme). Until now the LOOK checks below ran with Arbor chosen (the last DESKWORDS step) and expected
    // Machina's colours there ("Machina's dress, for every theme"). Arbor and Flux have their own now (DRESS, below), so the same checks, unchanged, run with Machina chosen.
    await docSays('machina');

    // LOOK (Fable, Nov 28, 3:27 pm): as the test version draws it
    const BRASS = 'rgb(255, 152, 0)';
    const css = (sel, props) => js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const c = getComputedStyle(e); return Object.fromEntries(${JSON.stringify(props)}.map((p) => [p, c[p]])); })()`);
    const filled = () => js(`[...document.querySelectorAll('.mc-shell *')].filter((e) => getComputedStyle(e).backgroundColor === '${BRASS}').map((e) => String(e.className || e.tagName))`);
    const fills = [];
    await goto('#/desk'); fills.push(...(await filled()));
    const dRoom = [await css('body', ['backgroundColor']), await css('.mc-bar', ['backgroundColor']), await css('.mc-head', ['backgroundColor'])];
    ok("LOOK dark: Machina's blue-black room and bars", dRoom[0]?.backgroundColor === 'rgb(20, 24, 28)' && dRoom[1]?.backgroundColor === 'rgb(14, 17, 20)' && dRoom[2]?.backgroundColor === 'rgb(14, 17, 20)', JSON.stringify(dRoom));
    const faces = [await css('.mc-shell', ['fontFamily']), await css('.mc-row .mc-where', ['fontFamily'])];
    const loaded = await js("document.fonts.ready.then(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family))");
    ok('LOOK Plex Sans for the chrome and Plex Mono for the readouts, from the app itself', !!faces[0]?.fontFamily.includes('IBM Plex Sans') && !!faces[1]?.fontFamily.includes('IBM Plex Mono') && loaded.some((f) => f.includes('IBM Plex Sans')) && loaded.some((f) => f.includes('IBM Plex Mono')), JSON.stringify([faces, loaded]));
    const plus = await js("(() => { const p = document.querySelector('.mc-plus'); const b = p.getBoundingClientRect(); return { word: p.textContent.trim(), icon: !!p.querySelector('svg'), w: Math.round(b.width), h: Math.round(b.height), fill: getComputedStyle(p).backgroundColor }; })()");
    ok('LOOK the + is big and light, a drawn sign with no word', plus.word === '' && plus.icon && plus.w >= 64 && plus.h >= 64 && plus.fill === 'rgb(232, 232, 229)', JSON.stringify(plus));
    const doors = () => js("[...document.querySelectorAll('.mc-bar button:not(.mc-plus)')].map((b) => ({ word: b.textContent.trim(), icon: !!b.querySelector('svg') }))");
    const deskDoors = await doors();
    const current = await css('.mc-door[aria-current="page"]', ['color', 'borderTopColor', 'borderTopWidth']);
    ok('LOOK Desk and Library each have a word and an icon; the one she is on is marked in brass by a rule', deskDoors.length === 2 && deskDoors.every((d) => d.word && d.icon) && current?.color === BRASS && current.borderTopColor === BRASS && current.borderTopWidth === '2px', JSON.stringify([deskDoors, current]));
    await goto('#/library/docs'); fills.push(...(await filled()));
    const lib = await js("[...document.querySelectorAll('.mc-main .mc-row')].map((r) => (r.querySelector('.mc-name')?.textContent ?? '') + ' = ' + (r.querySelector('.mc-where')?.textContent ?? ''))");
    // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2): the original, verbatim:
    // ok('LOOK a Doc in the Library says how many Sections and Canvases it has', lib.includes('The Salt Road = 3 Sections · 2 Canvases'), JSON.stringify(lib));
    ok('LOOK a Page in the Library says how many Sections and Boards it has', lib.includes('The Salt Road = 3 Sections · 2 Boards'), JSON.stringify(lib));
    const seg = [await css('[data-tab="docs"]', ['borderTopColor', 'borderTopWidth']), await css('[data-tab="projects"]', ['borderTopColor', 'borderTopWidth'])];
    ok('LOOK the chosen Library tab has a brass outline, the others a grey one', seg[0]?.borderTopColor === BRASS && seg[0].borderTopWidth === '2px' && seg[1]?.borderTopColor === 'rgb(91, 103, 114)', JSON.stringify(seg));
    await goto('#/doc/part-1/read/part-1'); fills.push(...(await filled()));
    const page = await css('.mc-page', ['backgroundColor', 'fontFamily', 'fontSize', 'color']);
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable's phone brief, section 8: her words in each look's own face and size - Machina Source Sans 3 19, Flux Crimson Pro 21 - and Arbor's own words in EB Garamond). As it stood:
    //> ok('LOOK the reading page is light, in Lora, in the dark room', page?.backgroundColor === 'rgb(247, 247, 245)' && page.fontFamily.includes('Lora') && page.fontSize === '17px' && page.color === 'rgb(35, 39, 43)', JSON.stringify(page));
    ok('LOOK the reading page is light, in her own letters (Source Sans 3, 19), in the dark room', page?.backgroundColor === 'rgb(247, 247, 245)' && page.fontFamily.includes('Source Sans 3') && page.fontSize === '19px' && page.color === 'rgb(35, 39, 43)', JSON.stringify(page));
    const mark = [await css('[data-view="read"]', ['borderBottomColor', 'borderBottomWidth']), await css('.mc-chip[aria-selected="true"]', ['borderTopColor', 'borderTopWidth'])];
    ok('LOOK the open view has a brass rule and the open Part a brass outline', mark[0]?.borderBottomColor === BRASS && mark[0].borderBottomWidth === '3px' && mark[1]?.borderTopColor === BRASS && mark[1].borderTopWidth === '2px', JSON.stringify(mark));
    await click('[data-view="plan"]'); fills.push(...(await filled()));
    const planRow = await js("(() => { const r = document.querySelector('.mc-plan[data-here]'); return r ? { words: r.innerText.split(String.fromCharCode(10)).join(' '), outline: getComputedStyle(r).borderTopColor } : null; })()");
    ok("LOOK the Plan marks the row of the Section she is on, 'Section 1 · here', outlined in brass", !!planRow && planRow.words.includes('Section 1 · here') && planRow.outline === BRASS, JSON.stringify(planRow));
    await goto('#/board/b-research/wall'); fills.push(...(await filled()));
    const board = await js("(() => { const m = document.querySelector('.mc-boardroom'), c = document.querySelector('.mc-wall .mc-card'); return m && c ? { room: getComputedStyle(m).backgroundColor, card: getComputedStyle(c).backgroundColor, rule: getComputedStyle(c).borderTopWidth, sub: document.querySelector('.mc-head .mc-sub')?.textContent } : null; })()");
    // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2): the original, verbatim:
    // ok('LOOK a Board is a light wall of white cards under its name and Doc', board?.room === 'rgb(243, 244, 245)' && board.card === 'rgb(255, 255, 255)' && board.rule === '4px' && board.sub === 'Canvas · The Salt Road', JSON.stringify(board));
    ok('LOOK a Board is a light wall of white cards under its name and Page', board?.room === 'rgb(243, 244, 245)' && board.card === 'rgb(255, 255, 255)' && board.rule === '4px' && board.sub === 'Board · The Salt Road', JSON.stringify(board));
    const boardDoors = await doors();
    // PARKED 2026-12-04 (Fable, Dec 4, 8:32 pm: "Wall · List, Sketch, Add Photo (a camera), Add Card as its icon alone, Undo in Sketch"). The line as it stood, verbatim; live successor follows:
    // ok('LOOK Add Card is in the bottom row, with a word and an icon', boardDoors.length === 1 && boardDoors[0].word === 'Add Card' && boardDoors[0].icon && (await js("!!document.querySelector('.mc-bar [data-add-card]')")), JSON.stringify(boardDoors));
    const addSign = await js("(() => { const e = document.querySelector('.mc-bar [data-add-card]'); return e ? { shown: e.innerText.trim(), name: e.getAttribute('aria-label') } : null; })()");
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok('LOOK Add Card is in the bottom row, its icon alone, named to a screen reader', boardDoors.length === 1 && boardDoors[0].icon && addSign?.shown === '' && addSign.name === 'Add Card', JSON.stringify({ boardDoors, addSign }));
    ok('LOOK Add Note is in the bottom row, its icon alone, named to a screen reader', boardDoors.length === 1 && boardDoors[0].icon && addSign?.shown === '' && addSign.name === 'Add Note', JSON.stringify({ boardDoors, addSign }));
    await goto('#/desk'); await click('.mc-plus'); fills.push(...(await filled()));
    const sheetLook = [await css('.mc-sheet-in', ['backgroundColor']), await css('.mc-sheet [data-change]', ['borderTopColor', 'borderTopWidth']), await js("document.querySelector('.mc-sheet [data-sheet-back]')?.getAttribute('aria-label') ?? null")];
    ok('LOOK the + sheet: Send To is outlined in brass, and it closes by its X', sheetLook[0]?.backgroundColor === 'rgb(28, 34, 39)' && sheetLook[1]?.borderTopColor === BRASS && sheetLook[1].borderTopWidth === '2px' && sheetLook[2] === 'Close', JSON.stringify(sheetLook));
    await click('[data-sheet-back]');
    ok('LOOK brass is never a fill', fills.length === 0, JSON.stringify(fills));
    await room('light'); await goto('#/desk');
    const lRoom = [await css('body', ['backgroundColor']), await css('.mc-bar', ['backgroundColor']), await css('.mc-head', ['backgroundColor']), await css('.mc-door[aria-current="page"]', ['color'])];
    ok('LOOK the light room: a light room between the same dark bars', lRoom[0]?.backgroundColor === 'rgb(243, 244, 245)' && lRoom[1]?.backgroundColor === 'rgb(14, 17, 20)' && lRoom[2]?.backgroundColor === 'rgb(14, 17, 20)' && lRoom[3]?.color === BRASS, JSON.stringify(lRoom));
    await room('dark');

    await goto('#/doc/part-1/read/part-1');
    ok('READ her marks are drawn, never shown as marks', await js("!!document.querySelector('.mc-page strong') && !!document.querySelector('.mc-page h1') && !document.querySelector('.mc-page').innerText.includes('**')"));
    // SUPERSEDED (Fable, Nov 28: the test version's + is a drawn sign). The original, verbatim:
    // ok('PLUS the + has no word and has its spoken name', await js("document.querySelector('.mc-plus').textContent.trim() === '+' && document.querySelector('.mc-plus').getAttribute('aria-label') === 'Add a note, photo, sketch or recording'"));
    ok('PLUS the + has no word and has its spoken name', await js("document.querySelector('.mc-plus').textContent.trim() === '' && !!document.querySelector('.mc-plus svg') && document.querySelector('.mc-plus').getAttribute('aria-label') === 'Add a note, photo, sketch or recording'"));
    // KIND (Fable, Nov 26): where Docs, Boards and Cards share a list, each row says which it is, in the test version's words
    const rowsSay = () => js("[...document.querySelectorAll('.mc-main .mc-row')].map((r) => (r.querySelector('.mc-name')?.textContent ?? r.textContent) + ' = ' + (r.querySelector('.mc-where')?.textContent ?? ''))");
    await goto('#/desk');
    const recent = await rowsSay();
    // SUPERSEDED (Fable, Nov 27, 2:55 pm: Arbor says Canvas; Nov 28: the test version's rows say kind and when). The original, verbatim:
    // ok('KIND Desk: a Doc row says Doc, a Board row says Board', recent.includes('The Salt Road = Doc') && recent.includes('Harbour research = Board'), JSON.stringify(recent));
    // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2): the original, verbatim:
    // ok('KIND Desk: a Doc row says Doc and when, a Board row says Canvas and when', recent.some((r) => /^The Salt Road = Doc · \S/.test(r)) && recent.some((r) => /^Harbour research = Canvas · \S/.test(r)), JSON.stringify(recent));
    ok('KIND Desk: a Page row says Page and when, a Board row says Board and when', recent.some((r) => /^The Salt Road = Page · \S/.test(r)) && recent.some((r) => /^Harbour research = Board · \S/.test(r)), JSON.stringify(recent));
    await goto('#/find/limestone');
    const found = await rowsSay();
    // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2): the original, verbatim:
    // ok("KIND Find: a Part's hit says Doc, a card's says Card and its Board", found.some((r) => r.startsWith('The Salt Road = Doc · ')) && found.includes('Limestone was shipped as ballast = Card · Harbour research'), JSON.stringify(found));
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok("KIND Find: a Section's hit says Page, a card's says Card and its Board", found.some((r) => r.startsWith('The Salt Road = Page · ')) && found.includes('Limestone was shipped as ballast = Card · Harbour research'), JSON.stringify(found));
    ok("KIND Find: a Section's hit says Page, a card's says Card and its Board", found.some((r) => r.startsWith('The Salt Road = Page · ')) && found.includes('Limestone was shipped as ballast = Note · Harbour research'), JSON.stringify(found));
    await goto('#/doc/part-1/assets/part-1');
    const assets = await rowsSay();
    // SUPERSEDED (Fable, Nov 27, 2:55 pm: Arbor says Canvas). The original, verbatim:
    // ok('KIND Assets: cards and Boards say which they are', assets.includes('Departure = Card') && assets.includes('Harbour research = Board'), JSON.stringify(assets));
    // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2): the original, verbatim:
    // ok('KIND Assets: cards and Canvases say which they are', assets.includes('Departure = Card') && assets.includes('Harbour research = Canvas'), JSON.stringify(assets));
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok('KIND Sources: cards and Boards say which they are', assets.includes('Departure = Card') && assets.includes('Harbour research = Board'), JSON.stringify(assets));
    ok('KIND Sources: cards and Boards say which they are', assets.includes('Departure = Note') && assets.includes('Harbour research = Board'), JSON.stringify(assets));

    // TITLE (Fable, Nov 26): the test version's optional title; it is the Card's first line
    await goto('#/desk'); await click('.mc-plus');
    const field = await js("(() => { const i = document.querySelector('#mc-title'); return i ? [i.placeholder, i.getAttribute('aria-label'), document.activeElement && document.activeElement.id] : null; })()");
    ok('TITLE the note has the optional title field, and the caret still starts in the note', !!field && field[0] === 'A title (optional)' && field[1] === 'Title' && field[2] === 'mc-note', JSON.stringify(field));
    const send = async (title, body) => {
      await goto('#/desk'); if (!(await js("!!document.querySelector('.mc-sheet')"))) await click('.mc-plus');
      if (title && (await js("!!document.querySelector('#mc-title')"))) await app.setText(title, '#mc-title');
      if (body) await type(body);
      // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it). As it stood:
      //> await click('[data-send]'); await sleep(400);
      await click('[data-sheet-back]'); await sleep(400);
      await until("!document.querySelector('[data-waiting]')", 'the note to be sent', 30000);
    };
    await send('Lamp signals', 'two flashes, then dark');
    // SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page). The original, verbatim:
    // ok('TITLE a titled note lands as one Card: the title, then her words', cardsWithText('Lamp signals\ntwo flashes, then dark').length === 1, JSON.stringify(boards().flatMap((b) => (b.boxes || []).map((x) => x.text)).filter((x) => /flashes|Lamp signals/.test(x))));
    // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
    //> ok('TITLE a titled note lands as one Journal Page: the title, then her words', journalNotes('Lamp signals\ntwo flashes, then dark').length === 1 && landed('Lamp signals\ntwo flashes, then dark') === 1, JSON.stringify(rows('journalEntries').map((r) => r.text).filter((x) => /flashes|Lamp signals/.test(x || ''))));
    ok('TITLE a titled note lands as one note: the title, then her words', journalNotes('Lamp signals\ntwo flashes, then dark').length === 1 && landed('Lamp signals\ntwo flashes, then dark') === 1, JSON.stringify(rows('journalEntries').map((r) => r.text).filter((x) => /flashes|Lamp signals/.test(x || ''))));
    await send('Only a title here', '');
    // SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page). The original, verbatim:
    // ok('TITLE a title alone is a note', cardsWithText('Only a title here').length === 1);
    // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
    //> ok('TITLE a title alone is a Journal Page', journalNotes('Only a title here').length === 1);
    ok('TITLE a title alone is a note in Notes', journalNotes('Only a title here').length === 1);
    await send('', 'no title, just this');
    // SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page). The original, verbatim:
    // ok('TITLE with no title her words are stored as typed', cardsWithText('no title, just this').length === 1);
    // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
    //> ok('TITLE with no title her words are stored as typed, on a Journal Page', journalNotes('no title, just this').length === 1);
    ok('TITLE with no title her words are stored as typed, in Notes', journalNotes('no title, just this').length === 1);
    await js("document.querySelector('[data-sheet-back]')?.click()");

    // ASK (Fable, Nov 26): a send asks the account yes or no; it does not download it
    await sleep(1500); A.wholeReads = 0; A.asked = 0;
    await send('', 'asked, not downloaded');
    // SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page). The original, verbatim:
    // ok('ASK a sent note downloads nothing of the whole account; the account is asked yes or no', cardsWithText('asked, not downloaded').length === 1 && A.wholeReads === 0 && A.asked >= 1, `whole-account downloads=${A.wholeReads} asked=${A.asked} copies=${cardsWithText('asked, not downloaded').length}`);
    // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
    //> ok('ASK a sent Journal note downloads nothing of the whole account; the account is asked yes or no', journalNotes('asked, not downloaded').length === 1 && A.wholeReads === 0 && A.asked >= 1, `whole-account downloads=${A.wholeReads} asked=${A.asked} copies=${landed('asked, not downloaded')}`);
    ok('ASK a sent unfiled note downloads nothing of the whole account; the account is asked yes or no', journalNotes('asked, not downloaded').length === 1 && A.wholeReads === 0 && A.asked >= 1, `whole-account downloads=${A.wholeReads} asked=${A.asked} copies=${landed('asked, not downloaded')}`);
    await js("document.querySelector('[data-sheet-back]')?.click()");

    await goto('#/desk'); await click('.mc-plus');
    // SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page). The original, verbatim:
    // ok('SENDTO from Desk it reads Mobile; she is never made to file first', await js("document.querySelector('[data-send-to]').textContent === 'Mobile' && document.querySelector('[data-send]').disabled === true"));
    // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
    //> ok('SENDTO from Desk it reads Journal; she is never made to file first', await js("document.querySelector('[data-send-to]').textContent === 'Journal' && document.querySelector('[data-send]').disabled === true"), await js("document.querySelector('[data-send-to]').textContent"));
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it). As it stood:
    //> ok('SENDTO from Desk it reads Notes; she is never made to file first', await js("document.querySelector('[data-send-to]').textContent === 'Notes' && document.querySelector('[data-send]').disabled === true"), await js("document.querySelector('[data-send-to]').textContent"));
    ok('SENDTO from Desk it reads Notes; she is never made to file first', await js("document.querySelector('[data-send-to]').textContent === 'Notes' && !document.querySelector('.mc-sheet [data-send]')"), await js("document.querySelector('[data-send-to]').textContent"));
    await click('[data-change]');
    const choices = await js("({ first: document.querySelector('.mc-pick [data-place]')?.textContent, firstIs: document.querySelector('.mc-pick [data-place]')?.dataset.place, mobile: !!document.querySelector('.mc-pick [data-place=\"b-mobile\"]') })");
    // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
    //> ok('SENDTO the first choice is the Journal, and her Mobile Board is listed with her Boards', choices.first === 'Journal' && choices.firstIs === 'journal' && choices.mobile, JSON.stringify(choices));
    ok('SENDTO the first choice is Notes, and her Mobile Board is listed with her Boards', choices.first === 'Notes' && choices.firstIs === 'journal' && choices.mobile, JSON.stringify(choices));
    await clickText('[data-place-doc]', 'Opening lines');
    const leave = await js("[...document.querySelectorAll('.mc-pick .mc-btn')].map((b) => b.textContent)");
    // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
    //> ok('SENDTO a Doc with no Board offers her Boards or the Journal', leave.join(' · ') === 'Boards · Journal' || leave.join(' · ') === 'Canvases · Journal', JSON.stringify(leave));
    ok('SENDTO a Doc with no Board offers her Boards or Notes', leave.join(' · ') === 'Boards · Notes' || leave.join(' · ') === 'Canvases · Notes', JSON.stringify(leave));
    await click('[data-sheet-back]');

    // SEND TO DESK (Fable, Dec 1, 8:55 pm, step 1): ON YOUR DESK is the Doc she was last working in at the desk. Her one set is The Salt Road, with two Boards, so Send To lists them and nothing lands until she picks one.
    await goto('#/desk');
    ok('DESK On Your Desk names the Doc she was last working in', await until("document.querySelector('[data-on-desk]')?.textContent.includes('The Salt Road')", 'On Your Desk', 8000), await js("document.querySelector('[data-on-desk]')?.textContent ?? 'no row'"));
    await click('[data-send-desk]'); await until("document.querySelector('.mc-sheet')", 'the sheet');
    const offered = await js("[...document.querySelectorAll('.mc-pick [data-place]')].map((b) => b.dataset.place).sort()");
    ok("DESK Send To lists that Doc's own Boards when it has several", offered.join() === 'b-research,b-weather', JSON.stringify(offered));
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it). As it stood:
    //> await click('[data-place="b-research"]'); await type('for the harbour wall'); await click('[data-send]'); await sleep(400);
    await click('[data-place="b-research"]'); await type('for the harbour wall'); await click('[data-sheet-back]'); await sleep(400);
    await until("!document.querySelector('[data-waiting]')", 'the note to be sent', 30000);
    for (let i = 0; i < 60 && landed('for the harbour wall') === 0; i++) await sleep(500);
    ok('DESK the note lands as one Card on the Board she picked, and nowhere else', landed('for the harbour wall') === 1 && cardsWithText('for the harbour wall')[0]?.board.id === 'b-research', `copies=${landed('for the harbour wall')} board=${cardsWithText('for the harbour wall')[0]?.board.id}`);
    await js("document.querySelector('[data-sheet-back]')?.click()");
    await reload();   // the phone remembers the last Board she sent to until it is reopened; the checks after this one start from the Journal again

    await size(360, 800);
    await tour('360x800', false);
    ok('SIZE 390x844 and 360x800: nothing sideways, targets 48px or more, the bar and Send on screen', problems.length === 0, problems.join(' ; '));
    await size(390, 844);

    // ---- a note with no signal ----
    await goto('#/desk');
    await until('navigator.serviceWorker && navigator.serviceWorker.controller', 'the offline helper to take charge');
    A.offline = true;
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it). As it stood:
    //> await click('.mc-plus'); await type('from the train, no signal'); await click('[data-send]');
    await click('.mc-plus'); await type('from the train, no signal'); await click('[data-sheet-back]');
    ok('WAIT the note waits with its mark', await until("document.querySelector('[data-waiting]') && document.body.innerText.includes('from the train, no signal')", 'the waiting mark'));
    await look('16-desk-waiting', '390x844', 'dark');
    // SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page). The original, verbatim:
    // ok('WAIT nothing reached the account', cardsWithText('from the train, no signal').length === 0);
    ok('WAIT nothing of it reached the account, as a Page or a Card', landed('from the train, no signal') === 0);
    await reload();
    ok('WAIT it survives a reload with no signal (the companion opens, the note is there)', await until("document.querySelector('[data-waiting]') && document.body.innerText.includes('from the train, no signal')", 'the note after a reload'));
    const kept = await js("(() => { const k = Object.keys(localStorage).find((x) => x.startsWith('wrizo.mobile.waiting.')); return k ? [k, localStorage.getItem(k)] : null; })()");
    A.offline = false;
    await signal();
    ok('WAIT it is sent when the signal returns, and the mark goes', await until("!document.querySelector('[data-waiting]')", 'the note to be sent', 30000));
    await sleep(1500); await signal(); await sleep(2500);
    // SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page). The original, verbatim:
    // const got = cardsWithText('from the train, no signal');
    // ok('WAIT it is on the account exactly once, on the Board named Mobile', got.length === 1 && got[0].board.text === 'Mobile' && got[0].board.projectId === null, `copies=${got.length} board=${got[0]?.board.text}`);
    // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
    //> ok('WAIT it is on the account exactly once, as a Journal Page with the note\'s own id', journalNotes('from the train, no signal').length === 1 && landed('from the train, no signal') === 1 && journalNotes('from the train, no signal')[0].id === JSON.parse(kept[1]).notes[0].id, `pages=${pagesWithText('from the train, no signal').length} cards=${cardsWithText('from the train, no signal').length}`);
    ok('WAIT it is on the account exactly once, as a note with the note\'s own id', journalNotes('from the train, no signal').length === 1 && landed('from the train, no signal') === 1 && journalNotes('from the train, no signal')[0].id === JSON.parse(kept[1]).notes[0].id, `pages=${pagesWithText('from the train, no signal').length} cards=${cardsWithText('from the train, no signal').length}`);
    ok('WAIT no copy of it is left waiting on the phone', (await waitingKeys()).every((k) => k === 'wrizo.mobile.account'), JSON.stringify(await waitingKeys()));
    // TWICE: the very same note (same id), put back in the queue as if the answer had been lost
    await js(`localStorage.setItem(${JSON.stringify(kept[0])}, ${JSON.stringify(kept[1])})`);
    await signal();
    ok('TWICE the same note is taken as already sent', await until(`!localStorage.getItem(${JSON.stringify(kept[0])})`, 'the repeat to clear', 30000));
    // SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page). The original, verbatim:
    // ok('TWICE one note sent twice makes one Card', cardsWithText('from the train, no signal').length === 1, `copies=${cardsWithText('from the train, no signal').length}`);
    // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
    //> ok('TWICE one note sent twice makes one Journal Page', journalNotes('from the train, no signal').length === 1 && landed('from the train, no signal') === 1, `copies=${landed('from the train, no signal')}`);
    ok('TWICE one note sent twice makes one note', journalNotes('from the train, no signal').length === 1 && landed('from the train, no signal') === 1, `copies=${landed('from the train, no signal')}`);
    await goto('#/library/projects'); await click('[data-row="notebook"]');
    // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
    //> ok('JOURNAL the phone lists the note in the Journal', await until("document.body.innerText.includes('from the train, no signal')", 'the note in the Journal', 5000), await text());
    ok('JOURNAL [successor] the phone has no Notebook row, and the note is in Notes on her account (the phone lists her notes from slice 3)', !(await js("!!document.querySelector('[data-row=\"notebook\"]')")) && journalNotes('from the train, no signal').length === 1);
    await goto('#/desk');
    // SUPERSEDED (Fable, Nov 27, 2:55 pm: Arbor says Canvas). The original, verbatim:
    // ok('KIND the Mobile row says Board', await until("document.querySelector('[data-mobile-board] .mc-where')?.textContent === 'Board'", 'the kind on the Mobile row', 3000));
    // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2): the original, verbatim:
    // ok('KIND the Mobile row says Canvas', await until("document.querySelector('[data-mobile-board] .mc-where')?.textContent === 'Canvas'", 'the kind on the Mobile row', 3000));
    ok('KIND the Mobile row says Board', await until("document.querySelector('[data-mobile-board] .mc-where')?.textContent === 'Board'", 'the kind on the Mobile row', 3000));
    ok('MOBILE Desk shows the Mobile Board', await until("document.querySelector('[data-mobile-board]')", 'the Mobile row'));
    await click('[data-mobile-board]'); await look('17-mobile-board', '390x844', 'dark');

    // SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page). The original, verbatim:
    // // renamed at the desk: the next note makes a new one
    // const first = boards().find((b) => b.text === 'Mobile');
    // await sleep(50); put('journalEntries', { ...first, text: 'Train thoughts', updatedAt: new Date().toISOString() });
    // await goto('#/desk'); await click('.mc-plus'); await type('second note'); await click('[data-send]');
    // ok('MOBILE after she renames it, the next note makes a new Mobile Board', await until("!document.querySelector('[data-waiting]')", 'the second note', 30000) && cardsWithText('second note').length === 1 && cardsWithText('second note')[0].board.id !== first.id && cardsWithText('second note')[0].board.text === 'Mobile', cardsWithText('second note')[0]?.board.text);
    // her old Mobile Board stays: nothing unfiled goes to it, and no other is made; Add Card on it still lands there
    const mobiles = () => boards().filter((b) => b.text === 'Mobile');
    ok('MOBILE her old Mobile Board is left alone by unfiled notes, and no other is made', mobiles().length === 1 && mobiles()[0].id === 'b-mobile' && mobiles()[0].boxes.map((x) => x.id).join() === 'm1', JSON.stringify(mobiles().map((b) => [b.id, b.boxes.length])));
    await goto('#/board/b-mobile/wall'); await click('[data-add-card]');
    const addressed = await js("document.querySelector('[data-send-to]').textContent");
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it). As it stood:
    //> await type('added on the old Mobile Board'); await click('[data-send]');
    await type('added on the old Mobile Board'); await click('[data-sheet-back]');
    await until("!document.querySelector('[data-waiting]')", 'the card on the Mobile Board', 30000);
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok('MOBILE Add Card on her old Mobile Board is addressed to it and lands there as a Card', addressed === 'Mobile' && cardsWithText('added on the old Mobile Board')[0]?.board.id === 'b-mobile' && landed('added on the old Mobile Board') === 1, `addressed=${addressed} on=${cardsWithText('added on the old Mobile Board')[0]?.board.id}`);
    ok('MOBILE Add Note on her old Mobile Board is addressed to it and lands there as a Card', addressed === 'Mobile' && cardsWithText('added on the old Mobile Board')[0]?.board.id === 'b-mobile' && landed('added on the old Mobile Board') === 1, `addressed=${addressed} on=${cardsWithText('added on the old Mobile Board')[0]?.board.id}`);

    // Add Card on a Board: the note lands there
    await goto('#/board/b-research/wall'); await click('[data-add-card]');
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> ok('BOARD Add Card is already addressed to this Board', await js("document.querySelector('[data-send-to]').textContent === 'Harbour research'"));
    ok('BOARD Add Note is already addressed to this Board', await js("document.querySelector('[data-send-to]').textContent === 'Harbour research'"));
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it). As it stood:
    //> await type('added on the board'); await click('[data-send]');
    await type('added on the board'); await click('[data-sheet-back]');
    await sleep(3000);
    ok('BOARD the Card lands on it', cardsWithText('added on the board')[0]?.board.id === 'b-research', cardsWithText('added on the board')[0]?.board.id);

    // ---- WRITE (Fable, Dec 2, 12:56 pm, step 2): a Write door on the phone opens a new Journal Page in a bare editor, saved as a phone note is ----
    const PAD = 'textarea[data-write-page]';
    const write = (value) => app.setText(value, PAD);
    const pages = () => rows('journalEntries').filter((r) => r.pageType !== 'board' && !r.deletedAt).length;
    const queued = () => js("Object.keys(localStorage).filter((k) => k.startsWith('wrizo.mobile.waiting.')).flatMap((k) => JSON.parse(localStorage.getItem(k)).notes)");
    const openWrite = async () => { await goto('#/desk'); return (await click('[data-write]')) && (await until(`document.querySelector(${JSON.stringify(PAD)})`, 'the writing page', 8000)); };
    await reload(); await goto('#/desk'); await sleep(1200);
    const door = await js("(() => { const d = document.querySelector('[data-write]'); if (!d) return null; const b = d.getBoundingClientRect(); return { word: d.textContent.trim(), icon: !!d.querySelector('svg'), w: Math.round(b.width), h: Math.round(b.height), top: Math.round(b.top), fill: getComputedStyle(d).backgroundColor }; })()");
    ok('WRITE the Desk has a Write door: a sign and the word, a full-size target near the top, never filled with brass', !!door && door.word === 'Write' && door.icon && door.h >= 48 && door.w >= 280 && door.top < 200 && door.fill !== BRASS, JSON.stringify(door));
    if (door && await openWrite()) {
      // SUCCESSOR (Fable, Dec 31: Write stands under the one top line of a Page she reads; its Back is the line's own). The old line, verbatim:
//>       const bare = await js(`(() => { const p = document.querySelector('${PAD}'); return { bar: !!document.querySelector('.mc-bar'), back: !!document.querySelector('.mc-head .mc-back'), done: document.querySelector('[data-done]')?.textContent.trim(), fields: [...document.querySelectorAll('.mc-shell input, .mc-shell textarea')].length, focused: document.activeElement === p, value: p.value, spoken: p.getAttribute('aria-label') }; })()`);
      const bare = await js(`(() => { const p = document.querySelector('${PAD}'); return { bar: !!document.querySelector('.mc-bar'), back: !!document.querySelector('.mc-head [data-back]'), done: document.querySelector('[data-done]')?.textContent.trim(), fields: [...document.querySelectorAll('.mc-shell input, .mc-shell textarea')].length, focused: document.activeElement === p, value: p.value, spoken: p.getAttribute('aria-label') }; })()`);
      ok('WRITE it is a bare editor: Back, Done and the page, the cursor in it, no bottom bar and no title field', !bare.bar && bare.back && bare.done === 'Done' && bare.fields === 1 && bare.focused && bare.value === '' && !!bare.spoken, JSON.stringify(bare));
      await room('light'); problems.length = 0; await look('19-write', '390x844', 'light'); await room('dark'); await look('19-write', '390x844', 'dark');
      const before = pages(); A.asked = 0;
      await write('Writing on the bus,'); await write('Writing on the bus, the window fogged.');
      const q1 = await queued();
      await signal(); await sleep(9500);   // a signal, and longer than the companion's own 8 s try
      // SUPERSEDED (MOBILE-B, Dec 26, Write makes a Page, loose, on her Shelf (Fable, Dec 26, 7:13 am); a note stays what goes to Notes). As it stood:
      //> ok('WRITE what she types is on the phone at once, and nothing of it reaches the account while she writes', q1.length === 1 && q1[0].text === 'Writing on the bus, the window fogged.' && q1[0].to.kind === 'unfiled' && landed('Writing on the bus, the window fogged.') === 0 && landed('Writing on the bus,') === 0 && pages() === before && A.asked === 0, `queued=${JSON.stringify(q1.map((n) => n.text))} asked=${A.asked} pages=${pages() - before}`);
      ok('WRITE what she types is on the phone at once, and nothing of it reaches the account while she writes', q1.length === 1 && q1[0].text === 'Writing on the bus, the window fogged.' && q1[0].to.kind === 'page' && landed('Writing on the bus, the window fogged.') === 0 && landed('Writing on the bus,') === 0 && pages() === before && A.asked === 0, `queued=${JSON.stringify(q1.map((n) => n.text))} asked=${A.asked} pages=${pages() - before}`);
      await reload();   // closed mid-writing
      // SUPERSEDED (MOBILE-B, Dec 26, Write makes a Page, loose, on her Shelf (Fable, Dec 26, 7:13 am); a note stays what goes to Notes). As it stood:
      //> for (let i = 0; i < 60 && journalNotes('Writing on the bus, the window fogged.').length === 0; i++) await sleep(500);
      for (let i = 0; i < 60 && writtenPages('Writing on the bus, the window fogged.').length === 0; i++) await sleep(500);
      // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
      //> ok('WRITE closed mid-writing, her words go to the Journal when it next opens, once', journalNotes('Writing on the bus, the window fogged.').length === 1 && landed('Writing on the bus, the window fogged.') === 1 && journalNotes('Writing on the bus, the window fogged.')[0].id === q1[0]?.id, `pages=${pagesWithText('Writing on the bus, the window fogged.').length}`);
      // SUPERSEDED (MOBILE-B, Dec 26, Write makes a Page, loose, on her Shelf (Fable, Dec 26, 7:13 am); a note stays what goes to Notes). As it stood:
      //> ok('WRITE closed mid-writing, her words go to Notes when it next opens, once', journalNotes('Writing on the bus, the window fogged.').length === 1 && landed('Writing on the bus, the window fogged.') === 1 && journalNotes('Writing on the bus, the window fogged.')[0].id === q1[0]?.id, `pages=${pagesWithText('Writing on the bus, the window fogged.').length}`);
      ok('WRITE closed mid-writing, her words are a Page when it next opens, once', writtenPages('Writing on the bus, the window fogged.').length === 1 && landed('Writing on the bus, the window fogged.') === 1 && writtenPages('Writing on the bus, the window fogged.')[0].id === q1[0]?.id, `pages=${pagesWithText('Writing on the bus, the window fogged.').length}`);
      const mine = 'First line of the page.\n\n  A second paragraph, kept as typed.  ';
      await openWrite();
      const blank = await js(`document.querySelector('${PAD}').value`);
      await write(mine); await click('[data-done]');
      const back = await until("document.querySelector('[data-write]') && document.querySelector('.mc-bar')", 'the Desk after Done', 8000);
      // SUPERSEDED (MOBILE-B, Dec 26, Write makes a Page, loose, on her Shelf (Fable, Dec 26, 7:13 am); a note stays what goes to Notes). As it stood:
      //> for (let i = 0; i < 60 && journalNotes(mine).length === 0; i++) await sleep(500);
      for (let i = 0; i < 60 && writtenPages(mine).length === 0; i++) await sleep(500);
      await sleep(1500); await signal(); await sleep(1500);
      // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
      //> ok('WRITE each opening is a new page; Done goes back to the Desk and makes one Journal Page of exactly her words', blank === '' && back && journalNotes(mine).length === 1 && landed(mine) === 1 && (await queued()).length === 0, `blank=${blank === ''} back=${back} pages=${journalNotes(mine).length}`);
      // SUPERSEDED (MOBILE-B, Dec 26, Write makes a Page, loose, on her Shelf (Fable, Dec 26, 7:13 am); a note stays what goes to Notes). As it stood:
      //> ok('WRITE each opening is a new page; Done goes back to the Desk and makes one note of exactly her words', blank === '' && back && journalNotes(mine).length === 1 && landed(mine) === 1 && (await queued()).length === 0, `blank=${blank === ''} back=${back} pages=${journalNotes(mine).length}`);
      ok('WRITE each opening is a new page; Done goes back to the Desk and makes one Page of exactly her words', blank === '' && back && writtenPages(mine).length === 1 && landed(mine) === 1 && (await queued()).length === 0, `blank=${blank === ''} back=${back} pages=${writtenPages(mine).length}`);
      const count = pages();
      // SUCCESSOR (Fable, Dec 31: Write stands under the one top line of a Page she reads; its Back is the line's own). The old line, verbatim:
//>       await openWrite(); await write('never mind'); await write(''); await click('.mc-head .mc-back');
      await openWrite(); await write('never mind'); await write(''); await click('.mc-head [data-back]');
      await until("document.querySelector('[data-write]')", 'the Desk after Back', 8000); await sleep(2500);
      ok('WRITE an emptied page leaves nothing, on the phone or the account', (await queued()).length === 0 && pages() === count && landed('never mind') === 0, `queued=${(await queued()).length} new pages=${pages() - count}`);
      // SUCCESSOR (Fable, Dec 31: Write stands under the one top line of a Page she reads; its Back is the line's own). The old line, verbatim:
//>       await openWrite(); A.offline = true; await write('left by Back, with no signal'); await click('.mc-head .mc-back');
      await openWrite(); A.offline = true; await write('left by Back, with no signal'); await click('.mc-head [data-back]');
      const marked = await until("document.querySelector('[data-waiting]') && document.body.innerText.includes('left by Back, with no signal')", 'the waiting mark', 8000);
      A.offline = false; await signal();
      // SUPERSEDED (MOBILE-B, Dec 26, Write makes a Page, loose, on her Shelf (Fable, Dec 26, 7:13 am); a note stays what goes to Notes). As it stood:
      //> for (let i = 0; i < 60 && journalNotes('left by Back, with no signal').length === 0; i++) await sleep(500);
      for (let i = 0; i < 60 && writtenPages('left by Back, with no signal').length === 0; i++) await sleep(500);
      // SUPERSEDED (MOBILE-B, Dec 26, Write makes a Page, loose, on her Shelf (Fable, Dec 26, 7:13 am); a note stays what goes to Notes). As it stood:
      //> ok('WRITE Back keeps it too: with no signal it waits with its mark, and is sent when the signal returns', marked && journalNotes('left by Back, with no signal').length === 1, `marked=${marked} pages=${journalNotes('left by Back, with no signal').length}`);
      ok('WRITE Back keeps it too: with no signal it waits with its mark, and is sent when the signal returns', marked && writtenPages('left by Back, with no signal').length === 1, `marked=${marked} pages=${writtenPages('left by Back, with no signal').length}`);
      ok('WRITE the writing page fits: nothing sideways, targets 48px or more', problems.length === 0, problems.join(' ; '));
    } else {
      // SUPERSEDED (MOBILE-B, Dec 26, Write makes a Page, loose, on her Shelf (Fable, Dec 26, 7:13 am); a note stays what goes to Notes). As it stood:
      //> for (const name of ['WRITE it is a bare editor: Back, Done and the page, the cursor in it, no bottom bar and no title field', 'WRITE what she types is on the phone at once, and nothing of it reaches the account while she writes', 'WRITE closed mid-writing, her words go to Notes when it next opens, once', 'WRITE each opening is a new page; Done goes back to the Desk and makes one note of exactly her words', 'WRITE an emptied page leaves nothing, on the phone or the account', 'WRITE Back keeps it too: with no signal it waits with its mark, and is sent when the signal returns', 'WRITE the writing page fits: nothing sideways, targets 48px or more']) ok(name, false, 'no Write door yet');
      for (const name of ['WRITE it is a bare editor: Back, Done and the page, the cursor in it, no bottom bar and no title field', 'WRITE what she types is on the phone at once, and nothing of it reaches the account while she writes', 'WRITE closed mid-writing, her words are a Page when it next opens, once', 'WRITE each opening is a new page; Done goes back to the Desk and makes one Page of exactly her words', 'WRITE an emptied page leaves nothing, on the phone or the account', 'WRITE Back keeps it too: with no signal it waits with its mark, and is sent when the signal returns', 'WRITE the writing page fits: nothing sideways, targets 48px or more']) ok(name, false, 'no Write door yet');
    }
    await goto('#/desk');

    // ---- SKETCH (Fable, Dec 3, 6:14 am): a drawing pad from the + sheet; the drawing is a new Journal Page's strokes, kept and sent as Write is ----
    {
      const CANVAS = 'canvas[data-sketch-page]';
      const NAMES = {
        door: 'SKETCH the + sheet offers Sketch while the note is empty, a full-size target; typing takes it away',
        bare: 'SKETCH it is a bare pad: Back, Undo and Done, "Shelf" under the name, no bottom bar, nothing to undo yet',
        held: 'SKETCH what she draws is on the phone at each stroke, and nothing of it reaches the account while she draws',
        done: 'SKETCH Undo takes the last stroke; Done makes one loose Page of the strokes, measured in page widths, with no words',
        empty: 'SKETCH an empty pad leaves nothing, on the phone or the account',
        wait: 'SKETCH with no signal the drawing waits with its mark, named Sketch, and is sent when the signal returns',
        seen: 'SKETCH a page that holds only a drawing is listed on the phone and shown there',
        fits: 'SKETCH the pad fits: nothing sideways, targets 48px or more',
      };
      const queued = () => js("Object.keys(localStorage).filter((k) => k.startsWith('wrizo.mobile.waiting.')).flatMap((k) => JSON.parse(localStorage.getItem(k)).notes)");
      const drawings = () => rows('journalEntries').filter((r) => r.pageType !== 'board' && !r.deletedAt && Array.isArray(r.strokes) && r.strokes.length > 0);
      const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
      const box = () => js(`(() => { const r = document.querySelector('${CANVAS}')?.getBoundingClientRect(); return r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null; })()`);
      // every press in this block is a real one, and only on a control that is first shown to be drawn and on top at its middle (Fable, Dec 3, 9:45 am)
      const press = async (sel) => {
        const at = `(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e || !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return null; const r = e.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y); return hit && (hit === e || e.contains(hit)) ? { x, y } : null; })()`;
        if (!(await until(at, `${sel} seen and reachable`))) return false;
        const p = await js(at); if (!p) return false;
        await mouse('mousePressed', p.x, p.y); await mouse('mouseReleased', p.x, p.y); await sleep(150); return true;
      };
      // one line across the pad, in fractions of its WIDTH
      const stroke = async (from, to) => {
        const b = await box();
        await mouse('mousePressed', b.x + from[0] * b.w, b.y + from[1] * b.w);
        for (let i = 1; i <= 4; i++) await mouse('mouseMoved', b.x + (from[0] + (to[0] - from[0]) * i / 4) * b.w, b.y + (from[1] + (to[1] - from[1]) * i / 4) * b.w);
        await mouse('mouseReleased', b.x + to[0] * b.w, b.y + to[1] * b.w);
        await sleep(200);
      };
      const inked = () => js(`(() => { const c = document.querySelector('canvas[data-sketch-page], canvas[data-drawing]'); if (!c || !c.width) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++; return n; })()`);
      const openPad = async () => { await goto('#/desk'); return (await press('.mc-plus')) && (await press('[data-sketch]')) && (await until(`document.querySelector('${CANVAS}')`, 'the drawing pad', 8000)); };
      await size(390, 844); await room('dark'); await reload(); await goto('#/desk'); await sleep(1200);
      await press('.mc-plus');
      const door = await js("(() => { const d = document.querySelector('[data-sketch]'); if (!d) return null; const b = d.getBoundingClientRect(); return { word: d.textContent.trim(), w: Math.round(b.width), h: Math.round(b.height) }; })()");
      const doorSign = await js("(() => { const e = document.querySelector('[data-sketch]'); return e ? { shown: e.innerText.trim(), name: e.getAttribute('aria-label') } : null; })()");
      // the sheet with its new button, at both widths
      problems.length = 0;
      if (door) { await look('22-add-sketch', '390x844', 'dark'); await size(360, 800); await look('22-add-sketch', '360x800'); await size(390, 844); }
      const crowded = problems.join(' ; ');
      if (door) await type('a few words');
      const gone = !!door && await js("!document.querySelector('[data-sketch]')");
      // PARKED 2026-12-04 (Fable, Dec 4, 8:32 pm: "Wall · List, Sketch, Add Photo (a camera), Add Card as its icon alone, Undo in Sketch"). The line as it stood, verbatim; live successor follows:
      // ok(NAMES.door, !!door && door.word === 'Sketch' && door.h >= 48 && door.w >= 48 && gone && !crowded, JSON.stringify({ door, gone, crowded }));
      ok(NAMES.door, !!door && doorSign?.shown === '' && doorSign.name === 'Sketch' && door.h >= 48 && door.w >= 48 && gone && !crowded, JSON.stringify({ door, doorSign, gone, crowded }));
      if (door) await press('[data-sheet-back]');
      if (door && await openPad()) {
        const bare = await js("(() => ({ bar: !!document.querySelector('.mc-bar'), back: !!document.querySelector('.mc-head .mc-back'), undo: document.querySelector('[data-undo]')?.textContent.trim(), undoOff: !!document.querySelector('[data-undo]')?.disabled, done: document.querySelector('[data-done]')?.textContent.trim(), name: document.querySelector('.mc-head .mc-h')?.textContent, sub: document.querySelector('.mc-head .mc-sub')?.textContent, scroll: getComputedStyle(document.querySelector('canvas[data-sketch-page]')).touchAction }))()");
        // PARKED 2026-12-04 (Fable, Dec 4, 8:32 pm: "Wall · List, Sketch, Add Photo (a camera), Add Card as its icon alone, Undo in Sketch"). The line as it stood, verbatim; live successor follows:
        // ok(NAMES.bare, !bare.bar && bare.back && bare.undo === 'Undo' && bare.undoOff && bare.done === 'Done' && bare.name === 'Sketch' && bare.sub === 'Journal' && bare.scroll === 'none', JSON.stringify(bare));
        const undoSign = await js("(() => { const e = document.querySelector('[data-undo]'); return e ? { shown: e.innerText.trim(), name: e.getAttribute('aria-label') } : null; })()");
        // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
        //> ok(NAMES.bare, !bare.bar && bare.back && undoSign?.shown === '' && undoSign.name === 'Undo' && bare.undoOff && bare.done === 'Done' && bare.name === 'Sketch' && bare.sub === 'Journal' && bare.scroll === 'none', JSON.stringify({ ...bare, undoSign }));
        ok(NAMES.bare, !bare.bar && bare.back && undoSign?.shown === '' && undoSign.name === 'Undo' && bare.undoOff && bare.done === 'Done' && bare.name === 'Sketch' && bare.sub === 'Shelf' && bare.scroll === 'none', JSON.stringify({ ...bare, undoSign }));
        problems.length = 0;
        const before = drawings().length;
        await stroke([0.1, 0.1], [0.9, 0.1]); await stroke([0.2, 0.3], [0.2, 0.8]);
        const q1 = await queued(); const painted = await inked();
        await signal(); await sleep(9500);
        ok(NAMES.held, q1.length === 1 && q1[0].text === '' && q1[0].strokes?.length === 2 && q1[0].to.kind === 'unfiled' && drawings().length === before && painted > 200, JSON.stringify({ queued: q1.length, strokes: q1[0]?.strokes?.length, sent: drawings().length - before, painted }));
        await look('20-sketch', '390x844', 'dark'); await room('light'); await look('20-sketch', '390x844', 'light'); await room('dark');
        ok(NAMES.fits, problems.length === 0, problems.join(' ; '));
        await press('[data-undo]'); await stroke([0.5, 0.5], [0.7, 0.9]); await press('[data-undo]'); await press('[data-done]');
        for (let i = 0; i < 60 && drawings().length === before; i++) await sleep(500);
        await sleep(1500); await signal(); await sleep(1500);
        const made = drawings().filter((r) => r.id.startsWith('n-') && r.strokes.length === 1);
        const pts = made[0]?.strokes[0].points ?? [];
        const measured = pts.length > 1 && Math.abs(pts[0].x - 0.1) < 0.01 && Math.abs(pts[0].y - 0.1) < 0.01 && Math.abs(pts.at(-1).x - 0.9) < 0.01;
        // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
        //> ok(NAMES.done, drawings().length === before + 1 && made.length === 1 && made[0].text === '' && made[0].origin === 'journal' && made[0].projectId === null && measured && (await queued()).length === 0, JSON.stringify({ added: drawings().length - before, first: pts[0], last: pts.at(-1), text: made[0]?.text }));
        ok(NAMES.done, drawings().length === before + 1 && made.length === 1 && made[0].text === '' && made[0].origin === 'loose' && made[0].projectId === null && measured && (await queued()).length === 0, JSON.stringify({ added: drawings().length - before, first: pts[0], last: pts.at(-1), text: made[0]?.text, origin: made[0]?.origin }));
        const count = drawings().length;
        await openPad(); await stroke([0.1, 0.1], [0.3, 0.3]); await press('[data-undo]'); await press('.mc-head .mc-back'); await sleep(2500);
        ok(NAMES.empty, (await queued()).length === 0 && drawings().length === count, JSON.stringify({ queued: (await queued()).length, added: drawings().length - count }));
        await openPad(); A.offline = true; await stroke([0.3, 0.2], [0.6, 0.6]); await press('[data-done]');
        const marked = await until("document.querySelector('[data-waiting] .mc-note-text')?.textContent === 'Sketch'", 'the waiting drawing', 8000);
        A.offline = false; await signal();
        for (let i = 0; i < 60 && drawings().length === count; i++) await sleep(500);
        ok(NAMES.wait, marked && drawings().length === count + 1, JSON.stringify({ marked, added: drawings().length - count }));
        if (made[0]) {
          await goto('#/desk');
          const listed = await until(`document.querySelector('[data-row="${made[0].id}"]')`, 'the drawing in Recent', 8000);
          await goto('#/doc/' + made[0].id + '/read');
          const shown = await until("document.querySelector('canvas[data-drawing]')", 'the drawing to read', 8000);
          await sleep(600);
          const seen = shown ? await inked() : 0;
          await look('21-sketch-read', '390x844', 'dark');
          ok(NAMES.seen, listed && shown && seen > 200, JSON.stringify({ listed, shown, seen }));
        } else ok(NAMES.seen, false, 'no drawing to open');
      } else {
        for (const k of ['bare', 'held', 'fits', 'done', 'empty', 'wait', 'seen']) ok(NAMES[k], false, 'there is no Sketch to open');
      }
      await goto('#/desk');
    }

    // ---- DRESS (Fable, Dec 1, 8:55 pm; Nick, Dec 3: follow my desk) -------------------------------------------------------------------------------------------------
    {
      const dressNow = () => js("document.documentElement.getAttribute('data-dress')");
      const bg = (sel) => js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); return e ? getComputedStyle(e).backgroundColor : null; })()`);
      const wears = (dress) => until(`document.documentElement.getAttribute('data-dress') === '${dress}'`, `the ${dress} dress`, 10000);
      // a fresh open: `key` is the phone's own theme key (or none), `account` the theme the account holds (or none)
      const openAs = async ({ key = null, account = null }) => {
        A.prefs = account ? { deskTheme: { id: account, at: stamp() } } : null;
        await js(key ? `localStorage.setItem('wrizo-theme', '${key}')` : "localStorage.removeItem('wrizo-theme')");
        await goto('#/desk'); await reload(); await until("document.querySelector('.mc-bar')", 'the companion'); await sleep(900);
      };
      // every piece of text on the screen against what is behind it
      const faint = () => js(`(() => {
        const lum = (c) => { const m = c.match(/[0-9.]+/g).map(Number); const f = (v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
        const behind = (e) => { for (; e; e = e.parentElement) { const b = getComputedStyle(e).backgroundColor; const p = b.match(/[0-9.]+/g); if (p && (p.length < 4 || Number(p[3]) > 0.5)) return b; } return getComputedStyle(document.body).backgroundColor; };
        const scope = document.querySelector('.mc-sheet') || document.querySelector('.mc-shell');
        const bad = [];
        for (const e of scope.querySelectorAll('*')) {
          const typed = (e.tagName === 'TEXTAREA' || e.tagName === 'INPUT');
          if (!typed && ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
          const r = e.getBoundingClientRect(); if (!r.width || !r.height || e.disabled) continue;
          const a = lum(getComputedStyle(e).color), b = lum(behind(e)); const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          if (ratio < 4.5) bad.push((e.getAttribute('class') || e.tagName) + ' ' + (e.textContent || '').trim().slice(0, 18) + ' ' + ratio.toFixed(2));
        }
        return bad;
      })()`);
      const sweep = async (label) => {
        const bad = [];
        const see = async (name) => { const f = await faint(); if (f.length) bad.push(name + ': ' + f.slice(0, 4).join(', ')); };
        await goto('#/desk'); await see('desk');
        await goto('#/library/docs'); await see('library');
        await goto('#/doc/part-1/read/part-1'); await see('read');
        await goto('#/doc/part-1/plan/part-1'); await see('plan');
        await goto('#/board/b-research/wall'); await see('board');
        await goto('#/write'); await see('write'); await goto('#/desk');
        await click('.mc-plus'); await see('add'); await click('[data-sheet-back]');
        return bad.length ? label + ' ' + bad.join(' ; ') : '';
      };
      const fontsLoaded = () => js("document.fonts.ready.then(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family).join('|'))");
      const family = (sel) => js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); return e ? getComputedStyle(e).fontFamily : ''; })()`);

      A.prefsPuts = 0;
      await room('dark'); await openAs({});
      ok('DRESS with no theme known the phone keeps the Machina dress', (await dressNow()) === 'machina' && (await bg('body')) === 'rgb(20, 24, 28)', `${await dressNow()} ${await bg('body')}`);

      const WANT = {
        // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable's phone brief, section 8: her words in each look's own face and size - Machina Source Sans 3 19, Flux Crimson Pro 21 - and Arbor's own words in EB Garamond). As it stood:
        //> plateau: { name: 'Arbor', ui: 'Alegreya Sans', prose: 'EB Garamond', dark: { room: 'rgb(18, 10, 6)', bar: 'rgb(36, 25, 18)', page: 'rgb(243, 237, 225)' }, light: { room: 'rgb(241, 234, 216)', bar: 'rgb(58, 67, 34)', page: 'rgb(243, 237, 225)' } },
        // SUCCESSOR (Fable, Jan 1, 2027: Nick's letters for Arbor's menus, Afacad Flux, are the phone's too; her own words stay in EB Garamond). The old line, verbatim:
        //> plateau: { name: 'Arbor', ui: 'EB Garamond', prose: 'EB Garamond', dark: { room: 'rgb(18, 10, 6)', bar: 'rgb(36, 25, 18)', page: 'rgb(243, 237, 225)' }, light: { room: 'rgb(241, 234, 216)', bar: 'rgb(58, 67, 34)', page: 'rgb(243, 237, 225)' } },
        plateau: { name: 'Arbor', ui: 'Arbor Sans', prose: 'EB Garamond', dark: { room: 'rgb(18, 10, 6)', bar: 'rgb(36, 25, 18)', page: 'rgb(243, 237, 225)' }, light: { room: 'rgb(241, 234, 216)', bar: 'rgb(58, 67, 34)', page: 'rgb(243, 237, 225)' } },
        // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable's phone brief, section 8: her words in each look's own face and size - Machina Source Sans 3 19, Flux Crimson Pro 21 - and Arbor's own words in EB Garamond). As it stood:
        //> flux: { name: 'Flux', ui: 'Chakra Petch', prose: 'Titillium Web', dark: { room: 'rgb(1, 8, 17)', bar: 'rgb(15, 25, 38)', page: 'rgb(12, 24, 38)' }, light: { room: 'rgb(1, 8, 17)', bar: 'rgb(15, 25, 38)', page: 'rgb(244, 247, 248)' } },
        flux: { name: 'Flux', ui: 'Chakra Petch', prose: 'Crimson Pro', dark: { room: 'rgb(1, 8, 17)', bar: 'rgb(15, 25, 38)', page: 'rgb(12, 24, 38)' }, light: { room: 'rgb(1, 8, 17)', bar: 'rgb(15, 25, 38)', page: 'rgb(244, 247, 248)' } },
      };
      for (const [id, want] of Object.entries(WANT)) {
        await openAs({ key: id });
        const colours = [], unread = [];
        for (const scheme of ['dark', 'light']) {
          await room(scheme); await goto('#/desk');
          const got = { room: await bg('body'), bar: await bg('.mc-bar') };
          await goto('#/doc/part-1/read/part-1'); got.page = await bg('.mc-page');
          for (const k of ['room', 'bar', 'page']) if (got[k] !== want[scheme][k]) colours.push(`${scheme} ${k} ${got[k]} (want ${want[scheme][k]})`);
          const bad = await sweep(scheme); if (bad) unread.push(bad);
        }
        await room('dark'); await goto('#/doc/part-1/read/part-1'); await sleep(500);
        const faces = [await family('.mc-shell'), await family('.mc-page')];
        const loaded = await fontsLoaded();
        ok(`DRESS ${want.name}: its own room, bars and page, in the phone's dark and light`, (await dressNow()) === id && colours.length === 0, colours.join(' ; ') || await dressNow());
        ok(`DRESS ${want.name}: its own faces, loaded from the app itself`, faces[0].includes(want.ui) && faces[1].includes(want.prose) && loaded.includes(want.ui) && loaded.includes(want.prose), JSON.stringify({ faces, loaded: loaded.slice(0, 300) }));
        ok(`DRESS ${want.name}: every word is 4.5 to 1 or better, dark and light`, unread.length === 0, unread.join(' || '));
        const fills = await js("(() => { const hex = (v) => { const h = v.trim().replace('#', ''); return 'rgb(' + [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(', ') + ')'; }; const root = getComputedStyle(document.documentElement).getPropertyValue('--mc-brass'); const bar = document.querySelector('.mc-bar') ? getComputedStyle(document.querySelector('.mc-bar')).getPropertyValue('--mc-brass') : root; const bad = [root, bar].map(hex); return [...document.querySelectorAll('.mc-shell *')].filter((e) => bad.includes(getComputedStyle(e).backgroundColor)).map((e) => String(e.className || e.tagName)); })()");
        ok(`DRESS ${want.name}: the colour that marks her choice is never a fill`, (await dressNow()) === id && fills.length === 0, JSON.stringify(fills.slice(0, 6)));
        problems.length = 0;
        await room('light'); await tour('390x844', `${want.name.toLowerCase()}-light`);
        await room('dark'); await tour('390x844', `${want.name.toLowerCase()}-dark`);
        ok(`DRESS ${want.name}: nothing sideways, targets 48px or more`, (await dressNow()) === id && problems.length === 0, problems.join(' ; '));
      }

      // FOLLOW: the account's theme wins over the phone's own key, and the key is left as it was
      await room('dark'); await openAs({ key: 'plateau', account: 'flux' });
      const followed = await wears('flux');
      const attrs = await js("[document.documentElement.getAttribute('data-theme'), localStorage.getItem('wrizo-theme')].join(' ')");
      ok("FOLLOW the phone wears the theme her account holds, words and colours, and leaves its own key alone", followed && attrs === 'flux plateau' && (await bg('body')) === 'rgb(1, 8, 17)', `${await dressNow()} ${attrs}`);
      A.prefs = { deskTheme: { id: 'machina', at: stamp() } };
      await signal();
      ok('FOLLOW she changes theme at the desk: the open companion follows', (await wears('machina')) && (await bg('body')) === 'rgb(20, 24, 28)', await dressNow());
      await openAs({ account: 'flux' }); await wears('flux');
      A.offline = true; await reload(); await until("document.querySelector('.mc-bar')", 'the companion with no signal'); await sleep(600);
      ok('FOLLOW with no signal it still wears her theme', (await dressNow()) === 'flux', await dressNow());
      A.offline = false; await signal();
      // the desk saves her theme to the account, and the phone then wears it
      A.prefs = null;
      await js("localStorage.setItem('wrizo-theme', 'flux')");
      await size(1280, 800); await open('/');
      for (let i = 0; i < 40 && A.prefs?.deskTheme?.id !== 'flux'; i++) await sleep(500);
      const saved = A.prefs?.deskTheme?.id ?? null;
      await js("localStorage.removeItem('wrizo-theme')");
      await size(390, 844); await open('/m/'); await until("document.querySelector('.mc-bar')", 'the companion');
      ok("FOLLOW the desk saves her theme to the account, and the phone wears it", saved === 'flux' && (await wears('flux')), `saved=${saved} worn=${await dressNow()}`);
      // another account on this phone never wears hers
      await openAs({ account: 'flux' }); await wears('flux');
      A.who = 'sample'; await openAs({});
      ok('FOLLOW another account on the same phone does not wear her theme', (await dressNow()) === 'machina', await dressNow());
      A.who = 'main'; await openAs({});
      // the phone only reads: counted around the phone's own screens (the desk's visit above is the desk's save)
      A.prefsPuts = 0; await openAs({ account: 'flux' }); await signal(); await sleep(2500);
      ok('FOLLOW the phone only reads the account preferences: it never writes them', (await dressNow()) === 'flux' && A.prefsPuts === 0, `worn=${await dressNow()} writes=${A.prefsPuts}`);
      await openAs({});
    }
    await goto('#/desk');

    // ---- the widths ----
    await size(1099, 800); await open('/m/');
    ok('WIDTH at 1099px /m/ is the companion', await until("location.pathname.startsWith('/m') && document.querySelector('.mc-bar')", 'companion at 1099'));
    writeFileSync(path.join(FRAMES, 'MOBILE-B-width-1099.jpg'), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 70 })).data, 'base64'));
    await size(1101, 800); await open('/m/');
    ok("WIDTH at 1101px /m/ hands her today's Wrizo", await until("!location.pathname.startsWith('/m') && !document.querySelector('.mc-bar') && document.querySelector('#root').children.length > 0", 'the desk at 1101'), await js('location.pathname'));

    // ---- sign-out wipes what waits ----
    await size(390, 844); await open('/m/');
    await until("document.querySelector('.mc-bar')", 'companion');
    A.offline = true;
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, 3:43 pm: the note keeps itself, no Send - leaving the note sends it). As it stood:
    //> await click('.mc-plus'); await type('written, never sent, then signed out'); await click('[data-send]');
    await click('.mc-plus'); await type('written, never sent, then signed out'); await click('[data-sheet-back]');
    await until("document.querySelector('[data-waiting]')", 'waiting before sign-out');
    const keysBefore = await waitingKeys();
    A.offline = false;
    await size(1280, 800); await open('/');
    // on a writing page the desk keeps Sign out in its corner menu; elsewhere it stands in the header
    const signOut = "[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Sign Out')";
    await until(`${signOut} || document.querySelector('[aria-label="Desk menu"]')`, 'the desk sign-out button or its menu');
    if (!(await js(`!!(${signOut})`))) await js(`document.querySelector('[aria-label="Desk menu"]').click()`);
    await until(signOut, 'the desk sign-out button');
    await js(`(${signOut}).click()`);
    ok('OUT a waiting note is gone after sign-out at the desk', await until("Object.keys(localStorage).every((k) => !k.startsWith('wrizo.mobile.'))", 'the wipe') && keysBefore.some((k) => k.startsWith('wrizo.mobile.waiting.')), JSON.stringify(await waitingKeys()));
    await size(390, 844); await open('/m/');
    ok('OUT signed out, the companion shows only Sign In', await until("document.querySelector('a.mc-btn') && !document.querySelector('.mc-bar')", 'the sign-in door'));
    writeFileSync(path.join(FRAMES, 'MOBILE-B-frame-18-signed-out.jpg'), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 82 })).data, 'base64'));
    // SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page). The original, verbatim:
    // ok('OUT nothing of it ever reached the account', cardsWithText('written, never sent, then signed out').length === 0);
    ok('OUT nothing of it ever reached the account, as a Page or a Card', landed('written, never sent, then signed out') === 0);

    // another account on the same phone: what waited under hers stays for her, never sent
    await js("localStorage.setItem('wrizo.mobile.waiting.main', JSON.stringify({ v: 1, notes: [{ id: 'n-left', text: 'hers, left behind', to: { kind: 'unfiled' }, madeAt: new Date().toISOString(), account: 'main' }] }))");
    A.who = 'sample';
    await reload(); await sleep(1500);
    // SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page). The original, verbatim:
    // ok("OUT another account signing in wipes what waited under hers, and never sends it", (await js("!localStorage.getItem('wrizo.mobile.waiting.main')")) && cardsWithText('hers, left behind').length === 0);
    // SUPERSEDED (TRUST, piece D; Fable, Dec 5, 6:36 pm: "the phone holds another account's waiting notes instead of deleting them"). The original, verbatim:
    // ok("OUT another account signing in wipes what waited under hers, and never sends it anywhere", (await js("!localStorage.getItem('wrizo.mobile.waiting.main')")) && landed('hers, left behind') === 0);
    ok("OUT another account signing in leaves what waited under hers, for her, and never sends it anywhere", (await js("(localStorage.getItem('wrizo.mobile.waiting.main') || '').includes('hers, left behind')")) && landed('hers, left behind') === 0);
  }, { targetUrl: url });
} catch (e) {
  ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e));
} finally {
  server.close();
}

// PARKED (HARNESS_PARKED=1): checks a later ruling retired, each quoted as it was; the condition reads the live successor's own verdict. The original lines stand, as comments, where the successors are.
const parkedChecks = [];
if (process.env.HARNESS_PARKED === '1') {
  const pok = (name, pass, detail = '') => parkedChecks.push({ name, pass: !!pass, detail });
  const green = (name) => checks.some((c) => c.name === name && c.pass);
  pok('PARKED (was "PLAN a written Part is ticked and named; a row with no Part says so", reading No Part yet) — SUPERSEDED (Fable, Nov 27, 9:55 am: the Part words follow the desk, and Arbor says Section); live successor: the same name', green('PLAN a written Part is ticked and named; a row with no Part says so'));
  pok('PARKED (was "PLUS the + has no word and has its spoken name", reading the text +) — SUPERSEDED (Fable, Nov 28: the test version draws the + as a sign); live successor: the same name', green('PLUS the + has no word and has its spoken name'));
  // SUPERSEDED (Nov 30, Nick's one set of words, nov30-review-plan.md section 2): the live successors were renamed with the new words; the three originals, verbatim:
  // pok('PARKED (was "KIND Desk: a Doc row says Doc, a Board row says Board") — SUPERSEDED (Fable, Nov 27, 2:55 pm: Arbor says Canvas; Nov 28: a row says kind and when); live successor: KIND Desk', green('KIND Desk: a Doc row says Doc and when, a Board row says Canvas and when'));
  // pok('PARKED (was "KIND Assets: cards and Boards say which they are") — SUPERSEDED (Fable, Nov 27, 2:55 pm: Arbor says Canvas); live successor: KIND Assets', green('KIND Assets: cards and Canvases say which they are'));
  // pok('PARKED (was "KIND the Mobile row says Board") — SUPERSEDED (Fable, Nov 27, 2:55 pm: Arbor says Canvas); live successor: KIND the Mobile row', green('KIND the Mobile row says Canvas'));
  pok('PARKED (was "KIND Desk: a Doc row says Doc, a Board row says Board") — SUPERSEDED (Fable, Nov 27, 2:55 pm: Arbor says Canvas; Nov 28: a row says kind and when); live successor: KIND Desk', green('KIND Desk: a Page row says Page and when, a Board row says Board and when'));
  pok('PARKED (was "KIND Assets: cards and Boards say which they are") — SUPERSEDED (Fable, Nov 27, 2:55 pm: Arbor says Canvas); live successor: KIND Sources', green('KIND Sources: cards and Boards say which they are'));
  pok('PARKED (was "KIND the Mobile row says Board") — SUPERSEDED (Fable, Nov 27, 2:55 pm: Arbor says Canvas); live successor: KIND the Mobile row', green('KIND the Mobile row says Board'));
  pok("PARKED (was \"TITLE a titled note lands as one Card: the title, then her words\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page); live successor: TITLE a titled note lands as one note: the title, then her words", green("TITLE a titled note lands as one note: the title, then her words"));
  pok("PARKED (was \"TITLE a title alone is a note\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page); live successor: TITLE a title alone is a note in Notes", green("TITLE a title alone is a note in Notes"));
  pok("PARKED (was \"TITLE with no title her words are stored as typed\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page); live successor: TITLE with no title her words are stored as typed, in Notes", green("TITLE with no title her words are stored as typed, in Notes"));
  pok("PARKED (was \"ASK a sent note downloads nothing of the whole account; the account is asked yes or no\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page); live successor: ASK a sent unfiled note downloads nothing of the whole account; the account is asked yes or no", green("ASK a sent unfiled note downloads nothing of the whole account; the account is asked yes or no"));
  pok("PARKED (was \"SENDTO from Desk it reads Mobile; she is never made to file first\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page); live successor: SENDTO from Desk it reads Notes; she is never made to file first", green("SENDTO from Desk it reads Notes; she is never made to file first"));
  pok("PARKED (was \"WAIT nothing reached the account\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page); live successor: WAIT nothing of it reached the account, as a Page or a Card", green("WAIT nothing of it reached the account, as a Page or a Card"));
  pok("PARKED (was \"WAIT it is on the account exactly once, on the Board named Mobile\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page); live successor: WAIT it is on the account exactly once, as a note with the note's own id", green("WAIT it is on the account exactly once, as a note with the note's own id"));
  pok("PARKED (was \"TWICE one note sent twice makes one Card\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page); live successor: TWICE one note sent twice makes one note", green("TWICE one note sent twice makes one note"));
  pok("PARKED (was \"MOBILE after she renames it, the next note makes a new Mobile Board\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page); live successor: MOBILE her old Mobile Board is left alone by unfiled notes, and no other is made", green("MOBILE her old Mobile Board is left alone by unfiled notes, and no other is made"));
  pok("PARKED (was \"LOOK dark: Machina's blue-black room and bars\" and the rest of LOOK, run with Arbor chosen) — SUPERSEDED (Fable, Dec 1, 8:55 pm: the Arbor and Flux dress; Nick, Dec 3: follow my desk); live successor: the same names, run with Machina chosen", green("LOOK dark: Machina's blue-black room and bars") && green('LOOK the light room: a light room between the same dark bars'));
  pok("PARKED (was \"OUT nothing of it ever reached the account\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page); live successor: OUT nothing of it ever reached the account, as a Page or a Card", green("OUT nothing of it ever reached the account, as a Page or a Card"));
  // PARKED (was, Dec 6: the record pointed at a line that piece D replaced): pok("PARKED (was \"OUT another account signing in wipes what waited under hers, and never sends it\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page); live successor: OUT another account signing in wipes what waited under hers, and never sends it anywhere", green("OUT another account signing in wipes what waited under hers, and never sends it anywhere"));
  pok("PARKED (was \"OUT another account signing in wipes what waited under hers, and never sends it\") — SUPERSEDED (Fable, Nov 30, 5:07 pm: an unfiled phone note is a new Journal Page); live successor: OUT another account signing in leaves what waited under hers, for her, and never sends it anywhere", green("OUT another account signing in leaves what waited under hers, for her, and never sends it anywhere"));
  pok("PARKED (was \"OUT another account signing in wipes what waited under hers, and never sends it anywhere\") — SUPERSEDED (TRUST piece D, Dec 6: what waited under one account stays on the device for her, and is never sent to another); live successor: OUT another account signing in leaves what waited under hers, for her, and never sends it anywhere", green("OUT another account signing in leaves what waited under hers, for her, and never sends it anywhere"));
  pok('PARKED (was "LOOK Add Card is in the bottom row, with a word and an icon") — SUPERSEDED (Fable, Dec 4, 8:32 pm: Add Card as its icon alone); live successor: LOOK Add Card is in the bottom row, its icon alone, named to a screen reader', green('LOOK Add Card is in the bottom row, its icon alone, named to a screen reader'));
}

const all = checks.concat(parkedChecks);
for (const c of all) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 1200)}]` : ''}`);
const passed = all.filter((c) => c.pass).length;
console.log(`FRAMES: ${FRAMES}`);
console.log(passed === all.length ? `\nMOBILE-SHELL VERIFY: PASS (${all.length} checks)` : `\nMOBILE-SHELL VERIFY: FAIL - ${all.length - passed}/${all.length} failed`);
process.exit(passed === all.length ? 0 : 1);
