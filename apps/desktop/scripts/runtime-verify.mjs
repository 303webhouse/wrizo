// Runtime UI verification harness (dependency-free — Node built-ins only).
//
// Why this exists: the W2 login gate (apiMe() -> LoginScreen in App.tsx) means
// the static `dist-web` bundle can't reach any screen without a running /auth
// server. To verify any UI ticket at runtime (J3, J4, J5, D-stream, future
// surfaces) we drive the REAL rendered bundle with a tiny auth/sync test-double
// so the production renderer mounts, then automate it over the Chrome DevTools
// Protocol using headless Edge/Chrome. No added dependencies — uses only
// node:http, node:child_process, global WebSocket (Node 22+), and a Chromium
// browser already installed on the machine. Stays inside the §8 allowlist.
//
// Usage as a library (per-ticket verification script):
//
//   import { withHarness } from './runtime-verify.mjs';
//   const results = await withHarness(async (app) => {
//     await app.freshSprint();                 // clean storage -> authed launcher -> scratch sprint
//     await app.setText('Hello world.');       // React-safe textarea input
//     await app.click('Finish');               // click a button/link by visible text
//     const entries = await app.localJSON('writer-studio-journal-entries');
//     return entries;
//   });
//
// Run the built-in self-test (proves the harness end-to-end):
//
//   pnpm --filter @writer-studio/desktop build:web
//   node apps/desktop/scripts/runtime-verify.mjs --selftest
//
// The auth/sync double returns an empty sync pull, so it never mutates the
// records the app writes locally — what you read back is the app's own state.

import http from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync, rmSync } from 'node:fs';
// ITEM 99 — the canonical dead-owner sweep. Imported here as well as in
// run-suite.mjs because EVERY browser this repo launches comes through
// withHarness below: the probe, selftest-quiescence, and any harness a lane
// runs directly all inherit the reaper from this one call, without each entry
// point having to remember it.
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DIST = path.resolve(HERE, '..', 'dist-web');

// RESUME ON OPEN: this double answers /auth/me with a test user, so EVERY harness boot is a signed-in cold boot at `#/`
// - and the app now lands a signed-in writer on their last place instead of the front door. The ~120 harnesses that
// start at the front door (goto('/') + .wz-arrival) would all be carried away. So the double serves index.html with the
// landing switched OFF (window.__wrizoNoLanding, read by components/LandingGate.tsx) unless WS_LANDING=1, which only
// scripts/harness/resume-on-open.mjs sets. Served in the HTML itself, not injected after launch, so even the very first
// document is covered; a localStorage.clear() in a harness cannot undo it.
// (exported for nomad-old-look-unit.mjs)
export const oldLookNames = () => readFileSync(path.join(HERE, 'harness', 'nomad-old-look.txt'), 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
export const readsOldLook = (script) => !!script && oldLookNames().includes(path.basename(script));

function noLandingIndex(body) {
  // BIG PROJECTS 1a: the same for the Top Drawer bootstrap (window.__wrizoNoBootstrap, read by components/PlaceBootstrap.tsx) - ~150 harnesses seed their own accounts and
  // must not be handed a Drawer. WS_PLACE=1 (scripts/harness/big-projects-1a.mjs) leaves it on.
  let flags = '';
  if (process.env.WS_LANDING !== '1') flags += 'window.__wrizoNoLanding=true;';
  if (process.env.WS_PLACE !== '1') flags += 'window.__wrizoNoBootstrap=true;';
  // W1 (the Walk, board kinds, Show as): the Journal is a BOOK and opens in Flip; ~15 older harnesses reach its board by the canvas (pins, empty points, cards), which is its third view, Open. They get Open as the Book's home
  // (window.__wrizoBookHome, read by store/boardKind.ts homeViewOf) unless WS_KEEP_BOOK=1 - the W1 harnesses (guided-w1-part2.mjs), which test Flip and Thumbnails themselves.
  if (process.env.WS_KEEP_BOOK !== '1') flags += "window.__wrizoBookHome='open';";
  // THE SWITCH-OVER (Fable, Nov 20, 6:00 pm): the reorg is on by default in Machina. A harness file that does not ask for it keeps the Machina it
  // was written against: window.__wrizoReorgOff (read by src/reorg/flag.ts) unless WS_REORG=1. A file that asks with ?reorg=1 in its URL still
  // gets it (the URL wins), and ?reorg=0 is off either way. Read per request, so a file may flip WS_REORG between loads (reorg-switchover.mjs).
  if (process.env.WS_REORG !== '1') flags += 'window.__wrizoReorgOff=true;';
  // THE FLOURISH DEFAULT (Nick, Nov 26: each theme's flourish is on until she turns it off): a file that does not ask keeps the style-decided lane it was written
  // against (window.__wrizoFlourishPin, read by src/store/flourish.ts) unless WS_FLOURISH=1 (scripts/harness/flourish-notice.mjs).
  if (process.env.WS_FLOURISH !== '1') flags += 'window.__wrizoFlourishPin=true;';
  // Fugue, the fifth theme (Dec 31), is open on every device; here it is held shut (store/fugueGate.ts) unless a check says localStorage 'wrizo-fugue' = '1': the older checks count the tiles that stood before it.
  // WS_FUGUE=1 lifts the pin: the app as a writer meets it.
  if (process.env.WS_FUGUE !== '1') flags += 'window.__wrizoFuguePin=true;';
  // THE RAIL THAT GROWS (MOBILE-B, Dec 25): a new writer's rail holds only the places with something in them. A file that does not ask keeps the whole rail it was
  // written against (window.__wrizoRailFull, read by src/reorg/railGrows.ts) unless WS_RAIL_GROWS=1 (scripts/harness/rail-grows-dec25.mjs).
  if (process.env.WS_RAIL_GROWS !== '1') flags += 'window.__wrizoRailFull=true;';
  // CURLY QUOTES (Nick's yes, Dec 26): a file that does not ask keeps her marks as it types them (window.__wrizoStraightPin, read by src/store/curly.ts) unless WS_CURLY=1.
  if (process.env.WS_CURLY !== '1') flags += 'window.__wrizoStraightPin=true;';
  // PIECE O (MOBILE-B, Dec 25): Settings keeps the account behind one row, closed. A file that does not ask finds it open, as the rows were written against
  // (window.__wrizoAccountOpen, read by components/cascade/SettingsPanel.tsx) unless WS_ACCOUNT_FOLD=1.
  if (process.env.WS_ACCOUNT_FOLD !== '1') flags += 'window.__wrizoAccountOpen=true;';
  // NOMAD'S OLD LOOK (Fable, Dec 25, 9:09 am: "by a list"): the checks named in harness/nomad-old-look.txt, and only those, open Nomad as it was before the land was drawn again (window.__wrizoLand, read by
  // src/nomad/newLand.ts; ?land= in an address wins). nomad-old-look-unit.mjs
  if (readsOldLook(process.argv[1])) flags += "window.__wrizoLand='0';";
  // THE FIRST-TIME INTAKE IS ON FOR EVERYONE (FIX, Dec 16; src/store/intakeGate.ts). A file written for the door without it (the sign-up panel from the front, the first-run gate on a Page, a phone's two doors) sets
  // WS_INTAKE=0 and its device holds the way back (wrizo-intake = 0) on every load, after a localStorage.clear() too. Unset = the app as it ships (intake-on-dec16.mjs, intake*.mjs).
  if (process.env.WS_INTAKE === '0') flags += "try{localStorage.setItem('wrizo-intake','0')}catch(e){}";
  if (!flags) return body;
  return Buffer.from(String(body).replace('<head>', `<head><script>${flags}</script>`));
}

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon',
};

