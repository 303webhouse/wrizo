// TRUST: THE SIGNER, FIRST SLICE (the ten-line plan of Dec 30; Fable, 7:34 pm: "yes to the ten lines. Start."; order: the published key and her id first).
// The server's own signer.ts, transpiled and run here; keys and secrets are made for this run. No database, no browser, nothing sent anywhere but to this process.
//   K1  off by its constant: with every setting present there is no signer and no address
//   K2  switched on, a missing or unusable setting (address, key, id secret) means no signer
//   K3  nothing written to the log carries any part of a key or secret
//   K4  the discovery page: the app's own address, ES256 and S256 only, a secret client, a made-for-Read id; Read may ask for her address, and none stands on the page; no cookie
//   K5  the published key: exactly its public fields, named by its own thumbprint, fresh every minute
//   K6  the key to come is published beside the current one, and the current one still signs
//   K7  an unusable key to come is left out, and the signer still stands
//   K8  what it signs verifies with the published key, and not once altered
//   K9  her id in Read: the same each time, different by writer, by client and by secret; her account's id is not in it
//   K10 the server mounts it before the session, so no cookie or session touches it
import { createPublicKey, generateKeyPairSync, randomBytes, randomUUID, verify, createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadServer, svRequire, SERVER_SRC } from '../../../server/scripts/tutor-eval/load-server.mjs';

const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 500)}`); };
const attempt = async (name, fn) => { try { const [pass, detail] = await fn(); ok(name, pass, detail); } catch (e) { ok(name, false, e && e.message); } };

const makeKey = (curve = 'P-256') => generateKeyPairSync('ec', { namedCurve: curve }).privateKey.export({ format: 'jwk' });
const KEY = makeKey(), NEXT = makeKey(), OTHER = makeKey();
const SECRET = randomBytes(32).toString('base64url');
const ISSUER = 'https://wrizo.check.invalid';
const GOOD = { issuer: ISSUER, key: JSON.stringify(KEY), idSecret: SECRET };
const thumb = (k) => createHash('sha256').update(JSON.stringify({ crv: k.crv, kty: k.kty, x: k.x, y: k.y })).digest('base64url');

const said = [];
for (const how of ['log', 'warn', 'error']) { const real = console[how].bind(console); console[how] = (...a) => { const line = a.map(String).join(' '); if (/^(PASS|FAIL|\n?SIGNER)/.test(line)) real(line); else said.push(line); }; }

const s = loadServer({ files: ['signer.ts'] });
const signer = () => s.load('signer.ts');
const express = svRequire('express');
const servers = [];
async function serve(router) {
  const app = express();
  app.use(router);
  app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
  const srv = await new Promise((resolve) => { const x = app.listen(0, '127.0.0.1', () => resolve(x)); });
  servers.push(srv);
  return async (p) => { const r = await fetch(`http://127.0.0.1:${srv.address().port}${p}`); const text = await r.text(); return { status: r.status, text, json: (() => { try { return JSON.parse(text); } catch { return null; } })(), cookie: r.headers.get('set-cookie'), cache: r.headers.get('cache-control') }; };
}
const routes = (r) => r.stack.filter((l) => l.route).length;
const DOC = '/.well-known/openid-configuration', KEYS = '/.well-known/jwks.json';

