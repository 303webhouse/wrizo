// TRUST, S6b, STORAGE USED: THE DATA PATH, ON A REAL POSTGRES (Fable, Dec 14, 9:31 am: "(v) The storage total is a number made from writers' files, so the notice names it ... one clause").
// Two numbers a night, each a DAY row: the sum of the files writers keep (stored_files.size, never a name, a type, an id or a byte of a file), stored EMPTY when fewer than five accounts hold files; and the database's own size
// (pg_database_size: about no one, so no floor). Neither is history: a night the job missed is not made up with today's size, so only YESTERDAY's row is ever written.
//   the filling role may read stored_files.user_id and stored_files.size and nothing else of it, and write nothing; the dashboard's role cannot reach it
//   the wall takes the two measures on a day with no part; dashCounts.dayStorage reads them; dashRows.storageRows applies the floor; the job writes them once, only for yesterday
// Red first. SAFETY: refuses to run unless DATABASE_URL names a database on THIS machine (dash-storage-pg-ci.mjs makes a throwaway one on a hosted runner).
//   DATABASE_URL=postgres://<a role that may create roles>:<password>@127.0.0.1:5432/<empty db> node apps/server/scripts/dash-storage-pg.mjs
import fs from 'node:fs';
import path from 'node:path';
import { loadServer, svRequire, swap, SERVER } from './tutor-eval/load-server.mjs';

let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const done = () => { console.log(`\nDASH-STORAGE-PG VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`); process.exit(fails ? 1 : 0); };

const url = process.env.DATABASE_URL || '';
let host = '';
try { host = new URL(url).hostname; } catch { /* not a URL */ }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) { console.error('DASH-STORAGE-PG: refused. DATABASE_URL must name a database on this machine.'); process.exit(2); }
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-check-secret';
process.env.NODE_ENV = 'test';

const FILES = ['env.ts', 'db.ts', 'migrate.ts', 'alphaDoors.ts', 'dashWall.ts', 'dashFloor.ts', 'dashWeeks.ts', 'dashCounts.ts', 'dashRows.ts', 'dashJob.ts', 'tutorCount.ts'];
const CODE_FILES = ['alphaDoors.ts', 'dashFloor.ts', 'dashWeeks.ts', 'dashCounts.ts', 'dashRows.ts', 'dashJob.ts'];
const s = loadServer({ files: FILES });
const { pool } = s.load('db.ts');
const pg = svRequire('pg');
const read = (f) => { try { return fs.readFileSync(path.join(SERVER, 'src', f), 'utf8').split('\r\n').join('\n'); } catch { return ''; } };
const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
const made = [];

