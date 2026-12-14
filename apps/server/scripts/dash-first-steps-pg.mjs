// TRUST, S5 FIRST STEPS, the DATA PATH, ON A REAL POSTGRES (Fable, Dec 14, 5:40 am: "S5, First Steps: build it ... Keep these as you wrote them: no cookie on any answer; no id, address or time of day in the table; nothing sent from a signed-in account; under 5 stored empty").
// Before any account exists, each time a visitor reaches a first step we add one to a daily total (Nick's Q10; notice sentence 2). This check holds the half that sits behind the wall:
//   the table first_steps_daily(day, step, n) that the route will add to, and nothing else in it; the filling role reads it, the dashboard's role cannot, and neither can write it;
//   the week's sum per step (dashCounts.weekVisits), the three rows (dashRows.visitRows), and the nightly job's added pass: written the day after the week, once, EMPTY when under 5.
// Red first. SAFETY: refuses to run unless DATABASE_URL names a database on THIS machine (dash-first-steps-pg-ci.mjs makes a throwaway one on a hosted runner).
//   DATABASE_URL=postgres://<a role that may create roles>:<password>@127.0.0.1:5432/<empty db> node apps/server/scripts/dash-first-steps-pg.mjs
//
// THE WORLD (UTC; the week is 2026-12-07 to 2026-12-13): started 30 + 40 + 60 = 130 in the week, 9 the day before and 7 the day after; reached 1 + 1 + 2 = 4; theme 2 + 3 = 5.
import fs from 'node:fs';
import path from 'node:path';
import { loadServer, svRequire, swap, SERVER } from './tutor-eval/load-server.mjs';

let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const done = () => { console.log(`\nDASH-FIRST-STEPS-PG VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`); process.exit(fails ? 1 : 0); };

const url = process.env.DATABASE_URL || '';
let host = '';
try { host = new URL(url).hostname; } catch { /* not a URL */ }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) { console.error('DASH-FIRST-STEPS-PG: refused. DATABASE_URL must name a database on this machine.'); process.exit(2); }
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-check-secret';
process.env.NODE_ENV = 'test';

const FILES = ['env.ts', 'db.ts', 'migrate.ts', 'alphaDoors.ts', 'dashWall.ts', 'dashFloor.ts', 'dashWeeks.ts', 'dashCounts.ts', 'dashRows.ts', 'dashJob.ts'];
const CODE_FILES = ['alphaDoors.ts', 'dashFloor.ts', 'dashWeeks.ts', 'dashCounts.ts', 'dashRows.ts', 'dashJob.ts'];
const s = loadServer({ files: FILES });
const { pool } = s.load('db.ts');
const { runMigrations } = s.load('migrate.ts');
const wall = s.load('dashWall.ts');
const pg = svRequire('pg');
const read = (f) => fs.readFileSync(path.join(SERVER, 'src', f), 'utf8').split('\r\n').join('\n');
const q = (x) => `"${String(x).replace(/"/g, '""')}"`;
const owner = new URL(url).username;

