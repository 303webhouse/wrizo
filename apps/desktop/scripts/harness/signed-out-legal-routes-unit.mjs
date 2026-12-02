// TRUST T4, MEND 1 (Fable, Dec 2, 2:15 am): "A signed-out device can't open either notice." SignedOutRouteGuard sends every route but `/` and `/guest` back to the door once a device has signed out, so after "Delete my account" (which signs her out),
// the consent line's two links and the "write to" address led to the sign-in screen. BROWSERLESS: the guard's own code is cut out of App.tsx and RUN on stand-ins (the router's hooks, the signed-out flag), so this tests what the guard DOES.
//   G1  isLegalRoute: /privacy and /terms pass, with a trailing slash or capitals (the router matches both); every other route fails, including look-alikes (/privacy-x, /terms/evil), the door, the guest link and the app's own places
//   G2  the guard on a signed-out device: /privacy and /terms are let through (it renders nothing); /journal, /page/new and a look-alike are still sent to the door; `/` and `/guest` are still let through; an authed device is never bounced
//   G3  the old exemption line is untouched, verbatim (arrival-signin.mjs's B5, B6 and M1 read it), and the new line sits under it
//   G4  LandingGate does not move a signed-in new tab off #/privacy or #/terms: it lands only at the bare front door, and a deep link is left where it is
// Mutants (each asserted to have LANDED and to turn its own check red): MG1 the new line removed from the guard; MG2 the route test becomes a prefix match; MG3 LandingGate's front-door test accepts any address.
// Run: node scripts/harness/signed-out-legal-routes-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const readSrc = (rel) => (fs.existsSync(new URL(`../../src/${rel}`, import.meta.url)) ? lf(fs.readFileSync(new URL(`../../src/${rel}`, import.meta.url), 'utf8')) : null);
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.React } };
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
  G1: 'G1 /privacy and /terms (any case, one trailing slash) pass; every other route and look-alike fails',
  G2: 'G2 on a signed-out device the guard lets the notices through and still sends every other route to the door',
  G3: 'G3 the old exemption line is untouched and the new line sits under it',
  G4: 'G4 LandingGate leaves a signed-in new tab on #/privacy and #/terms where it is',
};

// the guard cut out of App.tsx and run, with the router's hooks and the flag standing in
function guardRunner(appSrc, routesSrc) {
  const start = appSrc.indexOf('function SignedOutRouteGuard'); const end = appSrc.indexOf('function BrandMark');
  if (start < 0 || end < 0) throw new Error('guard not found in App.tsx');
  const js = ts.transpileModule(appSrc.slice(start, end), TS_OPTS).outputText;
  const R = load(routesSrc);
  return ({ pathname, authed, signedOut }) => {
    const React = { createElement: (type, props) => ({ type: 'Navigate', to: props && props.to }) };
    const fn = new Function('useLocation', 'Navigate', 'isSignedOutHere', 'isLegalRoute', 'React', js + '\nreturn SignedOutRouteGuard;')(() => ({ pathname }), 'Navigate', () => signedOut, R.isLegalRoute, React);
    return fn({ authState: authed ? 'authed' : 'anon' });
  };
}

