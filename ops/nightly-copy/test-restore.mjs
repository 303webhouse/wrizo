// Open one locked copy into an EMPTY, throwaway database, to prove the copies can be opened.
//
//   node ops/nightly-copy/test-restore.mjs <the .dump.age file> <your key file>
//
// It asks for the throwaway database's PUBLIC address and does not show it. The address is kept in memory only: it is not written to a file, a setting or the command history, and it is never printed.
// The copy is unlocked straight into the database: no unlocked file is written to this computer.
// It refuses a database that already has anything in it, so the real one cannot be written over by a wrong paste.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { Transform } from 'node:stream';

const stop = (words) => { console.error(words); process.exit(1); };

const [file, keyFile] = process.argv.slice(2);
if (!file || !keyFile) stop('Use:  node ops/nightly-copy/test-restore.mjs <the .dump.age file> <your key file>');
if (!existsSync(file)) stop(`No file here: ${file}`);
if (!existsSync(keyFile)) stop(`No key file here: ${keyFile}`);

// the three programs this needs; on Windows PostgreSQL's are often installed but not on the PATH
function find(name) {
  if (spawnSync(name, ['--version']).status === 0) return name;
  if (process.platform === 'win32') {
    const root = join(process.env.ProgramFiles || 'C:\\Program Files', 'PostgreSQL');
    const versions = existsSync(root) ? readdirSync(root).sort((a, b) => Number(b) - Number(a)) : [];
    for (const version of versions) {
      const path = join(root, version, 'bin', `${name}.exe`);
      if (existsSync(path)) return path;
    }
  }
  return null;
}
const age = find('age');
const pgRestore = find('pg_restore');
const psql = find('psql');
if (!age) stop('age is not installed (or this window is older than the install). Run:  winget install --id FiloSottile.age   then open a new window.');
if (!pgRestore || !psql) stop('PostgreSQL\'s tools are not installed. Run:  winget install --id PostgreSQL.PostgreSQL.18   then open a new window.');

function readHidden(question) {
  const input = process.stdin;
  if (!input.isTTY) {
    return new Promise((done) => {
      let all = '';
      input.setEncoding('utf8');
      input.on('data', (d) => { all += d; });
      input.on('end', () => done(all.split('\n')[0].trim()));
    });
  }
  process.stdout.write(question);
  return new Promise((done) => {
    let typed = '';
    input.setRawMode(true);
    input.setEncoding('utf8');
    input.resume();
    const take = (chunk) => {
      for (const c of chunk) {
        if (c === '\u0003') { input.setRawMode(false); process.stdout.write('\n'); process.exit(1); }
        if (c === '\r' || c === '\n') {
          input.setRawMode(false);
          input.pause();
          input.off('data', take);
          process.stdout.write('\n');
          done(typed.trim());
          return;
        }
        if (c === '\u007f' || c === '\b') typed = typed.slice(0, -1);
        else typed += c;
      }
    };
    input.on('data', take);
  });
}

const address = await readHidden('Paste the THROWAWAY database\'s public address (it will not show), then Enter: ');
let parts;
try {
  parts = new URL(address);
} catch {
  stop('That is not a database address (it starts postgresql://).');
}
if (!/^postgres(ql)?:$/.test(parts.protocol) || !parts.hostname || parts.pathname.length < 2) stop('That is not a database address (it starts postgresql:// and ends with a database name).');

const database = decodeURIComponent(parts.pathname.slice(1));
const env = {
  ...process.env,
  PGHOST: parts.hostname,
  PGPORT: parts.port || '5432',
  PGUSER: decodeURIComponent(parts.username),
  PGPASSWORD: decodeURIComponent(parts.password),
  PGDATABASE: database,
  ...(parts.searchParams.get('sslmode') ? { PGSSLMODE: parts.searchParams.get('sslmode') } : {}),
};

// what a program said, with the address's own parts taken out
const hide = (text) => [env.PGPASSWORD, env.PGHOST].filter(Boolean).reduce((t, s) => t.split(s).join('(hidden)'), String(text));
const firstLines = (text) => hide(text).trim().split('\n').slice(0, 4).join('\n');

function ask(question) {
  const r = spawnSync(psql, ['-X', '-w', '-At', '-v', 'ON_ERROR_STOP=1', '-c', question], { env, encoding: 'utf8' });
  if (r.status !== 0) stop(`The database did not answer.\n${firstLines(r.stderr || r.error?.message || '')}`);
  return r.stdout.trim();
}

