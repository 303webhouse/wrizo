// TRUST, S7a, THE SWITCH'S TWO ROUTES, ON A REAL POSTGRES (Fable, Dec 14, 3:39 pm: "build S7a ... each OFF"; Q12). apps/server/src/totalsOutRoutes.ts:
//   GET  /api/totals-out          { out: boolean }       her own account's switch
//   POST /api/totals-out { out }  { out: boolean }       turns it on or off; the first "on" time is kept (a second "on" does not move it); 400 unless `out` is a boolean
// Both are for the signed-in writer's own row only and change nothing else on it. OFF as shipped (TOTALS_OUT_ON): the router has no route at all until the turn-on.
// Red first. SAFETY: refuses to run unless DATABASE_URL names a database on THIS machine (totals-out-route-pg-ci.mjs makes a throwaway one on a hosted runner).
//   DATABASE_URL=postgres://<a role that may create roles>:<password>@127.0.0.1:5432/<empty db> node apps/server/scripts/totals-out-route-pg.mjs
import fs from 'node:fs';
import path from 'node:path';
import { loadServer, swap, SERVER } from './tutor-eval/load-server.mjs';

let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const done = () => { console.log(`\nTOTALS-OUT-ROUTE-PG VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`); process.exit(fails ? 1 : 0); };

const url = process.env.DATABASE_URL || '';
let host = '';
try { host = new URL(url).hostname; } catch { /* not a URL */ }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) { console.error('TOTALS-OUT-ROUTE-PG: refused. DATABASE_URL must name a database on this machine.'); process.exit(2); }
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-check-secret';
process.env.NODE_ENV = 'test';

const FILES = ['env.ts', 'db.ts', 'migrate.ts', 'asyncHandler.ts', 'totalsOutRoutes.ts'];
const s = loadServer({ files: FILES });
const { pool } = s.load('db.ts');
const read = (f) => { try { return fs.readFileSync(path.join(SERVER, 'src', f), 'utf8').split('\r\n').join('\n'); } catch { return ''; } };
const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const made = [];

// one request, answered by the router's own handler: the loader's shims stand in for sign-in and the limiter, so the handler is the code under test
const find = (router, method) => { for (const layer of router.stack) if (layer.route && layer.route.path === '/totals-out' && layer.route.methods[method]) { const st = layer.route.stack; return st[st.length - 1].handle; } return null; };
async function call(handler, body, userId) {
  const req = { body, session: { userId } };
  const res = { statusCode: 200, body: undefined, headers: {}, ended: false };
  let finish; const fin = new Promise((r) => { finish = r; });
  res.status = (c) => { res.statusCode = c; return res; };
  res.setHeader = (k, v) => { res.headers[k] = v; return res; };
  res.json = (b) => { res.body = b; finish(); return res; };
  res.end = () => { res.ended = true; finish(); return res; };
  let thrown = null;
  handler(req, res, (e) => { if (e) thrown = String((e && e.message) || e).slice(0, 200); finish(); });
  let t; await Promise.race([fin, new Promise((r) => { t = setTimeout(r, 6000); })]); clearTimeout(t);
  return { status: res.statusCode, body: res.body, headers: res.headers, thrown };
}