function suite(appSrc, routesSrc, gateSrc) {
  const R = {};
  const run = (k, fn) => { try { R[k] = fn(); } catch (e) { R[k] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; } };
  run('G1', () => {
    const L = load(routesSrc);
    const yes = ['/privacy', '/terms', '/privacy/', '/Terms', '/PRIVACY/'].every((p) => L.isLegalRoute(p) === true);
    const no = ['', '/', '/guest', '/journal', '/page/new', '/privacy-x', '/privacyx', '/terms/evil', '/terms/../journal', '/privacy//', '/x/privacy', '/trash'].every((p) => L.isLegalRoute(p) === false);
    return { pass: yes && no, detail: J({ yes, no }) };
  });
  run('G2', () => {
    const guard = guardRunner(appSrc, routesSrc);
    const through = (p, o = {}) => guard({ pathname: p, authed: false, signedOut: true, ...o }) === null;
    const letThrough = through('/privacy') && through('/terms') && through('/privacy/') && through('/') && through('/guest');
    const bounced = ['/journal', '/page/new', '/privacy-x', '/terms/evil', '/trash'].map((p) => guard({ pathname: p, authed: false, signedOut: true })).every((r) => r && r.type === 'Navigate' && r.to === '/');
    const authedNever = through('/journal', { authed: true }) && through('/privacy', { authed: true });
    const notSignedOutNever = through('/journal', { signedOut: false });
    return { pass: letThrough && bounced && authedNever && notSignedOutNever, detail: J({ letThrough, bounced, authedNever, notSignedOutNever }) };
  });
  run('G3', () => {
    const g = appSrc.slice(appSrc.indexOf('function SignedOutRouteGuard'), appSrc.indexOf('function BrandMark'));
    const oldLine = "if (pathname === '/' || pathname === '/guest') return null;";
    const newLine = 'if (isLegalRoute(pathname)) return null;';
    const imp = /import \{ isLegalRoute \} from '\.\/store\/legalRoutes';/.test(appSrc);
    return { pass: g.includes(oldLine) && g.includes(newLine) && g.indexOf(oldLine) < g.indexOf(newLine) && imp, detail: J({ old: g.includes(oldLine), neu: g.includes(newLine), imp }) };
  });
  run('G4', () => {
    const f = /function atFrontDoor\(\): boolean \{\n([\s\S]*?)\n\}/.exec(gateSrc);
    if (!f) return { pass: false, detail: 'atFrontDoor not found' };
    // the function's body is plain JavaScript (read the address, compare it): run it against a stand-in window
    const at = (hash) => new Function('window', f[1])({ location: { hash } });
    const door = ['', '#', '#/'].every((h) => at(h) === true);
    const deep = ['#/privacy', '#/terms', '#/privacy/', '#/page/abc', '#/?reset=x'].every((h) => at(h) === false);
    const bails = /if \(!atFrontDoor\(\)\) \{ landed = true; return; \}/.test(gateSrc);
    return { pass: door && deep && bails, detail: J({ door, deep, bails }) };
  });
  return R;
}

const routes = readSrc('store/legalRoutes.ts'); const app = readSrc('App.tsx'); const gate = readSrc('components/LandingGate.tsx');
if (!routes || !app || !gate) {
  for (const k of Object.keys(NAMES)) ok(NAMES[k], false, 'store/legalRoutes.ts missing');
  for (const n of ['MG1 (mutant) the new line removed from the guard is flagged (LANDED)', 'MG2 (mutant) a prefix match is flagged (LANDED)', 'MG3 (mutant) a front-door test that accepts any address is flagged (LANDED)']) ok(n, false, 'store/legalRoutes.ts missing');
} else {
  const R = suite(app, routes, gate);
  for (const k of Object.keys(NAMES)) ok(NAMES[k], R[k].pass, R[k].detail);
  const mut = (name, which, from, to, key) => {
    const base = which === 'app' ? app : which === 'routes' ? routes : gate;
    if (!base.includes(from)) { ok(name, false, 'mutation point not found: ' + from.slice(0, 50)); return; }
    const m = base.replace(from, to);
    const RM = suite(which === 'app' ? m : app, which === 'routes' ? m : routes, which === 'gate' ? m : gate);
    ok(name, RM[key] && RM[key].pass === false, J({ turnedRed: key }));
  };
  mut('MG1 (mutant) the new line removed from the guard: G2 turns red (LANDED)', 'app', '  if (isLegalRoute(pathname)) return null;\n', '', 'G2');
  mut('MG2 (mutant) the route test becomes a prefix match: G1 turns red (LANDED)', 'routes', "return p === '/privacy' || p === '/terms';", "return p.startsWith('/privacy') || p.startsWith('/terms');", 'G1');
  mut('MG3 (mutant) a front-door test that accepts any address: G4 turns red (LANDED)', 'gate', "return h === '' || h === '#' || h === '#/';", 'return true;', 'G4');
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 300)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nSIGNED-OUT-LEGAL-ROUTES VERIFY: PASS (${checks.length} checks)` : `\nSIGNED-OUT-LEGAL-ROUTES VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
