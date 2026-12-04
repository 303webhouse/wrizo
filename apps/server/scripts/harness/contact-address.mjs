// TRUST T4 - THE CONTACT ADDRESS (Fable, Dec 1, 3:26 pm: "Nick types it into Railway as a setting the privacy page reads. It's never written into a file, a doc or a chat."). BROWSERLESS and DATABASE-FREE.
// The real src/contactAddress.ts is transpiled and run; the other files are read as text. No real address is used or printed; the examples are on a name that can never be real.
//   K1  the setting: a plain address is accepted (trimmed); anything else reads as unset: empty, no @, no dot after it, spaces, two @, angle brackets, a line break (a mail-header trick), or over 254 characters
//   K2  the public reply is exactly { contact } and nothing else, and unset is { contact: null }
//   K3  the wiring: env.ts reads CONTACT_EMAIL through the validator; the route is GET /contact on a public router mounted at /auth (never under /api, whose routers all demand a sign-in); .env.example names the setting with a placeholder, never an address
//   K4  no address in any file this change touches: the route, the validator, the example and the legal text carry no address-shaped string (the only allowed shapes are ones on .invalid, example or your-domain)
// Mutants (each asserted to have LANDED and to turn its own check red): MK1 the validator accepts anything; MK2 the reply carries an extra field.
// Run: node apps/server/scripts/harness/contact-address.mjs
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const root = new URL('../../../../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const lf = (s) => s.split('\r\n').join('\n');
const src = (rel) => (existsSync(join(root, rel)) ? lf(readFileSync(join(root, rel), 'utf8')) : null);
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

const NAMES = {
  K1: 'K1 a plain address is accepted trimmed; every other shape reads as unset',
  K2: 'K2 the public reply is exactly { contact }, and unset is null',
};
function suite(text) {
  const R = {};
  const run = (k, fn) => { try { R[k] = fn(); } catch (e) { R[k] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; } };
  const M = load(text);
  run('K1', () => {
    const good = M.contactFromSetting('  hello@example.invalid ') === 'hello@example.invalid' && M.contactFromSetting('a.b+c@sub.example.invalid') === 'a.b+c@sub.example.invalid';
    const bad = [undefined, null, '', '   ', 'no-at-sign', 'a@b', 'two words@example.invalid', 'a@@example.invalid', 'a@b@example.invalid', '<x>@example.invalid', 'a@example.invalid\nBcc: z@example.invalid', `${'a'.repeat(250)}@example.invalid`].every((v) => M.contactFromSetting(v) === null);
    return { pass: good && bad, detail: J({ good, bad }) };
  });
  run('K2', () => {
    const a = M.contactReply('hello@example.invalid'); const b = M.contactReply(null);
    return { pass: J(Object.keys(a)) === J(['contact']) && a.contact === 'hello@example.invalid' && J(b) === J({ contact: null }), detail: J({ a, b }) };
  });
  return R;
}

const real = src('apps/server/src/contactAddress.ts');
if (!real) {
  for (const k of Object.keys(NAMES)) ok(NAMES[k], false, 'src/contactAddress.ts missing');
  for (const n of ['K3 the wiring: env, a public route under /auth, the example names the setting only', 'K4 no address-shaped string in the files this change touches', 'MK1 (mutant) a validator that accepts anything is flagged (LANDED)', 'MK2 (mutant) a reply with an extra field is flagged (LANDED)']) ok(n, false, 'src/contactAddress.ts missing');
} else {
  const R = suite(real);
  for (const k of Object.keys(NAMES)) ok(NAMES[k], R[k].pass, R[k].detail);
  const env = src('apps/server/src/env.ts') || ''; const routes = src('apps/server/src/contactRoutes.ts') || ''; const index = src('apps/server/src/index.ts') || ''; const example = src('apps/server/.env.example') || '';
  // PARKED (Dec 3: env.ts importing a file of ours crashed the 14 checks that load env.ts alone, so the address is validated where it is served), the old line verbatim:
  //   const envOk = /contactFromSetting\(process\.env\.CONTACT_EMAIL\)/.test(env);
  // SUCCESSOR: env.ts holds the setting as typed and imports no file of ours; the route reads it through the validator.
  const envOk = /contactEmail: process\.env\.CONTACT_EMAIL \?\? null/.test(env) && !/from '\.\.?\//.test(env) && /contactReply\(contactFromSetting\(env\.contactEmail\)\)/.test(src('apps/server/src/contactRoutes.ts') || '');
  const routeOk = /get\('\/contact'/.test(routes) && /contactReply\(/.test(routes) && /app\.use\('\/auth', contactRouter\)/.test(index) && !/app\.use\('\/api', contactRouter\)/.test(index);
  const exampleOk = /CONTACT_EMAIL/.test(example) && !/^\s*CONTACT_EMAIL=\S*@(?!your-domain)/m.test(example);
  ok('K3 the wiring: env, a public route under /auth, the example names the setting only', envOk && routeOk && exampleOk, J({ envOk, routeOk, exampleOk }));
  const SHAPE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g;
  const allowed = (a) => /\.invalid$|@example\.|@your-domain|@your\.domain/.test(a);
  const files = ['apps/server/src/contactAddress.ts', 'apps/server/src/contactRoutes.ts', 'apps/server/.env.example', 'apps/desktop/src/store/legalText.ts', 'apps/desktop/src/store/legalFacts.ts', 'apps/desktop/src/store/contact.ts', 'apps/desktop/src/pages/LegalPage.tsx'];
  const found = [];
  for (const f of files) { const t = src(f); if (t) for (const m of t.match(SHAPE) ?? []) if (!allowed(m)) found.push(`${f}: ${m.slice(0, 40)}`); }
  ok('K4 no address-shaped string in the files this change touches', found.length === 0 && files.every((f) => src(f) !== null || f.includes('legal') || f.includes('contact.ts') || f.includes('LegalPage')), J(found));

  const mut = (name, from, to, key) => {
    if (!real.includes(from)) { ok(name, false, 'mutation point not found: ' + from.slice(0, 50)); return; }
    const RM = suite(real.replace(from, to));
    ok(name, RM[key] && RM[key].pass === false, J({ turnedRed: key }));
  };
  mut('MK1 (mutant) a validator that accepts anything: K1 turns red (LANDED)', 'return ADDRESS_SHAPE.test(address) ? address : null;', 'return address === undefined || address === null ? null : String(address);', 'K1');
  mut('MK2 (mutant) a reply with an extra field: K2 turns red (LANDED)', 'return { contact };', 'return { contact, note: 1 };', 'K2');
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 300)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nCONTACT-ADDRESS VERIFY: PASS (${checks.length} checks)` : `\nCONTACT-ADDRESS VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
