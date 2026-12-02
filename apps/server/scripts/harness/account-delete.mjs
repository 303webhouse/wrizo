// TRUST T3 - "DELETE MY ACCOUNT", INSTANT FOR HER, KEPT 14 DAYS, THEN GONE (Nick, Dec 1, 3:26 pm). BROWSERLESS and DATABASE-FREE: a stand-in for the database records every statement; the real src/accountDelete.ts
// and src/accountTables.ts are transpiled and run. No email, no address, no password is used or printed.
//   D1  delete is ONE transaction: it stamps her row (account_deleted_at, hers only), ends every one of her sign-ins (the session table, by her id), commits; it says true
//   D2  deleting twice does nothing the second time (false, and no second sweep of sign-ins)
//   D3  if ending her sign-ins fails, the whole thing rolls back and throws: nothing is half-done
//   D4  the purge takes only accounts stamped 14 days ago or longer (the cutoff is exactly now minus 14 days), and leaves a 13-day account alone (no statement names it)
//   D5  the purge removes her rows from EVERY table in accountTables.ts, users LAST, plus her sign-ins, inside one transaction per account
//   D6  the purge holds a database lock so two copies of the server never both run; without the lock it does nothing; with it, it lets go and gives the connection back
//   D7  one account failing rolls back that account only; the next is still purged
//   D8  the wiring: sign-in and /auth/me refuse a stamped account; migrate adds the column; the server starts the purge and mounts the delete route; the grace days are 14 in the server and in the restore script
//   D9  the restore script: inside 14 days it clears the stamp ('restored'), outside it says 'too late', an unknown account 'no such account'; it never prints the email
// Mutants (each asserted to have LANDED and to turn its own check red): MD1 the delete leaves her sign-ins; MD2 the purge ignores the cutoff; MD3 the purge deletes users first; MD4 sign-in no longer refuses a stamped account.
// Run: node apps/server/scripts/harness/account-delete.mjs
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const serverDir = new URL('../../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const lf = (s) => s.split('\r\n').join('\n');
const src = (rel) => (existsSync(join(serverDir, rel)) ? lf(readFileSync(join(serverDir, rel), 'utf8')) : null);
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } };
function load(text, stubs = {}) {
  const out = ts.transpileModule(text, TS_OPTS).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (p in stubs) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);

const DAY = 24 * 60 * 60 * 1000;
const NOW = new Date('2026-12-20T12:00:00.000Z');
const flat = (s) => String(s).replace(/\s+/g, ' ').trim();

// a stand-in for pg's Pool: every statement is recorded; a few are given answers
function fakePool({ stamped = [], alreadyDeleted = false, lockOk = true, failSql = null, failId = null } = {}) {
  const log = [];
  let open = 0;
  const client = {
    async query(sql, params = []) {
      const s = flat(sql);
      log.push({ sql: s, params });
      if (failSql && s.includes(failSql) && (failId === null || params[0] === failId)) throw Object.assign(new Error('stand-in failure'), { code: 'X1' });
      if (/pg_try_advisory_lock/.test(s)) return { rows: [{ locked: lockOk }], rowCount: 1 };
      if (/^update users set account_deleted_at/.test(s)) return alreadyDeleted ? { rows: [], rowCount: 0 } : { rows: [{ id: params[0] }], rowCount: 1 };
      if (/^select id from users where account_deleted_at is not null/.test(s)) {
        // the stand-in reads the SQL it is given: only a `<= $1` cutoff in the text narrows the answer, so a statement with the cutoff taken out returns every stamped account, as a real database would
        const rows = stamped.filter((u) => !/account_deleted_at <= \$1/.test(s) || u.at.getTime() <= params[0].getTime()).map((u) => ({ id: u.id }));
        return { rows, rowCount: rows.length };
      }
      return { rows: [], rowCount: 0 };
    },
    release() { open -= 1; log.push({ sql: 'release', params: [] }); },
  };
  return { async connect() { open += 1; return client; }, log, openCount: () => open };
}
const has = (log, re) => log.filter((l) => re.test(l.sql));
const names = (log) => log.map((l) => l.sql.split(' ')[0].toLowerCase() + ':' + l.sql.slice(0, 60));

