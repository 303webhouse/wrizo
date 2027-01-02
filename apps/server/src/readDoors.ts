import express, { Router, type Request, type Response as Answer } from 'express';
import { randomUUID } from 'crypto';
import { asyncHandler } from './asyncHandler';
import { requireAuth } from './auth';
import { rateLimit } from './rateLimit';
import { pairwiseSub, signJwt, signerFromEnv, type Signer } from './signer';
import { clientsFromEnv } from './signerSignIn';

// TRUST: THE DOORS, WRIZO'S SERVER CALLING READ FOR A WRITER (the ten-line plan of Dec 30, points 5, 6 and 9; WEAVE's lines 32 to 34 and 36). OFF (DOORS_ON).
// Held by scripts/harness/read-doors-unit.mjs (apps/desktop).
//
// Her browser calls only Wrizo: POST/GET /api/read/<door>. Wrizo calls that one door on Read with a token made for that call: hers, that family, that method
// and path, one minute, one use (the appendix's publish token, typ wrizo-publish+jwt, with `htm` and `htp` added). The browser never holds one.
// THE LIST BELOW IS ALL THERE IS. A door is added here and in the check, or it does not exist. Read's address is a setting; of what her browser sends, only an
// id of a strict shape and the query names listed go into the address.
// KEPT AND LOGGED: nothing of the words that pass. A log line names the door's shape ("GET /guilds/:id"), never an id or a token.
// To Read goes the token, her content and her time zone (Read-Time-Zone, for the days it prints). No cookie, nothing about her device.
// HER EMAIL ADDRESS goes at one door only, the one where Read makes her account: her name there, the first step of joining a circle or starting one (`arrives`; Read's identity/publish.ts, "arrival step 1"). Nick, Jan 1, 2027, 12:34 pm;
// the notice says "When you join or start a circle", so the Workshop asks for that name only after one of those presses.

export const DOORS_ON = false;

export type Family = 'read.circle' | 'read.publish' | 'read.writer';
export interface Door { method: 'GET' | 'POST'; ours: string; family: Family; theirs?: string; theirMethod?: 'GET' | 'POST'; query?: readonly string[]; limit?: number; tokenInBody?: true; /** Read makes her account here: this call's token says her email address */ arrives?: true }

const IMPORT_LIMIT = 8 * 1024 * 1024;   // Read's own ceiling for an import
const BODY_LIMIT = 256 * 1024;
const REPLY_LIMIT = 12 * 1024 * 1024;

export const DOORS: readonly Door[] = [
  // A, come in
  { method: 'GET', ours: '/me', family: 'read.circle' },
  { method: 'GET', ours: '/charter', family: 'read.circle' },
  { method: 'POST', ours: '/me/display-name', family: 'read.circle', arrives: true },
  { method: 'POST', ours: '/me/charter-seen', family: 'read.circle' },
  // B, circle
  { method: 'GET', ours: '/home', family: 'read.circle' },
  { method: 'POST', ours: '/guilds', family: 'read.circle' },
  { method: 'GET', ours: '/guilds/:id', family: 'read.circle' },
  { method: 'GET', ours: '/guilds/:id/table', family: 'read.circle' },
  { method: 'GET', ours: '/guilds/:id/invite', family: 'read.circle' },
  { method: 'POST', ours: '/guilds/:id/invite', family: 'read.circle' },
  { method: 'POST', ours: '/guilds/:id/leave', family: 'read.circle' },
  // an invitation's token stays out of Wrizo's address, and so out of its logs: it comes in the body
  { method: 'POST', ours: '/join/look', theirMethod: 'GET', theirs: '/join/:token', family: 'read.circle', tokenInBody: true },
  { method: 'POST', ours: '/join', theirs: '/join/:token', family: 'read.circle', tokenInBody: true },
  { method: 'GET', ours: '/me/destinations', family: 'read.publish' },
  { method: 'POST', ours: '/import', family: 'read.publish', limit: IMPORT_LIMIT },
  { method: 'GET', ours: '/notes-feed', family: 'read.writer', query: ['writePieceId'] },
  { method: 'POST', ours: '/reports', family: 'read.writer' },
  // C, read
  { method: 'POST', ours: '/pieces/:id/readings', family: 'read.circle' },
  { method: 'GET', ours: '/pieces/:id/desk', family: 'read.circle', query: ['room', 'rev'] },
  { method: 'POST', ours: '/pieces/:id/readings/:rid/file', family: 'read.circle' },
  { method: 'POST', ours: '/pieces/:id/read', family: 'read.circle' },
];

interface Db { query(sql: string, params?: any[]): Promise<{ rows: any[] }> }
export interface ReadDoorDeps { signer: Signer; client: { id: string; api: string }; db: Db; timeoutMs?: number }

/** What the server mounts: nothing while the doors are off, or with no client that names Read's address. */
export function readDoorsFromEnv(db: Db, on: boolean = DOORS_ON): ReadDoorDeps | null {
  if (!on) return null;
  const signer = signerFromEnv(true);
  // the real Read before any other: a test Read set beside it never gets the writers' work
  const clients = signer ? clientsFromEnv().filter((c) => c.api) : [];
  const client = clients.find((c) => c.id === 'wrizo-read') ?? clients[0];
  return signer && client?.api ? { signer, client: { id: client.id, api: client.api }, db } : null;
}

