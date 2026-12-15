// TRUST, S7d, THE SUPPORT COPY, 30 DAYS (Q15), ON A REAL POSTGRES (Fable, Dec 14, 3:39 pm: "build S7a, S7c, S7d, S7b in your order, each OFF"; notice sentence 7: "If you send us a Page or Board because something is wrong, we keep that one copy to look into it and delete it after 30 days at most. Copies of our database can hold it a while longer, as described above.").
// support_copies(id, user_id, kind, made_at, body): ONE copy of ONE Page or Board that she chose to send, and nothing else.
//   apps/server/src/supportCopies.ts: GET /api/support-copy -> { left } (how many she may still send today, and nothing else: it is how the app knows the control is there); POST /api/support-copy { kind: 'page' | 'board', record: {..} } -> 204 (a body that is not one record, an unknown kind or a record over 4,000,000 characters is 400; a sixth in a day is 429); OFF as shipped (SUPPORT_COPY_ON);
//   there is NO route that reads a body back, and no role of the dashboard can reach the table: the only reader of a body is the database owner, by hand, in Railway's own window; purgeSupportCopies(db) deletes any copy 30 days old or older (the daily run calls it);
//   the table joins ACCOUNT_TABLES (her download carries her own copies, her delete removes them).
// Red first. SAFETY: refuses to run unless DATABASE_URL names a database on THIS machine (support-copies-pg-ci.mjs makes a throwaway one on a hosted runner).
//   DATABASE_URL=postgres://<a role that may create roles>:<password>@127.0.0.1:5432/<empty db> node apps/server/scripts/support-copies-pg.mjs
import fs from 'node:fs';
import path from 'node:path';
import { loadServer, svRequire, swap, SERVER } from './tutor-eval/load-server.mjs';

let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const done = () => { console.log(`\nSUPPORT-COPIES-PG VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`); process.exit(fails ? 1 : 0); };

const url = process.env.DATABASE_URL || '';
let host = '';
try { host = new URL(url).hostname; } catch { /* not a URL */ }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) { console.error('SUPPORT-COPIES-PG: refused. DATABASE_URL must name a database on this machine.'); process.exit(2); }
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-check-secret';
process.env.NODE_ENV = 'test';

const FILES = ['env.ts', 'db.ts', 'migrate.ts', 'asyncHandler.ts', 'alphaDoors.ts', 'dashWall.ts', 'supportCopies.ts'];
const s = loadServer({ files: FILES });
const { pool } = s.load('db.ts');
const pg = svRequire('pg');
const read = (f) => { try { return fs.readFileSync(path.join(SERVER, 'src', f), 'utf8').split('\r\n').join('\n'); } catch { return ''; } };
const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const made = [];

const find = (router, method = 'post') => { for (const layer of router.stack) if (layer.route && layer.route.path === '/support-copy' && layer.route.methods[method]) { const st = layer.route.stack; return st[st.length - 1].handle; } return null; };
async function call(handler, body, userId) {
  const req = { body, session: { userId } };
  const res = { statusCode: 200, body: undefined, ended: false };
  let finish; const fin = new Promise((r) => { finish = r; });
  res.status = (c) => { res.statusCode = c; return res; };
  res.setHeader = () => res;
  res.json = (b) => { res.body = b; finish(); return res; };
  res.end = () => { res.ended = true; finish(); return res; };
  let thrown = null;
  handler(req, res, (e) => { if (e) thrown = String((e && e.message) || e).slice(0, 200); finish(); });
  let t; await Promise.race([fin, new Promise((r) => { t = setTimeout(r, 8000); })]); clearTimeout(t);
  return { status: res.statusCode, thrown, body: res.body };
}

