// TRUST (Fable, Dec 4, 4:36 am): THE BOOT LOG ON A REAL POSTGRES. migrate-log.mjs asks it of a stand-in; this runs the real boot migrations and the real question to the database's own list. It gives and takes away
// tables, so give it a THROWAWAY database: it refuses any database that is not on this machine, and it prints no connection detail.
//   DB1  an empty database: a line for each table that is there afterwards, and how many were added
//   DB2  booted again: one line, nothing new
//   DB3  the Alpha record's three marks and its table taken away: exactly those four lines come back
// Run (from the repo root, after `pnpm --filter @writer-studio/server build`):  MIGRATE_DB_URL=<an empty throwaway local database> node apps/server/scripts/harness/migrate-log-db.mjs
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const checks = [];
const J = (v) => JSON.stringify(v);
const CLEARED = '[migrate] settings cleared on Docs deleted for good: 0';   // the old-rows clean-up's count line: it comes before the migrations' own last line
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const report = () => {
  const pass = checks.length > 0 && checks.every((c) => c.pass);
  for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 600)}`);
  console.log(pass ? `\nMIGRATE-LOG-DB VERIFY: PASS (${checks.length} checks)` : `\nMIGRATE-LOG-DB VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
  process.exitCode = pass ? 0 : 1;
};

const isLocal = (raw) => {
  try {
    const u = new URL(raw);
    const host = u.searchParams.get('host') ?? u.hostname;
    return host.startsWith('/') || ['localhost', '127.0.0.1', '[::1]'].includes(host);
  } catch { return false; }
};

async function main() {
  const url = process.env.MIGRATE_DB_URL;
  if (!url || !isLocal(url)) { ok('RUN: MIGRATE_DB_URL names a database on this machine', false, 'unset, or not local: nothing was touched'); return; }
  process.env.DATABASE_URL = url;
  process.env.SESSION_SECRET = 'not-a-secret-harness-only';
  process.env.NODE_ENV = 'test';
  const { pool } = require('../../dist/db.js');
  const { runMigrations } = require('../../dist/migrate.js');
  const q = (sql) => pool.query(sql);
  const tablesNow = async () => (await q(`select table_name from information_schema.tables where table_schema = 'public' order by 1`)).rows.map((r) => r.table_name);
  const boot = async () => {
    const lines = [];
    const real = console.log;
    console.log = (...a) => lines.push(a.join(' '));
    try { await runMigrations(); } finally { console.log = real; }
    return lines;
  };

  try {
    const empty = (await tablesNow()).length === 0;
    if (!empty) { ok('RUN: the database is empty', false, 'it holds tables already: nothing was touched'); return; }
    const first = await boot();
    const tables = await tablesNow();
    const count = first.filter((l) => l.startsWith('[migrate] added ')).length;
    ok('DB1: an empty database gives a line for each table, and how many were added',
      tables.length >= 9 && tables.every((t) => first.includes(`[migrate] added table ${t}`)) && count >= tables.length && first[first.length - 1] === `[migrate] done: ${count} added`, { tables: tables.length, count, lines: first.slice(0, 12) });
    const second = await boot();
    // PARKED (CHAT 1, Dec 22: the old-rows clean-up (TRUST 37491d5ad, read by Fable) says its count at every start, before the last line). As it stood: ok('DB2: booted again, one line: nothing new', J(second) === J(['[migrate] done: nothing new']), second.slice(0, 6));
    ok('DB2: booted again, one line: nothing new', J(second) === J([CLEARED, '[migrate] done: nothing new']), second.slice(0, 6));
    await q('drop table alpha_events');
    await q('alter table users drop column alpha_invited_at, drop column alpha_consent_at, drop column alpha_asked_at');
    const third = await boot();
    // PARKED (CHAT 1, Dec 22: the old-rows clean-up (TRUST 37491d5ad, read by Fable) says its count at every start, before the last line). As it stood: const want = ['[migrate] added column users.alpha_asked_at', '[migrate] added column users.alpha_consent_at', '[migrate] added column users.alpha_invited_at', '[migrate] added table alpha_events', '[migrate] done: 4 added'];
    const want = ['[migrate] added column users.alpha_asked_at', '[migrate] added column users.alpha_consent_at', '[migrate] added column users.alpha_invited_at', '[migrate] added table alpha_events', '[migrate] done: 4 added', CLEARED];
    ok('DB3: the Alpha record taken away comes back as exactly its four lines', J([...third].sort()) === J([...want].sort()) && third[third.length - 1] === '[migrate] done: 4 added', third.slice(0, 8));
  } finally {
    await pool.end();
  }
}

main().catch((e) => ok('RUN: no error', false, String((e && e.message) || e).slice(0, 300))).finally(report);
