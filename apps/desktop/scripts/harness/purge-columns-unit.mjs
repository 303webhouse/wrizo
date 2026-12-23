// TRUST, Dec 22 (Fable, 12:45 pm: "clear it, and make the check the general one: every column of every table that can be purged is either cleared or named as kept, so the next column can't be missed").
// DELETE FOR GOOD empties a row by a NAMED list of columns (apps/server/src/sync.ts writeShell). A column added later and left off that list keeps what she deleted for good: `projects.doc_settings` was one.
// Browserless, and nothing is re-typed: the columns come from running the REAL migrations against a database that only records; the clearing comes from the REAL POST /sync handler given a purge for each table.
// A new column turns this red until it is cleared in writeShell or named in KEPT below, with why. A new table that can be purged turns it red until it has a shell.
// Run (from apps/desktop): node scripts/harness/purge-columns-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SERVER = path.resolve(DESKTOP, '..', 'server');
const SERVER_SRC = path.join(SERVER, 'src');
const EXPECTED = 11;
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const ts = createRequire(path.join(DESKTOP, 'package.json'))('typescript');
const svRequire = createRequire(path.join(SERVER, 'package.json'));
const tmp = path.join(SERVER, '.purge-columns-harness-scratch');

// WHAT A PURGED ROW KEEPS, and why. Nothing here may be words she wrote or a setting of hers.
const MARKS = { id: 'which row', user_id: 'whose row', created_at: 'when it was made', updated_at: 'for sync', synced_at: 'for sync', deleted_at: 'the delete', purged_at: 'the delete for good' };
const KEPT = {
  journal_entries: { ...MARKS, shelved: 'a yes-or-no flag' },
  projects: { ...MARKS, type: 'one of the app\'s own kinds, required by the table' },
  drawers: { ...MARKS },
  story_plans: { ...MARKS, project_id: 'the id it belonged to', framework_id: 'which of the app\'s structures' },
};

// ---- a database that only records -------------------------------------------------------------------------------------------------------------------------
const said = [];
const fakePool = { async query(sql, params = []) {
  said.push({ sql: String(sql), params });
  if (/to_regclass/.test(sql)) return { rows: [{ exists: null }], rowCount: 1 };          // an empty database: the first migration runs too
  if (/select now\(\) as t/i.test(sql)) return { rows: [{ t: new Date().toISOString() }], rowCount: 1 };
  return { rows: [], rowCount: 0 };
} };