try {
  await runMigrations();
  await wall.buildDashWall(pool);
  await pool.query('delete from dash.totals');
  const there = (await pool.query(`select to_regclass('public.first_steps_daily') as t`)).rows[0].t;

  // ---- the table ----
  const cols = there ? (await pool.query(`select column_name as c, data_type as t from information_schema.columns where table_schema = 'public' and table_name = 'first_steps_daily' order by ordinal_position`)).rows : [];
  ok('F1 the table holds a day, a step and a number, and nothing else: no id, no address, no time of day, no account', J(cols.map((c) => `${c.c}:${c.t}`)) === J(['day:date', 'step:text', 'n:bigint']), cols);
  let refused = null;
  if (there) { try { await pool.query(`insert into first_steps_daily (day, step, n) values ('2026-12-01', 'fourth', 1)`); refused = 'accepted'; } catch (e) { refused = e.code; } }
  ok('F2 only the three steps are allowed in it (started, reached, theme): a fourth word is refused by the table itself', refused === '23514', refused);

  // ---- who can reach it ----
  await pool.query(`alter role dash_read password 'throwaway-reader'`);
  const readerUrl = new URL(url); readerUrl.username = 'dash_read'; readerUrl.password = 'throwaway-reader';
  const reader = new pg.Client({ connectionString: readerUrl.href });
  await reader.connect();
  const as = async (role, sql) => { const c = await pool.connect(); try { await c.query('begin'); await c.query(`set local role ${role}`); const r = await c.query(sql); await c.query('rollback'); return 'ok:' + r.rowCount; } catch (e) { await c.query('rollback').catch(() => {}); return e.code || 'error'; } finally { c.release(); } };
  const fillRead = there ? await as('dash_fill', 'select day, step, n from public.first_steps_daily') : 'none';
  const fillWrite = there ? await as('dash_fill', `insert into public.first_steps_daily (day, step, n) values ('2026-12-02', 'started', 1)`) : 'none';
  let readerRead = 'none';
  if (there) { try { await reader.query('select n from public.first_steps_daily'); readerRead = 'read'; } catch (e) { readerRead = e.code; } }
  ok('F3 the filling role may read the three columns and add nothing to it; the dashboard\'s own role cannot reach it at all', fillRead.startsWith('ok:') && fillWrite === '42501' && readerRead === '42501', { fillRead, fillWrite, readerRead });

  // ---- what the totals table accepts ----
  let putN = 0;
  const put = (part, value, how = 'exact', measure = 'visits_first_step') => pool.query(`insert into dash.totals (span, starts, measure, part, value, how, of_group) values ('week', ('2026-01-05'::date + $5::int * 7), $1, $2, $3, $4, null)`, [measure, part, value, how, putN += 1]).then(() => 'ok', (e) => e.code);
  const accepted = [await put('started', 130), await put('reached', null), await put('theme', 0)];
  const refusedRows = [await put('extra', 1), await put('', 1), await put('started', -1), await put('theme', 7, 'atleast')];
  await pool.query('delete from dash.totals');
  ok('F4 the wall takes the measure visits_first_step with its three parts (a number, or empty) and refuses a fourth part, no part, a negative number and "or more"', J(accepted) === J(['ok', 'ok', 'ok']) && refusedRows.every((r) => r === '23514'), { accepted, refusedRows });

  // ---- the world ----
  if (there) {
    const day = (d, step, n) => pool.query(`insert into first_steps_daily (day, step, n) values ($1, $2, $3)`, [d, step, n]);
    for (const [d, step, n] of [['2026-12-06', 'started', 9], ['2026-12-07', 'started', 30], ['2026-12-09', 'started', 40], ['2026-12-13', 'started', 60], ['2026-12-14', 'started', 7],
      ['2026-12-08', 'reached', 1], ['2026-12-10', 'reached', 1], ['2026-12-12', 'reached', 2], ['2026-12-08', 'theme', 2], ['2026-12-11', 'theme', 3]]) await day(d, step, n);
  }
  const CODE = ['dashCounts.ts', 'dashRows.ts', 'dashJob.ts'].map((f) => { try { return read(f); } catch { return ''; } });
  const counts = s.load('dashCounts.ts');
  const rowsMod = s.load('dashRows.ts');
  const job = s.load('dashJob.ts');

  // ---- the week's sum, as the filling role ----
  let sum = null;
  {
    const c = await pool.connect();
    try { await c.query('begin'); await c.query('set local role dash_fill'); sum = await counts.weekVisits(c, '2026-12-07'); await c.query('rollback'); } catch (e) { sum = 'THREW ' + String(e.message).slice(0, 120); } finally { c.release(); }
  }
  ok('F5 the week\'s sum per step, read as the filling role: Monday to Sunday only (130, 4, 5), the day before and the day after left out', J(sum && sum.visits) === J({ started: 130, reached: 4, theme: 5 }), sum);

  // ---- the rows ----
  const rows = rowsMod.visitRows ? rowsMod.visitRows('2026-12-07', { week: '2026-12-07', visits: { started: 130, reached: 4, theme: 5 } }) : null;
  const want = [['started', 130], ['reached', null], ['theme', 5]].map(([part, value]) => ({ span: 'week', starts: '2026-12-07', measure: 'visits_first_step', part, value, how: 'exact', of_group: null }));
  ok('F6 the rows: 130 as it is, 4 stored EMPTY (under 5), 5 as it is; no group, always "exact"', J(rows) === J(want), rows);

  // ---- the job ----
  const OPTS = { firstDay: '2026-12-07', firstMonth: '2026-11-01' };
  const stored = async () => (await reader.query(`select starts::text as starts, part, value::int as value from dash.totals where measure = 'visits_first_step' order by starts, part`)).rows;
  await job.fillDashTotals(pool, '2026-12-13', OPTS);
  const early = (await stored()).length;
  await job.fillDashTotals(pool, '2026-12-14', OPTS);
  const first = await stored();
  await job.fillDashTotals(pool, '2026-12-14', OPTS);
  const again = (await stored()).length;
  ok('F7 the job: nothing on the week\'s last day; the day after, the three visit rows (130, empty, 5); the same night again writes nothing twice; the dashboard\'s role reads them',
    early === 0 && J(first) === J([{ starts: '2026-12-07', part: 'reached', value: null }, { starts: '2026-12-07', part: 'started', value: 130 }, { starts: '2026-12-07', part: 'theme', value: 5 }]) && again === 3, { early, first, again });
  await job.fillDashTotals(pool, '2026-12-28', OPTS);
  const quiet = (await stored()).filter((r) => r.starts === '2026-12-21');
  ok('F8 a week with no visits at all still gets its three rows, all empty (it reads "under 5", never a missing number)', J(quiet.map((r) => [r.part, r.value])) === J([['reached', null], ['started', null], ['theme', null]]), quiet);
  const bare = CODE.map((t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''));
  ok('F9 the counts and the rows read no clock, and none of the three names an address', bare.every((t) => t.length > 0) && !/Date\.now|new Date\s*\(\s*\)|current_date/i.test(bare[0] + bare[1]) && !/inet_client_addr|remoteAddress|req\.ip/i.test(bare.join('')), bare.map((t) => t.length));

  // ---- mutants: one edit to a copy of the code, run against the same world ----
  const mutant = async (name, file, anchor, to, scenario, files = CODE_FILES) => {
    let m;
    try { m = loadServer({ files, mutate: { [file]: swap(anchor, to) } }); } catch (e) { ok(name, false, 'the anchor was not found: ' + anchor.slice(0, 60)); return; }
    let caught = false;
    try { await pool.query('delete from dash.totals'); caught = (await scenario(m)) === true; } catch (e) { caught = true; } finally { m.cleanup(); await pool.query('delete from dash.totals'); }
    ok(name, caught, 'the mutant was not caught');
  };
  await mutant('M1 (mutant) the floor off: a count of 4 written as 4, F6 turns red', 'dashRows.ts', 'value: n >= MIN_VISITS ? n : null', 'value: n', async (m) => J(m.load('dashRows.ts').visitRows('2026-12-07', { week: '2026-12-07', visits: { started: 130, reached: 4, theme: 5 } })) !== J(want));
  await mutant('M2 (mutant) the visits wait the sessions\' three extra days: not written the day after, F7 turns red', 'dashJob.ts', "const VISITS_LAG = 'accounts'", "const VISITS_LAG = 'sessions'", async (m) => { await m.load('dashJob.ts').fillDashTotals(pool, '2026-12-14', OPTS); return (await stored()).length !== 3; });
  await mutant('M3 (mutant) the week not bounded at its end: the day after counted, F5 turns red', 'dashCounts.ts', "const VISIT_DAYS = 'day >= $1::date and day < $2::date'", "const VISIT_DAYS = 'day >= $1::date and $2::date is not null'", async (m) => {
    const c = await pool.connect();
    try { await c.query('begin'); await c.query('set local role dash_fill'); const r = await m.load('dashCounts.ts').weekVisits(c, '2026-12-07'); return J(r.visits) !== J({ started: 130, reached: 4, theme: 5 }); } finally { await c.query('rollback').catch(() => {}); c.release(); }
  });
  await mutant('M4 (mutant) a fourth step allowed by the table: F2 turns red', 'dashWall.ts', "const FIRST_STEPS = ['started', 'reached', 'theme']", "const FIRST_STEPS = ['started', 'reached', 'theme', 'fourth']", async (m) => {
    await pool.query('drop table if exists public.first_steps_daily');
    await m.load('dashWall.ts').buildDashWall(pool);
    try { await pool.query(`insert into first_steps_daily (day, step, n) values ('2026-12-01', 'fourth', 1)`); await pool.query(`delete from first_steps_daily where step = 'fourth'`); return true; } catch (e) { return false; } finally { await pool.query('drop table if exists public.first_steps_daily'); await wall.buildDashWall(pool); }
  }, ['alphaDoors.ts', 'dashWall.ts']);
  await reader.end();
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
} finally {
  await pool.end().catch(() => {});
  s.cleanup();
}
done();
