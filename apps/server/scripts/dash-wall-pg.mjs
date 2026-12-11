// TRUST: THE DASHBOARD'S WALL ON A REAL POSTGRES (Fable, Dec 10, 10:35 pm, step B). The wall is apps/server/src/dashWall.ts: a schema of totals, one role that may read them and nothing else, one role
// that may read named number columns to fill them. This runs the server's own boot migration, builds the wall, and asks the database itself what each role can reach. Red first.
//
// SAFETY: it refuses to run unless DATABASE_URL names a database on THIS machine. Its database, roles and rows are thrown away with the machine (dash-wall-pg-ci.mjs makes them on a hosted runner).
//   DATABASE_URL=postgres://<a role that may create roles>:<password>@127.0.0.1:5432/<empty db> node apps/server/scripts/dash-wall-pg.mjs
import fs from 'node:fs';
import path from 'node:path';
import { loadServer, svRequire, SERVER } from './tutor-eval/load-server.mjs';

let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 600)}`}`); };
const done = () => { console.log(`\nDASH-WALL-PG VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`); process.exit(fails ? 1 : 0); };

const url = process.env.DATABASE_URL || '';
let host = '';
try { host = new URL(url).hostname; } catch { /* not a URL */ }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) { console.error('DASH-WALL-PG: refused. DATABASE_URL must name a database on this machine.'); process.exit(2); }
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-check-secret';
process.env.NODE_ENV = 'test';

const MARK = 'WZMARKER';
const READER_PW = 'throwaway-reader';
// what the filling role may read, column by column (the plan of Dec 10, line 5, as ruled)
const FILL_READS = [
  'public.users.id', 'public.users.created_at', 'public.users.account_deleted_at', 'public.users.themes_opened', 'public.users.alpha_consent_at',
  'public.sessions_log.user_id', 'public.sessions_log.started_at', 'public.sessions_log.desk_opened_at', 'public.sessions_log.first_keystroke_at', 'public.sessions_log.duration_sec', 'public.sessions_log.words', 'public.sessions_log.surface',
  'public.alpha_events.user_id', 'public.alpha_events.door', 'public.alpha_events.at',
  'dash.totals.span', 'dash.totals.starts', 'dash.totals.measure', 'dash.totals.part', 'dash.totals.value', 'dash.totals.made_on',
];

const s = loadServer({ files: ['env.ts', 'db.ts', 'migrate.ts', 'alphaDoors.ts', 'dashWall.ts'] });
if (!s.has('dashWall.ts')) { ok('W0 the wall exists (apps/server/src/dashWall.ts)', false, 'no such file yet'); s.cleanup(); done(); }
const { pool } = s.load('db.ts');
const { runMigrations } = s.load('migrate.ts');
const wall = s.load('dashWall.ts');
const pg = svRequire('pg');

const q = (name) => `"${String(name).replace(/"/g, '""')}"`;
const code = async (client, sql, params) => { try { await client.query(sql, params); return null; } catch (e) { return e.code || 'error'; } };