/** One call's token: hers, one family, one method and path, a minute, one use. `email`: at the door where she arrives, and at no other. */
export function readToken({ signer, client }: ReadDoorDeps, userId: string, family: Family, method: string, path: string, email?: string): string {
  const iat = Math.floor(Date.now() / 1000);
  return signJwt(signer, 'wrizo-publish+jwt', { iss: signer.issuer, aud: client.id, sub: pairwiseSub(signer, client.id, userId), scope: family, adult: true, ...(email ? { email, email_verified: false } : {}), htm: method, htp: path, iat, exp: iat + 60, jti: randomUUID() });
}

const SAFE_ID = /^[A-Za-z0-9_-]{1,128}$/;
const ZONE = /^[A-Za-z0-9_+\-/]{1,64}$/;
/** Read's answers her browser is told as they are. A 401 is never one: to her browser it would mean signed out of Wrizo. */
const PASSED = new Set([200, 201, 202, 204, 400, 403, 404, 409, 410, 413, 415, 422, 429, 503]);

function ask(door: Door, deps: ReadDoorDeps) {
  return asyncHandler(async (req: Request, res: Answer) => {
    res.setHeader('Cache-Control', 'no-store');
    const sent = Buffer.isBuffer(req.body) && req.body.length ? (req.body as Buffer) : undefined;
    const params: Record<string, unknown> = { ...req.params };
    let body = sent;
    if (door.tokenInBody) {
      let read: Record<string, unknown> | null = null;
      try { read = JSON.parse(String(sent ?? '')) as Record<string, unknown>; } catch { /* said below */ }
      if (!read || typeof read.token !== 'string') { res.status(400).json({ error: 'invalid_request' }); return; }
      const { token, ...rest } = read;
      params.token = token;
      body = door.theirMethod === 'GET' || !Object.keys(rest).length ? undefined : Buffer.from(JSON.stringify(rest));
    }
    let path = door.theirs ?? door.ours;
    for (const [name, value] of Object.entries(params) as [string, string][]) {
      if (!SAFE_ID.test(value)) { res.status(404).json({ error: 'Not found' }); return; }
      path = path.replace(`:${name}`, value);
    }
    path = `/api/v1${path}`;
    const query = new URLSearchParams();
    for (const name of door.query ?? []) {
      const value = req.query[name];
      if (typeof value === 'string' && value.length <= 200) query.set(name, value);
    }
    const method = door.theirMethod ?? door.method;
    const to = `${deps.client.api}${path}${query.size ? `?${query}` : ''}`;
    const zone = req.get('read-time-zone');
    const userId = req.session.userId as string;
    // nothing for an account that has pressed Delete: the press ends its sign-ins, and this holds if one survives
    const { rows } = await deps.db.query('select email from users where id = $1 and account_deleted_at is null', [userId]);
    if (!rows.length) { res.status(401).json({ error: 'Not authenticated' }); return; }
    const email = door.arrives && typeof rows[0].email === 'string' ? rows[0].email : undefined;
    for (let attempt = 0; ; attempt += 1) {
      const headers: Record<string, string> = { authorization: `Bearer ${readToken(deps, userId, door.family, method, path, email)}`, accept: 'application/json' };
      if (body) headers['content-type'] = 'application/json';
      if (zone && ZONE.test(zone)) headers['read-time-zone'] = zone;
      let r: Awaited<ReturnType<typeof fetch>>;
      let data: Buffer;
      try {
        r = await fetch(to, { method, headers, body, redirect: 'manual', signal: AbortSignal.timeout(deps.timeoutMs ?? (door.limit ? 60_000 : 20_000)) });
        data = Buffer.from(await r.arrayBuffer());
      } catch {
        console.error(`read doors: Read could not be reached (${door.method} ${door.ours})`);   // the reason is not logged: it can quote the address
        res.status(503).json({ error: 'read_unreachable' });
        return;
      }
      if (r.status === 401 && attempt === 0) continue;   // refused, so nothing landed: one new token, once
      const json = !data.length || /json/i.test(r.headers.get('content-type') ?? '');
      if (!PASSED.has(r.status) || !json || data.length > REPLY_LIMIT) {
        console.error(`read doors: Read answered ${r.status} (${door.method} ${door.ours})`);
        if (r.status === 503) res.status(503).json({ error: 'read_unreachable' });
        else res.status(502).json({ error: r.status === 401 ? 'read_refused' : 'read_failed' });
        return;
      }
      // where Read is, for "Open in Read": the address the doors use already, so nobody sets it a second time (Fable, Jan 1, for WEAVE)
      res.setHeader('Read-Address', deps.client.api);
      const wait = r.headers.get('retry-after');
      if (wait) res.setHeader('Retry-After', wait);
      if (!data.length) { res.status(r.status).end(); return; }
      res.status(r.status).type('application/json').send(data);
      return;
    }
  });
}

export function readDoorsRouter(deps: ReadDoorDeps | null): Router {
  const router = Router();
  if (!deps) return router;
  const perWriter = rateLimit(240, 60_000, (req) => String(req.session.userId));
  for (const door of DOORS) {
    if (door.method === 'GET') { router.get(door.ours, requireAuth, perWriter, ask(door, deps)); continue; }
    // a form on another site can post, but it cannot say it is JSON
    const asJson = (req: Request, res: Answer, next: () => void): void => {
      if (!/^application\/json\b/i.test(req.headers['content-type'] ?? '')) { res.status(415).json({ error: 'send JSON' }); return; }
      next();
    };
    router.post(door.ours, requireAuth, perWriter, asJson, express.raw({ type: () => true, limit: door.limit ?? BODY_LIMIT }), ask(door, deps));
  }
  return router;
}
