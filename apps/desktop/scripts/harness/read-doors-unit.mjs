// TRUST: THE DOORS, WRIZO'S SERVER CALLING READ FOR A WRITER (the ten-line plan of Dec 30, points 5, 6 and 9; WEAVE's lines 32 to 34 and 36, "the families are right", Fable, Dec 30, 10:56 pm).
// The server's own readDoors.ts, transpiled and run here against a stand-in Read on this machine; keys, secrets and writers are made for this run. No database, no browser.
//   K0  the doors exist (apps/server/src/readDoors.ts)
//   K1  off by its constant; on, only with a client that names Read's address, which must be https with nothing after the host
//   K2  the list is exactly the 21 written out below, and the server answers no other: a door nobody listed here turns this red
//   K3  signed out, nothing is answered and nothing reaches Read
//   K4  one token a call: signed with the published key, for that writer, that family, that one method and path, a minute long, never used twice; her email address in the one where she arrives (her name in Read, the first step of joining or starting a circle) and in no other
//   K5  the address Read is called at is the fixed one: an id of any other shape, or a query name not listed, never reaches it
//   K6  Read is sent the token, the content type and her time zone, and nothing of her browser's: no cookie, no address, no name of her device
//   K7  what she sends arrives byte for byte; an import may be 8 MB, anything else 256 KB
//   K8  a 401 from Read is tried once more with a new token, and never reaches her browser as a 401 (which would read as signed out of Wrizo)
//   K9  Read's own answers pass through; a failure, a redirect or silence is said plainly, is not followed and is not tried again
//   K10 a POST that is not sent as JSON is refused (a form on another site cannot press a door)
//   K11 an invitation's token travels in the body to Wrizo, never in Wrizo's address
//   K12 the log holds no word, id or token
//   K13 the server mounts them after the session, and the small body limit does not cut an import short
//   K14 one writer cannot call without end, and another is not held back by it
//   K15 a door answers nothing to an account that has pressed Delete, even on a sign-in that survived it
//   K16 with a test Read and the real one both set, the doors go to the real one, whichever was set first
//   K17 an answer of Read's says where Read is, for "Open in Read"; an answer of Wrizo's own does not
//   M1-M3 (mutants) "any id will do", "try again whatever Read answers" and "never ask about the account" each turn a check red
import { createPublicKey, generateKeyPairSync, randomBytes, randomUUID, verify } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { loadServer, swap, svRequire, SERVER_SRC } from '../../../server/scripts/tutor-eval/load-server.mjs';

const EXPECTED = 21;
let count = 0, fails = 0;
const J = (v) => JSON.stringify(v);
const out = process.stdout.write.bind(process.stdout);
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; out(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 600)}`}\n`); };
const done = () => { const good = fails === 0 && count === EXPECTED; out(`\nREAD-DOORS VERIFY: ${good ? `PASS (${count} checks)` : `FAIL - ${fails}/${count} failed (expected ${EXPECTED})`}\n`); process.exit(good ? 0 : 1); };

const said = [];
for (const how of ['log', 'warn', 'error', 'info']) console[how] = (...a) => { said.push(a.map(String).join(' ')); };

