// TRUST, R1: THE DASHBOARD'S READ SIDE, ON A REAL POSTGRES (Fable, Dec 13, 11:36 pm: "R1: yes as written. One pure module, the shapes of fixtures s1 to s4, read as dash_read, no clock, the floor's words read from the stored row and never worked out twice. 'No row at all' reading 'too soon to count', and a hidden point in a line drawn as a gap, are both right").
// apps/server/src/dashRead.ts: readDash(db) reads dash.totals through ONE select, as the dashboard's own role, and hands back what NOMAD's screens S1 to S4 draw. Each count is a CELL: {kind, value, of, text}, with kind one of exact, none, under5, atleast, soon. The reader never has a true count to hide: it gets what the job stored and says it in the floor's own words.
// Red first. SAFETY: refuses to run unless DATABASE_URL names a database on THIS machine (dash-read-pg-ci.mjs makes a throwaway one on a hosted runner).
//   DATABASE_URL=postgres://<a role that may create roles>:<password>@127.0.0.1:5432/<empty db> node apps/server/scripts/dash-read-pg.mjs
//
// THE WORLD, rows seeded straight into dash.totals (the table's own constraint still judges each one; the job that writes them is dash-job-pg.mjs). Six weeks, Mondays 2026-11-02 to 2026-12-07; the newest week has its ACCOUNT rows only (its session rows are not due yet).
//   open 20 22 25 28 30 32 · joined 5, none, 6, 5, under 5, 6 · leaving under 5 in the newest · wrote (by the open) 6, 15, 19, "24 or more of 28", 22, (not yet)
//   days buckets by week: hidden · 6 and "2 days or more" 9 · 7, 7, 5 · "1 to 3 days" 9 and 15 · "1 to 3 days" 8 and 14 · (not yet)
//   doors in the second-newest week by the 10 who said yes, surfaces by the 22 who wrote; a month's coming-back for three months
import fs from 'node:fs';
import path from 'node:path';
import { loadServer, svRequire, swap, SERVER } from './tutor-eval/load-server.mjs';

let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const done = () => { console.log(`\nDASH-READ-PG VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`); process.exit(fails ? 1 : 0); };

const url = process.env.DATABASE_URL || '';
let host = '';
try { host = new URL(url).hostname; } catch { /* not a URL */ }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) { console.error('DASH-READ-PG: refused. DATABASE_URL must name a database on this machine.'); process.exit(2); }
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-check-secret';
process.env.NODE_ENV = 'test';

const FILES = ['env.ts', 'db.ts', 'migrate.ts', 'alphaDoors.ts', 'dashWall.ts', 'dashFloor.ts', 'dashJob.ts', 'dashWeeks.ts', 'dashCounts.ts', 'dashRows.ts', 'dashRead.ts'];
const s = loadServer({ files: FILES });
if (!s.has('dashRead.ts')) { ok('R0 the reader exists (apps/server/src/dashRead.ts)', false, 'no such file yet'); s.cleanup(); done(); }
const { pool } = s.load('db.ts');
const { runMigrations } = s.load('migrate.ts');
const wall = s.load('dashWall.ts');
const pg = svRequire('pg');
const read = (f) => fs.readFileSync(path.join(SERVER, 'src', f), 'utf8').split('\r\n').join('\n');
const SRC = read('dashRead.ts');
const own = new URL(url).username;
const q = (x) => `"${String(x).replace(/"/g, '""')}"`;

// a cell as the reader hands it back
const C = (kind, value, of, text) => ({ kind, value, of, text });
const exact = (v, of) => C('exact', v, of, String(v));
const none = (of) => C('none', 0, of, 'none');
const under = () => C('under5', null, null, 'under 5');
const atleast = (v, of) => C('atleast', v, of, `${v} or more of ${of}`);
const soon = () => C('soon', null, null, 'not counted yet');
const amount = (v) => (v === null ? under() : C('exact', v, null, String(v)));

const WEEKS = ['2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23', '2026-11-30', '2026-12-07'];
const addDays = (d, n) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

