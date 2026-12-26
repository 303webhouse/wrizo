// SAVE A COPY AND THE WAY BACK (FIX; Fable's brief, Dec 26, red-first 7): the release before this one (L122, the client and server as they were) opens the same
// account, on a device that holds saved copies, and harms nothing. A hosted runner only: it builds that release from the history beside this one.
//   W1  this release saves a copy and syncs
//   W2  the old release, on the SAME device (its stores, its origin) against the same database, opens, shows the Page, and saves an edit of hers
//   W3  the old release on a new device signs in and does the same
//   W4  back on this release: the copy is there, letter for letter, and the server's row is what it was
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const say = (s) => process.stdout.write(s + '\n');
const NAME = 'FIX-SAVE-A-COPY-OLD-APP-PG-CI VERIFY';
if (process.env.WS_CI_RUNNER !== '1' || process.platform !== 'linux') {
  say('Not a hosted runner (WS_CI_RUNNER is not 1, or not Linux): there is no Postgres here to start, so nothing is checked.');
  say(`\n${NAME}: PASS (0 checks: skipped off a hosted runner)`);
  process.exit(0);
}
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..', '..', '..');
const { Client } = createRequire(path.join(ROOT, 'apps', 'server', 'package.json'))('pg');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const checks = [];
const ok = (name, pass, detail = '') => { checks.push(!!pass); say(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 700)}`); };
const die = (why) => { say(`\n${NAME}: FAIL - ${why}`); process.exit(1); };

const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, ...opts });
if (run('sudo', ['-n', 'systemctl', 'start', 'postgresql']).status !== 0) run('sudo', ['-n', 'service', 'postgresql', 'start']);
let ready = false;
for (let i = 0; i < 30 && !ready; i += 1) { ready = run('sudo', ['-n', '-u', 'postgres', 'psql', '-tAc', 'select 1']).status === 0; if (!ready) run('sleep', ['1']); }
if (!ready) die("the runner's Postgres did not come up");
const PW = 'throwaway-runner-only';
if (run('sudo', ['-n', '-u', 'postgres', 'psql', '-v', 'ON_ERROR_STOP=1', '-c', 'drop database if exists old_check', '-c', 'drop role if exists old_check', '-c', `create role old_check login password '${PW}'`, '-c', 'create database old_check owner old_check']).status !== 0) die('could not make the throwaway database');
if (run('pnpm', ['--filter', '@writer-studio/server', 'build'], { cwd: ROOT }).status !== 0) die('the server did not build');
const DATABASE_URL = `postgres://old_check:${PW}@127.0.0.1:5432/old_check`;
const PORT = 3927, ORIGIN = `http://127.0.0.1:${PORT}`, INVITE = 'ci-check-invite', PASS = 'ci-check-pass-1';
const env = { ...process.env, DATABASE_URL, SESSION_SECRET: 'ci-check-only', PORT: String(PORT), INVITE_CODES: INVITE };
delete env.NODE_ENV;
let serverLog = '';
let server = spawn(process.execPath, [path.join(ROOT, 'apps', 'server', 'dist', 'index.js')], { env, cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
server.stdout.on('data', (d) => { serverLog += d; });
server.stderr.on('data', (d) => { serverLog += d; });
let up = false;
for (let i = 0; i < 150 && !up; i += 1) { try { up = (await fetch(`${ORIGIN}/healthz`)).ok; } catch { /* not yet */ } if (!up) await sleep(200); }
if (!up) die('the server did not answer: ' + serverLog.slice(-600));
const db = new Client({ connectionString: DATABASE_URL });
await db.connect();
const email = `old-${Date.now()}@example.test`;
if (!(await fetch(`${ORIGIN}/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: J({ email, password: PASS, name: 'two', code: INVITE, adult: true }) })).ok) die('register');
// how many rows of the account hold a word, in any table her words live in
const holds = async (word) => (await db.query("select (select count(*) from drafts where strpos(text, $1) > 0)::int + (select count(*) from journal_entries where strpos(coalesce(text,''), $1) > 0)::int as n", [word])).rows[0].n;
const until = async (test, ms = 45000) => { for (let t = 0; t < ms; t += 300) { if (await test()) return true; await sleep(300); } return !!(await test()); };
const seen = { a: false, b: false };
// one visit of a device: its own kept profile, signed in; `body`; then time for the small store to reach the disk before the browser is closed
async function visit(device, label, body) {
  try {
    await withHarness(async (app) => {
      const js = (e) => app.evalJs(e);
      await app.goto('/');
      if (!seen[device]) await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold', '50'); null");
      const res = await js(`fetch('/auth/login', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: ${J(email)}, password: ${J(PASS)} }) }).then(async (r) => { await r.text(); return r.status; })`);
      if (res !== 200) throw new Error('could not sign in: ' + res);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-arrival') || !!document.querySelector('.wz-arrival-open')", { label: 'signed in', timeout: 30000 }).catch(() => {});
      await sleep(2000);
      await body(app, js);
      await sleep(9000);
    }, { targetUrl: ORIGIN, profile: device, keepProfile: seen[device], leaveProfile: true });
  } catch (e) { say('HARNESS ERROR ' + ((e && e.stack) || e)); ok(label + ' ran to its end', false, String((e && e.message) || e).slice(0, 300)); }
  seen[device] = true;
}
const OLD_COMMIT = '1d7190e59';
const OLD = path.join(ROOT, '..', 'wrizo-l122');
const step = (what, cmd, args, cwd) => { const r = run(cmd, args, { cwd }); if (r.status !== 0) die(what + ': ' + String(r.stderr || r.stdout).slice(-600)); };
step('the old release is not in the history', 'git', ['worktree', 'add', '--detach', OLD, OLD_COMMIT], ROOT);
step('the old release did not install', 'pnpm', ['install', '--frozen-lockfile'], OLD);
step('the old server did not build', 'pnpm', ['--filter', '@writer-studio/server', 'build'], OLD);
step('the old app did not build', 'pnpm', ['--filter', '@writer-studio/desktop', 'build:web'], OLD);
const startAt = async (root) => {
  server.kill('SIGKILL'); await sleep(800);
  server = spawn(process.execPath, [path.join(root, 'apps', 'server', 'dist', 'index.js')], { env, cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
  server.stdout.on('data', (d) => { serverLog += d; });
  server.stderr.on('data', (d) => { serverLog += d; });
  for (let i = 0; i < 150; i += 1) { try { if ((await fetch(`${ORIGIN}/healthz`)).ok) return; } catch { /* not yet */ } await sleep(200); }
  die('the server did not answer: ' + serverLog.slice(-600));
};
const PAGE = 'copy-page';
const push = (js) => js("window.dispatchEvent(new Event('online')); true");
const FIRST = 'the first line, quixotry\nthe second line';
const rowsNow = async () => (await db.query("select id, text from drafts where id like 'copy-%' order by id")).rows;
const pageNow = async () => (await db.query('select text from journal_entries where id = $1', [PAGE])).rows[0]?.text ?? null;
// the old release has no seam for copies: it is driven by what it has
const oldVisit = (check, adds, device) => async (app, js) => {
  const threw = [];
  app.tap((method, p) => { if (method === 'Runtime.exceptionThrown') threw.push(p.exceptionDetails?.exception?.description || p.exceptionDetails?.text); });
  const there = await until(async () => js(`window.wrizoCopies === undefined && typeof window.wrizoPatchEntry === 'function'`));
  await js(`location.hash = '#/page/${PAGE}'; true`);
  const shown = await until(async () => js(`(document.querySelector('.forward-only-editor')?.textContent || '').includes('all new words')`));
  await js(`window.wrizoPatchEntry(${J(PAGE)}, { text: ${J('all new words' + adds)} }); true`);
  await push(js);
  const saved = await until(async () => (await pageNow() || '').includes(adds));
  ok(check, there && shown && saved && threw.length === 0, J([device, there, shown, saved, await pageNow(), threw.slice(0, 3)]));
};

await visit('a', 'W1', async (app, js) => {
  await sleep(6000);
  await js(`window.wrizoCreateJournalPage({ id: ${J(PAGE)}, text: ${J(FIRST)}, origin: 'loose', source: 'page' }); window.wrizoCopies.save(${J(PAGE)}, 'before the cut'); window.wrizoPatchEntry(${J(PAGE)}, { text: 'all new words' }); null`);
  await push(js);
  ok('W1 this release saves a copy and the server holds it', await until(async () => (await rowsNow()).length === 1 && (await pageNow()) === 'all new words'), J(await pageNow()));
});
const held = await rowsNow();
await startAt(OLD);
await visit('a', 'W2', oldVisit('W2 the old release opens on the same device and saves her edit', ', from the old one', 'same device'));
await visit('b', 'W3', oldVisit('W3 the old release on a new device does the same', ', and again', 'new device'));
await startAt(ROOT);
await visit('a', 'W4', async (app, js) => {
  const got = await until(async () => (await js(`window.wrizoCopies.list(${J(PAGE)}).length`)) === 1);
  const text = got ? await js(`window.wrizoCopies.sections(window.wrizoCopies.list(${J(PAGE)})[0].id)[0].text`) : null;
  ok('W4 back on this release the copy is there, letter for letter, and the server row is what it was', got && text === FIRST && J(await rowsNow()) === J(held), J([text, (await rowsNow()).length]));
});
server.kill('SIGKILL');
await db.end();
const passed = checks.filter(Boolean).length;
say(passed === checks.length && checks.length === 4 ? `\n${NAME}: PASS (${checks.length} checks)` : `\n${NAME}: FAIL - ${checks.length - passed}/${checks.length} failed (of 4)`);
process.exit(passed === checks.length && checks.length === 4 ? 0 : 1);
