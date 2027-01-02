// TRUST: THE SIGNER, THIRD SLICE, "ACCOUNT DELETED", on a real Postgres (identity draft 1 §3b, signed by Nick Nov 4, outbox and all; the ten-line plan of Dec 30, line 7: it ships with the sign-in, not after).
// The server's own purge and sender are run here; Read is stood in by a function that records what it is sent. Keys, secrets and writers are made for this run.
//   E0  the events exist (apps/server/src/signerEvents.ts)
//   E1  with no signer settings nothing is queued, and the purge is as it was
//   E2  the purge queues one event a client, in the same step as the removal, holding no account id and no email
//   E3  an account still inside its 14 days queues nothing
//   E4  if the event cannot be written the account is not removed, and is tried again
//   E5  what Read is sent: exactly four fields, signed with the published key over "<t>.<body>"; a 200 ends it
//   E6  anything else is tried again after 1, 2, 4 minutes and so on, an hour at most, the same id each time
//   E7  after 72 hours it is given up, kept, said once in the log and not sent again
//   E8  a redirect is not followed
//   E9  nothing secret is written to the log
//   E10 the server's daily purge queues through it, and the sender is started
//   E11 at her press, Read is told the account is closing, once a client; delivered, it is remembered and not sent again
//   E12 brought back by the restore script's own function, Read is told it is open again, and nothing is left
//   E13 the newest word wins: back before anything was sent, only "reopened" goes; on day 14 "deleted" takes the place of "closing"; nothing takes the place of "deleted"
//   E14 a word replaced while the older one is on the wire is not lost
//   M3 (mutant) "deleted" can be written over: E13 turns red
//   M1-M2 (mutants) "any answer is delivered" and "a failed write is passed over" each turn a check red
//
// SAFETY: it refuses to run unless DATABASE_URL names a database on THIS machine (signer-events-pg-ci.mjs makes a throwaway one on a hosted runner).
import { createPublicKey, generateKeyPairSync, randomBytes, verify } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { loadServer, swap, SERVER_SRC } from './tutor-eval/load-server.mjs';

