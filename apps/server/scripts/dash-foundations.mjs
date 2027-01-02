// THE DASHBOARD'S FOUNDATIONS, LAID ONCE (Fable, Jan 1, 2027). Run by the owner, from the owner's own terminal. The app signs in to the live database as an ordinary role, which may make no role and no schema; the dashboard's wall needs four roles and two schemas
// (apps/server/src/dashFoundations.ts says what each is for). This makes them, as the database's own superuser, and nothing else. After it the app builds the rest of the wall by itself each time it starts.
//
// RUN, from the folder CHAT 1 deploys from (the Railway tool takes its project from the folder):
//   cd F:\wrizo-work\lanes\chat1
//   & "F:\wrizo-work\tools\railway-v5.81.1\bin\railway.exe" run --service Postgres node apps/server/scripts/dash-foundations.mjs
//
// WHAT IT DOES: says which project and database it has reached, and stops unless it is this app's; asks for the superuser's password with the typing hidden; makes what is missing, all or nothing, and says each in a line. Run again, it finds everything in place.
// WHAT IT NEVER DOES: read or change a word, a row or an account of anybody's; give the app more rights than to act as those four roles; print or keep the password, an address or any part of a connection. The password is never taken from the command line (a terminal keeps those).
// `--look` says what is there and what is missing, and changes nothing. `--user <name>`: a superuser not called postgres.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { readLine } from './set-password.mjs';
import { preflight } from './create-account.mjs';

const require = createRequire(import.meta.url);

/** the one list, read from the app's own source */
export function foundationsOf(app, db, version) {
  const ts = require('typescript'), m = { exports: {} };
  const js = ts.transpileModule(readFileSync(new URL('../src/dashFoundations.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  new Function('module', 'exports', js)(m, m.exports);
  return m.exports.foundations(app, db, version);
}

/** the role the app signs in as: the owner of her tables */
export async function appRole(db) { return String((await db.query(`select pg_get_userbyid(relowner) as app from pg_class where oid = 'public.users'::regclass`)).rows[0].app); }

/** ONLY THE WAY THAT NEVER SAYS THE PASSWORD. The database's certificate is its own and cannot be checked, so whoever answers could ask for the password itself, or for an old kind of hash of it, and the library would send it. This connection answers neither: only SCRAM, which proves the password without saying it. */
export function scramOnly(client) {
  for (const old of ['_handleAuthCleartextPassword', '_handleAuthMD5Password']) {
    if (typeof client[old] !== 'function') throw Object.assign(new Error('this library is not the one this was written for'), { code: 'LIBRARY' });
    client[old] = () => client.connection.emit('error', Object.assign(new Error('asked for the password itself'), { code: 'NOT-SCRAM' }));
  }
  return client;
}

/** `db`: one connection, as a superuser. Lays what is missing, all or nothing; with `look` it only asks. Returns each stone's name and whether it was there, was laid, or is missing. */
export async function layFoundations(db, { look = false } = {}) {
  const at = (await db.query(`select current_database() as db, current_setting('server_version_num')::int as version`)).rows[0], app = await appRole(db), out = [];
  await db.query('begin');
  try {
    for (const stone of foundationsOf(app, at.db, at.version)) {
      const there = (await db.query(stone.so)).rows[0]?.so === true;
      if (!there && !look) { await db.query(stone.lay); if ((await db.query(stone.so)).rows[0]?.so !== true) throw Object.assign(new Error(stone.name), { code: 'NOT-SO' }); }
      out.push({ name: stone.name, state: there ? 'there' : look ? 'missing' : 'laid' });
    }
    await db.query(look ? 'rollback' : 'commit');
    return out;
  } catch (e) { await db.query('rollback').catch(() => {}); throw e; }
}

const argAfter = (flag) => { const i = process.argv.indexOf(flag); return i >= 0 ? process.argv[i + 1] : null; };

async function main() {
  if (!process.stdin.isTTY) { console.error('Run this in a terminal you are typing into (it reads a password from the keyboard).'); process.exit(2); }
  const url = process.env.DATABASE_PUBLIC_URL || process.env.DATABASE_URL;
  if (!url) { console.error('No database connection is set. Run it through the Railway tool, as the note at the top of this file says.'); process.exit(2); }
  const { Client } = require('pg'), where = new URL(url), ssl = ['127.0.0.1', 'localhost'].includes(where.hostname) ? false : { rejectUnauthorized: false };
  const first = scramOnly(new Client({ connectionString: url, ssl })); let boss = null;
  try {
    await first.connect();
    const pre = await preflight(first); for (const line of pre.lines) console.log(line);
    if (!pre.ok) { console.error(`Stopped (${pre.code}): this is not the app's database. Nothing was changed.`); process.exit(2); }
    const user = argAfter('--user') || 'postgres';
    const password = await readLine(`Password of the database's superuser "${user}" (typing is hidden): `, { hidden: true });
    if (!password) { console.error('No password entered. Nothing was changed.'); process.exit(2); }
    boss = scramOnly(new Client({ host: where.hostname, port: Number(where.port || 5432), database: decodeURIComponent(where.pathname.slice(1)), user, password, ssl }));
    await boss.connect();
    if ((await boss.query('select rolsuper from pg_roles where rolname = current_user')).rows[0]?.rolsuper !== true) { console.error('That role is not a superuser. Nothing was changed.'); process.exit(2); }
    const look = process.argv.includes('--look'), done = await layFoundations(boss, { look });
    for (const d of done) console.log(`${d.state === 'there' ? 'already there' : d.state === 'laid' ? 'made' : 'MISSING'}: ${d.name}`);
    const n = done.filter((d) => d.state !== 'there').length;
    console.log(look ? `\n${n ? `${n} missing. Nothing was changed.` : 'Everything is in place.'}` : `\nDONE. ${n} made, ${done.length - n} were there already.`);
  } catch (err) {
    const code = err && err.code ? String(err.code) : 'error';
    console.error(code === '28P01' ? 'That password was not taken. Nothing was changed. Run it again.' : code === 'NOT-SCRAM' ? 'Stopped (NOT-SCRAM): whoever answered asked for the password itself, which this never sends. Nothing was changed. Tell Fable.' : `Could not finish (${code}). Nothing was changed.`);
    process.exitCode = 1;
  } finally {
    await boss?.end().catch(() => {}); await first.end().catch(() => {});
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main().catch((err) => { console.error(err && err.message === 'cancelled' ? 'Cancelled. Nothing was changed.' : 'Could not finish. Nothing was changed.'); process.exit(1); });
}
