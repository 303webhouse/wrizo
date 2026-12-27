// SUPERSEDED IN PART (POLISH, Dec 13: the house rule, Title Case on buttons: "Full Screen", "Sign Out", "Log Out", "Ask Before Deleting", "Delete My Account", "Download Everything"; Fable, 6:55 am, item 2).
// The lines below stood as follows, verbatim (line numbers are those of the file before this header); the live lines carry the new words:
//   174: await pressText('Sign out'); await untilMe(false); await sleep(900);
// NOTHING WRITTEN SIGNED OUT ENTERS AN ACCOUNT WITHOUT A YES, AND AN ACCOUNT'S WORDS NEVER GO TO ANOTHER (TRUST, piece D; Nick's yes, Dec 5, 5:56 pm; Fable, Dec 5, 6:36 pm).
// The REAL server on a REAL Postgres, the real built app in a real browser, two or more real accounts; what an account holds is read from the database. Every press is a real pointer on a control first shown reachable.
// A hosted runner only (it starts the runner's own Postgres, the recipe of stored-files-pg-ci.mjs). Elsewhere it checks nothing and says so.
//   N  signed-out words, then Sign In: not in the account, one question, neither answer chosen for her; "Not mine" keeps them on the device in no account; the next account is asked, and "Add them" sends them
//   S  Create Account on the page that wrote them: no question, they are in the new account
//   R  Create Account after a reload: asked; not in the account before the answer
//   E  a session that ends without Sign out: the device locks and removes nothing; another account gets none of it; it goes in when its owner returns
//   O  no connection is not an ended session: nothing locks, and it is sent when the connection is back
//   I  the intake's kept words: in no synced collection, survive a reload and a sign-out; after a reload Create Account asks
//   W  a second window left open signed out cannot write the set-aside words back
//   gh workflow run harness.yml --ref ci/actions-harness -f ref=<full sha> -f files=signed-out-words-pg-ci.mjs -f leg=default -f shards=1
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const say = (s) => process.stdout.write(s + '\n');
const NAME = 'SIGNED-OUT-WORDS-PG-CI VERIFY';

if (process.env.WS_CI_RUNNER !== '1' || process.platform !== 'linux') {
  say('Not a hosted runner (WS_CI_RUNNER is not 1, or not Linux): there is no Postgres here to start, so nothing is checked.');
  say(`\n${NAME}: PASS (0 checks: skipped off a hosted runner)`);
  process.exit(0);
}

