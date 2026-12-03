// TRUST - SIGN-OUT CLEARS THE BROWSER'S KEPT COPIES (Fable, Dec 3, 7:08 am: "sign-out sends Clear-Site-Data: "cache": yes, take it"). Pictures and files are served `max-age=31536000, immutable`, so a
// browser could keep them after sign-out. BROWSERLESS and DATABASE-FREE: the real src/auth.ts and src/accountRoutes.ts are transpiled, their routes are caught by a stand-in Router, and the real last
// handler of each is run with a stand-in request and response. No email, address or password is used.
//   S1  POST /auth/logout answers 204, ends the session, clears the cookie, and sends Clear-Site-Data: "cache" (quoted, as the header's rules require) before the answer ends
//   S2  it asks for the cache and nothing more: never "storage" or "*" (they would erase her words and waiting files on the device), never "cookies"
//   S3  POST /api/account/delete with the word signs her out the same way, with the same header
//   S4  a delete refused (the wrong word) signs nobody out and sends no such header
//   S5  no other server file sends the header: an ordinary reply never empties the browser's cache
// Mutants (each asserted to have LANDED and to turn its own check red): MS1 logout without the header; MS2 the header asks for everything; MS3 delete without the header.
// Run: node apps/server/scripts/harness/signout-clear.mjs
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const serverDir = new URL('../../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const src = (rel) => readFileSync(join(serverDir, rel), 'utf8').split('\r\n').join('\n');
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } };
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);

// anything a route file imports that this check does not care about: callable, and every property is itself
const anything = () => {
  const f = function () { return p; };
  const p = new Proxy(f, { get: (_t, k) => (k === '__esModule' ? false : k === 'then' ? undefined : k === Symbol.toPrimitive ? () => '' : p), apply: () => p, construct: () => p });
  return p;
};

/** run a route file and hand back, for each "METHOD path", the last handler it registered */
function routesOf(text) {
  const routes = {};
  const router = () => {
    const r = { use() { return r; } };
    for (const method of ['get', 'post', 'put', 'patch', 'delete']) r[method] = (path, ...handlers) => { routes[`${method.toUpperCase()} ${path}`] = handlers[handlers.length - 1]; return r; };
    return r;
  };
  const stubs = {
    express: { Router: router },
    bcryptjs: Object.assign(anything(), { default: { hashSync: () => '', compare: async () => false } }),
    './asyncHandler': { asyncHandler: (fn) => fn },
    './rateLimit': { rateLimit: () => (_q, _s, next) => next() },
    './accountDelete': { softDeleteAccount: async () => true },
    './accountTables': { ACCOUNT_TABLES: [], EXPORT_NEVER: [], EXPORT_COLUMNS: {}, DELETE_GRACE_DAYS: 14 },
  };
  const out = ts.transpileModule(text, TS_OPTS).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => (p in stubs ? stubs[p] : anything()), m, m.exports);
  return routes;
}

/** run one handler; what came back, in the order it happened */
async function call(handler, body = {}) {
  const seen = { status: null, headers: {}, ended: false, destroyed: false, clearedCookie: null, order: [] };
  const res = {
    setHeader(k, v) { seen.headers[k.toLowerCase()] = v; seen.order.push('header:' + k.toLowerCase()); return res; },
    set(k, v) { return res.setHeader(k, v); },
    status(n) { seen.status = n; return res; },
    json() { seen.ended = true; seen.order.push('end'); return res; },
    end() { seen.ended = true; seen.order.push('end'); return res; },
    sendStatus(n) { seen.status = n; return res.end(); },
    clearCookie(name) { seen.clearedCookie = name; return res; },
  };
  const req = { body, session: { userId: 'u-stand-in', destroy(done) { seen.destroyed = true; done(); } } };
  await handler(req, res, () => {});
  await new Promise((r) => setTimeout(r, 0));
  return seen;
}

const HEADER = 'clear-site-data';
const signedOut = (s) => s.status === 204 && s.ended && s.destroyed && s.clearedCookie === 'connect.sid';
const clears = (s) => s.headers[HEADER] === '"cache"' && s.order.indexOf('header:' + HEADER) >= 0 && s.order.indexOf('header:' + HEADER) < s.order.indexOf('end');
const onlyCache = (s) => s.headers[HEADER] === '"cache"';

async function runSuite(authText, accountText) {
  const out = {};
  const run = async (key, fn) => { try { out[key] = await fn(); } catch (e) { out[key] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; } };
  await run('S1', async () => { const s = await call(routesOf(authText)['POST /logout']); return { pass: signedOut(s) && clears(s), detail: J(s) }; });
  await run('S2', async () => {
    const a = await call(routesOf(authText)['POST /logout']);
    const d = await call(routesOf(accountText)['POST /account/delete'], { confirm: 'delete' });
    return { pass: onlyCache(a) && onlyCache(d), detail: J({ logout: a.headers[HEADER] ?? null, delete: d.headers[HEADER] ?? null }) };
  });
  await run('S3', async () => { const s = await call(routesOf(accountText)['POST /account/delete'], { confirm: 'delete' }); return { pass: signedOut(s) && clears(s), detail: J(s) }; });
  await run('S4', async () => { const s = await call(routesOf(accountText)['POST /account/delete'], { confirm: 'no' }); return { pass: s.status === 400 && !s.destroyed && !(HEADER in s.headers), detail: J(s) }; });
  return out;
}

const authText = src('src/auth.ts');
const accountText = src('src/accountRoutes.ts');
const label = {
  S1: 'S1 POST /auth/logout signs her out and sends Clear-Site-Data: "cache" before the answer ends',
  S2: 'S2 sign-out asks for the cache and nothing more',
  S3: 'S3 POST /api/account/delete signs her out with the same header',
  S4: 'S4 a refused delete signs nobody out and sends no such header',
};
const R = await runSuite(authText, accountText);
for (const k of Object.keys(label)) ok(label[k], R[k].pass, R[k].detail);

const senders = readdirSync(join(serverDir, 'src'), { recursive: true }).map(String).filter((f) => f.endsWith('.ts') && /['"`]Clear-Site-Data['"`]/i.test(src(join('src', f)))).sort();
ok('S5 only the sign-out routes\' two files send the header', J(senders) === J(['accountRoutes.ts', 'auth.ts']), J(senders));

const LINE = /\n[ \t]*res\.setHeader\('Clear-Site-Data', '"cache"'\);/;
const mut = async (name, key, a, d) => {
  if (a === authText && d === accountText) { ok(name, false, 'mutation point not found'); return; }
  const M = await runSuite(a, d);
  ok(name, M[key].pass === false, J({ turnedRed: key }));
};
await mut('MS1 (mutant) logout without the header: S1 turns red (LANDED)', 'S1', authText.replace(LINE, ''), accountText);
await mut('MS2 (mutant) the header asks for everything: S2 turns red (LANDED)', 'S2', authText.replace(`'"cache"'`, `'"*"'`), accountText);
await mut('MS3 (mutant) delete without the header: S3 turns red (LANDED)', 'S3', authText, accountText.replace(LINE, ''));

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 300)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nSIGNOUT-CLEAR VERIFY: PASS (${checks.length} checks)` : `\nSIGNOUT-CLEAR VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
