// TRUST: THE SIGNER, SECOND SLICE, THE SIGN-IN, on a real Postgres (identity draft 1, signed Nov 4, and its appendix; the ten-line plan of Dec 30, lines 4, 8 and 9; Fable, 7:34 pm: "yes to the ten lines").
// The server's own session, sign-in routes and signer are run here, with a stand-in Read that makes its own PKCE and follows the redirects by hand. Keys, secrets and writers are made for this run.
//   N0  the sign-in exists (apps/server/src/signerSignIn.ts)
//   G1  with no signer or no client there is no sign-in address, and the switch off means none whatever is set
//   G2  a client setting is read exactly; a broken one is no client
//   G3  an unknown client, or a return address not on the exact list, is refused plainly and never redirected
//   G4  a wrong ask goes back to Read with an error and its state, and no code
//   G5  not signed in: to Wrizo's own sign-in (/?back=read), the ask kept where only the sign-in path sees it; prompt=none goes back with login_required
//   G6  she signs in on Wrizo and /oauth/resume finishes that same ask; the kept ask is then gone, and resume with nothing kept (Back, or ten minutes gone) takes her into Wrizo
//   G7  signed in already: a code at once
//   G8  the token answer: an ID token that verifies with the published key, exactly its claims: her address where Read asked for it, never said to be checked; no name, no account id anywhere
//   G8b a Read that does not ask for her address is not given it, in the token or at userinfo
//   G9  a code works once
//   G10 a wrong client secret, a wrong verifier and another return address are refused
//   G11 another client cannot redeem her code
//   G12 a code is dead after sixty seconds
//   G13 userinfo: the same her, with the theme as it is now; a wrong or old token is refused
//   G14 signed out of Wrizo: an unredeemed code and a live token are refused
//   G15 a deleted account gets no code, no token and no userinfo
//   G16 the same writer is the same id each time; another writer is another
//   G17 no cross-site header, and what carries a token is not stored
//   G18 nothing secret is written to the log
//   M1-M3 (mutants) the PKCE comparison, the one use and the exact return address each turn a check red when removed
//   G19 the server mounts it after the session
//   G20 too many asks in a minute are told to wait
//
// SAFETY: it refuses to run unless DATABASE_URL names a database on THIS machine (signer-signin-pg-ci.mjs makes a throwaway one on a hosted runner).
//   DATABASE_URL=postgres://<role>:<password>@127.0.0.1:5432/<empty db> node apps/server/scripts/signer-signin-pg.mjs
import { createHash, createPublicKey, generateKeyPairSync, randomBytes, verify } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadServer, swap, svRequire, SERVER_SRC } from './tutor-eval/load-server.mjs';

