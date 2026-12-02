// TRUST T5 - PASSWORD RESET BY EMAIL, THE SIGN-IN SCREEN'S HALF, BROWSERLESS. The real store/passwordReset.ts is transpiled and run on a stand-in for the network; Arrival.tsx and the words are read as text.
//   P1  the link's token: a real token is read from "?reset=..."; junk, a missing or too-short or over-long one, or a token with odd characters, reads as none
//   P2  the two new-password fields: under 8 characters is 'short' (checked first), different is 'mismatch', good is none; the same minimum the server holds
//   P3  asking for a link: ONE POST to /auth/forgot with only the email; a 202 reads as 'sent'; anything else, or a network failure, reads as 'failed' (never a second request, never the address anywhere else)
//   P4  spending the token: ONE POST to /auth/reset with the token and the password; 204 'ok', a 400 about length 'weak', any other 400 'invalid', anything else 'failed'
//   P5  Arrival: a "forgot" and a "reset" stage exist; the sign-in screen carries the forgot link; the token is read from the address and then taken OUT of the address; the sent line and the errors speak in live regions
//   P6  every new word is declared in all three places (the term list, the words, the declared-new file) and none of them names a Write noun (page, file, doc, board, card, box, project)
// Mutants (each asserted to have LANDED and to turn its own check red): MP1 any string is accepted as a token; MP2 a failed network reads as 'sent'; MP3 the minimum is 7.
// Run: node scripts/harness/password-reset-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const readSrc = (rel) => (fs.existsSync(new URL(`../../src/${rel}`, import.meta.url)) ? lf(fs.readFileSync(new URL(`../../src/${rel}`, import.meta.url), 'utf8')) : null);
const readRoot = (rel) => (fs.existsSync(new URL(`../../../../${rel}`, import.meta.url)) ? lf(fs.readFileSync(new URL(`../../../../${rel}`, import.meta.url), 'utf8')) : null);
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } };
function load(text) {
  const out = ts.transpileModule(text, TS_OPTS).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);

const TOKEN = 'abcDEF0123456789_-abcDEF0123456789_-xyz';
const NAMES = {
  P1: 'P1 the token is read from ?reset=; junk, short, long or odd ones read as none',
  P2: 'P2 under 8 is short, different is mismatch, good is none',
  P3: 'P3 asking for a link: one POST with only the email; 202 is sent, anything else failed',
  P4: 'P4 spending the token: one POST; 204 ok, a length 400 weak, another 400 invalid, the rest failed',
};

async function suite(text) {
  const R = {};
  const run = async (k, fn) => { try { R[k] = await fn(); } catch (e) { R[k] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; } };
  const M = load(text);
  await run('P1', async () => {
    const good = M.resetTokenFromSearch(`?reset=${TOKEN}`) === TOKEN && M.resetTokenFromSearch(`?x=1&reset=${TOKEN}`) === TOKEN;
    const bad = ['', '?', '?reset=', '?reset=short', `?reset=${TOKEN}${'a'.repeat(200)}`, '?reset=<script>alert(1)</script>0123456789', '?reset=has spaces in it 0123456789012345', '?other=1', '?reset=../../../../etc/passwd0123456789'].every((s) => M.resetTokenFromSearch(s) === null);
    return { pass: good && bad, detail: J({ good, bad }) };
  });
  await run('P2', async () => {
    const r = [M.passwordProblem('short', 'short'), M.passwordProblem('1234567', '1234567'), M.passwordProblem('12345678', '1234567x'), M.passwordProblem('12345678', '12345678'), M.passwordProblem('', '')];
    return { pass: J(r) === J(['short', 'short', 'mismatch', null, 'short']), detail: J(r) };
  });
  await run('P3', async () => {
    const seen = []; const mk = (res) => async (url, init) => { seen.push({ url, init }); if (res === 'throw') throw new Error('offline'); return res; };
    const a = await M.apiForgot('someone-private@example.invalid', mk({ ok: true, status: 202 }));
    const s = seen[0]; const body = s && JSON.parse(s.init.body);
    const b = await M.apiForgot('x@example.invalid', mk({ ok: false, status: 429 }));
    const c = await M.apiForgot('x@example.invalid', mk({ ok: false, status: 500 }));
    const d = await M.apiForgot('x@example.invalid', mk('throw'));
    return { pass: a === 'sent' && b === 'failed' && c === 'failed' && d === 'failed' && seen.length === 4 && s.url === '/auth/forgot' && s.init.method === 'POST' && J(Object.keys(body)) === J(['email']) && body.email === 'someone-private@example.invalid', detail: J({ a, b, c, d, n: seen.length }) };
  });
  await run('P4', async () => {
    const seen = []; const mk = (res, json) => async (url, init) => { seen.push({ url, init }); if (res === 'throw') throw new Error('offline'); return { ...res, json: async () => json }; };
    const ok1 = await M.apiReset(TOKEN, 'a-long-enough-password', mk({ ok: true, status: 204 }, {}));
    const s = seen[0]; const body = s && JSON.parse(s.init.body);
    const weak = await M.apiReset(TOKEN, 'x', mk({ ok: false, status: 400 }, { error: 'Password must be at least 8 characters' }));
    const inv = await M.apiReset(TOKEN, 'a-long-enough-password', mk({ ok: false, status: 400 }, { error: 'This link has expired or was already used.' }));
    const f1 = await M.apiReset(TOKEN, 'a-long-enough-password', mk({ ok: false, status: 500 }, {}));
    const f2 = await M.apiReset(TOKEN, 'a-long-enough-password', mk('throw'));
    return { pass: ok1 === 'ok' && weak === 'weak' && inv === 'invalid' && f1 === 'failed' && f2 === 'failed' && s.url === '/auth/reset' && s.init.method === 'POST' && J(Object.keys(body).sort()) === J(['password', 'token']), detail: J({ ok1, weak, inv, f1, f2 }) };
  });
  return R;
}