// the 21 doors: what her browser calls on Wrizo -> what Wrizo calls on Read, and the family of the token
const LIST = [
  // A, come in
  ['GET /me', 'GET /api/v1/me', 'read.circle'],
  ['GET /charter', 'GET /api/v1/charter', 'read.circle'],
  ['POST /me/display-name', 'POST /api/v1/me/display-name', 'read.circle'],
  ['POST /me/charter-seen', 'POST /api/v1/me/charter-seen', 'read.circle'],
  // B, circle
  ['GET /home', 'GET /api/v1/home', 'read.circle'],
  ['POST /guilds', 'POST /api/v1/guilds', 'read.circle'],
  ['GET /guilds/:id', 'GET /api/v1/guilds/:id', 'read.circle'],
  ['GET /guilds/:id/table', 'GET /api/v1/guilds/:id/table', 'read.circle'],
  ['GET /guilds/:id/invite', 'GET /api/v1/guilds/:id/invite', 'read.circle'],
  ['POST /guilds/:id/invite', 'POST /api/v1/guilds/:id/invite', 'read.circle'],
  ['POST /guilds/:id/leave', 'POST /api/v1/guilds/:id/leave', 'read.circle'],
  ['POST /join/look', 'GET /api/v1/join/:token', 'read.circle'],
  ['POST /join', 'POST /api/v1/join/:token', 'read.circle'],
  ['GET /me/destinations', 'GET /api/v1/me/destinations', 'read.publish'],
  ['POST /import', 'POST /api/v1/import', 'read.publish'],
  ['GET /notes-feed', 'GET /api/v1/notes-feed', 'read.writer'],
  ['POST /reports', 'POST /api/v1/reports', 'read.writer'],
  // C, read
  ['POST /pieces/:id/readings', 'POST /api/v1/pieces/:id/readings', 'read.circle'],
  ['GET /pieces/:id/desk', 'GET /api/v1/pieces/:id/desk', 'read.circle'],
  ['POST /pieces/:id/readings/:rid/file', 'POST /api/v1/pieces/:id/readings/:rid/file', 'read.circle'],
  ['POST /pieces/:id/read', 'POST /api/v1/pieces/:id/read', 'read.circle'],
];

const FILES = ['asyncHandler.ts', 'signer.ts', 'signerSignIn.ts', 'readDoors.ts'];
const ts = svRequire('typescript');
const express = svRequire('express');
const scratch = [], servers = [];
/** the server's files, with the session check and the limiter as the server has them (the loader's own stand-ins let everyone through) */
const load = (mutate = {}) => {
  const s = loadServer({ files: FILES, mutate });
  scratch.push(s);
  fs.writeFileSync(path.join(s.tmp, 'env.js'), "exports.env = { nodeEnv: 'test' };\n");   // the sign-in file reads it; the real one asks for a database address
  fs.writeFileSync(path.join(s.tmp, 'auth.js'), "exports.requireAuth = (req, res, next) => { if (!req.session.userId) { res.status(401).json({ error: 'Not authenticated' }); return; } next(); };\n");
  fs.writeFileSync(path.join(s.tmp, 'rateLimit.js'), ts.transpileModule(fs.readFileSync(path.join(SERVER_SRC, 'rateLimit.ts'), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText);
  return s;
};
const listen = (handler) => new Promise((resolve) => { const srv = http.createServer(handler).listen(0, '127.0.0.1', () => { servers.push(srv); resolve(srv); }); });

const s = load();
if (!s.has('readDoors.ts')) { ok('K0 the doors exist (apps/server/src/readDoors.ts)', false, 'no such file yet'); s.cleanup(); done(); }
ok('K0 the doors exist (apps/server/src/readDoors.ts)', true);

const KEY = generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ format: 'jwk' });
const ID_SECRET = randomBytes(32).toString('base64url');
const SETTINGS = { SIGNER_ISSUER: 'https://wrizo.check.invalid', SIGNER_KEY: J(KEY), SIGNER_ID_SECRET: ID_SECRET };
const CLIENT = { id: 'wrizo-read-check', secretHash: randomBytes(32).toString('base64url'), returnTo: ['https://read.check.invalid/return'], eventsTo: 'https://read.check.invalid/api/v1/events/account-deleted' };
const WRITER = randomUUID(), OTHER = randomUUID();
const WORDS = 'the words nobody else may hold';
const spent = [KEY.d, ID_SECRET, WRITER, WORDS];

// ---- the stand-in Read: it records what it is sent and answers what it is told ----
const got = [];
let replies = [];
// the accounts, as far as a door asks: it reads the question, so one that no longer filters on the deletion gets a row for anyone
const gone = new Set();
const db = { query: async (sql, p) => ({ rows: /account_deleted_at is null/.test(sql) && gone.has(p[0]) ? [] : [{ email: 'her@check.invalid' }] }) };
const read = await listen((req, res) => {
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    got.push({ method: req.method, url: req.url, headers: req.headers, body: Buffer.concat(chunks) });
    const r = replies.length ? replies.shift() : { status: 200, body: { ok: true } };
    if (r.hang) return;
    res.writeHead(r.status, { 'content-type': r.type || 'application/json', ...(r.headers || {}) });
    res.end(typeof r.body === 'string' ? r.body : J(r.body ?? {}));
  });
});
const API = `http://127.0.0.1:${read.address().port}`;

