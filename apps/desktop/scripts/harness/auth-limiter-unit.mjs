// THE /auth LIMITER, NARROWED TO WHAT GUESSES (TRUST, Fable Dec 6, 4:55 am: "GO, one tip, the figures as you set them (60, 10, 300)"; the four conditions).
// Before: authRouter.use(rateLimit(20, 60_000)) put register, login, logout, /me and signup-status in ONE bucket, twenty a minute for an address. Every start of the app, every window and the phone asks /auth/me,
// so a class, an office or a writing group behind one address was refused sign-in, and a start that drew the 429 was read as "no connection" and showed the doors as if signed out.
// Browserless: the real rateLimit.ts is transpiled and run; auth.ts, api.ts, App.tsx and the words are read as text. The behaviour on a real server is auth-limiter-pg-ci.mjs.
//   A1 a refusal says when to come back: the 429 carries Retry-After, a whole number of seconds, 1 to the window
//   A2 each key has its own count (an asker with a session does not spend an address's count)
//   A3 the store of keys is bounded: a key whose window ended is gone (the map does not grow with every key ever seen)
//   A4 auth.ts: login and register (the two that guess) share ONE limiter of 60 a minute per address; nothing else sits under it
//   A5 auth.ts: /me, /logout and /signup-status sit under a loose limiter of 300 a minute, keyed by the account when there is one, else the address; /me is NOT under the guessing one
//   A6 auth.ts: the old shared bucket (authRouter.use(rateLimit(20, 60_000))) is gone
//   A7 auth.ts: the per-email throttle holds a HASH of the address (trimmed, lower-cased, keyed with a random per-process key), never the address; no log or error line names an email
//   A8 auth.ts: a refusal by the email throttle says the same thing whether or not the account exists, and carries Retry-After
//   A9 api.ts and App.tsx: a 429 at start is "busy", not "unreachable" and never the doors; boot keeps its loading screen, retries after Retry-After, and offers "Try again" after a while
//   A11 one ask at a time: "Try again" pressed while an ask is held, then both come back: the start's path runs ONCE, in either order
//   A12 one retry chain: a busy answer to an older ask schedules nothing; only the latest ask's busy answer sets the one timer, and "Try again" cancels the pending one
//   A13 after the wait the line shows (onLong true after afterMs of busy answers) and goes with the first real answer
//   A10 the two new lines of words (the busy line, "Try again") are declared in the words, the term list and the declared-new file
// Mutants (each asserted to have LANDED and to turn its own check red): ML1 the shared bucket back; ML2 an email held as the address; ML3 /me under the guessing limiter; ML4 a refusal with no Retry-After; ML5 the start's ask without its counter.
// Run: node scripts/harness/auth-limiter-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const rd = (url) => (fs.existsSync(url) ? lf(fs.readFileSync(url, 'utf8')) : null);
const srcD = (rel) => rd(new URL(`../../src/${rel}`, import.meta.url));
const srcR = (rel) => rd(new URL(`../../../../${rel}`, import.meta.url));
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

const rlSrc = srcR('apps/server/src/rateLimit.ts');
const authSrc = srcR('apps/server/src/auth.ts');
const apiSrc = srcD('store/api.ts');
const appSrc = srcD('App.tsx');
const wordsSrc = srcD('store/lexicon/canonical/settings.ts');
const termsSrc = srcD('store/lexicon/terms.ts');
const newSrc = srcR('docs/cleanup/c13-10c-new.txt');
const askSrc = srcD('store/startAsk.ts');

function fakeRes() {
  const r = { code: 200, headers: {}, body: null };
  r.status = (c) => { r.code = c; return r; };
  r.setHeader = (k, v) => { r.headers[k.toLowerCase()] = String(v); return r; };
  r.json = (b) => { r.body = b; return r; };
  return r;
}

