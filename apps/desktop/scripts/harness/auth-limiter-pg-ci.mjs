// THE /auth LIMITER ON A REAL SERVER (TRUST, Fable Dec 6, 4:55 am: the limiter plan, GO). The unit (auth-limiter-unit.mjs) reads the code; this runs it: the real server on a real Postgres, an address behind which many writers sit.
// A hosted runner only (it starts the runner's own Postgres, the recipe of signed-out-words-pg-ci.mjs). Elsewhere it checks nothing and says so.
//   G  the two that guess (login, register) share ONE bucket of 60 a minute per address; the 61st is refused WITH Retry-After; /auth/me is not in it (still answers while the bucket is refused)
//   W  a page that has just signed in is signed in even when the session is slow to save (L65, Dec 9: F-flux met a 401). The session's insert is held 1.5 s by a trigger in the runner's database
//   L  /auth/me is loose: a hundred asks from one address, signed in and not, none refused (it was 20 a minute for everything)
//   X  the email throttle (8 wrong, then one a minute) answers a real and an unknown address the same, and says when to come back
//   B  a start that draws a 429 on a LIVE session shows no sign-in door, retries after Retry-After, and lands signed in; one that keeps drawing it says Wrizo is busy and offers Try again, which lands her
//   gh workflow run harness.yml --ref ci/actions-harness -f ref=<full sha> -f files=auth-limiter-pg-ci.mjs -f leg=default -f shards=1
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fsx from 'node:fs';
import os from 'node:os';

const say = (s) => process.stdout.write(s + '\n');
const NAME = 'AUTH-LIMITER-PG-CI VERIFY';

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

const post = (p, body, cookie) => fetch(ORIGIN + p, { method: 'POST', headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) }, body: J(body) });
const meWith = (cookie) => fetch(ORIGIN + '/auth/me', { headers: cookie ? { cookie } : {} });
const cookieOf = (res) => (res.headers.getSetCookie?.() || []).map((c) => c.split(';')[0]).join('; ');

// each scenario: a fresh server (its limiter starts again)
async function fresh(label, body) {
  try { await stopServer(); await startServer(); await body(); }
  catch (e) { say('HARNESS ERROR ' + ((e && e.stack) || e)); ok(label + ' ran to its end', false, String((e && e.message) || e).slice(0, 300)); }
}

await startServer();
db = new Client({ connectionString: DATABASE_URL });
await db.connect();

await fresh('G', async () => {
  const a = await makeAccount('gee');                 // one register: one ask of the bucket
  let allowed = 1; let refused = null;
  for (let i = 0; i < 80 && !refused; i += 1) {
    const r = await post('/auth/login', { email: 'nobody-' + i + '-' + Date.now() + '@example.test', password: 'x'.repeat(10) });
    if (r.status === 429) refused = r; else allowed += 1;
  }
  const after = refused ? Number(refused.headers.get('retry-after')) : null;
  ok('G1 login and register share one bucket of 60: the 61st ask is the first refused', allowed === 60 && !!refused, { allowed });
  ok('G2 the refusal says when to come back (Retry-After, whole seconds, 1 to 60)', Number.isInteger(after) && after >= 1 && after <= 60, { after });
  const me = await meWith('');
  ok('G3 /auth/me is not in that bucket: it still answers (not signed in) while login is refused', me.status === 401, { status: me.status });
  void a;
});

await fresh('L', async () => {
  const a = await makeAccount('ell');
  const login = await post('/auth/login', { email: a.email, password: PASS });
  await login.text();   // the session is saved once the whole reply is in
  const cookie = cookieOf(login);
  let signedInRefused = 0; let anonRefused = 0; let signedInOk = 0;
  for (let i = 0; i < 100; i += 1) { const r = await meWith(cookie); if (r.status === 429) signedInRefused += 1; else if (r.status === 200) signedInOk += 1; }
  for (let i = 0; i < 100; i += 1) { const r = await meWith(''); if (r.status === 429) anonRefused += 1; }
  ok('L1 a hundred asks of /auth/me from one signed-in writer: none refused, all answered', signedInRefused === 0 && signedInOk === 100, { signedInRefused, signedInOk });
  ok('L2 a hundred asks from one address with no session: none refused', anonRefused === 0, { anonRefused });
});