// Common Chromium locations per platform; first existing one wins. Override
// with the CLAUDE_VERIFY_BROWSER env var (absolute path to an executable).
const BROWSER_CANDIDATES = {
  win32: [
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  ],
  darwin: [
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ],
  linux: [
    '/usr/bin/microsoft-edge', '/usr/bin/google-chrome',
    '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ],
};

function findBrowser() {
  if (process.env.CLAUDE_VERIFY_BROWSER && existsSync(process.env.CLAUDE_VERIFY_BROWSER)) {
    return process.env.CLAUDE_VERIFY_BROWSER;
  }
  for (const p of BROWSER_CANDIDATES[process.platform] || []) {
    if (existsSync(p)) return p;
  }
  throw new Error(
    'No Chromium browser found. Install Edge or Chrome, or set CLAUDE_VERIFY_BROWSER to its path.',
  );
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// --- static server + auth/sync test-double --------------------------------
const STORE_SHIM = `(() => {
  if (window.__wzMirror || typeof Storage === 'undefined') return;
  // a page with no store of its own (a data: page, a sandboxed frame) throws when it is asked for one, and Object.keys asked it for every object: flux3-layer's counter died there at its first frame (Fable, Dec 24)
  const small = () => { try { return window.localStorage; } catch (e) { return undefined; } };
  const KEYS = ['writer-studio-projects', 'writer-studio-story-plans', 'writer-studio-sessions', 'writer-studio-drafts', 'writer-studio-journal-entries', 'writer-studio-drawers'];
  const get = Storage.prototype.getItem, clear = Storage.prototype.clear;
  window.__wzMirror = { ready: false };
  window.__wzRawGet = (k) => get.call(window.localStorage, k);
  // the CHECKS are answered; a read of the six keys from the app's own files gets the true answer and fails the file (Fable, 8:32: a shim that answers the app too hides an app that still reads them)
  Storage.prototype.getItem = function (k) { const m = window.__wzMirror; if (m.ready && this === window.localStorage && KEYS.indexOf(k) >= 0) { if (String(new Error().stack).indexOf('/assets/') >= 0) { console.error('WZ-APP-READ-OLD-KEY ' + k); return get.call(this, k); } return m[k] === undefined ? null : m[k]; } return get.call(this, k); };
  // and a check that LISTS what the device holds (Object.keys, entries or values of localStorage; its length and key(i)) finds the six where they stood; the app's own files get the true list (Fable, Dec 24: nine checks looked for her words that way and found none)
  const more = (o) => { const m = window.__wzMirror; if (o !== small() || !m.ready || String(new Error().stack).indexOf('/assets/') >= 0) return []; return KEYS.filter((k) => m[k] !== undefined && get.call(o, k) === null); };
  const listed = Object.keys; window.__wzRawKeys = () => listed(window.localStorage);   // what the small store truly holds, for a check that asks that
  for (const how of ['keys', 'entries', 'values']) { const own = Object[how]; Object[how] = function (o) { const out = own.call(Object, o); if (o !== small()) return out; for (const k of more(o)) { const v = window.__wzMirror[k]; out.push(how === 'keys' ? k : how === 'entries' ? [k, v] : v); } return out; }; }
  const count = Object.getOwnPropertyDescriptor(Storage.prototype, 'length'), nth = Storage.prototype.key;
  Object.defineProperty(Storage.prototype, 'length', { configurable: true, enumerable: count.enumerable, get() { return count.get.call(this) + more(this).length; } });
  Storage.prototype.key = function (i) { const n = count.get.call(this); return i < n ? nth.call(this, i) : more(this)[i - n] ?? null; };
  Storage.prototype.clear = function () { if (this === window.localStorage) { window.__wzMirror.ready = false; try { indexedDB.deleteDatabase('wrizo-store-v1'); } catch (e) { /* none */ } } return clear.call(this); };
  // a check that FORGETS the account by hand (a device that never signed in) forgets it in the database too: the app keeps the owner and the cursor with the rows and puts them back at a start (Fable, Dec 24). The app's own calls pass untouched.
  const rm = Storage.prototype.removeItem, FORGET = { 'wz.owner': 'owner', 'writer-studio-last-sync': 'lastSync' };
  Storage.prototype.removeItem = function (k) { if (this === window.localStorage && FORGET[k] && String(new Error().stack).indexOf('/assets/') < 0) window.__wzForgot = (window.__wzForgot || Promise.resolve()).then(() => new Promise((done) => { const o = indexedDB.open('wrizo-store-v1'); o.onerror = done; o.onsuccess = () => { const db = o.result; if (!db.objectStoreNames.contains('device')) { db.close(); done(); return; } const tx = db.transaction('device', 'readwrite'), s = tx.objectStore('device'), g = s.get('device'); g.onsuccess = () => { if (g.result) { delete g.result[FORGET[k]]; s.put(g.result); } }; tx.oncomplete = tx.onerror = () => { db.close(); done(); }; }; })); return rm.call(this, k); };
})();`;

function startServer(dist, port = 0) {
  const sendJson = (res, obj) => {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(obj));
  };
  // Capture what the client pushes, so tests can assert sync behaviour (e.g. the
  // journal-resync backfill re-pushing pre-existing entries). The pull now mirrors
  // the post-D2 server shape — it always carries a `journalEntries` key — which is
  // the signal the backfill triggers on.
  const pushedJournalIds = new Set();
  let syncCount = 0;
  // TU2 S6 — the tutor-chat double's own controllable behavior, added
  // alongside TU1's original always-unconfigured double (TU1 S6). Defaults
  // to `{}` (every field falsy) so every PRE-EXISTING harness file's own
  // `/api/tutor/chat` expectation (TU1's own "unconfigured" shape) is
  // byte-identical to before this addition — a file that never POSTs to
  // `/api/_tutor_mode` sees EXACTLY the old behavior. tu2.mjs is the one
  // caller that sets this, to genuinely simulate a successful reply (with
  // real usage/model fields, for the S5 session-meter checks) and a
  // genuinely failed call (an HTTP error, not merely "never call send" —
  // the brief's own "genuinely simulated failure" instruction for the
  // cursor-advance-only-on-success proof) without any real network/model
  // dependency, matching this whole harness's own dependency-free,
  // offline discipline.
  let tutorMode = {};
  let lastTutorChatBody = null;
  // ITEM 84 (the deck phase) — a REQUEST COUNTER for the Tutor's one route.
  // `lastTutorChatBody` above can prove what a send CARRIED; it cannot prove
  // that nothing was sent, because a body that was never posted and a body
  // posted before the window of interest look identical from here. The deck
  // phase's whole obligation is the negative claim — pressing a Free Write
  // preset puts NOTHING on any wire — so it needs a count it can read before
  // and after the press. Purely additive: every existing reader of
  // `/api/_state` sees exactly the fields it saw before.
  let tutorChatCount = 0;
  // ITEM 89 — the sync double's own controllable behavior, added on the exact
  // precedent of `tutorMode` above and defaulting the same way: `{}` (every
  // field falsy), so a file that never POSTs to `/api/_sync_mode` sees EXACTLY
  // the pre-existing always-succeeds double. Only item89.mjs sets it.
  //
  // Why a SERVER-side switch when a harness can already monkey-patch
  // `window.fetch`: a fetch trap dies with the page, so it cannot express the
  // one state item 89 is about — a device that is still unreachable AFTER a
  // reload. That is not a corner case, it is the defect's whole habitat (close
  // the laptop on a plane, open it at the gate). Trapping page-side also tests
  // a stand-in for a failed request instead of a failed request; this returns a
  // real 503, so the client takes its own genuine catch/backoff branch.
  let syncMode = {};
  // TUTOR item 7 step 1: the notes double's table, its call log, its armed failure and its id counter (see the /api/tutor/notes routes below)
  const notesTable = []; const notesCalls = []; let notesFail = false; let notesSeq = 0;
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    // Auth/sync double: let the real renderer past the W2 login gate. Empty
    // sync pull = no-op, so it never touches records the app writes locally.
    // The real server answers { open } here (item 224, round 2: sign-up is by invite code). Before
    // this route existed the catch-all below answered the USER object, which the client reads as
    // `open !== true` — sign-up "closed", so the account form never rendered and any LIVE walk that
    // reaches "Create an account" timed out waiting for its fields. The double must answer the contract.
    if (p === '/auth/signup-status') {
      return sendJson(res, { open: true });
    }
    if (p === '/auth/me' || p.startsWith('/auth/')) {
      // WS_ANON=1 → /auth/me is unauthorized (HB1 — drives Arrival's anon
      // path: Write still works local-first, Open reaches the sign-in
      // screen); /auth/login + /auth/register still succeed so the account
      // flow can finish.
      if (process.env.WS_ANON === '1' && p === '/auth/me') {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'unauthorized' }));
      }
      return sendJson(res, { id: 'test-user', email: 'tester@example.com', name: 'Tester' });
    }
    // TUTOR item 7 step 1 - the Tutor's notes on file. This double keeps the notes in memory and answers the REAL server's contract (apps/server/src/tutorNotes.ts: GET/POST
    // /api/tutor/notes, PATCH/DELETE /api/tutor/notes/:id, DELETE /api/tutor/notes) just far enough for the screen: it proves the CLIENT's half. The server's own rules (only on her
    // yes, scoped by writer, a wipe that truly deletes) are proven by tutor-notes.mjs against the real routes. Introspection: GET /api/_notes_state -> { notes, calls }; POST
    // /api/_notes_mode { fail?: boolean, seed?: [{ kind, text, source }], reset?: true } arms a real 503 on every notes call, seeds rows, or clears the table and the call log.
    if (p === '/api/_notes_state') {
      return sendJson(res, { notes: notesTable, calls: notesCalls });
    }
    if (p === '/api/_notes_mode' && req.method === 'POST') {
      let body = '';
      req.on('data', (c) => { body += c; });
      req.on('end', () => {
        let m = {};
        try { m = JSON.parse(body || '{}') || {}; } catch { m = {}; }
        notesFail = !!m.fail;
        if (m.reset) { notesTable.length = 0; notesCalls.length = 0; }
        for (const n of m.seed || []) notesTable.push({ id: `00000000-0000-4000-8000-${String(++notesSeq).padStart(12, '0')}`, kind: n.kind, text: n.text, source: n.source || 'own', createdAt: new Date(1700000000000 + notesSeq * 1000).toISOString(), updatedAt: new Date(1700000000000 + notesSeq * 1000).toISOString() });
        sendJson(res, { ok: true, count: notesTable.length });
      });
      return;
    }
    if (p === '/api/tutor/notes' || p.startsWith('/api/tutor/notes/')) {
      const id = p.startsWith('/api/tutor/notes/') ? p.slice('/api/tutor/notes/'.length) : null;
      let body = '';
      req.on('data', (c) => { body += c; });
      req.on('end', () => {
        let b = null;
        try { b = body ? JSON.parse(body) : null; } catch { b = null; }
        notesCalls.push({ method: req.method, path: p, body: b });
        if (notesFail) { res.writeHead(503, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ error: 'harness: notes unavailable' })); }
        const stamp = () => new Date(1700000000000 + (++notesSeq) * 1000).toISOString();
        if (!id && req.method === 'GET') return sendJson(res, { notes: notesTable.map((n) => ({ ...n })) });
        if (!id && req.method === 'POST') {
          if (!b || !['tendency', 'interest', 'blocker', 'goal'].includes(b.kind) || typeof b.text !== 'string' || !b.text.trim() || !['proposed', 'interview', 'own'].includes(b.source)) { res.writeHead(400, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ error: 'bad request' })); }
          const note = { id: `00000000-0000-4000-8000-${String(++notesSeq).padStart(12, '0')}`, kind: b.kind, text: b.text.trim(), source: b.source, createdAt: stamp(), updatedAt: stamp() };
          notesTable.push(note);
          res.writeHead(201, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ note }));
        }
        if (!id && req.method === 'DELETE') { const n = notesTable.length; notesTable.length = 0; return sendJson(res, { deleted: n }); }
        const i = notesTable.findIndex((n) => n.id === id);
        if (i < 0) { res.writeHead(404, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ error: 'not found' })); }
        if (req.method === 'PATCH') {
          if (b && typeof b.text === 'string' && b.text.trim()) notesTable[i].text = b.text.trim();
          if (b && ['tendency', 'interest', 'blocker', 'goal'].includes(b.kind)) notesTable[i].kind = b.kind;
          notesTable[i].updatedAt = stamp();
          return sendJson(res, { note: { ...notesTable[i] } });
        }
        if (req.method === 'DELETE') { notesTable.splice(i, 1); return sendJson(res, { deleted: 1 }); }
        res.writeHead(405, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ error: 'method' }));
      });
      return;
    }
    // Test introspection: what the client has pushed + how many syncs ran.
    if (p === '/api/_state') {
      return sendJson(res, { pushedJournalIds: [...pushedJournalIds], syncCount, lastTutorChatBody, tutorChatCount });
    }
    // TU2 S6 — arm/disarm the tutor-chat double's next response(s). Body
    // shape: `{ configured?, fail?, reply?, usage?: {inputTokens,
    // outputTokens}, model? }`. Posting `{}` restores the TU1-original
    // always-unconfigured default. `fail: true` makes the NEXT (and every
    // subsequent, until re-armed) `/api/tutor/chat` call respond 500 — a
    // real HTTP-layer failure, so the client's own `apiTutorChat` genuinely
    // takes its `!res.ok` branch, not a stand-in for one.
    if (p === '/api/_tutor_mode' && req.method === 'POST') {
      let body = '';
      req.on('data', (c) => { body += c; });
      req.on('end', () => {
        try { tutorMode = JSON.parse(body || '{}'); } catch { tutorMode = {}; }
        sendJson(res, { ok: true });
      });
      return;
    }
    // TU1 — the Tutor's one route. This test double mirrors the REAL
    // server's own "no TUTOR_API_KEY configured" response shape exactly
    // (`{ configured: false }`, 200 JSON) — the truthful state of this
    // sandboxed test environment (no real Anthropic key exists here), so
    // tu1.mjs can verify the actual "offline or unconfigured" panel copy
    // end-to-end rather than only by code inspection. It does NOT proxy to
    // a real model (no key to proxy with, and this double must stay
    // dependency-free/offline like every other route here).
    // TU2 S6 — `lastTutorChatBody` captures exactly what the client posted
    // (messages + the optional `delta`), read back via `/api/_state` so
    // tu2.mjs can assert on the wire body itself (cap tail-bias, the
    // honesty header line, "no delta key at all when there's nothing new")
    // rather than only on rendered UI — the SAME "prove the wire body,
    // don't just trust the UI" discipline TU1's own review already applied
    // to the disclosure's truthfulness.
    if (p === '/api/tutor/chat') {
      let body = '';
      req.on('data', (c) => { body += c; });
      req.on('end', () => {
        try { lastTutorChatBody = JSON.parse(body || '{}'); } catch { lastTutorChatBody = null; }
        tutorChatCount += 1; // ITEM 84 — counted the moment the body lands, before any branch below can shape the response
        if (tutorMode.fail) {
          res.writeHead(500, { 'content-type': 'application/json' });
          return res.end(JSON.stringify({ error: 'TU2 S6 simulated failure' }));
        }
        if (!tutorMode.configured) return sendJson(res, { configured: false });
        return sendJson(res, {
          configured: true,
          reply: tutorMode.reply ?? 'A stubbed reply.',
          usage: tutorMode.usage ?? { inputTokens: 100, outputTokens: 40 },
          model: tutorMode.model ?? 'deepseek-v4-flash',
        });
      });
      return;
    }
    // ITEM 89 — arm/disarm the sync double. Body: `{ fail?: boolean }`.
    // `{ fail: true }` makes every subsequent `/api/sync` answer 503 until
    // re-armed; `{}` restores the always-succeeds default.
    if (p === '/api/_sync_mode' && req.method === 'POST') {
      let body = '';
      req.on('data', (c) => { body += c; });
      req.on('end', () => {
        try { syncMode = JSON.parse(body || '{}') || {}; } catch { syncMode = {}; }
        sendJson(res, { ok: true, syncMode });
      });
      return;
    }
    if (p === '/api/sync') {
      let body = '';
      req.on('data', (c) => { body += c; });
      req.on('end', () => {
        // Armed failure: a real HTTP error, so the client's own catch/backoff
        // branch runs and NOTHING is recorded as pushed.
        if (syncMode.fail) {
          res.writeHead(503, { 'content-type': 'application/json' });
          return res.end(JSON.stringify({ error: 'harness: sync unavailable' }));
        }
        syncCount += 1;
        try {
          const je = JSON.parse(body || '{}')?.push?.journalEntries;
          if (Array.isArray(je)) for (const e of je) if (e?.id) pushedJournalIds.add(e.id);
        } catch {}
        // Empty arrays = no-op pull, but the `journalEntries` KEY mirrors the new
        // server (the resync backfill triggers on its presence).
        //
        // ITEM 97 — `syncMode.pull` lets a scenario serve a REAL pull payload,
        // on the same arm/disarm precedent as `fail` above and defaulting to the
        // pre-existing empty pull when unset. Needed because the only path that
        // reaches getOrCreatePlanBoard's absent-board branch is a REMOTE
        // tombstone: the local trash path never gets there, since
        // softDeleteEntry already unpairs (BM1 S2). Without this the branch
        // could only be reviewed, not exercised.
        const pull = syncMode.pull && typeof syncMode.pull === 'object'
          ? syncMode.pull
          : { journalEntries: [] };
        sendJson(res, { serverTime: new Date(0).toISOString(), pull });
      });
      return;
    }
    const rel = p === '/' || p === '' ? '/index.html' : p;
    const file = path.join(dist, rel);
    if (file.startsWith(dist) && existsSync(file) && !file.endsWith(path.sep)) {
      const body = path.basename(file) === 'index.html' ? noLandingIndex(await readFile(file)) : await readFile(file);
      res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
      return res.end(body);
    }
    // SPA fallback (hash routing rarely needs it, but harmless).
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end(noLandingIndex(await readFile(path.join(dist, 'index.html'))));
  });
  return new Promise((resolve) => {
    server.listen(port, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

// --- browser process + DevTools endpoint ----------------------------------
function killBrowser(proc, udd) {
  // Headless Edge/Chrome reparents its renderer/gpu/utility processes, so
  // taskkill on the spawn pid alone leaves zombies. Kill the spawn tree AND any
  // browser process sharing our unique --user-data-dir (matched by basename, so
  // the user's own browser is never touched).
  const tag = path.basename(udd);
  try {
    if (process.platform === 'win32') {
      try { execFileSync('taskkill', ['/pid', String(proc.pid), '/t', '/f'], { stdio: 'ignore' }); } catch {}
      try {
        execFileSync('powershell.exe', ['-NoProfile', '-Command',
          `Get-CimInstance Win32_Process -Filter "Name='msedge.exe' or Name='chrome.exe'" | ` +
          `Where-Object { $_.CommandLine -like '*${tag}*' } | ` +
          `ForEach-Object { try { Stop-Process -Id $_.ProcessId -Force -ErrorAction Stop } catch {} }`,
        ], { stdio: 'ignore' });
      } catch {}
    } else if (proc && !proc.killed) {
      proc.kill('SIGKILL');
    }
  } catch {
    // best-effort teardown
  }
}

async function removeDir(dir) {
  for (let i = 0; i < 5; i++) {
    try { rmSync(dir, { recursive: true, force: true }); return; } catch {}
    await sleep(150);
  }
}

// ITEM 109 — HEADFUL, OPT-IN. The charter's sharpest instance asks for
// `#/page/new` driven "in a REAL (headful) browser the way a writer does", so the
// capability has to exist rather than be argued about. It is OPT-IN (`headful:
// true`, or WS_HEADFUL=1) and never the default: a suite of 69 files that threw a
// visible window onto the desk every run would be unusable, and a headful launch
// needs a display, which a CI box may not have. What the default DOES keep is the
// property that actually catches this crash class — a genuine cold document load
// at the URL — which item109.mjs measures rather than assumes.
function launchBrowser(browser, udd, url, { headful = process.env.WS_HEADFUL === '1' } = {}) {
  const proc = spawn(browser, [
    ...(headful ? [] : ['--headless=new']),
    '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    // PEOPLE IN 3D (INK, Dec 24): a check that draws in 3D asks for Chrome's software renderer (there is no GPU on a hosted runner); no other check is changed
    ...(process.env.WS_WEBGL === '1' ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] : []),
    '--disable-extensions', '--disable-background-networking',
    // GitHub-hosted Linux runners (WS_CI_RUNNER=1, set only by .github/workflows/harness.yml): the sandbox needs user namespaces the runner image denies, and /dev/shm is small. Never on the box.
    ...(process.env.WS_CI_RUNNER === '1' && process.platform === 'linux' ? ['--no-sandbox', '--disable-dev-shm-usage'] : []),
    `--user-data-dir=${udd}`, '--remote-debugging-port=0', url,
  ], { stdio: 'ignore' });
  return proc;
}

async function readCdpPort(udd) {
  const portFile = path.join(udd, 'DevToolsActivePort');
  for (let i = 0; i < 100; i++) {
    if (existsSync(portFile)) {
      const first = readFileSync(portFile, 'utf8').split('\n')[0].trim();
      if (first) return Number(first);
    }
    await sleep(100);
  }
  throw new Error('Browser never wrote DevToolsActivePort');
}

async function pageWsUrl(cdpPort) {
  for (let i = 0; i < 100; i++) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${cdpPort}/json`)).json();
      const page = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(100);
  }
  throw new Error('CDP page target never appeared');
}

// --- minimal CDP client ----------------------------------------------------
function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  const pending = new Map();
  const evWaiters = [];
  const taps = new Set();   // TYPING-LATENCY: persistent listeners (the one-shot waiters below resolve once and are gone)
  let msgId = 0;
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m);
      pending.delete(m.id);
      return;
    }
    if (m.method) {
      for (const t of taps) { try { t(m.method, m.params); } catch {} }
      for (let i = evWaiters.length - 1; i >= 0; i--) {
        if (evWaiters[i].method === m.method) {
          evWaiters[i].resolve(m.params);
          evWaiters.splice(i, 1);
        }
      }
    }
  };
  const ready = new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  const cdp = (method, params = {}) => {
    const id = ++msgId;
    return new Promise((resolve, reject) => {
      pending.set(id, (m) => (m.error ? reject(new Error(method + ': ' + JSON.stringify(m.error))) : resolve(m.result)));
      ws.send(JSON.stringify({ id, method, params }));
    });
  };
  const waitEvent = (method, timeout = 8000) =>
    new Promise((resolve) => {
      const w = { method, resolve };
      evWaiters.push(w);
      setTimeout(() => {
        const i = evWaiters.indexOf(w);
        if (i >= 0) { evWaiters.splice(i, 1); resolve(null); }
      }, timeout);
    });
  const tap = (fn) => { taps.add(fn); return () => taps.delete(fn); };
  return { ws, ready, cdp, waitEvent, tap };
}

// Page-side helpers injected into every fresh document.
const PAGE_HELPERS = `
window.__diag = () => ({
  href: location.href,
  buttons: [...document.querySelectorAll('button, a, [role=button]')].map(b => b.textContent.trim()).filter(Boolean),
  body: (document.body ? document.body.innerText : '').slice(0, 300),
});
window.__click = (label) => {
  const els = [...document.querySelectorAll('button, a, [role=button]')];
  const el = els.find(x => x.textContent.trim() === label) || els.find(x => x.textContent.includes(label));
  if (!el) throw new Error('clickable not found: ' + label + ' :: have [' + els.map(x => x.textContent.trim()).filter(Boolean).join(' | ') + ']');
  el.click();
  return true;
};
window.__setText = (text, sel) => {
  const el = document.querySelector(sel || 'textarea');
  if (!el) throw new Error('element not found: ' + (sel || 'textarea') + '; diag=' + JSON.stringify(window.__diag()));
  const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, text);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  return el.value;
};
`;

// --- the harness facade given to scenario code ----------------------------
// THE ARBOR REDESIGN IS ON BY DEFAULT (Nick, Nov 15). FABLE RULED (Nov 15, 10:40 pm): "In the harness, a fresh profile pins today's Arbor (?arbor2=0)
// for any file that doesn't ask for the redesign, so the 69 keep testing what they were written for." So when no query is named, the driver opens
// '/?arbor2=0' (today's Arbor; every other theme is unaffected by it). A file ASKS for the redesign with WS_ARBOR2=default (the product's own default,
// no query), or names its own query with WS_URL_SEARCH, which wins; a file that navigates with its own URL (history.replaceState, Page.navigate) is
// unaffected. The opt-in's own declaration, below, stays as it was (url-search-optin-unit.mjs U0/U1b anchor on it; U2b reads this pin).
if (!process.env.WS_URL_SEARCH && process.env.WS_ARBOR2 !== 'default') process.env.WS_URL_SEARCH = '?arbor2=0';

// MACHINA'S LOOK IS ON BY DEFAULT (Fable, Nov 19: "Machina's look SHIPS this weekend"; src/machina2/flag.ts). Arbor's pin above, extended to Machina (ARBOR's
// proposal on machina/look, for Fable): a fresh profile pins today's Machina (?machina2=0) for any file that doesn't ask for the look, so the files written for
// today's Machina keep testing what they were written for. A file ASKS for the look with WS_MACHINA2=default, or names its own query with WS_URL_SEARCH, which
// wins (the query is unset, or exactly Arbor's pin with the redesign not asked for); a file that navigates with its own URL is unaffected. Arbor's pin above
// is unchanged; url-search-optin-unit.mjs names this block as the second ruled foothold.
{ const s = process.env.WS_URL_SEARCH; if (process.env.WS_MACHINA2 !== 'default' && (!s || (s === '?arbor2=0' && process.env.WS_ARBOR2 !== 'default'))) process.env.WS_URL_SEARCH = s ? `${s}&machina2=0` : '?machina2=0'; }

// THE FLUX REDESIGN IS ON BY DEFAULT (Nick, Nov 22; Fable, Nov 23, 2:30 pm: "Pin ?flux3=0 in the driver for files that don't ask: YES"). Arbor's and Machina's pins above, extended to Flux: a fresh profile
// pins the plain Flux (?flux3=0) for any file that doesn't ask for the redesign, so the files written for it keep testing what they were written for. A file ASKS with WS_FLUX3=default, or names its own query
// with WS_URL_SEARCH, which wins (the query is unset, or exactly the other pins); a file that navigates with its own URL is unaffected. url-search-optin-unit.mjs names this block as the third ruled foothold.
{ const s = process.env.WS_URL_SEARCH; if (process.env.WS_FLUX3 !== 'default' && (!s || /^\?(arbor2=0|machina2=0|arbor2=0&machina2=0)$/.test(s))) process.env.WS_URL_SEARCH = s ? `${s}&flux3=0` : '?flux3=0'; }

// WS_URL_SEARCH (opt-in, e.g. '?arbor2=1'): a query string before the hash on every page this driver opens, so a guard can run under a URL
// flag (ARBOR r19: rhizome-latency + 150b on the Arbor vines). Unset = today's URLs exactly ('/' then the hash).
const URL_SEARCH = process.env.WS_URL_SEARCH ? `/${process.env.WS_URL_SEARCH.replace(/^\/?/, '')}` : '/';

// THE ROOM IS PINNED TO NIGHT (Fable, Dec 4, 12:42 pm: "runtime-verify pins the room to night for Arbor and for Machina unless a file asks for day. A file that asks reads the room back, as the rule says.")
// Both rooms follow the writer's clock (day 07:00-19:00) and the hosted runs keep Denver's, so a check read whichever room the hour gave. The pin is the CLOCK'S, not a pick: each theme's own harness clock
// (window.arbor2Clock, window.machina2Clock) is handed a time the moment the theme's room module installs it. Nothing is written to <html data-room> or to storage, so her Room row still reads "By the clock",
// a pick still outranks it, and a file that moves the clock itself still moves it (until a reload, where the pin returns). A file ASKS with opts.room or WS_ROOM: 'day', or 'clock' for the machine's own clock.
// Not reached: the theme picker's tile for a theme that is not worn (store/themeTiles.ts reads the real clock; a file that reads it picks its room).
const ROOM_AT = { night: '23:00', day: '12:00' };
const roomPinSource = (room) => `(() => {
  const at = ${JSON.stringify(ROOM_AT[room])};
  for (const name of ['arbor2Clock', 'machina2Clock']) {
    let fn = window[name];
    Object.defineProperty(window, name, { configurable: true, enumerable: true, get: () => fn, set: (v) => { fn = v; if (typeof v === 'function') v(at); } });
    if (typeof fn === 'function') fn(at);
  }
})();`;
// Every room an Arbor or Machina page has worn since the tab opened, kept in sessionStorage across reloads ('plateau:night', 'machina:day', ...): app.roomsWorn() reads it, for the read-back.
const ROOM_NOTE = `(() => {
  const note = () => {
    const r = document.documentElement; if (!r) return;
    const theme = r.getAttribute('data-theme');
    const m = r.getAttribute('data-machina2-room');
    const room = theme === 'plateau' && r.getAttribute('data-arbor2') === 'true' ? r.getAttribute('data-arbor2-room') : theme === 'machina' && m ? (m === 'light' ? 'day' : 'night') : null;
    if (!room) return;
    try { const worn = new Set(JSON.parse(sessionStorage.getItem('wz-rooms-worn') || '[]')); worn.add(theme + ':' + room); sessionStorage.setItem('wz-rooms-worn', JSON.stringify([...worn])); } catch {}
  };
  new MutationObserver(note).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-theme', 'data-arbor2', 'data-arbor2-room', 'data-machina2-room'] });
  note();
})();`;

function makeApp(base, cdp, waitEvent, tap) {
  const evalJs = async (expression) => {
    const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error('page eval: ' + JSON.stringify(r.exceptionDetails));
    return r.result.value;
  };
  const injectHelpers = () => evalJs(PAGE_HELPERS);

  let quick = false, pressed = { x: -99, y: -99, t: -1e9 };   // app.mouseDown
  const app = {
    base,
    evalJs,
    /** TYPING-LATENCY - raw CDP access for an instrument that needs events (a trace): wait for one `method` event (null on timeout),
     *  and tap every event while a callback is attached (the returned function detaches it). */
    waitEvent: (method, timeout) => waitEvent(method, timeout),
    tap: (fn) => (tap ? tap(fn) : () => {}),
    /** The rooms Arbor and Machina pages have worn in this tab ('plateau:night', 'machina:day', ...): the read-back for a file that asks for a room. */
    roomsWorn: () => evalJs("JSON.parse(sessionStorage.getItem('wz-rooms-worn') || '[]')"),
    /** Re-inject page helpers (call after a full reload). */
    injectHelpers,
    /** Click a button/link/role=button by exact-then-substring visible text. */
    click: (label) => evalJs(`__click(${JSON.stringify(label)})`),
    /** Set a React-controlled input/textarea's value (selector defaults to 'textarea'). */
    setText: (text, sel) => evalJs(`__setText(${JSON.stringify(text)}, ${sel ? JSON.stringify(sel) : 'undefined'})`),
    /**
     * Dispatch a genuine PEN pointer sequence (down → moves → up) over a
     * selector's bounding box via CDP Input, so the page sees real
     * PointerEvents with pointerType === 'pen' (not synthetic). `points` are
     * normalized 0..1 within the element box; an optional per-point `p` becomes
     * pointer pressure (CDP `force`). This is what makes pen-vs-touch routing
     * verifiable on real input.
     */
    penStroke: async (selector, points, { pressure = 0.5 } = {}) => {
      const rect = await evalJs(
        `(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) throw new Error('penStroke: no element ' + ${JSON.stringify(selector)}); const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; })()`,
      );
      const at = (np) => ({ x: rect.x + np.x * rect.w, y: rect.y + np.y * rect.h, f: np.p ?? pressure });
      const pen = (type, q) => cdp('Input.dispatchMouseEvent', {
        type, x: q.x, y: q.y, button: 'left',
        buttons: type === 'mouseReleased' ? 0 : 1,
        clickCount: 1, pointerType: 'pen', force: type === 'mouseReleased' ? 0 : q.f,
      });
      await pen('mousePressed', at(points[0]));
      for (let i = 1; i < points.length; i++) await pen('mouseMoved', at(points[i]));
      await pen('mouseReleased', at(points[points.length - 1]));
    },
    /**
     * FX5 S8 — a genuinely TRUSTED pointer-move via CDP Input (isTrusted:
     * true, the browser's own input layer — NOT `window.dispatchEvent(new
     * PointerEvent(...))`, which is isTrusted:false page-side JS no matter
     * how faithfully its fields are filled in). This is "the closest-to-
     * trusted event stream the harness can produce" the FX5 brief's own
     * standing discipline asks for on every input-gesture claim. No button
     * held (a plain hover-move, not a drag) — pointerType defaults to
     * 'mouse'. Callers drive a REALISTIC incremental trajectory (several
     * calls with small coordinate steps + real waits between them) rather
     * than one teleport, so a "dwell" genuinely resembles a hand slowing
     * to a stop rather than a single synthetic snap.
     */
    mouseMove: (x, y) => cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, pointerType: 'mouse', buttons: 0 }),
    /**
     * FX5 S4 — a genuinely TRUSTED mouse press/release via CDP Input, for
     * checks that need the browser's own pointer-capture machinery to
     * treat the pointer as truly active (a page-side `new PointerEvent()`
     * + `dispatchEvent()` pointerdown is NOT recognized as an active
     * pointer by `Element.setPointerCapture` in Chromium — captures on a
     * synthetic pointer id silently fail — a real, documented fidelity
     * gap this pair closes for the checks that specifically need it).
     */
    // TWO PRESSES AT ONE PLACE WITHIN HALF A SECOND ARE A DOUBLE CLICK, and the app lets the second of them go where it would undo the first (Fable, Dec 26; store/secondPress.ts). A check that presses a
    // switch twice means two presses, as a hand does that looks in between: the second waits until it is one. A check that MEANS the double press says app.quickHands(true) first.
    quickHands: (on) => { quick = !!on; },
    mouseDown: async (x, y) => {
      const wait = 480 - (Date.now() - pressed.t);
      if (!quick && wait > 0 && Math.hypot(x - pressed.x, y - pressed.y) < 9) await new Promise((r) => setTimeout(r, wait));
      pressed = { x, y, t: Date.now() };
      return cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
    },
    mouseUp: (x, y) => cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' }),
    /**
     * FX7 S5-S8 — a genuinely TRUSTED double-click via CDP Input
     * (isTrusted:true), for claims like "double-clicking a dealt card does
     * nothing" that specifically need the browser's own native `dblclick`
     * event (not a page-side `new MouseEvent('dblclick')` dispatch, nor two
     * independent single clicks — Chromium only synthesizes a native
     * `dblclick` when the SECOND `Input.dispatchMouseEvent` press/release
     * pair carries `clickCount: 2`, per CDP's own documented contract).
     */
    doubleClick: async (x, y) => {
      await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
      await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
      await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 2, pointerType: 'mouse' });
      await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 2, pointerType: 'mouse' });
    },
    /**
     * Emulate a HiDPI device (devicePixelRatio) so canvas/backing-store sizing
     * can be verified the way real tablets/phones hit it — headless defaults to
     * dpr 1, which hides replaced-element canvas sizing bugs.
     */
    emulateDpr: (dpr, width = 1024, height = 1400) =>
      cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: false }),
    /**
     * Override CSS media features (e.g. prefers-reduced-motion) the way real
     * accessibility settings hit the page — so motion-gated behaviour can be
     * verified. Pass an array like [{ name: 'prefers-reduced-motion', value:
     * 'reduce' }]; pass [] to reset.
     */
    emulateMedia: (features) => cdp('Emulation.setEmulatedMedia', { features }),
    /**
     * E1 — redirect the browser's own download manager to write real files
     * to `dir` on disk, with no save-dialog prompt (headless already has
     * none). This is what makes a client-side Blob-download export feature
     * (an `<a download>` click, never a server response) verifiable
     * end-to-end: the SAME mechanism a real click in a real browser window
     * uses, not a page-side interception of the click that would only prove
     * the handler ran, not that a file actually reached disk.
     */
    enableDownloads: (dir) => cdp('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: dir }),
    /**
     * Raw CDP passthrough, for a scenario that needs a command this facade
     * doesn't already wrap (E1 uses this for Network.emulateNetworkConditions
     * — the offline-proof check).
     */
    cdp,
    /**
     * FX2 — capture a PNG screenshot of the current viewport (base64), for
     * an actual eyeball look at geometry a rect-reading assert can't fully
     * convey (e.g. this project's own "look at what you built" verification
     * step). Not used by any committed check — a human/agent verification
     * aid only, decode and write to a file to view it.
     */
    screenshot: async () => (await cdp('Page.captureScreenshot', { format: 'png' })).data,
    /**
     * Type text into the currently-focused editable element via CDP, driving
     * the real beforeinput/input pipeline (so contenteditable handlers fire as
     * for a genuine keypress run). Focus the target first.
     */
    type: (text) => cdp('Input.insertText', { text }),
    /**
     * Simulate a mobile soft-keyboard / IME composition: progressively compose,
     * then commit (fires compositionstart → ...update → compositionend, and the
     * browser inserts the composing text into the DOM along the way). Focus the
     * target first. This is the path that broke mobile typing (Bug 1).
     */
    ime: async (text) => {
      for (let i = 1; i <= text.length; i++) {
        await cdp('Input.imeSetComposition', { text: text.slice(0, i), selectionStart: i, selectionEnd: i });
      }
      await cdp('Input.insertText', { text }); // commit the composition
    },
    // Start (and leave open) an IME composition — simulates a mobile keyboard
    // "recomposing" a word. Used with key('Backspace') to test delete-mid-compose.
    imeCompose: (text) => cdp('Input.imeSetComposition', { text, selectionStart: text.length, selectionEnd: text.length }),
    /**
     * Type via real per-character key events (keyDown with a `text` field +
     * keyUp), which trigger the full keydown→beforeinput→input pipeline. More
     * faithful than insertText for custom contenteditable editors where
     * insertText may not dispatch beforeinput. Focus the target first.
     */
    typeKeys: async (text) => {
      for (const ch of text) {
        const isEnter = ch === '\n';
        const key = isEnter ? 'Enter' : ch;
        const code = ch === ' ' ? 'Space'
          : isEnter ? 'Enter'
          : /[a-zA-Z]/.test(ch) ? 'Key' + ch.toUpperCase()
          : /[0-9]/.test(ch) ? 'Digit' + ch
          : 'Unidentified';
        await cdp('Input.dispatchKeyEvent', { type: 'keyDown', text: isEnter ? '\r' : ch, key, code });
        await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key, code });
      }
    },
    /**
     * Press a single key (down+up) via CDP — e.g. 'Backspace', 'Delete',
     * 'Enter'. Used to prove the forward-only permanence rail blocks erasure.
     */
    key: async (key, { shift = false } = {}) => {
      // REVEAL-ON-CLICK — the arrow/Home/End codes and the `shift` option are
      // ADDITIVE. Before this, `key('ArrowRight')` sent windowsVirtualKeyCode 0
      // and Chromium moved no caret at all, so a caret-move could only be staged
      // by building a Range in page script — untrusted, and not the gesture a
      // writer makes. No existing harness passed an arrow, Home or End through
      // here (checked across the roster, not assumed), so nothing can regress.
      //
      // `shift` holds the REAL Shift modifier (CDP's bitmask: Alt=1, Ctrl=2,
      // Meta=4, Shift=8), which is what lets a check extend a SELECTION by a
      // trusted key press rather than assembling one in page script. That
      // matters here specifically: the thing under test is whether a live
      // non-collapsed selection survives, and a selection the page made itself
      // is a weaker witness than one the browser's own input layer made.
      const vk = {
        Backspace: 8, Delete: 46, Enter: 13, Tab: 9,
        ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Home: 36, End: 35,
      }[key] || 0;
      const p = {
        key, code: key, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk,
        modifiers: shift ? 8 : 0,
      };
      await cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...p });
      await cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p });
    },
    /**
     * FX6 S4 — a genuinely TRUSTED keyboard combo (Ctrl/Cmd+<key>, optionally
     * +Shift) via CDP Input.dispatchKeyEvent's own `modifiers` bitmask
     * (Alt=1, Ctrl=2, Meta=4, Shift=8) — isTrusted:true, the browser's own
     * input layer, NOT a page-side `new KeyboardEvent()` dispatch
     * (isTrusted:false no matter how faithfully its fields are filled in,
     * the SAME class of gap FX5 S4/S8's own mouse-fidelity checks close for
     * pointer events — FX5 S7's own `ctrlZ` helper was exactly this kind of
     * untrusted synthetic dispatch, disclosed there, closed here). This is
     * what makes a Ctrl/Cmd+Z undo/redo claim provable at the harness's own
     * honest fidelity ceiling — the standing discipline ("keyboard claims
     * verified with trusted key events where the harness supports it")
     * applies directly. `useMeta` sends the Meta/Command modifier instead
     * of Ctrl (macOS convention); Ctrl is the default (Windows/Linux, and
     * this harness's own browser).
     */
    keyCombo: async (key, { shift = false, useMeta = false } = {}) => {
      const vk = { z: 90, y: 89 }[key.toLowerCase()] ?? key.toUpperCase().charCodeAt(0);
      const code = 'Key' + key.toUpperCase();
      let modifiers = useMeta ? 4 : 2;
      if (shift) modifiers |= 8;
      const p = {
        key: shift ? key.toUpperCase() : key.toLowerCase(), // a real Shift-held press shifts the case too
        code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers,
      };
      await cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...p });
      await cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p });
    },
    /**
     * Dispatch a TOUCH drag (pointerType === 'touch') over a selector's box via
     * CDP Input — a resting palm / finger. Used to prove palm rejection: the
     * pen handler ignores it and, because the canvas is pass-through, it falls
     * to the page.
     */
    touchDrag: async (selector, points) => {
      const rect = await evalJs(
        `(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) throw new Error('touchDrag: no element ' + ${JSON.stringify(selector)}); const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; })()`,
      );
      const at = (np) => ({ x: rect.x + np.x * rect.w, y: rect.y + np.y * rect.h });
      const touch = (type, q) => cdp('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q.x, y: q.y }] : [] });
      await touch('touchStart', at(points[0]));
      for (let i = 1; i < points.length; i++) await touch('touchMove', at(points[i]));
      await touch('touchEnd', null);
    },
    /** Parse a localStorage key as JSON (null if absent). */
    localJSON: async (key) => {
      const raw = await evalJs(`localStorage.getItem(${JSON.stringify(key)})`);
      return raw ? JSON.parse(raw) : null;
    },
    /** Poll a boolean JS expression until true (or throw on timeout). */
    waitFor: async (expr, { timeout = 6000, label = expr } = {}) => {
      for (let i = 0; i < timeout / 100; i++) {
        if (await evalJs(`!!(${expr})`)) return;
        await sleep(100);
      }
      throw new Error('waitFor timed out: ' + label + '; diag=' + JSON.stringify(await evalJs('__diag()')));
    },
    /** The app starts once its device store has answered (src/main.tsx; storage step 2): wait for that. */
    settleStore: async () => { await cdp('Runtime.evaluate', { expression: 'window.wrizoReady', awaitPromise: true }).catch(() => {}); },
    /** Hard reload and wait for the load event + helpers. */
    reload: async () => {
      await cdp('Runtime.evaluate', { expression: 'window.__wzForgot', awaitPromise: true }).catch(() => {});
      const loaded = waitEvent('Page.loadEventFired');
      await cdp('Page.reload', {});
      await loaded;
      await sleep(150);
      await injectHelpers();
      await cdp('Runtime.evaluate', { expression: 'window.wrizoReady', awaitPromise: true }).catch(() => {});
    },
    /** Navigate to a hash route (same-document; helpers persist). */
    goto: async (hash) => {
      await cdp('Page.navigate', { url: `${base}${URL_SEARCH}#${hash.replace(/^#/, '')}` });
      await sleep(200);
      await cdp('Runtime.evaluate', { expression: 'window.wrizoReady', awaitPromise: true }).catch(() => {});
    },
    /**
     * Writer Studio convenience: clear all local data, land on a deterministic
     * first-run authed launcher, then click into a fresh scratch sprint. The
     * sprint surface is the forward-only editor (CW2) — drive it with
     * typeKeys/key after focusing it; the old setText (textarea .value) won't
     * register on the contenteditable.
     */
    freshSprint: async () => {
      await cdp('Page.navigate', { url: `${base}${URL_SEARCH}#/` });
      await sleep(200);
      // HB1 — seed firstRunComplete alongside every clear: this fixture
      // navigates straight to /sprint by hash (never through Arrival's Write
      // door), so the first-run gate never applies here regardless — seeded
      // for consistency with every other fixture's boot helper, not because
      // this one needs it.
      await evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
      await app.reload();
      await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'authed Arrival' });
      // #13 step 12a: QuickSprint (/sprint) is deleted. The fresh writing surface is a blank loose page born through the seam (unframed at
      // the default width, as the sprint was). Was: location.hash = '#/sprint' (decoupled from launchpad button text).
      const freshId = await evalJs("window.wrizoCreateJournalPage({ text: '', projectId: null, origin: 'loose', source: 'page' }).id");
      await evalJs(`location.hash = '#/page/' + ${JSON.stringify(freshId)}`);
      await app.waitFor("document.querySelector('.forward-only-editor, textarea')", { label: 'sprint writing surface' });
      // The sprint held its words in memory until a flush, so a fresh one started with nothing unsaved. A seeded page is itself a dirty
      // record until the app's own sync pushes it (the double accepts by default): wait for that, so the surface starts clean too. A
      // signed-out boot never syncs; the wait then just runs out (6 s) and the page stays as born. The sync runs every 20 s, so a bare wait
      // only passed when a tick happened to land inside it (Chat 1's pair: the parked leg missed it); the app's own 'online' handler
      // (sync.ts startSync) runs one now, through the real push path.
      await evalJs("window.dispatchEvent(new Event('online')); true");
      for (let i = 0; i < 60; i += 1) {
        const dirty = await evalJs("window.wrizoDirty ? Object.values(window.wrizoDirty.ids()).reduce((n, ids) => n + ids.length, 0) : 0");
        if (dirty === 0) break;
        await sleep(100);
      }
      await injectHelpers();
    },
    /** the browser's own door, for what a page cannot be asked (which font drew a word) */
    cdp: (method, params) => cdp(method, params),
  };
  return app;
}

