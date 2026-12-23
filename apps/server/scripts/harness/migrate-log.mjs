// TRUST (Fable, Dec 4, 4:36 am): "make migrate.ts print one line per migration it applies (a name, no data), so a boot log can be read." The real apps/server/src/migrate.ts is transpiled and run against a STAND-IN
// database that keeps a list of tables, columns and indexes from the statements it is given. Nothing is connected to. migrate-log-db.mjs asks the same of a real Postgres.
//   MG1  an empty database: one line for each table the migrations make (a new table's columns and indexes are not listed again), then how many were added
//   MG2  the same database booted again: one line, that there is nothing new
//   MG3  a database from before the Alpha record: exactly its three marks and its table, one line each
//   MG4  every line is a name and nothing else (no value, no row, no address)
//   MG5  if what is there cannot be listed, every migration still runs, the boot goes on, and one line says the list could not be read
// Mutants: MM1 the lines taken away turns MG3 red; MM2 a listing failure let through turns MG5 red.
// Run (from the repo root):  node apps/server/scripts/harness/migrate-log.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import * as path from 'node:path';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const source = fs.readFileSync(path.join(SRC, 'migrate.ts'), 'utf8').split('\r\n').join('\n');
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });

// the stand-in: it knows the shapes migrate.ts writes (create table, add column, create index) and answers the two questions it asks
function database() {
  const tables = new Map(); // name -> Set of columns
  const indexes = new Map(); // name -> table
  const ran = [];
  const columnsOf = (body) => body.split('\n').map((l) => /^\s*"?(\w+)"?\s+(text|uuid|int|integer|bigint|boolean|jsonb|date|timestamptz|timestamp|bytea|serial|bigserial|double|varchar|json|numeric)\b/i.exec(l)?.[1]).filter(Boolean);
  const apply = (sql) => {
    for (const m of sql.matchAll(/create table (?:if not exists )?(\w+)\s*\(([\s\S]*?)\n\s*\)/gi)) if (!tables.has(m[1])) tables.set(m[1], new Set(columnsOf(m[2])));
    for (const m of sql.matchAll(/alter table (\w+) add column if not exists (\w+)/gi)) tables.get(m[1])?.add(m[2]);
    for (const m of sql.matchAll(/create (?:unique )?index (?:if not exists )?(\w+) on (\w+)/gi)) if (!indexes.has(m[1])) indexes.set(m[1], m[2]);
  };
  const list = () => [
    ...[...tables.keys()].map((t) => ({ kind: 'table', tbl: t, name: t })),
    ...[...tables].flatMap(([t, cols]) => [...cols].map((c) => ({ kind: 'column', tbl: t, name: `${t}.${c}` }))),
    ...[...indexes].map(([i, t]) => ({ kind: 'index', tbl: t, name: i })),
  ];
  const db = { tables, indexes, ran, listFails: false };
  db.pool = {
    query: async (sql) => {
      if (/information_schema/i.test(sql) && /pg_indexes/i.test(sql)) {
        if (db.listFails) throw new Error('permission denied for the list (stand-in)');
        return { rows: list() };
      }
      if (/to_regclass\('public\.users'\)/.test(sql)) return { rows: [{ exists: tables.has('users') ? 'users' : null }] };
      ran.push(sql);
      apply(sql);
      return { rows: [] };
    },
  };
  return db;
}

async function boot(code, db) {
  const out = ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
  const m = { exports: {} };
  const lines = [];
  const quiet = { log: (...a) => lines.push(a.join(' ')), warn: (...a) => lines.push(a.join(' ')), error: (...a) => lines.push(a.join(' ')) };
  new Function('require', 'module', 'exports', '__dirname', 'console', out)((p) => (p === './db' ? { pool: db.pool } : require(p)), m, m.exports, SRC, quiet);
  let threw = null;
  try { await m.exports.runMigrations(); } catch (e) { threw = String(e.message); }
  return { lines, threw };
}

const ALPHA = ['alpha_invited_at', 'alpha_consent_at', 'alpha_asked_at'];
// PARKED (CHAT 1, Dec 22: the old-rows clean-up (TRUST 37491d5ad, read by Fable) says its count at every start, before the last line). As it stood: const LINE = /^\[migrate\] (applied 001_init\.sql|added (table [a-z0-9_]+|column [a-z0-9_]+\.[a-z0-9_]+|index [a-z0-9_]+)|done: (nothing new|\d+ added)|done \(what was added could not be listed\))$/;
const LINE = /^\[migrate\] (applied 001_init\.sql|added (table [a-z0-9_]+|column [a-z0-9_]+\.[a-z0-9_]+|index [a-z0-9_]+)|done: (nothing new|\d+ added)|done \(what was added could not be listed\)|settings cleared on Docs deleted for good: \d+)$/;
const CLEARED = '[migrate] settings cleared on Docs deleted for good: 0';   // the old-rows clean-up's count line: it comes before the migrations' own last line
const added = (lines) => lines.filter((l) => l.startsWith('[migrate] added '));