const there = Number(ask("select count(*) from pg_catalog.pg_tables where schemaname not in ('pg_catalog', 'information_schema')"));
if (there > 0) stop(`That database already has tables (${there}). A test restore needs a new, empty, throwaway one. Nothing was changed.`);

console.log('Opening the copy into the empty database...');
const unlock = spawn(age, ['-d', '-i', keyFile, file], { stdio: ['ignore', 'pipe', 'pipe'] });
const script = spawn(pgRestore, ['--no-owner', '--no-privileges', '--file=-'], { stdio: ['pipe', 'pipe', 'pipe'] });
const load = spawn(psql, ['-X', '-w', '-q', '-v', 'ON_ERROR_STOP=1', '-f', '-'], { env, stdio: ['pipe', 'ignore', 'pipe'] });
const ended = (child) => new Promise((done) => { child.on('error', () => done(-1)); child.on('close', done); });
const unlockEnded = ended(unlock);
const scriptEnded = ended(script);
const loadEnded = ended(load);
let unlockSaid = '';
let scriptSaid = '';
let loadSaid = '';
unlock.stderr.on('data', (d) => { unlockSaid += d; });
script.stderr.on('data', (d) => { scriptSaid += d; });
load.stderr.on('data', (d) => { loadSaid += d; });
script.stdin.on('error', () => { /* pg_restore stopped reading; its own words say why */ });
load.stdin.on('error', () => { /* psql stopped reading; its own words say why */ });

// PostgreSQL 17's tools and later set transaction_timeout at the top, which an older server refuses. That one line, in the opening lines only, is left out.
let head = Buffer.alloc(0);
let past = false;
const open = (stream) => {
  past = true;
  stream.push(Buffer.from(head.toString('latin1').replace(/^SET transaction_timeout = 0;\r?\n/m, ''), 'latin1'));
};
const opening = new Transform({
  transform(chunk, _encoding, done) {
    if (past) { done(null, chunk); return; }
    head = Buffer.concat([head, chunk]);
    if (head.length >= 4096) open(this);
    done();
  },
  flush(done) {
    if (!past) open(this);
    done();
  },
});
const fed = new Promise((done) => { opening.on('end', done); });

// psql stops at the first error; the others must not wait on a pipe nobody reads
let stoppedEarly = false;
loadEnded.then(() => {
  if (unlock.exitCode === null) { stoppedEarly = true; unlock.kill(); }
  script.kill();
  script.stdout.resume();
});

// ONE transaction, closed by us: nothing is kept unless the copy opened whole AND turned into commands whole
load.stdin.write('BEGIN;\n');
unlock.stdout.pipe(script.stdin);
script.stdout.pipe(opening).pipe(load.stdin, { end: false });
const [unlockCode, scriptCode] = await Promise.all([unlockEnded, scriptEnded]);
await Promise.race([fed, loadEnded]);
const whole = unlockCode === 0 && scriptCode === 0;
if (load.exitCode === null) load.stdin.end(whole ? '\nCOMMIT;\n' : '');
const loadCode = await loadEnded;

// only the error lines: the lines under them can quote a row, and a row is somebody's writing
const errors = (said) => hide(said).split('\n').filter((line) => /error:/i.test(line)).slice(0, 3).join('\n');
if (unlockCode !== 0 && !stoppedEarly) stop(`The copy could not be opened: is this the right key file, and the whole download?\n${firstLines(unlockSaid)}`);
if (!whole || loadCode !== 0) stop(`The copy opened but did not load into the database. (If it says "unsupported version", install a newer PostgreSQL.)\n${errors(scriptSaid)}\n${errors(loadSaid)}`);

// numbers only: never a word of anyone's writing, never an address
console.log('The copy opened. In it:');
console.log(`  writers: ${ask('select count(*) from users')}`);
console.log(`  pages and boards: ${ask('select count(*) from journal_entries')}`);
console.log(`  projects: ${ask('select count(*) from projects')}`);
console.log(`  files: ${ask('select count(*) from stored_files')}`);
console.log(`  newest writing: ${ask("select coalesce(to_char(max(updated_at) at time zone 'UTC', 'YYYY-MM-DD HH24:MI \"UTC\"'), 'none') from journal_entries")}`);
console.log('Now delete the throwaway database.');
