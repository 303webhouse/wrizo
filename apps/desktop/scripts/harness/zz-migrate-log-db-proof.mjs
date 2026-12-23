// PROOF ONLY, NEVER TO MERGE (TRUST, Dec 22, for CHAT 1's "not run"): apps/server/scripts/harness/migrate-log-db.mjs, unchanged, on a throwaway Postgres on a hosted runner.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const say = (s) => process.stdout.write(s + '\n');
const die = (why) => { say(`\nZZ-MIGRATE-LOG-DB-PROOF VERIFY: FAIL - ${why}`); process.exit(1); };
if (process.env.WS_CI_RUNNER !== '1' || process.platform !== 'linux') die('a hosted runner only');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, ...opts });
if (run('sudo', ['-n', 'systemctl', 'start', 'postgresql']).status !== 0) run('sudo', ['-n', 'service', 'postgresql', 'start']);
let ready = false;
for (let i = 0; i < 30 && !ready; i += 1) { ready = run('sudo', ['-n', '-u', 'postgres', 'psql', '-tAc', 'select 1']).status === 0; if (!ready) run('sleep', ['1']); }
if (!ready) die("the runner's Postgres did not come up");
const PW = 'throwaway-runner-only';
if (run('sudo', ['-n', '-u', 'postgres', 'psql', '-v', 'ON_ERROR_STOP=1', '-c', 'drop database if exists boot_log', '-c', 'drop role if exists boot_log', '-c', `create role boot_log login password '${PW}'`, '-c', 'create database boot_log owner boot_log']).status !== 0) die('no throwaway database');
if (run('pnpm', ['--filter', '@writer-studio/server', 'build'], { cwd: ROOT }).status !== 0) die('the server did not build');
const r = run(process.execPath, ['apps/server/scripts/harness/migrate-log-db.mjs'], { cwd: ROOT, env: { ...process.env, MIGRATE_DB_URL: `postgres://boot_log:${PW}@127.0.0.1:5432/boot_log` }, timeout: 180_000 });
say(String(r.stdout || '') + String(r.stderr || '').slice(0, 2000));
if (r.status !== 0) die('the database twin failed or did not finish (status ' + r.status + ')');
process.exit(0);