try {
  await s.load('migrate.ts').runMigrations();
  await s.load('dashWall.ts').buildDashWall(pool);
  await pool.query('delete from dash.totals');

  // ---- who can reach what ----
  await pool.query(`alter role dash_read password 'throwaway-reader'`);
  const readerUrl = new URL(url); readerUrl.username = 'dash_read'; readerUrl.password = 'throwaway-reader';
  const reader = new pg.Client({ connectionString: readerUrl.href });
  await reader.connect();
  const as = async (role, sql) => { const c = await pool.connect(); try { await c.query('begin'); await c.query(`set local role ${role}`); const r = await c.query(sql); await c.query('rollback'); return 'ok:' + r.rowCount; } catch (e) { await c.query('rollback').catch(() => {}); return e.code || 'error'; } finally { c.release(); } };
  const mk = async (tag) => { const r = await pool.query(`insert into users (email, pass_hash) values ($1, 'x') returning id`, [`stor-${tag}-${stamp}@example.invalid`]); made.push(r.rows[0].id); return r.rows[0].id; };
  const file = (u, id, size) => pool.query(`insert into stored_files (user_id, id, name, mime, size, sha, bytes) values ($1, $2, 'n', 'image/png', $3, 'sha', '\\x00')`, [u, id, size]);
  const A = await mk('a');
  await file(A, 'f0', 10);
  const okCols = await as('dash_fill', 'select user_id, size from public.stored_files');
  const noBytes = await as('dash_fill', 'select bytes from public.stored_files');
  const noName = await as('dash_fill', 'select name from public.stored_files');
  const noId = await as('dash_fill', 'select id from public.stored_files');
  const noWrite = await as('dash_fill', `insert into public.stored_files (user_id, id, name, mime, size, sha, bytes) values ('${A}', 'zz', 'n', 'm', 1, 's', '\\x00')`);
  let readerRead = 'none';
  try { await reader.query('select size from public.stored_files'); readerRead = 'read'; } catch (e) { readerRead = e.code; }
  ok('G1 the filling role reads user_id and size of the file store and nothing else of it (no bytes, name, id, type or hash), and writes nothing; the dashboard\'s own role cannot reach it',
    okCols.startsWith('ok:') && noBytes === '42501' && noName === '42501' && noId === '42501' && noWrite === '42501' && readerRead === '42501', { okCols, noBytes, noName, noId, noWrite, readerRead });
  await pool.query('delete from stored_files');

  // ---- what the totals table accepts on a day ----
  let putN = 0;
  const put = (part, value, measure = 'storage_files_bytes') => pool.query(`insert into dash.totals (span, starts, measure, part, value, how, of_group) values ('day', ('2026-02-01'::date + $3::int), $1, $2, $4, 'exact', null)`, [measure, part, putN += 1, value]).then(() => 'ok', (e) => e.code);
  const accepted = [await put('', 123456789), await put('', null), await put('', 99, 'storage_db_bytes')];
  const refusedRows = [await put('x', 1), await put('', -1, 'storage_db_bytes')];
  await pool.query('delete from dash.totals');
  ok('G2 the wall takes storage_files_bytes and storage_db_bytes on a day, a number or empty, no part; it refuses a part and a negative number', J(accepted) === J(['ok', 'ok', 'ok']) && refusedRows.every((r) => r === '23514'), { accepted, refusedRows });

  // ---- the reading ----
  const counts = s.load('dashCounts.ts');
  const rowsMod = s.load('dashRows.ts');
  const job = s.load('dashJob.ts');
  const asFill = async (fn) => { const c = await pool.connect(); try { await c.query('begin'); await c.query('set local role dash_fill'); const r = await fn(c); await c.query('rollback'); return r; } catch (e) { await c.query('rollback').catch(() => {}); return 'THREW ' + String(e.message).slice(0, 120); } finally { c.release(); } };
  const reading = () => asFill((c) => counts.dayStorage(c));
  // world C: ONE account with six files (six files, one holder)
  await file(A, 'a1', 100); await file(A, 'a2', 100); await file(A, 'a3', 100); await file(A, 'a4', 100); await file(A, 'a5', 100); await file(A, 'a6', 100);
  const c1 = await reading();
  ok('G3 six files held by ONE account count one holder (not six), with their sizes summed (600)', c1 && c1.files && c1.files.holders === 1 && c1.files.bytes === 600, c1);
  // world B: four holders
  const B = await mk('b'), C = await mk('c'), D = await mk('d');
  await file(B, 'b1', 200); await file(C, 'c1', 300); await file(D, 'd1', 400);
  const b1 = await reading();
  const rowsB = rowsMod.storageRows ? rowsMod.storageRows('2026-12-07', b1) : null;
  ok('G4 four accounts hold files (1,500 bytes): the files total is stored EMPTY, the database size is not', b1 && b1.files.holders === 4 && b1.files.bytes === 1500 && J(rowsB && rowsB.map((r) => [r.measure, r.value === null ? null : 'n'])) === J([['storage_files_bytes', null], ['storage_db_bytes', 'n']]), { b1, rowsB });
  // world A: five holders
  const E = await mk('e'); await file(E, 'e1', 500);
  const a1 = await reading();
  const rowsA = rowsMod.storageRows ? rowsMod.storageRows('2026-12-07', a1) : null;
  const want = [{ span: 'day', starts: '2026-12-07', measure: 'storage_files_bytes', part: '', value: 2000, how: 'exact', of_group: null }];
  ok('G5 five accounts hold files (2,000 bytes): the total is shown as it is, a day row with no group; the database size is a positive whole number', a1 && a1.files.holders === 5 && J(rowsA && rowsA.slice(0, 1)) === J(want) && Number.isInteger(a1.dbBytes) && a1.dbBytes > 0 && rowsA[1].measure === 'storage_db_bytes' && rowsA[1].value === a1.dbBytes, { a1, rowsA });

  // ---- the job ----
  const OPTS = { firstDay: '2026-12-07', firstMonth: '2026-11-01', firstDailyDay: '2026-12-07' };
  const stored = async () => (await reader.query(`select starts::text as starts, measure, value::text as value from dash.totals where span = 'day' and measure like 'storage_%' order by starts, measure`)).rows;
  await job.fillDashTotals(pool, '2026-12-07', OPTS);
  const early = (await stored()).length;
  await job.fillDashTotals(pool, '2026-12-08', OPTS);
  const first = await stored();
  await job.fillDashTotals(pool, '2026-12-08', OPTS);
  const again = (await stored()).length;
  ok('G6 the job: nothing on the day itself; the day after, that day\'s two storage rows (2,000 and the database size); the same night again writes nothing twice; the dashboard\'s role reads them',
    early === 0 && first.length === 2 && first[0].starts === '2026-12-07' && first[0].measure === 'storage_db_bytes' && first[1].measure === 'storage_files_bytes' && first[1].value === '2000' && again === 2, { early, first, again });
  await pool.query(`delete from dash.totals where span = 'day'`);
  await job.fillDashTotals(pool, '2026-12-11', OPTS);
  const late = await stored();
  ok('G7 a night missed is not made up with today\'s size: three days due, but only yesterday (2026-12-10) gets storage rows', J([...new Set(late.map((r) => r.starts))]) === J(['2026-12-10']) && late.length === 2, late);

  const CODE = ['dashCounts.ts', 'dashRows.ts', 'dashJob.ts'].map((f) => read(f));
  const bare = CODE.map((t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''));
  const region = bare[0].slice(bare[0].indexOf('const STORAGE_SUM'), bare[0].indexOf('export async function dayStorage') + 700);
  ok('G8 the counts read stored_files by size and user only (never bytes, name, type, id or hash), and the counts and rows read no clock', /sum\(size\)/.test(region) && /count\(distinct user_id\)/.test(region) && !/octet_length|\bsha\b|\bmime\b|\bname\b|unnamed_since|\bbytea\b/.test(region) && !/Date\.now|new Date\s*\(\s*\)|current_date/i.test(bare[0] + bare[1]), region.slice(0, 200));

  // ---- mutants ----
  const mutant = async (name, file, anchor, to, scenario) => {
    let m;
    try { m = loadServer({ files: CODE_FILES, mutate: { [file]: swap(anchor, to) } }); } catch (e) { ok(name, false, 'the anchor was not found: ' + anchor.slice(0, 70)); return; }
    let caught = false;
    try { await pool.query('delete from dash.totals'); caught = (await scenario(m)) === true; } catch (e) { caught = true; } finally { m.cleanup(); await pool.query('delete from dash.totals'); }
    ok(name, caught, 'the mutant was not caught');
  };
  await mutant('M1 (mutant) the floor off: four holders\' total written, G4 turns red', 'dashRows.ts', 'value: holders >= MIN_HOLDERS ? bytes : null', 'value: bytes', async (m) => m.load('dashRows.ts').storageRows('2026-12-07', b1)[0].value !== null);
  await mutant('M2 (mutant) files counted for holders (six files = six): world C reads wrong, G3 turns red', 'dashCounts.ts', "const STORAGE_HOLDERS = 'count(distinct user_id)'", "const STORAGE_HOLDERS = 'count(user_id)'", async (m) => { await pool.query('delete from stored_files where user_id <> $1', [A]); const r = await asFill((c) => m.load('dashCounts.ts').dayStorage(c)); return !(r && r.files && r.files.holders === 1); });
  await mutant('M3 (mutant) yesterday taken as four days back: yesterday\'s rows are not written, G7 turns red', 'dashJob.ts', 'const yesterday = addDays(today, -1);', 'const yesterday = addDays(today, -4);', async (m) => { await pool.query('delete from stored_files where user_id <> $1', [A]); await m.load('dashJob.ts').fillDashTotals(pool, '2026-12-11', OPTS); return (await stored()).length !== 2; });
  await mutant('M4 (mutant) the sum reads the bytes of the files, not their sizes: the filling role is refused, G6 turns red', 'dashCounts.ts', "const STORAGE_SUM = 'coalesce(sum(size), 0)'", "const STORAGE_SUM = 'coalesce(sum(octet_length(bytes)), 0)'", async (m) => { const r = await asFill((c) => m.load('dashCounts.ts').dayStorage(c)); return typeof r === 'string'; });
  await reader.end();
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
} finally {
  try { if (made.length) { await pool.query('delete from stored_files where user_id = any($1)', [made]); await pool.query('delete from users where id = any($1)', [made]); } } catch { /* a throwaway database */ }
  await pool.end().catch(() => {});
  s.cleanup();
}
done();
