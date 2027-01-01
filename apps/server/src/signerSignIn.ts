import express, { Router, type Request, type Response } from 'express';
import { createHash, randomBytes, timingSafeEqual } from 'crypto';
import { env } from './env';
import { asyncHandler } from './asyncHandler';
import { rateLimit } from './rateLimit';
import { pairwiseSub, signerFromEnv, signJwt, SIGNER_ON, type Signer } from './signer';

// TRUST: THE SIGNER, SECOND SLICE, THE SIGN-IN (identity draft 1, signed by Nick Nov 4, and its appendix; the ten-line plan of Dec 30, lines 4, 8 and 9; Fable, 7:34 pm: "yes to the ten lines. Start.").
// OAuth 2.0 authorization code with PKCE (S256), for Read's own server: GET /oauth/authorize, GET /oauth/resume, POST /oauth/token, GET /oauth/userinfo. Held by scripts/signer-signin-pg.mjs.
//
// CODES AND ACCESS TOKENS LIVE IN THIS ONE SERVER'S MEMORY. A second server, or a restart in the minute between a code and its trade, breaks them: a known break, not a surprise (Fable, Dec 30, point 4).
// Nothing about a sign-in is stored in the database, and nothing here logs a code, a token, a secret or an account.
//
// WHAT READ GETS: an id made for Read (never the account's), "18 or over", her email address where Read asks for it (scope email; Nick, Jan 1, 2027, 12:34 pm: for notices about the account only, shown to no one, deleted with the
// account; the notice says so), and her theme if Read asks for it (scope wrizo.theme) and she has saved one. email_verified is false: Wrizo does not check an address.
// Her page tone and Machina's cast are kept on each device only, not on her account, so they are not in the theme.
//
// SETTINGS, on top of the signer's (signer.ts): one line of JSON for each client of Read, SIGNER_CLIENT_1 to SIGNER_CLIENT_4:
//   {"id":"<its own id>","secretHash":"<SHA-256 of its secret, base64url>","returnTo":["https://<its exact return address>"],"eventsTo":"https://<where it hears of a deleted account>","api":"https://<Read's own address, for the doors; optional>"}
// Wrizo keeps only the hash of a client's secret; the secret itself is typed into Read's settings.

export interface ReadClient { id: string; secretHash: string; returnTo: string[]; eventsTo: string; api?: string }
interface Db { query(sql: string, params?: any[]): Promise<{ rows: any[] }> }
export interface SignInDeps { signer: Signer; clients: ReadClient[]; db: Db; now?: () => number }

const CODE_MS = 60_000;
const ACCESS_SECONDS = 3600;
const HELD_MAX = 5000;          // of each kind; past it the oldest goes
const ASK_COOKIE = 'wrizo_read_ask';
const ASK_PARAMS = ['response_type', 'client_id', 'redirect_uri', 'scope', 'state', 'nonce', 'code_challenge', 'code_challenge_method'] as const;

const sha256 = (v: string): string => createHash('sha256').update(v).digest('base64url');
const same = (a: string, b: string): boolean => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };
const fresh = (): string => randomBytes(32).toString('base64url');

