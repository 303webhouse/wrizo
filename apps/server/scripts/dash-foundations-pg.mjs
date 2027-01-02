// THE DASHBOARD'S WALL WHERE THE APP IS AN ORDINARY ROLE, AS ON THE LIVE DATABASE (Fable, Jan 1, 2027: L138's first boot said "dash wall failed: 42501"; every check until then gave its app the right to make roles). On a real Postgres, thrown away with the machine.
//   G1  before anything is laid the boot builds nothing, says so in one word, and the app goes on (its own tables are made and written)
//   G2  scripts/dash-foundations.mjs, run as the superuser, lays what is missing; a second run lays nothing; `look` changes nothing
//   G3  the app, an ordinary role that may make no role and no schema, then builds the wall itself, and again at the next boot, with a table of somebody else's beside hers
//   G4  the app was given nothing else: it may make no role and no schema, is a member of the four roles and no more, and takes on nothing of theirs unless it switches
//   G5  the wall is the same wall: dash_read reads the totals and not one column of hers; dash_fill reads the named columns and not her words; the night's count runs; the owner's lookup answers
//   G6  (mutant) the boot builder that lays the roles itself fails here, as it did
//   G7  a right that came back to everybody (a restored copy) and that the app may not take away is not passed over: the boot says FOUNDATIONS, the script mends it, and the next boot builds
//   G8  the script never sends the password to one who asks for it in the open, or for an old hash of it
// SAFETY: refuses to run unless both addresses name a database on THIS machine.
//   DATABASE_URL=<the app's> DASH_BOSS_URL=<a superuser's, same database> node apps/server/scripts/dash-foundations-pg.mjs
import { loadServer, svRequire } from './tutor-eval/load-server.mjs';
import net from 'node:net';
import { layFoundations, scramOnly } from './dash-foundations.mjs';

