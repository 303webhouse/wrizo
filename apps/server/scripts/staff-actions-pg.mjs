// TRUST, S7c, THE STAFF-ACTION LIST SHE CAN SEE (Q14), ON A REAL POSTGRES (Fable, Dec 14, 3:39 pm: "build S7a, S7c, S7d, S7b in your order, each OFF"; notice sentence 6 as mended: "When someone at Wrizo does something on your account, such as restoring your account or setting a password at your request, we record the date, what was done and why. You can see that list in Settings.").
// staff_actions(id, user_id, at, what, why): one row each time someone at Wrizo acts on HER account. `what` is one of a short fixed list the table itself holds; `why` is one plain line (1 to 200 characters). Nothing else: no body, no address.
//   apps/server/src/staffActions.ts:  the fixed list, noteStaffAction(db, userId, what, why), and GET /api/staff-actions (her own rows only, newest first, a day and the two words); OFF as shipped (STAFF_LIST_ON)
//   apps/server/scripts/staff-note.mjs: the one line the hand-run scripts (set-password, restore-account, invite-alpha) write after they act; each says its own word
//   accountTables.ts: the list joins ACCOUNT_TABLES, so her download carries it and her delete removes it
// Red first. SAFETY: refuses to run unless DATABASE_URL names a database on THIS machine (staff-actions-pg-ci.mjs makes a throwaway one on a hosted runner).
//   DATABASE_URL=postgres://<a role that may create roles>:<password>@127.0.0.1:5432/<empty db> node apps/server/scripts/staff-actions-pg.mjs
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadServer, swap, SERVER } from './tutor-eval/load-server.mjs';

let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const done = () => { console.log(`\nSTAFF-ACTIONS-PG VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`); process.exit(fails ? 1 : 0); };

const url = process.env.DATABASE_URL || '';
let host = '';
try { host = new URL(url).hostname; } catch { /* not a URL */ }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) { console.error('STAFF-ACTIONS-PG: refused. DATABASE_URL must name a database on this machine.'); process.exit(2); }
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-check-secret';
process.env.NODE_ENV = 'test';

const FILES = ['env.ts', 'db.ts', 'migrate.ts', 'asyncHandler.ts', 'staffActions.ts'];
const s = loadServer({ files: FILES });
const { pool } = s.load('db.ts');
const read = (f) => { try { return fs.readFileSync(path.join(SERVER, 'src', f), 'utf8').split('\r\n').join('\n'); } catch { return ''; } };
const readScript = (f) => { try { return fs.readFileSync(path.join(SERVER, 'scripts', f), 'utf8').split('\r\n').join('\n'); } catch { return ''; } };
const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const made = [];
const WORDS = ['account_restored', 'password_set', 'alpha_invited'];

const find = (router) => { for (const layer of router.stack) if (layer.route && layer.route.path === '/staff-actions' && layer.route.methods.get) { const st = layer.route.stack; return st[st.length - 1].handle; } return null; };
async function call(handler, userId) {
  const req = { body: undefined, session: { userId } };
  const res = { statusCode: 200, body: undefined, headers: {} };
  let finish; const fin = new Promise((r) => { finish = r; });
  res.status = (c) => { res.statusCode = c; return res; };
  res.setHeader = (k, v) => { res.headers[k] = v; return res; };
  res.json = (b) => { res.body = b; finish(); return res; };
  res.end = () => { finish(); return res; };
  let thrown = null;
  handler(req, res, (e) => { if (e) thrown = String((e && e.message) || e).slice(0, 200); finish(); });
  let t; await Promise.race([fin, new Promise((r) => { t = setTimeout(r, 6000); })]); clearTimeout(t);
  return { status: res.statusCode, body: res.body, headers: res.headers, thrown };
}