try {
  await s.load('migrate.ts').runMigrations();
  const mod = s.has('totalsOutRoutes.ts') ? s.load('totalsOutRoutes.ts') : null;
  ok('T0 the routes exist (apps/server/src/totalsOutRoutes.ts)', !!mod, 'no such file yet');
  if (!mod) { await pool.end().catch(() => {}); s.cleanup(); done(); }
  const mk = async (tag) => { const r = await pool.query(`insert into users (email, pass_hash, name) values ($1, 'x', $2) returning id`, [`out-${tag}-${Date.now()}@check.invalid`, tag]); made.push(r.rows[0].id); return r.rows[0].id; };
  const col = async (id) => (await pool.query('select totals_out_at as t from users where id = $1', [id])).rows[0].t;

  // ---- OFF as shipped ----
  const shipped = mod.totalsOutRouter();
  const src = strip(read('totalsOutRoutes.ts'));
  const idx = strip(read('index.ts'));
  // PARKED (Dec 15: Nick's yes to the three Settings rows, 2:03 pm; Fable, 2:05 pm: they go on in the notice's own train), the old line verbatim:
  //   ok('T1 as shipped it is OFF: the constant is false, the router has no route, and index.ts mounts it without a switch of its own', /export const TOTALS_OUT_ON = false\b/.test(src) && shipped.stack.length === 0 && /app\.use\('\/api', totalsOutRouter\(\)\)/.test(idx), { routes: shipped.stack.length });
  // SUCCESSOR:
  ok('T1 as shipped it is ON (the turn-on): the constant is true, the router built with no options has its routes, and index.ts mounts it without a switch of its own', /export const TOTALS_OUT_ON = true\b/.test(src) && shipped.stack.length > 0 && /app\.use\('\/api', totalsOutRouter\(\)\)/.test(idx), { routes: shipped.stack.length });

  const router = mod.totalsOutRouter({ on: true });
  const get = find(router, 'get'), post = find(router, 'post');
  ok('T2 turned on, it has the two routes: GET and POST /totals-out', !!get && !!post, { get: !!get, post: !!post });
  if (!get || !post) { await pool.end().catch(() => {}); s.cleanup(); done(); }

  const a = await mk('a'), b = await mk('b');
  const g0 = await call(get, undefined, a);
  ok('T3 a new account reads "not out", and the answer is never cached', g0.status === 200 && J(g0.body) === J({ out: false }) && /no-store/.test(g0.headers['Cache-Control'] || ''), g0);

  const before = (await pool.query(`select row_to_json(u)::jsonb - 'totals_out_at' as r from users u where id = $1`, [a])).rows[0].r;
  const on1 = await call(post, { out: true }, a);
  const t1 = await col(a);
  await new Promise((r) => setTimeout(r, 50));
  const on2 = await call(post, { out: true }, a);
  const t2 = await col(a);
  ok('T4 turning it on sets her account and says so; turning it on again keeps the first time', on1.status === 200 && J(on1.body) === J({ out: true }) && on2.status === 200 && t1 !== null && t2 !== null && new Date(t1).getTime() === new Date(t2).getTime(), { on1, t1, t2 });
  const g1 = await call(get, undefined, a);
  const after = (await pool.query(`select row_to_json(u)::jsonb - 'totals_out_at' as r from users u where id = $1`, [a])).rows[0].r;
  ok('T5 she reads "out" afterwards, and nothing else on her account changed', J(g1.body) === J({ out: true }) && J(before) === J(after), { g1: g1.body });
  const bOut = await col(b);
  ok('T6 another account is not touched by it', bOut === null, bOut);

  const off = await call(post, { out: false }, a);
  ok('T7 turning it off clears it', off.status === 200 && J(off.body) === J({ out: false }) && (await col(a)) === null, off);

  const badBodies = [undefined, {}, { out: 'yes' }, { out: 1 }, { out: null }, { out: [true] }];
  const bad = [];
  for (const bd of badBodies) { const r = await call(post, bd, b); bad.push(r.status); }
  ok('T8 anything but a true or false is refused with 400, and her account is left as it was', bad.every((x) => x === 400) && (await col(b)) === null, bad);

  ok('T9 the write is limited for each account (20 a minute) and both routes need her to be signed in', /rateLimit\(\s*opts\.perMinute \?\? 20\s*,\s*60_?000/.test(src) && (src.match(/requireAuth/g) || []).length >= 3, src.length);

  // ---- mutants ----
  const mutant = async (name, anchor, to, scenario) => {
    let m;
    try { m = loadServer({ files: FILES.filter((f) => f !== 'migrate.ts'), mutate: { 'totalsOutRoutes.ts': swap(anchor, to) } }); } catch (e) { ok(name, false, 'the anchor was not found: ' + anchor.slice(0, 70)); return; }
    let caught = false;
    try { const r = m.load('totalsOutRoutes.ts').totalsOutRouter({ on: true }); caught = (await scenario(find(r, 'get'), find(r, 'post'))) === true; } catch (e) { caught = true; } finally { try { await m.load('db.ts').pool.end(); } catch { /* ended */ } m.cleanup(); await pool.query('update users set totals_out_at = null where id = any($1)', [made]); }
    ok(name, caught, 'the mutant was not caught');
  };
  await mutant('M1 (mutant) the update has no "her row" in it: every account is set, T6 turns red', 'where id = $1 returning', 'where $1::uuid is not null returning', async (g, p) => { await call(p, { out: true }, a); return (await col(b)) !== null; });
  await mutant('M2 (mutant) any body accepted: T8 turns red', "if (typeof out !== 'boolean') { res.status(400).end(); return; }", '', async (g, p) => (await call(p, { out: 'yes' }, b)).status !== 400);
  await mutant('M3 (mutant) "on" again moves the first time: T4 turns red', 'coalesce(totals_out_at, now())', 'now()', async (g, p) => { await call(p, { out: true }, a); const x = await col(a); await new Promise((r) => setTimeout(r, 60)); await call(p, { out: true }, a); return new Date(x).getTime() === new Date(await col(a)).getTime() ? false : true; });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
} finally {
  try { if (made.length) await pool.query('delete from users where id = any($1)', [made]); } catch { /* a throwaway database */ }
  await pool.end().catch(() => {});
  s.cleanup();
}
done();