function suite(rl, auth, api, app, words, terms, declared, askText) {
  const R = {};
  const run = (k, fn) => { try { R[k] = fn(); } catch (e) { R[k] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; } };
  const RL = load(rl);
  const hit = (limiter, ip) => { const res = fakeRes(); let passed = false; limiter({ ip, socket: { remoteAddress: ip } }, res, () => { passed = true; }); return { passed, res }; };

  run('A1', () => {
    const lim = RL.rateLimit(2, 60_000);
    hit(lim, '1.1.1.1'); hit(lim, '1.1.1.1');
    const third = hit(lim, '1.1.1.1');
    const after = Number(third.res.headers['retry-after']);
    return { pass: !third.passed && third.res.code === 429 && Number.isInteger(after) && after >= 1 && after <= 60, detail: J({ code: third.res.code, retryAfter: third.res.headers['retry-after'] }) };
  });
  run('A2', () => {
    const lim = RL.rateLimit(1, 60_000, (req) => req.k);
    const a1 = lim({ k: 'u:1' }, fakeRes(), () => {}); void a1;
    let second = false; const r = fakeRes(); lim({ k: 'u:2' }, r, () => { second = true; });
    let again = false; const r3 = fakeRes(); lim({ k: 'u:1' }, r3, () => { again = true; });
    return { pass: second && !again && r3.code === 429, detail: J({ second, again, code: r3.code }) };
  });
  run('A3', () => {
    const real = Date.now; let now = 1_000_000;
    Date.now = () => now;
    try {
      const lim = RL.rateLimit(1, 1000, (req) => req.k);
      for (let i = 0; i < 50; i += 1) lim({ k: 'k' + i }, fakeRes(), () => {});
      now += 2000;
      lim({ k: 'late' }, fakeRes(), () => {});
      // a key whose window ended gets a fresh count; the map is swept on every call (read from the source: the sweep deletes every other expired key)
      const swept = /for \(const \[k, v\] of hits\) \{\s*if \(now - v\.windowStart >= windowMs\) hits\.delete\(k\);/.test(rl);
      let again = false; lim({ k: 'k0' }, fakeRes(), () => { again = true; });
      return { pass: swept && again, detail: J({ swept, again }) };
    } finally { Date.now = real; }
  });
  run('A4', () => {
    const one = (auth.match(/const guessLimiter = rateLimit\(60, 60_000\);/g) || []).length === 1;
    const mount = /authRouter\.use\(\['\/login', '\/register'\], guessLimiter\);/.test(auth);
    const notUnder = !/authRouter\.use\(\[[^\]]*'\/me'[^\]]*\], guessLimiter\)/.test(auth);
    return { pass: one && mount && notUnder, detail: J({ one, mount, notUnder }) };
  });
  run('A5', () => {
    const made = /const readLimiter = rateLimit\(300, 60_000, askerKey\);/.test(auth);
    const mount = /authRouter\.use\(\['\/me', '\/logout', '\/signup-status'\], readLimiter\);/.test(auth);
    const key = /function askerKey\(req: Request\): string \{[^}]*req\.session\?\.userId[^}]*req\.ip/.test(auth);
    return { pass: made && mount && key, detail: J({ made, mount, key }) };
  });
  run('A6', () => ({ pass: !/authRouter\.use\(rateLimit\(20, 60_000\)\);/.test(auth), detail: '' }));
  run('A7', () => {
    const keyFn = /function emailKey\(email: string\): string \{\s*return createHmac\('sha256', EMAIL_KEY\)\.update\(email\)\.digest\('hex'\);/.test(auth) && /const EMAIL_KEY = randomBytes\(32\);/.test(auth);
    const used = !/failedLogins\.(get|set|delete)\(email\b/.test(auth) && (auth.match(/failedLogins\.(get|set|delete)\(emailKey\(/g) || []).length >= 3;
    const noLog = !/console\.(log|error|warn|info)\([^)]*email/i.test(auth);
    return { pass: keyFn && used && noLog, detail: J({ keyFn, used, noLog }) };
  });
  run('A8', () => {
    const block = /if \(isLoginThrottled\(email\)\) \{([\s\S]*?)\n  \}/.exec(auth)?.[1] ?? '';
    const sameWords = /Too many attempts\. Try again in a moment\./.test(block);
    const after = /res\.setHeader\('Retry-After', String\(THROTTLE_INTERVAL_MS \/ 1000\)\)/.test(block);
    const before = auth.indexOf('isLoginThrottled(email)') < auth.indexOf('select id, email, pass_hash, name from users');
    return { pass: sameWords && after && before, detail: J({ sameWords, after, before }) };
  });
  run('A9', () => {
    const apiBusy = /\{ kind: 'busy'; retryAfter: number \}/.test(api) && /res\.status === 429/.test(api) && /headers\.get\('Retry-After'\)/.test(api);
    const bootBusy = /who\.kind === 'busy'/.test(askText) && /createStartAsk\(\{ ask: apiWho/.test(app) && /onLong: setStartBusy/.test(app);
    const notDoors = !/who\.kind === 'unreachable' \|\| who\.kind === 'busy'/.test(app) && !/who\.kind === 'busy'/.test(app);
    const tryAgain = /startBusyTry/.test(app) || fs.existsSync(new URL('../../src/components/StartBusy.tsx', import.meta.url));
    return { pass: apiBusy && bootBusy && notDoors && tryAgain, detail: J({ apiBusy, bootBusy, notDoors, tryAgain }) };
  });
  run('A10', () => {
    const w = /startBusy: '[^']+'/.test(words) && /startBusyTry: 'Try again'/.test(words);
    const t = /'startBusy' \| 'startBusyTry'/.test(terms) || (/'startBusy'/.test(terms) && /'startBusyTry'/.test(terms));
    const d = /^startBusy=/m.test(declared) && /^startBusyTry=Try again$/m.test(declared);
    return { pass: w && t && d, detail: J({ w, t, d }) };
  });
  return R;
}

async function askRows(askText) {
  const out = {};
  const Ask = load(askText);
  const held = () => { const calls = []; const ask = () => new Promise((resolve) => { calls.push(resolve); }); return { ask, calls }; };
  const timers = () => { const t = { pending: [], set: (fn, ms) => { const h = { fn, ms, live: true }; t.pending.push(h); return h; }, clear: (h) => { h.live = false; } }; return t; };
  const tick = () => new Promise((r) => setTimeout(r, 0));
  const user = { kind: 'user', user: { id: 'u' } };
  try {
    for (const order of ['older first', 'newer first']) {
      const h = held(); const heard = []; const t = timers();
      const a = Ask.createStartAsk({ ask: h.ask, afterMs: 1000, onLong: () => {}, onAnswer: (w) => heard.push(w), setTimer: t.set, clearTimer: t.clear });
      a.start(); a.again();   // an ask is held; "Try again" is pressed; a second ask is held
      if (order === 'older first') { h.calls[0](user); h.calls[1](user); } else { h.calls[1](user); h.calls[0](user); }
      await tick();
      out['A11 ' + order] = heard.length === 1;
    }
    {
      const h = held(); const t = timers(); const heard = [];
      const a = Ask.createStartAsk({ ask: h.ask, afterMs: 1000, onLong: () => {}, onAnswer: (w) => heard.push(w), setTimer: t.set, clearTimer: t.clear });
      a.start(); a.again();   // two asks held
      h.calls[0]({ kind: 'busy', retryAfter: 1 }); await tick();   // the OLDER ask is told to wait: nothing is scheduled
      const afterStale = t.pending.filter((x) => x.live).length;
      h.calls[1]({ kind: 'busy', retryAfter: 1 }); await tick();   // the latest ask is told to wait: ONE timer
      const afterLatest = t.pending.filter((x) => x.live).length;
      a.again(); await tick();   // "Try again": the pending timer is cancelled, a new ask is held
      const afterAgain = t.pending.filter((x) => x.live).length;
      out.A12 = afterStale === 0 && afterLatest === 1 && afterAgain === 0 && h.calls.length === 3 && heard.length === 0;
    }
    {
      const h = held(); const t = timers(); const longs = []; let clock = 1000; const heard = [];
      const a = Ask.createStartAsk({ ask: h.ask, afterMs: 30000, onLong: (v) => longs.push(v), onAnswer: (w) => heard.push(w), now: () => clock, setTimer: t.set, clearTimer: t.clear });
      a.start(); h.calls[0]({ kind: 'busy', retryAfter: 1 }); await tick();
      clock = 32000; t.pending[0].fn(); h.calls[1]({ kind: 'busy', retryAfter: 1 }); await tick();
      const shown = longs.includes(true);
      t.pending[1].fn(); h.calls[2](user); await tick();
      out.A13 = shown && longs[longs.length - 1] === false && heard.length === 1;
    }
  } catch (e) { out.threw = String(e && e.message).slice(0, 160); }
  return out;
}

const NAMES = {
  A1: 'A1 a refusal says when to come back (Retry-After, whole seconds, 1 to the window)',
  A2: 'A2 each key has its own count',
  A3: 'A3 the store of keys is bounded: an ended window leaves no key behind',
  A4: 'A4 login and register share one limiter of 60 a minute per address, and nothing else is under it',
  A5: 'A5 /me, /logout and /signup-status sit under a loose limiter of 300 a minute keyed by account, else address',
  A6: 'A6 the old shared bucket of twenty is gone',
  A7: 'A7 the per-email throttle holds a hash, never the address, and no log names an email',
  A8: 'A8 an email refusal reads the same whether or not the account exists, and says when to come back',
  A9: 'A9 a 429 at start is "busy": no doors, a retry after Retry-After, "Try again" after a while',
  A10: 'A10 the two new lines of words are declared in the words, the term list and the declared-new file',
};

if (!rlSrc || !authSrc || !apiSrc || !appSrc || !wordsSrc || !termsSrc || newSrc === null || !askSrc) {
  for (const k of Object.keys(NAMES)) ok(NAMES[k], false, 'a source file is missing');
} else {
  const R = suite(rlSrc, authSrc, apiSrc, appSrc, wordsSrc, termsSrc, newSrc, askSrc);
  for (const k of Object.keys(NAMES)) ok(NAMES[k], R[k].pass, R[k].detail);
  const AR = await askRows(askSrc);
  ok('A11 one ask at a time: "Try again" during a held ask, both answers come back, the start runs once (either order)', AR['A11 older first'] === true && AR['A11 newer first'] === true && !AR.threw, J(AR));
  ok('A12 one retry chain: an older ask\'s busy answer schedules nothing, the latest sets one timer, "Try again" cancels it', AR.A12 === true, J(AR));
  ok('A13 after the wait the line shows, and goes with the first real answer', AR.A13 === true, J(AR));

  // mutants: each must LAND (change the text) and turn its own check red
  const mut = (name, key, make) => {
    const m = make();
    const landed = m.text !== m.from;
    const r = suite(...m.args);
    ok(`${name} (mutant): ${key} turns red (LANDED)`, landed && r[key].pass === false, J({ landed, turnedRed: key, was: r[key].pass }));
  };
  mut('ML1 the shared bucket back', 'A6', () => { const t = authSrc.replace("authRouter.use(['/login', '/register'], guessLimiter);", "authRouter.use(rateLimit(20, 60_000));\nauthRouter.use(['/login', '/register'], guessLimiter);"); return { text: t, from: authSrc, args: [rlSrc, t, apiSrc, appSrc, wordsSrc, termsSrc, newSrc, askSrc] }; });
  mut('ML2 an email held as the address', 'A7', () => { const t = authSrc.replace('failedLogins.get(emailKey(email))', 'failedLogins.get(email)'); return { text: t, from: authSrc, args: [rlSrc, t, apiSrc, appSrc, wordsSrc, termsSrc, newSrc, askSrc] }; });
  mut('ML3 /me under the guessing limiter', 'A4', () => { const t = authSrc.replace("authRouter.use(['/login', '/register'], guessLimiter);", "authRouter.use(['/login', '/register', '/me'], guessLimiter);"); return { text: t, from: authSrc, args: [rlSrc, t, apiSrc, appSrc, wordsSrc, termsSrc, newSrc, askSrc] }; });
  {
    const m = askSrc.replace('if (!live || mine !== latest) return;', 'if (!live) return;');
    const r = await askRows(m);
    ok('ML5 the start\'s ask without its counter (mutant): A11 turns red (LANDED)', m !== askSrc && !(r['A11 older first'] === true && r['A11 newer first'] === true), J({ landed: m !== askSrc, r }));
  }
  mut('ML4 a refusal with no Retry-After', 'A1', () => { const t = rlSrc.replace(/res\.setHeader\('Retry-After'[^\n]*\n/, ''); return { text: t, from: rlSrc, args: [t, authSrc, apiSrc, appSrc, wordsSrc, termsSrc, newSrc, askSrc] }; });
}

for (const c of checks) process.stdout.write(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass || !c.detail ? '' : '  ' + c.detail}\n`);
const failed = checks.filter((c) => !c.pass).length;
process.stdout.write(`\nAUTH-LIMITER VERIFY: ${failed ? 'FAIL' : 'PASS'}${failed ? ` - ${failed}/${checks.length} failed` : ` (${checks.length} checks)`}\n`);
process.exit(failed ? 1 : 0);
