// TRUST, S7b, WHO OPENED THE DASHBOARD (Q13), ON A REAL POSTGRES (Fable, Dec 14, 3:39 pm: "build S7a, S7c, S7d, S7b in your order, each OFF"; notice sentence 5: "Each time the owner opens the dashboard of totals, we record who, when and which screen. That record is only ever added to.").
// dash.opened(id, at, who, screen): ONE row each time a screen is opened. APPEND-ONLY, and the wall holds it: a third login-less role, dash_note, may INSERT into it and nothing else; no role may update, delete or truncate a row of it (a trigger refuses it even for the table's owner);
// `who` is a plain label (never an email), `screen` is one of the dashboard's own screens; the dashboard's read role may read the list. Nothing in the app writes it yet: the dashboard's service does, when there is one.
//   apps/server/src/dashOpened.ts: SCREENS, recordOpened(db, who, screen) (runs as dash_note), readOpened(db) (the newest 100, a day-and-time, who, screen)
// Red first. SAFETY: refuses to run unless DATABASE_URL names a database on THIS machine (dash-opened-pg-ci.mjs makes a throwaway one on a hosted runner).
//   DATABASE_URL=postgres://<a role that may create roles>:<password>@127.0.0.1:5432/<empty db> node apps/server/scripts/dash-opened-pg.mjs
import fs from 'node:fs';
import path from 'node:path';
import { loadServer, svRequire, swap, SERVER } from './tutor-eval/load-server.mjs';

let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const done = () => { console.log(`\nDASH-OPENED-PG VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`); process.exit(fails ? 1 : 0); };

const url = process.env.DATABASE_URL || '';
let host = '';
try { host = new URL(url).hostname; } catch { /* not a URL */ }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) { console.error('DASH-OPENED-PG: refused. DATABASE_URL must name a database on this machine.'); process.exit(2); }
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-check-secret';
process.env.NODE_ENV = 'test';

const FILES = ['env.ts', 'db.ts', 'migrate.ts', 'alphaDoors.ts', 'dashWall.ts', 'dashOpened.ts'];
const s = loadServer({ files: FILES });
const { pool } = s.load('db.ts');
const pg = svRequire('pg');
const read = (f) => { try { return fs.readFileSync(path.join(SERVER, 'src', f), 'utf8').split('\r\n').join('\n'); } catch { return ''; } };
const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const SCREENS = ['sign_in', 'this_week', 'coming_back', 'writing', 'doors', 'first_steps', 'upkeep', 'support'];

