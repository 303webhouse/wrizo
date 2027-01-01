// TRUST, S5 FIRST STEPS, THE ROUTE, ON A REAL POSTGRES (Fable, Dec 14, 5:40 am: "an open route with the existing per-address limit in memory and a daily cap of 10,000 a step ... The route and the app's call stay OFF behind a constant until the turn-on ... no cookie on any answer; no id, address or time of day in the table; nothing sent from a signed-in account; under 5 stored empty").
// POST /api/first-step {step} adds one to today's total for started, reached or theme. It reads no cookie, sets none, stores nothing of who sent it, and answers 204 with no body whether the day's cap has stopped the count or not.
// Real here: the route's own file (firstStepsRoutes.ts), the real rate limiter (rateLimit.ts), the boot migration and the wall, served by express on this machine. Red first.
// SAFETY: refuses to run unless DATABASE_URL names a database on THIS machine (first-steps-route-pg-ci.mjs makes a throwaway one on a hosted runner).
//   DATABASE_URL=postgres://<a role that may create roles>:<password>@127.0.0.1:5432/<empty db> node apps/server/scripts/first-steps-route-pg.mjs
import fs from 'node:fs';
import path from 'node:path';
import { loadServer, svRequire, swap, SERVER, SERVER_SRC } from './tutor-eval/load-server.mjs';

let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 600)}`}`); };
const done = () => { console.log(`\nFIRST-STEPS-ROUTE-PG VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`); process.exit(fails ? 1 : 0); };

const url = process.env.DATABASE_URL || '';
let host = '';
try { host = new URL(url).hostname; } catch { /* not a URL */ }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) { console.error('FIRST-STEPS-ROUTE-PG: refused. DATABASE_URL must name a database on this machine.'); process.exit(2); }
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-check-secret';
process.env.NODE_ENV = 'test';

const FILES = ['env.ts', 'db.ts', 'migrate.ts', 'asyncHandler.ts', 'alphaDoors.ts', 'dashWall.ts', 'firstStepsRoutes.ts'];
const read = (f) => { try { return fs.readFileSync(path.join(SERVER, 'src', f), 'utf8').split('\r\n').join('\n'); } catch { return ''; } };
const ts = svRequire('typescript');
const express = svRequire('express');
let servers = [];

