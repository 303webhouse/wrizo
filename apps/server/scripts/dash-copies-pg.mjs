// TRUST, S6c, THE COPY TILE, ON A REAL POSTGRES (Fable, Dec 14, 9:31 am: "(iii) The copy tile is written by the hand that saw it, with no Railway token; ... (v) the copy tile needs no sentence").
// dash.copies(made_on, bytes, seen_on): one row for each copy of the database that was made (a date and a size), with `seen_on` set only by a person who has looked at the copy. NOTHING in the app writes it: not the job, not the filling role.
//   the dashboard's role may read it and change nothing; the filling role has nothing to do with it
//   readCopies(db) (dashCopies.ts, a file of its own so readDash still asks ONE question of ONE table) hands the newest row back: "Seen <date>" only when seen_on is set, else "Made <date>, not yet seen"
// Red first. SAFETY: refuses to run unless DATABASE_URL names a database on THIS machine (dash-copies-pg-ci.mjs makes a throwaway one on a hosted runner).
//   DATABASE_URL=postgres://<a role that may create roles>:<password>@127.0.0.1:5432/<empty db> node apps/server/scripts/dash-copies-pg.mjs
import fs from 'node:fs';
import path from 'node:path';
import { loadServer, svRequire, swap, SERVER } from './tutor-eval/load-server.mjs';

let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const done = () => { console.log(`\nDASH-COPIES-PG VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`); process.exit(fails ? 1 : 0); };

const url = process.env.DATABASE_URL || '';
let host = '';
try { host = new URL(url).hostname; } catch { /* not a URL */ }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) { console.error('DASH-COPIES-PG: refused. DATABASE_URL must name a database on this machine.'); process.exit(2); }
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-check-secret';
process.env.NODE_ENV = 'test';

const FILES = ['env.ts', 'db.ts', 'migrate.ts', 'alphaDoors.ts', 'dashWall.ts', 'dashFloor.ts', 'dashWeeks.ts', 'dashCounts.ts', 'dashRows.ts', 'dashJob.ts', 'dashCopies.ts'];
const CODE_FILES = ['dashCopies.ts'];
const s = loadServer({ files: FILES });
const { pool } = s.load('db.ts');
const pg = svRequire('pg');
const read = (f) => { try { return fs.readFileSync(path.join(SERVER, 'src', f), 'utf8').split('\r\n').join('\n'); } catch { return ''; } };

