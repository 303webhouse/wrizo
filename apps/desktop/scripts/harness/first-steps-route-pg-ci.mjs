// TRUST: the First Steps route (POST /api/first-step) on a real Postgres, run through the harness workflow (the way tutor-notes-pg-ci.mjs does). The check itself is apps/server/scripts/first-steps-route-pg.mjs.
// A hosted runner has PostgreSQL installed but stopped: this starts it, makes a throwaway database whose owner may create roles, and hands it to the check. Off a hosted runner it does nothing and says so.
//   gh workflow run harness.yml --ref ci/actions-harness -f ref=<branch> -f files=first-steps-route-pg-ci.mjs -f leg=default -f shards=1
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const CHECK = path.resolve(here, '..', '..', '..', 'server', 'scripts', 'first-steps-route-pg.mjs');
const say = (s) => process.stdout.write(s + '\n');

if (process.env.WS_CI_RUNNER !== '1' || process.platform !== 'linux') {
  say('Not a hosted runner (WS_CI_RUNNER is not 1, or not Linux): there is no Postgres here to start, so nothing is checked.');
  say('\nFIRST-STEPS-ROUTE-PG-CI VERIFY: PASS (0 checks: skipped off a hosted runner)');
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
if (!ready) { say('\nFIRST-STEPS-ROUTE-PG-CI VERIFY: FAIL - the runner\'s Postgres did not come up'); process.exit(1); }
const ver = run('sudo', ['-n', '-u', 'postgres', 'psql', '-tAc', 'show server_version']).stdout.trim();
say(`postgres ${ver} is up`);

// the roles dash_read and dash_fill belong to the whole Postgres cluster, not to one database: a second dashboard check on this same runner would find the first one's and be refused when it tries to change them. So clear anything an earlier one left, the other check's database first, then the roles.
for (const sql of ['drop database if exists door_check', 'drop database if exists lookup_check', 'drop database if exists dash_check', 'drop database if exists counts_check', 'drop database if exists job_check', 'drop database if exists read_check', 'drop database if exists steps_check', 'drop database if exists route_check', 'drop database if exists tutor_check', 'drop database if exists storage_check', 'drop database if exists copies_check', 'drop database if exists out_check', 'drop database if exists outroute_check', 'drop database if exists staff_check', 'drop database if exists support_check', 'drop database if exists opened_check', 'drop role if exists dash_check', 'drop role if exists counts_check', 'drop role if exists job_check', 'drop role if exists read_check', 'drop role if exists steps_check', 'drop role if exists route_check', 'drop role if exists tutor_check', 'drop role if exists storage_check', 'drop role if exists copies_check', 'drop role if exists out_check', 'drop role if exists outroute_check', 'drop role if exists staff_check', 'drop role if exists support_check', 'drop role if exists opened_check', 'drop role if exists dash_read', 'drop role if exists dash_fill', 'drop role if exists dash_note', 'drop role if exists dash_support', 'drop role if exists lookup_check', 'drop role if exists door_check']) {
  const cleared = run('sudo', ['-n', '-u', 'postgres', 'psql', '-c', sql]);
  if (cleared.status !== 0) say(`clear: ${sql}: ${String(cleared.stderr).trim().slice(0, 160)}`);
}

// an owner that may create roles but is no superuser, so the check does not lean on a superuser's reach (the runner is destroyed after the job)
const PW = 'throwaway-runner-only';
const setup = run('sudo', ['-n', '-u', 'postgres', 'psql', '-v', 'ON_ERROR_STOP=1',
  '-c', `create role route_check login createrole password '${PW}'`,
  '-c', 'create database route_check owner route_check']);
if (setup.status !== 0) { say(String(setup.stderr).slice(0, 300)); say('\nFIRST-STEPS-ROUTE-PG-CI VERIFY: FAIL - could not make the throwaway role and database'); process.exit(1); }

const r = spawnSync(process.execPath, [CHECK], { encoding: 'utf8', env: { ...process.env, DATABASE_URL: `postgres://route_check:${PW}@127.0.0.1:5432/route_check`, SESSION_SECRET: 'ci-check-only' } });
say(String(r.stdout || ''));
if (r.stderr) say(String(r.stderr).slice(0, 1200));
say(r.status === 0 ? `\nFIRST-STEPS-ROUTE-PG-CI VERIFY: PASS (the real-database check passed on Postgres ${ver})` : `\nFIRST-STEPS-ROUTE-PG-CI VERIFY: FAIL - the real-database check did not pass (exit ${r.status})`);
process.exit(r.status === 0 ? 0 : 1);
