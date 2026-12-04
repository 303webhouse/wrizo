// TRUST Q5: THE ALPHA RECORD ON A REAL POSTGRES. alpha-record.mjs proves the rules on a stand-in that reads the SQL text; this runs the real statements: the boot migrations, the functions in alphaRecord.ts, the two owner scripts and the
// account purge. It makes and removes its own rows, so give it a THROWAWAY database: it refuses any database that is not on this machine, and it prints no connection detail.
//   D1  the boot migrations run on an empty database, and run again
//   D2  a writer who is not invited: no card, no answer taken, nothing kept
//   D3  inviting: "invited", "already invited", "no such account"
//   D4  after her yes: only listed doors are kept, each with the database's own day, and the table holds nothing else
//   D5  no more than 500 doors a writer a day
//   D6  her "no" removes her rows and nobody else's
//   D7  a switch-off that is still being written holds the door count back, and then nothing is kept
//   D8  removing an account for good removes its rows
//   D9  ending the Alpha removes every row and every mark, and is safe to run again; the owner's script asks for the word "end"
// Run (from the repo root, after `pnpm --filter @writer-studio/server build`):  ALPHA_DB_URL=<a throwaway local database> node apps/server/scripts/harness/alpha-record-db.mjs
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const report = () => {
  const pass = checks.length > 0 && checks.every((c) => c.pass);
  for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 600)}`);
  console.log(pass ? `\nALPHA-RECORD-DB VERIFY: PASS (${checks.length} checks)` : `\nALPHA-RECORD-DB VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
  process.exitCode = pass ? 0 : 1;
};

const isLocal = (raw) => {
  try {
    const u = new URL(raw);
    const socket = u.searchParams.get('host');
    const host = socket ?? u.hostname;
    return host.startsWith('/') || ['localhost', '127.0.0.1', '[::1]'].includes(host);
  } catch { return false; }
};