try {
  await attempt('K1 off by its constant: with every setting present there is no signer and no address', async () => {
    Object.assign(process.env, { SIGNER_ISSUER: ISSUER, SIGNER_KEY: GOOD.key, SIGNER_ID_SECRET: SECRET });
    const m = signer();
    const off = m.signerFromEnv(), on = m.signerFromEnv(true);
    for (const k of ['SIGNER_ISSUER', 'SIGNER_KEY', 'SIGNER_ID_SECRET']) delete process.env[k];
    return [m.SIGNER_ON === false && off === null && on !== null && routes(m.signerPublicRouter(off)) === 0 && routes(m.signerPublicRouter(on)) === 2, J({ on: m.SIGNER_ON, off: off !== null, made: on !== null })];
  });

  await attempt('K2 a missing or unusable setting means no signer', async () => {
    const m = signer();
    const { d, ...publicOnly } = KEY;
    const bad = {
      noIssuer: { ...GOOD, issuer: undefined }, plainHttp: { ...GOOD, issuer: 'http://wrizo.check.invalid' }, withPath: { ...GOOD, issuer: `${ISSUER}/app` }, slash: { ...GOOD, issuer: `${ISSUER}/` },
      noKey: { ...GOOD, key: undefined }, notJson: { ...GOOD, key: 'not a key' }, publicOnly: { ...GOOD, key: J(publicOnly) }, wrongCurve: { ...GOOD, key: J(makeKey('P-384')) },
      mismatched: { ...GOOD, key: J({ ...KEY, x: OTHER.x, y: OTHER.y }) },
      noSecret: { ...GOOD, idSecret: undefined }, shortSecret: { ...GOOD, idSecret: randomBytes(31).toString('base64url') }, spacedSecret: { ...GOOD, idSecret: 'a short passphrase with spaces that is long enough to fool a length' },
    };
    const stood = Object.entries(bad).filter(([, v]) => m.readSigner(v) !== null).map(([n]) => n);
    const trimmed = m.readSigner({ issuer: `${ISSUER}\r\n`, key: `${GOOD.key}\r\n`, idSecret: `${SECRET}\r\n` });
    return [stood.length === 0 && m.readSigner(GOOD) !== null && trimmed !== null && trimmed.issuer === ISSUER, J({ stood, trimmed: trimmed !== null })];
  });

  // SUCCESSOR (Fable; Nick's answer, Jan 1, 2027, 12:34 pm: Read gets her address, for notices about the account only). Before it the page named no email at all.
  await attempt('K4 the discovery page: the app\'s own address, ES256 and S256 only, a secret client, a pairwise id; Read may ask for her address, and none stands here; no cookie', async () => {
    const m = signer();
    const get = await serve(m.signerPublicRouter(m.readSigner(GOOD)));
    const r = await get(DOC);
    const d = r.json || {};
    const want = {
      issuer: ISSUER, authorization_endpoint: `${ISSUER}/oauth/authorize`, token_endpoint: `${ISSUER}/oauth/token`, userinfo_endpoint: `${ISSUER}/oauth/userinfo`, jwks_uri: `${ISSUER}${KEYS}`,
      response_types_supported: ['code'], grant_types_supported: ['authorization_code'], subject_types_supported: ['pairwise'], id_token_signing_alg_values_supported: ['ES256'],
      code_challenge_methods_supported: ['S256'], token_endpoint_auth_methods_supported: ['client_secret_basic'], scopes_supported: ['openid', 'email', 'wrizo.theme'], claims_supported: ['sub', 'adult', 'email', 'email_verified', 'theme'],
    };
    return [r.status === 200 && J(d) === J(want) && !/@/.test(r.text) && r.cookie === null && /max-age=60\b/.test(r.cache || ''), J({ status: r.status, cache: r.cache, d })];
  });

  await attempt('K5 the published key: exactly its public fields, named by its own thumbprint, fresh every minute', async () => {
    const m = signer();
    const get = await serve(m.signerPublicRouter(m.readSigner(GOOD)));
    const r = await get(KEYS);
    const want = { keys: [{ kty: 'EC', crv: 'P-256', x: KEY.x, y: KEY.y, kid: thumb(KEY), use: 'sig', alg: 'ES256' }] };
    return [r.status === 200 && J(r.json) === J(want) && !r.text.includes(KEY.d) && r.cookie === null && /max-age=60\b/.test(r.cache || ''), J({ status: r.status, cache: r.cache, got: r.json })];
  });

  await attempt('K6 the key to come is published beside the current one, and the current one still signs', async () => {
    const m = signer();
    const made = m.readSigner({ ...GOOD, next: J(NEXT) });
    const get = await serve(m.signerPublicRouter(made));
    const r = await get(KEYS);
    const head = JSON.parse(Buffer.from(m.signJwt(made, 'JWT', { a: 1 }).split('.')[0], 'base64url').toString());
    return [J((r.json?.keys || []).map((k) => k.kid)) === J([thumb(KEY), thumb(NEXT)]) && head.kid === thumb(KEY) && !r.text.includes(NEXT.d) && !r.text.includes(KEY.d), J({ kids: r.json?.keys?.map((k) => k.kid), signed: head.kid })];
  });

  await attempt('K7 an unusable key to come is left out, and the signer still stands', async () => {
    const m = signer();
    const made = m.readSigner({ ...GOOD, next: 'not a key' });
    return [!!made && made.published.length === 1 && made.published[0].kid === thumb(KEY), J({ stands: !!made, published: made?.published.length })];
  });

  await attempt('K8 what it signs verifies with the published key, and not once altered', async () => {
    const m = signer();
    const made = m.readSigner(GOOD);
    const get = await serve(m.signerPublicRouter(made));
    const jwk = (await get(KEYS)).json.keys[0];
    const token = m.signJwt(made, 'wrizo-publish+jwt', { iss: ISSUER, sub: 'x', jti: randomUUID() });
    const [h, p, sig] = token.split('.');
    const head = JSON.parse(Buffer.from(h, 'base64url').toString());
    const pub = createPublicKey({ key: jwk, format: 'jwk' });
    const good = (body) => verify('sha256', Buffer.from(`${h}.${body}`), { key: pub, dsaEncoding: 'ieee-p1363' }, Buffer.from(sig, 'base64url'));
    const altered = Buffer.from(J({ iss: ISSUER, sub: 'someone else' })).toString('base64url');
    return [J(head) === J({ alg: 'ES256', typ: 'wrizo-publish+jwt', kid: jwk.kid }) && good(p) === true && good(altered) === false && Buffer.from(sig, 'base64url').length === 64, J({ head })];
  });

  await attempt('K9 her id in Read: the same each time, different by writer, by client and by secret; her account\'s id is not in it', async () => {
    const m = signer();
    const a = m.readSigner(GOOD), b = m.readSigner({ ...GOOD, idSecret: randomBytes(32).toString('base64url') });
    const her = randomUUID(), him = randomUUID();
    const one = m.pairwiseSub(a, 'read-live', her);
    const all = [one, m.pairwiseSub(a, 'read-live', him), m.pairwiseSub(a, 'read-other', her), m.pairwiseSub(b, 'read-live', her)];
    let refused = 0;
    for (const [c, u] of [['', her], ['read-live', '']]) { try { m.pairwiseSub(a, c, u); } catch { refused += 1; } }
    return [m.pairwiseSub(a, 'read-live', her) === one && new Set(all).size === 4 && all.every((x) => /^[A-Za-z0-9_-]{43}$/.test(x)) && !one.includes(her.slice(0, 8)) && refused === 2, J({ distinct: new Set(all).size, refused })];
  });

  await attempt('K3 nothing written to the log carries any part of a key or secret', async () => {
    const log = said.join('\n');
    const secrets = [KEY.d, NEXT.d, OTHER.d, SECRET, 'a short passphrase'];
    return [!secrets.some((x) => log.includes(x)), J({ lines: said.length })];
  });

  // PARKED (TRUST, Dec 30): K10 mounted the public key under the sign-in's switch. Read checks a deleted-account event against that key, and the event follows the settings, not the switch
  // (signerEvents.ts), so the key must too: with the switch off again, Read could not check it. The old lines, verbatim:
//   await attempt('K10 the server mounts it before the session, so no cookie or session touches it', async () => {
//   const index = fs.readFileSync(path.join(SERVER_SRC, 'index.ts'), 'utf8');
//   const at = index.indexOf('app.use(signerPublicRouter(signerFromEnv()));'), session = index.indexOf('app.use(sessionMiddleware)');
//   return [at > 0 && session > 0 && at < session, J({ at, session })];
//   });
  await attempt('K10 the server mounts it before the session, and the public key is served whenever the settings exist, so Read can check a deletion event while the sign-in is switched off', async () => {
    const index = fs.readFileSync(path.join(SERVER_SRC, 'index.ts'), 'utf8');
    const at = index.indexOf('app.use(signerPublicRouter(signerFromEnv(true)));'), session = index.indexOf('app.use(sessionMiddleware)');
    return [at > 0 && session > 0 && at < session, J({ at, session })];
  });
} finally {
  for (const srv of servers) srv.close();
  s.cleanup();
}
const failed = checks.filter((p) => !p).length;
console.log(failed === 0 && checks.length === 10 ? `\nSIGNER VERIFY: PASS (${checks.length} checks)` : `\nSIGNER VERIFY: FAIL - ${failed}/${checks.length} failed (expected 10)`);
process.exit(failed === 0 && checks.length === 10 ? 0 : 1);
