// TRUST T2/T3 - THE ACCOUNT'S TABLES, ONE LIST. "Download everything" (T2) and "Delete my account" (T3) both walk `src/accountTables.ts`. A table that holds a writer's
// words but is missing from that list would be left out of her download and left behind by her delete, so this check reads the schema and fails when the list and the schema disagree.
// BROWSERLESS and DATABASE-FREE: it reads text files only; it prints no data and no addresses.
//   S1  src/accountTables.ts exists and names the users table
//   S2  every table the schema ties to a user (a `user_id` column, or `references users(id)`) is in the list
//   S3  every table in the list is created somewhere in the schema (no typo, no ghost)
//   S4  the list says the password hash is never exported, and sessions are cleared on delete
// Mutants (each asserted to have LANDED): MA a new table with user_id added to the schema text -> S2 must fail; MB a ghost name added to the list -> S3 must fail.
// Run: node apps/server/scripts/harness/account-tables.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const server = new URL('../../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });

const listFile = join(server, 'src', 'accountTables.ts');
const migrationsDir = join(server, 'migrations');
const schemaText = () => [
  ...(existsSync(migrationsDir) ? readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).map((f) => readFileSync(join(migrationsDir, f), 'utf8')) : []),
  readFileSync(join(server, 'src', 'migrate.ts'), 'utf8'),
].join('\n');

// every `create table [if not exists] name ( ... )` and whether its body ties it to a user
function readSchema(text) {
  const tables = new Map();
  const re = /create table (?:if not exists )?([a-z_]+)\s*\(([\s\S]*?)\n?\s*\)\s*[`;]/gi;
  for (let m; (m = re.exec(text));) {
    const body = m[2];
    tables.set(m[1], { tied: /\buser_id\b/.test(body) || /references\s+users\s*\(\s*id\s*\)/i.test(body) });
  }
  return tables;
}
// the names inside `ACCOUNT_TABLES = [ ... ]` (quoted strings, in order)
function readList(text) {
  const m = /ACCOUNT_TABLES[^=]*=\s*\[([\s\S]*?)\]\s*(?:as const)?\s*;/.exec(text);
  return m ? [...m[1].matchAll(/table:\s*'([a-z_]+)'/g)].map((x) => x[1]) : [];
}

const listExists = existsSync(listFile);
ok('S1 src/accountTables.ts exists and names the users table', listExists && readList(readFileSync(listFile, 'utf8')).includes('users'), listExists ? '' : 'file missing');

const listText = listExists ? readFileSync(listFile, 'utf8') : '';
const names = readList(listText);
const schema = readSchema(schemaText());
const tiedTables = [...schema].filter(([, v]) => v.tied).map(([k]) => k);
const missing = tiedTables.filter((t) => !names.includes(t));
ok(`S2 every table tied to a user is in the list (${tiedTables.length} tied)`, listExists && missing.length === 0, `missing: ${missing.join(', ') || 'none'}`);
const ghosts = names.filter((t) => t !== 'session' && !schema.has(t));
ok(`S3 every listed table is created in the schema (${names.length} listed)`, listExists && ghosts.length === 0, `ghosts: ${ghosts.join(', ') || 'none'}`);
ok('S4 the list says pass_hash is never exported and sessions are cleared on delete', /EXPORT_NEVER[^;]*pass_hash/.test(listText) && /SESSION_TABLE\s*=\s*'session'/.test(listText), '');

// MA: a new table with a user_id that nobody added to the list must be caught by S2
const withNew = readSchema(`${schemaText()}\ncreate table if not exists reading_notes (id text primary key, user_id uuid not null references users(id))\n;`);
const landedA = withNew.has('reading_notes') && withNew.get('reading_notes').tied;
ok('MA (mutant): a new table with a user_id, left out of the list, is flagged (LANDED)', landedA && listExists && ![...withNew].filter(([, v]) => v.tied).map(([k]) => k).every((t) => names.includes(t)), '');
// MB: a ghost name in the list must be caught by S3
const ghostNames = [...names, 'no_such_table'];
ok('MB (mutant): a table named in the list but not in the schema is flagged (LANDED)', listExists && ghostNames.filter((t) => t !== 'session' && !schema.has(t)).includes('no_such_table'), '');

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 300)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nACCOUNT-TABLES VERIFY: PASS (${checks.length} checks)` : `\nACCOUNT-TABLES VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