try {
  await s.load('migrate.ts').runMigrations();
  await s.load('dashWall.ts').buildDashWall(pool);
  await pool.query('delete from dash.totals');
  const there = (await pool.query(`select to_regclass('dash.copies') as t`)).rows[0].t;
  if (there) await pool.query('delete from dash.copies');

  // ---- the table ----
  const cols = there ? (await pool.query(`select column_name as c, data_type as t, is_nullable as n from information_schema.columns where table_schema = 'dash' and table_name = 'copies' order by ordinal_position`)).rows : [];
  ok('C1 the table holds a date made, a size and the date it was seen (empty until a person has looked), and nothing else', J(cols.map((c) => `${c.c}:${c.t}:${c.n}`)) === J(['made_on:date:NO', 'bytes:bigint:NO', 'seen_on:date:YES']), cols);
  const tryIt = async (sql) => { try { await pool.query(sql); return 'ok'; } catch (e) { return e.code; } };
  const bad = there ? [await tryIt(`insert into dash.copies (made_on, bytes) values ('2026-12-01', -1)`), await tryIt(`insert into dash.copies (made_on, bytes, seen_on) values ('2026-12-01', 5, '2026-11-30')`)] : [];
  ok('C2 a negative size is refused, and a copy cannot be seen before it was made', J(bad) === J(['23514', '23514']), bad);

  // ---- who can reach it ----
  await pool.query(`alter role dash_read password 'throwaway-reader'`);
  const readerUrl = new URL(url); readerUrl.username = 'dash_read'; readerUrl.password = 'throwaway-reader';
  const reader = new pg.Client({ connectionString: readerUrl.href });
  await reader.connect();
  const as = async (role, sql) => { const c = await pool.connect(); try { await c.query('begin'); await c.query(`set local role ${role}`); const r = await c.query(sql); await c.query('rollback'); return 'ok:' + r.rowCount; } catch (e) { await c.query('rollback').catch(() => {}); return e.code || 'error'; } finally { c.release(); } };
  const viaReader = async (sql) => { try { const r = await reader.query(sql); return 'ok:' + r.rowCount; } catch (e) { return e.code || 'error'; } };
  const out = there ? {
    readerRead: await viaReader('select made_on, bytes, seen_on from dash.copies'),
    readerWrite: await viaReader(`insert into dash.copies (made_on, bytes) values ('2026-12-02', 1)`),
    fillRead: await as('dash_fill', 'select made_on from dash.copies'),
    fillWrite: await as('dash_fill', `insert into dash.copies (made_on, bytes) values ('2026-12-02', 1)`),
  } : {};
  ok('C3 the dashboard\'s role reads the copies and writes nothing to them; the filling role can neither read nor write them', there && out.readerRead.startsWith('ok:') && out.readerWrite !== 'ok' && /^(42501|25006)$/.test(out.readerWrite) && out.fillRead === '42501' && out.fillWrite === '42501', out);

  // ---- the reading ----
  const mod = s.load('dashCopies.ts');
  const get = async (m = mod) => (m.readCopies ? m.readCopies(reader) : 'NO readCopies');
  const none = await get();
  ok('C4 no row yet: the reader says so with null (not zero, not "never")', none === null, none);
  if (there) await pool.query(`insert into dash.copies (made_on, bytes) values ('2026-12-10', 4000000)`);
  const unseen = await get();
  ok('C5 a copy made and not yet looked at reads "Made 2026-12-10, not yet seen" with its size as a number, and is NOT seen', J(unseen) === J({ madeOn: '2026-12-10', bytes: 4000000, seen: false, seenOn: null, text: 'Made 2026-12-10, not yet seen' }), unseen);
  if (there) await pool.query(`update dash.copies set seen_on = '2026-12-11' where made_on = '2026-12-10'`);
  const seen = await get();
  ok('C6 once a person has looked (seen_on set) it reads "Seen 2026-12-11"', J(seen) === J({ madeOn: '2026-12-10', bytes: 4000000, seen: true, seenOn: '2026-12-11', text: 'Seen 2026-12-11' }), seen);
  if (there) await pool.query(`insert into dash.copies (made_on, bytes) values ('2026-12-14', 4100000), ('2026-12-12', 4050000)`);
  const newest = await get();
  ok('C7 with several copies, the newest by date made is the one read, and it is not seen though an older one is', newest && newest.madeOn === '2026-12-14' && newest.seen === false, newest);

  // ---- nothing in the app writes it ----
  const job = s.load('dashJob.ts');
  await pool.query(`delete from dash.copies`);
  await job.fillDashTotals(pool, '2026-12-28', { firstDay: '2026-12-07', firstMonth: '2026-11-01', firstDailyDay: '2026-12-07' });
  const afterJob = there ? (await pool.query('select count(*)::int as n from dash.copies')).rows[0].n : -1;
  const appFiles = fs.readdirSync(path.join(SERVER, 'src')).filter((f) => f.endsWith('.ts') && f !== 'dashWall.ts' && f !== 'dashCopies.ts');
  const writers = appFiles.filter((f) => /dash\.copies/.test(read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')));
  ok('C8 nothing in the app writes it: a night of the job leaves it as it was, and no file but the wall and the reader names it', afterJob === 0 && J(writers) === J([]), { afterJob, writers });
  const rd = read('dashCopies.ts').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  ok('C9 the reader reads the copies with one select, never writes, and it lives in a file of its own, so readDash is untouched (still one select of dash.totals)', /export async function readCopies/.test(rd) && !/\b(insert|update|delete)\b\s+(into|dash|from)?/i.test(rd.slice(rd.indexOf('export async function readCopies'))), rd.length);

  // ---- mutants ----
  const mutant = async (name, anchor, to, scenario) => {
    let m;
    try { m = loadServer({ files: CODE_FILES, mutate: { 'dashCopies.ts': swap(anchor, to) } }); } catch (e) { ok(name, false, 'the anchor was not found: ' + anchor.slice(0, 70)); return; }
    let caught = false;
    try { caught = (await scenario(m.load('dashCopies.ts'))) === true; } catch (e) { caught = true; } finally { m.cleanup(); }
    ok(name, caught, 'the mutant was not caught');
  };
  await pool.query(`delete from dash.copies`);
  await pool.query(`insert into dash.copies (made_on, bytes) values ('2026-12-10', 4000000)`);
  await mutant('M1 (mutant) "seen" said of every copy: an unseen copy reads Seen, C5 turns red', 'const seen = c.seen_on !== null;', 'const seen = true;', async (m) => J(await m.readCopies(reader)) !== J(unseen));
  await mutant('M2 (mutant) the oldest copy read, not the newest: C7 turns red', 'order by made_on desc limit 1', 'order by made_on asc limit 1', async (m) => { await pool.query(`insert into dash.copies (made_on, bytes) values ('2026-12-14', 4100000)`); return (await m.readCopies(reader)).madeOn !== '2026-12-14'; });
  await reader.end();
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
} finally {
  await pool.end().catch(() => {});
  s.cleanup();
}
done();