try {
  await runMigrations();
  await pool.query(fs.readFileSync(path.join(SERVER, 'node_modules', 'connect-pg-simple', 'table.sql'), 'utf8'));   // the sign-in table the app makes on first use
  let buildErr = null;
  try { await wall.buildDashWall(pool); await wall.buildDashWall(pool); } catch (e) { buildErr = String(e.message || e).slice(0, 300); }
  ok('W1 the wall builds on the app\'s real tables, and builds again with no error', buildErr === null, buildErr);
  if (buildErr) { done(); }

  // a writer whose every kind of row carries the marker
  const uid = (await pool.query(`insert into users (email, pass_hash, name) values ('${MARK}@check.invalid', '${MARK}', '${MARK}') returning id`)).rows[0].id;
  const seeds = [
    `insert into drawers (id, user_id, name, created_at, updated_at) values ('d1', $1, '${MARK}', now(), now())`,
    `insert into projects (id, user_id, title, type, created_at, updated_at) values ('p1', $1, '${MARK}', 'creative', now(), now())`,
    `insert into story_plans (id, user_id, project_id, framework_id, beat_notes, created_at, updated_at) values ('s1', $1, 'p1', 'f', '["${MARK}"]', now(), now())`,
    `insert into journal_entries (id, user_id, text, created_at, updated_at) values ('j1', $1, '${MARK}', now(), now())`,
    `insert into drafts (id, user_id, text, updated_at) values ('r1', $1, '${MARK}', now())`,
    `insert into tutor_notes (user_id, kind, text, source) values ($1, 'goal', '${MARK}', 'own')`,
    `insert into stored_files (user_id, id, name, mime, size, sha, bytes) values ($1, 'f1', '${MARK}', 'text/plain', 1, 'x', '\\x00')`,
    `insert into box_pictures (user_id, drawer_id, sha, mime, bytes, picked_at) values ($1, 'd1', 'x', 'image/png', '\\x00', now())`,
    `insert into sessions_log (id, user_id, words, duration_sec, surface, started_at, updated_at) values ('l1', $1, 10, 60, 'page', now(), now())`,
    `insert into alpha_events (user_id, door, at) values ($1, 'new:blank', current_date)`,
    `insert into session (sid, sess, expire) values ('sid1', json_build_object('userId', $1::text, 'note', '${MARK}'), now() + interval '1 day')`,
  ];
  const unseeded = [];
  for (const sql of seeds) { try { await pool.query(sql, [uid]); } catch (e) { unseeded.push(`${sql.slice(12, 30)}: ${e.message}`.slice(0, 160)); } }
  ok('W2 a marker word is written into her rows, so a read that got through would show it', unseeded.length === 0, unseeded);

  await pool.query(`alter role dash_read password '${READER_PW}'`);
  const readerUrl = new URL(url);
  readerUrl.username = 'dash_read';
  readerUrl.password = READER_PW;
  const reader = new pg.Client({ connectionString: readerUrl.href });
  await reader.connect();

  const columns = async () => (await pool.query(`select n.nspname s, c.relname r, a.attname c from pg_class c join pg_namespace n on n.oid = c.relnamespace join pg_attribute a on a.attrelid = c.oid
    where c.relkind in ('r', 'v', 'm', 'p', 'f', 'S') and a.attnum > 0 and not a.attisdropped and n.nspname not in ('pg_catalog', 'information_schema') and n.nspname not like 'pg\\_%' order by 1, 2, 3`)).rows;
  const readable = async (client) => {
    const out = [], odd = [];
    for (const x of await columns()) {
      const err = await code(client, `select ${q(x.c)} from ${q(x.s)}.${q(x.r)} limit 1`);
      if (err === null) out.push(`${x.s}.${x.r}.${x.c}`); else if (err !== '42501') odd.push(`${x.s}.${x.r}.${x.c}: ${err}`);
    }
    return { out, odd };
  };

  /** Everything that is wrong with the wall, as the database itself answers. Empty means whole. */
  const holes = async () => {
    const found = [];
    const asked = await readable(reader);
    for (const c of asked.out) if (!c.startsWith('dash.totals.')) found.push(`dash_read reads ${c}`);
    found.push(...asked.odd.map((x) => `unclear: ${x}`));
    const notPlain = (await pool.query(`select c.relname, c.relkind from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'dash' and c.relkind not in ('r', 'i')`)).rows;
    found.push(...notPlain.map((x) => `dash holds something that is not a plain table: ${x.relname} (${x.relkind})`));
    found.push(...(await pool.query(`select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'dash'`)).rows.map((x) => `dash holds a function: ${x.proname}`));
    found.push(...(await pool.query(`select n.nspname || '.' || p.proname as f from pg_proc p join pg_namespace n on n.oid = p.pronamespace where p.prosecdef and n.nspname not in ('pg_catalog', 'information_schema') and has_function_privilege('dash_read', p.oid, 'execute')`)).rows.map((x) => `dash_read may run, with its owner's rights, ${x.f}`));
    found.push(...(await pool.query(`select r.rolname from pg_auth_members m join pg_roles r on r.oid = m.roleid join pg_roles u on u.oid = m.member where u.rolname = 'dash_read'`)).rows.map((x) => `dash_read is a member of ${x.rolname}`));
    return found;
  };

  const clean = await holes();
  ok('W3 the dashboard\'s role reads no column of any table or view but the totals, and dash holds only plain tables', clean.length === 0, clean);

  await reader.query('set default_transaction_read_only = off');   // so the grants alone are what refuses
  const writes = {};
  for (const [name, sql] of [['insert a total', `insert into dash.totals (span, starts, measure) values ('week', current_date, 'writers_wrote')`], ['change a total', 'update dash.totals set value = 9'], ['delete a total', 'delete from dash.totals'],
    ['write her table', `insert into drafts (id, user_id, text, updated_at) values ('z', '${uid}', 'z', now())`], ['make a table in dash', 'create table dash.z (a int)'], ['make a table beside hers', 'create table public.z (a int)'], ['make a scratch table', 'create temporary table z (a int)']]) {
    writes[name] = await code(reader, sql);
  }
  ok('W4 the dashboard\'s role can write nothing, even with read-only switched off', Object.values(writes).every((x) => x === '42501'), writes);
  const owner = new URL(url).username;
  const becomes = { fill: await code(reader, 'set role dash_fill'), owner: await code(reader, `set role ${q(owner)}`) };
  ok('W5 the dashboard\'s role cannot become the filling role or the app', becomes.fill === '42501' && becomes.owner === '42501', becomes);

  const other = new pg.Client({ connectionString: url });
  await other.connect();
  await other.query(`select '${MARK}-live'`);
  const seen = (await reader.query('select query from pg_stat_activity')).rows.filter((x) => String(x.query).includes(MARK));
  const limit = (await reader.query('show statement_timeout')).rows[0].statement_timeout;
  await other.end();
  ok('W6 it cannot see the words of another connection\'s query, and its own queries have a time limit', seen.length === 0 && limit === '5s', { seen: seen.length, limit });

  const attrs = (await pool.query(`select rolname, rolcanlogin, rolsuper, rolcreaterole, rolcreatedb, rolbypassrls, rolreplication from pg_roles where rolname in ('dash_read', 'dash_fill') order by 1`)).rows;
  ok('W7 neither role has any special right, and the filling role cannot sign in at all',
    attrs.length === 2 && attrs.every((a) => !a.rolsuper && !a.rolcreaterole && !a.rolcreatedb && !a.rolbypassrls && !a.rolreplication) && attrs[0].rolcanlogin === false && attrs[1].rolcanlogin === true, attrs);

  const fill = await pool.connect();
  try {
    await fill.query('set role dash_fill');
    const reads = (await readable(fill)).out.sort();
    ok('W8 the filling role reads exactly the named columns, and no other', JSON.stringify(reads) === JSON.stringify([...FILL_READS].sort()), { extra: reads.filter((x) => !FILL_READS.includes(x)), missing: FILL_READS.filter((x) => !reads.includes(x)) });
    const put = (measure, part, value, starts = '2026-01-05') => code(fill, 'insert into dash.totals (span, starts, measure, part, value) values ($1, $2, $3, $4, $5)', ['week', starts, measure, part, value]);
    const good = [await put('writers_wrote', '', 7), await put('writers_door', 'new:blank', 5), await put('writers_wrote', '', null, '2026-01-12'), await put('words_written', '', 3)];
    ok('W9 it writes totals: a head count of five or more or empty, and a sum', good.every((x) => x === null), good);
    const bad = { word: await put(MARK, '', 9), partWord: await put('writers_door', MARK, 9), small: await put('writers_wrote', '', 4, '2026-01-19'), none: await put('accounts_joined', '', 0, '2026-01-19'),
      twice: await put('writers_wrote', '', 8), change: await code(fill, 'update dash.totals set value = 9'), remove: await code(fill, 'delete from dash.totals'), hers: await code(fill, `update users set name = 'z'`) };
    ok('W10 the totals take no word of ours or hers outside the fixed lists, no head count under five, each once, and are never changed',
      bad.word === '23514' && bad.partWord === '23514' && bad.small === '23514' && bad.none === '23514' && bad.twice === '23505' && bad.change === '42501' && bad.remove === '42501' && bad.hers === '42501', bad);
  } finally {
    await fill.query('reset role');
    fill.release();
  }
  const got = (await reader.query(`select count(*)::int n from dash.totals`)).rows[0].n;
  ok('W11 the dashboard\'s role reads the totals', got === 4, got);

  // each mutant must be seen, and the wall whole again once it is undone
  await pool.query('grant select on journal_entries to dash_read');
  const m1 = await holes();
  await pool.query('revoke select on journal_entries from dash_read');
  ok('M1 (mutant) one grant on journal_entries is seen', m1.some((x) => x.startsWith('dash_read reads public.journal_entries.text')) && (await holes()).length === 0, m1.slice(0, 4));
  await pool.query('create view dash.peek as select email from users');
  await pool.query('grant select on dash.peek to dash_read');
  const m2 = await holes();
  await pool.query('drop view dash.peek');
  ok('M2 (mutant) one view in dash is seen, as a view and as a read of her address', m2.includes('dash_read reads dash.peek.email') && m2.some((x) => x.includes('not a plain table: peek')) && (await holes()).length === 0, m2);
  await reader.end();
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
} finally {
  await pool.end().catch(() => {});
  s.cleanup();
}
done();
