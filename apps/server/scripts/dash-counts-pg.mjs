// TRUST step C3a (Fable, Dec 13, 4:01 pm: "the C3 plan is approved as written ... the counts take the week's start as an argument and never read the clock"): THE WEEK'S COUNTS, AS PLAIN QUERIES ON A REAL POSTGRES.
// apps/server/src/dashCounts.ts counts, for one week (or one month's joiners), the raw numbers the nightly job will put through the floor. This check seeds a small world with answers worked by hand, then runs the counts AS THE FILLING ROLE (dash_fill, which may read only the named columns), so the database itself refuses a query that reaches past them.
// Red first. Nothing here is collected: dashCounts.ts is used by nothing yet.
//
// SAFETY: it refuses to run unless DATABASE_URL names a database on THIS machine (dash-counts-pg-ci.mjs makes a throwaway one on a hosted runner).
//   DATABASE_URL=postgres://<a role that may create roles>:<password>@127.0.0.1:5432/<empty db> node apps/server/scripts/dash-counts-pg.mjs
//
// THE WORLD (UTC; the week is 2026-12-07 to 2026-12-13):
//   people   A 11-20 (yes to the Alpha record) · B 11-25 · C 12-02 · D 12-08 (yes) · E 12-09, asked to leave 12-11 · F 12-14 · G 12-12 (yes)       all at 10:00
//   in the week, words > 0:  A four days (12-07 to 12-10) · B one day, two sessions · C two days · D three days · G one day (12-13 at 23:59:59)  = 5 writers; E's one session has 0 words
//   edges:  A has a session at 2026-12-06 23:59:59 (before) and at 2026-12-14 00:00:00 (after: the next week's first second)
import fs from 'node:fs';
import path from 'node:path';
import { loadServer, swap, SERVER } from './tutor-eval/load-server.mjs';

let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const done = () => { console.log(`\nDASH-COUNTS-PG VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`); process.exit(fails ? 1 : 0); };

const url = process.env.DATABASE_URL || '';
let host = '';
try { host = new URL(url).hostname; } catch { /* not a URL */ }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) { console.error('DASH-COUNTS-PG: refused. DATABASE_URL must name a database on this machine.'); process.exit(2); }
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-check-secret';
process.env.NODE_ENV = 'test';

const FILES = ['env.ts', 'db.ts', 'migrate.ts', 'alphaDoors.ts', 'dashWall.ts', 'dashCounts.ts'];
const s = loadServer({ files: FILES });
if (!s.has('dashCounts.ts')) { ok('K0 the counts exist (apps/server/src/dashCounts.ts)', false, 'no such file yet'); s.cleanup(); done(); }
const { pool } = s.load('db.ts');
const { runMigrations } = s.load('migrate.ts');
const wall = s.load('dashWall.ts');
const alphaDoors = s.load('alphaDoors.ts');
const counts = s.load('dashCounts.ts');
const SRC = fs.readFileSync(path.join(SERVER, 'src', 'dashCounts.ts'), 'utf8').split('\r\n').join('\n');
const WALL_SRC = fs.readFileSync(path.join(SERVER, 'src', 'dashWall.ts'), 'utf8').split('\r\n').join('\n');