let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const out = process.stdout.write.bind(process.stdout);
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; out(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}\n`); };
const done = () => { out(`\nSIGNER-SIGNIN-PG VERIFY: ${fails ? `FAIL - ${fails}/${count}` : `PASS (${count} checks)`}\n`); process.exit(fails ? 1 : 0); };

const url = process.env.DATABASE_URL || '';
let host = '';
try { host = new URL(url).hostname; } catch { /* not a URL */ }
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) { console.error('SIGNER-SIGNIN-PG: refused. DATABASE_URL must name a database on this machine.'); process.exit(2); }
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'local-check-secret';
process.env.NODE_ENV = 'test';

// everything the server would log is kept, for G18
const said = [];
for (const how of ['log', 'warn', 'error', 'info']) console[how] = (...a) => { said.push(a.map(String).join(' ')); };

const FILES = ['env.ts', 'db.ts', 'migrate.ts', 'asyncHandler.ts', 'logSafe.ts', 'rateLimit.ts', 'passwordHash.ts', 'auth.ts', 'session.ts', 'signer.ts', 'signerSignIn.ts'];
const ts = svRequire('typescript');
const express = svRequire('express');
const opened = [], scratch = [];
/** loadServer stands auth and the rate limiter in; here they are the real ones */
function load(mutate = {}) {
  const s = loadServer({ files: FILES, mutate });
  scratch.push(s);
  for (const f of ['rateLimit.ts', 'auth.ts']) fs.writeFileSync(path.join(s.tmp, f.replace(/\.ts$/, '.js')), ts.transpileModule(fs.readFileSync(path.join(SERVER_SRC, f), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText);
  return s;
}

const s = load();
if (!s.has('signerSignIn.ts')) { ok('N0 the sign-in exists (apps/server/src/signerSignIn.ts)', false, 'no such file yet'); s.cleanup(); done(); }
ok('N0 the sign-in exists (apps/server/src/signerSignIn.ts)', true);

const KEY = generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ format: 'jwk' });
const ID_SECRET = randomBytes(32).toString('base64url');
const ISSUER = 'https://wrizo.check.invalid';
const sha = (v) => createHash('sha256').update(v).digest('base64url');
const CLIENT = { id: 'wrizo-read-check', secret: randomBytes(32).toString('base64url'), back: 'https://read.check.invalid/auth/wrizo/return' };
const OTHER = { id: 'wrizo-read-other', secret: randomBytes(32).toString('base64url'), back: 'https://other.check.invalid/auth/wrizo/return' };
const clientLine = (c) => J({ id: c.id, secretHash: sha(c.secret), returnTo: [c.back], eventsTo: `${new URL(c.back).origin}/api/v1/events/account-deleted` });
const spent = [CLIENT.secret, OTHER.secret, ID_SECRET, KEY.d];   // every secret, code and token made, for G18

let clock = Date.now();
const now = () => clock;

/** one server, made as index.ts makes it: the public signer before the session, the sign-in after it */
async function start(mods, { withClients = true } = {}) {
  const { pool } = mods.load('db.ts');
  const signerMod = mods.load('signer.ts');
  const signIn = mods.load('signerSignIn.ts');
  const signer = signerMod.readSigner({ issuer: ISSUER, key: J(KEY), idSecret: ID_SECRET });
  const clients = [signIn.readClient(clientLine(CLIENT)), signIn.readClient(clientLine(OTHER))];
  const app = express();
  app.use(express.json({ limit: '5mb' }));
  app.use(signerMod.signerPublicRouter(signer));
  app.use(mods.load('session.ts').sessionMiddleware);
  app.use('/auth', mods.load('auth.ts').authRouter);
  app.use(signIn.signerSignInRouter(withClients ? { signer, clients, db: pool, now } : null));
  app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
  app.use((err, _req, res, _next) => { said.push('SERVER ERROR ' + String(err && err.message)); res.status(500).json({ error: 'Internal server error' }); });
  const srv = await new Promise((resolve) => { const x = app.listen(0, '127.0.0.1', () => resolve(x)); });
  opened.push({ srv, pool });
  return { base: `http://127.0.0.1:${srv.address().port}`, pool, signer, signerMod, signIn };
}

/** a browser with its cookies, that follows nothing by itself */
function browser(base) {
  const jar = new Map();
  const go = async (to, { method = 'GET', body, headers = {} } = {}) => {
    const cookie = [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
    const r = await fetch(to.startsWith('http') ? to : base + to, { method, redirect: 'manual', headers: { ...(cookie ? { cookie } : {}), ...(body ? { 'content-type': 'application/json' } : {}), ...headers }, body: body ? J(body) : undefined });
    const set = r.headers.getSetCookie();
    for (const c of set) {
      const [pair] = c.split(';'); const at = pair.indexOf('='); const k = pair.slice(0, at), v = pair.slice(at + 1);
      if (!v || /Expires=Thu, 01 Jan 1970/i.test(c)) jar.delete(k); else jar.set(k, v);
    }
    const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch { /* not JSON */ }
    return { status: r.status, text, json, location: r.headers.get('location'), set, headers: r.headers };
  };
  go.jar = jar;
  return go;
}

const pkce = () => { const verifier = randomBytes(32).toString('base64url'); return { verifier, challenge: sha(verifier) }; };
function ask(client = CLIENT, more = {}, drop = []) {
  const p = pkce();
  const q = { response_type: 'code', client_id: client.id, redirect_uri: client.back, scope: 'openid email wrizo.theme', state: randomBytes(8).toString('hex'), nonce: randomBytes(8).toString('hex'), code_challenge: p.challenge, code_challenge_method: 'S256', ...more };
  for (const k of drop) delete q[k];
  return { url: `/oauth/authorize?${new URLSearchParams(q)}`, q, verifier: p.verifier };
}
const back = (location) => { if (!location) return null; const u = new URL(location, 'https://no.check.invalid'); return { at: `${u.origin}${u.pathname}`, code: u.searchParams.get('code'), state: u.searchParams.get('state'), error: u.searchParams.get('error') }; };
async function trade(base, code, a, { client = CLIENT, secret, verifier, redirect } = {}) {
  const r = await fetch(`${base}/oauth/token`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', authorization: `Basic ${Buffer.from(`${client.id}:${secret ?? client.secret}`).toString('base64')}` },
    body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: redirect ?? a.q.redirect_uri, code_verifier: verifier ?? a.verifier }).toString(),
  });
  const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch { /* not JSON */ }
  if (json?.access_token) spent.push(json.access_token, json.id_token);
  return { status: r.status, json, text, headers: r.headers };
}
const info = async (base, token) => { const r = await fetch(`${base}/oauth/userinfo`, { headers: token ? { authorization: `Bearer ${token}` } : {} }); const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch { /* not JSON */ } return { status: r.status, json, text, headers: r.headers }; };
/** a code for a signed-in browser */
async function codeFor(b, client = CLIENT) { const a = ask(client); const r = await b(a.url); const got = back(r.location); if (got?.code) spent.push(got.code); return { a, code: got?.code ?? '' }; }
const claimsOf = (jwt) => JSON.parse(Buffer.from(String(jwt).split('.')[1] || '', 'base64url').toString() || 'null');