try {
  await s.load('migrate.ts').runMigrations();
  const mod = s.has('staffActions.ts') ? s.load('staffActions.ts') : null;
  const there = (await pool.query(`select to_regclass('public.staff_actions') as t`)).rows[0].t;
  ok('A0 the table and the code exist (migrate.ts, apps/server/src/staffActions.ts)', !!there && !!mod, { table: !!there, mod: !!mod });
  if (!there || !mod) { await pool.end().catch(() => {}); s.cleanup(); done(); }

  // ---- the table ----
  const cols = (await pool.query(`select column_name as c, data_type as t from information_schema.columns where table_schema = 'public' and table_name = 'staff_actions' order by ordinal_position`)).rows;
  ok('A1 the table holds an id, her account, the time, one word and one line, and nothing else', J(cols.map((c) => `${c.c}:${c.t}`)) === J(['id:bigint', 'user_id:uuid', 'at:timestamp with time zone', 'what:text', 'why:text']), cols);
  const mk = async (tag) => { const r = await pool.query(`insert into users (email, pass_hash, name) values ($1, 'x', $2) returning id`, [`staff-${tag}-${Date.now()}@check.invalid`, tag]); made.push(r.rows[0].id); return r.rows[0].id; };
  const a = await mk('a'), b = await mk('b');
  const tryIt = async (what, why) => { try { await pool.query('insert into staff_actions (user_id, what, why) values ($1, $2, $3)', [a, what, why]); return 'ok'; } catch (e) { return e.code; } };
  const table = [await tryIt('password_set', 'at your request'), await tryIt('read_her_notes', 'curious'), await tryIt('password_set', ''), await tryIt('password_set', 'x'.repeat(201))];
  await pool.query('delete from staff_actions');
  ok('A2 the table itself holds the list of words and the length of the line: another word, an empty line and a line over 200 are refused', J(table) === J(['ok', '23514', '23514', '23514']), table);

  // ---- the note ----
  const wrote = [await mod.noteStaffAction(pool, a, 'account_restored', 'restored at your request'), await mod.noteStaffAction(pool, a, 'read_her_notes', 'x'), await mod.noteStaffAction(pool, a, 'password_set', ''), await mod.noteStaffAction(pool, a, 'password_set', 'x'.repeat(201))];
  const rows = (await pool.query('select what, why from staff_actions order by id')).rows;
  ok('A3 noteStaffAction writes one row for a word on the list and a plain line, and writes nothing for anything else (it says false, it does not throw)', J(wrote) === J([true, false, false, false]) && J(rows) === J([{ what: 'account_restored', why: 'restored at your request' }]), { wrote, rows });
  ok('A4 the list of words in the code is the table\'s, word for word', J(mod.STAFF_WHAT) === J(WORDS), mod.STAFF_WHAT);

  // ---- her list ----
  await pool.query('delete from staff_actions');
  await pool.query(`insert into staff_actions (user_id, what, why, at) values ($1, 'password_set', 'at your request', '2026-12-01T23:30:00Z'), ($1, 'account_restored', 'she wrote and asked', '2026-12-09T08:00:00Z'), ($2, 'alpha_invited', 'someone else', '2026-12-05T10:00:00Z')`, [a, b]);
  const shipped = mod.staffActionsRouter();
  const idx = strip(read('index.ts'));
  // PARKED (Dec 15: Nick's yes to the three Settings rows, 2:03 pm; Fable, 2:05 pm: they go on in the notice's own train), the old line verbatim:
  //   ok('A5 as shipped it is OFF: the constant is false, the router has no route, and index.ts mounts it without a switch of its own', /export const STAFF_LIST_ON = false\b/.test(strip(read('staffActions.ts'))) && shipped.stack.length === 0 && /app\.use\('\/api', staffActionsRouter\(\)\)/.test(idx), { routes: shipped.stack.length });
  // SUCCESSOR:
  ok('A5 as shipped it is ON (the turn-on): the constant is true, the router built with no options has its routes, and index.ts mounts it without a switch of its own', /export const STAFF_LIST_ON = true\b/.test(strip(read('staffActions.ts'))) && shipped.stack.length > 0 && /app\.use\('\/api', staffActionsRouter\(\)\)/.test(idx), { routes: shipped.stack.length });
  const router = mod.staffActionsRouter({ on: true });
  const get = find(router);
  const mine = get ? await call(get, a) : null;
  const want = [{ day: '2026-12-09', what: 'account_restored', why: 'she wrote and asked' }, { day: '2026-12-01', what: 'password_set', why: 'at your request' }];
  ok('A6 turned on, her list is her rows only, newest first, a day and the two words: no id, no account, no time of day; never cached', !!mine && mine.status === 200 && J(mine.body) === J({ items: want }) && /no-store/.test(mine.headers['Cache-Control'] || ''), mine);
  const none = get ? await call(get, await mk('c')) : null;
  ok('A7 a writer with nothing on her list gets an empty list', !!none && J(none.body) === J({ items: [] }), none);
  const accounts = strip(read('accountTables.ts'));
  ok('A8 the list is one of the account\'s tables, so her download carries it and her delete removes it', /table: 'staff_actions', key: 'user_id'/.test(accounts), accounts.length);

  // ---- the hand-run scripts ----
  const note = await import(pathToFileURL(path.join(SERVER, 'scripts', 'staff-note.mjs')).href).catch(() => null);
  let viaEmail = null;
  if (note && note.noteStaffByEmail) {
    await pool.query('delete from staff_actions');
    const email = (await pool.query('select email from users where id = $1', [a])).rows[0].email;
    const r1 = await note.noteStaffByEmail(pool, email, 'password_set', 'at your request');
    const r2 = await note.noteStaffByEmail(pool, 'nobody@check.invalid', 'password_set', 'at your request');
    const r3 = await note.noteStaffByEmail(pool, email, 'read_her_notes', 'x').catch(() => 'refused');
    viaEmail = { r1, r2, r3, n: (await pool.query('select count(*)::int as n from staff_actions where user_id = $1', [a])).rows[0].n };
  }
  ok('A9 the scripts\' one line: it finds her by the email the owner typed, writes one row for a word on the list, writes nothing for no such account or a word off the list, and never prints or returns the email', !!viaEmail && viaEmail.r1 === true && viaEmail.r2 === false && viaEmail.r3 !== true && viaEmail.n === 1, viaEmail);
  const noteSrc = readScript('staff-note.mjs');
  const listed = [...noteSrc.matchAll(/'(account_restored|password_set|alpha_invited)'/g)].length;
  const scriptWords = { 'set-password.mjs': 'password_set', 'restore-account.mjs': 'account_restored', 'invite-alpha.mjs': 'alpha_invited' };
  const wired = Object.entries(scriptWords).map(([f, w]) => { const t = strip(readScript(f)); return /from '\.\/staff-note\.mjs'/.test(t) && new RegExp(`noteAfter\\([^)]*'${w}'`).test(t); });
  ok('A10 the three scripts each write their own word after they act (set-password: password_set; restore-account: account_restored; invite-alpha: alpha_invited), and the helper names the same three words', J(wired) === J([true, true, true]) && listed >= 3, { wired, listed });

  // ---- mutants ----
  const mutant = async (name, anchor, to, scenario) => {
    let m;
    try { m = loadServer({ files: FILES.filter((f) => f !== 'migrate.ts'), mutate: { 'staffActions.ts': swap(anchor, to) } }); } catch (e) { ok(name, false, 'the anchor was not found: ' + anchor.slice(0, 70)); return; }
    let caught = false;
    try { caught = (await scenario(m.load('staffActions.ts'))) === true; } catch (e) { caught = true; } finally { try { await m.load('db.ts').pool.end(); } catch { /* ended */ } m.cleanup(); }
    ok(name, caught, 'the mutant was not caught');
  };
  await pool.query('delete from staff_actions');
  await pool.query(`insert into staff_actions (user_id, what, why, at) values ($1, 'password_set', 'at your request', '2026-12-01T23:30:00Z'), ($1, 'account_restored', 'she wrote and asked', '2026-12-09T08:00:00Z'), ($2, 'alpha_invited', 'someone else', '2026-12-05T10:00:00Z')`, [a, b]);
  await mutant('M1 (mutant) every account\'s rows listed: A6 turns red', 'where user_id = $1', 'where $1::uuid is not null', async (m) => J((await call(find(m.staffActionsRouter({ on: true })), a)).body) !== J({ items: want }));
  await mutant('M2 (mutant) oldest first: A6 turns red', 'order by at desc', 'order by at asc', async (m) => J((await call(find(m.staffActionsRouter({ on: true })), a)).body) !== J({ items: want }));
  await mutant('M3 (mutant) the account id leaks into the list: A6 turns red', "select to_char(at at time zone 'utc', 'YYYY-MM-DD') as day, what, why", "select user_id, to_char(at at time zone 'utc', 'YYYY-MM-DD') as day, what, why", async (m) => J((await call(find(m.staffActionsRouter({ on: true })), a)).body) !== J({ items: want }));
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
} finally {
  try { if (made.length) { await pool.query('delete from staff_actions where user_id = any($1)', [made]); await pool.query('delete from users where id = any($1)', [made]); } } catch { /* a throwaway database */ }
  await pool.end().catch(() => {});
  s.cleanup();
}
done();