let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 700)}`}`); };
for (const k of ['DATABASE_URL', 'DASH_BOSS_URL']) { let host = ''; try { host = new URL(process.env[k] || '').hostname; } catch { /* not a URL */ } if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) { console.error(`DASH-FOUNDATIONS-PG: refused. ${k} must name a database on this machine.`); process.exit(2); } }
process.env.SESSION_SECRET ||= 'local-check-secret'; process.env.NODE_ENV = 'test';
const s = loadServer({ files: ['env.ts', 'db.ts', 'migrate.ts', 'alphaDoors.ts', 'dashWall.ts', 'dashWeeks.ts', 'dashFloor.ts', 'dashCounts.ts', 'dashRows.ts', 'dashJob.ts'] });
const { pool } = s.load('db.ts'), { runMigrations } = s.load('migrate.ts'), wall = s.load('dashWall.ts'), job = s.load('dashJob.ts'), pg = svRequire('pg'), boss = new pg.Client({ connectionString: process.env.DASH_BOSS_URL });
const said = async (f) => { const was = [console.log, console.error], out = []; console.log = console.error = (...a) => out.push(a.join(' ')); try { await f(); } finally { [console.log, console.error] = was; } return out.join(' | '); };
const code = async (db, sql, params) => { try { await db.query(sql, params); return null; } catch (e) { return e.code || 'error'; } };
const as = async (role, sql) => { const c = await pool.connect(); try { await c.query('begin'); await c.query(`set local role ${role}`); const r = await c.query(sql); await c.query('commit'); return r.rows; } catch (e) { await c.query('rollback').catch(() => {}); return e.code || 'error'; } finally { c.release(); } };
try {
  await boss.connect(); await runMigrations();
  const uid = (await pool.query(`insert into users (email, pass_hash, name) values ('wz@check.invalid', 'x', 'x') returning id`)).rows[0].id;
  const one = await said(() => wall.buildWallAtBoot(pool)), none = (await boss.query(`select count(*)::int as n from pg_namespace where nspname in ('dash', 'support_desk')`)).rows[0].n;
  ok('G1 before anything is laid the boot builds nothing and says so in one word, and the app goes on', one === 'dash wall failed: FOUNDATIONS' && none === 0 && (await code(pool, `insert into journal_entries (id, user_id, text, created_at, updated_at) values ('j1', $1, 'WZMARKER', now(), now())`, [uid])) === null, { one, none });
  const look = await layFoundations(boss, { look: true }), still = (await boss.query(`select count(*)::int as n from pg_roles where rolname like 'dash\\_%'`)).rows[0].n, laid = await layFoundations(boss), again = await layFoundations(boss);
  ok('G2 the owner’s script lays what is missing, a second run lays nothing, and a look changes nothing', look.some((x) => x.state === 'missing') && still === 0 && laid.filter((x) => x.state === 'laid').length >= 12 && again.every((x) => x.state === 'there'), { look: look.filter((x) => x.state === 'missing').length, still, laid: laid.map((x) => `${x.state} ${x.name}`), again: again.filter((x) => x.state !== 'there') });
  await boss.query('create table public.somebody_elses (x int)');
  const two = await said(() => wall.buildWallAtBoot(pool)), three = await said(() => wall.buildWallAtBoot(pool));
  ok('G3 the app, an ordinary role, then builds the wall itself, and again at the next boot, with a table of somebody else’s beside hers', two === 'dash wall: built' && three === 'dash wall: built', { two, three });
  const me = (await pool.query(`select rolname, rolsuper, rolcreaterole, rolcreatedb, array(select roleid::regrole::text from pg_auth_members where member = r.oid order by 1) as of from pg_roles r where rolname = current_user`)).rows[0];
  const bare = await code(pool, 'select value from dash.opened'), role = await code(pool, 'create role dash_more'), schema = await code(pool, 'create schema dash_more');
  const takes = (await boss.query(`select r as role from unnest(array['dash_read', 'dash_fill', 'dash_note', 'dash_support']) r where pg_has_role($1, r, 'USAGE') or pg_has_role($1, r, 'MEMBER WITH ADMIN OPTION')`, [me.rolname])).rows;
  ok('G4 the app was given nothing else: no role and no schema of its making, four memberships, and nothing of theirs unless it switches', !me.rolsuper && !me.rolcreaterole && !me.rolcreatedb && me.of.join() === 'dash_fill,dash_note,dash_read,dash_support' && role === '42501' && schema === '42501' && takes.length === 0, { me, bare, role, schema, takes });
  const reads = { totals: await as('dash_read', 'select count(*)::int as n from dash.totals'), hers: await as('dash_read', 'select text from journal_entries'), mail: await as('dash_read', 'select email from users'), fill: await as('dash_fill', 'select id, created_at from users'), fillText: await as('dash_fill', 'select text from journal_entries'), fillMail: await as('dash_fill', 'select email from users') };
  await job.fillDashTotals(pool, '2026-12-28', { firstDay: '2026-12-07', firstMonth: '2026-12-01' }).catch((e) => { reads.job = e.code || String(e); });
  const found = await as('dash_support', `select state from support_desk.look_up('owner', 'WZ@check.invalid')`);
  ok('G5 the wall is the same wall: totals and nothing of hers for dash_read, the named columns and none of her words for dash_fill, the night’s count runs, and the owner’s lookup answers', Array.isArray(reads.totals) && reads.hers === '42501' && reads.mail === '42501' && Array.isArray(reads.fill) && reads.fillText === '42501' && reads.fillMail === '42501' && !reads.job && found?.[0]?.state === 'open', { reads, found });
  ok('G6 (mutant) a boot builder that makes the roles itself is refused here, as L138’s was', (await code(pool, 'create role dash_read_too login')) === '42501');
  const name = (await boss.query('select current_database() as db')).rows[0].db; await boss.query(`grant temporary on database "${name}" to public`);
  const open = await said(() => wall.buildWallAtBoot(pool)), mended = (await layFoundations(boss)).filter((x) => x.state === 'laid').map((x) => x.name), closed = await said(() => wall.buildWallAtBoot(pool));
  ok('G7 a right that came back to everybody is not passed over: the boot says so, the script mends it, the next boot builds', open === 'dash wall failed: FOUNDATIONS' && mended.length === 1 && closed === 'dash wall: built', { open, mended, closed });
  const asks = async (kind) => { let heard = ''; const srv = net.createServer((c) => { let n = 0; c.on('data', (d) => { n += 1; if (n === 1) c.write(kind === 5 ? Buffer.from([0x52, 0, 0, 0, 12, 0, 0, 0, 5, 1, 2, 3, 4]) : Buffer.from([0x52, 0, 0, 0, 8, 0, 0, 0, 3])); else heard += d.toString('latin1'); }); c.on('error', () => {}); }); await new Promise((r) => srv.listen(0, '127.0.0.1', r));
    const c = scramOnly(new pg.Client({ host: '127.0.0.1', port: srv.address().port, user: 'postgres', database: 'x', password: 'WZSECRET', ssl: false })); c.on('error', () => {}); const why = await Promise.race([c.connect().then(() => 'in', (e) => e.code || 'error'), new Promise((r) => setTimeout(() => r('nothing'), 4000))]); await new Promise((r) => setTimeout(r, 300)); void c.end().catch(() => {}); srv.close(); return { why, said: heard.includes('WZSECRET') || /^p/.test(heard) }; };
  const plain = await asks(3), hash = await asks(5);
  ok('G8 the script never sends the password to one who asks for it in the open, or for an old hash of it', plain.why === 'NOT-SCRAM' && !plain.said && hash.why === 'NOT-SCRAM' && !hash.said, { plain, hash });
} catch (e) { fails += 1; console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`); }
finally { await pool.end().catch(() => {}); await boss.end().catch(() => {}); s.cleanup(); }
console.log(`\nDASH-FOUNDATIONS-PG VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`); process.exit(fails ? 1 : 0);