const T = (day, time = '10:00:00') => `${day}T${time}Z`;
// [id, who, started, words, seconds, surface, desk (text), first key]
const SESSIONS = [
  ['A1', 'A', T('2026-12-07', '00:00:00'), 100, 600, 'page', T('2026-12-07', '00:00:00'), T('2026-12-07', '00:00:10')],   // the week's first second: counted
  ['A2', 'A', T('2026-12-08', '09:00:00'), 200, 1200, 'page', T('2026-12-08', '09:00:00'), T('2026-12-08', '09:00:20')],
  ['A3', 'A', T('2026-12-09', '09:00:00'), 50, 300, 'page', null, null],
  ['A4', 'A', T('2026-12-10', '09:00:00'), 80, 600, 'page', null, null],
  ['A5', 'A', T('2026-12-06', '23:59:59'), 33, 333, 'page', null, null],                                                    // one second before: not this week
  ['A6', 'A', T('2026-12-14', '00:00:00'), 40, 400, 'page', null, null],                                                    // the next week's first second: not this week
  ['B1', 'B', T('2026-12-07', '10:00:00'), 10, 60, 'journal', T('2026-12-07', '10:00:00'), T('2026-12-07', '10:01:00')],
  ['B2', 'B', T('2026-12-07', '11:00:00'), 20, 120, 'rogue', null, null],                                                  // a surface that is not one of ours
  ['C1', 'C', T('2026-12-08', '10:00:00'), 40, 300, 'page', T('2026-12-08', '10:00:00'), T('2026-12-08', '10:00:30')],
  ['C2', 'C', T('2026-12-09', '10:00:00'), 60, 300, 'page', T('2026-12-09', '10:00:00'), T('2026-12-09', '09:59:00')],     // a first key before the desk: left out of the seconds, as D3
  ['C3', 'C', T('2026-12-03', '10:00:00'), 5, 60, 'page', null, null],                                                      // the day after she joined
  ['C4', 'C', T('2027-01-02', '10:00:00'), 5, 60, 'page', null, null],                                                      // day 31 after she joined
  ['D1', 'D', T('2026-12-08', '10:00:00'), 70, 600, 'sprint', T('2026-12-08', '10:00:00'), T('2026-12-08', '10:00:40')],
  ['D2', 'D', T('2026-12-09', '10:00:00'), 90, 600, 'sprint', 'garbage', T('2026-12-09', '10:00:05')],                       // a desk time that is not a time: ignored, never an error
  ['D3', 'D', T('2026-12-10', '10:00:00'), 30, 600, 'sprint', T('2026-12-10', '10:00:10'), T('2026-12-10', '10:00:05')],     // first key before the desk: ignored
  ['D4', 'D', T('2026-12-16', '10:00:00'), 5, 60, 'sprint', null, null],                                                    // day 8 after she joined
  ['G1', 'G', T('2026-12-13', '23:59:59'), 120, 900, 'script', T('2026-12-13', '23:00:00'), T('2026-12-13', '23:00:50')],   // the week's last second: counted
  ['G2', 'G', T('2026-12-18', '10:00:00'), 5, 60, 'script', null, null],                                                    // day 6 after she joined: not week 1
  ['G3', 'G', T('2026-12-26', '10:00:00'), 5, 60, 'script', null, null],                                                    // day 14: not week 1
  ['E1', 'E', T('2026-12-10', '10:00:00'), 0, 600, 'page', null, null],                                                     // she opened it and wrote nothing
  ['E2', 'E', T('2026-12-11', '10:00:00'), 500, 60, 'page', null, null],                                                    // a Page she only read: its words, no first key
  ['F1', 'F', T('2026-12-15', '10:00:00'), 5, 60, 'page', null, null],                                                      // the day after she joined
];
const PEOPLE = { A: ['2026-11-20', true], B: ['2026-11-25', false], C: ['2026-12-02', false], D: ['2026-12-08', true], E: ['2026-12-09', false], F: ['2026-12-14', false], G: ['2026-12-12', true] };
const EVENTS = [['A', 'new:blank', '2026-12-08'], ['A', 'rail:plan', '2026-12-09'], ['A', 'rail:plan', '2026-12-10'], ['A', 'rail:trash', '2026-12-14'], ['A', 'rogue:door', '2026-12-09'],
  ['D', 'new:blank', '2026-12-08'], ['D', 'rail:journal', '2026-12-09'], ['B', 'new:blank', '2026-12-07']];

