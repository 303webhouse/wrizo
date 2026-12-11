// TRUST (Fable, Dec 10, 7:31 am) - THE NIGHTLY COPY, END TO END, ON THROWAWAY THINGS: a Postgres, a stand-in bucket and an age key all made in this run and gone with it.
// The database has the APP'S OWN schema (the server's migrations build it), so a copy that cannot be restored fails here and not on the day it is needed.
// Needs Linux with Docker, age, psql, pg_restore, the aws command, and the server built. Nothing here ever touches Railway, Cloudflare or a real writer.
//   N1  the job builds from this folder alone (what `railway up --path-as-root` sends)
//   N2  no public key: no copy, nothing uploaded
//   N3  the PRIVATE key pasted as the public one: refused, nothing uploaded, the key not printed
//   N4  one copy: one object, in the folder, named like the old job's, ending .dump.age
//   N5  what is stored is locked: age's own header, and none of her words or the dump's own mark
//   N6  the job prints neither the database password nor the storage secret
//   N7  a dump that fails uploads nothing, says so, and does not print the password
//   N8  the test restore opens the copy into an empty database: the counts, her words and a file's bytes are the same
//   N9  the test restore refuses a database that already has tables, and changes nothing there
//   N10 the wrong key: it fails and the empty database stays empty
//   N11 the test restore never prints the database password
//   N12 with no SINGLE_SHOT_MODE the job keeps its own timer, as the old one does, and a timed copy arrives
//   N13 the job also builds for a PostgreSQL 18 database
//   N14 the test restore also opens the copy into a NEWER server (a new Railway database is the newest there is)
//   N15 a copy cut short fails and leaves the database empty;  M15 (mutant) a restore with no one transaction leaves tables behind (LANDED)
//   N16 (Fable, Dec 11, 1:06 pm) the job's own default is the Postgres 18 tools, which also read older databases
//   N17 tools OLDER than the database (16 against 18) refuse in plain words that name PG_VERSION, upload nothing, print no password; the same database with the default tools is copied
//   N18 the README names PG_VERSION and says what it is for
import { execFileSync, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '..', '..');
const work = mkdtempSync(join(tmpdir(), 'wz-copy-'));

let checks = 0;
let failed = 0;
const secrets = [];
const redact = (text) => secrets.reduce((t, s) => t.split(s).join('[secret]'), String(text));
const ok = (name, good, detail = '') => {
  checks += 1;
  if (!good) failed += 1;
  console.log(`${good ? 'PASS' : 'FAIL'}  ${name}${good || !detail ? '' : `  -- ${redact(detail).slice(-600)}`}`);
};

const run = (cmd, args, options = {}) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8', timeout: 600000, ...options, env: { ...process.env, ...(options.env || {}) } });
  return { code: r.status, out: `${r.stdout || ''}${r.stderr || ''}${r.error ? r.error.message : ''}` };
};
const must = (cmd, args, options) => {
  const r = run(cmd, args, options);
  if (r.code !== 0) throw new Error(`${cmd} ${args[0]} failed: ${redact(r.out).slice(-800)}`);
  return r.out;
};
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

const PG_PORT = '55432';
const dbPassword = `pw${randomBytes(18).toString('hex')}`;
const s3Secret = `s3${randomBytes(18).toString('hex')}`;
secrets.push(dbPassword, s3Secret);
const WORDS = `the lighthouse keeper counted ${randomBytes(8).toString('hex')} gulls`;
const FILE_HEX = randomBytes(64).toString('hex');

const pgEnv = { PGHOST: '127.0.0.1', PGPORT: PG_PORT, PGUSER: 'postgres', PGPASSWORD: dbPassword };
const sql = (db, text) => must('psql', ['-X', '-w', '-v', 'ON_ERROR_STOP=1', '-At', '-d', db, '-c', text], { env: pgEnv }).trim();
const NEWER_PORT = '55433';
const address = (db, password = dbPassword, port = PG_PORT) => `postgresql://postgres:${password}@127.0.0.1:${port}/${db}`;
const tables = (db) => Number(sql(db, "select count(*) from pg_catalog.pg_tables where schemaname not in ('pg_catalog','information_schema')"));

const ENDPOINT = 'http://127.0.0.1:5000';
const awsEnv = { AWS_ACCESS_KEY_ID: 'throwaway', AWS_SECRET_ACCESS_KEY: s3Secret, AWS_DEFAULT_REGION: 'us-east-1' };
const aws = (args) => must('aws', ['--endpoint-url', ENDPOINT, ...args], { env: awsEnv });
const objects = () => {
  const out = aws(['s3api', 'list-objects-v2', '--bucket', 'copies', '--query', 'Contents[].Key', '--output', 'text']).trim();
  return !out || out === 'None' ? [] : out.split(/\s+/);
};