// the server's own files, transpiled where they can find its packages and its migrations folder; only the database and the sign-in are stood in for
function load(files) {
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.mkdirSync(tmp, { recursive: true });
  for (const f of files) {
    const out = ts.transpileModule(fs.readFileSync(path.join(SERVER_SRC, f), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
    fs.writeFileSync(path.join(tmp, f.replace(/\.ts$/, '.js')), out);
  }
  fs.writeFileSync(path.join(tmp, 'auth.js'), 'exports.requireAuth = (req, res, next) => next();\n');
  const db = path.join(tmp, 'db.js');
  fs.writeFileSync(db, '');
  svRequire.cache[db] = { id: db, filename: db, loaded: true, exports: { pool: fakePool } };
}

// split at the commas that are not inside brackets or a quoted string
function items(list) {
  const out = []; let depth = 0, quote = '', from = 0;
  for (let i = 0; i < list.length; i += 1) {
    const c = list[i];
    if (quote) { if (c === quote) quote = ''; } else if (c === "'") quote = c; else if (c === '(') depth += 1; else if (c === ')') depth -= 1;
    else if (c === ',' && depth === 0) { out.push(list.slice(from, i)); from = i + 1; }
  }
  out.push(list.slice(from));
  return out.map((s) => s.trim()).filter(Boolean);
}
const bare = (name) => name.replace(/"/g, '');

process.env.SESSION_SECRET = 'harness-secret';
process.env.DATABASE_URL = 'postgres://unused/unused';
try {
  load(['env.ts', 'asyncHandler.ts', 'logSafe.ts', 'build.ts', 'wordCount.ts', 'rail.ts', 'railRoutes.ts', 'migrate.ts', 'sync.ts']);
  const log = console.log; console.log = () => {};
  try { await svRequire(path.join(tmp, 'migrate.js')).runMigrations(); } finally { console.log = log; }

  // every column of every table, from what the migrations said to the database
  const columns = {};
  const add = (t, c) => (columns[t] ||= new Set()).add(bare(c));
  for (const { sql } of said) {
    const plain = sql.replace(/--[^\n]*/g, '');
    for (const m of plain.matchAll(/create table(?: if not exists)?\s+(\w+)\s*\(/gi)) {
      let depth = 1, i = m.index + m[0].length;
      for (; i < plain.length && depth; i += 1) depth += plain[i] === '(' ? 1 : plain[i] === ')' ? -1 : 0;
      for (const item of items(plain.slice(m.index + m[0].length, i - 1))) if (!/^(primary|unique|foreign|check|constraint)\b/i.test(item)) add(m[1], item.split(/\s+/)[0]);
    }
    for (const m of plain.matchAll(/alter table\s+(\w+)\s+add column(?: if not exists)?\s+("?\w+"?)/gi)) add(m[1], m[2]);
  }
  const purgeable = Object.keys(columns).filter((t) => columns[t].has('purged_at')).sort();
  ok('P0 the migrations were read: the four tables and the columns this is about', ['journal_entries', 'projects', 'drawers', 'story_plans'].every((t) => columns[t]?.has('id')) && columns.projects.has('doc_settings') && columns.journal_entries.has('page_links'), JSON.stringify(Object.keys(columns)));
  ok('P1 the tables that can be purged are the four this check knows (a new one needs a shell and a KEPT list)', purgeable.join() === Object.keys(KEPT).sort().join(), purgeable.join());

  // a purge of one row of each, through the real /sync handler
  const router = svRequire(path.join(tmp, 'sync.js')).syncRouter;
  const layer = router.stack.find((l) => l.route?.path === '/sync' && l.route.methods.post);
  const handle = layer.route.stack[layer.route.stack.length - 1].handle;
  const sync = (push) => new Promise((resolve) => {
    const res = { statusCode: 200 };
    res.status = (c) => { res.statusCode = c; return res; };
    res.json = (b) => { resolve({ status: res.statusCode, body: b }); return res; };
    handle({ body: { lastSyncAt: null, push, pull: false }, session: { userId: 'harness-user' } }, res, (err) => resolve({ status: 599, body: { thrown: String(err) } }));
  });
  const NOW = '2026-10-01T00:00:00.000Z';
  const gone = (id) => ({ id, createdAt: NOW, updatedAt: NOW, deletedAt: NOW, purgedAt: NOW });
  said.length = 0;
  const r = await sync({ journalEntries: [gone('e1')], projects: [gone('p1')], drawers: [gone('d1')], storyPlans: [gone('s1')] });

  const emptied = [];   // [table, column, what it is set to]
  for (const table of Object.keys(KEPT)) {
    const shell = said.find((q) => new RegExp(`insert into ${table}\\b[\\s\\S]*do update set`, 'i').test(q.sql));
    const set = new Map();
    if (shell) {
      const clause = /do update set([\s\S]*?)\swhere\s/i.exec(shell.sql)?.[1] ?? '';
      for (const item of items(clause)) { const m = /^("?\w+"?)\s*=\s*([\s\S]+)$/.exec(item); if (m) set.set(bare(m[1]), m[2].trim()); }
    }
    for (const [c, to] of set) if (!(c in KEPT[table])) emptied.push([table, c, /^\$(\d+)$/.test(to) ? JSON.stringify(shell.params[Number(to.slice(1)) - 1]) : to]);
    const missed = [...(columns[table] ?? [])].filter((c) => !set.has(c) && !(c in KEPT[table]));
    ok(`P2 ${table}: every column is cleared by Delete for Good or named as kept`, r.status === 200 && !!shell && missed.length === 0, shell ? missed.join(', ') : 'no shell was written; ' + JSON.stringify(r.body));
    const stale = Object.keys(KEPT[table]).filter((c) => !(columns[table] ?? new Set()).has(c));
    ok(`P3 ${table}: every column named as kept is one the table has`, stale.length === 0, stale.join(', '));
  }
  const full = emptied.filter(([, , to]) => !['null', '""', '0', "'[]'::jsonb"].includes(to));
  ok('P4 what is cleared is cleared to nothing (null, empty, 0 or an empty list)', emptied.length > 10 && full.length === 0, full.map((x) => x.join(' ')).join('; '));
} catch (e) {
  ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e));
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

for (const c of checks) console.log((c.pass ? 'PASS ' : 'FAIL ') + c.name + (c.pass ? '' : ' | ' + String(c.detail).slice(0, 300))); // eslint-disable-line no-console
const failed = checks.filter((c) => !c.pass).length;
const short = checks.length < EXPECTED;
console.log(!failed && !short
  ? `\nPURGE-COLUMNS-UNIT VERIFY: PASS (${checks.length} checks)`
  : `\nPURGE-COLUMNS-UNIT VERIFY: FAIL - ${failed}/${checks.length} failed${short ? ` (only ${checks.length} of ${EXPECTED} ran)` : ''}`);
process.exit(!failed && !short ? 0 : 1);
