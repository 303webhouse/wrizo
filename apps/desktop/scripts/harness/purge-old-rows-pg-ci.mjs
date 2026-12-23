// TRUST, Dec 22 (Fable, 1:52 pm: "the old rows: yes from me, as its own one-line tip... It logs a count and nothing else"; it changes stored rows, so it ships only on Nick's word to CHAT 1).
// A Doc deleted for good before the mend kept its own settings on the server (projects.doc_settings). The next start clears them, on those rows only, and says how many.
// The REAL server on a REAL Postgres: started, rows planted, started again. A hosted runner only (it starts the runner's own Postgres, the recipe of auth-limiter-pg-ci.mjs); elsewhere it checks nothing and says so.
//   gh workflow run harness.yml --ref ci/actions-harness -f ref=<full sha> -f files=purge-old-rows-pg-ci.mjs -f leg=default -f shards=1
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const say = (s) => process.stdout.write(s + '\n');
const NAME = 'PURGE-OLD-ROWS-PG-CI VERIFY';
if (process.env.WS_CI_RUNNER !== '1' || process.platform !== 'linux') {
  say('Not a hosted runner (WS_CI_RUNNER is not 1, or not Linux): there is no Postgres here to start, so nothing is checked.');
  say(`\n${NAME}: PASS (0 checks: skipped off a hosted runner)`);
  process.exit(0);
}

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..', '..', '..', '..');
const serverRequire = createRequire(path.join(ROOT, 'apps', 'server', 'package.json'));
const { Client } = serverRequire('pg');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const EXPECTED = 6;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); say(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 500)}`); };
const die = (why) => { say(`\n${NAME}: FAIL - ${why}`); process.exit(1); };

const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, ...opts });
let started = run('sudo', ['-n', 'systemctl', 'start', 'postgresql']);
if (started.status !== 0) started = run('sudo', ['-n', 'service', 'postgresql', 'start']);
let ready = false;
for (let i = 0; i < 30 && !ready; i += 1) { ready = run('sudo', ['-n', '-u', 'postgres', 'psql', '-tAc', 'select 1']).status === 0; if (!ready) run('sleep', ['1']); }
if (!ready) die("the runner's Postgres did not come up");
const PW = 'throwaway-runner-only';
const setup = run('sudo', ['-n', '-u', 'postgres', 'psql', '-v', 'ON_ERROR_STOP=1',
  '-c', 'drop database if exists purge_old', '-c', 'drop role if exists purge_old',
  '-c', `create role purge_old login password '${PW}'`, '-c', 'create database purge_old owner purge_old']);
if (setup.status !== 0) die('could not make the throwaway role and database: ' + String(setup.stderr).slice(0, 200));
const built = run('pnpm', ['--filter', '@writer-studio/server', 'build'], { cwd: ROOT });
if (built.status !== 0) die('the server did not build: ' + String(built.stdout + built.stderr).slice(0, 600));

const DATABASE_URL = `postgres://purge_old:${PW}@127.0.0.1:5432/purge_old`;
const PORT = 3919;
// start the server, which runs its migrations; give back what it said; stop it
async function boot() {
  const env = { ...process.env, DATABASE_URL, SESSION_SECRET: 'ci-check-only', PORT: String(PORT) };
  delete env.NODE_ENV;
  const server = spawn(process.execPath, [path.join(ROOT, 'apps', 'server', 'dist', 'index.js')], { env, cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
  let said = '';
  server.stdout.on('data', (d) => { said += d; });
  server.stderr.on('data', (d) => { said += d; });
  let up = false;
  for (let i = 0; i < 150 && !up; i += 1) {
    try { up = (await fetch(`http://127.0.0.1:${PORT}/healthz`)).ok; } catch { /* not yet */ }
    if (!up) await sleep(200);
  }
  const gone = new Promise((r) => server.once('exit', r));
  server.kill('SIGKILL');
  await gone;
  if (!up) die('the server did not answer: ' + said.slice(-600));
  return said;
}

await boot();   // the schema
const db = new Client({ connectionString: DATABASE_URL });
await db.connect();
const user = (await db.query(`insert into users (email, pass_hash) values ('ci-check@example.invalid', 'x') returning id`)).rows[0].id;
const settings = JSON.stringify({ colours: ['#123456'] });
const plant = (id, deleted, purged) => db.query(
  `insert into projects (id, user_id, title, type, doc_settings, deleted_at, purged_at, created_at, updated_at, synced_at)
   values ($1, $2, '', 'creative', $3::jsonb, $4, $5, now() - interval '2 days', now() - interval '2 days', now() - interval '2 days')`,
  [id, user, settings, deleted, purged]);
const then = new Date(Date.now() - 86_400_000).toISOString();
await plant('gone-for-good', then, then);
await plant('in-the-trash', then, null);
await plant('live', null, null);
const rows = async () => Object.fromEntries((await db.query(`select id, doc_settings::text as s, updated_at::text as u, synced_at::text as y from projects`)).rows.map((r) => [r.id, r]));
const before = await rows();

const first = await boot();
const after = await rows();
const line = (text) => text.split('\n').filter((l) => /deleted for good/i.test(l));
ok('P0 the three Docs were planted with settings', ['gone-for-good', 'in-the-trash', 'live'].every((id) => before[id]?.s));
ok('A1 a Doc deleted for good has its settings cleared at the next start', after['gone-for-good'].s === null, after['gone-for-good'].s);
ok('A2 a Doc in the Trash and a live Doc keep theirs, untouched', after['in-the-trash'].s === before['in-the-trash'].s && after.live.s === before.live.s && !!after.live.s);
ok('A3 no row\'s times moved, so nothing is sent to any device', ['gone-for-good', 'in-the-trash', 'live'].every((id) => after[id].u === before[id].u && after[id].y === before[id].y));
ok('A4 the start says how many, once, and nothing of the rows', line(first).length === 1 && /: 1\s*$/.test(line(first)[0]) && !/gone-for-good|123456|ci-check@/.test(line(first)[0]), JSON.stringify(line(first)));
const second = await boot();
ok('A5 the start after that finds none and says 0', line(second).length === 1 && /: 0\s*$/.test(line(second)[0]), JSON.stringify(line(second)));
await db.end();

const failed = checks.filter((c) => !c.pass).length;
const short = checks.length < EXPECTED;
say(!failed && !short ? `\n${NAME}: PASS (${checks.length} checks)` : `\n${NAME}: FAIL - ${failed}/${checks.length} failed${short ? ` (only ${checks.length} of ${EXPECTED} ran)` : ''}`);
process.exit(!failed && !short ? 0 : 1);