const jobEnv = (publicKey, extra = {}) => ({
  BACKUP_DATABASE_URL: address('source'),
  AWS_ACCESS_KEY_ID: 'throwaway',
  AWS_SECRET_ACCESS_KEY: s3Secret,
  AWS_S3_BUCKET: 'copies',
  AWS_S3_REGION: 'us-east-1',
  AWS_S3_ENDPOINT: ENDPOINT,
  AWS_S3_FORCE_PATH_STYLE: 'true',
  BUCKET_SUBFOLDER: 'nightly',
  ...(publicKey ? { BACKUP_PUBLIC_KEY: publicKey } : {}),
  ...extra,
});
// values travel by name through docker's own environment, never as part of a command line this script could print
const jobArgs = (env) => Object.keys(env).flatMap((name) => ['-e', name]);
const job = (env) => run('docker', ['run', '--rm', '--network', 'host', ...jobArgs(env), 'wz-copy'], { env });

const makeKey = (name) => {
  const path = join(work, name);
  must('age-keygen', ['-o', path]);
  const text = readFileSync(path, 'utf8');
  const secretLine = text.split('\n').find((l) => l.startsWith('AGE-SECRET-KEY-'));
  secrets.push(secretLine);
  return { path, publicKey: /public key: (age1\S+)/.exec(text)[1], secretLine };
};

const restore = (file, keyPath, db, port = PG_PORT, script = join(here, 'test-restore.mjs')) => run('node', [script, file, keyPath], { input: `${address(db, dbPassword, port)}\n` });