try {
  await runMigrations();
  await wall.buildDashWall(pool);
  await pool.query('delete from dash.totals');
  await pool.query(`alter role dash_read password 'throwaway-reader'`);
  const readerUrl = new URL(url); readerUrl.username = 'dash_read'; readerUrl.password = 'throwaway-reader';
  const reader = new pg.Client({ connectionString: readerUrl.href });
  await reader.connect();
  const mod = s.load('dashRead.ts');
  const get = async (m = mod, db = reader) => m.readDash(db);

  // ---- an empty table: nothing counted yet ----
  const empty = await get();
  ok('R1 nothing stored: no screen has a week, and the coming-back list is empty', empty.s1 === null && empty.s3 === null && empty.s4 === null && empty.s5 === null && empty.s6 === null && empty.storage === null && Array.isArray(empty.s2.cohorts) && empty.s2.cohorts.length === 0, empty);

  // ---- the world ----
  const put = (span, starts, measure, part, value, how, of, madeOn) => pool.query(
    `insert into dash.totals (span, starts, measure, part, value, how, of_group, made_on) values ($1, $2::date, $3, $4, $5, $6, $7, $8::date)`, [span, starts, measure, part, value, how, of, madeOn]);
  // S5 First Steps (Fable, Dec 14, 5:40 am): the week's visits per step, stored empty under five; the oldest week has no visit rows at all (not counted yet)
  const VIS = { started: [null, 30, 40, 50, 60, 80], reached: [null, 8, null, 9, 12, 15], theme: [null, 6, null, null, 7, null] };
  // S6a Upkeep (Fable, Dec 14, 9:31 am): the Tutor's two daily totals, seven days ending 2026-12-14; null is stored empty (under 5), the first day has no row at all
  const DAYS7 = ['2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14'];
  const TUT = { tutor_asks: [undefined, 12, null, 30, 8, 22, 17], tutor_stopped: [undefined, null, null, 6, null, 5, null] };
  const seedTutor = async () => { for (let i = 1; i < 7; i += 1) for (const m of ['tutor_asks', 'tutor_stopped']) await put('day', DAYS7[i], m, '', TUT[m][i], 'exact', null, addDays(DAYS7[i], 1)); };
  // S6b Upkeep: storage used, one row a night for each of two numbers (the files kept, stored empty under five holders; the database); the first of the seven days has no row at all
  const STO = { storage_files_bytes: [undefined, 1500000, null, 2000000, 2100000, null, 2400000], storage_db_bytes: [undefined, 9000000, 9100000, 9200000, 9400000, 9500000, 9700000] };
  const seedStorage = async () => { for (let i = 1; i < 7; i += 1) for (const m of ['storage_files_bytes', 'storage_db_bytes']) await put('day', DAYS7[i], m, '', STO[m][i], 'exact', null, addDays(DAYS7[i], 1)); };
  const seedVisits = async () => { for (let i = 1; i < 6; i += 1) for (const step of ['started', 'reached', 'theme']) await put('week', WEEKS[i], 'visits_first_step', step, VIS[step][i], 'exact', null, addDays(WEEKS[i], 7)); };
  const OPEN = [20, 22, 25, 28, 30, 32];
  const JOINED = [[5, 'exact'], [0, 'exact'], [6, 'exact'], [5, 'exact'], [null, 'exact'], [6, 'exact']];
  for (let i = 0; i < 6; i += 1) {
    const w = WEEKS[i], g = OPEN[i], day = addDays(w, 7);
    await put('week', w, 'accounts_open', '', g, 'exact', g, day);
    await put('week', w, 'accounts_joined', '', JOINED[i][0], 'exact', g, day);
    await put('week', w, 'accounts_leaving', '', null, 'exact', g, day);
  }
  const WROTE = [[6, 'exact', 20], [15, 'exact', 22], [19, 'exact', 25], [24, 'atleast', 28], [22, 'exact', 30]];
  const MIN = [900, 1000, 1100, null, 1300], WORDS = [30000, 31000, 35000, null, 41000];
  const WV = [6, 15, 19, 24, 22];   // the writers who wrote: the group the days buckets are counted among
  const SIT = [22, 23, null, 24, 25], SITW = [540, 560, 570, 580, 600], SECS = [52, 49, 47, 44, 42];
  // [1 day, 2 or 3 days, 4 or more, 1 to 3 days, 2 days or more]: null is stored empty
  const BUCKETS = [[null, null, null, null, null], [6, null, null, null, 9], [7, 7, 5, null, null], [null, null, 15, 9, null], [null, null, 14, 8, null]];
  const BM = ['writers_1_day', 'writers_2_3_days', 'writers_4_days', 'writers_1to3_days', 'writers_2plus_days'];
  for (let i = 0; i < 5; i += 1) {
    const w = WEEKS[i], day = addDays(w, 10), [v, how, g] = WROTE[i];
    await put('week', w, 'writers_wrote', '', v, how, g, day);
    await put('week', w, 'minutes_written', '', MIN[i], 'exact', null, day);
    await put('week', w, 'words_written', '', WORDS[i], 'exact', null, day);
    await put('week', w, 'middle_session_minutes', '', SIT[i], 'exact', null, day);
    await put('week', w, 'middle_session_words', '', SITW[i], 'exact', null, day);
    await put('week', w, 'middle_seconds_to_key', '', SECS[i], 'exact', null, day);
    for (let b = 0; b < 5; b += 1) await put('week', w, BM[b], '', BUCKETS[i][b], 'exact', WV[i], day);
  }
  // doors and surfaces in the second-newest week (2026-11-30): the 10 who said yes, and the 22 who wrote
  const DAY5 = addDays(WEEKS[4], 10);
  const DOORS = {
    'new:blank': [10, 'exact'], 'new:story': [6, 'atleast'], 'new:script': [null, 'exact'], 'new:paper': [5, 'exact'], 'new:work': [0, 'exact'], 'new:guide': [null, 'exact'],
    'rail:reorg-docs': [10, 'exact'], 'rail:reorg-projects': [6, 'atleast'], 'rail:plan': [5, 'exact'], 'rail:journal': [6, 'atleast'], 'rail:reorg-unfiled': [null, 'exact'], 'rail:trash': [0, 'exact'], 'rail:theme': [null, 'exact'], 'rail:settings': [5, 'exact'],
  };
  for (const [d, [v, how]] of Object.entries(DOORS)) await put('week', WEEKS[4], 'writers_door', d, v, how, 10, DAY5);
  const SURF = { page: [22, 'exact'], journal: [10, 'exact'], sprint: [null, 'exact'], script: [0, 'exact'] };
  for (const [d, [v, how]] of Object.entries(SURF)) await put('week', WEEKS[4], 'writers_surface', d, v, how, 22, DAY5);
  // three months' coming-back: September (12 joined), October (9), November (30)
  const MONTHS = [['2026-09-01', 12, [[8, 'atleast'], [7, 'exact'], [null, 'exact']]], ['2026-10-01', 9, [[5, 'atleast'], [0, 'exact'], [null, 'exact']]], ['2026-11-01', 30, [[22, 'exact'], [10, 'exact'], [null, 'exact']]]];
  for (const [m, g, back] of MONTHS) {
    const day = addDays(m, 70);
    await put('month', m, 'writers_joined', '', g, 'exact', g, day);
    for (let k = 0; k < 3; k += 1) await put('month', m, ['writers_back_day1', 'writers_back_week1', 'writers_back_week4'][k], '', back[k][0], back[k][1], g, day);
  }

  await seedVisits();
  await seedTutor();
  await seedStorage();
  const R = await get();
  const trend = (...cells) => cells;
  const wk = (i) => WEEKS[i];

  // ---- S1 ----
  const s1 = R.s1 || {};
  const want1 = {
    weekStart: '2026-12-07', weekEnd: '2026-12-13', countedOn: '2026-12-14',
    accounts: { open: exact(32, 32) },
    joined: { weeks: WEEKS.map((w, i) => ({ start: w, cell: [exact(5, 20), none(22), exact(6, 25), exact(5, 28), under(), exact(6, 32)][i] })), thisWeek: exact(6, 32) },
    deleted: { count: under() },
    wrote: { writers: soon(), trend: trend(exact(6, 20), exact(15, 22), exact(19, 25), atleast(24, 28), exact(22, 30), soon()) },
    minutes: { total: soon(), trend: trend(amount(900), amount(1000), amount(1100), under(), amount(1300), soon()) },
    words: { total: soon(), trend: trend(amount(30000), amount(31000), amount(35000), under(), amount(41000), soon()) },
  };
  ok('R2 S1 This Week: the newest week with its account numbers (open 32, joined 6, leaving under 5), six weeks of joins and lines, and the newest week\'s session numbers "not counted yet" (a gap, never zero)', J(s1) === J(want1), s1);

  // ---- S2 ----
  const want2 = [
    { start: '2026-09-01', joined: exact(12, 12), back: [atleast(8, 12), exact(7, 12), under()] },
    { start: '2026-10-01', joined: exact(9, 9), back: [atleast(5, 9), none(9), under()] },
    { start: '2026-11-01', joined: exact(30, 30), back: [exact(22, 30), exact(10, 30), under()] },
  ];
  ok('R3 S2 Coming Back: each month written so far, its three windows, in the floor\'s words ("8 or more of 12", none, under 5)', J(R.s2.cohorts) === J(want2), R.s2.cohorts);

  // ---- S3 ----
  const B = (label, cell) => ({ label, cell });
  const want3 = [
    { start: wk(0), shape: 'hidden', bands: [] },
    { start: wk(1), shape: 'two-plus', bands: [B('1 day', exact(6, 15)), B('2 days or more', exact(9, 15))] },
    { start: wk(2), shape: 'three', bands: [B('1 day', exact(7, 19)), B('2 to 3 days', exact(7, 19)), B('4 days or more', exact(5, 19))] },
    { start: wk(3), shape: 'one-to-three', bands: [B('1 to 3 days', exact(9, 24)), B('4 days or more', exact(15, 24))] },
    { start: wk(4), shape: 'one-to-three', bands: [B('1 to 3 days', exact(8, 22)), B('4 days or more', exact(14, 22))] },
    { start: wk(5), shape: 'soon', bands: [] },
  ];
  const s3 = R.s3 || {};
  ok('R4 S3 Writing, the days buckets: hidden, folded into "2 days or more", all three, folded into "1 to 3 days" twice, and the newest week "soon"; a merged pair is never shown half hidden', J(s3.weeks) === J(want3), s3.weeks);
  const mid = (vals) => [...vals.map(amount), soon()];
  ok('R5 S3 the middle sitting, its words and the seconds to the first key: the value and six weeks of line, a week of fewer than five writers a gap',
    J([s3.sitting, s3.words, s3.first]) === J([{ value: soon(), trend: mid(SIT) }, { value: soon(), trend: mid(SITW) }, { value: soon(), trend: mid(SECS) }]), [s3.sitting, s3.words, s3.first]);

  // ---- S4 ----
  const NAME = { 'new:blank': 'Blank', 'new:story': 'Story', 'new:script': 'Script', 'new:paper': 'Paper', 'new:work': 'Work', 'new:guide': 'Guide', 'rail:reorg-docs': 'Pages', 'rail:reorg-projects': 'Projects', 'rail:plan': 'Boards', 'rail:journal': 'Journal', 'rail:reorg-unfiled': 'Shelf', 'rail:trash': 'Trash', 'rail:theme': 'Themes', 'rail:settings': 'Settings', 'top:search': 'Search', 'back:sources': 'Sources', 'back:feedback': 'Feedback', 'ink:studio': 'Ink Studio', 'split:open': 'Split Screen', 'mode:freewrite': 'Free Write', 'mode:draft': 'Draft', 'mode:revise': 'Revise', 'mode:workshop': 'Workshop', 'mode:publish': 'Publish' };
  const cellOf = (v, how, g) => (v === null ? under() : v === 0 ? none(g) : how === 'atleast' ? atleast(v, g) : exact(v, g));
  const doorRows = [...Object.keys(DOORS), 'top:search', 'back:sources', 'back:feedback', 'ink:studio', 'split:open'].map((w) => ({ word: w, name: NAME[w], cell: DOORS[w] ? cellOf(DOORS[w][0], DOORS[w][1], 10) : soon() }));
  const modeRows = ['mode:freewrite', 'mode:draft', 'mode:revise', 'mode:workshop', 'mode:publish'].map((w) => ({ word: w, name: NAME[w], cell: soon() }));
  const surfRows = [['page', 'Page'], ['journal', 'Journal'], ['sprint', 'Sprint'], ['script', 'Script']].map(([w, n]) => ({ word: w, name: n, cell: cellOf(SURF[w][0], SURF[w][1], 22) }));
  const s4 = R.s4 || {};
  ok('R6 S4 Doors, Modes and Surfaces for the newest week that has them (2026-11-30): the 14 shipped doors in their own words, the five new doors and the five modes "not counted yet" (nothing is collected for them), the surfaces by the 22 who wrote',
    s4.weekStart === wk(4) && J(s4.doors) === J({ group: exact(10, 10).value, rows: doorRows }) && J(s4.modes) === J({ group: 10, rows: modeRows }) && J(s4.surfaces) === J({ group: 22, rows: surfRows }), { weekStart: s4.weekStart, doors: s4.doors, modes: s4.modes, surfaces: s4.surfaces });

  // ---- the words and the one select ----
  const all = [R.s1.accounts.open, ...R.s1.joined.weeks.map((x) => x.cell), ...R.s1.wrote.trend, ...R.s2.cohorts.flatMap((c) => [c.joined, ...c.back]), ...R.s3.weeks.flatMap((w) => w.bands.map((b) => b.cell)), ...R.s4.doors.rows.map((x) => x.cell), ...R.s4.surfaces.rows.map((x) => x.cell)];
  const floorMod = s.load('dashFloor.ts');
  const sameWords = all.filter((c) => c.kind === 'atleast' || c.kind === 'exact' || c.kind === 'none').every((c) => c.of === null || floorMod.dashFloor(c.value, c.of).words === c.text);
  const noZero = all.every((c) => c.kind !== 'under5' || (c.value === null && c.text === 'under 5')) && all.every((c) => c.kind !== 'soon' || (c.value === null && c.text === 'not counted yet'));
  ok('R7 every cell\'s words are the floor\'s own (dashFloor on the stored value and group), and a hidden or not-yet point carries no number at all', sameWords && noZero, { sameWords, noZero });
  const CODE = SRC.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const froms = [...CODE.matchAll(/\b(from|join)\s+([a-z_][\w.]*)/gi)].map((m) => `${m[1].toLowerCase()} ${m[2].toLowerCase()}`);
  const queries = (CODE.match(/\.query\(/g) || []).length;
  ok('R8 the reader asks ONE question of ONE table: a single select of dash.totals, nothing else named, nothing written, no role changed', queries === 1 && froms.length === 1 && froms[0] === 'from dash.totals' && !/\b(insert|update|delete|set\s+(local\s+)?role|alter|create|drop)\b/i.test(CODE), { queries, froms });
  ok('R9 nothing reads the clock', !/Date\.now|new Date\s*\(\s*\)|\bnow\s*\(|current_date|performance\.now|hrtime/i.test(CODE), 'no clock in dashRead.ts');
  ok('R10 the names: the 24 words of the record, each with the dashboard\'s name (Boards for the plan, Shelf for the unfiled), and no word without one',
    J(mod.DOOR_NAMES) === J(NAME) && (() => { const D = s.load('alphaDoors.ts'); return J([...Object.keys(mod.DOOR_NAMES)].sort()) === J([...D.ALPHA_DOORS, ...(D.ALPHA_DOORS_NEXT || [])].sort()); })(), mod.DOOR_NAMES);

  const stepCell = (step, i) => (i === 0 ? soon() : amount(VIS[step][i]));
  const wantS5 = { weekStart: WEEKS[5], steps: ['started', 'reached', 'theme'].map((step) => ({ step, cell: stepCell(step, 5), trend: [0, 1, 2, 3, 4, 5].map((i) => stepCell(step, i)) })), madeAccount: { cell: R.s1.joined.thisWeek, trend: R.s1.joined.weeks.map((x) => x.cell) } };
  ok('R12 S5 First Steps: the newest week has its three steps in order (started, reached, theme), each a cell and a six-week trend; a number as it is, a stored-empty one "under 5", a week with no visit rows "not counted yet"; "made an account" is the same week joined count',
    J(R.s5) === J(wantS5) && R.s5.steps[2].cell.kind === 'under5' && R.s5.steps[0].trend[0].kind === 'soon' && R.s5.madeAccount.cell.kind === 'exact', { got: R.s5, want: wantS5 });

  const askCell = (m, i) => (TUT[m][i] === undefined ? soon() : amount(TUT[m][i]));
  const wantS6 = { day: '2026-12-14', asks: { asked: { cell: askCell('tutor_asks', 6), trend: [0, 1, 2, 3, 4, 5, 6].map((i) => askCell('tutor_asks', i)) }, stopped: { cell: askCell('tutor_stopped', 6), trend: [0, 1, 2, 3, 4, 5, 6].map((i) => askCell('tutor_stopped', i)) } } };
  ok('R13 S6 Upkeep, the Tutor asks: the newest day with its two totals (asked, stopped), each a cell and a seven-day trend; a number as it is, a stored-empty one "under 5", a day with no row "not counted yet"',
    J(R.s6) === J(wantS6) && R.s6.asks.asked.cell.kind === 'exact' && R.s6.asks.stopped.cell.kind === 'under5' && R.s6.asks.asked.trend[0].kind === 'soon', { got: R.s6, want: wantS6 });

  const stoCell = (m, i) => (STO[m][i] === undefined ? soon() : amount(STO[m][i]));
  const stoRow = (m) => ({ cell: stoCell(m, 6), trend: [0, 1, 2, 3, 4, 5, 6].map((i) => stoCell(m, i)) });
  const wantStorage = { day: '2026-12-14', files: stoRow('storage_files_bytes'), db: stoRow('storage_db_bytes') };
  ok('R14 S6 Upkeep, storage used: the newest day with the files kept and the database, each a cell and a seven-day trend; a number as it is, a stored-empty one "under 5", a day with no row "not counted yet"',
    J(R.storage) === J(wantStorage) && R.storage.files.cell.kind === 'exact' && R.storage.files.trend[2].kind === 'under5' && R.storage.files.trend[0].kind === 'soon', { got: R.storage, want: wantStorage });

  // ---- the job, then the reader ----
  await pool.query('delete from dash.totals');
  const job = s.load('dashJob.ts');
  let end2end = null;
  {
    const ids = [];
    for (let n = 1; n <= 12; n += 1) ids.push((await pool.query(`insert into users (email, pass_hash, name, created_at) values ($1, 'x', $2, '2026-11-01T10:00:00Z') returning id`, [`r${n}@check.invalid`, `r${n}`])).rows[0].id);
    for (let n = 0; n < 12; n += 1) await pool.query(`insert into sessions_log (id, user_id, started_at, first_keystroke_at, words, duration_sec, surface, desk_opened_at, updated_at) values ($1, $2, '2026-12-08T10:00:00Z', '2026-12-08T10:00:10Z', 100, 600, 'page', '2026-12-08T10:00:00Z', now())`, [`e${n}`, ids[n]]);
    await job.fillDashTotals(pool, '2026-12-17', { firstDay: '2026-12-07', firstMonth: '2026-11-01' });
    end2end = await get();
  }
  const e = end2end.s1 || {};
  ok('R11 the job, then the reader, on a small world (12 open accounts, all 12 wrote one day): open 12, joined none, leaving none, wrote 12 of 12, 12 in "1 day", all the sums known',
    e.accounts && J(e.accounts.open) === J(exact(12, 12)) && J(e.joined.thisWeek) === J(none(12)) && J(e.deleted.count) === J(none(12)) && J(e.wrote.writers) === J(exact(12, 12)) && J(e.minutes.total) === J(amount(120)) && J(e.words.total) === J(amount(1200)) && J((end2end.s3.weeks.at(-1) || {}).bands) === J([B('1 day', exact(12, 12)), B('2 to 3 days', none(12)), B('4 days or more', none(12))]), { s1: end2end.s1, week: end2end.s3 && end2end.s3.weeks.at(-1) });

  // ---- mutants: one edit to a copy of the reader, run against the same seeded rows ----
  await pool.query('delete from dash.totals');
  // reseed the world for the mutants (rows only; the job's world is gone)
  const reseed = async () => {
    for (let i = 0; i < 6; i += 1) {
      const w = WEEKS[i], g = OPEN[i], day = addDays(w, 7);
      await put('week', w, 'accounts_open', '', g, 'exact', g, day);
      await put('week', w, 'accounts_joined', '', JOINED[i][0], 'exact', g, day);
      await put('week', w, 'accounts_leaving', '', null, 'exact', g, day);
    }
    for (let i = 0; i < 5; i += 1) {
      const w = WEEKS[i], day = addDays(w, 10), [v, how, g] = WROTE[i];
      await put('week', w, 'writers_wrote', '', v, how, g, day);
      for (const [m, arr] of [['minutes_written', MIN], ['words_written', WORDS], ['middle_session_minutes', SIT], ['middle_session_words', SITW], ['middle_seconds_to_key', SECS]]) await put('week', w, m, '', arr[i], 'exact', null, day);
      for (let b = 0; b < 5; b += 1) await put('week', w, BM[b], '', BUCKETS[i][b], 'exact', WV[i], day);
    }
    await seedVisits();
    await seedTutor();
    await seedStorage();
    for (const [d, [v, how]] of Object.entries(DOORS)) await put('week', WEEKS[4], 'writers_door', d, v, how, 10, DAY5);
    for (const [d, [v, how]] of Object.entries(SURF)) await put('week', WEEKS[4], 'writers_surface', d, v, how, 22, DAY5);
    for (const [m, g, back] of MONTHS) {
      const day = addDays(m, 70);
      await put('month', m, 'writers_joined', '', g, 'exact', g, day);
      for (let k = 0; k < 3; k += 1) await put('month', m, ['writers_back_day1', 'writers_back_week1', 'writers_back_week4'][k], '', back[k][0], back[k][1], g, day);
    }
  };
  await reseed();
  const baseline = J(await get());
  const mutant = async (name, anchor, to) => {
    let m;
    try { m = loadServer({ files: FILES.filter((f) => !['env.ts', 'db.ts', 'migrate.ts', 'dashWall.ts', 'dashJob.ts', 'dashWeeks.ts', 'dashCounts.ts', 'dashRows.ts'].includes(f)), mutate: { 'dashRead.ts': swap(anchor, to) } }); } catch (e) { ok(name, false, 'the anchor was not found: ' + anchor.slice(0, 60)); return; }
    let caught = false;
    try { caught = J(await get(m.load('dashRead.ts'))) !== baseline; } catch (e) { caught = true; } finally { m.cleanup(); }
    ok(name, caught, 'the mutant read the same rows the same way');
  };
  await mutant('M1 (mutant) a hidden count read as none (0): the world reads differently', "kind: 'under5', value: null, of: null, text: 'under 5'", "kind: 'none', value: 0, of: null, text: 'none'");
  await mutant('M2 (mutant) a week with no row read as hidden: the newest week reads differently', "kind: 'soon', value: null, of: null, text: 'not counted yet'", "kind: 'under5', value: null, of: null, text: 'under 5'");
  await mutant('M3 (mutant) "N or more of G" drawn as an exact N: the 24 of 28 reads differently', "how === 'atleast'", "how === 'never'");
  await mutant('M4 (mutant) the buckets always taken as three: the folded weeks read differently', "shape = 'one-to-three'", "shape = 'three'");
  await mutant('M5 (mutant) the unfiled door named Unfiled: R10 and the doors read differently', "'rail:reorg-unfiled': 'Shelf'", "'rail:reorg-unfiled': 'Unfiled'");
  await mutant('M7 (mutant) the three steps in another order: S5 reads differently', "const VISIT_STEPS = ['started', 'reached', 'theme']", "const VISIT_STEPS = ['started', 'theme', 'reached']");
  await mutant('M8 (mutant) "made an account" read from the open accounts, not the joined: S5 reads differently', "cell: cell('week', anchor, 'accounts_joined'), trend: line('accounts_joined')", "cell: cell('week', anchor, 'accounts_open'), trend: line('accounts_open')");
  await mutant('M11 (mutant) the files cell read from the database total: storage reads differently', "cell('day', storageDay, 'storage_files_bytes')", "cell('day', storageDay, 'storage_db_bytes')");
  await mutant('M9 (mutant) the asked cell read from the stopped total: S6 reads differently', "cell('day', anchorDay, 'tutor_asks')", "cell('day', anchorDay, 'tutor_stopped')");
  await mutant('M10 (mutant) the trend one day short: S6 reads differently', '[6, 5, 4, 3, 2, 1, 0].map((k) => addDays(anchorDay, -k))', '[5, 4, 3, 2, 1, 0].map((k) => addDays(anchorDay, -k))');
  await mutant('M6 (mutant) the modes counted among the doors: the doors list reads differently', "!w.startsWith('mode:')", 'true');
  await reader.end();
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
} finally {
  await pool.end().catch(() => {});
  s.cleanup();
}
done();