/**
 * Boot the harness, run `scenario(app)`, and tear everything down. Returns
 * whatever the scenario returns. Throws if boot fails; scenario errors
 * propagate after cleanup.
 */
export async function withHarness(scenario, opts = {}) {
  // ITEM 109 — `targetUrl` aims the harness at an ORIGIN ALREADY SERVING the app
  // (a deployment) instead of a locally served dist. Opt-in and never the
  // default, for two reasons that both matter: a standing suite file must not
  // depend on a network or on production being up, and a gate pointed at
  // production tests a build nobody in this run made. Its one honest use is the
  // deploy checklist — three ships passed over a DEAD DOOR in production, and
  // this is how the same instrument gets aimed there.
  // ==========================================================================
  // ITEM 139 — THE GUARD LIVES IN THE RUNNER.
  //
  // Every browser this repo opens comes through here. Until now the rule that
  // the box is taken BY ANNOUNCEMENT lived in the drivers — and a driver is a
  // file someone can forget to write the guard into. That is not hypothetical:
  // on 2026-09-13 a driver carried the rule as a COMMENT and nothing else, and
  // a command meant to demonstrate the refusal launched 81 files instead. A
  // rule that lives in a comment is enforced by memory; a rule that fails a run
  // is enforced by the run.
  //
  // So the refusal moves to the one place every path must cross. It is a HARD
  // STOP — a throw, before any process exists — not a printed warning, because
  // a warning on stderr is indistinguishable from the noise of a run that went
  // ahead anyway. And it guards a BARE harness launch (`node
  // scripts/harness/x.mjs`), which no driver sees at all.
  //
  // TWO REFUSALS, both before the first browser:
  //   1. NO GRANTED TURN — as of ITEM 140, WS_BOX_TURN absent OR NOT MATCHING
  //      the grant file (139 checked only that it was set; see below).
  //      run-suite.mjs applies the same check and passes the token to every
  //      child, so a suite's files inherit one grant rather than each claiming
  //      their own.
  //   2. A LIVE FOREIGN RUN — another lane is mid-flight. Skipped under
  //      run-suite (WS_REAPER_PREFLIGHT_DONE=1), which performs this check once
  //      for the whole sweep; re-running it per child would be 81 redundant
  //      process enumerations, the same argument the reaper skip already makes.
  //
  // UNDETERMINABLE COUNTS AS PRESENT. If the process table cannot be read, this
  // refuses. A guard that proceeds when it cannot see is not a guard.
  // ITEM 140 — THE TOKEN IS CHECKED AGAINST THE FILE, NEVER MERELY PRESENT.
  //
  // Item 139 asked only whether WS_BOX_TURN was SET, which a token invented in
  // any shell satisfies — and, worse, so does a token exported during a turn
  // that has since ENDED: the environment remembers what the box has forgotten.
  // The grant is now a FILE chat 1 writes at the announcement and clears at the
  // stamp, and this refuses unless the exported token MATCHES it. The moment
  // chat 1 clears, a stale token fails; without that, 140 would be 139 with
  // extra steps. No expiry — see box-grant.mjs for why a long pair must never
  // be refused mid-run.
  {
    const { checkGrant } = await import('./box-grant.mjs');
    const verdict = checkGrant(process.env.WS_BOX_TURN);
    // THE LAUNCH LOG (Oct 23): every browser launch - allowed or REFUSED - leaves one line in ~/.wrizo/box-launches.log (time, pid, the tree it came from, a
    // fingerprint of the token, the verdict and its reason). Two sweeps were voided by a "foreign harness browser"; when the next appears the log names its tree
    // instead of this desk guessing. Best effort: a failure to log never changes a verdict.
    try {
      const { appendFileSync, mkdirSync } = await import('node:fs');
      const { createHash } = await import('node:crypto');
      const { GRANT_DIR } = await import('./box-grant.mjs');
      mkdirSync(GRANT_DIR, { recursive: true });
      const tok = process.env.WS_BOX_TURN || '';
      appendFileSync(path.join(GRANT_DIR, 'box-launches.log'), JSON.stringify({
        at: new Date().toISOString(), pid: process.pid, ppid: process.ppid, cwd: process.cwd(), script: process.argv[1] || null,
        tokenFp: tok ? createHash('sha256').update(tok).digest('hex').slice(0, 8) : null, ok: !!verdict.ok, reason: verdict.ok ? 'ok' : verdict.reason,
      }) + '\n');
    } catch { /* best effort */ }
    if (!verdict.ok) {
      throw new Error(
        `${verdict.message}\n`
        + '  The box is one machine and one browser pool; it is allocated by ANNOUNCEMENT,\n'
        + '  never by a quiet process table.\n'
        + '  (ITEM 139/140: this refusal lives in withHarness because every browser crosses\n'
        + `   it, and it reads the grant rather than the environment. reason=${verdict.reason})`,
      );
    }
  }
  if (process.env.WS_REAPER_PREFLIGHT_DONE !== '1') {
    let foreign = null;
    try {
      const { enumerateForeignRuns } = await import('./orphan-reaper.mjs');
      foreign = enumerateForeignRuns();
    } catch (e) {
      throw new Error(`BOX PRE-FLIGHT FAILED — refusing to open a browser: ${e && e.message}`);
    }
    if (foreign === null || foreign.length > 0) {
      const who = foreign === null
        ? 'the process table could not be read, so a live run cannot be ruled out'
        : foreign.map((p) => `pid ${p.pid}`).join(', ');
      throw new Error(
        `LIVE FOREIGN RUN PRESENT — refusing to open a browser (${who}).\n`
        + '  Another lane is mid-flight on this box. Starting here would contend for the\n'
        + '  browser pool and void both runs. Wait for the box, then take it by announcement.',
      );
    }
  }
  // ==========================================================================

  // ITEM 109 — `targetUrl` aims the harness at an ORIGIN ALREADY SERVING the app
  const targetUrl = opts.targetUrl || process.env.WS_TARGET_URL || null;
  const dist = opts.dist || DEFAULT_DIST;
  if (!targetUrl && !existsSync(path.join(dist, 'index.html'))) {
    throw new Error(`No built bundle at ${dist}. Run: pnpm --filter @writer-studio/desktop build:web`);
  }
  // ITEM 99 — REAP BEFORE LAUNCHING. A dead lane's orphans are what starve this
  // one, so the sweep happens before the first process of this run exists.
  //
  // SKIPPED UNDER run-suite.mjs, which does its own preflight once and then
  // spawns 67 children: re-reaping per child would be 67 redundant process
  // enumerations, and — worse — it would run the sweep repeatedly WHILE this
  // suite's own siblings are alive, which is a great deal of risk taken for no
  // information. Owner liveness would spare them every time, but the safest
  // sweep is the one that does not need to be right 67 times.
  if (process.env.WS_REAPER_PREFLIGHT_DONE !== '1' && process.env.WS_NO_REAP !== '1') {
    // THE REAPER IS AN AID, NEVER A DEPENDENCY. It is wrapped because the one
    // thing worse than an orphan is a hygiene tool that takes down every
    // harness run on the box when it has a bad day — that would turn a
    // convenience into a new outage of exactly the kind item 99 exists to end.
    // A failure here is reported and stepped over; the run proceeds, and the
    // dirty-machine guard still governs whether it should.
    try {
      const { reapOrphans } = await import('./orphan-reaper.mjs');
      // stderr, never stdout: a harness's stdout is its verdict, and the runner
      // scans it. The suite redirects both to one file, so nothing is lost.
      await reapOrphans({ log: (line) => console.error(line) });
    } catch (e) {
      console.error(`REAPER: SKIPPED — the sweep itself failed (${e && e.message}). The run continues; the dirty-machine guard still governs it.`);
    }
  }
  const browserPath = findBrowser();
  // (a file that reads both rooms runs each room in its own process: the profile carries the FIRST process's pid, the one run-suite knows and sweeps - helpers/both-rooms.mjs)
  // opts.profile: a second profile of the same run - a second device (with opts.keepProfile it is the same device opened again)
  const udd = path.join(os.tmpdir(), `ws-runtime-verify-${Number(process.env.WS_ROOM_OWNER) || process.pid}${opts.profile ? `-${opts.profile}` : ''}`);

  // opts.port: the same origin across two runs (IndexedDB and localStorage are per origin). opts.keepProfile: the same browser profile across them - a browser killed by app.killBrowser() and opened again.
  const served = targetUrl ? null : await startServer(dist, opts.port);
  const base = targetUrl ? targetUrl.replace(/\/+$/, '') : `http://127.0.0.1:${served.port}`;
  let proc;
  let ws;
  try {
    // DF1.1 S3 (item 66) — clear any PRE-EXISTING profile dir before launching.
    //
    // ROOT CAUSE of the "CDP page target never appeared" class, which has been
    // read as environmental/contention for weeks and is not: this udd is keyed
    // on the node PID (above), and Windows RECYCLES PIDs. A run that is KILLED
    // never reaches the finally below, so its profile dir survives — 58 of them
    // were sitting in TEMP when this was diagnosed, each holding a
    // DevToolsActivePort file naming a long-dead port. When a later run draws a
    // matching PID, launchBrowser starts into that stale dir, readCdpPort finds
    // the OLD port file immediately (before the new browser rewrites it) and
    // returns a dead port, and pageWsUrl then polls a port nothing is listening
    // on until it gives up. The failure lands BEFORE any app load, so it reads
    // exactly like browser starvation — which is why it kept being filed under
    // contention. Contention can produce the same message; this produces it on
    // a completely quiet machine.
    //
    // One line closes the whole class, and it is self-healing: every run clears
    // its own dir on the way in, so the backlog drains as PIDs come round
    // again. Deliberately NOT a mass sweep of TEMP — a dir belonging to a LIVE
    // run in another lane is not this process's to delete, the same provenance
    // rule the process cleanup obeys.
    //
    // ITEM 99 REFINES THIS, and does not overturn it. The reaper above now also
    // removes stale dirs — but only those whose owner PID is VERIFIED DEAD and
    // which no enumerated browser still holds. The sentence above is about a
    // LIVE run's dir, and that is still untouchable; the liveness test is
    // precisely what tells the two apart, which is the whole of what item 99
    // adds. This line stays because a dir this process owns is its own to clear
    // whatever the reaper did or did not find.
    if (opts.keepProfile) rmSync(path.join(udd, 'DevToolsActivePort'), { force: true });   // the killed browser's port file must not be read as this one's
    else await removeDir(udd);
    proc = launchBrowser(browserPath, udd, `${base}${URL_SEARCH}#/`, { headful: opts.headful ?? (process.env.WS_HEADFUL === '1') });
    const cdpPort = await readCdpPort(udd);
    const wsUrl = await pageWsUrl(cdpPort);
    const conn = connect(wsUrl);
    ws = conn.ws;
    await conn.ready;
    await conn.cdp('Page.enable');
    await conn.cdp('Runtime.enable');
    // BUG-LIST #45 - the page helpers (__click, __setText, __diag) belong on EVERY document this page ever gets. They used to be injected once, by an evaluate that the launch swallows on failure, with no wait for the first
    // document: when the initial navigation committed after it, the helpers went to the document that was replaced, and the scenario's first `app.click` threw `__click is not defined` (b2-1's parked leg, intermittently).
    // A full navigation later (goto to a different URL) lost them the same way. Registered for new documents here; the explicit injections below and in reload() stay, and are idempotent.
    await conn.cdp('Page.addScriptToEvaluateOnNewDocument', { source: PAGE_HELPERS });
    // STORAGE STEP 2 - THE CHECKS STILL READ WHAT REACHED THE DEVICE (Fable, Dec 24): the app's copy lives in IndexedDB; the old keys' reads are answered from the rows it has COMMITTED, and a fresh
    // localStorage.clear() empties the database too. Writes are not shimmed: a raw seed is moved in by the app's own boot (seed through the seams in new files).
    await conn.cdp('Page.addScriptToEvaluateOnNewDocument', { source: STORE_SHIM });
    await conn.cdp('Runtime.evaluate', { expression: STORE_SHIM }).catch(() => {});
    // THE ROOM PIN (above): for every document of this tab, and for the one already loading.
    const room = opts.room || process.env.WS_ROOM || 'night';
    if (room !== 'clock' && !ROOM_AT[room]) throw new Error(`withHarness: the room is 'night', 'day' or 'clock', not ${JSON.stringify(room)}`);
    for (const source of [room === 'clock' ? null : roomPinSource(room), ROOM_NOTE]) {
      if (!source) continue;
      await conn.cdp('Page.addScriptToEvaluateOnNewDocument', { source });
      await conn.cdp('Runtime.evaluate', { expression: source }).catch(() => {});
    }
    // THE TAB PIN (Fable, Dec 30; Nick, 5:26 pm: the tab last used stays at rest, for the sitting). The checks were written for a menu that opens on Text or on Plan, and a press on the tab that is open shuts it: so every document here begins a sitting
    // of its own. A file that holds the memory itself says WS_LAST_TAB=1 (edge-tabs-dec30.mjs).
    if (process.env.WS_LAST_TAB !== '1') await conn.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "try { sessionStorage.removeItem('wz-last-menus'); } catch { /* no storage in this document */ }" });
    // a file that reads labels through the lexicon's seam, and not on the screen, says WS_ALL_WORDS=1: the words of the parts that wait (scripts/later-words.mjs) are fetched as soon as the page is there
    if (process.env.WS_ALL_WORDS === '1') await conn.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "addEventListener('DOMContentLoaded', () => { window.wrizoDeskLexicon?.whole?.(); })" });
    // WORDS AS THEY ARE WRITTEN (Fable, Jan 1, 2027; Nick, Dec 31, 11:42 pm: in Nomad every word of the app's is shown in small letters). innerText gives the letters a style shows, so a check that looks for "Add to" in Nomad would find "add to". Read from a
    // check, innerText gives the word as the app wrote it, in Nomad as in the other four; read by the app itself (its stack names a file of the build) it is the browser's own. A file about the letters says WS_AS_SHOWN=1.
    if (process.env.WS_AS_SHOWN !== '1') { const source = `(() => { const d = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'innerText'); if (!d || window.__asWritten) return; window.__asWritten = true; let sheet = null, on = false;
      Object.defineProperty(HTMLElement.prototype, 'innerText', { ...d, get() { const r = document.documentElement; if (!r || r.dataset.theme !== 'nomad' || /\\/assets\\/|\\/src\\//.test(new Error().stack || '')) return d.get.call(this);
        if (!on) { if (!sheet) { sheet = new CSSStyleSheet(); sheet.replaceSync(':root[data-theme] body *{ text-transform:none !important }'); document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]; } sheet.disabled = false; on = true; queueMicrotask(() => { sheet.disabled = true; on = false; }); } return d.get.call(this); } }); })()`; await conn.cdp('Page.addScriptToEvaluateOnNewDocument', { source }); await conn.cdp('Runtime.evaluate', { expression: source }).catch(() => {}); }
    { const got = await conn.cdp('Runtime.evaluate', { expression: 'typeof Storage === "undefined" || !!window.__wzMirror', returnByValue: true }).catch(() => null);
      if (got && got.result && got.result.value === false) throw new Error('withHarness: the storage shim did not install (STORE_SHIM did not run): every read of what reached the device would be empty'); }
    const app = makeApp(base, conn.cdp, conn.waitEvent, conn.tap);
    // the hard kill (no unload, no flush, the storage process too): for the survival experiment
    app.killBrowser = () => { killBrowser(proc, udd); if (process.platform !== 'win32') { try { execFileSync('pkill', ['-9', '-f', path.basename(udd)], { stdio: 'ignore' }); } catch { /* nothing left */ } } };
    // TYPING-LATENCY - THE SHADOW-VS-DOM CHECK UNDER EVERY EDITING HARNESS (Fable, 2026-10-13). The page's row editor
    // (src/store/lineRows.ts) keeps a shadow of its text; in harness mode every render compares it with the DOM, row by row, and a
    // difference is logged as WZ-ROWS-MISMATCH (and resynced, so the scenario carries on). Armed on every page this harness loads,
    // before the app's own code runs; counted here from the console, which survives reloads. A file that rendered rows prints one
    // ROWS-SHADOW VERIFY line with the number of renders checked beside it (a zero is never reported as a pass); a file whose pages
    // never rendered rows prints nothing. opts.verifyRows === false switches it off (the latency profiler: the check reads the whole
    // page per keystroke and would be measured as part of the keystroke).
    const shadowMismatches = [];
    // a write the device database refused (src/store/persistence/core.ts): the checks read what flush() put there, so a refusal fails the file
    const refused = [], wordless = [];
    conn.tap((method, params) => {
      if (method !== 'Runtime.consoleAPICalled') return;
      const first = params && params.args && params.args[0] && params.args[0].value;
      // a label asked for before its words came (scripts/later-words.mjs): she would have seen an empty place. A check that asks for one itself, through the lexicon's seam, is not the app
      if (typeof first === 'string' && first.startsWith('WZ-WORD-MISSING')) { const f = (params.stackTrace && params.stackTrace.callFrames) || []; if (f.length > 1 && /\/assets\//.test(f[1].url || '')) wordless.push(first.slice(16)); return; }
      if (app.refuses && typeof first === 'string' && first.startsWith('WZ-STORE-COMMIT-FAILED')) return;   // this file refuses her writes on purpose, from the moment it says so (Fable, Dec 24)
      if (typeof first === 'string' && (first.startsWith('WZ-STORE-COMMIT-FAILED') || first.startsWith('WZ-APP-READ-OLD-KEY'))) refused.push(first);
    });
    const verifyRows = opts.verifyRows !== false;
    if (verifyRows) {
      conn.tap((method, params) => {
        if (method !== 'Runtime.consoleAPICalled') return;
        const first = params && params.args && params.args[0] && params.args[0].value;
        if (typeof first === 'string' && first.startsWith('WZ-ROWS-MISMATCH')) shadowMismatches.push(first);
      });
      const arm = "window.__wzVerifyRows = true;";
      await conn.cdp('Page.addScriptToEvaluateOnNewDocument', { source: arm });
      await conn.cdp('Runtime.evaluate', { expression: arm }).catch(() => {});
    }
    // Wait for the first authed render, then inject helpers.
    await app.settleStore();
    await app.injectHelpers().catch(() => {});
    // START RACE (#68, Fable Nov 11; helpers-survive was the first file seen, 15 more share the exposure): the scenario can be handed a page that is still about:blank - the browser's first navigation has not
    // committed - and `localStorage` on that document throws SecurityError ("Access is denied for this document") before any check runs. Every scenario therefore starts on the app's own origin: wait here, once, for it
    // (returns at once when the page is already there; a deployment under test has an https origin and passes the same test).
    for (let i = 0; i < 100; i += 1) { let origin = null; try { origin = await app.evalJs('location.origin'); } catch { /* the page is between documents */ } if (origin && /^https?:/.test(origin)) break; await sleep(100); }
    const result = await scenario(app);
    // THE ROOM'S READ-BACK for a file that reads both rooms (helpers/both-rooms.mjs): what the Arbor and Machina pages of this run really wore. A run that opened neither says nothing.
    if (process.env.WS_ROOM_CHECK === '1' && room !== 'clock') {
      const worn = await app.roomsWorn().catch(() => []);
      if (worn.length) {
        const off = worn.filter((w) => !w.endsWith(`:${room}`));
        // eslint-disable-next-line no-console
        console.log(off.length ? `\nROOM VERIFY: FAIL - asked ${room}, pages wore ${worn.join(' ')}` : `\nROOM VERIFY: PASS (asked ${room}, every Arbor or Machina page wore it: ${worn.join(' ')})`);
      }
    }
    if (verifyRows) {
      const checked = await app.evalJs("(() => { try { return Number(sessionStorage.getItem('wz-rows-checks') || 0); } catch { return 0; } })()").catch(() => 0);
      if (shadowMismatches.length > 0) {
        // eslint-disable-next-line no-console
        console.log(`\nROWS-SHADOW VERIFY: FAIL - ${shadowMismatches.length} mismatch(es) between the page's shadow lines and its DOM (renders checked: ${checked}); first: ${shadowMismatches.slice(0, 3).join(' | ')}`);
      } else if (checked > 0) {
        // eslint-disable-next-line no-console
        console.log(`\nROWS-SHADOW VERIFY: PASS (${checked} renders checked, shadow == DOM on every one)`);
      }
    }
    if (wordless.length > 0) { process.exitCode = 1; console.log(`\nWORDS VERIFY: FAIL - ${wordless.length} label(s) asked for before their words came: ${[...new Set(wordless)].slice(0, 8).join(', ')}`); }
    if (refused.length > 0) {
      // eslint-disable-next-line no-console
      console.log(`\nSTORE VERIFY: FAIL - ${refused.length} refused write(s) or app read(s) of an old key: ${refused.slice(0, 3).join(' | ')}`);
      process.exitCode = 1;
    }
    return result;
  } finally {
    try { ws && ws.close(); } catch {}
    killBrowser(proc, udd);
    await sleep(300);
    if (!opts.keepProfile && !opts.leaveProfile) await removeDir(udd);   // leaveProfile: a later run opens it again (keepProfile)
    if (served) served.server.close();
  }
}