const mg3 = async (code) => {
  const db = database();
  await boot(code, db);
  for (const c of ALPHA) db.tables.get('users').delete(c);
  db.tables.delete('alpha_events');
  db.indexes.delete('alpha_events_user_day');
  const r = await boot(code, db);
  // PARKED (CHAT 1, Dec 22: the old-rows clean-up (TRUST 37491d5ad, read by Fable) says its count at every start, before the last line). As it stood: const want = ['[migrate] added column users.alpha_asked_at', '[migrate] added column users.alpha_consent_at', '[migrate] added column users.alpha_invited_at', '[migrate] added table alpha_events', '[migrate] done: 4 added'];
  const want = ['[migrate] added column users.alpha_asked_at', '[migrate] added column users.alpha_consent_at', '[migrate] added column users.alpha_invited_at', '[migrate] added table alpha_events', '[migrate] done: 4 added', CLEARED];
  return { pass: !r.threw && J([...r.lines].sort()) === J([...want].sort()) && r.lines[r.lines.length - 1] === '[migrate] done: 4 added', detail: J({ threw: r.threw, lines: r.lines.slice(0, 8) }) };
};
const mg5 = async (code) => {
  const whole = database();
  await boot(code, whole);
  const db = database();
  db.listFails = true;
  const r = await boot(code, db);
  const all = db.tables.size === whole.tables.size && db.indexes.size === whole.indexes.size && db.ran.length === whole.ran.length;
  const said = r.lines.filter((l) => l === '[migrate] done (what was added could not be listed)').length === 1;
  const clean = r.lines.every((l) => LINE.test(l) && !l.includes('permission denied'));
  return { pass: !r.threw && all && said && clean, detail: J({ threw: r.threw, all, said, clean, lines: r.lines.slice(0, 4) }) };
};

const every = [];
const db = database();
const first = await boot(source, db); every.push(...first.lines);
const made = [...db.tables.keys()];
const unnamed = made.filter((t) => !first.lines.includes(`[migrate] added table ${t}`));
const twice = added(first.lines).filter((l) => l.startsWith('[migrate] added column ') || (l.startsWith('[migrate] added index ') && made.includes(db.indexes.get(l.split(' ').pop()))));
ok('MG1 an empty database: a line for each table made, none again for its columns or indexes, then how many', !first.threw && made.length >= 9 && unnamed.length === 0 && twice.length === 0 && first.lines[first.lines.length - 1] === `[migrate] done: ${added(first.lines).length} added`, { threw: first.threw, tables: made.length, unnamed, twice: twice.slice(0, 3), last: first.lines[first.lines.length - 1] || null });
const second = await boot(source, db); every.push(...second.lines);
// PARKED (CHAT 1, Dec 22: the old-rows clean-up (TRUST 37491d5ad, read by Fable) says its count at every start, before the last line). As it stood: ok('MG2 booted again: one line, that there is nothing new', !second.threw && J(second.lines) === J(['[migrate] done: nothing new']), { threw: second.threw, lines: second.lines.slice(0, 4) });
ok('MG2 booted again: one line, that there is nothing new', !second.threw && J(second.lines) === J([CLEARED, '[migrate] done: nothing new']), { threw: second.threw, lines: second.lines.slice(0, 4) });
const r3 = await mg3(source);
ok('MG3 a database from before the Alpha record: its three marks and its table, one line each', r3.pass, r3.detail);
const odd = every.filter((l) => !LINE.test(l));
ok('MG4 every line is a name and nothing else', every.length > 1 && odd.length === 0, { lines: every.length, odd: odd.slice(0, 3) });
const r5 = await mg5(source);
ok('MG5 what cannot be listed does not stop the migrations or the boot', r5.pass, r5.detail);

const mutant = async (name, from, to, run) => {
  if (!source.includes(from)) { ok(name, false, 'mutation point not found'); return; }
  let r; try { r = await run(source.replace(from, to)); } catch (e) { r = { pass: false }; }
  ok(name, r.pass === false, 'turned red');
};
await mutant('MM1 (mutant) no line for what was added: MG3 turns red (LANDED)', 'console.log(`[migrate] added ${line}`)', 'void line', mg3);
await mutant('MM2 (mutant) a listing failure let through: MG5 turns red (LANDED)', 'return null; // the list is only for the log', 'throw new Error(\'no list\');', mg5);

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 400)}]`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nMIGRATE-LOG VERIFY: PASS (${checks.length} checks)` : `\nMIGRATE-LOG VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exitCode = passed === checks.length ? 0 : 1;
