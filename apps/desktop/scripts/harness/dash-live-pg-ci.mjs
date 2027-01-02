// TRUST: THE DASHBOARD GOES LIVE, ON THE REAL SERVER (Fable, Dec 30, 4:52 pm, item 4: "Your checks on a real Postgres, the boot log"). The built server, started as Railway starts it, on the runner's own Postgres.
//   P1  the boot log: the wall is built before the server listens, and nothing failed
//   P2  the wall: the three tables of totals, the four roles (only dash_read can sign in), the two daily counters
//   P3  a first step before any account: 204, one added, no cookie; an unknown word is refused
//   P4  without the owner's two settings there is no owner route: every such address answers exactly as a made-up one does ("Not found" signed in, "Not authenticated" signed out)
//   P5  with them: signed out and another writer still get exactly a made-up address's answer (never a code box); the owner gets the code box, then, after the phone's code, all seven screens; every one is written down, and so is each asking of the lookup
//   P8  the page's own screens draw the server's answers: with nothing counted, and again after the job has filled past weeks
//   P6  the nightly job runs a minute after boot and fails nothing
//   P7  a database login that may not make roles: the wall fails with its code only, and the app still serves
// A hosted runner only; elsewhere it checks nothing and says so. Nothing here is a real secret: the passwords and the owner's secret are made for this run and the runner is destroyed after it.
//   gh workflow run harness.yml --ref ci/actions-harness -f ref=<full sha> -f files=dash-live-pg-ci.mjs -f leg=default -f shards=1
import { spawn, spawnSync } from 'node:child_process';
import { createHmac, randomBytes } from 'node:crypto';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const say = (s) => process.stdout.write(s + '\n');
const NAME = 'DASH-LIVE-PG-CI VERIFY';
if (process.env.WS_CI_RUNNER !== '1' || process.platform !== 'linux') {
  say('Not a hosted runner (WS_CI_RUNNER is not 1, or not Linux): there is no Postgres here to start, so nothing is checked.');
  say(`\n${NAME}: PASS (0 checks: skipped off a hosted runner)`);
  process.exit(0);
}

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..', '..', '..');
const { Client } = createRequire(path.join(ROOT, 'apps', 'server', 'package.json'))('pg');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); say(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 700)}`); };

const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, ...opts });
const psql = (...sql) => run('sudo', ['-n', '-u', 'postgres', 'psql', '-v', 'ON_ERROR_STOP=1', ...sql.flatMap((s) => ['-c', s])]);
// the dashboard's roles belong to the whole cluster: whatever an earlier check left is cleared first, its databases before the roles, and this check clears its own at the end
const DATABASES = ['live_check', 'plain_check', 'door_check', 'lookup_check', 'dash_check', 'counts_check', 'job_check', 'read_check', 'steps_check', 'route_check', 'tutor_check', 'storage_check', 'copies_check', 'out_check', 'outroute_check', 'staff_check', 'support_check', 'opened_check'];
const ROLES = [...DATABASES, 'dash_read', 'dash_fill', 'dash_note', 'dash_support'];
const clearAll = () => { for (const d of DATABASES) psql(`drop database if exists ${d} with (force)`); for (const r of ROLES) psql(`drop role if exists ${r}`); };

let server = null;
let log = '';
const PORT = 3923;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const INVITE = 'ci-check-invite';
const PASS = 'ci-check-pass-1';
async function startServer(database, extra = {}) {
  const env = { ...process.env, DATABASE_URL: `postgres://${database}:throwaway-runner-only@127.0.0.1:5432/${database}`, SESSION_SECRET: 'ci-check-only', PORT: String(PORT), INVITE_CODES: INVITE, ...extra };
  delete env.NODE_ENV;
  if (!('OWNER_ACCOUNT_ID' in extra)) { delete env.OWNER_ACCOUNT_ID; delete env.OWNER_CODE_SECRET; }
  log = '';
  server = spawn(process.execPath, [path.join(ROOT, 'apps', 'server', 'dist', 'index.js')], { env, cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
  server.stdout.on('data', (d) => { log += d; });
  server.stderr.on('data', (d) => { log += d; });
  for (let i = 0; i < 200; i += 1) {
    try { if ((await fetch(`${ORIGIN}/healthz`)).ok) { await sleep(200); return; } } catch { /* not yet */ }
    await sleep(200);
  }
  throw new Error('the server did not answer: ' + log.slice(-600));
}
/** The owner's screens as the app draws them, bundled from the source for this check: (screen, answer) => markup. */
async function pageScreens() {
  const desktop = path.join(ROOT, 'apps', 'desktop');
  const fromVite = createRequire(createRequire(path.join(desktop, 'package.json')).resolve('vite'));
  const out = await fromVite('esbuild').build({
    stdin: { contents: "import { createElement } from 'react';\nimport { renderToStaticMarkup } from 'react-dom/server';\nimport { OwnerScreens } from './owner/OwnerScreens';\nexport const draw = (screen, data) => renderToStaticMarkup(createElement(OwnerScreens, { screen, data, onGo() {}, look: async () => 'code' }));", resolveDir: path.join(desktop, 'src'), loader: 'ts' },
    bundle: true, platform: 'node', format: 'cjs', write: false, jsx: 'automatic', logLevel: 'silent', define: { 'process.env.NODE_ENV': '"production"' },
  });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', out.outputFiles[0].text)(mod, mod.exports, createRequire(path.join(desktop, 'package.json')));
  return mod.exports.draw;
}
async function stopServer() {
  if (!server || server.exitCode !== null) return;
  const gone = new Promise((r) => server.once('exit', r));
  server.kill('SIGTERM');
  await gone;
}
async function ask(method, route, body, cookie) {
  const r = await fetch(`${ORIGIN}${route}`, { method, headers: { Origin: ORIGIN, ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  let json = null; try { json = JSON.parse(text); } catch { /* not JSON */ }
  return { status: r.status, text, json, cookie: (r.headers.get('set-cookie') || '').split(';')[0] };
}
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function phoneCode(secret) {
  const bits = [...secret].map((c) => B32.indexOf(c).toString(2).padStart(5, '0')).join('');
  const key = Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2)));
  const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const mac = createHmac('sha1', key).update(msg).digest();
  const at = mac[mac.length - 1] & 0x0f;
  return String((mac.readUInt32BE(at) & 0x7fffffff) % 1000000).padStart(6, '0');
}
const NOT_FOUND = J({ error: 'Not found' });
const SCREENS = ['this_week', 'coming_back', 'writing', 'doors', 'first_steps', 'upkeep', 'support'];

async function main() {
  let started = run('sudo', ['-n', 'systemctl', 'start', 'postgresql']);
  if (started.status !== 0) started = run('sudo', ['-n', 'service', 'postgresql', 'start']);
  let ready = false;
  for (let i = 0; i < 30 && !ready; i += 1) { ready = run('sudo', ['-n', '-u', 'postgres', 'psql', '-tAc', 'select 1']).status === 0; if (!ready) run('sleep', ['1']); }
  if (!ready) throw new Error("the runner's Postgres did not come up");
  clearAll();
  const setup = psql("create role live_check login createrole password 'throwaway-runner-only'", 'create database live_check owner live_check',
    "create role plain_check login password 'throwaway-runner-only'", 'create database plain_check owner plain_check');
  if (setup.status !== 0) throw new Error('could not make the throwaway roles: ' + String(setup.stderr).slice(0, 300));
  const built = run('pnpm', ['--filter', '@writer-studio/server', 'build'], { cwd: ROOT });
  if (built.status !== 0) throw new Error('the server did not build: ' + String(built.stdout + built.stderr).slice(0, 600));

  await startServer('live_check');
  const wallAt = log.indexOf('dash wall: built'), listenAt = log.indexOf('server listening');
  ok('P1 the boot log: the wall is built before the server listens, and nothing failed', wallAt >= 0 && listenAt > wallAt && !/failed/i.test(log), log.slice(0, 600));

  const db = new Client({ connectionString: 'postgres://live_check:throwaway-runner-only@127.0.0.1:5432/live_check' });
  await db.connect();
  try {
    const tables = (await db.query("select table_schema || '.' || table_name as t from information_schema.tables where table_schema = 'dash' or table_name in ('first_steps_daily','tutor_daily') order by 1")).rows.map((r) => r.t);
    const roles = (await db.query("select rolname, rolcanlogin from pg_roles where rolname like 'dash\\_%' order by 1")).rows.map((r) => [r.rolname, r.rolcanlogin]);
    ok('P2 the wall: the three tables of totals, the two daily counters, and four roles of which only dash_read can sign in',
      J(tables) === J(['dash.copies', 'dash.opened', 'dash.totals', 'public.first_steps_daily', 'public.tutor_daily'])
      && J(roles) === J([['dash_fill', false], ['dash_note', false], ['dash_read', true], ['dash_support', false]]), J({ tables, roles }));

    const step = await ask('POST', '/api/first-step', { step: 'started' });
    const bad = await ask('POST', '/api/first-step', { step: 'left' });
    const rows = (await db.query('select step, n::int as n from first_steps_daily')).rows;
    ok('P3 a first step before any account: 204, one added, no cookie; an unknown word is refused',
      step.status === 204 && step.cookie === '' && bad.status === 400 && J(rows) === J([{ step: 'started', n: 1 }]), J({ step: step.status, cookie: step.cookie !== '', bad: bad.status, rows }));

    const register = (who) => ask('POST', '/auth/register', { email: `${who}@check.invalid`, password: PASS, adult: true, code: INVITE });
    const owner = await register('owner'), writer = await register('writer');
    if (owner.status >= 300 || writer.status >= 300) throw new Error(`register answered ${owner.status} and ${writer.status}`);
    const ownerId = (await db.query("select id from users where email = 'owner@check.invalid'")).rows[0].id;

    // a made-up address is the measure: what the app says to anyone about a thing that is not there
    const madeUp = async (who) => ({ GET: await ask('GET', '/api/owner/no-such-thing', null, who), POST: await ask('POST', '/api/owner/no-such-thing', {}, who) });
    const sameAs = (r, m) => r.status === m.status && r.text === m.text;
    const none = [];
    for (const who of [undefined, writer.cookie, owner.cookie]) {
      const m = await madeUp(who);
      const got = [await ask('GET', '/api/owner/screen/this_week', null, who), await ask('POST', '/api/owner/code', { code: '000000' }, who)];
      none.push({ same: sameAs(got[0], m.GET) && sameAs(got[1], m.POST), signedIn: who !== undefined, got: got.map((r) => r.status), text: got[0].text });
    }
    ok('P4 without the owner\'s two settings there is no owner route: it answers as a made-up address does, signed out or in', none.every((n) => n.same && (n.signedIn ? n.got.join() === '404,404' && n.text === NOT_FOUND : n.got.join() === '401,401')), J(none.map((n) => [n.signedIn, n.got, n.same])));

    await stopServer();
    const secret = [...randomBytes(32)].map((b) => B32[b % 32]).join('');
    // both handed in with a line break at the end, as a value piped from the clipboard arrives (the steps page sets them that way)
    await startServer('live_check', { OWNER_ACCOUNT_ID: `${ownerId}\r\n`, OWNER_CODE_SECRET: `${secret}\r\n` });
    const bootAt = Date.now();
    const signIn = (who) => ask('POST', '/auth/login', { email: `${who}@check.invalid`, password: PASS });
    const o = (await signIn('owner')).cookie, w = (await signIn('writer')).cookie;
    const strangers = [];
    for (const who of [undefined, w]) {
      const m = await madeUp(who);
      const got = [await ask('GET', '/api/owner/screen/this_week', null, who), await ask('GET', '/api/owner/screen/support', null, who),
        await ask('POST', '/api/owner/code', { code: phoneCode(secret) }, who), await ask('POST', '/api/owner/lookup', { email: 'writer@check.invalid' }, who)];
      strangers.push(...got.map((r, i) => ({ status: r.status, same: sameAs(r, i < 2 ? m.GET : m.POST), box: r.json?.error === 'code' || r.json?.error === 'wrong' })));
    }
    const before = await ask('GET', '/api/owner/screen/this_week', null, o);
    const code = await ask('POST', '/api/owner/code', { code: phoneCode(secret) }, o);
    const screens = {};
    for (const s of SCREENS) screens[s] = await ask('GET', `/api/owner/screen/${s}`, null, o);
    const look = await ask('POST', '/api/owner/lookup', { email: 'writer@check.invalid' }, o);
    const opened = (await db.query('select screen from dash.opened order by at')).rows.map((r) => r.screen);
    ok('P5 signed out and another writer get a made-up address\'s answer on every owner route (never a code box)', strangers.length === 8 && strangers.every((r) => r.same && !r.box), J(strangers.map((r) => [r.status, r.same])));
    // PARKED (Fable, Jan 1, 2027: Nick's yes to sentence 13), the old line verbatim:
    //> ok('P5 the owner gets the code box, then, after the phone\'s code, all seven screens, each written down; the lookup is not there',
    //> before.status === 401 && before.json?.error === 'code' && code.status === 204 && SCREENS.every((s) => screens[s].status === 200)
    //> && J(opened) === J(['sign_in', ...SCREENS]) && screens.support.json?.lookup === false && look.status === 404,
    //> J({ before: before.status, code: code.status, screens: SCREENS.map((s) => screens[s].status), opened, lookup: screens.support.json?.lookup, look: look.status }));
    // SUCCESSOR: the lookup answers the five facts for the whole address, and each asking is a line in the record too
    const after = (await db.query('select screen from dash.opened order by at')).rows.map((r) => r.screen);
    ok('P5 the owner gets the code box, then, after the phone\'s code, all seven screens and the lookup, each written down',
      before.status === 401 && before.json?.error === 'code' && code.status === 204 && SCREENS.every((s) => screens[s].status === 200)
      && J(opened.slice(0, 1 + SCREENS.length)) === J(['sign_in', ...SCREENS]) && after.length === 2 + SCREENS.length && screens.support.json?.lookup === true && look.status === 200 && look.json?.kind === 'found' && look.json.state === 'open' && look.json.lastSignedInOn === new Date().toISOString().slice(0, 10) && !/writer|@/.test(look.text),
      J({ before: before.status, code: code.status, screens: SCREENS.map((s) => screens[s].status), opened, after, lookup: screens.support.json?.lookup, look: [look.status, look.text] }));

    // P8: the page's own screens, bundled here, draw what this server answered
    const draw = await pageScreens();
    const undrawn = (answers) => SCREENS.flatMap((s) => {
      try {
        const words = draw(s, answers[s].json).replace(/<[^>]*>/g, ' ');
        return /undefined|NaN|\bnull\b|\[object/.test(words) || !words.trim() ? [[s, 'junk']] : [];
      } catch (e) { return [[s, String(e && e.message).slice(0, 120)]]; }
    });
    const empty = undrawn(screens);
    ok('P8 with nothing counted, the page draws all seven of the server\'s answers', empty.length === 0, J(empty));
    const day = (back) => new Date(Date.now() - back * 86400000).toISOString().slice(0, 10);
    const monday = (back) => { const d = new Date(Date.now() - back * 86400000); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
    const { Pool } = createRequire(path.join(ROOT, 'apps', 'server', 'package.json'))('pg');
    const pool = new Pool({ connectionString: 'postgres://live_check:throwaway-runner-only@127.0.0.1:5432/live_check' });
    const job = createRequire(import.meta.url)(path.join(ROOT, 'apps', 'server', 'dist', 'dashJob.js'));
    const done = await job.fillDashTotals(pool, day(0), { firstDay: monday(42), firstMonth: `${day(70).slice(0, 7)}-01`, firstDailyDay: monday(42) });
    await pool.end();
    const later = {};
    for (const s of SCREENS) later[s] = await ask('GET', `/api/owner/screen/${s}`, null, o);
    const filled = undrawn(later);
    ok('P8 after past weeks are filled, the page still draws all seven', done.wrote.length > 0 && SCREENS.every((s) => later[s].status === 200) && filled.length === 0, J({ wrote: done.wrote.length, filled, status: SCREENS.map((s) => later[s].status) }));

    await sleep(Math.max(0, 68000 - (Date.now() - bootAt)));
    ok('P6 the nightly job runs a minute after boot and fails nothing', /dash job: ran/.test(log) && !/dash job failed/.test(log), log.slice(-400));
    await stopServer();

    await startServer('plain_check');
    const who = await ask('POST', '/auth/register', { email: 'plain@check.invalid', password: PASS, adult: true, code: INVITE });
    ok('P7 a login that may not make roles: the wall fails with its code only, and the app still serves',
      // SUCCESSOR (Fable, Jan 1: the live app is such a login, and its boot now says in a word what is missing: scripts/dash-foundations.mjs). The old line, verbatim:
      //> /dash wall failed: 42501/.test(log) && /server listening/.test(log) && who.status < 300 && !/permission denied/i.test(log), J({ register: who.status, log: log.slice(0, 400) }));
      /dash wall failed: FOUNDATIONS/.test(log) && /server listening/.test(log) && who.status < 300 && !/permission denied/i.test(log), J({ register: who.status, log: log.slice(0, 400) }));
  } finally {
    await db.end().catch(() => {});
  }
}

try {
  await main();
} catch (e) {
  ok('the run itself', false, e && e.message ? e.message : String(e));
} finally {
  await stopServer().catch(() => {});
  clearAll();
}
const passed = checks.filter((c) => c.pass).length;
say(passed === checks.length && checks.length >= 10 ? `\n${NAME}: PASS (${checks.length} checks)` : `\n${NAME}: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && checks.length >= 10 ? 0 : 1);
