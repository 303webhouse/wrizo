// TRUST step C3c, second half (Fable, Dec 13, 6:02 pm: "C3c next, on a branch that merges the table, the floor and the weeks; off by its constant"): THE NIGHTLY TOTALS JOB, ON A REAL POSTGRES.
// apps/server/src/dashJob.ts reads which weeks and months are due (dashWeeks), counts them (dashCounts) AS THE FILLING ROLE, makes the rows (dashRows, through the floor) and writes them into dash.totals once. This check seeds a world with answers worked by hand, runs the job on chosen days, and reads what it stored AS THE DASHBOARD'S ROLE.
// Red first. The job is OFF by a constant and nothing schedules it: nothing is collected.
//
// SAFETY: it refuses to run unless DATABASE_URL names a database on THIS machine (dash-job-pg-ci.mjs makes a throwaway one on a hosted runner).
//   DATABASE_URL=postgres://<a role that may create roles>:<password>@127.0.0.1:5432/<empty db> node apps/server/scripts/dash-job-pg.mjs
//
// THE WORLD (UTC; the week is 2026-12-07 to 2026-12-13):
//   u1-u30 joined 11-01 (u1-u20 said yes to the Alpha record) · u31-u36 joined 12-08 · u37 joined 12-09 and asked to leave 12-11   -> 37 accounts open at the week's end, 7 joined, 1 leaving
//   in the week: u1-u12 wrote on one day, u13-u18 on two, u19-u24 on three, u25-u27 on four (27 writers); every session 600 s, 100 words, 10 s from the desk to the first key; u1-u24 also a journal session and u1-u2 a sprint session on 12-07 -> 80 sessions
//   doors (12-08): u1-u20 new:blank, u1-u17 rail:plan, u1-u3 rail:journal
//   November's joiners (30): 22 wrote the day after, 10 in days 7 to 13, 3 in days 28 to 34
import fs from 'node:fs';
import path from 'node:path';
import { loadServer, svRequire, swap, SERVER } from './tutor-eval/load-server.mjs';

let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const done = () => { console.log(`\nDASH-JOB-PG VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`); process.exit(fails ? 1 : 0); };

const url = process.env.DATABASE_URL || '';
let host = '';
try { host = new URL(url).hostname; } catch { /* not a URL */ }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) { console.error('DASH-JOB-PG: refused. DATABASE_URL must name a database on this machine.'); process.exit(2); }
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-check-secret';
process.env.NODE_ENV = 'test';

const FILES = ['env.ts', 'db.ts', 'migrate.ts', 'alphaDoors.ts', 'dashWall.ts', 'dashFloor.ts', 'dashWeeks.ts', 'dashCounts.ts', 'dashRows.ts', 'dashJob.ts'];
const s = loadServer({ files: FILES });
if (!s.has('dashJob.ts')) { ok('J0 the job exists (apps/server/src/dashJob.ts)', false, 'no such file yet'); s.cleanup(); done(); }
const { pool } = s.load('db.ts');
const { runMigrations } = s.load('migrate.ts');
const wall = s.load('dashWall.ts');
const doors = s.load('alphaDoors.ts').ALPHA_DOORS;
const job = s.load('dashJob.ts');
const pg = svRequire('pg');
const read = (f) => fs.readFileSync(path.join(SERVER, 'src', f), 'utf8').split('\r\n').join('\n');
const JOB_SRC = read('dashJob.ts');

const T = (day, time = '10:00:00') => `${day}T${time}Z`;
const OPTS = { firstDay: '2026-12-07', firstMonth: '2026-11-01' };
const uid = {};
const fill = (today, mod = job, opts = OPTS) => mod.fillDashTotals(pool, today, opts);
const owner = new URL(url).username;
const q = (x) => `"${String(x).replace(/"/g, '""')}"`;

