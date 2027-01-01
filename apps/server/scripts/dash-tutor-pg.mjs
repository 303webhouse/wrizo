// TRUST, S6a, THE TUTOR'S DAILY COUNT: THE DATA PATH, ON A REAL POSTGRES (Fable, Dec 14, 9:31 am: S6 approved; "(i) The Tutor's counts are requests, not writers; under 5 stored empty. (ii) The day span: yes").
// The hook (tutor.ts, held by scripts/harness/tutor-count.mjs) only says "asked" or "stopped". This holds what happens to the word after it is handed in, and the night's pass:
//   tutorCount.ts adds one to today's total in tutor_daily(day, kind, n) and nothing else; a failure of it is let go; a word that is not one of the two writes nothing
//   the filling role may read the table and not write it; the dashboard's own role cannot reach it; the wall takes the two measures on a DAY with no part, and refuses a part
//   dashCounts.dayTutor reads one day; dashRows.tutorRows stores each total empty when under 5 (requests, not writers: there is no account to count); the job writes a day the day after, once
// Red first. SAFETY: refuses to run unless DATABASE_URL names a database on THIS machine (dash-tutor-pg-ci.mjs makes a throwaway one on a hosted runner).
//   DATABASE_URL=postgres://<a role that may create roles>:<password>@127.0.0.1:5432/<empty db> node apps/server/scripts/dash-tutor-pg.mjs
// THE WORLD (UTC): 2026-12-07 asked 12, stopped 3; 2026-12-06 asked 9 and 2026-12-08 asked 40 (the days either side); nothing at all on 2026-12-09.
import fs from 'node:fs';
import path from 'node:path';
import { loadServer, svRequire, swap, SERVER } from './tutor-eval/load-server.mjs';

let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const done = () => { console.log(`\nDASH-TUTOR-PG VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`); process.exit(fails ? 1 : 0); };

const url = process.env.DATABASE_URL || '';
let host = '';
try { host = new URL(url).hostname; } catch { /* not a URL */ }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) { console.error('DASH-TUTOR-PG: refused. DATABASE_URL must name a database on this machine.'); process.exit(2); }
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-check-secret';
process.env.NODE_ENV = 'test';

const FILES = ['env.ts', 'db.ts', 'migrate.ts', 'alphaDoors.ts', 'dashWall.ts', 'dashFloor.ts', 'dashWeeks.ts', 'dashCounts.ts', 'dashRows.ts', 'dashJob.ts', 'tutorCount.ts'];
const CODE_FILES = FILES.filter((f) => !['env.ts', 'db.ts', 'migrate.ts', 'dashWall.ts'].includes(f));
const s = loadServer({ files: FILES });
const { pool } = s.load('db.ts');
const pg = svRequire('pg');
const read = (f) => { try { return fs.readFileSync(path.join(SERVER, 'src', f), 'utf8').split('\r\n').join('\n'); } catch { return ''; } };