try {
  await s.load('migrate.ts').runMigrations();
  await s.load('dashWall.ts').buildDashWall(pool);
  const mod = s.has('supportCopies.ts') ? s.load('supportCopies.ts') : null;
  const there = (await pool.query(`select to_regclass('public.support_copies') as t`)).rows[0].t;
  ok('C0 the table and the code exist (migrate.ts, apps/server/src/supportCopies.ts)', !!there && !!mod, { table: !!there, mod: !!mod });
  if (!there || !mod) { await pool.end().catch(() => {}); s.cleanup(); done(); }

  const cols = (await pool.query(`select column_name as c, data_type as t from information_schema.columns where table_schema = 'public' and table_name = 'support_copies' order by ordinal_position`)).rows;
  ok('C1 the table holds an id, her account, the kind, the time and the one record, and nothing else', J(cols.map((c) => `${c.c}:${c.t}`)) === J(['id:bigint', 'user_id:uuid', 'kind:text', 'made_at:timestamp with time zone', 'body:jsonb']), cols);
  const mk = async (tag) => { const r = await pool.query(`insert into users (email, pass_hash, name) values ($1, 'x', $2) returning id`, [`copy-${tag}-${Date.now()}@check.invalid`, tag]); made.push(r.rows[0].id); return r.rows[0].id; };
  const a = await mk('a'), b = await mk('b');
  const tryIt = async (kind, body) => { try { await pool.query('insert into support_copies (user_id, kind, body) values ($1, $2, $3::jsonb)', [a, kind, body]); return 'ok'; } catch (e) { return e.code; } };
  const tbl = [await tryIt('page', '{"t":1}'), await tryIt('board', '{"t":1}'), await tryIt('journal', '{"t":1}'), await tryIt('page', '[1]'), await tryIt('page', '"text"'), await tryIt('page', JSON.stringify({ x: 'y'.repeat(4000001) }))];
  await pool.query('delete from support_copies');
  ok('C2 the table itself holds the rules: page or board, one record (an object, not a list or a word), at most 4,000,000 characters', J(tbl) === J(['ok', 'ok', '23514', '23514', '23514', '23514']), tbl);

  // ---- the route ----
  const shipped = mod.supportCopyRouter();
  const idx = strip(read('index.ts'));
  const src = strip(read('supportCopies.ts'));
  // PARKED (Dec 15: Nick's yes to the three Settings rows, 2:03 pm; Fable, 2:05 pm: they go on in the notice's own train), the old line verbatim:
  //   ok('C3 as shipped it is OFF: the constant is false, the router has no route, and index.ts mounts it without a switch of its own', /export const SUPPORT_COPY_ON = false\b/.test(src) && shipped.stack.length === 0 && /app\.use\('\/api', supportCopyRouter\(\)\)/.test(idx), { routes: shipped.stack.length });
  // SUCCESSOR:
  ok('C3 as shipped it is ON (the turn-on): the constant is true, the router built with no options has its routes, and index.ts mounts it without a switch of its own', /export const SUPPORT_COPY_ON = true\b/.test(src) && shipped.stack.length > 0 && /app\.use\('\/api', supportCopyRouter\(\)\)/.test(idx), { routes: shipped.stack.length });
  const router = mod.supportCopyRouter({ on: true });
  const post = find(router);
  const get = find(router, 'get');
  ok('C4 turned on, it has two routes, POST /support-copy and GET /support-copy, and no other (no route reads a copy back)', !!post && !!get && router.stack.filter((l) => l.route).length === 2, router.stack.length);
  if (!post) { await pool.end().catch(() => {}); s.cleanup(); done(); }
  const rec = { title: 'a page', blocks: ['one', 'two'] };
  const good = await call(post, { kind: 'page', record: rec }, a);
  const row = (await pool.query('select kind, body, user_id from support_copies')).rows;
  ok('C5 a Page or Board she sends is kept as that one record, for her account: 204 and one row holding the record as sent', good.status === 204 && row.length === 1 && row[0].kind === 'page' && J(row[0].body) === J(rec) && row[0].user_id === a, { good, rows: row.length });
  await pool.query('delete from support_copies');
  const badBodies = [undefined, {}, { kind: 'page' }, { kind: 'journal', record: rec }, { kind: 'page', record: [1] }, { kind: 'page', record: 'text' }, { kind: 'page', record: null }, { kind: 'page', record: { x: 'y'.repeat(4000001) } }, { kind: 'page', record: rec, extra: 'x' }];
  const bad = []; for (const bd of badBodies) bad.push((await call(post, bd, a)).status);
  const left = (await pool.query('select count(*)::int as n from support_copies')).rows[0].n;
  ok('C6 anything that is not a kind and one record (a list, a word, nothing, too large) is refused with 400, and nothing is kept', bad.every((x) => x === 400) && left === 0, { bad, left });
  const sent = []; for (let i = 0; i < 6; i += 1) sent.push((await call(post, { kind: 'board', record: { n: i } }, b)).status);
  const other = (await call(post, { kind: 'board', record: { n: 9 } }, a)).status;
  ok('C7 five a day for each account: the sixth is 429, and another account is not held back by it', J(sent) === J([204, 204, 204, 204, 204, 429]) && other === 204, { sent, other });

  const c1 = await mk('c');
  for (let i = 0; i < 2; i += 1) await call(post, { kind: 'page', record: { n: i } }, c1);
  const gotLeft = await call(get, undefined, c1);
  const gotFresh = await call(get, undefined, await mk('d'));
  const gotFull = await call(get, undefined, b);
  ok('C11 GET says how many she may still send today and nothing else: 3 after two, 5 for one who has sent none, 0 after five; no copy, no kind, no time, no one else is in it', J(gotLeft.body) === J({ left: 3 }) && J(gotFresh.body) === J({ left: 5 }) && J(gotFull.body) === J({ left: 0 }), { gotLeft, gotFresh, gotFull });

  // ---- the 30 days ----
  await pool.query('delete from support_copies');
  await pool.query(`insert into support_copies (user_id, kind, body, made_at) values ($1, 'page', '{"d":29}', now() - interval '29 days 23 hours'), ($1, 'page', '{"d":30}', now() - interval '30 days'), ($1, 'board', '{"d":31}', now() - interval '31 days'), ($1, 'board', '{"d":0}', now())`, [a]);
  const removed = await mod.purgeSupportCopies(pool);
  const kept = (await pool.query(`select body->>'d' as d from support_copies order by d`)).rows.map((x) => x.d);
  ok('C8 the daily purge deletes a copy 30 days old or older and keeps the younger (29 days 23 hours stays; 30 and 31 go), and says how many', removed === 2 && J(kept) === J(['0', '29']), { removed, kept });
  ok('C9 the daily run calls it (accountPurgeJob.ts), and the table is one of the account\'s tables (her download, her delete)', /purgeSupportCopies/.test(strip(read('accountPurgeJob.ts'))) && /table: 'support_copies', key: 'user_id'/.test(strip(read('accountTables.ts'))), 0);

  // ---- who can read a body ----
  await pool.query(`alter role dash_read password 'throwaway-reader'`);
  const readerUrl = new URL(url); readerUrl.username = 'dash_read'; readerUrl.password = 'throwaway-reader';
  const reader = new pg.Client({ connectionString: readerUrl.href });
  await reader.connect();
  let viaReader; try { await reader.query('select body from public.support_copies'); viaReader = 'read'; } catch (e) { viaReader = e.code; }
  await reader.end();
  const c = await pool.connect(); let viaFill; try { await c.query('begin'); await c.query('set local role dash_fill'); await c.query('select kind from public.support_copies'); viaFill = 'read'; } catch (e) { viaFill = e.code; } finally { await c.query('rollback').catch(() => {}); c.release(); }
  const others = fs.readdirSync(path.join(SERVER, 'src')).filter((f) => f.endsWith('.ts') && !['supportCopies.ts', 'migrate.ts', 'accountTables.ts'].includes(f)).filter((f) => /support_copies/.test(strip(read(f))));
  ok('C10 nothing reads a body back: neither role of the dashboard can reach the table, and no file of the app names it but its own, the migration, the account list and the daily purge (the only reader of a body is the database owner, by hand)', viaReader === '42501' && viaFill === '42501' && others.every((f) => ['accountDelete.ts', 'accountRoutes.ts', 'accountPurgeJob.ts'].includes(f)), { viaReader, viaFill, others });

  // ---- mutants ----
  const mutant = async (name, anchor, to, scenario) => {
    let m;
    try { m = loadServer({ files: FILES.filter((f) => !['migrate.ts', 'dashWall.ts', 'alphaDoors.ts'].includes(f)), mutate: { 'supportCopies.ts': swap(anchor, to) } }); } catch (e) { ok(name, false, 'the anchor was not found: ' + anchor.slice(0, 70)); return; }
    let caught = false;
    try { caught = (await scenario(m.load('supportCopies.ts'))) === true; } catch (e) { caught = true; } finally { try { await m.load('db.ts').pool.end(); } catch { /* ended */ } m.cleanup(); await pool.query('delete from support_copies'); }
    ok(name, caught, 'the mutant was not caught');
  };
  await mutant('M1 (mutant) the purge keeps copies a year: the 31-day copy stays, C8 turns red', "interval '30 days'", "interval '365 days'", async (m) => { await pool.query(`insert into support_copies (user_id, kind, body, made_at) values ($1, 'page', '{"d":31}', now() - interval '31 days')`, [a]); await m.purgeSupportCopies(pool); return (await pool.query('select count(*)::int as n from support_copies')).rows[0].n === 1 ? false : true; });
  await mutant('M2 (mutant) no limit a day: C7 turns red', '< 5', '< 5000', async (m) => { const r = find(m.supportCopyRouter({ on: true })); let last = 0; for (let i = 0; i < 6; i += 1) last = (await call(r, { kind: 'board', record: { n: i } }, b)).status; return last !== 429; });
  await mutant('M3 (mutant) any kind accepted at the door: C6 turns red', "if (kind !== 'page' && kind !== 'board')", 'if (false)', async (m) => { const r = find(m.supportCopyRouter({ on: true })); return (await call(r, { kind: 'journal', record: rec }, a)).status !== 400; });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
} finally {
  try { if (made.length) { await pool.query('delete from support_copies where user_id = any($1)', [made]); await pool.query('delete from users where id = any($1)', [made]); } } catch { /* a throwaway database */ }
  await pool.end().catch(() => {});
  s.cleanup();
}
done();
