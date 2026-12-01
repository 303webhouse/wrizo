// TRUST T3 - "DELETE MY ACCOUNT", THE DESKTOP'S HALF, BROWSERLESS. The real store/accountDelete.ts is transpiled and run on stand-ins for the network and for sign-out.
//   C1  the word she types: "delete" in any case, with spaces around it, opens the button; anything else (empty, "del", "delete it", "remove") keeps it shut
//   C2  the request: ONE POST to /api/account/delete, credentials included, a JSON body carrying only the confirm word; nothing about her pages or her email
//   C3  when the server says yes, she is signed out HERE at once the way a forced sign-out does (this device's copy goes), and the answer is 'ok'
//   C4  when the server says no (any 4xx or 5xx), or the network throws, she is NOT signed out, nothing is wiped, and the answer is 'failed'
//   C5  asked twice at once, it sends one request (a double press cannot delete twice or sign out twice)
//   C6  the wiring: Settings shows the delete door only when she is signed in, and its button is shut until the word matches (read from the real SettingsPanel text)
// Mutants (each asserted to have LANDED and to turn its own check red): MC1 the word check accepts anything; MC2 a failed request still signs her out; MC3 the request sends without the confirm word.
// Run: node scripts/harness/account-delete-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } };
const readSrc = (rel) => (fs.existsSync(new URL(`../../src/${rel}`, import.meta.url)) ? lf(fs.readFileSync(new URL(`../../src/${rel}`, import.meta.url), 'utf8')) : null);
function load(text, stubs = {}) {
  const out = ts.transpileModule(text, TS_OPTS).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (p in stubs) return stubs[p]; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);

const NAMES = {
  C1: 'C1 the word opens the button only when it is "delete" (any case, spaces allowed)',
  C2: 'C2 one POST to /api/account/delete, with credentials and only the confirm word',
  C3: 'C3 on yes she is signed out here at once (forced) and the answer is ok',
  C4: 'C4 on no or a network failure she is NOT signed out and the answer is failed',
  C5: 'C5 asked twice at once, one request is sent',
  C6: 'C6 Settings shows the delete door only when signed in, button shut until the word matches',
};

async function suite(text) {
  const R = {};
  const run = async (k, fn) => { try { R[k] = await fn(); } catch (e) { R[k] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; } };
  const calls = []; let signedOut = 0;
  const mk = (fetchImpl) => {
    signedOut = 0;
    const M = load(text, { './logoutRequest': { requestLogout: (force) => { signedOut += force === true ? 1 : 100; } } });
    return { M, fetchImpl };
  };
  await run('C1', async () => {
    const { M } = mk(async () => ({ ok: true }));
    const good = ['delete', 'DELETE', '  Delete ', 'dElEtE'].every((w) => M.deleteWordMatches(w) === true);
    const bad = ['', ' ', 'del', 'delete it', 'remove', 'deletee', 'xdelete'].every((w) => M.deleteWordMatches(w) === false);
    return { pass: good && bad, detail: J({ good, bad }) };
  });
  await run('C2', async () => {
    const seen = []; const { M } = mk();
    await M.deleteMyAccount(async (url, init) => { seen.push({ url, init }); return { ok: true, status: 204 }; });
    const s = seen[0]; const body = s && JSON.parse(s.init.body);
    return { pass: seen.length === 1 && s.url === '/api/account/delete' && s.init.method === 'POST' && s.init.credentials === 'include' && J(Object.keys(body)) === J(['confirm']) && body.confirm === 'delete', detail: J(s) };
  });
  await run('C3', async () => {
    const { M } = mk(); const r = await M.deleteMyAccount(async () => ({ ok: true, status: 204 }));
    return { pass: r === 'ok' && signedOut === 1, detail: J({ r, signedOut }) };
  });
  await run('C4', async () => {
    const { M } = mk();
    const a = await M.deleteMyAccount(async () => ({ ok: false, status: 500 }));
    const b = await M.deleteMyAccount(async () => ({ ok: false, status: 400 }));
    const c = await M.deleteMyAccount(async () => { throw new Error('offline'); });
    return { pass: a === 'failed' && b === 'failed' && c === 'failed' && signedOut === 0, detail: J({ a, b, c, signedOut }) };
  });
  await run('C5', async () => {
    const { M } = mk(); let n = 0; let release;
    const gate = new Promise((r) => { release = r; });
    const f = async () => { n += 1; await gate; return { ok: true, status: 204 }; };
    const p1 = M.deleteMyAccount(f); const p2 = M.deleteMyAccount(f);
    release(); await Promise.all([p1, p2]);
    return { pass: n === 1 && signedOut === 1, detail: J({ n, signedOut }) };
  });
  void calls;
  return R;
}

const real = readSrc('store/accountDelete.ts');
if (!real) {
  for (const k of Object.keys(NAMES)) ok(NAMES[k], false, 'store/accountDelete.ts missing');
  for (const n of ['MC1 (mutant) the word check accepts anything is flagged (LANDED)', 'MC2 (mutant) a failed request still signs her out is flagged (LANDED)', 'MC3 (mutant) the request leaves out the confirm word is flagged (LANDED)']) ok(n, false, 'store/accountDelete.ts missing');
} else {
  const R = await suite(real);
  for (const k of ['C1', 'C2', 'C3', 'C4', 'C5']) ok(NAMES[k], R[k].pass, R[k].detail);
  const panel = readSrc('components/cascade/SettingsPanel.tsx') || '';
  const gated = /\{authed && \([\s\S]{0,400}data-delete-account/.test(panel);
  const shut = /data-delete-go[^>]*disabled=\{[^}]*!deleteWordMatches\(/.test(panel);
  ok(NAMES.C6, gated && shut, J({ gated, shut }));

  const mut = async (name, from, to, key) => {
    if (!real.includes(from)) { ok(name, false, 'mutation point not found: ' + from.slice(0, 50)); return; }
    const RM = await suite(real.replace(from, to));
    ok(name, RM[key] && RM[key].pass === false, J({ turnedRed: key }));
  };
  await mut('MC1 (mutant) the word check accepts anything: C1 turns red (LANDED)', "=== DELETE_WORD", '!== undefined', 'C1');
  await mut('MC2 (mutant) a failed request still signs her out: C4 turns red (LANDED)', "if (!res.ok) return 'failed';", "if (!res.ok) { requestLogout(true); return 'failed'; }", 'C4');
  await mut('MC3 (mutant) the request leaves out the confirm word: C2 turns red (LANDED)', 'confirm: DELETE_WORD', 'confirm: ""', 'C2');
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 300)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nACCOUNT-DELETE-UI VERIFY: PASS (${checks.length} checks)` : `\nACCOUNT-DELETE-UI VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
