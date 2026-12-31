// TRUST, S7a, THE SWITCH "LEAVE ME OUT OF THE TOTALS" (Q12), ON A REAL POSTGRES (Fable, Dec 14, 3:39 pm: "build S7a, S7c, S7d, S7b in your order, each OFF"; notice sentence 4 as mended: "every count that is made from accounts ... Weeks already counted stay as they were. The two daily counts hold no account, and the space your files take up ... stay whole").
// One nullable column, users.totals_out_at (no default: no old row changes). The counts that start from an account (weekCounts, monthCohort) leave an account that is out, WHEN A WEEK IS COUNTED:
//   the account, the sessions, the doors and the cohort of an account that is out are not counted; her account is not "open", "joined", "alpha" or a writer
//   a week already stored is never recounted (the job writes each week once); the filling role may read the column and write nothing
//   the visit totals, the Tutor totals and the storage total hold no account (or measure the disk) and stay whole
// Red first. SAFETY: refuses to run unless DATABASE_URL names a database on THIS machine (dash-out-pg-ci.mjs makes a throwaway one on a hosted runner).
//   DATABASE_URL=postgres://<a role that may create roles>:<password>@127.0.0.1:5432/<empty db> node apps/server/scripts/dash-out-pg.mjs
// THE WORLD (UTC): six writers P1..P6, all joined 2026-11-10, all consented to the Alpha record; each wrote one page session in the week of 2026-12-07 and used the door new:blank that week; P1, P2 and P3 also wrote on 2026-11-11 (the day after they joined).
import fs from 'node:fs';
import path from 'node:path';
import { loadServer, svRequire, swap, SERVER } from './tutor-eval/load-server.mjs';

let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const done = () => { console.log(`\nDASH-OUT-PG VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`); process.exit(fails ? 1 : 0); };

const url = process.env.DATABASE_URL || '';
let host = '';
try { host = new URL(url).hostname; } catch { /* not a URL */ }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) { console.error('DASH-OUT-PG: refused. DATABASE_URL must name a database on this machine.'); process.exit(2); }
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-check-secret';
process.env.NODE_ENV = 'test';

const FILES = ['env.ts', 'db.ts', 'migrate.ts', 'alphaDoors.ts', 'dashWall.ts', 'dashFloor.ts', 'dashWeeks.ts', 'dashCounts.ts', 'dashRows.ts', 'dashJob.ts'];
const CODE_FILES = ['alphaDoors.ts', 'dashCounts.ts'];
const s = loadServer({ files: FILES });
const { pool } = s.load('db.ts');
const read = (f) => { try { return fs.readFileSync(path.join(SERVER, 'src', f), 'utf8').split('\r\n').join('\n'); } catch { return ''; } };
const T = (day, time = '10:00:00') => `${day}T${time}Z`;
const made = [];

