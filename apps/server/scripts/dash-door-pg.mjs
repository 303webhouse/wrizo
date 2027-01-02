// TRUST, THE DASHBOARD'S DOOR, STAGE F, ON A REAL POSTGRES AND OVER REAL HTTP (Nick picked B, Dec 15, 2:10 pm; Fable cleared the plan to build OFF, 2:33 pm; notice sentence 5: "Each time the owner opens the dashboard of totals, we record who, when and which screen.").
//   dashDoor.ts: under /api/owner. Only the owner's account, then a six-digit phone code, then for half an hour: the screens' numbers, each read only AFTER its line is committed to dash.opened, as dash_read in a read-only transaction; and the account lookup's one question, when that is on too.
//   OFF as shipped (DASH_DOOR_ON), and no routes at all unless both OWNER_ACCOUNT_ID and OWNER_CODE_SECRET are set.
// Red first. SAFETY: refuses to run unless DATABASE_URL names a database on THIS machine (dash-door-pg-ci.mjs makes a throwaway one on a hosted runner).
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { loadServer, svRequire, SERVER } from './tutor-eval/load-server.mjs';

let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const done = () => { console.log(`\nDASH-DOOR-PG VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}`); process.exit(fails ? 1 : 0); };

const url = process.env.DATABASE_URL || '';
let host = '';
try { host = new URL(url).hostname; } catch { /* not a URL */ }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) { console.error('DASH-DOOR-PG: refused. DATABASE_URL must name a database on this machine.'); process.exit(2); }
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-check-secret';
process.env.NODE_ENV = 'test';
delete process.env.OWNER_ACCOUNT_ID; delete process.env.OWNER_CODE_SECRET;

const read = (f) => { try { return fs.readFileSync(path.join(SERVER, 'src', f), 'utf8').split('\r\n').join('\n'); } catch { return ''; } };
const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const WANT = ['env.ts', 'db.ts', 'migrate.ts', 'alphaDoors.ts', 'asyncHandler.ts', 'rateLimit.ts', 'dashWall.ts', 'dashFloor.ts', 'dashRead.ts', 'dashCopies.ts', 'dashOpened.ts', 'accountLookup.ts', 'dashDoor.ts'];
const s = loadServer({ files: WANT.filter((f) => read(f) !== '') });
const { pool } = s.load('db.ts');
const express = svRequire('express');
let server = null;
const made = [];