// ---- load (the stand-in for a missing file is a red check, not a crash) ------------------------------------------------------------------------------------------------------------------------------
const tablesSrc = src('src/accountTables.ts');
const deleteSrc = src('src/accountDelete.ts');
let T = null; let D = null; let loadError = '';
try { T = load(tablesSrc); D = load(deleteSrc, { './accountTables': T }); } catch (e) { loadError = String(e.message).slice(0, 160); }
async function runSuite(Dmod) {
  const out = {};
  const quiet = console.error; console.error = () => {};   // the purge's own one-line notice for a failed account (D7) is expected here, not output
  try { return await runAll(Dmod, out); } finally { console.error = quiet; }
}
async function runAll(Dmod, out) {
  const run = async (name, fn) => { try { out[name] = await fn(); } catch (e) { out[name] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; } };
  await run('D1', async () => {
    const p = fakePool(); const r = await Dmod.softDeleteAccount(p, 'u-her');
    const l = p.log; const stamp = has(l, /^update users set account_deleted_at/)[0]; const ses = has(l, /^delete from session/)[0];
    const order = l.map((x) => x.sql.split(' ')[0]);
    return { pass: r === true && !!stamp && stamp.params[0] === 'u-her' && !!ses && ses.params[0] === 'u-her' && order[0] === 'begin' && order.includes('commit') && !order.includes('rollback') && p.openCount() === 0, detail: J(names(l)) };
  });
  await run('D2', async () => {
    const p = fakePool({ alreadyDeleted: true }); const r = await Dmod.softDeleteAccount(p, 'u-her');
    return { pass: r === false && has(p.log, /^delete from session/).length === 0 && p.openCount() === 0, detail: J(names(p.log)) };
  });
  await run('D3', async () => {
    const p = fakePool({ failSql: 'delete from session' }); let threw = false;
    try { await Dmod.softDeleteAccount(p, 'u-her'); } catch { threw = true; }
    const order = p.log.map((x) => x.sql.split(' ')[0]);
    return { pass: threw && order.includes('rollback') && !order.includes('commit') && p.openCount() === 0, detail: J(order) };
  });
  await run('D4', async () => {
    const p = fakePool({ stamped: [{ id: 'old', at: new Date(NOW.getTime() - 15 * DAY) }, { id: 'edge', at: new Date(NOW.getTime() - 14 * DAY) }, { id: 'recent', at: new Date(NOW.getTime() - 13 * DAY) }] });
    const n = await Dmod.purgeDeletedAccounts(p, NOW);
    const sel = has(p.log, /^select id from users where account_deleted_at/)[0];
    const touched = (id) => p.log.some((l) => l.params && l.params[0] === id && /^delete/.test(l.sql));
    return { pass: n === 2 && !!sel && sel.params[0].getTime() === NOW.getTime() - 14 * DAY && touched('old') && touched('edge') && !touched('recent') && !p.log.some((l) => l.params && l.params.includes('recent')), detail: J({ n, cutoff: sel && sel.params[0] }) };
  });
  await run('D5', async () => {
    const p = fakePool({ stamped: [{ id: 'gone', at: new Date(NOW.getTime() - 20 * DAY) }] });
    await Dmod.purgeDeletedAccounts(p, NOW);
    const dels = p.log.filter((l) => /^delete from/.test(l.sql) && l.params[0] === 'gone').map((l) => /^delete from (\w+)/.exec(l.sql)[1]);
    const want = T.ACCOUNT_TABLES.map((x) => x.table);
    const order = p.log.map((x) => x.sql.split(' ')[0]);
    const bi = order.indexOf('begin'); const ci = order.lastIndexOf('commit');
    const firstDel = p.log.findIndex((l) => /^delete from/.test(l.sql)); const lastDel = p.log.length - 1 - [...p.log].reverse().findIndex((l) => /^delete from/.test(l.sql));
    return { pass: want.every((t) => dels.includes(t)) && dels.includes('session') && dels[dels.length - 1] === 'users' && dels.filter((t) => t === 'users').length === 1 && bi >= 0 && bi < firstDel && ci > lastDel, detail: J({ dels, want }) };
  });
  await run('D6', async () => {
    const no = fakePool({ stamped: [{ id: 'gone', at: new Date(NOW.getTime() - 20 * DAY) }], lockOk: false });
    const n0 = await Dmod.purgeDeletedAccounts(no, NOW);
    const yes = fakePool({ stamped: [{ id: 'gone', at: new Date(NOW.getTime() - 20 * DAY) }] });
    await Dmod.purgeDeletedAccounts(yes, NOW);
    const unlocked = has(yes.log, /pg_advisory_unlock/).length === 1;
    return { pass: n0 === 0 && has(no.log, /^delete from/).length === 0 && no.openCount() === 0 && unlocked && yes.openCount() === 0, detail: J({ n0, unlocked }) };
  });
  await run('D7', async () => {
    const p = fakePool({ stamped: [{ id: 'bad', at: new Date(NOW.getTime() - 20 * DAY) }, { id: 'good', at: new Date(NOW.getTime() - 21 * DAY) }], failSql: 'delete from journal_entries', failId: 'bad' });
    const n = await Dmod.purgeDeletedAccounts(p, NOW);
    const order = p.log.map((x) => x.sql.split(' ')[0]);
    const goodUsers = p.log.some((l) => /^delete from users/.test(l.sql) && l.params[0] === 'good');
    const badUsers = p.log.some((l) => /^delete from users/.test(l.sql) && l.params[0] === 'bad');
    return { pass: n === 1 && order.includes('rollback') && goodUsers && !badUsers && p.openCount() === 0, detail: J({ n, goodUsers, badUsers }) };
  });
  return out;
}

