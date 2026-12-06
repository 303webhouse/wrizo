// FLUX AT 1,500, THE DATABASE HALF (FIX; Nick, Dec 5; Fable, 6:10 pm: the intake's piece A). Flux opens at 1,500 words instead of 1,000, and who has it keeps it: once, at the first boot with the change,
// every account at 1,000 words or more, or whose desk is saved on Flux (users.prefs deskTheme), gets themes_opened.flux. The run-once mark is the server's own (table server_marks), never on her row.
// Proven against a REAL THROWAWAY Postgres, never production, by running the server's OWN compiled code (dist/migrate.js runMigrations, dist/sync.js's GET /theme-unlock route).
//   F1  999 words: shut (no mark on her row)            F2  1,000 and 1,200 at the first boot: open, kept
//   F3  a desk saved on Flux under 1,000: kept; a desk saved on another theme: shut
//   F4  after that boot: a new account at 1,000, 1,200 or 1,499 words is shut; at 1,500 open
//   F5  a second boot changes nothing: no row of hers moves, the mark is one row with the same time
//   F6  what was already opened on her row is still there; nothing on `users` is a new column
//   F7  the thresholds: Flux 1,500, the others as they were
// MUTANTS (the compiled server with ONE edit; each must turn its case RED): the update without the mark's condition (F5); the threshold left at 1,000 (F4); the desk clause dropped (F3).
// It borrows `embedded-postgres` from any install you point it at. Needs the server built (pnpm --filter @writer-studio/server build). During a box turn, run nothing.
// Run (repo root):  EMBEDDED_PG_FROM=F:/wrizo-work/pgproof/package.json  node apps/server/scripts/harness/flux-1500-db.mjs
import { createRequire } from 'node:module';
import { rmSync, readFileSync, writeFileSync, mkdtempSync, existsSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import net from 'node:net';

if (!process.env.EMBEDDED_PG_FROM) { console.error('Set EMBEDDED_PG_FROM to a package.json path whose install has embedded-postgres.'); process.exit(2); }
const here = dirname(fileURLToPath(import.meta.url));
const SERVER = join(here, '..', '..');
if (!existsSync(join(SERVER, 'dist', 'sync.js'))) { console.error('Build the server first: pnpm --filter @writer-studio/server build'); process.exit(2); }
const reqWR = createRequire(pathToFileURL(process.env.EMBEDDED_PG_FROM).href);
const reqSrv = createRequire(pathToFileURL(join(SERVER, 'package.json')).href);
const EmbeddedPostgres = reqWR('embedded-postgres').default || reqWR('embedded-postgres');
const { Pool } = reqSrv('pg');
const express = reqSrv('express');

// a FREE port, chosen by the OS - never a fixed one
const PORT = await new Promise((res, rej) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); s.on('error', rej); });
const base = `postgres://postgres:postgres@127.0.0.1:${PORT}/`;
// THE SAFETY: this harness only ever talks to its own throwaway server.
process.env.DATABASE_URL = `${base}f1500`;
process.env.SESSION_SECRET = 'flux-1500-harness-secret';
process.env.NODE_ENV = 'development';

const checks = [];
const ok = (n, p, d = '') => { checks.push([n, p, d]); console.log((p ? 'PASS ' : 'FAIL ') + n + (d ? '  ' + d : '')); };

const dir = join(mkdtempSync(join(tmpdir(), 'f1500-pg-')), 'data');
const pg = new EmbeddedPostgres({ databaseDir: dir, user: 'postgres', password: 'postgres', port: PORT, persistent: false, onLog: () => {} });
await pg.initialise(); await pg.start();
const copies = [];
const open = [];