try {
  await runMigrations();
  await wall.buildDashWall(pool);
  const version = Number((await pool.query('show server_version_num')).rows[0].server_version_num);
  // take away the app's right to become the filling role (the wall gives it back)
  const takeBack = () => pool.query(version >= 160000 ? `revoke set option for dash_fill from ${q(owner)}` : `revoke dash_fill from ${q(owner)}`);

  // ---- the world ----
  const mk = async (n, created, yes, deleted) => {
    uid[n] = (await pool.query(`insert into users (email, pass_hash, name, created_at, alpha_consent_at, account_deleted_at) values ($1, 'x', $2, $3::timestamptz, $4, $5) returning id`,
      [`u${n}@check.invalid`, `u${n}`, T(created), yes ? T(created) : null, deleted ? T(deleted) : null])).rows[0].id;
  };
  for (let n = 1; n <= 30; n += 1) await mk(n, '2026-11-01', n <= 20, null);
  for (let n = 31; n <= 36; n += 1) await mk(n, '2026-12-08', false, null);
  await mk(37, '2026-12-09', false, '2026-12-11');
  let sid = 0;
  const session = async (n, day, time, surface, words = 100, secs = 600) => {
    sid += 1;
    const at = T(day, time);
    const key = new Date(Date.parse(at) + 10000).toISOString();
    await pool.query(`insert into sessions_log (id, user_id, started_at, first_keystroke_at, words, duration_sec, surface, desk_opened_at, updated_at) values ($1, $2, $3::timestamptz, $4::timestamptz, $5, $6, $7, $8, now())`,
      [`s${sid}`, uid[n], at, key, words, secs, surface, at]);
  };
  const days = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10'];
  const plan = [[1, 12, 1], [13, 18, 2], [19, 24, 3], [25, 27, 4]];
  for (const [from, to, d] of plan) for (let n = from; n <= to; n += 1) for (let k = 0; k < d; k += 1) await session(n, days[k], '10:00:00', 'page');
  for (let n = 1; n <= 24; n += 1) await session(n, '2026-12-07', '11:00:00', 'journal');
  for (let n = 1; n <= 2; n += 1) await session(n, '2026-12-07', '12:00:00', 'sprint');
  const ev = async (n, door) => pool.query(`insert into alpha_events (user_id, door, at) values ($1, $2, '2026-12-08'::date)`, [uid[n], door]);
  for (let n = 1; n <= 20; n += 1) await ev(n, 'new:blank');
  for (let n = 1; n <= 17; n += 1) await ev(n, 'rail:plan');
  for (let n = 1; n <= 3; n += 1) await ev(n, 'rail:journal');
  for (let n = 1; n <= 22; n += 1) await session(n, '2026-11-02', '10:00:00', 'page', 5, 60);
  for (let n = 1; n <= 10; n += 1) await session(n, '2026-11-09', '10:00:00', 'page', 5, 60);
  for (let n = 1; n <= 3; n += 1) await session(n, '2026-12-01', '10:00:00', 'page', 5, 60);

  await pool.query(`alter role dash_read password 'throwaway-reader'`);
  const readerUrl = new URL(url); readerUrl.username = 'dash_read'; readerUrl.password = 'throwaway-reader';
  const reader = new pg.Client({ connectionString: readerUrl.href });
  await reader.connect();
  const rows = async (where = '', params = []) => (await reader.query(`select span, starts::text as starts, measure, part, value::int as value, how, of_group::int as of_group from dash.totals ${where} order by span, starts, measure, part`, params)).rows;
  const totalRows = async () => (await reader.query('select count(*)::int as n from dash.totals')).rows[0].n;
  const wipe = () => pool.query('delete from dash.totals');
  const one = (rs, measure, part = '') => rs.find((r) => r.measure === measure && r.part === part);
  const is = (r, value, how, of) => !!r && r.value === value && r.how === how && r.of_group === of;

  // ---- the days ----
  await fill('2026-12-13');
  const t1 = await totalRows();
  ok('J1 the week is not written while it is still open: nothing on its last day', t1 === 0, t1);

  await fill('2026-12-14');
  const t2 = await rows();
  ok('J2 the day after the week: the three ACCOUNT numbers (open, joined, leaving) and the three first-step visit rows, none of the session numbers', t2.length === 6 && t2.every((r) => ['accounts_open', 'accounts_joined', 'accounts_leaving', 'visits_first_step'].includes(r.measure)) && t2.every((r) => r.span === 'week' && r.starts === '2026-12-07'), t2);
  const acc = t2;
  ok('J3 the account numbers through the floor, by the 37 open accounts: open 37, joined 7, and leaving (1) empty',
    is(one(acc, 'accounts_open'), 37, 'exact', 37) && is(one(acc, 'accounts_joined'), 7, 'exact', 37) && is(one(acc, 'accounts_leaving'), null, 'exact', 37), acc);

  await fill('2026-12-16');
  const t3 = await totalRows();
  ok('J4 two days later it is still only the account numbers and the visits (the sessions wait three more days)', t3 === 6, t3);

  await fill('2026-12-17');
  const w = await rows(`where span = 'week' and starts = '2026-12-07'`);
  ok('J5 three days after that the session numbers are written: 35 rows in all (3 + 3 visits + wrote + 5 sums and middles + 5 buckets + 14 doors + 4 surfaces)', w.length === 35, w.length);
  ok('J6 writers who wrote: 27 of the 37 open', is(one(w, 'writers_wrote'), 27, 'exact', 37), one(w, 'writers_wrote'));
  const sums = Object.fromEntries(['minutes_written', 'words_written', 'middle_session_minutes', 'middle_session_words', 'middle_seconds_to_key'].map((m) => [m, one(w, m)?.value]));
  ok('J7 sums and middles: 800 minutes, 8,000 words, a middle session of 10 minutes and 100 words, 10 seconds to the first key (27 writers behind each)', J(sums) === J({ minutes_written: 800, words_written: 8000, middle_session_minutes: 10, middle_session_words: 100, middle_seconds_to_key: 10 }), sums);
  const b = Object.fromEntries(['writers_1_day', 'writers_2_3_days', 'writers_4_days', 'writers_1to3_days', 'writers_2plus_days'].map((m) => [m, one(w, m) && [one(w, m).value, one(w, m).of_group]]));
  ok('J8 the days buckets were 12, 12 and 3: the three is MERGED into its neighbour, stored as "2 days or more" 15, and the folded ones are empty (never one part hidden)',
    J(b) === J({ writers_1_day: [12, 27], writers_2_3_days: [null, 27], writers_4_days: [null, 27], writers_1to3_days: [null, 27], writers_2plus_days: [15, 27] }), b);
  const dd = (d) => one(w, 'writers_door', d);
  ok('J9 doors by the 20 who said yes: everyone 20, 17 of 20 reads "16 or more of 20", 3 empty, and a door nobody opened reads none (0)',
    is(dd('new:blank'), 20, 'exact', 20) && is(dd('rail:plan'), 16, 'atleast', 20) && is(dd('rail:journal'), null, 'exact', 20) && is(dd('rail:trash'), 0, 'exact', 20) && w.filter((r) => r.measure === 'writers_door').length === doors.length,
    [dd('new:blank'), dd('rail:plan'), dd('rail:journal'), dd('rail:trash')]);
  const sf = (x) => one(w, 'writers_surface', x);
  ok('J10 surfaces by the 27 writers: page 27, journal 24 reads "23 or more of 27", sprint 2 empty, script none (0)',
    is(sf('page'), 27, 'exact', 27) && is(sf('journal'), 23, 'atleast', 27) && is(sf('sprint'), null, 'exact', 27) && is(sf('script'), 0, 'exact', 27), [sf('page'), sf('journal'), sf('sprint'), sf('script')]);

  await fill('2026-12-17');
  const t5 = await totalRows();
  ok('J11 run again the same night: nothing is written twice and nothing fails', t5 === 35, t5);

  // ---- the month ----
  await fill('2027-01-07');
  const m0 = (await rows(`where span = 'month'`)).length;
  await fill('2027-01-08');
  const m1 = await rows(`where span = 'month'`);
  ok('J12 a month\'s coming-back is not written until 38 days after it ends (not on 7 January, written on 8 January)', m0 === 0 && m1.length === 4 && m1.every((r) => r.starts === '2026-11-01'), { before: m0, after: m1.length });
  ok('J13 November\'s 30 joiners: 22 wrote the day after, 10 in days 7 to 13, 3 in days 28 to 34 (empty)',
    is(one(m1, 'writers_joined'), 30, 'exact', 30) && is(one(m1, 'writers_back_day1'), 22, 'exact', 30) && is(one(m1, 'writers_back_week1'), 10, 'exact', 30) && is(one(m1, 'writers_back_week4'), null, 'exact', 30), m1);
  const stored = await rows();
  ok('J14 the dashboard\'s own role reads all of it, and no row shows a group under five', stored.length > 36 && stored.every((r) => r.of_group === null || r.of_group >= 5), stored.length);

  // ---- the switch, the role and the app ----
  const calls = { n: 0 };
  const spy = { connect: async () => { calls.n += 1; throw Object.assign(new Error('WZMARKER secret detail'), { code: 'ECONNREFUSED' }); }, query: async () => { calls.n += 1; throw new Error('WZMARKER'); } };
  const logged = [];
  const realError = console.error;
  console.error = (...a) => { logged.push(a.map(String).join(' ')); };
  try { await job.runDashJob(spy); } finally { console.error = realError; }
  // PARKED (Dec 30: the dashboard goes live, Nick 4:49 pm), the old line verbatim:
  //   ok('J15 OFF by its constant: the job touches nothing and says nothing', job.DASH_JOB_ON === false && calls.n === 0 && logged.length === 0, { on: job.DASH_JOB_ON, calls: calls.n, logged });
  ok('J15 ON by its constant (the turn-on): a night\'s pass goes to the database, and a failure there is logged by its code only', job.DASH_JOB_ON === true && calls.n > 0 && logged.length === 1 && /ECONNREFUSED/.test(logged[0]) && !/WZMARKER|secret/.test(logged[0]), { on: job.DASH_JOB_ON, calls: calls.n, logged });
  const imported = fs.readdirSync(path.join(SERVER, 'src')).filter((f) => f.endsWith('.ts') && f !== 'dashJob.ts').filter((f) => /dashJob/.test(read(f)));
  // PARKED (Dec 30: the dashboard goes live, Nick 4:49 pm), the old line verbatim:
  //   ok('J16 nothing in the app imports the job or schedules it', imported.length === 0, imported);
  ok('J16 only the boot file imports the job, and it starts it after the wall', J(imported) === J(['index.ts']) && read('index.ts').indexOf('startDashJob(pool)') > read('index.ts').indexOf('buildWallAtBoot(pool)'), imported);
  const clock = JOB_SRC.match(/new Date\s*\(/g) || [];
  ok('J17 the clock is read in one place only (the function that names today), and the day and the first days are arguments everywhere else', clock.length === 1 && /function todayUtc\(\)[^}]*new Date\(\)/.test(JOB_SRC) && !/Date\.now|now\s*\(\s*\)|current_date/i.test(JOB_SRC), clock.length);

  // PARKED (Dec 30: the dashboard goes live, Nick 4:49 pm), the old line verbatim:
  //   let on;
  //   try { on = loadServer({ files: FILES.filter((f) => f !== 'env.ts' && f !== 'db.ts' && f !== 'migrate.ts' && f !== 'dashWall.ts'), mutate: { 'dashJob.ts': swap('export const DASH_JOB_ON = false', 'export const DASH_JOB_ON = true') } }); } catch (e) { on = null; }
  //   let threw = null; const logged2 = [];
  //   if (on) {
  //     console.error = (...a) => { logged2.push(a.map(String).join(' ')); };
  //     try { await on.load('dashJob.ts').runDashJob(spy); } catch (e) { threw = String(e.message); } finally { console.error = realError; on.cleanup(); }
  //   }
  //   ok('J18 (switched on, as a mutant) a failure never reaches the app: it is logged by its code only, and none of the failing connection\'s own words appear', on !== null && threw === null && logged2.length === 1 && /ECONNREFUSED/.test(logged2[0]) && !/WZMARKER|secret/.test(logged2[0]), { threw, logged2 });
  let threw = null; const logged2 = [];
  console.error = (...a) => { logged2.push(a.map(String).join(' ')); };
  try { await job.runDashJob(spy); } catch (e) { threw = String(e.message); } finally { console.error = realError; }
  ok('J18 a failure never reaches the app: it is logged by its code only, and none of the failing connection\'s own words appear', threw === null && logged2.length === 1 && /ECONNREFUSED/.test(logged2[0]) && !/WZMARKER|secret/.test(logged2[0]), { threw, logged2 });

  await wipe();
  await takeBack();
  let noRole = null; try { await fill('2027-03-01'); noRole = 'it worked'; } catch (e) { noRole = e.code || 'error'; }
  await wall.buildDashWall(pool);
  ok('J19 the job counts and writes AS the filling role: with the app\'s right to become that role taken away it fails, and the wall puts it back', noRole === '42501' && (await totalRows()) === 0, noRole);

  // each of the two guards alone keeps a week from being written twice: with the list of weeks already written taken out, the own refusal of the insert still does it
  {
    await wipe();
    let one;
    try { one = loadServer({ files: FILES.filter((f) => !['env.ts', 'db.ts', 'migrate.ts', 'dashWall.ts'].includes(f)), mutate: { 'dashJob.ts': swap("filled: await filled(client, 'week', 'accounts_open')", 'filled: []') } }); } catch (e) { one = null; }
    let twice = null, after = null;
    if (one) { try { const mod = one.load('dashJob.ts'); await fill('2026-12-14', mod); await fill('2026-12-14', mod); after = await totalRows(); } catch (e) { twice = e.code || 'error'; } finally { one.cleanup(); } }
    ok('J20 either guard alone is enough: with the list of weeks already written taken out, running the same night twice still writes each row once', one !== null && twice === null && after === 6, { twice, after });
  }

  // ---- mutants: one edit to a copy of the job, run against the same world ----
  const mutant = async (name, anchor, to, scenario) => {
    let m;
    const pairs = Array.isArray(anchor) ? anchor : [[anchor, to]];
    try { m = loadServer({ files: FILES.filter((f) => !['env.ts', 'db.ts', 'migrate.ts', 'dashWall.ts'].includes(f)), mutate: { 'dashJob.ts': (src) => pairs.reduce((acc, [a, b]) => swap(a, b)(acc), src) } }); } catch (e) { ok(name, false, 'the anchor was not found: ' + String(pairs[0][0]).slice(0, 60)); return; }
    let caught = false;
    try { await wipe(); caught = (await scenario(m.load('dashJob.ts'))) === true; } catch (e) { caught = true; } finally { m.cleanup(); await wipe(); await wall.buildDashWall(pool); }
    ok(name, caught, 'the mutant was not caught');
  };
  await mutant('M1 (mutant) the session numbers on the account lag: they are written the day after, J2 turns red', "lag: 'sessions'", "lag: 'accounts'", async (mod) => { await fill('2026-12-14', mod); return (await rows()).some((r) => r.measure === 'writers_wrote'); });
  await mutant('M2 (mutant) neither guard against writing a week twice (the list of weeks already written, and the own refusal of the insert): the second run fails, J11 turns red', [[' on conflict do nothing', ''], ["filled: await filled(client, 'week', 'accounts_open')", 'filled: []']], '', async (mod) => { await fill('2026-12-14', mod); await fill('2026-12-14', mod); return false; });
  await mutant('M3 (mutant) no switch to the filling role: with that right taken away it still runs, J19 turns red', 'set local role dash_fill', 'select 1', async (mod) => {
    await takeBack();
    try { await fill('2027-03-01', mod); return true; } catch (e) { return false; }
  });
  await mutant('M4 (mutant) the coming-back on the sessions\' three days: written far too early, J12 turns red', "lag: 'cohort'", "lag: 'sessions'", async (mod) => { await fill('2026-12-20', mod); return (await rows(`where span = 'month'`)).length > 0; });
  await reader.end();
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
} finally {
  await pool.end().catch(() => {});
  s.cleanup();
}
done();