// --- built-in self-test (also a template for ticket scenarios) ------------
async function selfTest() {
  const checks = [];
  const ok = (name, pass, detail = '') => checks.push({ name, pass, detail });
  await withHarness(async (app) => {
    // Boot reaches the authed launcher (past the W2 gate).
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival') && !!document.querySelector('.wz-primary')", { label: 'authed Arrival' });
    ok('boots past the W2 login gate to Arrival', true);

    // Drive a scratch sprint end to end and read back the app's own state.
    // The surface is the forward-only editor (CW2): focus + type real keys.
    await app.freshSprint();
    ok('reaches a scratch sprint writing surface', true);
    await app.evalJs("(document.querySelector('.forward-only-editor, textarea')||{}).focus && document.querySelector('.forward-only-editor, textarea').focus()");
    await app.typeKeys('Harness self-test sentence. ');
    await app.click('Finish');
    await app.waitFor("!!localStorage.getItem('writer-studio-journal-entries')", { label: 'journal write' });
    const entries = (await app.localJSON('writer-studio-journal-entries')) || [];
    const live = entries.filter((e) => !e.deletedAt);
    ok('a finished sprint commits one live journal entry', live.length === 1, `live=${live.length}`);
  });
  // eslint-disable-next-line no-console
  console.log(JSON.stringify(checks, null, 2));
  const pass = checks.every((c) => c.pass);
  // eslint-disable-next-line no-console
  console.log(pass ? '\nSELFTEST: PASS' : '\nSELFTEST: FAIL');
  process.exit(pass ? 0 : 1);
}

// Run the self-test when invoked directly with --selftest.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url) && process.argv.includes('--selftest')) {
  selfTest().catch((err) => {
    // eslint-disable-next-line no-console
    console.error('SELFTEST ERROR:', err.stack || err.message);
    process.exit(1);
  });
}