const NEW_KEYS = ['authForgot', 'authForgotHeading', 'authForgotSub', 'authForgotSend', 'authForgotSent', 'authForgotFailed', 'authResetHeading', 'authResetPlaceholder', 'authResetAgainPlaceholder', 'authResetSubmit', 'authResetShort', 'authResetMismatch', 'authResetInvalid', 'authResetFailed', 'authResetDone'];
const real = readSrc('store/passwordReset.ts');
if (!real) {
  for (const k of Object.keys(NAMES)) ok(NAMES[k], false, 'store/passwordReset.ts missing');
  for (const n of ['P5 Arrival: forgot and reset stages, the link, the token read then removed, live regions', 'P6 every new word is declared in all three places and names no Write noun', 'MP1 (mutant) any string accepted as a token is flagged (LANDED)', 'MP2 (mutant) a failed network read as sent is flagged (LANDED)', 'MP3 (mutant) a minimum of 7 is flagged (LANDED)']) ok(n, false, 'store/passwordReset.ts missing');
} else {
  const R = await suite(real);
  for (const k of Object.keys(NAMES)) ok(NAMES[k], R[k].pass, R[k].detail);
  const a = readSrc('components/Arrival.tsx') || '';
  const stages = /type Stage = [^;]*'forgot'[^;]*'reset'|type Stage = [^;]*'reset'[^;]*'forgot'/.test(a) && /stage === 'forgot'/.test(a) && /stage === 'reset'/.test(a);
  const link = /setStage\('forgot'\)/.test(a) && /t\('authForgot'\)/.test(a);
  const tokenFlow = /resetTokenFromSearch\(/.test(a) && /useSearchParams|location\.search/.test(a) && /replace: true|replaceState/.test(a);
  const live = /role="alert"/.test(a) && /role="status"/.test(a);
  ok('P5 Arrival: forgot and reset stages, the link, the token read then removed, live regions', stages && link && tokenFlow && live, J({ stages, link, tokenFlow, live }));
  const terms = readSrc('store/lexicon/terms.ts') || ''; const words = readSrc('store/lexicon/canonical/settings.ts') || ''; const declared = readRoot('docs/cleanup/c13-10c-new.txt') || '';
  const missing = NEW_KEYS.filter((k) => !new RegExp(`'${k}'`).test(terms) || !new RegExp(`^\\s*${k}:`, 'm').test(words) || !new RegExp(`^${k}=`, 'm').test(declared));
  const nouns = NEW_KEYS.filter((k) => { const m = new RegExp(`^\\s*${k}:\\s*(['"\`])(.*)\\1,?\\s*$`, 'm').exec(words); return m && /\b(page|pages|file|files|doc|docs|document|board|boards|card|cards|box|boxes|project|projects)\b/i.test(m[2]); });
  ok('P6 every new word is declared in all three places and names no Write noun', missing.length === 0 && nouns.length === 0, J({ missing, nouns }));

  const mut = async (name, from, to, key) => {
    if (!real.includes(from)) { ok(name, false, 'mutation point not found: ' + from.slice(0, 50)); return; }
    const RM = await suite(real.replace(from, to));
    ok(name, RM[key] && RM[key].pass === false, J({ turnedRed: key }));
  };
  await mut('MP1 (mutant) any string accepted as a token: P1 turns red (LANDED)', 'TOKEN_SHAPE.test(raw)', 'true', 'P1');
  await mut('MP2 (mutant) a failed network read as sent: P3 turns red (LANDED)', "} catch {\n    return 'failed';\n  }\n}\n\n/** spends", "} catch {\n    return 'sent';\n  }\n}\n\n/** spends", 'P3');
  await mut('MP3 (mutant) a minimum of 7: P2 turns red (LANDED)', 'MIN_PASSWORD_LENGTH = 8', 'MIN_PASSWORD_LENGTH = 7', 'P2');
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 300)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nPASSWORD-RESET-UI VERIFY: PASS (${checks.length} checks)` : `\nPASSWORD-RESET-UI VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
