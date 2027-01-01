// TRUST: the signer's "account deleted" event on a real Postgres, run through the harness workflow (the way the dash-*-pg-ci.mjs files do). The check itself is apps/server/scripts/signer-events-pg.mjs.
// A hosted runner has PostgreSQL installed but stopped: this starts it, makes a throwaway database and hands it to the check. Off a hosted runner it does nothing and says so.
//   gh workflow run harness.yml --ref ci/actions-harness -f ref=<branch> -f files=signer-events-pg-ci.mjs -f leg=default -f shards=1
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const CHECK = path.resolve(here, '..', '..', '..', 'server', 'scripts', 'signer-events-pg.mjs');
const say = (s) => process.stdout.write(s + '\n');

if (process.env.WS_CI_RUNNER !== '1' || process.platform !== 'linux') {
  say('Not a hosted runner (WS_CI_RUNNER is not 1, or not Linux): there is no Postgres here to start, so nothing is checked.');
  say('\nSIGNER-EVENTS-PG-CI VERIFY: PASS (0 checks: skipped off a hosted runner)');
  process.exit(0);
}

const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', ...opts });
let started = run('sudo', ['-n', 'systemctl', 'start', 'postgresql']);
if (started.status !== 0) started = run('sudo', ['-n', 'service', 'postgresql', 'start']);
say(`start postgres: exit ${started.status}`);
let ready = false;
for (let i = 0; i < 30 && !ready; i += 1) {
  ready = run('sudo', ['-n', '-u', 'postgres', 'psql', '-tAc', 'select 1']).status === 0;
  if (!ready) run('sleep', ['1']);
}
if (!ready) { say('\nSIGNER-EVENTS-PG-CI VERIFY: FAIL - the runner\'s Postgres did not come up'); process.exit(1); }
const ver = run('sudo', ['-n', '-u', 'postgres', 'psql', '-tAc', 'show server_version']).stdout.trim();
say(`postgres ${ver} is up`);

const PW = 'throwaway-runner-only';
for (const sql of ['drop database if exists events_check', 'drop role if exists events_check']) run('sudo', ['-n', '-u', 'postgres', 'psql', '-c', sql]);
const setup = run('sudo', ['-n', '-u', 'postgres', 'psql', '-v', 'ON_ERROR_STOP=1', '-c', `create role events_check login password '${PW}'`, '-c', 'create database events_check owner events_check']);
if (setup.status !== 0) { say(String(setup.stderr).slice(0, 300)); say('\nSIGNER-EVENTS-PG-CI VERIFY: FAIL - could not make the throwaway role and database'); process.exit(1); }

const r = spawnSync(process.execPath, [CHECK], { encoding: 'utf8', env: { ...process.env, DATABASE_URL: `postgres://events_check:${PW}@127.0.0.1:5432/events_check`, SESSION_SECRET: 'ci-check-only' } });
say(String(r.stdout || ''));
if (r.stderr) say(String(r.stderr).slice(0, 1200));
say(r.status === 0 ? `\nSIGNER-EVENTS-PG-CI VERIFY: PASS (the real-database check passed on Postgres ${ver})` : `\nSIGNER-EVENTS-PG-CI VERIFY: FAIL - the real-database check did not pass (exit ${r.status})`);
process.exit(r.status === 0 ? 0 : 1);