try {
  const main = await start(s);
  const { pool, base } = main;
  await s.load('migrate.ts').runMigrations();
  const { hashPassword } = s.load('passwordHash.ts');
  const PASSWORD = 'a-long-enough-check-password';
  spent.push(PASSWORD);
  const AT = '2026-12-30T10:00:00.000Z';
  const PREFS = { deskTheme: { id: 'machina', at: AT }, room: { value: 'dark', at: AT }, themeCustom: { machina: { grid: false, colour: 'teal' }, plateau: { leaves: false }, fieldAt: {}, at: AT }, flourishOff: { machina: true, flux: false, fieldAt: {}, at: AT }, searchWord: { word: 'a private search', at: AT } };
  const writer = async (email, prefs) => (await pool.query(`insert into users (email, pass_hash, name, prefs) values ($1, $2, $3, $4::jsonb) returning id`, [email, await hashPassword(PASSWORD), 'Her Full Name', prefs ? J(prefs) : null])).rows[0].id;
  const her = await writer('her@example.com', PREFS);
  const him = await writer('him@example.com', null);
  const gone = await writer('gone@example.com', null);
  const signIn = async (b, email) => (await b('/auth/login', { method: 'POST', body: { email, password: PASSWORD } })).status;
  const signedIn = async (email, at = base) => { const b = browser(at); const st = await signIn(b, email); if (st !== 200) throw new Error(`sign-in ${st}`); return b; };

  { // G1
    const none = await start(load(), { withClients: false });
    const r = [(await fetch(`${none.base}/oauth/authorize`, { redirect: 'manual' })).status, (await fetch(`${none.base}/oauth/userinfo`)).status];
    Object.assign(process.env, { SIGNER_ISSUER: ISSUER, SIGNER_KEY: J(KEY), SIGNER_ID_SECRET: ID_SECRET, SIGNER_CLIENT_1: clientLine(CLIENT) });
    const off = main.signIn.signInFromEnv(pool), on = main.signIn.signInFromEnv(pool, true);
    delete process.env.SIGNER_CLIENT_1;
    const noClient = main.signIn.signInFromEnv(pool, true);
    for (const k of ['SIGNER_ISSUER', 'SIGNER_KEY', 'SIGNER_ID_SECRET']) delete process.env[k];
    ok('G1 with no signer or no client there is no sign-in address, and the switch off means none whatever is set', r.every((x) => x === 404) && off === null && on?.clients?.length === 1 && noClient === null && main.signIn.signInFromEnv(pool, true) === null, { r, off: off !== null, on: on?.clients?.length, noClient: noClient !== null });
  }
  { // G2
    const read = main.signIn.readClient;
    const good = { id: 'wrizo-read', secretHash: sha('x'), returnTo: ['https://read.example/return'], eventsTo: 'https://read.example/api/v1/events/account-deleted' };
    const bad = { none: undefined, words: 'not json', noId: J({ ...good, id: undefined }), spacedId: J({ ...good, id: 'wrizo read' }), rawSecret: J({ ...good, secretHash: 'the-secret-itself' }), noReturn: J({ ...good, returnTo: [] }), plain: J({ ...good, returnTo: ['http://read.example/return'] }), fragment: J({ ...good, returnTo: ['https://read.example/return#x'] }), oneBad: J({ ...good, returnTo: ['https://read.example/return', 'javascript:alert(1)'] }), noEvents: J({ ...good, eventsTo: undefined }), plainEvents: J({ ...good, eventsTo: 'http://read.example/api' }) };
    const stood = Object.entries(bad).filter(([, v]) => read(v) !== null).map(([n]) => n);
    ok('G2 a client setting is read exactly; a broken one is no client', stood.length === 0 && J(read(`${J(good)}\r\n`)) === J(good), { stood });
  }
  const herBrowser = await signedIn('her@example.com');
  { // G3
    const wrong = [ask(CLIENT, { client_id: 'nobody' }), ask(CLIENT, {}, ['client_id']), ask(CLIENT, { redirect_uri: 'https://evil.check.invalid/return' }), ask(CLIENT, { redirect_uri: `${CLIENT.back}/more` }), ask(CLIENT, { redirect_uri: `${CLIENT.back}?x=1` }), ask(CLIENT, { redirect_uri: CLIENT.back.replace('https', 'http') }), ask(CLIENT, { redirect_uri: `${CLIENT.back}/` }), ask(CLIENT, { redirect_uri: OTHER.back }), ask(CLIENT, {}, ['redirect_uri'])];
    const got = [];
    for (const a of wrong) { const r = await herBrowser(a.url); got.push({ status: r.status, location: r.location, echo: r.text.includes('evil.check') }); }
    ok('G3 an unknown client, or a return address not on the exact list, is refused plainly and never redirected', got.every((g) => g.status === 400 && g.location === null && !g.echo), got.filter((g) => g.status !== 400 || g.location !== null || g.echo));
  }
  { // G4
    const cases = [[ask(CLIENT, {}, ['code_challenge']), 'invalid_request'], [ask(CLIENT, { code_challenge_method: 'plain' }), 'invalid_request'], [ask(CLIENT, {}, ['code_challenge_method']), 'invalid_request'], [ask(CLIENT, { code_challenge: 'short' }), 'invalid_request'], [ask(CLIENT, { response_type: 'token' }), 'unsupported_response_type'], [ask(CLIENT, { scope: 'wrizo.theme' }), 'invalid_scope'], [ask(CLIENT, { nonce: 'n'.repeat(300) }), 'invalid_request']];
    const got = [];
    for (const [a, want] of cases) { const r = await herBrowser(a.url); const b = back(r.location); got.push(r.status === 302 && b?.at === CLIENT.back && b.error === want && b.state === a.q.state && b.code === null ? null : { want, status: r.status, b }); }
    const twice = ask(); const r = await herBrowser(`${twice.url}&code_challenge=${'A'.repeat(43)}`); const b = back(r.location);
    ok('G4 a wrong ask goes back to Read with an error and its state, and no code', got.every((g) => g === null) && b?.error === 'invalid_request' && b.code === null, { bad: got.filter(Boolean), twice: b });
  }
  { // G5 and G6
    const b = browser(base);
    const a = ask();
    const r = await b(a.url);
    const kept = r.set.find((c) => c.startsWith('wrizo_read_ask=')) || '';
    const quiet = back((await browser(base)(ask(CLIENT, { prompt: 'none' }).url)).location);
    ok("G5 not signed in: to Wrizo's own sign-in (/?back=read), the ask kept where only the sign-in path sees it; prompt=none goes back with login_required",
      r.status === 302 && r.location === '/?back=read' && /Path=\/oauth(;|$)/.test(kept) && /HttpOnly/i.test(kept) && /SameSite=Lax/i.test(kept) && /Max-Age=600\b/.test(kept) && quiet?.at === CLIENT.back && quiet.error === 'login_required' && quiet.code === null, { status: r.status, location: r.location, kept: kept.replace(/=.{20,}?;/, '=…;'), quiet });
    const early = await b('/oauth/resume');   // still not signed in
    await signIn(b, 'her@example.com');
    const done = await b('/oauth/resume');
    const got = back(done.location);
    if (got?.code) spent.push(got.code);
    const t = got?.code ? await trade(base, got.code, a) : { status: 0 };
    const again = await b('/oauth/resume');
    ok('G6 she signs in on Wrizo and /oauth/resume finishes that same ask; the kept ask is then gone, and resume with nothing kept takes her into Wrizo',
      early.location === '/?back=read' && done.status === 302 && got?.at === CLIENT.back && got.state === a.q.state && t.status === 200 && !b.jar.has('wrizo_read_ask') && again.status === 302 && again.location === '/', { early: early.location, done: done.status, got, trade: t.status, again: again.status });
  }
  let first;
  { // G7, G8
    const a = ask();
    const r = await herBrowser(a.url);
    const got = back(r.location);
    if (got?.code) spent.push(got.code);
    ok('G7 signed in already: a code at once', r.status === 302 && got?.at === CLIENT.back && /^[A-Za-z0-9_-]{43}$/.test(got.code || '') && got.state === a.q.state, { status: r.status, got });
    const t = await trade(base, got?.code ?? '', a);
    first = t.json ?? {};
    const [h, p, sig] = String(first.id_token || '..').split('.');
    const jwk = (await (await fetch(`${base}/.well-known/jwks.json`)).json()).keys[0];
    const signedBy = sig ? verify('sha256', Buffer.from(`${h}.${p}`), { key: createPublicKey({ key: jwk, format: 'jwk' }), dsaEncoding: 'ieee-p1363' }, Buffer.from(sig, 'base64url')) : false;
    const c = sig ? claimsOf(first.id_token) : {};
    const theme = { id: 'machina', room: 'dark', switches: { plateau: { leaves: false }, machina: { grid: false, flourish: false } } };
    // SUCCESSOR (Fable; Nick's answer, Jan 1, 2027, 12:34 pm: Read gets her address, for notices about the account only). The old line wanted the scope without `email`, no `email` claim, and no address anywhere.
    ok('G8 the token answer: an ID token that verifies with the published key, exactly its claims: her address, never said to be checked; no name, no account id anywhere',
      t.status === 200 && J(Object.keys(first).sort()) === J(['access_token', 'expires_in', 'id_token', 'scope', 'token_type']) && first.token_type === 'Bearer' && first.expires_in === 3600 && first.scope === 'openid email wrizo.theme' && signedBy
      && J(Object.keys(c).sort()) === J(['adult', 'aud', 'email', 'email_verified', 'exp', 'iat', 'iss', 'nonce', 'sub', 'theme']) && c.email === 'her@example.com' && c.email_verified === false && c.iss === ISSUER && c.aud === CLIENT.id && c.nonce === a.q.nonce && c.adult === true && c.exp - c.iat === 3600 && Math.abs(c.iat - clock / 1000) < 60
      && c.sub === main.signerMod.pairwiseSub(main.signer, CLIENT.id, String(her)) && J(c.theme) === J(theme) && !/example\.com|Her Full Name|private search/.test(t.text) && !/Her Full Name|private search/.test(J(c)) && !J(c).includes(String(her)),
      { status: t.status, keys: Object.keys(first), signedBy, c });
    { // G8b
      const b = ask(CLIENT, { scope: 'openid wrizo.theme' }), r2 = await herBrowser(b.url), g2 = back(r2.location); if (g2?.code) spent.push(g2.code);
      const t2 = await trade(base, g2?.code ?? '', b), c2 = t2.json ? claimsOf(t2.json.id_token) : {}, i2 = await info(base, t2.json?.access_token);
      ok('G8b a Read that does not ask for her address is not given it, in the token or at userinfo', t2.status === 200 && t2.json.scope === 'openid wrizo.theme' && !('email' in c2) && !('email_verified' in c2) && i2.status === 200 && !('email' in i2.json) && !/example\.com/.test(J(c2) + i2.text), { scope: t2.json?.scope, c2: Object.keys(c2), i2: i2.json });
    }
    { // G9
      const second = await trade(base, got?.code ?? '', a);
      ok('G9 a code works once', t.status === 200 && second.status === 400 && second.json?.error === 'invalid_grant', { second: second.status, e: second.json });
    }
  }
  { // G10
    const x = await codeFor(herBrowser);
    const wrongSecret = await trade(base, x.code, x.a, { secret: randomBytes(32).toString('base64url') });
    const stillGood = await trade(base, x.code, x.a);
    const y = await codeFor(herBrowser);
    const wrongVerifier = await trade(base, y.code, y.a, { verifier: pkce().verifier });
    const afterWrong = await trade(base, y.code, y.a);
    const z = await codeFor(herBrowser);
    const wrongReturn = await trade(base, z.code, z.a, { redirect: `${CLIENT.back}/more` });
    ok('G10 a wrong client secret, a wrong verifier and another return address are refused',
      wrongSecret.status === 401 && wrongSecret.json?.error === 'invalid_client' && stillGood.status === 200 && wrongVerifier.status === 400 && wrongVerifier.json?.error === 'invalid_grant' && afterWrong.status === 400 && wrongReturn.status === 400 && wrongReturn.json?.error === 'invalid_grant',
      { wrongSecret: wrongSecret.status, stillGood: stillGood.status, wrongVerifier: wrongVerifier.status, afterWrong: afterWrong.status, wrongReturn: wrongReturn.status });
  }
  { // G11
    const x = await codeFor(herBrowser);
    const stolen = await trade(base, x.code, x.a, { client: OTHER });
    ok('G11 another client cannot redeem her code', stolen.status === 400 && stolen.json?.error === 'invalid_grant', { status: stolen.status, e: stolen.json });
  }
  { // G12
    const x = await codeFor(herBrowser), y = await codeFor(herBrowser);
    clock += 59_000; const inTime = await trade(base, x.code, x.a);
    clock += 2_000; const late = await trade(base, y.code, y.a);
    ok('G12 a code is dead after sixty seconds', inTime.status === 200 && late.status === 400 && late.json?.error === 'invalid_grant', { inTime: inTime.status, late: late.status });
  }
  { // G13
    const x = await codeFor(herBrowser);
    const t = (await trade(base, x.code, x.a)).json ?? {};
    const one = await info(base, t.access_token);
    await pool.query(`update users set prefs = jsonb_set(prefs, '{room,value}', '"light"') where id = $1`, [her]);
    const two = await info(base, t.access_token);
    const wrong = [await info(base, randomBytes(32).toString('base64url')), await info(base, ''), await info(base, t.id_token)];
    clock += 3_600_000; const old = await info(base, t.access_token);
    ok('G13 userinfo: the same her, with the theme as it is now; a wrong or old token is refused',
      one.status === 200 && J(Object.keys(one.json).sort()) === J(['adult', 'email', 'email_verified', 'sub', 'theme']) && one.json.email === 'her@example.com' && one.json.sub === claimsOf(t.id_token).sub && one.json.theme.room === 'dark' && two.json?.theme.room === 'light'
      && wrong.every((w) => w.status === 401 && /Bearer/.test(w.headers.get('www-authenticate') || '')) && old.status === 401, { one: one.json, two: two.json, wrong: wrong.map((w) => w.status), old: old.status });
  }
  { // G14
    const b = await signedIn('her@example.com');
    const x = await codeFor(b), y = await codeFor(b);
    const t = (await trade(base, x.code, x.a)).json ?? {};
    const before = await info(base, t.access_token);
    await b('/auth/logout', { method: 'POST' });
    const code = await trade(base, y.code, y.a);
    const after = await info(base, t.access_token);
    ok('G14 signed out of Wrizo: an unredeemed code and a live token are refused', before.status === 200 && code.status === 400 && code.json?.error === 'invalid_grant' && after.status === 401, { before: before.status, code: code.status, after: after.status });
  }
  { // G15
    const b = await signedIn('gone@example.com');
    const x = await codeFor(b), y = await codeFor(b);
    const t = (await trade(base, x.code, x.a)).json ?? {};
    await pool.query(`update users set account_deleted_at = now() where id = $1`, [gone]);
    const code = await trade(base, y.code, y.a);
    const after = await info(base, t.access_token);
    const asked = await b(ask(CLIENT, { prompt: 'none' }).url);
    const loud = await b(ask().url);
    ok('G15 a deleted account gets no code, no token and no userinfo', !!t.access_token && code.status === 400 && after.status === 401 && back(asked.location)?.error === 'login_required' && loud.location === '/?back=read', { code: code.status, after: after.status, asked: back(asked.location), loud: loud.location });
  }
  { // G16
    const again = await signedIn('her@example.com'), other = await signedIn('him@example.com');
    const x = await codeFor(again), y = await codeFor(other);
    const a = (await trade(base, x.code, x.a)).json ?? {}, b = (await trade(base, y.code, y.a)).json ?? {};
    const hers = claimsOf(first.id_token).sub, now2 = claimsOf(a.id_token), his = claimsOf(b.id_token);
    ok('G16 the same writer is the same id each time; another writer is another', now2.sub === hers && his.sub !== hers && /^[A-Za-z0-9_-]{43}$/.test(his.sub), { same: now2.sub === hers, different: his.sub !== hers });
    { // G17
      const t = await trade(base, (await codeFor(again)).code, ask());
      const y2 = await codeFor(again); const good = await trade(base, y2.code, y2.a);
      const u = await info(base, good.json?.access_token);
      const pre = await fetch(`${base}/oauth/token`, { method: 'OPTIONS', headers: { origin: 'https://evil.check.invalid' } });
      const cors = [t, good, u].map((r) => r.headers.get('access-control-allow-origin')).concat(pre.headers.get('access-control-allow-origin'));
      ok('G17 no cross-site header, and what carries a token is not stored; a writer with no saved theme carries none',
        cors.every((c) => c === null) && /no-store/.test(good.headers.get('cache-control') || '') && /no-store/.test(u.headers.get('cache-control') || '') && !('theme' in his), { cors, token: good.headers.get('cache-control'), info: u.headers.get('cache-control'), his: Object.keys(his) });
    }
  }
  { // G18
    const log = said.join('\n');
    const leaked = spent.filter((x) => x && log.includes(x)).length;
    ok('G18 nothing secret is written to the log', leaked === 0 && !said.some((l) => l.startsWith('SERVER ERROR')), { leaked, errors: said.filter((l) => l.startsWith('SERVER ERROR')).slice(0, 3) });
  }
  // ---- mutants: each is the same server with one guard taken out
  const mutant = async (name, anchor, to, breaks) => {
    let m;
    try { m = await start(load({ 'signerSignIn.ts': swap(anchor, to) })); } catch (e) { ok(name, false, 'the anchor was not found or the copy did not start: ' + String(e.message).slice(0, 120)); return; }
    try { const b = await signedIn('her@example.com', m.base); ok(name, await breaks(m, b)); } catch (e) { ok(name, false, String(e.message).slice(0, 200)); }
  };
  await mutant('M1 (mutant) the PKCE comparison taken out: a wrong verifier gets tokens, so G10 turns red', '!same(sha256(verifier), held.challenge)', 'false', async (m, b) => { const x = await codeFor(b); return (await trade(m.base, x.code, x.a, { verifier: pkce().verifier })).status === 200; });
  await mutant('M2 (mutant) the code not spent: it works twice, so G9 turns red', 'codes.delete(key);', '', async (m, b) => { const x = await codeFor(b); return (await trade(m.base, x.code, x.a)).status === 200 && (await trade(m.base, x.code, x.a)).status === 200; });
  await mutant('M3 (mutant) the return address matched by its start: an extended address is taken, so G3 turns red', 'client.returnTo.includes(redirectUri)', 'client.returnTo.some((r) => redirectUri.startsWith(r))', async (m, b) => { const r = await b(ask(CLIENT, { redirect_uri: `${CLIENT.back}/more` }).url); return r.status === 302 && !!back(r.location)?.code; });
  { // G19
    const index = fs.readFileSync(path.join(SERVER_SRC, 'index.ts'), 'utf8');
    const at = index.indexOf('app.use(signerSignInRouter(signInFromEnv(pool)));'), session = index.indexOf('app.use(sessionMiddleware)'), spa = index.indexOf('express.static(distWeb');
    ok('G19 the server mounts it after the session and before the app\'s own files', session > 0 && at > session && spa > at, { session, at, spa });
  }
  { // G20 (last: it uses up the minute)
    const b = await signedIn('her@example.com');
    let waited = null;
    for (let i = 0; i < 75 && !waited; i += 1) { const r = await b(ask().url); if (r.status === 429) waited = { at: i + 1, retry: r.headers.get('retry-after') }; }
    ok('G20 too many asks in a minute are told to wait', !!waited && Number(waited.retry) > 0, waited);
  }
} catch (e) {
  ok('the check ran to its end', false, String((e && e.stack) || e).slice(0, 600));
} finally {
  for (const o of opened) { o.srv.closeAllConnections?.(); o.srv.close(); }
  for (const p of new Set(opened.map((o) => o.pool))) await p.end().catch(() => {});
  for (const x of scratch) x.cleanup();
}
done();
