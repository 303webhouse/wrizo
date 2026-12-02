// TRUST T5 - PASSWORD RESET BY EMAIL (Fable, Dec 1, 3:26 and 3:40 pm: Resend, built against a stand-in sender). BROWSERLESS and DATABASE-FREE and MAIL-FREE: a stand-in for the database records every statement, a stand-in sender
// catches every mail, and the real src/passwordReset.ts and src/mailer.ts are transpiled and run. Nothing is ever sent, and no real address, key or password is used or printed.
//   R1  a known account: one mail goes to it, its link starts with the SETTING's web address (never one from a request), carries the token once; the database holds only the token's hash, a 60-minute expiry and the request time
//   R2  an unknown address, a deleted account, a malformed address, or no mail service set: nothing is stored, nothing is sent, nothing throws (the route answers all of them the same)
//   R3  a second ask inside a minute sends nothing more; after a minute a fresh token replaces the old one
//   R4  a good token and a good new password: the password hash is replaced (a hash, never the words), the token is cleared, every sign-in of hers ends, all in one transaction
//   R5  a wrong, expired or already-used token, and a too-short password: refused ('invalid' / 'weak'), nothing changed, no transaction left open
//   R6  the sender: a POST to Resend's address with the key as a Bearer header and a JSON body of from, to, subject and text; a failure or a throw returns false, and neither the key nor the address is ever printed
//   R7  the wiring: the migration adds the three nullable columns, the export leaves them out, /auth/forgot and /auth/reset are mounted with their own limit, the link base is a setting, and env reads the three settings
// Mutants (each asserted to have LANDED and to turn its own check red): MR1 the raw token is stored instead of its hash; MR2 the token is not cleared on use; MR3 sign-ins are not ended; MR4 the link is built from the request's own host.
// Run: node apps/server/scripts/harness/password-reset.mjs
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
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
  new Function('require', 'module', 'exports', out)((p) => { if (p in stubs) return stubs[p]; if (p === 'node:crypto' || p === 'crypto') return require('node:crypto'); throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);
const flat = (s) => String(s).replace(/\s+/g, ' ').trim();
const sha = (t) => createHash('sha256').update(t).digest('hex');

const NOW = new Date('2026-12-02T12:00:00.000Z');
const MIN = 60 * 1000;
const BASE = 'https://app.example.invalid';
const ADDRESS = 'someone-private@example.invalid';

// a stand-in database: users by email; statements are read by their text
function fakeDb(users) {
  const log = [];
  const byEmail = (e) => users.find((u) => u.email === e);
  const byHash = (h) => users.find((u) => u.reset_token_hash === h);
  let open = 0;
  const client = {
    async query(sql, params = []) {
      const s = flat(sql); log.push({ sql: s, params });
      if (/^select id, reset_requested_at from users where email = \$1 and account_deleted_at is null/.test(s)) {
        const u = byEmail(params[0]); return u && !u.deleted ? { rows: [{ id: u.id, reset_requested_at: u.reset_requested_at ?? null }], rowCount: 1 } : { rows: [], rowCount: 0 };
      }
      if (/^update users set reset_token_hash = \$2, reset_expires_at = \$3, reset_requested_at = \$4 where id = \$1/.test(s)) {
        const u = users.find((x) => x.id === params[0]); u.reset_token_hash = params[1]; u.reset_expires_at = params[2]; u.reset_requested_at = params[3]; return { rows: [], rowCount: 1 };
      }
      if (/^update users set pass_hash = \$2, reset_token_hash = null, reset_expires_at = null where reset_token_hash = \$1 and reset_expires_at > \$3 and account_deleted_at is null returning id/.test(s)) {
        const u = byHash(params[0]);
        if (!u || u.deleted || !u.reset_expires_at || !(u.reset_expires_at.getTime() > params[2].getTime())) return { rows: [], rowCount: 0 };
        u.pass_hash = params[1]; u.reset_token_hash = null; u.reset_expires_at = null; return { rows: [{ id: u.id }], rowCount: 1 };
      }
      return { rows: [], rowCount: 0 };
    },
    release() { open -= 1; },
  };
  return { query: client.query, async connect() { open += 1; return client; }, log, users, openCount: () => open };
}
const mailSink = () => { const sent = []; return { sent, send: async (m) => { sent.push(m); return true; } }; };
const fixedToken = (t) => () => t;
const mk = (extra = {}) => ({ id: 'u1', email: ADDRESS, pass_hash: 'old-hash', ...extra });

const NAMES = {
  R1: 'R1 a known account: one mail to it, the link from the setting, the token once; only its hash, a 60-minute expiry and the time are stored',
  R2: 'R2 unknown, deleted, malformed, or no mail service: nothing stored, nothing sent, nothing thrown',
  R3: 'R3 a second ask inside a minute sends nothing; after a minute a fresh token replaces the old',
  R4: 'R4 a good token and a good password: hash replaced, token cleared, every sign-in ended, one transaction',
  R5: 'R5 a wrong, expired or used token, or a short password: refused and nothing changed',
  R6: 'R6 the sender: Resend address, Bearer key, JSON body; a failure or a throw is false and nothing secret is printed',
};

async function suite(passText, mailText) {
  const R = {};
  const run = async (k, fn) => { try { R[k] = await fn(); } catch (e) { R[k] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; } };
  // the real passwordHash.ts (the one place the minimum length lives), with only the hashing library stood in for
  const PH = load(src('src/passwordHash.ts'), { bcryptjs: { default: { hash: async () => 'x' } } });
  const P = load(passText, { './passwordHash': PH });
  const hashFn = async (pw) => 'hashed:' + pw.length + ':' + sha(pw).slice(0, 8);
  await run('R1', async () => {
    const db = fakeDb([mk()]); const m = mailSink();
    await P.requestReset(db, m.send, BASE, '  Someone-Private@Example.invalid ', NOW, fixedToken('TOKEN-ONE-abc_123'));
    const u = db.users[0]; const mail = m.sent[0];
    const textHasOnce = mail && mail.text.split('TOKEN-ONE-abc_123').length === 2;
    const stored = J(db.log.map((l) => l.params));
    const noRaw = !stored.includes('TOKEN-ONE-abc_123');
    return { pass: m.sent.length === 1 && mail.to === ADDRESS && mail.text.includes(`${BASE}/#/?reset=TOKEN-ONE-abc_123`) && textHasOnce && u.reset_token_hash === sha('TOKEN-ONE-abc_123') && u.reset_expires_at.getTime() === NOW.getTime() + 60 * MIN && u.reset_requested_at.getTime() === NOW.getTime() && noRaw, detail: J({ sent: m.sent.length, noRaw, hash: u.reset_token_hash === sha('TOKEN-ONE-abc_123') }) };
  });
  await run('R2', async () => {
    const cases = [];
    for (const [label, users, addr, base] of [
      ['unknown', [mk()], 'nobody@example.invalid', BASE], ['deleted', [mk({ deleted: true })], ADDRESS, BASE], ['malformed', [mk()], 'not an address', BASE], ['empty', [mk()], '', BASE], ['no service', [mk()], ADDRESS, null],
    ]) {
      const db = fakeDb(users); const m = mailSink(); let threw = false;
      try { await P.requestReset(db, m.send, base, addr, NOW, fixedToken('T')); } catch { threw = true; }
      cases.push({ label, sent: m.sent.length, stored: db.users[0].reset_token_hash ?? null, threw });
    }
    return { pass: cases.every((c) => c.sent === 0 && c.stored === null && c.threw === false), detail: J(cases) };
  });
  await run('R3', async () => {
    const db = fakeDb([mk()]); const m = mailSink();
    await P.requestReset(db, m.send, BASE, ADDRESS, NOW, fixedToken('FIRST'));
    await P.requestReset(db, m.send, BASE, ADDRESS, new Date(NOW.getTime() + 30 * 1000), fixedToken('SECOND'));
    const afterSecond = m.sent.length; const hashStill = db.users[0].reset_token_hash === sha('FIRST');
    await P.requestReset(db, m.send, BASE, ADDRESS, new Date(NOW.getTime() + 61 * 1000), fixedToken('THIRD'));
    return { pass: afterSecond === 1 && hashStill && m.sent.length === 2 && db.users[0].reset_token_hash === sha('THIRD'), detail: J({ afterSecond, hashStill, sent: m.sent.length }) };
  });
  const armed = (over = {}) => fakeDb([mk({ reset_token_hash: sha('GOOD'), reset_expires_at: new Date(NOW.getTime() + 30 * MIN), ...over })]);
  await run('R4', async () => {
    const db = armed();
    const r = await P.completeReset(db, 'GOOD', 'a-long-enough-password', hashFn, NOW);
    const u = db.users[0]; const order = db.log.map((l) => l.sql.split(' ')[0]);
    const ses = db.log.filter((l) => /^delete from session/.test(l.sql))[0];
    const printed = J(db.log.map((l) => l.params));
    return { pass: r === 'ok' && u.pass_hash === 'hashed:22:' + sha('a-long-enough-password').slice(0, 8) && u.reset_token_hash === null && u.reset_expires_at === null && !!ses && ses.params[0] === 'u1' && order[0] === 'begin' && order.includes('commit') && !order.includes('rollback') && !printed.includes('a-long-enough-password') && db.openCount() === 0, detail: J({ r, order }) };
  });
  await run('R5', async () => {
    const out = [];
    for (const [label, db, token, pw] of [
      ['wrong token', armed(), 'WRONG', 'a-long-enough-password'],
      ['expired', armed({ reset_expires_at: new Date(NOW.getTime() - 1) }), 'GOOD', 'a-long-enough-password'],
      ['short password', armed(), 'GOOD', 'short'],
      ['deleted account', armed({ deleted: true }), 'GOOD', 'a-long-enough-password'],
    ]) {
      const r = await P.completeReset(db, token, pw, hashFn, NOW);
      const u = db.users[0]; const order = db.log.map((l) => l.sql.split(' ')[0]);
      out.push({ label, r, unchanged: u.pass_hash === 'old-hash' && u.reset_token_hash === sha('GOOD'), noSessionDelete: !db.log.some((l) => /^delete from session/.test(l.sql)), noCommit: !order.includes('commit'), closed: db.openCount() === 0 });
    }
    // used once, then again
    const db = armed(); await P.completeReset(db, 'GOOD', 'a-long-enough-password', hashFn, NOW);
    const again = await P.completeReset(db, 'GOOD', 'another-long-password', hashFn, NOW);
    const good = out.every((o) => o.unchanged && o.noSessionDelete && o.noCommit && o.closed) && out[2].r === 'weak' && [out[0].r, out[1].r, out[3].r].every((x) => x === 'invalid') && again === 'invalid' && db.users[0].pass_hash.startsWith('hashed:22:');
    return { pass: good, detail: J({ out: out.map((o) => `${o.label}:${o.r}`), again }) };
  });
  await run('R6', async () => {
    const M = load(mailText);
    const seen = []; const printed = []; const o1 = console.log; const o2 = console.error; console.log = (...x) => printed.push(x.join(' ')); console.error = (...x) => printed.push(x.join(' '));
    let okRes; let failRes; let throwRes;
    try {
      const good = M.resendSender({ apiKey: 'KEY-SECRET-123', from: 'Wrizo <hello@example.invalid>', fetchFn: async (url, init) => { seen.push({ url, init }); return { ok: true, status: 200 }; } });
      okRes = await good({ to: ADDRESS, subject: 'S', text: 'T' });
      failRes = await M.resendSender({ apiKey: 'KEY-SECRET-123', from: 'f', fetchFn: async () => ({ ok: false, status: 422 }) })({ to: ADDRESS, subject: 'S', text: 'T' });
      throwRes = await M.resendSender({ apiKey: 'KEY-SECRET-123', from: 'f', fetchFn: async () => { throw new Error('boom ' + ADDRESS + ' KEY-SECRET-123'); } })({ to: ADDRESS, subject: 'S', text: 'T' });
    } finally { console.log = o1; console.error = o2; }
    const s = seen[0]; const body = s && JSON.parse(s.init.body);
    const leaked = printed.join('\n').includes('KEY-SECRET-123') || printed.join('\n').includes(ADDRESS);
    return { pass: okRes === true && failRes === false && throwRes === false && s.url === 'https://api.resend.com/emails' && s.init.method === 'POST' && s.init.headers.Authorization === 'Bearer KEY-SECRET-123' && body.from === 'Wrizo <hello@example.invalid>' && J(body.to) === J([ADDRESS]) && body.subject === 'S' && body.text === 'T' && !leaked, detail: J({ okRes, failRes, throwRes, leaked }) };
  });
  return R;
}

const passSrc = src('src/passwordReset.ts'); const mailSrc = src('src/mailer.ts');
if (!passSrc || !mailSrc) {
  for (const k of Object.keys(NAMES)) ok(NAMES[k], false, 'src/passwordReset.ts or src/mailer.ts missing');
  for (const n of ['R7 the wiring: columns, export leaves them out, routes mounted with a limit, link base is a setting, env reads the settings', 'MR1 (mutant) the raw token stored is flagged (LANDED)', 'MR2 (mutant) the token not cleared on use is flagged (LANDED)', 'MR3 (mutant) sign-ins not ended is flagged (LANDED)', 'MR4 (mutant) the link built from the request host is flagged (LANDED)']) ok(n, false, 'files missing');
} else {
  const R = await suite(passSrc, mailSrc);
  for (const k of Object.keys(NAMES)) ok(NAMES[k], R[k].pass, R[k].detail);
  const migrate = src('src/migrate.ts') || ''; const tables = src('src/accountTables.ts') || ''; const index = src('src/index.ts') || ''; const env = src('src/env.ts') || ''; const routes = src('src/resetRoutes.ts') || '';
  const cols = ['reset_token_hash text', 'reset_expires_at timestamptz', 'reset_requested_at timestamptz'].every((c) => new RegExp(`alter table users add column if not exists ${c}`, 'i').test(migrate));
  const never = ['reset_token_hash', 'reset_expires_at', 'reset_requested_at'].every((c) => new RegExp(`EXPORT_NEVER[^;]*${c}`).test(tables));
  const mounted = /resetRouter/.test(index) && /post\('\/forgot'/.test(routes) && /post\('\/reset'/.test(routes) && /rateLimit\(\d+, 60_000\)/.test(routes);
  const baseIsSetting = /env\.appBaseUrl/.test(routes) && !/req\.(hostname|headers\.host|get\('host'\))/.test(routes) && !/req\.protocol/.test(routes);
  const envOk = /RESEND_API_KEY/.test(env) && /MAIL_FROM/.test(env) && /APP_BASE_URL/.test(env);
  ok('R7 the wiring: columns, export leaves them out, routes mounted with a limit, link base is a setting, env reads the settings', cols && never && mounted && baseIsSetting && envOk, J({ cols, never, mounted, baseIsSetting, envOk }));

  const mut = async (name, text, from, to, key) => {
    if (!text.includes(from)) { ok(name, false, 'mutation point not found: ' + from.slice(0, 50)); return; }
    const RM = await suite(text === passSrc ? passSrc.replace(from, to) : passSrc, mailSrc);
    ok(name, RM[key] && RM[key].pass === false, J({ turnedRed: key }));
  };
  await mut('MR1 (mutant) the raw token is stored instead of its hash: R1 turns red (LANDED)', passSrc, 'reset_expires_at = $3, reset_requested_at = $4 where id = $1`, [userId, hashToken(token)', 'reset_expires_at = $3, reset_requested_at = $4 where id = $1`, [userId, token', 'R1');
  await mut('MR2 (mutant) the token is not cleared on use: R4 turns red (LANDED)', passSrc, 'reset_token_hash = null, reset_expires_at = null where', 'reset_expires_at = null where', 'R4');
  await mut('MR3 (mutant) sign-ins are not ended: R4 turns red (LANDED)', passSrc, 'delete from session', 'select 1 from session', 'R4');
  // MR4 is a wiring mutant: the route built from the request's own host must trip R7's pattern
  const routesMut = routes.replace(/env\.appBaseUrl/g, "req.get('host')");
  ok('MR4 (mutant) the link built from the request host is flagged by R7\'s pattern (LANDED)', routes !== '' && routesMut !== routes && /req\.get\('host'\)/.test(routesMut) && /req\.(hostname|headers\.host|get\('host'\))/.test(routesMut), `changed ${routesMut !== routes}`);
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 300)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nPASSWORD-RESET VERIFY: PASS (${checks.length} checks)` : `\nPASSWORD-RESET VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