/** the doors behind a session made from a test header, as the server would have them behind express-session */
async function wrizo(mod, deps) {
  const app = express();
  app.use((req, _res, next) => { req.session = req.headers['x-who'] ? { userId: req.headers['x-who'] } : {}; next(); });
  app.use('/api/read', mod.readDoorsRouter(deps));
  app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
  app.use((err, _req, res, _next) => res.status(err.status || 500).json({ error: err.type || 'failed' }));
  const srv = await listen(app);
  // http.request, so a path is sent exactly as written
  return (method, p, { who = WRITER, body, type, headers = {} } = {}) => new Promise((resolve, reject) => {
    const data = body === undefined ? null : Buffer.isBuffer(body) ? body : Buffer.from(typeof body === 'string' ? body : J(body));
    const h = { ...headers, ...(who ? { 'x-who': who } : {}), ...(method === 'POST' ? { 'content-type': type ?? 'application/json', 'content-length': data ? data.length : 0 } : {}) };
    const r = http.request({ host: '127.0.0.1', port: srv.address().port, method, path: p, headers: h }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => { const text = Buffer.concat(chunks).toString('utf8'); resolve({ status: res.statusCode, text, headers: res.headers, json: (() => { try { return JSON.parse(text); } catch { return null; } })() }); });
    });
    r.on('error', reject);
    if (data) r.write(data);
    r.end();
  });
}
const claimsOf = (auth) => {
  const [h, c, sig] = String(auth || '').replace(/^Bearer /, '').split('.');
  return { header: JSON.parse(Buffer.from(h, 'base64url').toString()), claims: JSON.parse(Buffer.from(c, 'base64url').toString()), signed: `${h}.${c}`, sig };
};