/** A client from its setting, or null. Every address must be https with no fragment, and a client that could not be told of a deleted account is no client. */
export function readClient(line: string | undefined): ReadClient | null {
  try {
    const c = JSON.parse((line ?? '').trim()) as Partial<ReadClient>;
    if (typeof c.id !== 'string' || !/^[a-z0-9-]{3,64}$/.test(c.id)) return null;
    if (typeof c.secretHash !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(c.secretHash)) return null;
    if (!Array.isArray(c.returnTo) || c.returnTo.length < 1 || c.returnTo.length > 4) return null;
    const usable = (u: unknown): boolean => typeof u === 'string' && /^https:\/\/[a-z0-9.-]+(:\d+)?\/[^\s#]*$/.test(u);
    if (!c.returnTo.every(usable) || !usable(c.eventsTo)) return null;
    if (c.api !== undefined && !(typeof c.api === 'string' && /^https:\/\/[a-z0-9.-]+(:\d+)?$/.test(c.api))) return null;   // Read's address and nothing after it: the doors add the path
    return { id: c.id, secretHash: c.secretHash, returnTo: c.returnTo, eventsTo: c.eventsTo as string, ...(c.api === undefined ? {} : { api: c.api as string }) };
  } catch {
    return null;
  }
}

/** The clients the settings name; one that cannot be used is left out and said by its setting's name. */
export function clientsFromEnv(): ReadClient[] {
  const clients: ReadClient[] = [];
  for (let n = 1; n <= 4; n += 1) {
    const line = process.env[`SIGNER_CLIENT_${n}`];
    if (!(line ?? '').trim()) continue;
    const client = readClient(line);
    if (client) clients.push(client);
    else console.error(`signer: SIGNER_CLIENT_${n} is not usable and is left out`);
  }
  return clients;
}

/** What the server mounts: nothing while the signer is off, or with no usable client. */
export function signInFromEnv(db: Db, on: boolean = SIGNER_ON): SignInDeps | null {
  const signer = signerFromEnv(on);
  if (!signer) return null;
  const clients = clientsFromEnv();
  if (!clients.length) { console.error('signer: no sign-in, no SIGNER_CLIENT_ setting is usable'); return null; }
  return { signer, clients, db };
}

// Fugue ('volant') is open since Dec 31: without it a writer in Fugue would send Read no theme and never know why (Fable, Dec 30).
const THEMES = ['plateau', 'flux', 'machina', 'nomad', 'volant'];
const isMap = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Her theme as the account holds it (users.prefs: deskTheme, room, themeCustom, flourishOff), or null if she has no saved theme. Only switches turned off are listed. */
export function themeClaim(prefs: unknown): Record<string, unknown> | null {
  const p = isMap(prefs) ? prefs : {};
  const id = isMap(p.deskTheme) ? p.deskTheme.id : null;
  if (typeof id !== 'string' || !THEMES.includes(id)) return null;
  const chosen = isMap(p.room) ? p.room.value : null;
  const room = chosen === 'light' || chosen === 'dark' ? chosen : 'clock';
  const switches: Record<string, Record<string, false>> = {};
  const off = (theme: string, key: string): void => { (switches[theme] ??= {})[key] = false; };
  for (const theme of THEMES) {
    const custom = isMap(p.themeCustom) ? p.themeCustom[theme] : null;
    if (isMap(custom)) for (const [k, v] of Object.entries(custom)) if (v === false && /^[A-Za-z]{1,32}$/.test(k)) off(theme, k);
    if (isMap(p.flourishOff) && p.flourishOff[theme] === true) off(theme, 'flourish');
  }
  return { id, room, ...(id === 'machina' ? {} : { cast: null }), switches };
}

/** Held in memory with a time to die; the oldest goes when it is full. */
function holder<T extends { until: number }>(now: () => number) {
  const map = new Map<string, T>();
  return {
    put(secret: string, value: T): void {
      for (const [k, v] of map) if (v.until <= now()) map.delete(k);
      if (map.size >= HELD_MAX) map.delete(map.keys().next().value as string);
      map.set(sha256(secret), value);
    },
    get(key: string): T | undefined {
      const v = map.get(key);
      if (v && v.until <= now()) { map.delete(key); return undefined; }
      return v;
    },
    delete(key: string): void { map.delete(key); },
  };
}

interface Held { clientId: string; userId: string; sid: string; scope: string; until: number }
interface Code extends Held { redirectUri: string; challenge: string; nonce: string | null }

/** One query parameter as one string; anything else (missing, repeated, nested) is null. */
const one = (v: unknown): string | null => (typeof v === 'string' ? v : null);

function cookieOf(req: Request, name: string): string | null {
  for (const part of String(req.headers.cookie ?? '').split(';')) {
    const at = part.indexOf('=');
    if (at > 0 && part.slice(0, at).trim() === name) { try { return decodeURIComponent(part.slice(at + 1).trim()); } catch { return null; } }
  }
  return null;
}

export function signerSignInRouter(deps: SignInDeps | null): Router {
  const router = express.Router();
  if (!deps) return router;
  const { signer, clients, db } = deps;
  const now = deps.now ?? Date.now;
  const codes = holder<Code>(now);
  const access = holder<Held>(now);

  /** She is who she was: the same Wrizo sign-in still stands (not signed out) and the account is not deleted. Her prefs and her address, or null. */
  const stillHer = async (userId: string, sid: string): Promise<{ prefs: unknown; email: unknown } | null> => {
    const { rows } = await db.query(
      `select u.prefs, u.email from users u join session s on s.sess->>'userId' = u.id::text and s.sid = $2 and s.expire > now() where u.id::text = $1 and u.account_deleted_at is null`,
      [userId, sid],
    );
    return rows[0] ?? null;
  };

  const refusePlainly = (res: Response): void => { res.status(400).type('text/plain').send('This sign-in link is not one Wrizo knows.'); };
  const sendBack = (res: Response, redirectUri: string, params: Record<string, string | null>): void => {
    const to = new URL(redirectUri);
    for (const [k, v] of Object.entries(params)) if (v !== null) to.searchParams.set(k, v);
    res.setHeader('Cache-Control', 'no-store');
    res.redirect(302, to.toString());
  };

  /** One ask from Read, from the address bar or from the cookie that kept it while she signed in. It is judged the same either time. */
  async function answer(req: Request, res: Response, q: Record<string, unknown>): Promise<void> {
    const client = clients.find((c) => c.id === one(q.client_id));
    const redirectUri = one(q.redirect_uri);
    // until both are known and exact, nothing is sent anywhere
    if (!client || redirectUri === null || !client.returnTo.includes(redirectUri)) return refusePlainly(res);
    const state = one(q.state);
    const no = (error: string): void => sendBack(res, redirectUri, { error, state: state && state.length <= 512 ? state : null });

    if (ASK_PARAMS.some((k) => q[k] !== undefined && typeof q[k] !== 'string') || (state ?? '').length > 512 || (one(q.nonce) ?? '').length > 255) return no('invalid_request');
    if (one(q.response_type) !== 'code') return no('unsupported_response_type');
    const asked = (one(q.scope) ?? '').split(' ');
    if (!asked.includes('openid')) return no('invalid_scope');
    const challenge = one(q.code_challenge) ?? '';
    if (one(q.code_challenge_method) !== 'S256' || !/^[A-Za-z0-9_-]{43}$/.test(challenge)) return no('invalid_request');

    const userId = req.session?.userId;
    const hers = userId ? await stillHer(userId, req.sessionID) : null;
    if (!userId || !hers) {
      if (one(q.prompt) === 'none') return no('login_required');
      const keep = new URLSearchParams();
      for (const k of ASK_PARAMS) { const v = one(q[k]); if (v !== null) keep.set(k, v); }
      res.cookie(ASK_COOKIE, keep.toString(), { httpOnly: true, sameSite: 'lax', secure: env.isProd, path: '/oauth', maxAge: 600_000 });
      res.setHeader('Cache-Control', 'no-store');
      res.redirect(302, '/?back=read');
      return;
    }
    res.clearCookie(ASK_COOKIE, { path: '/oauth' });
    const code = fresh();
    const scope = ['openid', ...['email', 'wrizo.theme'].filter((s) => asked.includes(s))].join(' ');   // what Read asked for and Wrizo gives; anything else is left out, not refused
    codes.put(code, { clientId: client.id, userId, sid: req.sessionID, scope, redirectUri, challenge, nonce: one(q.nonce), until: now() + CODE_MS });
    sendBack(res, redirectUri, { code, state });
  }

  const askerKey = (req: Request): string => (req.session?.userId ? 'u:' + req.session.userId : req.ip || req.socket.remoteAddress || 'unknown');
  const askLimit = rateLimit(60, 60_000, askerKey);

  router.get('/oauth/authorize', askLimit, asyncHandler(async (req: Request, res: Response) => { await answer(req, res, req.query as Record<string, unknown>); }));

  router.get('/oauth/resume', askLimit, asyncHandler(async (req: Request, res: Response) => {
    const kept = cookieOf(req, ASK_COOKIE);
    // she pressed Back, or the ten minutes went by: nothing is asked for, and she is signed in, so she goes into Wrizo. The plain refusal is for a client or an address we do not know.
    if (!kept) { res.setHeader('Cache-Control', 'no-store'); res.redirect(302, '/'); return; }
    await answer(req, res, Object.fromEntries(new URLSearchParams(kept)));
  }));

  /** The claims that are about her, made again each time so a changed theme shows. */
  const about = (clientId: string, userId: string, scope: string, hers: { prefs: unknown; email: unknown }): Record<string, unknown> => {
    const theme = scope.split(' ').includes('wrizo.theme') ? themeClaim(hers.prefs) : null, mail = scope.split(' ').includes('email') && typeof hers.email === 'string' && hers.email ? { email: hers.email, email_verified: false } : {};
    // 'adult' may be said of everybody: every account made since the sign-up box says so (auth.ts takes no account without it), and the two older ones are Nick's own (Fable, Dec 30)
    return { sub: pairwiseSub(signer, clientId, userId), adult: true, ...mail, ...(theme ? { theme } : {}) };
  };

  /** client_secret_basic: the id and secret in the Authorization header, each form-encoded (RFC 6749 2.3.1). */
  const clientOf = (req: Request): ReadClient | null => {
    const m = /^Basic ([A-Za-z0-9+/=]+)$/.exec(String(req.headers.authorization ?? ''));
    if (!m) return null;
    const pair = Buffer.from(m[1], 'base64').toString();
    const at = pair.indexOf(':');
    if (at < 1) return null;
    try {
      const [id, secret] = [pair.slice(0, at), pair.slice(at + 1)].map((v) => decodeURIComponent(v.replace(/\+/g, ' ')));
      const client = clients.find((c) => c.id === id);
      return client && same(sha256(secret), client.secretHash) ? client : null;
    } catch {
      return null;
    }
  };

  // Read's one server trades every writer's code, so this limit is by its address and generous
  router.post('/oauth/token', rateLimit(600, 60_000), express.urlencoded({ extended: false, limit: '8kb' }), asyncHandler(async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const refuse = (status: number, error: string): void => { res.status(status).json({ error }); };
    const client = clientOf(req);
    if (!client) { res.setHeader('WWW-Authenticate', 'Basic realm="wrizo"'); return refuse(401, 'invalid_client'); }
    if (!req.is('application/x-www-form-urlencoded')) return refuse(400, 'invalid_request');
    const body = (req.body ?? {}) as Record<string, unknown>;
    if (one(body.grant_type) !== 'authorization_code') return refuse(400, 'unsupported_grant_type');
    const code = one(body.code) ?? '';
    const verifier = one(body.code_verifier) ?? '';
    const key = sha256(code);
    const held = codes.get(key);
    if (!held) return refuse(400, 'invalid_grant');
    codes.delete(key);   // one use, whatever follows
    if (held.clientId !== client.id || one(body.redirect_uri) !== held.redirectUri || !/^[A-Za-z0-9._~-]{43,128}$/.test(verifier) || !same(sha256(verifier), held.challenge)) return refuse(400, 'invalid_grant');
    const hers = await stillHer(held.userId, held.sid);
    if (!hers) return refuse(400, 'invalid_grant');

    const iat = Math.floor(now() / 1000);
    const claims = { iss: signer.issuer, aud: client.id, exp: iat + ACCESS_SECONDS, iat, ...(held.nonce !== null ? { nonce: held.nonce } : {}), ...about(client.id, held.userId, held.scope, hers) };
    const token = fresh();
    access.put(token, { clientId: client.id, userId: held.userId, sid: held.sid, scope: held.scope, until: now() + ACCESS_SECONDS * 1000 });
    res.json({ access_token: token, token_type: 'Bearer', expires_in: ACCESS_SECONDS, scope: held.scope, id_token: signJwt(signer, 'JWT', claims) });
  }));

  router.get('/oauth/userinfo', rateLimit(600, 60_000), asyncHandler(async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const m = /^Bearer ([A-Za-z0-9_-]{43})$/.exec(String(req.headers.authorization ?? ''));
    const key = m ? sha256(m[1]) : '';
    const held = m ? access.get(key) : undefined;
    const hers = held ? await stillHer(held.userId, held.sid) : null;
    if (!held || !hers) {
      if (held) access.delete(key);
      res.setHeader('WWW-Authenticate', 'Bearer error="invalid_token"');
      res.status(401).json({ error: 'invalid_token' });
      return;
    }
    res.json(about(held.clientId, held.userId, held.scope, hers));
  }));

  return router;
}