try {
  await s.load('migrate.ts').runMigrations();
  await s.load('dashWall.ts').buildDashWall(pool);
  await pool.query('delete from dash.totals');

  // ---- the column ----
  const col = (await pool.query(`select data_type as t, is_nullable as n, column_default as d from information_schema.columns where table_schema = 'public' and table_name = 'users' and column_name = 'totals_out_at'`)).rows[0];
  ok('O1 one nullable timestamp on the account, with no default (so no old row changes)', !!col && col.t === 'timestamp with time zone' && col.n === 'YES' && col.d === null, col);
  if (!col) { await pool.end().catch(() => {}); s.cleanup(); done(); }

  // ---- the world ----
  const id = {};
  for (let i = 1; i <= 6; i += 1) {
    id[`P${i}`] = (await pool.query(`insert into users (email, pass_hash, name, created_at, alpha_consent_at) values ($1, 'x', $2, $3::timestamptz, $3::timestamptz) returning id`, [`p${i}-out@check.invalid`, `P${i}`, T('2026-11-10')])).rows[0].id;
    made.push(id[`P${i}`]);
    await pool.query(`insert into sessions_log (id, user_id, started_at, first_keystroke_at, words, duration_sec, surface, updated_at) values ($1, $2, $3::timestamptz, $3::timestamptz, 100, 600, 'page', now())`, [`w${i}`, id[`P${i}`], T('2026-12-08')]);
    await pool.query(`insert into alpha_events (user_id, door, at) values ($1, 'new:blank', '2026-12-09')`, [id[`P${i}`]]);
    if (i <= 3) await pool.query(`insert into sessions_log (id, user_id, started_at, first_keystroke_at, words, duration_sec, surface, updated_at) values ($1, $2, $3::timestamptz, $3::timestamptz, 10, 60, 'page', now())`, [`d${i}`, id[`P${i}`], T('2026-11-11')]);
  }
  const counts = s.load('dashCounts.ts');
  const asFill = async (fn) => { const c = await pool.connect(); try { await c.query('set role dash_fill'); return await fn(c); } finally { await c.query('reset role').catch(() => {}); c.release(); } };
  const look = async (mod = counts) => asFill(async (c) => { const w = await mod.weekCounts(c, '2026-12-07'); const m = await mod.monthCohort(c, '2026-11-01'); return { open: w.counts.accounts_open, wrote: w.counts.writers_wrote, alpha: w.groups.alpha_open, door: w.parts.writers_door['new:blank'], page: w.parts.writers_surface.page, words: w.amounts.words_written.value, joined: m.counts.writers_joined, day1: m.counts.writers_back_day1 }; });
  let all;
  try { all = await look(); } catch (e) { all = 'THREW ' + String(e.message).slice(0, 160); }
  ok('O2 nobody out: the six are counted everywhere (the base the rest is measured from), as the filling role', J(all) === J({ open: 6, wrote: 6, alpha: 6, door: 6, page: 6, words: 600, joined: 6, day1: 3 }), all);

  // ---- the filling role may read the column and write nothing ----
  const as = async (sql) => { const c = await pool.connect(); try { await c.query('begin'); await c.query('set local role dash_fill'); const r = await c.query(sql); await c.query('rollback'); return 'ok:' + r.rowCount; } catch (e) { await c.query('rollback').catch(() => {}); return e.code || 'error'; } finally { c.release(); } };
  const grants = { read: await as('select totals_out_at from public.users'), write: await as(`update public.users set totals_out_at = now()`) };
  ok('O3 the filling role may read the switch\'s column and may not set it', grants.read.startsWith('ok:') && grants.write === '42501', grants);

  // ---- P1 switches it on: she is out of every count made from accounts ----
  await pool.query(`update users set totals_out_at = $2::timestamptz where id = $1`, [id.P1, T('2026-12-05')]);
  let one;
  try { one = await look(); } catch (e) { one = 'THREW ' + String(e.message).slice(0, 160); }
  ok('O4 one writer out (P1, who wrote, used the door and wrote the day after she joined): not open, not a writer, not alpha, not at the door, not joined, not back; her words are not counted',
    J(one) === J({ open: 5, wrote: 5, alpha: 5, door: 5, page: 5, words: 500, joined: 5, day1: 2 }), one);

  // ---- a week already counted stays as it was ----
  const job = s.load('dashJob.ts');
  await pool.query(`update users set totals_out_at = null where id = $1`, [id.P1]);
  await job.fillDashTotals(pool, '2026-12-29', { firstDay: '2026-12-07', firstMonth: '2026-11-01' });
  const stored = async () => (await pool.query(`select value::int as v from dash.totals where span = 'week' and starts = '2026-12-07' and measure = 'writers_wrote' and part = ''`)).rows[0];
  const before = await stored();
  await pool.query(`update users set totals_out_at = now() where id = any($1)`, [[id.P1, id.P2]]);
  await job.fillDashTotals(pool, '2027-01-05', { firstDay: '2026-12-07', firstMonth: '2026-11-01' });
  const after = await stored();
  ok('O5 a week already counted stays as it was: P1 and P2 switch it on after the week is stored, and the stored number does not move', before && before.v === 6 && after && after.v === 6, { before, after });

  // ---- a switch turned off puts her back in the next count ----
  await pool.query('update users set totals_out_at = null');
  const back = await look();
  ok('O6 switched off again, she is counted again (the next week counted has her in)', J(back) === J(all), back);

  // ---- what stays whole ----
  await pool.query(`update users set totals_out_at = now()`);
  const none = await look();
  ok('O7 every account out: the account counts are all zero (no number is made from nobody)', none && none.open === 0 && none.wrote === 0 && none.alpha === 0 && none.door === 0 && none.joined === 0, none);
  const src = read('dashCounts.ts');
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const stay = ['weekVisits', 'dayTutor', 'dayStorage'].map((fn) => { const a = code.indexOf(`export async function ${fn}`); const b = code.indexOf('export async function', a + 10); return /totals_out_at/.test(code.slice(a, b < 0 ? undefined : b)); });
  ok('O8 the visit totals, the Tutor totals and the storage total do not read the switch (they hold no account, or measure the disk)', J(stay) === J([false, false, false]), stay);

  // ---- mutants ----
  await pool.query('update users set totals_out_at = null');
  await pool.query(`update users set totals_out_at = now() where id = $1`, [id.P1]);
  const mutant = async (name, anchor, to, scenario) => {
    let m;
    try { m = loadServer({ files: CODE_FILES, mutate: { 'dashCounts.ts': swap(anchor, to) } }); } catch (e) { ok(name, false, 'the anchor was not found: ' + anchor.slice(0, 70)); return; }
    let caught = false;
    try { caught = (await scenario(m.load('dashCounts.ts'))) === true; } catch (e) { caught = true; } finally { m.cleanup(); }
    ok(name, caught, 'the mutant was not caught');
  };
  const want = J({ open: 5, wrote: 5, alpha: 5, door: 5, page: 5, words: 500, joined: 5, day1: 2 });
  await mutant('M1 (mutant) the sessions not filtered: her session is counted, O4 turns red', "const NOT_OUT_SESSIONS = 'user_id not in (select id from users where totals_out_at is not null)'", "const NOT_OUT_SESSIONS = 'true'", async (m) => J(await look(m)) !== want);
  await mutant('M2 (mutant) the accounts not filtered: she is still open, O4 turns red', "const NOT_OUT = 'totals_out_at is null'", "const NOT_OUT = 'true'", async (m) => J(await look(m)) !== want);
  await mutant('M3 (mutant) the doors not filtered: her door is counted, O4 turns red', "and ${CONSENTED} and u.${NOT_OUT} group by e.door", "and ${CONSENTED} group by e.door", async (m) => J(await look(m)) !== want);
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
} finally {
  try { if (made.length) { await pool.query('delete from alpha_events where user_id = any($1)', [made]); await pool.query('delete from sessions_log where user_id = any($1)', [made]); await pool.query('delete from users where id = any($1)', [made]); } } catch { /* a throwaway database */ }
  await pool.end().catch(() => {});
  s.cleanup();
}
done();