try {
  await runMigrations();
  await wall.buildDashWall(pool);
  const id = {};
  for (const [who, [created, consent]] of Object.entries(PEOPLE)) {
    id[who] = (await pool.query(`insert into users (email, pass_hash, name, created_at, alpha_consent_at, account_deleted_at) values ($1, 'x', $2, $3::timestamptz, $4, $5) returning id`,
      [`${who}@check.invalid`, who, T(created), consent ? T(created) : null, who === 'E' ? T('2026-12-11') : null])).rows[0].id;
  }
  for (const [sid, who, at, words, secs, surface, desk, key] of SESSIONS) {
    await pool.query(`insert into sessions_log (id, user_id, started_at, first_keystroke_at, words, duration_sec, surface, desk_opened_at, updated_at) values ($1, $2, $3::timestamptz, $4::timestamptz, $5, $6, $7, $8, now())`, [sid, id[who], at, key ?? (words > 0 && sid !== 'E2' ? at : null) /* a sitting she wrote in has a first key, as the app records it */, words, secs, surface, desk]);
  }
  for (const [who, door, at] of EVENTS) await pool.query(`insert into alpha_events (user_id, door, at) values ($1, $2, $3::date)`, [id[who], door, at]);

  // the counts are made AS THE FILLING ROLE: a query that reaches a column it was not granted fails here with a permission error
  const asFill = async (fn) => {
    const c = await pool.connect();
    try { await c.query('set role dash_fill'); return await fn(c); } finally { await c.query('reset role').catch(() => {}); c.release(); }
  };
  const week = (mod, day) => asFill((c) => mod.weekCounts(c, day));
  let w1, w2, cohort, err = null;
  try { w1 = await week(counts, '2026-12-07'); w2 = await week(counts, '2026-12-14'); cohort = await asFill((c) => counts.monthCohort(c, '2026-12-01')); } catch (e) { err = String(e.message || e).slice(0, 300); }
  ok('K1 the counts run as the filling role, which may read only the named columns', err === null && w1 && w2 && cohort, err);
  if (err) { done(); }

  const c1 = w1.counts, a1 = w1.amounts;
  ok('K2 accounts: open at the week\'s end (a waiting account counts), joined, asked to leave', c1.accounts_open === 6 && c1.accounts_joined === 3 && c1.accounts_leaving === 1, { open: c1.accounts_open, joined: c1.accounts_joined, leaving: c1.accounts_leaving });
  // PARKED (Dec 30: a day of writing is a sitting with a first key, not a Page with words; Fable, 7:34 pm), the old line verbatim:
  //   ok('K3 writers who wrote (a session of one word or more; E wrote nothing), and the week\'s edges: the first and last second are in, the second before and the next week\'s first second are out',
  ok('K3 writers who wrote (a sitting with a first key; E opened a Page and, another day, only read one), and the week\'s edges: the first and last second are in, the second before and the next week\'s first second are out',
    c1.writers_wrote === 5 && a1.words_written.value === 870 && a1.minutes_written.value === 103 && a1.words_written.writers === 5 && a1.minutes_written.writers === 5, { wrote: c1.writers_wrote, words: a1.words_written, minutes: a1.minutes_written });
  ok('K4 the week after is counted on its own: A at the first second, D, F and G (the same sessions never counted twice)',
    w2.counts.writers_wrote === 4 && w2.amounts.words_written.value === 55 && w2.amounts.minutes_written.value === 10, { wrote: w2.counts.writers_wrote, words: w2.amounts.words_written, minutes: w2.amounts.minutes_written });
  ok('K5 days written: one day, two or three, four or more, and the two folds (B\'s two sessions on one day are one day)',
    c1.writers_1_day === 2 && c1.writers_2_3_days === 2 && c1.writers_4_days === 1 && c1.writers_1to3_days === 4 && c1.writers_2plus_days === 3, { d1: c1.writers_1_day, d23: c1.writers_2_3_days, d4: c1.writers_4_days, f13: c1.writers_1to3_days, f2p: c1.writers_2plus_days });
  ok('K6 the middle session\'s minutes and words, and the middle seconds from the desk to the first key (a bad desk time, a first key before the desk and a missing key are left out), each with the writers behind it',
    a1.middle_session_minutes.value === 10 && a1.middle_session_words.value === 65 && a1.middle_seconds_to_key.value === 35 && a1.middle_session_minutes.writers === 5 && a1.middle_seconds_to_key.writers === 5,
    { minutes: a1.middle_session_minutes, words: a1.middle_session_words, key: a1.middle_seconds_to_key });
  ok('K7 surfaces: exactly the four of ours, one writer once; a surface of nobody\'s making is dropped', J(w1.parts.writers_surface) === J({ page: 2, journal: 1, sprint: 1, script: 1 }), w1.parts.writers_surface);
  const doors = w1.parts.writers_door;
  const wantDoors = Object.fromEntries(alphaDoors.ALPHA_DOORS.map((d) => [d, d === 'new:blank' ? 2 : d === 'rail:plan' ? 1 : d === 'rail:journal' ? 1 : 0]));
  ok('K8 doors: exactly the fixed list; a writer once however often; only those who said yes (B did not); a word not on the list and a day outside the week are dropped', J(doors) === J(wantDoors), doors);
  ok('K9 the group the doors are counted among: accounts open at the week\'s end that said yes (A, D, G)', w1.groups.alpha_open === 3, w1.groups);
  const k = cohort.counts;
  ok('K10 coming back, by the month she joined: joined, wrote the day after, in days 7 to 13, in days 28 to 34 (the edges at day 6 and day 14 are out)',
    k.writers_joined === 5 && k.writers_back_day1 === 4 && k.writers_back_week1 === 2 && k.writers_back_week4 === 1, k);
  ok('K11 nothing reads the clock: no now(), no current_date, no Date.now, no empty new Date()', !/now\s*\(\s*\)|current_date|current_timestamp|localtimestamp|Date\.now\s*\(|new Date\s*\(\s*\)/i.test(SRC), 'dashCounts.ts');
  const surfaces = (WALL_SRC.match(/writers_surface: \[([^\]]*)\]/) || [])[1];
  ok('K12 the surface words are the wall\'s own (dashWall.ts), and the door words are the fixed list', surfaces !== undefined && J(surfaces.split(',').map((x) => x.trim().replace(/'/g, ''))) === J(Object.keys(w1.parts.writers_surface)) && J(Object.keys(doors)) === J([...alphaDoors.ALPHA_DOORS]), { surfaces });

  // each mutant is one edit to a copy of the counts, run against the same world; the check it must turn red is named
  const mutant = async (name, anchor, to, test) => {
    let m;
    try { m = loadServer({ files: ['alphaDoors.ts', 'dashCounts.ts'], mutate: { 'dashCounts.ts': swap(anchor, to) } }); } catch (e) { ok(name, false, 'the anchor was not found: ' + anchor.slice(0, 60)); return; }
    try {
      const mc = m.load('dashCounts.ts');
      const r1 = await asFill((c) => mc.weekCounts(c, '2026-12-07'));
      const r2 = await asFill((c) => mc.monthCohort(c, '2026-12-01'));
      ok(name, test(r1, r2) === true, 'the mutant was not caught');
    } catch (e) { ok(name, true); } finally { m.cleanup(); }
  };
  await mutant('M1 (mutant) the week\'s end taken in: the next week\'s first second is counted, K3 turns red', 'started_at < $2::timestamptz', 'started_at <= $2::timestamptz', (r) => r.amounts.words_written.value !== 870);
  await mutant('M2 (mutant) the week\'s first second left out: K3 turns red', 'started_at >= $1::timestamptz', 'started_at > $1::timestamptz', (r) => r.amounts.words_written.value !== 870);
  // PARKED (Dec 30: a day of writing is a sitting with a first key, not a Page with words; Fable, 7:34 pm), the old line verbatim:
  //   await mutant('M3 (mutant) a session of no words counted as writing: K3 turns red', "const WROTE = 'words > 0'", "const WROTE = 'true'", (r) => r.counts.writers_wrote !== 5);
  await mutant('M3 (mutant) a Page with words and no first key counted as writing, as the old rule did: K3 turns red', "const WROTE = 'first_keystroke_at is not null'", "const WROTE = 'words > 0'", (r) => r.counts.writers_wrote !== 5);
  await mutant('M4 (mutant) a door counted without her yes: K8 turns red', "const CONSENTED = 'alpha_consent_at is not null'", "const CONSENTED = 'true'", (r) => J(r.parts.writers_door) !== J(wantDoors));
  await mutant('M5 (mutant) a surface of nobody\'s making kept: K7 turns red', 'SURFACES.includes(row.surface)', 'true', (r) => J(r.parts.writers_surface) !== J({ page: 2, journal: 1, sprint: 1, script: 1 }));
  await mutant('M6 (mutant) days counted by session, not by day: K5 turns red', "const DISTINCT_DAYS = \"count(distinct (started_at at time zone 'UTC')::date)\"", 'const DISTINCT_DAYS = "count(*)"', (r) => r.counts.writers_1_day !== 2);
  await mutant('M7 (mutant) a waiting account not counted as open: K2 turns red', "const OPEN_ACCOUNTS = 'created_at < $2::timestamptz'", "const OPEN_ACCOUNTS = 'created_at < $2::timestamptz and account_deleted_at is null'", (r) => r.counts.accounts_open !== 6);
  await mutant('M8 (mutant) week 1 starts a day early: the writer at day 6 is counted, K10 turns red', 'const WEEK1 = [7, 13]', 'const WEEK1 = [6, 13]', (r, k2) => k2.counts.writers_back_week1 !== 2);
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
} finally {
  await pool.end().catch(() => {});
  s.cleanup();
}
done();
