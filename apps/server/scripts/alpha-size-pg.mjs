// TRUST (Fable, Dec 12, 11:33 pm, Q17): THE ALPHA RECORD'S STORAGE, MEASURED, AND THE SMALLER SHAPE'S COST.
// Runs the server's own boot migration (it makes alpha_events as shipped: a row per door opened, a bigint id, an index on (user_id, at)), fills it with stand-in writers, and measures the table with its indexes.
// Then it folds the same rows to the proposed shape (one row per writer per door per day with a count) and asks whether anything the dashboard needs is lost: the number of writers who opened each door each week.
// Fills: a TYPICAL one (20 writers, 90 days, 25 doors a day each) and the CEILING the daily limit allows (the same, at ALPHA_MAX_PER_DAY = 500 a writer a day); each with today's 14 doors and with 22 (Q17's eight more).
//
// SAFETY: refuses to run unless DATABASE_URL names a database on THIS machine. Its writers are fake `.invalid` addresses on a throwaway database.
//   DATABASE_URL=postgres://user:pass@127.0.0.1:5432/emptydb node apps/server/scripts/alpha-size-pg.mjs
import { loadServer } from './tutor-eval/load-server.mjs';

let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 500)}`}`); };
const done = () => { console.log(`\nALPHA-SIZE VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`); process.exit(fails ? 1 : 0); };

const url = process.env.DATABASE_URL || '';
let host = '';
try { host = new URL(url).hostname; } catch { /* not a URL */ }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) { console.error('ALPHA-SIZE: refused. DATABASE_URL must name a database on this machine.'); process.exit(2); }
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-check-secret';
process.env.NODE_ENV = 'test';

const s = loadServer({ files: ['env.ts', 'db.ts', 'migrate.ts', 'alphaDoors.ts', 'alphaRecord.ts'] });
const { pool } = s.load('db.ts');
const { runMigrations } = s.load('migrate.ts');
const { ALPHA_DOORS } = s.load('alphaDoors.ts');
const { ALPHA_MAX_PER_DAY } = s.load('alphaRecord.ts');

const WRITERS = 20, DAYS = 90, TYPICAL = 25;
// Q17's eight: stand-in words of about the same length as the real ones, for size only
const EIGHT = ['rail:search', 'rail:export', 'rail:sources', 'rail:feedback', 'rail:workshop', 'rail:shelf', 'rail:ink-studio', 'rail:split-screen'];
const kb = (n) => `${(Number(n) / 1024).toFixed(0)} KB`;
const mb = (n) => `${(Number(n) / 1048576).toFixed(1)} MB`;
const one = async (sql, params) => (await pool.query(sql, params)).rows[0];

try {
  await runMigrations();
  ok('A1 the shipped table is a bigint id, a user, a door word and a day, with one index on (user, day)',
    (await pool.query(`select column_name from information_schema.columns where table_name = 'alpha_events' order by ordinal_position`)).rows.map((r) => r.column_name).join(',') === 'id,user_id,door,at'
      && Number((await one(`select count(*) n from pg_indexes where tablename = 'alpha_events'`)).n) === 2);   // the primary key and the (user, day) one

  await pool.query(`insert into users (email, pass_hash) select 'w' || g || '@check.invalid', 'x' from generate_series(1, ${WRITERS}) g`);
  const lines = [];
  let allSame = true, allSmaller = true;
  for (const [fillName, perDay] of [['typical (25 doors a writer a day)', TYPICAL], [`the daily limit (${ALPHA_MAX_PER_DAY} a writer a day)`, ALPHA_MAX_PER_DAY]]) {
    for (const [doorName, doors] of [['today\'s 14 doors', [...ALPHA_DOORS]], ['22 doors', [...ALPHA_DOORS, ...EIGHT]]]) {
      await pool.query('truncate alpha_events restart identity');
      await pool.query('drop table if exists alpha_door_days');
      await pool.query(
        `insert into alpha_events (user_id, door, at)
         select u.id, ($1::text[])[1 + floor(random() * ${doors.length})::int], current_date - d
         from users u, generate_series(0, ${DAYS - 1}) d, generate_series(1, ${perDay}) k`,
        [doors],
      );
      await pool.query('analyze alpha_events');
      const rows = Number((await one('select count(*) n from alpha_events')).n);
      const now = Number((await one(`select pg_total_relation_size('alpha_events') b`)).b);

      // the proposed shape, built by folding the rows just made
      await pool.query(`create table alpha_door_days (user_id uuid not null references users(id) on delete cascade, door text not null, day date not null, n int not null, primary key (user_id, door, day))`);
      await pool.query(`insert into alpha_door_days select user_id, door, at, count(*) from alpha_events group by user_id, door, at`);
      await pool.query('analyze alpha_door_days');
      const folded = Number((await one(`select pg_total_relation_size('alpha_door_days') b`)).b);
      const foldedRows = Number((await one('select count(*) n from alpha_door_days')).n);

      // what the dashboard needs: writers who opened each door in each week, and how many opens in all
      const a = (await pool.query(`select door, date_trunc('week', at)::date w, count(distinct user_id)::int n from alpha_events group by 1, 2 order by 1, 2`)).rows;
      const b = (await pool.query(`select door, date_trunc('week', day)::date w, count(distinct user_id)::int n from alpha_door_days group by 1, 2 order by 1, 2`)).rows;
      const sameWriters = JSON.stringify(a) === JSON.stringify(b);
      const sameOpens = Number((await one('select count(*) n from alpha_events')).n) === Number((await one('select sum(n) n from alpha_door_days')).n);
      allSame = allSame && sameWriters && sameOpens;
      allSmaller = allSmaller && folded < now;
      lines.push(`  ${fillName}, ${doorName}: ${rows.toLocaleString('en-US')} rows, ${mb(now)} whole (${Math.round(now / rows)} bytes a row); folded ${foldedRows.toLocaleString('en-US')} rows, ${kb(folded)} (${Math.round(folded / foldedRows)} bytes a row)`);
    }
  }
  console.log(`\nMEASURED on this Postgres, ${WRITERS} writers for ${DAYS} days (table with all its indexes; a year is about ${(365 / DAYS).toFixed(1)} times these):`);
  for (const l of lines) console.log(l);
  console.log('');
  ok('A2 folded to one row per writer per door per day, the number of writers who opened each door each week is the same, and so is the total of opens', allSame);
  ok('A3 the folded shape is smaller than the shipped one in every fill measured', allSmaller);
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
} finally {
  await pool.end().catch(() => {});
  s.cleanup();
}
done();