try {
  // the throwaway Postgres and the stand-in bucket
  must('docker', ['run', '-d', '--name', 'wz-pg', '--network', 'host', '-e', 'POSTGRES_PASSWORD', '-e', 'PGPORT', '-e', 'POSTGRES_INITDB_ARGS', 'postgres:16'], { env: { POSTGRES_PASSWORD: dbPassword, PGPORT: PG_PORT, POSTGRES_INITDB_ARGS: '--auth-host=scram-sha-256' } });
  must('docker', ['run', '-d', '--name', 'wz-pg-newer', '--network', 'host', '-e', 'POSTGRES_PASSWORD', '-e', 'PGPORT', 'postgres:18'], { env: { POSTGRES_PASSWORD: dbPassword, PGPORT: NEWER_PORT } });
  console.log(run('pg_restore', ['--version']).out.trim());
  must('docker', ['run', '-d', '--name', 'wz-s3', '-p', '5000:5000', 'motoserver/moto:latest']);
  let ready = false;
  for (let i = 0; i < 90 && !ready; i += 1) {
    ready = run('psql', ['-X', '-w', '-At', '-d', 'postgres', '-c', 'select 1'], { env: pgEnv }).code === 0 && run('aws', ['--endpoint-url', ENDPOINT, 's3', 'ls'], { env: awsEnv }).code === 0;
    if (!ready) await sleep(1000);
  }
  if (!ready) throw new Error('the throwaway database or bucket never came up');
  for (const db of ['source', 'empty_a', 'empty_b', 'empty_c', 'empty_d']) sql('postgres', `create database ${db}`);
  let newer = false;
  for (let i = 0; i < 90 && !newer; i += 1) {
    newer = run('psql', ['-X', '-w', '-At', '-p', NEWER_PORT, '-d', 'postgres', '-c', 'select 1'], { env: pgEnv }).code === 0;
    if (!newer) await sleep(1000);
  }
  aws(['s3', 'mb', 's3://copies']);

  // the app's own schema, then two writers, three pages and one file
  must('node', ['-e', `require(${JSON.stringify(join(repo, 'apps/server/dist/migrate.js'))}).runMigrations().then(() => process.exit(0), (e) => { console.error(e.message); process.exit(1); })`],
    { env: { DATABASE_URL: address('source'), SESSION_SECRET: randomBytes(24).toString('hex'), NODE_ENV: 'test' } });
  sql('source', `insert into users (id, email, pass_hash) values ('00000000-0000-4000-8000-000000000001', 'one@example.invalid', 'x'), ('00000000-0000-4000-8000-000000000002', 'two@example.invalid', 'x')`);
  for (const [id, user] of [['p1', 1], ['p2', 1], ['p3', 2]]) {
    sql('source', `insert into journal_entries (id, user_id, text, created_at, updated_at) values ('${id}', '00000000-0000-4000-8000-00000000000${user}', '${WORDS} ${id}', now(), now())`);
  }
  sql('source', `insert into stored_files (user_id, id, name, mime, size, sha, bytes) values ('00000000-0000-4000-8000-000000000001', 'f1', 'a', 'application/octet-stream', 64, 'x', decode('${FILE_HEX}', 'hex'))`);
  // a megabyte that will not compress, so a copy is many sealed pieces and a cut-short one still opens most of the way
  sql('source', "insert into stored_files (user_id, id, name, mime, size, sha, bytes) select '00000000-0000-4000-8000-000000000001', 'f2', 'b', 'application/octet-stream', 1048576, 'y', decode(string_agg(md5(random()::text), ''), 'hex') from generate_series(1, 65536)");

  const key = makeKey('key.txt');
  const otherKey = makeKey('other-key.txt');

  const built = run('docker', ['build', '-t', 'wz-copy', here]);
  ok('N1: the job builds from this folder alone', built.code === 0, built.out);

  const noKey = job(jobEnv(null, { SINGLE_SHOT_MODE: 'true' }));
  ok('N2: with no public key there is no copy and nothing is uploaded', built.code === 0 && noKey.code !== 0 && /BACKUP_PUBLIC_KEY/.test(noKey.out) && objects().length === 0, noKey.out);

  const wrongWay = job(jobEnv(key.secretLine, { SINGLE_SHOT_MODE: 'true' }));
  ok('N3: the private key pasted as the public one is refused, uploads nothing and is not printed', built.code === 0 && wrongWay.code !== 0 && /PRIVATE/.test(wrongWay.out) && !wrongWay.out.includes(key.secretLine) && objects().length === 0, wrongWay.out);

  const one = job(jobEnv(key.publicKey, { SINGLE_SHOT_MODE: 'true' }));
  const after = objects();
  ok('N4: one copy, in the folder, named like the old job\'s and ending .dump.age', one.code === 0 && after.length === 1 && /^nightly\/backup-\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d-000Z\.dump\.age$/.test(after[0]), `${one.out} ${after}`);

  const file = join(work, 'copy.dump.age');
  if (after.length) aws(['s3', 'cp', `s3://copies/${after[0]}`, file, '--only-show-errors']);
  const stored = existsSync(file) ? readFileSync(file) : Buffer.alloc(0);
  ok('N5: what is stored is locked (age\'s header; none of her words, no dump mark)', stored.subarray(0, 21).toString() === 'age-encryption.org/v1' && !stored.includes(WORDS) && !stored.includes('PGDMP'), stored.subarray(0, 40).toString());
  ok('N6: the job printed neither the database password nor the storage secret', one.code === 0 && !one.out.includes(dbPassword) && !one.out.includes(s3Secret), one.out);

  const badPassword = `bad${randomBytes(12).toString('hex')}`;
  const failedDump = job(jobEnv(key.publicKey, { SINGLE_SHOT_MODE: 'true', BACKUP_DATABASE_URL: address('source', badPassword) }));
  ok('N7: a dump that fails uploads nothing, says so and does not print the password', built.code === 0 && failedDump.code !== 0 && /no copy/.test(failedDump.out) && !failedDump.out.includes(badPassword) && objects().length === after.length, failedDump.out);

  const good = restore(file, key.path, 'empty_a');
  const same = good.code === 0
    && sql('empty_a', "select string_agg(text, '|' order by id) from journal_entries") === sql('source', "select string_agg(text, '|' order by id) from journal_entries")
    && sql('empty_a', "select encode(bytes, 'hex') from stored_files where id = 'f1'") === FILE_HEX
    && sql('empty_a', "select md5(bytes) from stored_files where id = 'f2'") === sql('source', "select md5(bytes) from stored_files where id = 'f2'");
  ok('N8: the test restore opens the copy into an empty database: counts, words and the file\'s bytes the same', same && /writers: 2\b/.test(good.out) && /pages and boards: 3\b/.test(good.out) && /files: 2\b/.test(good.out), good.out);

  const full = restore(file, key.path, 'source');
  ok('N9: it refuses a database that already has tables, and changes nothing', existsSync(join(here, 'test-restore.mjs')) && full.code !== 0 && /already has tables/.test(full.out) && sql('source', 'select count(*) from journal_entries') === '3', full.out);

  const wrongKey = restore(file, otherKey.path, 'empty_b');
  ok('N10: the wrong key fails and the empty database stays empty', existsSync(file) && wrongKey.code !== 0 && /could not be opened/.test(wrongKey.out) && tables('empty_b') === 0, wrongKey.out);

  const said = `${good.out}${full.out}${wrongKey.out}`;
  ok('N11: the test restore never prints the database password', good.code === 0 && !said.includes(dbPassword), said);

  const before = objects().length;
  const timed = jobEnv(key.publicKey, { BACKUP_CRON_SCHEDULE: '* * * * *', BACKUP_FILE_PREFIX: 'timed' });
  run('docker', ['run', '-d', '--name', 'wz-timed', '--network', 'host', ...jobArgs(timed), 'wz-copy'], { env: timed });
  let arrived = false;
  for (let i = 0; i < 50 && built.code === 0 && !arrived; i += 1) {
    await sleep(3000);
    arrived = objects().some((k) => k.startsWith('nightly/timed-'));
  }
  const stillUp = run('docker', ['inspect', '-f', '{{.State.Running}}', 'wz-timed']).out.trim() === 'true';
  const timedLog = run('docker', ['logs', 'wz-timed']).out;
  ok('N12: without SINGLE_SHOT_MODE the job keeps its own timer, and a timed copy arrives', arrived && stillUp && objects().length > before && /timer set/.test(timedLog) && !timedLog.includes(dbPassword), timedLog);

  const eighteen = run('docker', ['build', '-t', 'wz-copy-18', '--build-arg', 'PG_VERSION=18', here]);
  const version = run('docker', ['run', '--rm', '--entrypoint', 'pg_dump', 'wz-copy-18', '--version']);
  ok('N13: it also builds for a PostgreSQL 18 database', eighteen.code === 0 && / 18\./.test(version.out), `${eighteen.out} ${version.out}`);

  const onNewer = restore(file, key.path, 'postgres', NEWER_PORT);
  ok('N14: it also opens into a newer server', onNewer.code === 0 && /pages and boards: 3\b/.test(onNewer.out) && /files: 2\b/.test(onNewer.out), onNewer.out);

  const short = join(work, 'short.dump.age');
  writeFileSync(short, existsSync(file) ? readFileSync(file).subarray(0, -200) : Buffer.alloc(0));
  const cut = restore(short, key.path, 'empty_c');
  ok('N15: a copy cut short fails and leaves the database empty', existsSync(file) && cut.code !== 0 && /could not be opened/.test(cut.out) && tables('empty_c') === 0, cut.out);

  const source = existsSync(join(here, 'test-restore.mjs')) ? readFileSync(join(here, 'test-restore.mjs'), 'utf8') : '';
  const loose = source.replace("load.stdin.write('BEGIN;\\n');", '');
  const mutant = join(work, 'loose-restore.mjs');
  writeFileSync(mutant, loose);
  const landed = loose !== source && restore(short, key.path, 'empty_d', PG_PORT, mutant).code !== 0 && tables('empty_d') > 0;
  ok('M15 (mutant) a restore with no one transaction leaves tables behind: N15 would catch it (LANDED)', landed, loose === source ? 'mutation point not found' : `tables: ${tables('empty_d')}`);

  // N16 to N18: the default is the 18 tools, and tools older than the database say so in plain words
  const defaultTools = run('docker', ['run', '--rm', '--entrypoint', 'pg_dump', 'wz-copy', '--version']);
  ok('N16: the job\'s default (no build argument) is the Postgres 18 tools', built.code === 0 && / 18\./.test(defaultTools.out), defaultTools.out);

  const sixteen = run('docker', ['build', '-t', 'wz-copy-16', '--build-arg', 'PG_VERSION=16', here]);
  const newerDatabase = jobEnv(key.publicKey, { SINGLE_SHOT_MODE: 'true', BACKUP_DATABASE_URL: address('postgres', dbPassword, NEWER_PORT) });
  const countBefore = objects().length;
  const tooOld = run('docker', ['run', '--rm', '--network', 'host', ...jobArgs(newerDatabase), 'wz-copy-16'], { env: newerDatabase });
  const countRefused = objects().length;
  const control = job(newerDatabase);
  ok('N17: tools older than the database (16 against 18) refuse in plain words naming PG_VERSION, upload nothing and print no password; the default tools copy that same database',
    sixteen.code === 0 && tooOld.code !== 0 && /no copy/.test(tooOld.out) && /PG_VERSION/.test(tooOld.out) && /older than the database/.test(tooOld.out) && !tooOld.out.includes(dbPassword)
      && countRefused === countBefore && control.code === 0 && objects().length === countBefore + 1,
    `${tooOld.out} | control: ${control.out}`);

  const readme = existsSync(join(here, 'README.md')) ? readFileSync(join(here, 'README.md'), 'utf8') : '';
  const pgLines = readme.split('\n').filter((l) => l.includes('PG_VERSION'));
  ok('N18: the README names PG_VERSION and says what it is for (the major version of the Postgres tools, 18 unless set)', pgLines.some((l) => /major version/i.test(l)) && pgLines.some((l) => /\b18\b/.test(l)), pgLines.join(' / '));
} catch (error) {
  ok('THREW', false, error.message);
} finally {
  run('docker', ['rm', '-f', 'wz-timed', 'wz-pg', 'wz-pg-newer', 'wz-s3']);
}

console.log(`NIGHTLY-COPY VERIFY: ${failed ? `FAIL (${failed} of ${checks} checks failed)` : `PASS (${checks} checks)`}`);
process.exit(failed ? 1 : 0);