let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const out = process.stdout.write.bind(process.stdout);
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; out(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}\n`); };
const done = () => { out(`\nSIGNER-EVENTS-PG VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}\n`); process.exit(fails ? 1 : 0); };

const url = process.env.DATABASE_URL || '';
let host = '';
try { host = new URL(url).hostname; } catch { /* not a URL */ }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) { console.error('SIGNER-EVENTS-PG: refused. DATABASE_URL must name a database on this machine.'); process.exit(2); }
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-check-secret';
process.env.NODE_ENV = 'test';

const said = [];
for (const how of ['log', 'warn', 'error', 'info']) console[how] = (...a) => { said.push(a.map(String).join(' ')); };

const FILES = ['env.ts', 'db.ts', 'migrate.ts', 'asyncHandler.ts', 'accountTables.ts', 'accountDelete.ts', 'signer.ts', 'signerSignIn.ts', 'signerEvents.ts'];
const scratch = [];
const load = (mutate = {}) => { const s = loadServer({ files: FILES, mutate }); scratch.push(s); return s; };
const pools = [];

const s = load();
if (!s.has('signerEvents.ts')) { ok('E0 the events exist (apps/server/src/signerEvents.ts)', false, 'no such file yet'); s.cleanup(); done(); }
ok('E0 the events exist (apps/server/src/signerEvents.ts)', true);

const KEY = generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ format: 'jwk' });
const ID_SECRET = randomBytes(32).toString('base64url');
const HASH = randomBytes(32).toString('base64url');
const CLIENTS = [
  { id: 'wrizo-read-check', secretHash: HASH, returnTo: ['https://read.check.invalid/return'], eventsTo: 'https://read.check.invalid/api/v1/events/account-deleted' },
  { id: 'wrizo-read-other', secretHash: HASH, returnTo: ['https://other.check.invalid/return'], eventsTo: 'https://other.check.invalid/api/v1/events/account-deleted' },
];
const SETTINGS = { SIGNER_ISSUER: 'https://wrizo.check.invalid', SIGNER_KEY: J(KEY), SIGNER_ID_SECRET: ID_SECRET, SIGNER_CLIENT_1: J(CLIENTS[0]), SIGNER_CLIENT_2: J(CLIENTS[1]) };
const spent = [KEY.d, ID_SECRET];
const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;

try {
  const { pool } = s.load('db.ts'); pools.push(pool);
  await s.load('migrate.ts').runMigrations();
  // express-session's table, which the running server makes at the first sign-in (session.ts) and the purge clears her rows from
  await pool.query('create table if not exists session (sid varchar primary key, sess json not null, expire timestamp(6) not null)');
  const del = s.load('accountDelete.ts');
  const signerMod = s.load('signer.ts');
  const events = s.load('signerEvents.ts');

  let n = 0;
  /** an account she asked to delete `days` ago */
  const gone = async (days) => {
    const { rows } = await pool.query(`insert into users (email, pass_hash, name, account_deleted_at) values ($1, 'x', 'N', now() - make_interval(days => $2)) returning id, account_deleted_at`, [`gone${n++}@example.com`, days]);
    spent.push(String(rows[0].id));
    return { id: String(rows[0].id), at: rows[0].account_deleted_at };
  };
  const exists = async (id) => (await pool.query(`select 1 from users where id = $1`, [id])).rowCount === 1;
  const queue = async () => (await pool.query(`select * from read_events order by client_id, created_at`)).rows;
  const empty = () => pool.query(`delete from read_events`);
  const hookOf = (deps, m = events) => (client, id) => m.queueDeleted(client, deps, id);

  { // E1
    const her = await gone(15);
    const none = events.eventsFromEnv();
    await del.purgeDeletedAccounts(pool, new Date(), none ? hookOf(none) : undefined);
    ok('E1 with no signer settings nothing is queued, and the purge is as it was', none === null && !(await exists(her.id)) && (await queue()).length === 0, { none: none !== null, rows: (await queue()).length });
  }
  Object.assign(process.env, SETTINGS);
  const deps = events.eventsFromEnv();
  { // E2, E3
    const her = await gone(15), waiting = await gone(3);
    const removed = await del.purgeDeletedAccounts(pool, new Date(), hookOf(deps));
    const rows = await queue();
    const want = CLIENTS.map((c) => ({ client_id: c.id, sub: signerMod.pairwiseSub(deps.signer, c.id, her.id) }));
    rows.forEach((r) => spent.push(r.sub));
    const cols = rows.length ? Object.keys(rows[0]).sort() : [];
    ok('E2 the purge queues one event a client, in the same step as the removal, holding no account id and no email',
      removed === 1 && !(await exists(her.id)) && J(rows.map((r) => ({ client_id: r.client_id, sub: r.sub }))) === J(want) && rows.every((r) => r.attempts === 0 && r.gave_up_at === null && r.at.getTime() === her.at.getTime())
      && rows.every((r) => r.kind === 'deleted') && J(cols) === J(['at', 'attempts', 'client_id', 'created_at', 'gave_up_at', 'id', 'kind', 'next_try_at', 'sent_at', 'sub']) && !J(rows).includes(her.id) && !J(rows).includes('@'), { removed, rows: rows.length, cols });
    ok('E3 an account still inside its 14 days queues nothing', (await exists(waiting.id)) && rows.length === CLIENTS.length, { rows: rows.length });
    await pool.query(`delete from users where id = $1`, [waiting.id]);
  }
  { // E4
    await empty();
    const her = await gone(20);
    const broken = (client, id) => events.queueDeleted({ query: (sql, p) => (/insert into read_events/.test(sql) ? Promise.reject(Object.assign(new Error('stand-in'), { code: 'X1' })) : client.query(sql, p)) }, deps, id);
    const first = await del.purgeDeletedAccounts(pool, new Date(), broken);
    const kept = await exists(her.id);
    const second = await del.purgeDeletedAccounts(pool, new Date(), hookOf(deps));
    ok('E4 if the event cannot be written the account is not removed, and is tried again', first === 0 && kept && second === 1 && !(await exists(her.id)) && (await queue()).length === CLIENTS.length, { first, kept, second });
  }
  const sent = [];
  let answer = 200;
  const post = async (to, headers, body) => { sent.push({ to, headers, body }); if (answer === 'down') throw new Error('unreachable'); return answer; };
  { // E5
    const before = await queue();
    const at = Date.now() + 1000;
    const r = await events.sendDue(pool, deps, { now: at, post });
    const jwk = deps.signer.published[0];
    const good = sent.map((m) => {
      const row = before.find((x) => CLIENTS.find((c) => c.id === x.client_id).eventsTo === m.to);
      const body = JSON.parse(m.body);
      const h = /^t=(\d+),v1=([A-Za-z0-9_-]{86}),kid=([A-Za-z0-9_-]+)$/.exec(m.headers['Wrizo-Signature'] || '');
      return !!row && !!h && Number(h[1]) === Math.floor(at / 1000) && h[3] === jwk.kid && m.headers['content-type'] === 'application/json'
        && J(Object.keys(body)) === J(['type', 'id', 'sub', 'deletedAt']) && body.type === 'account.deleted' && body.id === row.id && body.sub === row.sub && body.deletedAt === row.at.toISOString()
        && verify('sha256', Buffer.from(`${h[1]}.${m.body}`), { key: createPublicKey({ key: jwk, format: 'jwk' }), dsaEncoding: 'ieee-p1363' }, Buffer.from(h[2], 'base64url'));
    });
    ok('E5 what Read is sent: exactly four fields, signed with the published key over "<t>.<body>"; a 200 ends it', sent.length === 2 && good.every(Boolean) && r.sent === 2 && (await queue()).length === 0, { n: sent.length, good, left: (await queue()).length });
  }
  { // E6
    await pool.query(`insert into read_events (kind, client_id, sub, at) values ('deleted', $1, 'sub-under-test', now())`, [CLIENTS[0].id]);
    let at = Date.now() + 1000;
    const delays = [], ids = [], stamps = [];
    let early = 0;
    for (const reply of [503, 401, 'down', 500, 400, 302, 204, 503]) {
      answer = reply; sent.length = 0;
      await events.sendDue(pool, deps, { now: at, post });
      const row = (await queue())[0];
      if (!row || sent.length !== 1) break;
      ids.push(JSON.parse(sent[0].body).id); stamps.push(sent[0].headers['Wrizo-Signature'].split(',')[0]);
      delays.push(Math.round((row.next_try_at.getTime() - at) / MIN));
      sent.length = 0;
      await events.sendDue(pool, deps, { now: row.next_try_at.getTime() - 1000, post });
      early += sent.length;
      at = row.next_try_at.getTime() + 1000;
    }
    ok('E6 anything else is tried again after 1, 2, 4 minutes and so on, an hour at most, the same id each time',
      J(delays) === J([1, 2, 4, 8, 16, 32, 60, 60]) && new Set(ids).size === 1 && new Set(stamps).size === 8 && early === 0, { delays, ids: new Set(ids).size, early });
  }
  { // E7
    await pool.query(`update read_events set created_at = now() - interval '73 hours', next_try_at = now() - interval '1 minute'`);
    said.length = 0; sent.length = 0; answer = 503;
    const r1 = await events.sendDue(pool, deps, { now: Date.now(), post });
    const row = (await queue())[0];
    const r2 = await events.sendDue(pool, deps, { now: Date.now() + 5 * DAY, post });
    const lines = said.filter((l) => /72 hours/.test(l));
    ok('E7 after 72 hours it is given up, kept, said once in the log and not sent again', r1.gaveUp === 1 && !!row && row.gave_up_at !== null && r2.sent === 0 && r2.gaveUp === 0 && sent.length === 1 && lines.length === 1 && !lines[0].includes('sub-under-test'), { r1, r2, sent: sent.length, lines });
  }
  { // E8
    let followed = 0;
    const srv = await new Promise((resolve) => { const x = http.createServer((req, res) => { if (req.url === '/there') { followed += 1; res.writeHead(200); res.end(); return; } res.writeHead(302, { location: '/there' }); res.end(); }).listen(0, '127.0.0.1', () => resolve(x)); });
    const status = await events.postEvent(`http://127.0.0.1:${srv.address().port}/api`, { 'content-type': 'application/json' }, '{}');
    srv.closeAllConnections?.(); srv.close();
    ok('E8 a redirect is not followed', followed === 0 && status !== 200, { followed, status });
  }
  { // E9
    const log = said.join('\n');
    ok('E9 nothing secret is written to the log', spent.filter((x) => x && log.includes(x)).length === 0, { leaked: spent.filter((x) => x && log.includes(x)).length });
  }
  { // E10
    const job = fs.readFileSync(path.join(SERVER_SRC, 'accountPurgeJob.ts'), 'utf8');
    ok("E10 the server's daily purge queues through it, and the sender is started",
      job.includes('purgeDeletedAccounts(pool, new Date(), events ? (client, id) => queueDeleted(client, events, id) : undefined)') && job.includes('startEventSender(pool, events);') && job.includes('const events = eventsFromEnv();') && /noteClosings\(db, deps\)[\s\S]{0,80}sendDue\(db, deps\)/.test(fs.readFileSync(path.join(SERVER_SRC, 'signerEvents.ts'), 'utf8')));
  }
  const { restoreAccount } = await import('./restore-account.mjs');
  const words = () => queue().then((rows) => rows.map((r) => `${r.kind}${r.sent_at ? ' sent' : ''}`));
  const wire = () => sent.map((m) => JSON.parse(m.body));
  const emailOf = async (id) => (await pool.query(`select email from users where id = $1`, [id])).rows[0].email;
  const press = async () => { const her = await gone(0); await pool.query(`update users set account_deleted_at = null where id = $1`, [her.id]); await del.softDeleteAccount(pool, her.id); return her.id; };
  const later = () => Date.now() + 1000;
  const clear = async () => { await empty(); await pool.query(`delete from users`); sent.length = 0; answer = 200; };

  { // E11
    await clear();
    const id = await press();
    const at = (await pool.query(`select account_deleted_at as a from users where id = $1`, [id])).rows[0].a;
    await events.noteClosings(pool, deps);
    await events.noteClosings(pool, deps);
    const queued = await queue();
    await events.sendDue(pool, deps, { now: later(), post });
    const bodies = wire();
    sent.length = 0;
    await events.noteClosings(pool, deps);
    await events.sendDue(pool, deps, { now: later() + DAY, post });
    ok('E11 at her press Read is told the account is closing, once a client; delivered, it is remembered and not sent again',
      queued.length === 2 && queued.every((r) => r.kind === 'closing' && r.at.getTime() === at.getTime()) && bodies.length === 2
      && bodies.every((b) => J(Object.keys(b)) === J(['type', 'id', 'sub', 'closingAt']) && b.type === 'account.closing' && b.closingAt === at.toISOString() && b.sub === queued.find((q) => q.id === b.id)?.sub)
      && sent.length === 0 && J(await words()) === J(['closing sent', 'closing sent']), { queued: queued.length, bodies, again: sent.length, words: await words() });
    // E12, on the same account
    const came = await restoreAccount(pool, await emailOf(id));
    await events.noteClosings(pool, deps);
    const after = await words();
    await events.sendDue(pool, deps, { now: later(), post });
    const back = wire();
    await events.noteClosings(pool, deps);
    ok('E12 brought back by the restore script\'s own function, Read is told it is open again, and nothing is left',
      came === 'restored' && J(after) === J(['reopened', 'reopened']) && back.length === 2 && back.every((b) => J(Object.keys(b)) === J(['type', 'id', 'sub', 'reopenedAt']) && b.type === 'account.reopened') && (await queue()).length === 0, { came, after, back, left: (await queue()).length });
  }
  { // E13
    await clear();
    const a = await press();
    await events.noteClosings(pool, deps);
    await restoreAccount(pool, await emailOf(a));
    await events.noteClosings(pool, deps);
    await events.sendDue(pool, deps, { now: later(), post });
    const early = wire().map((b) => b.type);
    await clear();
    const b = await press();
    await events.noteClosings(pool, deps);
    await events.sendDue(pool, deps, { now: later(), post });
    await pool.query(`update users set account_deleted_at = now() - interval '15 days' where id = $1`, [b]);
    await del.purgeDeletedAccounts(pool, new Date(), hookOf(deps));
    const atPurge = await words();
    await events.noteClosings(pool, deps);
    const still = await words();
    sent.length = 0;
    await events.sendDue(pool, deps, { now: later(), post });
    const last = wire().map((x) => x.type);
    const emptied = (await queue()).length === 0;
    // a "deleted" already waiting, and an account that still looks only pressed
    await clear();
    const c = await press();
    for (const cl of CLIENTS) await pool.query(`insert into read_events (kind, client_id, sub, at) values ('deleted', $1, $2, now())`, [cl.id, signerMod.pairwiseSub(deps.signer, cl.id, c)]);
    await events.noteClosings(pool, deps);
    const kept = await words();
    ok('E13 the newest word wins: back before anything was sent only "reopened" goes; on day 14 "deleted" takes the place of "closing"; nothing takes the place of "deleted"',
      J(early) === J(['account.reopened', 'account.reopened']) && J(atPurge) === J(['deleted', 'deleted']) && J(still) === J(atPurge) && J(last) === J(['account.deleted', 'account.deleted']) && emptied && J(kept) === J(['deleted', 'deleted']), { early, atPurge, still, last, emptied, kept });
  }
  { // E14
    await clear();
    const id = await press();
    await events.noteClosings(pool, deps);
    let turned = false;
    await events.sendDue(pool, deps, { now: later(), post: async (to, headers, body) => {
      if (!turned) { turned = true; await restoreAccount(pool, await emailOf(id)); await events.noteClosings(pool, deps); }
      return 200;
    } });
    ok('E14 a word replaced while the older one is on the wire is not lost', turned && J(await words()) === J(['reopened', 'reopened']), await words());
    await clear();
  }
  { // M3
    await clear();
    const m = load({ 'signerEvents.ts': swap("where read_events.kind <> 'deleted' or excluded.kind = 'deleted'", 'where true') });
    const me = m.load('signerEvents.ts'); pools.push(m.load('db.ts').pool);
    const c = await press();
    for (const cl of CLIENTS) await pool.query(`insert into read_events (kind, client_id, sub, at) values ('deleted', $1, $2, now())`, [cl.id, signerMod.pairwiseSub(deps.signer, cl.id, c)]);
    await me.noteClosings(pool, me.eventsFromEnv());
    ok('M3 (mutant) "deleted" can be written over: the account is never removed in Read, so E13 turns red', (await words()).every((w) => w === 'closing'), await words());
    await clear();
  }
  { // M1
    await empty();
    const m = load({ 'signerEvents.ts': swap('if (status === 200) {', 'if (status > 0) {') });
    const me = m.load('signerEvents.ts'); pools.push(m.load('db.ts').pool);
    await pool.query(`insert into read_events (kind, client_id, sub, at) values ('deleted', $1, 'sub-mutant', now())`, [CLIENTS[0].id]);
    await me.sendDue(pool, me.eventsFromEnv(), { now: Date.now() + 1000, post: async () => 503 });
    ok('M1 (mutant) any answer taken as delivered: a refused event is thrown away, so E6 turns red', (await queue()).length === 0);
  }
  { // M2
    await empty();
    const m = load({ 'accountDelete.ts': swap('await beforeRemove(client, id);', 'await beforeRemove(client, id).catch(() => {});') });
    const md = m.load('accountDelete.ts'); pools.push(m.load('db.ts').pool);
    const her = await gone(20);
    await md.purgeDeletedAccounts(pool, new Date(), async () => { throw new Error('stand-in'); });
    ok('M2 (mutant) a failed write passed over: the account is removed with no event, so E4 turns red', !(await exists(her.id)) && (await queue()).length === 0);
  }
} catch (e) {
  ok('the check ran to its end', false, String((e && e.stack) || e).slice(0, 600));
} finally {
  for (const p of new Set(pools)) await p.end().catch(() => {});
  for (const x of scratch) x.cleanup();
}
done();
