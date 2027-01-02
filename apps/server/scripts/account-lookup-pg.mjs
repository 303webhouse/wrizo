// TRUST, THE ACCOUNT LOOKUP, ON A REAL POSTGRES (Nick's yes, Dec 15, 2:03 pm: "I should be able to look up if a specific account is active", and 2:10 pm: "Day last signed into would be good, too"; Fable, 2:05 and 2:12 pm: build it OFF).
// The owner types the address a writer wrote from. What comes back is five facts and nothing else: the day the account was made, the Alpha state, the "leave me out" state, whether it is open, deleted or waiting to be purged, and the day it last signed in.
//   dashWall.ts       a fourth role, dash_support: no table, no view, one function it may run, support_desk.look_up(who, typed), which writes the lookup into dash.opened FIRST and only then answers
//   accountLookup.ts  lookUpAccount(pool, who, typed): switches to that role, asks, COMMITS, and only then returns; ON as shipped (ACCOUNT_LOOKUP_ON), and the dashboard's door alone imports it until the dashboard's door
//   signedInDay.ts    users.last_signed_in_on, a day and never a time, written at sign-in; ON as shipped (SIGNED_IN_DAY_ON): notice sentence 13 is up
// Red first. SAFETY: refuses to run unless DATABASE_URL names a database on THIS machine (account-lookup-pg-ci.mjs makes a throwaway one on a hosted runner).
import fs from 'node:fs';
import path from 'node:path';
import { loadServer, svRequire, SERVER } from './tutor-eval/load-server.mjs';

let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const done = () => { console.log(`\nACCOUNT-LOOKUP-PG VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`); process.exit(fails ? 1 : 0); };

const url = process.env.DATABASE_URL || '';
let host = '';
try { host = new URL(url).hostname; } catch { /* not a URL */ }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) { console.error('ACCOUNT-LOOKUP-PG: refused. DATABASE_URL must name a database on this machine.'); process.exit(2); }
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-check-secret';
process.env.NODE_ENV = 'test';

const read = (f) => { try { return fs.readFileSync(path.join(SERVER, 'src', f), 'utf8').split('\r\n').join('\n'); } catch { return ''; } };
const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const NEW = ['accountLookup.ts', 'signedInDay.ts'];
const FILES = ['env.ts', 'db.ts', 'migrate.ts', 'alphaDoors.ts', 'dashWall.ts', ...NEW.filter((f) => read(f) !== '')];
const s = loadServer({ files: FILES });
const { pool } = s.load('db.ts');
const made = [];