/** The whole story on a database of its own, with one build of the server. */
async function story(distDir, dbName) {
  await pg.createDatabase(dbName);
  process.env.DATABASE_URL = `${base}${dbName}`;
  const r = createRequire(pathToFileURL(join(distDir, 'x.js')).href);
  for (const k of Object.keys(r.cache)) if (k.startsWith(distDir)) delete r.cache[k];
  const S = { migrate: r('./migrate.js'), sync: r('./sync.js'), db: r('./db.js') };
  const admin = new Pool({ connectionString: `${base}${dbName}` });
  admin.on('error', () => {}); S.db.pool.on('error', () => {});
  open.push(admin, S.db.pool);
  await admin.query('create extension if not exists pgcrypto');
  // the database as it stood before this change: today's schema without the marks table
  await S.migrate.runMigrations();
  await admin.query('drop table if exists server_marks');
  const columns = async () => (await admin.query(`select column_name from information_schema.columns where table_name='users' order by 1`)).rows.map((x) => x.column_name).join(',');
  const before = await columns();
  const account = async (name, words, desk = null, opened = { plateau: true }) => (await admin.query(
    `insert into users(email, pass_hash, words_written, themes_opened, prefs) values($1,'x',$2,$3::jsonb,$4::jsonb) returning id`,
    [`${name}@example.com`, words, JSON.stringify(opened), desk ? JSON.stringify({ deskTheme: { id: desk, at: '2026-12-01T00:00:00.000Z' } }) : null])).rows[0].id;
  const had = {
    w999: await account('w999', 999), w1000: await account('w1000', 1000), w1200: await account('w1200', 1200, null, { plateau: true, nomad: true }),
    deskFlux: await account('deskflux', 10, 'flux'), deskMachina: await account('deskmachina', 10, 'machina'),
  };
  // the route itself, behind a session that is just the id asked for
  const app = express();
  app.use((req, _res, next) => { req.session = { userId: req.headers['x-user'] }; next(); });
  app.use(S.sync.syncRouter);
  const server = await new Promise((res) => { const s = app.listen(0, '127.0.0.1', () => res(s)); });
  const unlock = async (id) => (await fetch(`http://127.0.0.1:${server.address().port}/theme-unlock`, { headers: { 'x-user': id } })).json();
  const flux = async (ids) => { const o = {}; for (const [k, id] of Object.entries(ids)) o[k] = (await unlock(id)).open.flux; return o; };
  const rows = async () => (await admin.query(`select email, words_written, themes_opened, prefs from users order by email`)).rows;

  await S.migrate.runMigrations();                       // THE FIRST BOOT WITH THE CHANGE
  const first = await flux(had);
  const w1200Row = (await admin.query('select themes_opened from users where id=$1', [had.w1200])).rows[0].themes_opened;
  const mark1 = await admin.query('select name, at from server_marks').then((q) => q.rows, () => []);   // no table: no mark
  const later = { n1000: await account('n1000', 1000), n1200: await account('n1200', 1200), n1499: await account('n1499', 1499), n1500: await account('n1500', 1500) };
  const rowsBefore = JSON.stringify(await rows());
  await S.migrate.runMigrations();                       // THE SECOND BOOT
  const rowsAfter = JSON.stringify(await rows());
  const second = await flux({ ...had, ...later });
  const mark2 = await admin.query('select name, at from server_marks').then((q) => q.rows, () => []);   // no table: no mark
  const thresholds = (await unlock(had.w999)).thresholds;
  await new Promise((res) => server.close(res));

  return {
    F1: [first.w999 === false, JSON.stringify(first)],
    F2: [first.w1000 === true && first.w1200 === true && second.w1000 === true && second.w1200 === true, JSON.stringify(first)],
    F3: [first.deskFlux === true && first.deskMachina === false, JSON.stringify(first)],
    F4: [second.n1000 === false && second.n1200 === false && second.n1499 === false && second.n1500 === true, JSON.stringify(second)],
    F5: [rowsBefore === rowsAfter && mark1.length === 1 && mark2.length === 1 && String(mark1[0].at) === String(mark2[0].at), JSON.stringify({ moved: rowsBefore !== rowsAfter, marks: mark2.length })],
    F6: [w1200Row.plateau === true && w1200Row.nomad === true && w1200Row.flux === true && (await columns()) === before, JSON.stringify(w1200Row)],
    F7: [JSON.stringify(thresholds) === JSON.stringify({ plateau: 0, machina: 0, flux: 1500, nomad: 5000, volant: 20000 }), JSON.stringify(thresholds)],
  };
}

try {
  const real = await story(join(SERVER, 'dist'), 'f1500');
  for (const [key, [pass, detail]] of Object.entries(real)) ok(`${key} (the server's own code)`, pass, detail);

  let n = 0;
  const mutant = async (name, file, from, to, expectRed) => {
    n += 1;
    const d = join(SERVER, `.f1500-mut-${n}`);
    copies.push(d);
    cpSync(join(SERVER, 'dist'), d, { recursive: true });
    const src = readFileSync(join(d, file), 'utf8');
    const out = src.replace(from, to);
    const landed = out !== src;
    writeFileSync(join(d, file), out);
    const got = landed ? await story(d, `f1500m${n}`) : null;
    ok(`MUTANT ${name}: ${expectRed} turns RED`, landed && got && got[expectRed][0] === false, landed ? got[expectRed][1] : 'the edit did not land');
  };
  await mutant('the update runs without the mark', 'migrate.js', 'where exists (select 1 from first)', 'where true', 'F5');
  await mutant('the threshold left at 1,000', 'sync.js', 'flux: 1500', 'flux: 1000', 'F4');
  await mutant('the desk clause dropped', 'migrate.js', "or prefs -> 'deskTheme' ->> 'id' = 'flux'", '', 'F3');
} catch (e) {
  ok('the run reached its end', false, String((e && e.message) || e).slice(0, 300));
} finally {
  for (const p of open) await p.end().catch(() => {});
  await pg.stop();
  for (const d of copies) rmSync(d, { recursive: true, force: true });
}

const bad = checks.filter((c) => !c[1]).length;
console.log(bad ? `\nFLUX-1500-DB VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nFLUX-1500-DB VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