try {
  await s.load('migrate.ts').runMigrations();
  await s.load('dashWall.ts').buildDashWall(pool);
  await pool.query('delete from dash.totals');
  const there = (await pool.query(`select to_regclass('public.tutor_daily') as t`)).rows[0].t;

  // ---- the table ----
  const cols = there ? (await pool.query(`select column_name as c, data_type as t from information_schema.columns where table_schema = 'public' and table_name = 'tutor_daily' order by ordinal_position`)).rows : [];
  ok('T1 the table holds a day, a kind and a number, and nothing else: no account, no words, no model, no time of day', J(cols.map((c) => `${c.c}:${c.t}`)) === J(['day:date', 'kind:text', 'n:bigint']), cols);
  let refused = null;
  if (there) { try { await pool.query(`insert into tutor_daily (day, kind, n) values ('2026-12-01', 'timed_out', 1)`); refused = 'accepted'; } catch (e) { refused = e.code; } }
  ok('T2 only "asked" and "stopped" are allowed in it: another word (timed out, refused) is refused by the table itself', refused === '23514', refused);

  // ---- who can reach it ----
  await pool.query(`alter role dash_read password 'throwaway-reader'`);
  const readerUrl = new URL(url); readerUrl.username = 'dash_read'; readerUrl.password = 'throwaway-reader';
  const reader = new pg.Client({ connectionString: readerUrl.href });
  await reader.connect();
  const as = async (role, sql) => { const c = await pool.connect(); try { await c.query('begin'); await c.query(`set local role ${role}`); const r = await c.query(sql); await c.query('rollback'); return 'ok:' + r.rowCount; } catch (e) { await c.query('rollback').catch(() => {}); return e.code || 'error'; } finally { c.release(); } };
  const fillRead = there ? await as('dash_fill', 'select day, kind, n from public.tutor_daily') : 'none';
  const fillWrite = there ? await as('dash_fill', `insert into public.tutor_daily (day, kind, n) values ('2026-12-02', 'asked', 1)`) : 'none';
  let readerRead = 'none';
  if (there) { try { await reader.query('select n from public.tutor_daily'); readerRead = 'read'; } catch (e) { readerRead = e.code; } }
  ok('T3 the filling role may read the three columns and add nothing to it; the dashboard\'s own role cannot reach it at all', fillRead.startsWith('ok:') && fillWrite === '42501' && readerRead === '42501', { fillRead, fillWrite, readerRead });

  // ---- what the totals table accepts on a day ----
  let putN = 0;
  const put = (part, value, measure = 'tutor_asks', span = 'day') => pool.query(`insert into dash.totals (span, starts, measure, part, value, how, of_group) values ($1, ('2026-02-01'::date + $4::int), $2, $3, $5, 'exact', null)`, [span, measure, part, putN += 1, value]).then(() => 'ok', (e) => e.code);
  const accepted = [await put('', 12), await put('', null, 'tutor_stopped'), await put('', 0)];
  const refusedRows = [await put('x', 1), await put('', -1), await put('', 5, 'tutor_asks', 'year')];
  await pool.query('delete from dash.totals');
  ok('T4 the wall takes tutor_asks and tutor_stopped on a DAY, with no part, a number or empty; it refuses a part, a negative number and a span that is not week, month or day', J(accepted) === J(['ok', 'ok', 'ok']) && refusedRows.every((r) => r === '23514'), { accepted, refusedRows });

  // ---- the writer: tutorCount.ts ----
  const tc = s.has('tutorCount.ts') ? s.load('tutorCount.ts') : null;
  const today = (await pool.query(`select (now() at time zone 'utc')::date::text as d`)).rows[0].d;
  if (there) await pool.query('delete from tutor_daily');
  let rows = [];
  if (tc && there) { tc.noteTutorCount('asked'); tc.noteTutorCount('asked'); tc.noteTutorCount('stopped'); tc.noteTutorCount('timed_out'); tc.noteTutorCount(undefined); await new Promise((r) => setTimeout(r, 400)); rows = (await pool.query(`select day::text as day, kind, n::int as n from tutor_daily order by kind`)).rows; }
  // PARKED (Dec 30: the dashboard goes live, Nick 4:49 pm), the old line verbatim:
  //   ok('T5 the writer adds one to today\'s total of that word (UTC day): asked twice, stopped once; any other word writes nothing; and it is OFF as shipped', !!tc && /export const TUTOR_COUNT_ON = false\b/.test(read('tutorCount.ts')) && J(rows) === J([{ day: today, kind: 'asked', n: 2 }, { day: today, kind: 'stopped', n: 1 }]), { rows, tc: !!tc });
  ok('T5 the writer adds one to today\'s total of that word (UTC day): asked twice, stopped once; any other word writes nothing; and it is ON as shipped', !!tc && /export const TUTOR_COUNT_ON = true\b/.test(read('tutorCount.ts')) && J(rows) === J([{ day: today, kind: 'asked', n: 2 }, { day: today, kind: 'stopped', n: 1 }]), { rows, tc: !!tc });
  let threw = null, un = 0;
  if (tc && there) {
    const h = () => { un += 1; }; process.on('unhandledRejection', h);
    try { await pool.query('alter table tutor_daily rename to tutor_daily_away'); tc.noteTutorCount('asked'); await new Promise((r) => setTimeout(r, 400)); } catch (e) { threw = String(e.message).slice(0, 100); } finally { await pool.query('alter table tutor_daily_away rename to tutor_daily').catch(() => {}); process.off('unhandledRejection', h); }
  }
  ok('T6 a count that fails (the table gone for a moment) throws nothing and leaves nothing unhandled', !!tc && there && threw === null && un === 0, { threw, un });

  // ---- the world ----
  if (there) {
    await pool.query('delete from tutor_daily');
    for (const [d, kind, n] of [['2026-12-06', 'asked', 9], ['2026-12-07', 'asked', 12], ['2026-12-07', 'stopped', 3], ['2026-12-08', 'asked', 40]]) await pool.query(`insert into tutor_daily (day, kind, n) values ($1, $2, $3)`, [d, kind, n]);
  }
  const counts = s.load('dashCounts.ts');
  const rowsMod = s.load('dashRows.ts');
  const job = s.load('dashJob.ts');

  let one = null;
  {
    const c = await pool.connect();
    try { await c.query('begin'); await c.query('set local role dash_fill'); one = await counts.dayTutor(c, '2026-12-07'); await c.query('rollback'); } catch (e) { one = 'THREW ' + String(e.message).slice(0, 120); } finally { c.release(); }
  }
  ok('T7 one day\'s numbers, read as the filling role: that day only (asked 12, stopped 3), the days either side left out', J(one && one.tutor) === J({ asked: 12, stopped: 3 }), one);
  const tr = rowsMod.tutorRows ? rowsMod.tutorRows('2026-12-07', { day: '2026-12-07', tutor: { asked: 12, stopped: 3 } }) : null;
  const wantRows = [['tutor_asks', 12], ['tutor_stopped', null]].map(([measure, value]) => ({ span: 'day', starts: '2026-12-07', measure, part: '', value, how: 'exact', of_group: null }));
  ok('T8 the rows: 12 as it is, 3 stored EMPTY (under 5); no group, no part, always "exact"; 5 exactly is shown', J(tr) === J(wantRows) && !!rowsMod.tutorRows && rowsMod.tutorRows('2026-12-07', { day: '2026-12-07', tutor: { asked: 5, stopped: 0 } })[0].value === 5 && rowsMod.tutorRows('2026-12-07', { day: '2026-12-07', tutor: { asked: 5, stopped: 0 } })[1].value === null, tr);

  // ---- the job ----
  const OPTS = { firstDay: '2026-12-07', firstMonth: '2026-11-01', firstDailyDay: '2026-12-07' };
  const stored = async () => (await reader.query(`select starts::text as starts, measure, value::int as value from dash.totals where span = 'day' and measure like 'tutor_%' order by starts, measure`)).rows;
  await job.fillDashTotals(pool, '2026-12-07', OPTS);
  const early = (await stored()).length;
  await job.fillDashTotals(pool, '2026-12-08', OPTS);
  const first = await stored();
  await job.fillDashTotals(pool, '2026-12-08', OPTS);
  const again = (await stored()).length;
  ok('T9 the job: nothing on the day itself; the day after, the day\'s two rows (asked 12, stopped empty); the same night again writes nothing twice; the dashboard\'s role reads them',
    early === 0 && J(first) === J([{ starts: '2026-12-07', measure: 'tutor_asks', value: 12 }, { starts: '2026-12-07', measure: 'tutor_stopped', value: null }]) && again === 2, { early, first, again });
  await job.fillDashTotals(pool, '2026-12-11', OPTS);
  const quiet = (await stored()).filter((r) => r.starts === '2026-12-09');
  ok('T10 a day with no asks at all still gets its two rows, empty (it reads "under 5", never a missing number)', J(quiet.map((r) => [r.measure, r.value])) === J([['tutor_asks', null], ['tutor_stopped', null]]), quiet);
  await pool.query(`delete from dash.totals where span = 'day'`);
  await job.fillDashTotals(pool, '2026-12-20', { firstDay: '2026-12-07', firstMonth: '2026-11-01' });
  const none = (await stored()).length;
  ok('T11 without a first day for the day numbers the job writes none (the account and visit passes are as before)', none === 0, none);
  const CODE = ['dashCounts.ts', 'dashRows.ts', 'dashJob.ts', 'tutorCount.ts'].map((f) => read(f));
  const bare = CODE.map((t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''));
  ok('T12 the counts and the rows read no clock; tutorCount.ts names no account, no words and no model', bare.every((t) => t.length > 0) && !/Date\.now|new Date\s*\(\s*\)|current_date/i.test(bare[0] + bare[1]) && !/user_?id|userId|session|message|text\b|model/i.test(bare[3]), bare.map((t) => t.length));

  // ---- mutants ----
  const mutant = async (name, file, anchor, to, scenario) => {
    let m;
    try { m = loadServer({ files: FILES.filter((f) => f !== 'env.ts' && f !== 'db.ts' && f !== 'migrate.ts' && f !== 'dashWall.ts'), mutate: { [file]: swap(anchor, to) } }); } catch (e) { ok(name, false, 'the anchor was not found: ' + anchor.slice(0, 70)); return; }
    let caught = false;
    try { await pool.query(`delete from dash.totals`); caught = (await scenario(m)) === true; } catch (e) { caught = true; } finally { m.cleanup(); await pool.query(`delete from dash.totals`); }
    ok(name, caught, 'the mutant was not caught');
  };
  await mutant('M1 (mutant) the floor off: 3 stopped written as 3, T8 turns red', 'dashRows.ts', 'value: n >= MIN_ASKS ? n : null', 'value: n', async (m) => J(m.load('dashRows.ts').tutorRows('2026-12-07', { day: '2026-12-07', tutor: { asked: 12, stopped: 3 } })) !== J(wantRows));
  await mutant('M2 (mutant) the day waits three more days: not written the day after, T9 turns red', 'dashJob.ts', "const TUTOR_LAG = 'accounts'", "const TUTOR_LAG = 'sessions'", async (m) => { await m.load('dashJob.ts').fillDashTotals(pool, '2026-12-08', OPTS); return (await stored()).length !== 2; });
  await mutant('M3 (mutant) one day read as a week from it: the days after counted, T7 turns red', 'dashCounts.ts', "const TUTOR_DAY = 'day = $1::date'", "const TUTOR_DAY = 'day >= $1::date'", async (m) => {
    const c = await pool.connect();
    try { await c.query('begin'); await c.query('set local role dash_fill'); const r = await m.load('dashCounts.ts').dayTutor(c, '2026-12-07'); return J(r.tutor) !== J({ asked: 12, stopped: 3 }); } finally { await c.query('rollback').catch(() => {}); c.release(); }
  });
  {
    // M4 needs the real database under the mutant writer: its own copy of db.ts, ended after
    let m4 = null, red = false;
    try {
      m4 = loadServer({ files: ['env.ts', 'db.ts', 'tutorCount.ts'], mutate: { 'tutorCount.ts': swap('tutor_daily.n + 1', 'tutor_daily.n + 2') } });
      await pool.query('delete from tutor_daily');
      const w = m4.load('tutorCount.ts'); w.noteTutorCount('asked'); w.noteTutorCount('asked'); await new Promise((r) => setTimeout(r, 400));
      red = J((await pool.query('select n::int as n from tutor_daily')).rows) !== J([{ n: 2 }]);
      await m4.load('db.ts').pool.end().catch(() => {});
    } catch (e) { ok('M4 (mutant) the add made two: T5 turns red', false, 'the anchor was not found: ' + String(e.message).slice(0, 80)); red = null; } finally { if (m4) m4.cleanup(); await pool.query('delete from tutor_daily').catch(() => {}); }
    if (red !== null) ok('M4 (mutant) the add made two: T5 turns red', red, 'the mutant was not caught');
  }
  await reader.end();
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
} finally {
  await pool.end().catch(() => {});
  s.cleanup();
}
done();