try {
  const signerMod = s.load('signer.ts'), signIn = s.load('signerSignIn.ts'), doors = s.load('readDoors.ts');
  const signer = signerMod.readSigner({ issuer: SETTINGS.SIGNER_ISSUER, key: SETTINGS.SIGNER_KEY, idSecret: ID_SECRET });
  const deps = { signer, client: { id: CLIENT.id, api: API }, db, timeoutMs: 700 };
  const sub = signerMod.pairwiseSub(signer, CLIENT.id, WRITER);
  spent.push(sub);
  const call = await wrizo(doors, deps);
  const fill = (p) => p.replace(':id', 'g_one').replace(':rid', 'r_two');

  { // K1
    Object.assign(process.env, SETTINGS);
    process.env.SIGNER_CLIENT_1 = J(CLIENT);
    const noAddress = doors.readDoorsFromEnv(db, true);
    process.env.SIGNER_CLIENT_1 = J({ ...CLIENT, api: 'https://read.check.invalid' });
    const off = doors.readDoorsFromEnv(db), on = doors.readDoorsFromEnv(db, true);
    const bad = ['http://read.check.invalid', 'https://read.check.invalid/api', 'https://read.check.invalid/?a=1', 'https://read.check.invalid/#x', 'read.check.invalid', 7].map((api) => signIn.readClient(J({ ...CLIENT, api })));
    const routes = (d) => doors.readDoorsRouter(d).stack.filter((l) => l.route).length;
    for (const k of [...Object.keys(SETTINGS), 'SIGNER_CLIENT_1']) delete process.env[k];
    ok('K1 off by its constant; on, only with a client that names Read\'s address, which must be https with nothing after the host',
      doors.DOORS_ON === false && off === null && noAddress === null && !!on && on.client.api === 'https://read.check.invalid' && on.client.id === CLIENT.id && routes(off) === 0 && routes(on) === 21 && bad.every((b) => b === null), { on: doors.DOORS_ON, off: off !== null, noAddress: noAddress !== null, bad: bad.map((b) => b !== null) });
  }
  { // K2
    const listed = doors.DOORS.map((d) => [`${d.method} ${d.ours}`, `${d.theirMethod ?? d.method} /api/v1${d.theirs ?? d.ours}`, d.family]);
    const mounted = doors.readDoorsRouter(deps).stack.filter((l) => l.route).map((l) => `${Object.keys(l.route.methods)[0].toUpperCase()} ${l.route.path}`);
    ok('K2 the list is exactly the 21 written out below, and the server answers no other', J(listed) === J(LIST) && J(mounted) === J(LIST.map((l) => l[0])), { extra: listed.filter((x) => !LIST.some((y) => J(x) === J(y))), mounted: mounted.filter((m) => !LIST.some((l) => l[0] === m)) });
  }
  { // K3
    got.length = 0;
    const answers = [];
    for (const [ours] of LIST) { const [m, p] = ours.split(' '); answers.push((await call(m, `/api/read${fill(p)}`, { who: null, body: m === 'POST' ? { token: 'abc' } : undefined })).status); }
    ok('K3 signed out, nothing is answered and nothing reaches Read', answers.every((a) => a === 401) && got.length === 0, { answers, reached: got.length });
  }
  { // K4
    got.length = 0;
    const jwk = signer.published[0];
    const bad = [], ids = new Set(), ARRIVES = ['POST /me/display-name'];
    const before = Math.floor(Date.now() / 1000);
    for (const [ours, theirs, family] of [...LIST, LIST[0]]) {
      const [m, p] = ours.split(' '), [tm, tp] = theirs.split(' ');
      got.length = 0;
      await call(m, `/api/read${fill(p)}`, { body: m === 'POST' ? { token: 'invite_tok' } : undefined });
      const sentTo = tp.replace(':id', 'g_one').replace(':rid', 'r_two').replace(':token', 'invite_tok');
      if (got.length !== 1 || got[0].method !== tm || got[0].url !== sentTo) { bad.push([ours, 'sent', got.map((g) => `${g.method} ${g.url}`)]); continue; }
      const t = claimsOf(got[0].headers.authorization);
      const c = t.claims;
      spent.push(t.sig);
      ids.add(c.jti);
      const good = t.header.alg === 'ES256' && t.header.typ === 'wrizo-publish+jwt' && t.header.kid === jwk.kid
        && verify('sha256', Buffer.from(t.signed), { key: createPublicKey({ key: jwk, format: 'jwk' }), dsaEncoding: 'ieee-p1363' }, Buffer.from(t.sig, 'base64url'))
        && c.iss === SETTINGS.SIGNER_ISSUER && c.aud === CLIENT.id && c.sub === sub && c.scope === family && c.adult === true && c.htm === tm && c.htp === sentTo
        && c.iat >= before && c.exp - c.iat === 60 && typeof c.jti === 'string' && c.jti.length >= 20
        // SUCCESSOR (Fable; Nick's answer, Jan 1, 2027, 12:34 pm: Read gets her address, for notices about the account only): her address goes where Read may make her account. The old line had no `email` in any token.
        && J(Object.keys(c).sort()) === J(['adult', 'aud', ...(ARRIVES.includes(ours) ? ['email', 'email_verified'] : []), 'exp', 'htm', 'htp', 'iat', 'iss', 'jti', 'scope', 'sub']) && (!ARRIVES.includes(ours) || (c.email === 'her@check.invalid' && c.email_verified === false)) && !J(c).includes(WRITER);
      if (!good) bad.push([ours, c]);
    }
    ok('K4 one token a call: the published key, that writer, that family, that one method and path, a minute long, never twice', bad.length === 0 && ids.size === LIST.length + 1, { bad: bad.slice(0, 2), ids: ids.size });
  }
  { // K5
    got.length = 0;
    const odd = ['/api/read/guilds/..%2F..%2Fadmin', '/api/read/guilds/a%20b', '/api/read/guilds/a.b', '/api/read/guilds/' + 'x'.repeat(129), '/api/read/guilds/%3Fa=1', '/api/read/pieces/p_1/readings/..%2Fx/file'];
    const answers = [];
    for (const p of odd) answers.push((await call(p.endsWith('file') ? 'POST' : 'GET', p, { body: p.endsWith('file') ? {} : undefined })).status);
    for (const token of ['../x', 'a/b', '', 7]) answers.push((await call('POST', '/api/read/join', { body: { token } })).status);
    const reachedByOdd = got.length;
    await call('GET', '/api/read/pieces/p_1/desk?room=workshop&rev=3&admin=1&writePieceId=x');
    await call('GET', '/api/read/notes-feed?writePieceId=s%201&room=x');
    await call('GET', '/api/read/home?room=x');
    ok('K5 the address is the fixed one: an id of another shape or a query name not listed never reaches Read',
      reachedByOdd === 0 && answers.every((a) => a === 404 || a === 400) && J(got.map((g) => g.url)) === J(['/api/v1/pieces/p_1/desk?room=workshop&rev=3', '/api/v1/notes-feed?writePieceId=s+1', '/api/v1/home']), { reachedByOdd, answers, urls: got.map((g) => g.url) });
  }
  { // K6
    got.length = 0;
    const theirs = { cookie: 'wrizo.sid=secret', 'x-forwarded-for': '203.0.113.9', 'user-agent': 'HerDevice/1.0', authorization: 'Bearer forged.token.here', origin: 'https://evil.invalid', 'read-time-zone': 'America/Denver' };
    await call('GET', '/api/read/home', { headers: theirs });
    await call('GET', '/api/read/home', { headers: { 'read-time-zone': 'America/Denver; drop table' } });
    const h = got[0]?.headers || {};
    const names = Object.keys(h).filter((k) => !['host', 'connection', 'accept', 'accept-language', 'accept-encoding', 'sec-fetch-mode', 'user-agent', 'content-length'].includes(k)).sort();
    ok('K6 Read is sent the token, her time zone and nothing of her browser\'s', J(names) === J(['authorization', 'read-time-zone']) && h['read-time-zone'] === 'America/Denver' && !J(h).includes('HerDevice') && !J(h).includes('forged') && got[1]?.headers['read-time-zone'] === undefined, { names, ua: h['user-agent'], second: got[1]?.headers['read-time-zone'] });
  }
  { // K7
    got.length = 0;
    const exact = '{ "sections":[ {"text":"' + WORDS + ' \u00e9\u00e9"} ] ,"work":{}}';
    const a = await call('POST', '/api/read/import', { body: exact });
    const sameBytes = got.length === 1 && got[0].body.equals(Buffer.from(exact)) && got[0].headers['content-type'] === 'application/json';
    const big = J({ text: 'x'.repeat(7 * 1024 * 1024) });
    const b = await call('POST', '/api/read/import', { body: big });
    const bigArrived = got.length === 2 && got[1].body.length === Buffer.byteLength(big);
    got.length = 0;
    const c = await call('POST', '/api/read/import', { body: J({ text: 'x'.repeat(9 * 1024 * 1024) }) });
    const d = await call('POST', '/api/read/reports', { body: J({ text: 'x'.repeat(300 * 1024) }) });
    const e = await call('POST', '/api/read/guilds/g_1/leave');
    ok('K7 what she sends arrives byte for byte; an import may be 8 MB, anything else 256 KB', a.status === 200 && sameBytes && b.status === 200 && bigArrived && c.status === 413 && d.status === 413 && e.status === 200 && got.length === 1 && got[0].body.length === 0 && got[0].headers['content-type'] === undefined, { a: a.status, sameBytes, b: b.status, bigArrived, c: c.status, d: d.status, e: e.status });
  }
  { // K8
    got.length = 0;
    replies = [{ status: 401, body: { error: 'publish_token_refused' } }, { status: 200, body: { second: true } }];
    const a = await call('POST', '/api/read/import', { body: { n: 1 } });
    const two = got.length === 2 && claimsOf(got[0].headers.authorization).claims.jti !== claimsOf(got[1].headers.authorization).claims.jti;
    got.length = 0;
    replies = [{ status: 401, body: {} }, { status: 401, body: {} }];
    const b = await call('GET', '/api/read/home');
    ok('K8 a 401 is tried once more with a new token, and never reaches her browser as a 401', a.status === 200 && a.json?.second === true && two && b.status === 502 && b.json?.error === 'read_refused' && got.length === 2, { a: a.status, two, b: b.status, body: b.json, tries: got.length });
  }
  { // K9
    const seen = [];
    for (const [status, body, headers, type] of [[409, { error: 'read_arrival_needed' }], [404, { error: 'no_account' }], [403, { error: 'suspended' }], [429, { error: 'slow_down' }, { 'retry-after': '30' }], [503, { error: 'publish_unavailable' }], [201, { made: 1 }], [500, { stack: 'inside Read' }], [302, {}, { location: `${API}/api/v1/elsewhere` }], [200, '<html>a proxy page</html>', {}, 'text/html'], [503, '<html>down</html>', {}, 'text/html']]) {
      got.length = 0;
      replies = [{ status, body, headers, type }];
      const r = await call('GET', '/api/read/home');
      seen.push([r.status, r.json?.error ?? r.json?.made ?? null, got.length, r.headers['retry-after'] ?? null, r.headers['cache-control']]);
    }
    got.length = 0;
    replies = [{ hang: true }];
    const quiet = await call('GET', '/api/read/home');
    const gone = await wrizo(doors, { ...deps, client: { id: CLIENT.id, api: 'http://127.0.0.1:9' } });
    const closed = await gone('GET', '/api/read/home');
    const want = [[409, 'read_arrival_needed', 1, null], [404, 'no_account', 1, null], [403, 'suspended', 1, null], [429, 'slow_down', 1, '30'], [503, 'publish_unavailable', 1, null], [201, 1, 1, null], [502, 'read_failed', 1, null], [502, 'read_failed', 1, null], [502, 'read_failed', 1, null], [503, 'read_unreachable', 1, null]].map((w) => [...w, 'no-store']);
    ok('K9 Read\'s answers pass through; a failure, a redirect or silence is said plainly, not followed and not tried again', J(seen) === J(want) && quiet.status === 503 && quiet.json?.error === 'read_unreachable' && got.length === 1 && closed.status === 503, { seen, quiet: quiet.status, closed: closed.status });
  }
  { // K10
    got.length = 0;
    const a = await call('POST', '/api/read/guilds/g_1/leave', { type: 'application/x-www-form-urlencoded', body: 'a=1' });
    const b = await call('POST', '/api/read/import', { type: 'text/plain', body: '{}' });
    ok('K10 a POST that is not sent as JSON is refused', a.status === 415 && b.status === 415 && got.length === 0, { a: a.status, b: b.status });
  }
  { // K11
    got.length = 0;
    await call('POST', '/api/read/join/look', { body: { token: 'invite_tok' } });
    await call('POST', '/api/read/join', { body: { token: 'invite_tok' } });
    ok('K11 an invitation\'s token travels in the body to Wrizo, never in Wrizo\'s address', J(got.map((g) => [g.method, g.url, g.body.length])) === J([['GET', '/api/v1/join/invite_tok', 0], ['POST', '/api/v1/join/invite_tok', 0]]) && doors.DOORS.every((d) => !d.ours.includes(':token')), got.map((g) => [g.method, g.url, g.body.toString()]));
  }
  { // K12
    const log = said.join('\n');
    ok('K12 the log holds no word, id or token', said.length > 0 && spent.filter((x) => x && log.includes(x)).length === 0 && !log.includes('invite_tok') && !log.includes('g_1'), { lines: said.length, leaked: spent.filter((x) => x && log.includes(x)).length });
  }
  { // K13
    const index = fs.readFileSync(path.join(SERVER_SRC, 'index.ts'), 'utf8');
    const at = index.indexOf("app.use('/api/read', readDoorsRouter(readDoorsFromEnv(pool)));"), session = index.indexOf('app.use(sessionMiddleware)');
    ok('K13 the server mounts them after the session, and the small body limit does not cut an import short', at > session && session > 0 && index.includes("req.path === '/api/sync' || req.path.startsWith('/api/read/') ? next() : smallJson(req, res, next)"), { at, session });
  }
  { // K14
    const fresh = await wrizo(doors, deps);
    let last = 0, n = 0;
    while (n < 400 && last !== 429) { last = (await fresh('GET', '/api/read/charter', { who: WRITER })).status; n += 1; }
    const other = (await fresh('GET', '/api/read/charter', { who: OTHER })).status;
    ok('K14 one writer cannot call without end, and another is not held back', last === 429 && n === 241 && other === 200, { n, last, other });
  }
  { // K15
    got.length = 0;
    gone.add(WRITER);
    const answers = [];
    const c = await wrizo(doors, deps);
    for (const [ours] of LIST) { const [m, p] = ours.split(' '); answers.push((await c(m, `/api/read${fill(p)}`, { body: m === 'POST' ? { token: 'abc' } : undefined })).status); }
    const reached = got.length;
    const other = (await c('GET', '/api/read/home', { who: OTHER })).status;
    gone.delete(WRITER);
    ok('K15 a door answers nothing to an account that has pressed Delete, even on a sign-in that survived it', answers.every((a) => a === 401) && reached === 0 && other === 200, { answers, reached, other });
  }
  { // K16
    Object.assign(process.env, SETTINGS);
    process.env.SIGNER_CLIENT_1 = J({ ...CLIENT, id: 'wrizo-read-staging', api: 'https://test.check.invalid' });
    process.env.SIGNER_CLIENT_2 = J({ ...CLIENT, id: 'wrizo-read', api: 'https://real.check.invalid' });
    const both = doors.readDoorsFromEnv(db, true)?.client;
    for (const k of [...Object.keys(SETTINGS), 'SIGNER_CLIENT_1', 'SIGNER_CLIENT_2']) delete process.env[k];
    ok('K16 with a test Read and the real one both set, the doors go to the real one, whichever was set first', both?.id === 'wrizo-read' && both?.api === 'https://real.check.invalid', both);
  }
  { // K17
    got.length = 0;
    replies = [{ status: 200, body: { pieces: [] } }, { status: 500, body: {} }];
    const a = await call('GET', '/api/read/home'), b = await call('GET', '/api/read/home');
    ok('K17 an answer of Read\'s says where Read is, for "Open in Read"; an answer of Wrizo\'s own does not', a.status === 200 && a.headers['read-address'] === API && b.status === 502 && b.headers['read-address'] === undefined, { a: a.headers['read-address'] ?? null, b: b.headers['read-address'] ?? null });
  }
  { // M3
    const m = load({ 'readDoors.ts': swap('if (!rows.length)', 'if (false)') });
    const mc = await wrizo(m.load('readDoors.ts'), deps);
    got.length = 0;
    gone.add(WRITER);
    await mc('GET', '/api/read/home');
    gone.delete(WRITER);
    ok('M3 (mutant) never ask about the account: a deleted account still reaches Read, so K15 turns red', got.length === 1, got.length);
  }
  { // M1
    const m = load({ 'readDoors.ts': swap('if (!SAFE_ID.test(value))', 'if (false)') });
    const mc = await wrizo(m.load('readDoors.ts'), deps);
    got.length = 0;
    await mc('GET', '/api/read/guilds/..%2F..%2Fadmin');
    ok('M1 (mutant) any id will do: a path of the caller\'s own making reaches Read, so K5 turns red', got.length === 1, got.map((g) => g.url));
  }
  { // M2
    const m = load({ 'readDoors.ts': swap('r.status === 401 && attempt === 0', 'r.status >= 401 && attempt === 0') });
    const mc = await wrizo(m.load('readDoors.ts'), deps);
    got.length = 0;
    replies = [{ status: 503, body: {} }, { status: 200, body: {} }];
    await mc('POST', '/api/read/import', { body: { n: 1 } });
    ok('M2 (mutant) try again whatever Read answers: a send that may have landed goes twice, so K9 turns red', got.length === 2, got.length);
  }
} catch (e) {
  ok('the check ran to its end', false, String((e && e.stack) || e).slice(0, 600));
} finally {
  for (const srv of servers) { srv.closeAllConnections?.(); srv.close(); }
  for (const x of scratch) x.cleanup();
}
done();