async function main() {
  const url = process.env.ALPHA_DB_URL;
  if (!url || !isLocal(url)) { ok('RUN: ALPHA_DB_URL names a database on this machine', false, 'unset, or not local: nothing was touched'); return; }
  process.env.DATABASE_URL = url;
  process.env.SESSION_SECRET = 'not-a-secret-harness-only';
  process.env.NODE_ENV = 'test';
  const { pool } = require('../../dist/db.js');
  const { runMigrations } = require('../../dist/migrate.js');
  const q = (sql, params) => pool.query(sql, params);
  const count = async (userId) => Number((await q(userId ? 'select count(*)::int as n from alpha_events where user_id = $1' : 'select count(*)::int as n from alpha_events', userId ? [userId] : [])).rows[0].n);

  try {
    await runMigrations();
    await runMigrations();
    // the sign-ins table is not the migrations': the server's session store makes it at start (session.ts). The account purge reads it, so it is made here in the store's own shape.
    await q('create table if not exists session (sid varchar not null primary key, sess json not null, expire timestamp(6) not null)');
    const cols = (await q(`select table_name, column_name from information_schema.columns where table_schema = 'public' and (table_name = 'alpha_events' or column_name like 'alpha%') order by 1, 2`)).rows.map((r) => `${r.table_name}.${r.column_name}`);
    ok('D1: the boot migrations run on an empty database and run again; the three marks and the four columns of the record are there',
      J(cols) === J(['alpha_events.at', 'alpha_events.door', 'alpha_events.id', 'alpha_events.user_id', 'users.alpha_asked_at', 'users.alpha_consent_at', 'users.alpha_invited_at']), cols);

    const { alphaState, alphaAnswer, alphaNoteDoors, alphaEnd } = require('../../dist/alphaRecord.js');
    const { purgeDeletedAccounts } = require('../../dist/accountDelete.js');
    const { inviteAlpha } = await import('../invite-alpha.mjs');
    const { endAlpha } = await import('../end-alpha.mjs');
    const make = async (name) => (await q('insert into users (email, pass_hash) values ($1, $2) returning id', [`${name}@harness.invalid`, 'x'])).rows[0].id;
    const a = await make('a');
    const b = await make('b');

    const s0 = await alphaState(pool, a, false);
    const a0 = await alphaAnswer(pool, a, true, false);
    const n0 = await alphaNoteDoors(pool, a, ['rail:journal'], false);
    ok('D2: not invited: no card, no answer taken, nothing kept', !s0.invited && a0 === 'not invited' && n0 === 0 && (await count()) === 0, { s0, a0, n0 });

    const i1 = await inviteAlpha(pool, 'a@harness.invalid');
    const i2 = await inviteAlpha(pool, 'a@harness.invalid');
    const i3 = await inviteAlpha(pool, 'nobody@harness.invalid');
    await inviteAlpha(pool, 'b@harness.invalid');
    const s1 = await alphaState(pool, a, false);
    ok('D3: inviting says "invited", "already invited" or "no such account", and she is invited and not yet asked', i1 === 'invited' && i2 === 'already invited' && i3 === 'no such account' && s1.invited && !s1.asked && !s1.on, { i1, i2, i3, s1 });

    await alphaAnswer(pool, a, true, false);
    await alphaAnswer(pool, b, true, false);
    const s2 = await alphaState(pool, a, false);
    const n1 = await alphaNoteDoors(pool, a, ['rail:journal', 'new:story', 'rm -rf', 7, null], false);
    const rows = (await q(`select door, at = current_date as today from alpha_events where user_id = $1 order by id`, [a])).rows;
    ok('D4: after her yes only the listed doors are kept, each with the database\'s own day', s2.on && s2.asked && n1 === 2 && J(rows) === J([{ door: 'rail:journal', today: true }, { door: 'new:story', today: true }]), { s2, n1, rows });

    for (let i = 0; i < 6; i += 1) await alphaNoteDoors(pool, a, Array(100).fill('rail:plan'), false);
    ok('D5: no more than 500 doors a writer a day', (await count(a)) === 500, await count(a));

    await alphaNoteDoors(pool, b, ['rail:trash', 'rail:theme'], false);
    await alphaAnswer(pool, a, false, false);
    const s3 = await alphaState(pool, a, false);
    const after = await alphaNoteDoors(pool, a, ['rail:journal'], false);
    ok('D6: her "no" removes her rows and nobody else\'s, and nothing more is kept for her', (await count(a)) === 0 && (await count(b)) === 2 && s3.asked && !s3.on && after === 0, { a: await count(a), b: await count(b), s3, after });

    await alphaAnswer(pool, a, true, false);
    const holder = await pool.connect();
    await holder.query('begin');
    await holder.query('update users set alpha_consent_at = null where id = $1', [a]);
    let done = false;
    const pending = alphaNoteDoors(pool, a, ['rail:journal'], false).then((n) => { done = true; return n; });
    await new Promise((r) => setTimeout(r, 800));
    const waited = !done;
    await holder.query('commit');
    holder.release();
    const kept = await pending;
    ok('D7: a switch-off still being written holds the door count back, and then nothing is kept', waited && kept === 0 && (await count(a)) === 0, { waited, kept });

    await q('update users set account_deleted_at = now() - interval \'40 days\' where id = $1', [b]);
    const gone = await alphaNoteDoors(pool, b, ['rail:journal'], false);
    const purged = await purgeDeletedAccounts(pool);
    ok('D8: a deleted account takes no more rows, and removing it for good removes the ones it had', gone === 0 && purged === 1 && (await count()) === 0, { gone, purged, left: await count() });

    await alphaAnswer(pool, a, true, false);
    await alphaNoteDoors(pool, a, ['rail:journal', 'rail:plan'], false);
    const e1 = await alphaEnd(pool);
    const e2 = await alphaEnd(pool);
    const marks = (await q('select count(*)::int as n from users where alpha_invited_at is not null or alpha_consent_at is not null or alpha_asked_at is not null')).rows[0].n;
    await inviteAlpha(pool, 'a@harness.invalid');
    await alphaAnswer(pool, a, true, false);
    await alphaNoteDoors(pool, a, ['rail:journal'], false);
    const client = await pool.connect();
    const no = await endAlpha(client, 'yes');
    const stayed = await count();
    const yes = await endAlpha(client, 'end');
    client.release();
    ok('D9: ending removes every row and mark and is safe to run again; the owner\'s script changes nothing unless the word is "end"',
      J(e1) === J({ rows: 2, writers: 1 }) && J(e2) === J({ rows: 0, writers: 0 }) && marks === 0 && no === 'nothing changed' && stayed === 1 && yes === 'ended: 1 rows removed' && (await count()) === 0, { e1, e2, marks, no, stayed, yes });
  } finally {
    await pool.end();
  }
}

try { await main(); }
catch (err) { ok('RUN: the check ran to the end', false, `${err && err.code ? err.code + ' ' : ''}${String(err && err.message).slice(0, 300)}`); }
report();