// the production default app, as the server serves it: no harness switches in the address
Object.assign(process.env, { WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..', '..', '..');
const serverRequire = createRequire(path.join(ROOT, 'apps', 'server', 'package.json'));
const { Client } = serverRequire('pg');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); say(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 700)}`); };
const die = (why) => { say(`\n${NAME}: FAIL - ${why}`); process.exit(1); };

// --- the runner's Postgres, a throwaway database, the server's own build ---------------------------------------------
const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, ...opts });
let started = run('sudo', ['-n', 'systemctl', 'start', 'postgresql']);
if (started.status !== 0) started = run('sudo', ['-n', 'service', 'postgresql', 'start']);
let ready = false;
for (let i = 0; i < 30 && !ready; i += 1) { ready = run('sudo', ['-n', '-u', 'postgres', 'psql', '-tAc', 'select 1']).status === 0; if (!ready) run('sleep', ['1']); }
if (!ready) die("the runner's Postgres did not come up");
const PW = 'throwaway-runner-only';
const setup = run('sudo', ['-n', '-u', 'postgres', 'psql', '-v', 'ON_ERROR_STOP=1',
  '-c', 'drop database if exists words_check', '-c', 'drop role if exists words_check',
  '-c', `create role words_check login password '${PW}'`, '-c', 'create database words_check owner words_check']);
if (setup.status !== 0) die('could not make the throwaway role and database: ' + String(setup.stderr).slice(0, 200));
const built = run('pnpm', ['--filter', '@writer-studio/server', 'build'], { cwd: ROOT });
if (built.status !== 0) die('the server did not build: ' + String(built.stdout + built.stderr).slice(0, 600));

const DATABASE_URL = `postgres://words_check:${PW}@127.0.0.1:5432/words_check`;
const PORT = 3917;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const INVITE = 'ci-check-invite';
const PASS = 'ci-check-pass-1';
let server = null;
let serverLog = '';
async function startServer() {
  const env = { ...process.env, DATABASE_URL, SESSION_SECRET: 'ci-check-only', PORT: String(PORT), INVITE_CODES: INVITE };
  delete env.NODE_ENV;
  server = spawn(process.execPath, [path.join(ROOT, 'apps', 'server', 'dist', 'index.js')], { env, cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
  server.stdout.on('data', (d) => { serverLog += d; });
  server.stderr.on('data', (d) => { serverLog += d; });
  for (let i = 0; i < 150; i += 1) {
    try { if ((await fetch(`${ORIGIN}/healthz`)).ok) return; } catch { /* not yet */ }
    await sleep(200);
  }
  die('the server did not answer: ' + serverLog.slice(-600));
}
async function stopServer() {
  if (!server) return;
  const gone = new Promise((r) => server.once('exit', r));
  server.kill('SIGKILL');
  await gone;
  server = null;
}

let db = null;
let nth = 0;
async function makeAccount(tag) {
  const email = `${tag}-${Date.now()}-${(nth += 1)}@example.test`;
  const res = await fetch(`${ORIGIN}/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: J({ email, password: PASS, name: tag, code: INVITE, adult: true }) });
  if (!res.ok) throw new Error(`register ${tag}: ${res.status}`);
  return { email, id: (await res.json()).id };
}
const idOf = async (email) => (await db.query('select id from users where email = $1', [email])).rows[0]?.id;
const holds = async (userId, marker) => (await db.query('select count(*)::int as n from journal_entries where user_id = $1 and text like $2', [userId, `%${marker}%`])).rows[0].n;
const anyoneHolds = async (marker) => (await db.query('select count(*)::int as n from journal_entries where text like $1', [`%${marker}%`])).rows[0].n;

// --- the browser's side --------------------------------------------------------------------------------------------
function helpers(app) {
  const ev = (js) => app.evalJs(js);
  const wait = (expr, what, timeout = 20000) => app.waitFor(expr, { label: what, timeout });
  const reach = (sel) => `(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getClientRects().length); if (!e || e.disabled) return null; e.scrollIntoView({ block: 'nearest' });
    const r = e.getBoundingClientRect(), s = getComputedStyle(e), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y);
    return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && t && (t === e || e.contains(t)) ? { x, y } : null; })()`;
  const clickAt = async (p) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(40); await app.mouseUp(p.x, p.y); };
  const press = async (sel) => { await wait(`!!(${reach(sel)})`, `a pointer can reach ${sel}`); await clickAt(await ev(reach(sel))); };
  const pressText = async (text) => {
    const at = `(() => { const e = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === ${J(text)} && b.getClientRects().length); if (!e || e.disabled) return null;
      const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y); return t && (t === e || e.contains(t)) ? { x, y } : null; })()`;
    await wait(`!!(${at})`, `a pointer can reach the ${text} button`);
    await clickAt(await ev(at));
  };
  const fill = async (sel, text) => { await press(sel); await app.type(text); };
  const settle = async () => { await wait("!document.querySelector('.wz-splash')", 'the splash gone'); await sleep(700); };
  const boot = async () => { await app.goto('/'); await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold', '50'); true"); await app.reload(); await settle(); };
  const reload = async () => { await app.reload(); await sleep(300); await settle(); };
  const home = async () => { await ev("location.hash = '#/'; true"); await wait("!!document.querySelector('.wz-arrival')", 'the front door'); await sleep(500); };
  const write = (text) => ev(`window.wrizoCreateJournalPage({ text: ${J(text)}, projectId: null, origin: 'loose', source: 'page' }).id`);
  const syncNow = async () => { await ev("window.dispatchEvent(new Event('online')); true"); await sleep(1500); };
  const me = () => ev("fetch('/auth/me', { credentials: 'include' }).then((r) => r.ok)");
  // [piece D, E-row mend, Dec 6] THE OLD WAIT SPENT THE VERY BUDGET IT WAS WAITING WITH. It asked /auth/me every 100 ms, up to 100 times, and every /auth route is under ONE limiter (authRouter.use(rateLimit(20, 60_000)):
  // twenty requests a minute for the whole address). A sign-in is a bcryptjs hash on the server; alone it answers in a second or two, but in a ten-shard crowd it takes seconds, and each second was ten more asks. The budget
  // ran out, /auth/me answered 429, `r.ok` read false, and the wait read that as 'not yet' until its ten seconds ended: 'the session never became true'. (L57's last round: scenario E, signing A in again after B's sign-out;
  // every E row before it passed; green alone twice, because alone the hash is fast and the asks are few.) The wait now follows the STATE and asks the server rarely: the gap between asks GROWS (0.4 s, 0.8 s, 1.6 s,
  // then 3 s), so a slow answer costs a handful of asks, not a hundred; a 429 is told apart from 'not yet' and named; the form's own error is a real answer and is thrown with its words. The only clock left is a
  // hang guard of two minutes that no healthy run comes near; it names itself, so a hang is never read as a timing pass or fail. Row T below holds it: a sign-in held up four seconds still lands.
  // old line, parked verbatim:
  // const untilMe = async (want) => { for (let i = 0; i < 100; i += 1) { if ((await me()) === want) return; await sleep(100); } throw new Error('the session never became ' + want); };
  const untilMe = async (want) => {
    const started = Date.now();
    let gap = 400;
    for (;;) {
      const got = await ev("fetch('/auth/me', { credentials: 'include' }).then((r) => r.status)");
      if (got === 200 && want === true) return;
      if (got !== 200 && got !== 429 && want === false) return;
      if (want === true) {
        const said = await ev("(() => { const d = document.querySelector('.wz-popout .wz-error'); return d ? d.textContent : ''; })()");
        if (said) throw new Error('the form answered with an error, so the session cannot come: ' + said);
      }
      if (Date.now() - started > 120000) throw new Error('HANG GUARD: no answer in two minutes (wanted the session ' + want + ', /auth/me said ' + got + '); the server did not settle, this is not a timing pass or fail');
      await sleep(gap);
      gap = Math.min(gap * 2, 3000);
    }
  };
  const SIGNIN = '.wz-popout[data-popout="signin"]';
  const CREATE = '.wz-popout[data-popout="account"]';
  const toSignin = async () => { await home(); if (!(await ev(`!!document.querySelector(${J(SIGNIN)})`))) await press('.wz-arrival-signin'); await wait(`!!document.querySelector(${J(`${SIGNIN} input[name="email"]`)})`, 'the sign-in form'); await sleep(400); };
  const signIn = async (who) => {
    await toSignin();
    await fill(`${SIGNIN} input[name="email"]`, who.email);
    await fill(`${SIGNIN} input[name="password"]`, PASS);
    await press(`${SIGNIN} button[type="submit"]`);
    await untilMe(true);
    await sleep(1800);
  };
  const createAccount = async () => {
    const email = `made-${Date.now()}-${(nth += 1)}@example.test`;
    await toSignin();
    await press(`${SIGNIN} .wz-popout-switch`);
    await wait(`!!document.querySelector(${J(`${CREATE} input[name="email"]`)})`, 'the sign-up form');
    await sleep(400);
    await fill(`${CREATE} .wz-fieldcol input:nth-child(1)`, 'Maker');
    await fill(`${CREATE} input[name="email"]`, email);
    await fill(`${CREATE} input[name="new-password"]`, PASS);
    await fill(`${CREATE} .wz-fieldcol input:nth-child(4)`, INVITE);
    await press(`${CREATE} .wz-adult-box`);
    await press(`${CREATE} button[type="submit"]`);
    await untilMe(true);
    await sleep(1800);
    return { email, id: await idOf(email) };
  };
  // the front door lies over the header's corner, so no pointer reaches Sign out there: it is pressed on an ordinary screen (behind the corner's "..." where a desk frame folds it away)
  const signOut = async () => {
    await ev("location.hash = '#/drawers'; true");
    await wait("!document.querySelector('.wz-arrival')", 'an ordinary screen');
    await sleep(900);
    if (await ev("!!document.querySelector('.gh-corner-glyph')")) await press('.gh-corner-glyph');
    await pressText('Sign Out'); await untilMe(false); await sleep(900);
  };
  const asked = () => ev("!!document.querySelector('[data-kept-words]')");
  const answer = async (which) => { await press(`[data-kept-words] [data-kept-${which}]`); await sleep(900); };
  const inWorking = (marker) => ev(`(localStorage.getItem('writer-studio-journal-entries') || '').includes(${J(marker)})`);
  // PARKED (Fable, Dec 24: storage step 2, what is set aside for another writer is a row of the device database). Was, verbatim:
  //   const onDevice = (marker) => ev(`Object.keys(localStorage).some((k) => (localStorage.getItem(k) || '').includes(${J(marker)}))`);
  const onDevice = (marker) => ev(`(async () => { const M = ${J(marker)}; if (Object.keys(localStorage).some((k) => (localStorage.getItem(k) || '').includes(M))) return true;
    return new Promise((done) => { const o = indexedDB.open('wrizo-store-v1'); o.onerror = () => done(false); o.onsuccess = () => { const db = o.result; if (!db.objectStoreNames.contains('aside')) { db.close(); done(false); return; }
      const r = db.transaction('aside', 'readonly').objectStore('aside').getAll(); r.onsuccess = () => { db.close(); done(JSON.stringify(r.result).includes(M)); }; r.onerror = () => { db.close(); done(false); }; }; }); })()`);
  const locked = () => ev("!!localStorage.getItem('wz.signedOutHere') && !!document.querySelector('.wz-arrival[data-locked=\"true\"]')");
  const endSession = () => ev("fetch('/auth/logout', { method: 'POST', credentials: 'include' }).then((r) => r.status)");
  return { ev, wait, press, boot, reload, home, write, syncNow, signIn, createAccount, signOut, asked, answer, inWorking, onDevice, locked, endSession };
}

// each scenario: a fresh server (its sign-in rate limit starts again) and a fresh browser profile (a device nobody has used)
async function scenario(label, body) {
  try {
    await stopServer();
    await startServer();
    await withHarness(async (app) => { await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.pathname.indexOf('/m/') === 0 && !/[?&]anew/.test(location.search)) history.replaceState(history.state, '', location.pathname + (location.search ? location.search + '&' : '?') + 'anew=0' + location.hash);" }); const h = helpers(app); await h.boot(); await body(h, app); }, { targetUrl: ORIGIN, room: 'night' });
  } catch (e) {
    say('HARNESS ERROR ' + ((e && e.stack) || e));
    ok(`${label} ran to its end`, false, String((e && e.message) || e).slice(0, 300));
  }
}

await startServer();
db = new Client({ connectionString: DATABASE_URL });
await db.connect();

await scenario('N', async (h) => {
  const b = await makeAccount('bee');
  const c = await makeAccount('cee');
  await h.write('ZZ-N signed out words');
  await h.reload();
  await h.signIn(b);
  await h.write('ZZ-Nb written by bee');
  await h.syncNow();
  ok('N0 control: what B writes signed in reaches B', (await holds(b.id, 'ZZ-Nb')) === 1);
  ok('N1 signed-out words are not in the account she signs in to', (await holds(b.id, 'ZZ-N signed')) === 0);
  ok('N2 one question is asked, with both answers', await h.ev("!!document.querySelector('[data-kept-words] [data-kept-add]') && !!document.querySelector('[data-kept-words] [data-kept-notmine]')"));
  ok('N3 neither answer is chosen for her', await h.ev("!!document.querySelector('[data-kept-words]') && !document.activeElement?.matches?.('[data-kept-add], [data-kept-notmine]')"));
  ok('N4 the question shows none of the words', await h.ev("!!document.querySelector('[data-kept-words]') && !document.querySelector('[data-kept-words]').textContent.includes('ZZ-N')"));
  await h.answer('notmine');
  await h.syncNow();
  ok('N5 "Not mine": still in no account', (await anyoneHolds('ZZ-N signed')) === 0);
  ok('N6 "Not mine": still on this device, out of her pages', (await h.onDevice('ZZ-N signed')) && !(await h.inWorking('ZZ-N signed')));
  await h.reload();
  ok('N7 she is not asked again', !(await h.asked()));
  await h.signOut();
  ok('N8 sign-out deletes nothing of it', await h.onDevice('ZZ-N signed'));
  await h.signIn(c);
  ok('N9 the next account is asked', await h.asked());
  await h.answer('add');
  await h.syncNow();
  ok('N10 "Add them": the words are in that account', (await holds(c.id, 'ZZ-N signed')) === 1 && (await holds(b.id, 'ZZ-N signed')) === 0);
});

await scenario('S', async (h) => {
  await h.write('ZZ-S written this sitting');
  const made = await h.createAccount();
  await h.syncNow();
  ok('S1 Create Account on the page that wrote them: no question', !(await h.asked()));
  ok('S2 and they are in the new account', (await holds(made.id, 'ZZ-S')) === 1);
});

await scenario('R', async (h) => {
  await h.write('ZZ-R from before a reload');
  await h.reload();
  const made = await h.createAccount();
  await h.syncNow();
  ok('R1 after a reload Create Account asks', await h.asked());
  ok('R2 and nothing is in the new account before the answer', (await holds(made.id, 'ZZ-R')) === 0);
});

await scenario('E', async (h) => {
  const a = await makeAccount('ay');
  const b = await makeAccount('bee');
  await h.signIn(a);
  await h.syncNow();
  await h.endSession();
  await h.write('ZZ-E unsent words of ay');
  await h.syncNow();
  await h.home();
  ok('E1 an ended session locks the device', await h.locked());
  ok('E2 and removes nothing', await h.inWorking('ZZ-E'));
  await h.reload();
  ok('E3 it stays locked after a reload', await h.locked());
  await h.signIn(b);
  await h.write('ZZ-Eb written by bee');
  await h.syncNow();
  ok('E4 control: B\'s own words reach B', (await holds(b.id, 'ZZ-Eb')) === 1);
  ok('E5 another account gets none of A\'s unsent words', (await holds(b.id, 'ZZ-E unsent')) === 0);
  ok('E6 and is shown none of them', !(await h.inWorking('ZZ-E unsent')) && !(await h.asked()));
  ok('E7 they are still on the device', await h.onDevice('ZZ-E unsent'));
  await h.signOut();
  ok('E8 B\'s sign-out leaves them', await h.onDevice('ZZ-E unsent'));
  await h.signIn(a);
  await h.syncNow();
  ok('E9 they go into A\'s account when A returns, unasked', (await holds(a.id, 'ZZ-E unsent')) === 1 && !(await h.asked()));
});

await scenario('O', async (h) => {
  const a = await makeAccount('ay');
  await h.signIn(a);
  await h.syncNow();
  await stopServer();
  await h.write('ZZ-O written with no connection');
  await h.syncNow();
  await h.home();
  ok('O1 no connection locks nothing', !(await h.ev("!!localStorage.getItem('wz.signedOutHere')")) && (await h.inWorking('ZZ-O')));
  await startServer();
  await h.syncNow();
  await h.syncNow();
  ok('O2 and it is sent when the connection is back', (await holds(a.id, 'ZZ-O')) === 1);
});

await scenario('I', async (h) => {
  const wrote = await h.ev("!!window.wrizoIntake && (window.wrizoIntake.write({ text: 'ZZ-I kept intake words', theme: 'machina' }), true)");
  ok('I1 the intake has its own record', wrote && (await h.onDevice('ZZ-I')));
  ok('I2 in no synced collection', wrote && !(await h.inWorking('ZZ-I')));
  // SUCCESSOR, Dec 17 (FIX, the intake on for everyone): with it on, a device holding only the intake's words goes back to the 100-word screen with them. I4 reads the ordinary Create Account, so from this reload the device is off.
  await h.ev("localStorage.setItem('wrizo-intake', '0'); true");
  await h.reload();
  ok('I3 it survives a reload', wrote && (await h.onDevice('ZZ-I')));
  const made = await h.createAccount();
  await h.syncNow();
  ok('I4 after a reload Create Account asks', await h.asked());
  ok('I5 nothing is in the account before the answer', wrote && (await anyoneHolds('ZZ-I')) === 0);
  if (await h.asked()) { await h.answer('add'); await h.syncNow(); }
  ok('I6 "Add them": one Page in the account', (await holds(made.id, 'ZZ-I')) === 1);
  await h.signOut();
  await h.ev("window.wrizoIntake?.write({ text: 'ZZ-J written on a locked device', theme: 'plateau' }); true");
  await h.reload();
  ok('I7 on a signed-out device it is still kept', await h.onDevice('ZZ-J'));
});

await scenario('W', async (h, app) => {
  const b = await makeAccount('bee');
  await h.write('ZZ-W seen by two windows');
  await h.reload();
  // asked for as a person's own act (userGesture), or the browser blocks it as a pop-up
  const opened = (await app.cdp('Runtime.evaluate', { expression: "(window.__other = window.open(location.origin + '/#/', 'other', 'width=900,height=700')) !== null", userGesture: true, returnByValue: true })).result.value === true;
  ok('W0 a second window opens', opened);
  await h.wait("!!window.__other && !!window.__other.wrizoFlushNow", 'the second window ready');
  await h.signIn(b);
  await h.ev("(window.__other && window.__other.wrizoFlushNow && window.__other.wrizoFlushNow(), true)");
  await sleep(600);
  await h.syncNow();
  ok('W1 the open window cannot write the set-aside words back', !(await h.inWorking('ZZ-W')));
  ok('W2 and they are in no account', (await anyoneHolds('ZZ-W')) === 0);
});

// M  the phone's Sign In (/?back=m) leaves for /m/ the moment it succeeds (MOBILE-B, mobile/16-signin-return): the one question is answered BEFORE she leaves (Fable, Dec 5, 7:59 pm: "say which in your tip's report, with a check")
await scenario('M', async (h) => {
  const b = await makeAccount('bee');
  await h.write('ZZ-M words from before the phone sign-in');
  await h.reload();
  await h.ev("history.replaceState(null, '', '/?back=m#/'); true");
  await h.signIn(b);
  const stood = await h.ev("location.pathname");
  const askedNow = await h.asked();
  ok('M1 she is still on the desk, and the question is up', stood === '/' && askedNow, { stood, askedNow });
  ok('M2 and nothing is in her account before the answer', (await holds(b.id, 'ZZ-M')) === 0);
  if (askedNow) await h.answer('add');
  let gone = false;
  try { await h.wait("location.pathname === '/m/'", 'the phone page', 12000); gone = true; } catch { /* stays */ }
  ok('M3 after her answer she is taken to /m/', askedNow && gone);
  ok('M4 and "Add them" took the words into her pages', gone && (await h.inWorking('ZZ-M')));
});

// T  the wait is not a clock (TRUST piece D, E-row mend, Dec 6; Fable, 2:26 am: "a wait on the state, not the clock"). A sign-in held up four seconds, as a ten-shard crowd holds the server's password hash up,
// must still land. The old wait asked /auth/me every 100 ms and so spent the limiter's twenty asks a minute inside those four seconds, then read the 429s as 'not yet' for ten seconds and threw. The page itself
// delays the login answer (nothing on the server changes), so this row fails the same way on every machine, not only in a crowd.
await scenario('T', async (h) => {
  const a = await makeAccount('tee');
  await h.ev("(() => { const f = window.fetch.bind(window); window.fetch = (u, o) => { const url = String((u && u.url) || u); return url.includes('/auth/login') ? new Promise((r) => setTimeout(r, 4000)).then(() => f(u, o)) : f(u, o); }; return true; })()");
  let landed = false; let said = '';
  try { await h.signIn(a); landed = true; } catch (e) { said = String((e && e.message) || e).slice(0, 200); }
  ok('T1 a sign-in held up four seconds still lands (the wait follows the session, not a clock)', landed, said);
});

await db.end();
await stopServer();
const failed = checks.filter((c) => !c.pass).length;
say(`\n${NAME}: ${failed ? 'FAIL' : 'PASS'} (${checks.length - failed}/${checks.length})`);
process.exit(failed ? 1 : 0);