await fresh('X', async () => {
  const real = await makeAccount('ex');
  const ghost = 'ghost-' + Date.now() + '@example.test';
  const bodies = {};
  for (const [tag, email] of [['real', real.email], ['ghost', ghost]]) {
    let last = null;
    for (let i = 0; i < 9; i += 1) last = await post('/auth/login', { email, password: 'wrong-' + i + '-password' });
    bodies[tag] = { status: last.status, text: await last.text(), after: last.headers.get('retry-after') };
  }
  ok('X1 eight wrong tries, then the ninth is refused, for a real account', bodies.real.status === 429, bodies.real);
  ok('X2 an unknown address is refused the same way, with the same words', bodies.ghost.status === 429 && bodies.ghost.text === bodies.real.text, bodies);
  ok('X3 and both say when to come back', Number(bodies.real.after) >= 1 && Number(bodies.ghost.after) >= 1, bodies);
  const right = await post('/auth/login', { email: real.email, password: PASS });
  ok('X4 the right password is refused too while throttled (never a way round it)', right.status === 429, { status: right.status });
});

// B  the page's own boot, on a live session
const pageSide = (app) => {
  const ev = (js) => app.evalJs(js);
  const wait = (expr, what, timeout = 20000) => app.waitFor(expr, { label: what, timeout });
  return { ev, wait };
};
async function signedInPage(app, a) {
  const { ev, wait } = pageSide(app);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold', '50'); true");
  // the whole reply, as the app reads it: the server holds its last byte until the session is saved, and the status arrives before that
  const res = await ev(`fetch('/auth/login', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: ${J(a.email)}, password: ${J(PASS)} }) }).then(async (r) => { await r.text(); return r.status; })`);
  if (res !== 200) throw new Error('the page could not sign in: ' + res);
  const mine = await ev("fetch('/auth/me', { credentials: 'include' }).then((r) => r.status)");
  if (mine !== 200) throw new Error('the page signed in but /auth/me answered ' + mine);
  await app.reload();
  try { await wait("!document.querySelector('.wz-arrival')", 'a signed-in start leaves the front door', 25000); }
  catch (e) { const seen = await ev("({ hash: location.hash, signin: !!document.querySelector('.wz-arrival-signin'), open: [...document.querySelectorAll('.wz-arrival-open')].map((b) => b.tagName + (b.disabled ? ':disabled' : '')), me: null })"); throw new Error(String(e.message).slice(0, 120) + ' | ' + JSON.stringify(seen)); }
  return { ev, wait };
}
// from here on, every document starts with /auth/me answered 429 (Retry-After: 1) until window.__meLet is set
const SHIM = `(() => { if (window.__meShim) return; window.__meShim = true; window.__meCalls = 0; const f = window.fetch.bind(window);
  window.fetch = (u, o) => { const url = String((u && u.url) || u);
    if (url.includes('/auth/me') && !window.__meLet) { window.__meCalls += 1; return Promise.resolve(new Response('{"error":"Too many requests. Try again shortly."}', { status: 429, headers: { 'Retry-After': '1', 'content-type': 'application/json' } })); }
    return f(u, o); }; })()`;

async function withPage(label, body) {
  try {
    await stopServer(); await startServer();
    await withHarness(async (app) => { await body(app); }, { targetUrl: ORIGIN, room: 'night' });
  } catch (e) { say('HARNESS ERROR ' + ((e && e.stack) || e)); ok(label + ' ran to its end', false, String((e && e.message) || e).slice(0, 300)); }
}

await withPage('B1', async (app) => {
  const a = await makeAccount('bee');
  const { ev, wait } = await signedInPage(app, a);
  // the first two asks of every new document are refused; the third goes through
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: SHIM.replace('!window.__meLet', 'window.__meCalls < 2 && !window.__meLet') });
  await app.reload();
  let doorSeen = false; let landed = false;
  for (let i = 0; i < 300 && !landed; i += 1) {   // up to about 30 s: two refusals of a second each, then the boot's own hold
    if (await ev("!!document.querySelector('.wz-arrival-signin')")) doorSeen = true;
    landed = await ev("!document.querySelector('.wz-arrival')");
    if (!landed) await sleep(100);
  }
  const calls = await ev('window.__meCalls');
  ok('B1 a start refused twice shows no sign-in door at any moment on a live session', !doorSeen, J({ doorSeen }));
  // the counter lives in the document: it counts the refusals this document drew (at least one), and landing after a refusal on a live session is only possible by asking again
  ok('B2 it asks again after Retry-After and lands signed in', landed && calls >= 1, J({ landed, calls }));
  void wait;
});