// the real rate limiter over loadServer's stand-in
const realLimiter = (s) => fs.writeFileSync(path.join(s.tmp, 'rateLimit.js'), ts.transpileModule(fs.readFileSync(path.join(SERVER_SRC, 'rateLimit.ts'), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText);
const serve = async (s, opts) => {
  realLimiter(s);
  const mod = s.load('firstStepsRoutes.ts');
  const app = express();
  app.set('trust proxy', 1);
  // as the real app does: the small JSON reader first, then the route; a session middleware is NOT put in front here, and one that set a cookie would show in the answer
  app.use(express.json({ limit: '10kb' }));
  app.use('/api', mod.firstStepsRouter(opts));
  const srv = await new Promise((resolve) => { const x = app.listen(0, '127.0.0.1', () => resolve(x)); });
  servers.push(srv);
  const base = `http://127.0.0.1:${srv.address().port}/api/first-step`;
  const post = async (body, headers = {}, from) => {
    const r = await fetch(base, { method: 'POST', headers: { 'content-type': 'application/json', ...(from ? { 'x-forwarded-for': from } : {}), ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });
    return { status: r.status, text: await r.text(), setCookie: r.headers.get('set-cookie'), headers: Object.fromEntries(r.headers) };
  };
  return { mod, post, get: () => fetch(base).then((r) => r.status) };
};

const s = loadServer({ files: FILES });
const { pool } = s.load('db.ts');
try {
  await s.load('migrate.ts').runMigrations();
  await s.load('dashWall.ts').buildDashWall(pool);
  const rows = async () => (await pool.query(`select day::text as day, step, n::int as n from first_steps_daily order by step`)).rows;
  const clear = () => pool.query('delete from first_steps_daily');
  const today = (await pool.query(`select (now() at time zone 'utc')::date::text as d`)).rows[0].d;
  await clear();

  const SRC = read('firstStepsRoutes.ts');
  const INDEX = read('index.ts');
  const bare = SRC.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

  // ---- as shipped: OFF ----
  const off = await serve(s, undefined);
  const a = await off.post({ step: 'started' });
  // PARKED (Dec 30: the dashboard goes live, Nick 4:49 pm), the old line verbatim:
  //   ok('S1 as shipped the switch is OFF: the route answers 404 and writes nothing', /export const FIRST_STEPS_ON = false\b/.test(SRC) && a.status === 404 && (await rows()).length === 0, { status: a.status, rows: await rows() });
  ok('S1 as shipped the switch is ON (the turn-on): the route the server builds with no options takes a step and adds one', /export const FIRST_STEPS_ON = true\b/.test(SRC) && a.status === 204 && (await rows()).length === 1, { status: a.status, rows: await rows() });
  await pool.query('delete from first_steps_daily');

  // ---- switched on for the check ----
  const on = await serve(s, { on: true, perAddress: 100, cap: 10000 });
  const b = await on.post({ step: 'started' });
  const afterB = await rows();
  ok('S2 on: one POST answers 204 with no body and no cookie, and adds one to today\'s total for that step (UTC day)', b.status === 204 && b.text === '' && b.setCookie === null && J(afterB) === J([{ day: today, step: 'started', n: 1 }]), { b: { status: b.status, text: b.text, cookie: b.setCookie }, afterB });
  await on.post({ step: 'started' }); await on.post({ step: 'reached' }); await on.post({ step: 'theme' });
  const afterThree = await rows();
  ok('S3 the three steps each keep their own total (started 2, reached 1, theme 1), one row a day a step', J(afterThree.map((r) => [r.step, r.n])) === J([['reached', 1], ['started', 2], ['theme', 1]]), afterThree);
  await clear();

  const bad = [await on.post({ step: 'fourth' }), await on.post({}), await on.post({ step: 7 }), await on.post('not json'), await on.post({ step: 'started', id: 'someone' })];
  const got = await rows();
  ok('S4 a fourth word, no word, a number and broken JSON are refused 400 and write nothing; an extra field is ignored, never kept', bad.slice(0, 4).every((r) => r.status === 400) && bad[4].status === 204 && J(got) === J([{ day: today, step: 'started', n: 1 }]), { statuses: bad.map((r) => r.status), got });
  await clear();

  const withCookie = await on.post({ step: 'started' }, { cookie: 'connect.sid=s%3Asomeone.signed' });
  const getStatus = await on.get();
  ok('S5 a signed-in cookie sent along is not read and none is set; a GET finds nothing', withCookie.status === 204 && withCookie.setCookie === null && getStatus === 404, { status: withCookie.status, cookie: withCookie.setCookie, getStatus });
  await clear();

  // ---- the daily cap ----
  const capped = await serve(s, { on: true, perAddress: 100, cap: 3 });
  const five = []; for (let i = 0; i < 5; i += 1) five.push((await capped.post({ step: 'theme' })).status);
  ok('S6 the daily cap: a step stops counting at the cap and still answers 204 (nobody is told); the total stays at the cap', J(five) === J([204, 204, 204, 204, 204]) && J(await rows()) === J([{ day: today, step: 'theme', n: 3 }]), { five, rows: await rows() });
  await clear();

  // ---- the per-address limit, in memory ----
  const limited = await serve(s, { on: true, perAddress: 2, cap: 10000 });
  const fromA = []; for (let i = 0; i < 3; i += 1) fromA.push((await limited.post({ step: 'started' }, {}, '203.0.113.7')).status);
  const fromB = (await limited.post({ step: 'started' }, {}, '203.0.113.8')).status;
  ok('S7 one address gets two a minute (the third is 429 with a Retry-After); another address is not held up; the refused one counted nothing', J(fromA) === J([204, 204, 429]) && fromB === 204 && J(await rows()) === J([{ day: today, step: 'started', n: 3 }]), { fromA, fromB, rows: await rows() });
  await clear();

  // ---- what the route's own file may touch ----
  ok('S8 the route reads no session, cookie, user or address of its own, and the table it writes is first_steps_daily alone',
    SRC.length > 0 && !/req\.session|\.cookies?\b|req\.get\(|req\.headers|req\.ip|remoteAddress|user_id|userId|res\.cookie|set-cookie/i.test(bare) && /first_steps_daily/.test(bare) && !/insert into (?!first_steps_daily)|update (?!set\b|first_steps_daily)/i.test(bare), bare.length);
  const order = (name) => INDEX.indexOf(name);
  // PARKED (Dec 30: the dashboard goes live, Nick 4:49 pm), the old line verbatim:
  //   ok('S9 it is mounted in index.ts BEFORE the session middleware (so no session can touch the answer), and the app keeps the switch OFF',
  //     order('firstStepsRouter') > 0 && order('app.use(sessionMiddleware)') > 0 && order("app.use('/api', firstStepsRouter") > 0 && order("app.use('/api', firstStepsRouter") < order('app.use(sessionMiddleware)') && /export const FIRST_STEPS_ON = false\b/.test(SRC), { at: order("app.use('/api', firstStepsRouter"), session: order('app.use(sessionMiddleware)') });
  ok('S9 it is mounted in index.ts BEFORE the session middleware (so no session can touch the answer), and the app keeps the switch ON',
    order('firstStepsRouter') > 0 && order('app.use(sessionMiddleware)') > 0 && order("app.use('/api', firstStepsRouter") > 0 && order("app.use('/api', firstStepsRouter") < order('app.use(sessionMiddleware)') && /export const FIRST_STEPS_ON = true\b/.test(SRC), { at: order("app.use('/api', firstStepsRouter"), session: order('app.use(sessionMiddleware)') });

  // ---- mutants ----
  const mutant = async (name, anchor, to, scenario) => {
    let m;
    try { m = loadServer({ files: FILES, mutate: { 'firstStepsRoutes.ts': swap(anchor, to) } }); } catch (e) { ok(name, false, 'the anchor was not found: ' + anchor.slice(0, 70)); return; }
    let caught = false;
    try { await clear(); caught = (await scenario(m)) === true; } catch (e) { caught = true; } finally { m.cleanup(); await clear(); }
    ok(name, caught, 'the mutant was not caught');
  };
  await mutant('M1 (mutant) the cap taken out: the total runs past it, S6 turns red', 'where first_steps_daily.n < $2', 'where true', async (m) => {
    const x = await serve(m, { on: true, perAddress: 100, cap: 3 }); for (let i = 0; i < 5; i += 1) await x.post({ step: 'theme' });
    return (await rows())[0].n !== 3;
  });
  await mutant('M2 (mutant) a cookie set on the answer: S2 turns red', "res.status(204).end();", "res.cookie('seen', '1'); res.status(204).end();", async (m) => (await (await serve(m, { on: true, perAddress: 100, cap: 10000 })).post({ step: 'started' })).setCookie !== null);
  await mutant('M3 (mutant) any word accepted: S4 turns red', "const STEPS = ['started', 'reached', 'theme']", "const STEPS = null", async (m) => (await (await serve(m, { on: true, perAddress: 100, cap: 10000 })).post({ step: 'fourth' })).status !== 400);
  await mutant('M4 (mutant) the limit not applied: a third from one address still counts, S7 turns red', 'rateLimit(opts.perAddress', '((a, b) => (_q, _r, n) => n())(opts.perAddress', async (m) => {
    const x = await serve(m, { on: true, perAddress: 2, cap: 10000 }); const r = []; for (let i = 0; i < 3; i += 1) r.push((await x.post({ step: 'started' }, {}, '203.0.113.9')).status);
    return r[2] !== 429;
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
} finally {
  for (const srv of servers) await new Promise((r) => srv.close(r));
  await pool.end().catch(() => {});
  s.cleanup();
}
done();