if (!T || !D) {
  for (const n of ['D1 delete is one transaction: stamp her row, end her sign-ins, commit', 'D2 deleting twice does nothing the second time', 'D3 a failure ending her sign-ins rolls everything back', 'D4 the purge takes only accounts 14 days old or more', 'D5 the purge removes every account table, users last, in one transaction', 'D6 the purge holds a lock and lets go', 'D7 one failing account does not stop the next', 'D8 the wiring (sign-in, /me, migrate, server start, grace days)', 'D9 the restore script', 'MD1 (mutant) delete leaves her sign-ins is flagged (LANDED)', 'MD2 (mutant) purge ignores the cutoff is flagged (LANDED)', 'MD3 (mutant) users deleted first is flagged (LANDED)', 'MD4 (mutant) sign-in no longer refuses a stamped account is flagged (LANDED)']) ok(n, false, 'src/accountDelete.ts missing: ' + loadError);
} else {
  const R = await runSuite(D);
  const label = { D1: 'D1 delete is one transaction: stamp her row, end her sign-ins, commit', D2: 'D2 deleting twice does nothing the second time', D3: 'D3 a failure ending her sign-ins rolls everything back', D4: 'D4 the purge takes only accounts 14 days old or more', D5: 'D5 the purge removes every account table, users last, in one transaction', D6: 'D6 the purge holds a lock and lets go', D7: 'D7 one failing account does not stop the next' };
  for (const k of Object.keys(label)) ok(label[k], R[k].pass, R[k].detail);

  // D8 - the wiring, read from the real files
  const auth = src('src/auth.ts') || ''; const migrate = src('src/migrate.ts') || ''; const index = src('src/index.ts') || ''; const restore = src('scripts/restore-account.mjs') || '';
  const loginSel = /select[^`]*from users where email = \$1[^`]*account_deleted_at is null/i.test(auth);
  const meSel = /select[^`]*from users where id = \$1[^`]*account_deleted_at is null/i.test(auth);
  const col = /alter table users add column if not exists account_deleted_at timestamptz/i.test(migrate);
  const wired = /startAccountPurge\(\)/.test(index) && /accountRouter/.test(index);
  const graceTs = /DELETE_GRACE_DAYS\s*=\s*14\b/.test(tablesSrc || '') && T.DELETE_GRACE_DAYS === 14;
  const graceMjs = /GRACE_DAYS\s*=\s*14\b/.test(restore);
  ok('D8 the wiring: sign-in and /auth/me refuse a stamped account, migrate adds the column, the server starts the purge, grace days are 14 in both places', loginSel && meSel && col && wired && graceTs && graceMjs, J({ loginSel, meSel, col, wired, graceTs, graceMjs }));

  // D9 - the restore script, on a stand-in client
  let r9 = { pass: false, detail: 'restore-account.mjs missing' };
  if (restore) {
    try {
      const mod = await import(pathToUrl(join(serverDir, 'scripts', 'restore-account.mjs')));
      const mk = (rows) => { const log = []; return { log, async query(sql, params = []) { log.push({ sql: flat(sql), params }); if (/^update users set account_deleted_at = null/.test(flat(sql))) return { rows, rowCount: rows.length }; if (/^select account_deleted_at from users/.test(flat(sql))) return { rows: rows.length ? [{ account_deleted_at: rows[0].at }] : [], rowCount: rows.length }; return { rows: [], rowCount: 0 }; } }; };
      const printed = []; const o1 = console.log; const o2 = console.error; console.log = (...x) => printed.push(x.join(' ')); console.error = (...x) => printed.push(x.join(' '));
      const inside = mk([{ id: 'u', at: new Date(NOW.getTime() - 5 * DAY) }]);
      let a; try { a = await mod.restoreAccount(inside, 'someone-private@example.invalid', NOW); } finally { console.log = o1; console.error = o2; }
      const late = mk([{ id: 'u', at: new Date(NOW.getTime() - 20 * DAY) }]);
      const b = await mod.restoreAccount(late, 'someone-private@example.invalid', NOW);
      const none = mk([]);
      const c = await mod.restoreAccount(none, 'nobody@example.invalid', NOW);
      const cleared = inside.log.some((l) => /^update users set account_deleted_at = null/.test(l.sql));
      const lateCleared = late.log.some((l) => /^update users set account_deleted_at = null/.test(l.sql));
      r9 = { pass: a === 'restored' && b === 'too late' && c === 'no such account' && cleared && !lateCleared && printed.length === 0 && !/console\.(log|error)\(\s*(`[^`]*\$\{\s*email\b|email\b)/.test(restore), detail: J({ a, b, c, cleared, lateCleared, printed: printed.length }) };
    } catch (e) { r9 = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; }
  }
  ok('D9 the restore script: inside 14 days restored, outside too late, unknown account none, email never printed', r9.pass, r9.detail);

  // mutants: each changes the real text (asserted), is run through the same suite, and must turn its own check red
  const mut = async (name, from, to, key, srcText = deleteSrc, extra = null) => {
    if (!srcText || !srcText.includes(from)) { ok(name, false, 'mutation point not found: ' + from.slice(0, 40)); return; }
    const M = load(srcText.replace(from, to), { './accountTables': T });
    const RM = await runSuite(M);
    ok(name, RM[key] && RM[key].pass === false, J({ turnedRed: key, detail: RM[key] && String(RM[key].detail).slice(0, 120) }));
  };
  await mut('MD1 (mutant) the delete leaves her sign-ins: D1 turns red (LANDED)', 'delete from session', 'select 1 from session', 'D1');
  await mut('MD2 (mutant) the purge ignores the cutoff: D4 turns red (LANDED)', 'account_deleted_at <= $1', 'account_deleted_at is not null and $1 is not null', 'D4');
  await mut('MD3 (mutant) users are deleted first: D5 turns red (LANDED)', '.slice().reverse()', '.slice()', 'D5');
  // MD4: sign-in with the refusal taken out must fail the wiring check's own pattern
  const authSrc = src('src/auth.ts') || '';
  const authMut = authSrc.replace(/ and account_deleted_at is null/g, '');
  ok('MD4 (mutant) sign-in without the refusal is flagged by D8\'s pattern (LANDED)', authMut !== authSrc && !/select[^`]*from users where email = \$1[^`]*account_deleted_at is null/i.test(authMut), `changed ${authMut !== authSrc}`);
}

function pathToUrl(p) { return new URL('file:///' + p.replace(/\\/g, '/')).href; }
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 300)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nACCOUNT-DELETE VERIFY: PASS (${checks.length} checks)` : `\nACCOUNT-DELETE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