try {
  await s.load('migrate.ts').runMigrations();
  await s.load('dashWall.ts').buildDashWall(pool);
  const there = (await pool.query(`select to_regclass('dash.opened') as t`)).rows[0].t;
  const mod = s.has('dashOpened.ts') ? s.load('dashOpened.ts') : null;
  ok('D0 the table and the code exist (dashWall.ts, apps/server/src/dashOpened.ts)', !!there && !!mod, { table: !!there, mod: !!mod });
  if (!there || !mod) { await pool.end().catch(() => {}); s.cleanup(); done(); }
  await pool.query('delete from dash.opened').catch(() => {});

  const cols = (await pool.query(`select column_name as c, data_type as t from information_schema.columns where table_schema = 'dash' and table_name = 'opened' order by ordinal_position`)).rows;
  ok('D1 the table holds an id, the time, who and which screen, and nothing else', J(cols.map((c) => `${c.c}:${c.t}`)) === J(['id:bigint', 'at:timestamp with time zone', 'who:text', 'screen:text']), cols);

  const as = async (role, sql, params = []) => { const c = await pool.connect(); try { await c.query('begin'); await c.query(`set local role ${role}`); const r = await c.query(sql, params); await c.query('rollback'); return 'ok:' + r.rowCount; } catch (e) { await c.query('rollback').catch(() => {}); return e.code || 'error'; } finally { c.release(); } };
  const ins = (who, screen) => as('dash_note', 'insert into dash.opened (who, screen) values ($1, $2)', [who, screen]);
  const rules = [await ins('owner', 'this_week'), await ins('owner', 'secret_screen'), await ins('someone@example.com', 'this_week'), await ins('', 'this_week'), await ins('owner', '')];
  ok('D2 the dash_note role may add a row; another screen, an email as who, and an empty who or screen are refused by the table', J(rules) === J(['ok:1', '23514', '23514', '23514', '23514']), rules);

  const clear = async () => { await pool.query('alter table dash.opened disable trigger opened_rows_kept'); await pool.query('delete from dash.opened'); await pool.query('alter table dash.opened enable trigger opened_rows_kept'); };
  // ---- append-only, held by the wall ----
  await pool.query(`insert into dash.opened (who, screen) values ('owner', 'this_week')`);
  const tries = {};
  for (const role of ['dash_note', 'dash_read', 'dash_fill']) {
    tries[role] = [await as(role, `update dash.opened set who = 'x'`), await as(role, 'delete from dash.opened'), await as(role, 'truncate dash.opened')];
  }
  const owner = { update: await (async () => { try { await pool.query(`update dash.opened set who = 'x'`); return 'ok'; } catch (e) { return e.code || 'error'; } })(), del: await (async () => { try { await pool.query('delete from dash.opened'); return 'ok'; } catch (e) { return e.code || 'error'; } })(), trunc: await (async () => { try { await pool.query('truncate dash.opened'); return 'ok'; } catch (e) { return e.code || 'error'; } })() };
  const stillThere = (await pool.query(`select count(*)::int as n, min(who) as who from dash.opened`)).rows[0];
  ok('D3 ADDED TO ONLY: no role of the dashboard may update, delete or truncate a row (a permission error), and even the table\'s owner is stopped by the table itself; the row is as it was written',
    Object.values(tries).every((x) => x.every((c) => c === '42501')) && owner.update !== 'ok' && owner.del !== 'ok' && owner.trunc !== 'ok' && stillThere.n === 1 && stillThere.who === 'owner', { tries, owner, stillThere });

  // ---- who can read it ----
  await pool.query(`alter role dash_read password 'throwaway-reader'`);
  const readerUrl = new URL(url); readerUrl.username = 'dash_read'; readerUrl.password = 'throwaway-reader';
  const reader = new pg.Client({ connectionString: readerUrl.href });
  await reader.connect();
  const viaReader = await reader.query('select who, screen from dash.opened').then((r) => 'ok:' + r.rowCount, (e) => e.code);
  const noteRead = await as('dash_note', 'select who from dash.opened');
  const fillWrite = await as('dash_fill', `insert into dash.opened (who, screen) values ('owner', 'this_week')`);
  ok('D4 the dashboard\'s read role reads the list; the note role cannot read it back; the filling role cannot add to it', viaReader === 'ok:1' && noteRead === '42501' && fillWrite === '42501', { viaReader, noteRead, fillWrite });

  // ---- the code ----
  await clear();
  ok('D5 the screens in the code are the table\'s, word for word', J(mod.SCREENS) === J(SCREENS), mod.SCREENS);
  const rec = [await mod.recordOpened(pool, 'owner', 'upkeep'), await mod.recordOpened(pool, 'owner', 'secret_screen'), await mod.recordOpened(pool, 'a@b.co', 'upkeep')];
  const listed = await mod.readOpened(reader);
  ok('D6 recordOpened adds one row as the note role and says true; for a screen that is not one of ours or an email it says false and adds nothing; readOpened lists the newest first as who, screen and a time',
    J(rec) === J([true, false, false]) && listed.length === 1 && listed[0].who === 'owner' && listed[0].screen === 'upkeep' && typeof listed[0].at === 'string' && Object.keys(listed[0]).sort().join() === 'at,screen,who', { rec, listed });
  await reader.end();
  const code = strip(read('dashOpened.ts'));
  const wall = strip(read('dashWall.ts'));
  const others = fs.readdirSync(path.join(SERVER, 'src')).filter((f) => f.endsWith('.ts') && !['dashOpened.ts', 'dashWall.ts'].includes(f) && /dash\.opened/.test(strip(read(f))));
  ok('D7 nothing else in the app writes or reads it (only the wall and dashOpened.ts name the table), and the file never says update, delete or truncate', J(others) === J([]) && !/\b(update|delete|truncate)\b/i.test(code) && /dash_note/.test(wall), { others });

  // ---- mutants (the wall is rebuilt each time, then built again) ----
  const rebuild = async () => { await s.load('dashWall.ts').buildDashWall(pool); };
  const mutantWall = async (name, anchor, to, scenario) => {
    let m;
    try { m = loadServer({ files: FILES.filter((f) => f !== 'dashOpened.ts'), mutate: { 'dashWall.ts': swap(anchor, to) } }); } catch (e) { ok(name, false, 'the anchor was not found: ' + anchor.slice(0, 70)); return; }
    let caught = false;
    try { await m.load('dashWall.ts').buildDashWall(pool); caught = (await scenario()) === true; } catch (e) { caught = true; } finally { m.cleanup(); await rebuild(); }
    ok(name, caught, 'the mutant was not caught');
  };
  await mutantWall('M1 (mutant) the note role also granted update: a row can be changed by it, D3 turns red', "grant insert on dash.opened to dash_note", "grant insert, update on dash.opened to dash_note", async () => (await as('dash_note', `update dash.opened set who = 'x'`)) !== '42501');
  await mutantWall('M2 (mutant) the trigger watching only inserts: the owner can change a row, D3 turns red', "before update or delete on dash.opened", "before insert on dash.opened", async () => { await pool.query(`insert into dash.opened (who, screen) values ('owner', 'this_week')`); try { await pool.query(`update dash.opened set who = 'z'`); return true; } catch { return false; } finally { await clear().catch(() => {}); } });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
} finally {
  await pool.end().catch(() => {});
  s.cleanup();
}
done();