await withPage('B2', async (app) => {
  const a = await makeAccount('bee2');
  const { ev, wait } = await signedInPage(app, a);
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: SHIM });
  await app.reload();
  let doorSeen = false; let said = false;
  for (let i = 0; i < 480 && !said; i += 1) {   // up to about 48 s: the line is due at about 30
    if (await ev("!!document.querySelector('.wz-arrival-signin')")) doorSeen = true;
    said = await ev("!!document.querySelector('[data-start-busy]') && !!document.querySelector('[data-start-busy] button')");
    if (!said) await sleep(100);
  }
  ok('B3 a start that keeps being refused says Wrizo is busy and offers Try again, and never the door', said && !doorSeen, J({ said, doorSeen }));
  if (said) {
    await ev('window.__meLet = true; true');
    await ev("document.querySelector('[data-start-busy] button').click(); true");
    await wait("!document.querySelector('.wz-arrival') && !document.querySelector('[data-start-busy]')", 'signed in after Try again', 15000);
    ok('B4 "Try again" lands her signed in, and the line is gone', true);
  }
});

// W  the sign-in step the B and F scenes use, with the session save held back
await withPage('W1', async (app) => {
  const a = await makeAccount('slow');
  await db.query("create or replace function slow_session() returns trigger language plpgsql as 'begin perform pg_sleep(1.5); return new; end'");
  await db.query('create trigger slow_session before insert on session for each row execute function slow_session()');
  const NAME_W = 'W1 with the session save held back, the sign-in step still finds her signed in';
  try { await signedInPage(app, a); ok(NAME_W, true); }
  catch (e) { ok(NAME_W, false, String(e.message).slice(0, 200)); }
  finally { await db.query('drop trigger slow_session on session'); }
});

// F  FRAMES (Fable, Dec 6, 6:13 am: "the busy line over a held start at 1366, in Arbor and in Flux, so I can see it stands above the splash and reads"): a live session whose start keeps being refused, after the wait.
// Saved where the Actions artifact keeps them: $RUNNER_TEMP/suite/auth-limiter-frames.
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'auth-limiter-frames');
fsx.mkdirSync(FRAMES, { recursive: true });
for (const [theme, name] of [['plateau', 'arbor'], ['flux', 'flux']]) {
  await withPage('F-' + name, async (app) => {
    const a = await makeAccount('frame-' + name);
    const { ev, wait } = await signedInPage(app, a);
    await ev("window.wrizoTheme.set(" + J(theme) + "); true");
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false });
    await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: SHIM });
    await app.reload();
    let said = false;
    for (let i = 0; i < 480 && !said; i += 1) { said = await ev("!!document.querySelector('[data-start-busy] button')"); if (!said) await sleep(100); }
    await sleep(600);
    if (said) fsx.writeFileSync(path.join(FRAMES, 'AUTH-LIMITER-busy-' + name + '-1366.png'), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    const stands = await ev("(() => { const e = document.querySelector('[data-start-busy]'); if (!e) return null; const r = e.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { onTop: !!top && e.contains(top), w: Math.round(r.width), h: Math.round(r.height) }; })()");
    ok('F' + (name === 'arbor' ? '1' : '2') + ' the busy line stands above the screen at 1366 in ' + name + ' and a frame is saved', said && !!stands && stands.onTop === true, J({ said, stands }));
    void wait;
  });
}

await db.end();
await stopServer();
const failed = checks.filter((c) => !c.pass).length;
say(`\n${NAME}: ${failed ? 'FAIL' : 'PASS'} (${checks.length - failed}/${checks.length})`);
process.exit(failed ? 1 : 0);