try {
  await s.load('migrate.ts').runMigrations();
  await s.load('dashWall.ts').buildDashWall(pool);
  const look = s.has('accountLookup.ts') ? s.load('accountLookup.ts') : null;
  const day = s.has('signedInDay.ts') ? s.load('signedInDay.ts') : null;
  const col = (await pool.query(`select data_type as t, is_nullable as n from information_schema.columns where table_schema = 'public' and table_name = 'users' and column_name = 'last_signed_in_on'`)).rows[0];
  ok('K0 the code exists, and users has one new column for it: a day, never a time, and empty until written', !!look && !!day && col && col.t === 'date' && col.n === 'YES', { look: !!look, day: !!day, col });
  if (!look || !day || !col) { await pool.end().catch(() => {}); s.cleanup(); done(); }

  const src = fs.readdirSync(path.join(SERVER, 'src')).filter((f) => f.endsWith('.ts'));
  const importers = src.filter((f) => f !== 'accountLookup.ts' && /from '\.\/accountLookup'/.test(strip(read(f))));
  const offAnswer = await look.lookUpAccount(pool, 'owner', 'anyone@check.invalid', { on: false });
  // PARKED (Dec 15: stage F, the dashboard's door, is the one caller the lookup was waiting for), the old line verbatim:
  //   ok('K1 as shipped it is OFF: both constants are false, nothing imports the lookup, and asking it answers "off" without asking the database', look.ACCOUNT_LOOKUP_ON === false && day.SIGNED_IN_DAY_ON === false && importers.length === 0 && J(offAnswer) === J({ kind: 'off' }) && (await pool.query('select count(*)::int as n from dash.opened')).rows[0].n === 0, { importers, offAnswer });
  // SUCCESSOR:
  // PARKED (Fable, Jan 1, 2027: Nick's yes to sentence 13, 11:43 am; both are on), the old line verbatim:
  //   ok('K1 as shipped it is OFF: both constants are false, only the dashboard\'s door imports the lookup, and asking it answers "off" without asking the database', look.ACCOUNT_LOOKUP_ON === false && day.SIGNED_IN_DAY_ON === false && importers.every((f) => f === 'dashDoor.ts') && J(offAnswer) === J({ kind: 'off' }) && (await pool.query('select count(*)::int as n from dash.opened')).rows[0].n === 0, { importers, offAnswer });
  // SUCCESSOR:
  ok('K1 as shipped it is ON: both constants are true, only the dashboard\'s door imports the lookup; told to be off, it answers "off" without asking the database', look.ACCOUNT_LOOKUP_ON === true && day.SIGNED_IN_DAY_ON === true && J(importers) === J(['dashDoor.ts']) && J(offAnswer) === J({ kind: 'off' }) && (await pool.query('select count(*)::int as n from dash.opened')).rows[0].n === 0, { importers, offAnswer });

  const stamp = Date.now();
  const mk = async (tag, set = '') => { const email = `look-${tag}-${stamp}@check.invalid`; const r = await pool.query(`insert into users (email, pass_hash, name) values ($1, 'x', $2) returning id`, [email, `NAME-${tag}`]); made.push(r.rows[0].id); if (set) await pool.query(`update users set ${set} where id = $1`, [r.rows[0].id]); return { id: r.rows[0].id, email }; };
  const ask = (typed, who = 'owner') => look.lookUpAccount(pool, who, typed, { on: true });
  const today = (await pool.query(`select (now() at time zone 'utc')::date::text as d`)).rows[0].d;

  const a = await mk('a', `created_at = '2026-12-03T10:00:00Z', last_signed_in_on = '2026-12-14'`);
  const got = await ask(a.email);
  ok('K2 an open account: the five facts and nothing else (no address, no name, no id)', J(got) === J({ kind: 'found', madeOn: '2026-12-03', alpha: 'not invited', leftOut: false, state: 'open', lastSignedInOn: '2026-12-14' }), got);
  const b = await mk('b', `account_deleted_at = now() - interval '3 days'`);
  const c = await mk('c', `account_deleted_at = now() - interval '15 days'`);
  const states = [(await ask(b.email)).state, (await ask(c.email)).state];
  ok('K3 deleted three days ago reads "deleted"; past the 14 days and not yet removed reads "waiting to be purged"', J(states) === J(['deleted', 'waiting to be purged']), states);
  const d = await mk('d', 'alpha_invited_at = now()');
  const e = await mk('e', 'alpha_invited_at = now(), alpha_asked_at = now()');
  const f = await mk('f', 'alpha_invited_at = now(), alpha_asked_at = now(), alpha_consent_at = now()');
  const alphas = [(await ask(d.email)).alpha, (await ask(e.email)).alpha, (await ask(f.email)).alpha];
  ok('K4 the Alpha state, in words: invited and not asked yet, asked and off, said yes', J(alphas) === J(['invited, not asked yet', 'asked, off', 'said yes']), alphas);
  const g = await mk('g', 'totals_out_at = now()');
  const gGot = await ask(g.email);
  ok('K5 the "leave me out" state is said, and an account never signed in since the column came reads no day', gGot.leftOut === true && gGot.lastSignedInOn === null, gGot);

  const before = (await pool.query('select count(*)::int as n from dash.opened')).rows[0].n;
  const found = await ask(`  ${a.email.toUpperCase()}  `);
  const none = await ask(`nobody-${stamp}@check.invalid`);
  const rows = (await pool.query(`select who, screen from dash.opened order by at`)).rows;
  const whole = (await pool.query(`select string_agg(t::text, ' ') as t from dash.opened t`)).rows[0].t || '';
  ok('K6 every lookup is written down first, found or not, as who and "support"; the address typed is kept nowhere in that record (capitals and spaces around it do not matter)', found.kind === 'found' && J(none) === J({ kind: 'none' }) && rows.length === before + 2 && rows.every((r) => r.who === 'owner' && r.screen === 'support') && !/@|check\.invalid|look-/.test(whole), { found, none, rows: rows.length, before });

  const n0 = rows.length;
  let refused; try { refused = await ask(a.email, ''); } catch (err) { refused = { threw: String(err && err.code) }; }
  ok('K7 if the record cannot be written, nothing comes back', J(refused) === J({ threw: '23514' }) && (await pool.query('select count(*)::int as n from dash.opened')).rows[0].n === n0, refused);
  const wild = [await ask('%'), await ask(`look-a-${stamp}%`), await ask(a.email.slice(0, -3))];
  ok('K8 only the whole address finds an account: a wildcard, a beginning and a near miss find nothing', wild.every((x) => J(x) === J({ kind: 'none' })), wild);

  const as = async (role, sql, params = []) => { const k = await pool.connect(); try { await k.query('begin'); await k.query(`set local role ${role}`); await k.query(sql, params); return 'ok'; } catch (err) { return err.code; } finally { await k.query('rollback').catch(() => {}); k.release(); } };
  const reach = {
    users: await as('dash_support', 'select created_at from public.users'),
    view: await as('dash_support', 'select made_on from support_desk.account_facts'),
    record: await as('dash_support', 'select who from dash.opened'),
    add: await as('dash_support', `insert into dash.opened (who, screen) values ('x', 'support')`),
    totals: await as('dash_support', 'select value from dash.totals'),
    words: await as('dash_support', 'select 1 from public.journal_entries'),
  };
  ok('K9 the lookup\'s role can read nothing by itself: not the accounts, not the view behind the answer, not the record, not the totals, not writing; and it cannot add a line of its own', Object.values(reach).every((x) => x === '42501'), reach);
  const others = {};
  for (const role of ['dash_read', 'dash_fill', 'dash_note']) others[role] = await as(role, `select * from support_desk.look_up('owner', $1)`, [a.email]);
  const open = (await pool.query(`select coalesce(bool_or(acl.grantee = 0), false) as anyone from pg_proc p join pg_namespace n on n.oid = p.pronamespace, lateral aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) acl where n.nspname = 'support_desk' and p.proname = 'look_up' and acl.privilege_type = 'EXECUTE'`)).rows[0].anyone;
  ok('K10 nobody else may ask: the three other roles are refused, and the question is not open to everyone', Object.values(others).every((x) => x === '42501') && open === false, { others, open });
  const role = (await pool.query(`select rolcanlogin, rolsuper, rolcreaterole, rolcreatedb, rolbypassrls, rolreplication from pg_roles where rolname = 'dash_support'`)).rows[0];
  ok('K11 the role cannot sign in and has no special right', role && Object.values(role).every((x) => x === false), role);
  const grace = /DELETE_GRACE_DAYS = (\d+)/.exec(read('accountTables.ts'))?.[1];
  ok('K12 "waiting to be purged" begins at the same day count the purge uses', !!grace && strip(read('dashWall.ts')).includes(`interval '${grace} days'`), grace);
  await s.load('dashWall.ts').buildDashWall(pool);
  ok('K13 the wall builds again with no error and the lookup still answers', (await ask(a.email)).kind === 'found');

  // ---- the day last signed in ----
  const h = await mk('h');
  const dayOf = async () => (await pool.query(`select last_signed_in_on::text as d from users where id = $1`, [h.id])).rows[0].d;
  await day.noteSignedInDay(pool, h.id, false);
  const offDay = await dayOf();
  await day.noteSignedInDay(pool, h.id);   // (on as shipped; Fable, Jan 1)
  const onDay = await dayOf();
  let threw = false; try { await day.noteSignedInDay({ query: async () => { throw new Error('database away'); } }, h.id, true); } catch { threw = true; }
  ok('K14 the day is written only when its switch is on (today, UTC), and a failure to write it never reaches the sign-in', offDay === null && onDay === today && !threw, { offDay, onDay, today, threw });
  const { EventEmitter } = await import('node:events');
  const notes = async (method, p, status, on = true, userId = h.id) => {
    let n = 0;
    const res = Object.assign(new EventEmitter(), { statusCode: 200 });
    const req = { method, path: p, session: {} };
    day.signedInDayWatch({ query: async () => { n += 1; } }, on)(req, res, () => {});
    req.session.userId = userId;
    res.statusCode = status;
    res.emit('finish');
    await new Promise((r) => setTimeout(r, 5));
    return n;
  };
  const seen = [await notes('POST', '/login', 200), await notes('POST', '/register', 201), await notes('POST', '/login', 401), await notes('GET', '/me', 200), await notes('POST', '/logout', 200), await notes('POST', '/login', 200, true, null), await notes('POST', '/login', 200, false)];
  const idx = strip(read('index.ts'));
  ok('K15 both ways in note the day and nothing else does: signing in and making an account, not a wrong password, not another route, not while off; and index.ts watches ahead of the auth routes', J(seen) === J([1, 1, 0, 0, 0, 0, 0]) && idx.indexOf("app.use('/auth', signedInDayWatch(pool));") >= 0 && idx.indexOf("app.use('/auth', signedInDayWatch(pool));") < idx.indexOf("app.use('/auth', authRouter);"), seen);
  const tables = strip(read('accountTables.ts'));
  ok('K16 it is in her download and goes with her delete: it is a column of her own row, and it is not on the list of columns held back', /table: 'users', key: 'id'/.test(tables) && !/last_signed_in_on/.test(tables), 0);
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
} finally {
  try { if (made.length) await pool.query('delete from users where id = any($1)', [made]); } catch { /* a throwaway database */ }
  await pool.end().catch(() => {});
  s.cleanup();
}
done();