try {
  await s.load('migrate.ts').runMigrations();
  await s.load('dashWall.ts').buildDashWall(pool);
  const door = s.has('dashDoor.ts') ? s.load('dashDoor.ts') : null;
  ok('D0 the door exists (apps/server/src/dashDoor.ts)', !!door, 'no such file yet');
  if (!door) { await pool.end().catch(() => {}); s.cleanup(); done(); }

  // the published test values for this kind of code (RFC 6238, SHA-1, secret "12345678901234567890"), cut to six digits
  const RFC = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';
  const vec = [[59, '287082'], [1111111109, '081804'], [1111111111, '050471'], [1234567890, '005924'], [2000000000, '279037']].map(([t, want]) => door.codeAt(RFC, Math.floor(t / 30)) === want);
  ok('D1 the code is the standard one: the five published test times give the published numbers', vec.every(Boolean), vec);

  const owner = '00000000-0000-4000-8000-000000000001', other = '00000000-0000-4000-8000-000000000002';
  const settings = { ownerId: owner, secret: RFC };
  const idx = strip(read('index.ts'));
  const routes = (r) => r.stack.filter((l) => l.route).length;
  const offs = [routes(door.dashDoorRouter({ pool })), routes(door.dashDoorRouter({ pool, ...settings })), routes(door.dashDoorRouter({ pool, on: true })), routes(door.dashDoorRouter({ pool, on: true, ownerId: owner })), routes(door.dashDoorRouter({ pool, on: true, secret: RFC })), routes(door.dashDoorRouter({ pool, on: true, ownerId: owner, secret: 'short' }))];
  // PARKED (Dec 30: the dashboard goes live, Nick 4:49 pm), the old line verbatim:
  //   ok('D2 as shipped it is OFF: the constant is false; and even on, it has no route at all without both settings, or with a secret too short to be one', door.DASH_DOOR_ON === false && offs.every((n) => n === 0), offs);
  // PARKED (Fable, Jan 1, 2027: Nick's yes to sentence 13; the lookup is a third route), the old line verbatim:
  //   ok('D2 as shipped it is ON (the turn-on): with both settings it has its two routes; switched off, without both settings, or with a secret too short to be one, it has none', door.DASH_DOOR_ON === true && offs[1] === 2 && offs.filter((n) => n === 0).length === 5 && routes(door.dashDoorRouter({ pool, ...settings, on: false })) === 0, offs);
  // SUCCESSOR:
  ok('D2 as shipped it is ON (the turn-on): with both settings it has its three routes, the lookup among them; switched off, without both settings, or with a secret too short to be one, it has none', door.DASH_DOOR_ON === true && offs[1] === 3 && offs.filter((n) => n === 0).length === 5 && routes(door.dashDoorRouter({ pool, ...settings, on: false })) === 0, offs);
  ok('D3 index.ts mounts it after the sessions and with no switch of its own', idx.indexOf("app.use('/api/owner', dashDoorRouter(") > idx.indexOf('app.use(sessionMiddleware)') && idx.indexOf("app.use('/api/owner', dashDoorRouter(") > 0, 0);

  // a real server: a stand-in session store keyed by a test header, a clock we move, and the same "Not found" the app gives an unknown /api path
  let clock = Date.UTC(2026, 11, 20, 12, 0, 0);
  const sessions = { nobody: {}, other: { userId: other }, owner: { userId: owner } };
  const start = async (extra) => {
    const app = express();
    app.use(express.json());
    app.use((req, _res, next) => { req.session = sessions[req.get('x-test-who') || 'nobody']; next(); });
    app.use('/api/owner', door.dashDoorRouter({ pool, on: true, ...settings, now: () => clock, ...extra }));
    app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
    const srv = http.createServer(app);
    await new Promise((r) => srv.listen(0, '127.0.0.1', r));
    return srv;
  };
  server = await start({ lookupOn: true });
  const hit = async (who, method, p, body) => {
    const r = await fetch(`http://127.0.0.1:${server.address().port}/api/owner${p}`, { method, headers: { 'x-test-who': who, 'content-type': 'application/json', connection: 'close' }, body: body === undefined ? undefined : J(body) });
    const t = await r.text();
    return { status: r.status, body: t ? JSON.parse(t) : null, headers: r.headers, text: t };
  };
  const lines = async () => (await pool.query('select who, screen from dash.opened order by at')).rows;
  const code = (back = 0) => door.codeAt(RFC, Math.floor(clock / 30000) - back);
  const SCREENS = ['this_week', 'coming_back', 'writing', 'doors', 'first_steps', 'upkeep', 'support'];

  const gone = [];
  for (const who of ['nobody', 'other']) {
    for (const [m, p, b] of [['POST', '/code', { code: code() }], ['GET', '/screen/this_week'], ['GET', '/screen/support'], ['POST', '/lookup', { email: 'a@check.invalid' }]]) gone.push(await hit(who, m, p, b));
  }
  ok('D4 to nobody and to any other account every one of its addresses is a page that does not exist, a right code included, and nothing is recorded', gone.every((r) => r.status === 404 && J(r.body) === J({ error: 'Not found' })) && (await lines()).length === 0 && !sessions.other.ownerDoorAt, gone.map((r) => r.status));

  const shut = [];
  for (const sc of SCREENS) shut.push(await hit('owner', 'GET', `/screen/${sc}`));
  shut.push(await hit('owner', 'POST', '/lookup', { email: 'a@check.invalid' }));
  ok('D5 the owner without the code gets "code" and nothing else, on every screen and on the lookup; nothing is recorded', shut.every((r) => r.status === 401 && J(r.body) === J({ error: 'code' })) && (await lines()).length === 0, shut.map((r) => [r.status, r.body]));

  const wrong = await hit('owner', 'POST', '/code', { code: code() === '000000' ? '111111' : '000000' });
  const old = await hit('owner', 'POST', '/code', { code: code(3) });
  const odd = await hit('owner', 'POST', '/code', { code: 123456 });
  ok('D6 a wrong code, a code from a minute and a half ago and a code that is not six digits of text are refused', [wrong, old, odd].every((r) => r.status === 401 && J(r.body) === J({ error: 'wrong' })) && !sessions.owner.ownerDoorAt, [wrong.status, old.status, odd.status]);
  const right = await hit('owner', 'POST', '/code', { code: code() });
  const signIn = await lines();
  ok('D7 the right code opens the door (204), and that is the first line in the record: owner, sign_in', right.status === 204 && J(signIn) === J([{ who: 'owner', screen: 'sign_in' }]), { status: right.status, signIn });
  sessions.owner2 = { userId: owner };
  const twice = await hit('owner2', 'POST', '/code', { code: code() });
  ok('D8 a code works once: the same six digits again, from another session of the owner, are refused', twice.status === 401 && !sessions.owner2.ownerDoorAt, twice.status);

  await pool.query(`insert into dash.totals (span, starts, measure, value, of_group) values ('week', '2026-12-07', 'accounts_open', 30, 30), ('week', '2026-12-07', 'accounts_joined', null, 30)`);
  await pool.query(`insert into dash.copies (made_on, bytes) values ('2026-12-19', 11000000)`);
  const before = (await lines()).length;
  const week = await hit('owner', 'GET', '/screen/this_week');
  const after = await lines();
  ok('D9 a screen answers with its stored numbers, and its line is in the record', week.status === 200 && week.body.weekStart === '2026-12-07' && week.body.accounts.open.text === '30' && week.body.joined.thisWeek.text === 'under 5' && after.length === before + 1 && J(after[after.length - 1]) === J({ who: 'owner', screen: 'this_week' }), { status: week.status, body: week.text.slice(0, 300) });
  const all = {};
  for (const sc of SCREENS) all[sc] = await hit('owner', 'GET', `/screen/${sc}`);
  ok('D10 every screen answers, each with its own line in the record; upkeep carries the copy tile; support carries the record itself, newest first', SCREENS.every((sc) => all[sc].status === 200) && J((await lines()).slice(before + 1).map((r) => r.screen)) === J(SCREENS) && all.upkeep.body.copies.text === 'Made 2026-12-19, not yet seen' && all.support.body.opened[0].screen === 'support' && J(Object.keys(all.support.body.opened[0]).sort()) === J(['at', 'screen', 'who']), Object.fromEntries(SCREENS.map((sc) => [sc, all[sc].status])));
  ok('D11 no answer is kept by a browser or listed by a search engine', SCREENS.every((sc) => all[sc].headers.get('cache-control') === 'no-store' && all[sc].headers.get('x-robots-tag') === 'noindex'), 0);
  const n1 = (await lines()).length;
  const unknown = [await hit('owner', 'GET', '/screen/users'), await hit('owner', 'GET', '/screen/sign_in'), await hit('owner', 'DELETE', '/screen/this_week'), await hit('owner', 'POST', '/screen/this_week', {}), await hit('owner', 'GET', '/export')];
  ok('D12 there is nothing else behind the door: a screen that is not one, another method and an export are "Not found", and record nothing', unknown.every((r) => r.status === 404) && (await lines()).length === n1, unknown.map((r) => r.status));

  // ---- the reading is the read role's, and nothing is read without the record ----
  await pool.query('revoke select on dash.totals from dash_read');
  const noRead = await hit('owner', 'GET', '/screen/this_week');
  await pool.query('grant select on dash.totals to dash_read');
  ok('D13 the numbers are read as dash_read and as nobody stronger: take that role\'s right away and there are no numbers', noRead.status === 503 && J(noRead.body) === J({ error: 'unavailable' }), { status: noRead.status, body: noRead.text.slice(0, 200) });
  await pool.query('revoke insert on dash.opened from dash_note');
  const noLine = [await hit('owner', 'GET', '/screen/this_week'), await hit('owner', 'GET', '/screen/upkeep'), await hit('owner', 'GET', '/screen/support')];
  await pool.query('grant insert on dash.opened to dash_note');
  ok('D14 if the line cannot be written, no number comes back', noLine.every((r) => r.status === 503 && J(r.body) === J({ error: 'unavailable' })), noLine.map((r) => [r.status, r.text.slice(0, 120)]));
  const src = strip(read('dashDoor.ts'));
  ok('D15 the reading transaction is marked read only', /begin transaction read only/i.test(src) && /set local role dash_read/.test(src), 0);

  // ---- the lookup's one question ----
  const email = `door-${Date.now()}@check.invalid`;
  made.push((await pool.query(`insert into users (email, pass_hash, name, created_at) values ($1, 'x', 'NAME', '2026-12-03T10:00:00Z') returning id`, [email])).rows[0].id);
  const n2 = (await lines()).length;
  const found = await hit('owner', 'POST', '/lookup', { email });
  const none = await hit('owner', 'POST', '/lookup', { email: 'nobody@check.invalid' });
  const bad = [await hit('owner', 'POST', '/lookup', {}), await hit('owner', 'POST', '/lookup', { email: 7 }), await hit('owner', 'POST', '/lookup', { email: 'x'.repeat(400) })];
  ok('D16 the lookup, when it is on too: the five facts for the whole address, "none" for another, and each asking is one line in the record', found.status === 200 && J(found.body) === J({ kind: 'found', madeOn: '2026-12-03', alpha: 'not invited', leftOut: false, state: 'open', lastSignedInOn: null }) && J(none.body) === J({ kind: 'none' }) && (await lines()).length === n2 + 2, { found: found.text, none: none.text });
  ok('D17 nothing that is not one address is asked: empty, a number and a very long text are refused', bad.every((r) => r.status === 400), bad.map((r) => r.status));
  // ---- it says how long it stays open (NOMAD's ask, Fable Dec 16, 10:36 am: the owner's page clears itself at the half hour) ----
  const left = (r) => r.headers.get('x-owner-door-left');
  const atOnce = { code: left(right), screens: SCREENS.map((sc) => left(all[sc])) };
  clock += 600500;
  const weekLater = await hit('owner', 'GET', '/screen/this_week');
  const foundLater = await hit('owner', 'POST', '/lookup', { email });
  const later = { screen: [weekLater.status, left(weekLater)], lookup: [foundLater.status, left(foundLater)] };
  ok('D22 the code\'s 204 and every 200 say the whole seconds left: 1800 at once, 1199 after ten minutes and half a second, and asking does not lengthen it', atOnce.code === '1800' && atOnce.screens.every((v) => v === '1800') && J(later) === J({ screen: [200, '1199'], lookup: [200, '1199'] }), { ...atOnce, ...later });
  await new Promise((r) => server.close(r));
  server = await start({ lookupOn: false });   // (the lookup's own switch, off by hand: it is on as shipped since Jan 1)
  clock += 60000;
  await hit('owner', 'POST', '/code', { code: code() });
  const lookOff = await hit('owner', 'POST', '/lookup', { email });
  ok('D18 with the lookup\'s own switch off, that address does not exist even for the owner', lookOff.status === 404, lookOff.status);

  // ---- half an hour, and five tries ----
  clock += 29 * 60000;
  const at29 = await hit('owner', 'GET', '/screen/this_week');
  clock += 2 * 60000;
  const at31 = await hit('owner', 'GET', '/screen/this_week');
  ok('D19 the door stays open half an hour and not longer: open at 29 minutes, "code" at 31', at29.status === 200 && at31.status === 401 && J(at31.body) === J({ error: 'code' }), [at29.status, at31.status]);
  const tries = [];
  for (let i = 0; i < 5; i += 1) tries.push((await hit('owner', 'POST', '/code', { code: 'nope!!' })).status);
  const locked = await hit('owner', 'POST', '/code', { code: code() });
  clock += 14 * 60000;
  const still = await hit('owner', 'POST', '/code', { code: code() });
  clock += 2 * 60000;
  const again = await hit('owner', 'POST', '/code', { code: code() });
  ok('D20 five wrong codes lock the door for 15 minutes, even against the right one; after that the right one opens it', J(tries) === J([401, 401, 401, 401, 401]) && locked.status === 429 && still.status === 429 && again.status === 204, { tries, locked: locked.status, still: still.status, again: again.status });

  const refused = [...gone, ...shut, wrong, old, odd, twice, ...unknown, noRead, ...noLine, ...bad, lookOff, at31, locked, still];
  ok('D23 nothing else says it: no refusal, no "Not found" and no "unavailable" carries the header, and the last minute says 60 or less', refused.every((r) => r.headers.get('x-owner-door-left') === null) && at29.headers.get('x-owner-door-left') === '60', { said: refused.map((r) => r.headers.get('x-owner-door-left')).filter((v) => v !== null), at29: at29.headers.get('x-owner-door-left') });

  const everything = [...gone, ...shut, wrong, old, odd, right, twice, week, ...Object.values(all), ...unknown, noRead, ...noLine, found, none, ...bad, lookOff, at31, locked].map((r) => r.text).join('\n');
  ok('D21 the secret is in no answer it has given', !everything.includes(RFC), 0);
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
} finally {
  try { if (server) await new Promise((r) => server.close(r)); } catch { /* closed */ }
  try { if (made.length) await pool.query('delete from users where id = any($1)', [made]); } catch { /* a throwaway database */ }
  await pool.end().catch(() => {});
  s.cleanup();
}
done();
