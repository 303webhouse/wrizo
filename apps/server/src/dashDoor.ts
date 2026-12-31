import { createHmac, timingSafeEqual } from 'node:crypto';
import { Router, type Request, type Response, type NextFunction } from 'express';
import type { Pool } from 'pg';
import { asyncHandler } from './asyncHandler';
import { rateLimit } from './rateLimit';
import { readDash } from './dashRead';
import { readCopies } from './dashCopies';
import { recordOpened, readOpened } from './dashOpened';
import { ACCOUNT_LOOKUP_ON, lookUpAccount } from './accountLookup';

// TRUST, THE DASHBOARD'S DOOR, STAGE F (Nick picked a page inside Wrizo, Dec 15, 2:10 pm; Fable cleared the plan to build OFF, 2:33 pm). Everything under /api/owner:
//   POST /code { code }     the six digits from the owner's phone -> 204, and the door is open in this session for half an hour; 401 { error: 'wrong' }; 429 after five wrong tries, for 15 minutes
//   GET  /screen/<name>     this_week, coming_back, writing, doors, first_steps, upkeep, support -> that screen's numbers; 401 { error: 'code' } until the code is typed
//   POST /lookup { email }  the account lookup's one question (accountLookup.ts), only while ACCOUNT_LOOKUP_ON is true too
// The 204 and every 200 carry X-Owner-Door-Left, the whole seconds the door stays open, so the owner's page can clear itself at the half hour without asking again (each asking is a line in the record).
// THE ORDER IS THE PROMISE: the owner's account, then the code, then the line in dash.opened COMMITTED (notice sentence 5), and only then a read, as dash_read in a read-only transaction. To anyone who is not the owner, signed in or not, every
// address here is passed on as if this file did not exist, so it gets the app's own "Not found". Nothing here writes but that line, and nothing deletes or exports.
// The secret is the OWNER_CODE_SECRET setting and the owner is the OWNER_ACCOUNT_ID setting; neither is logged, stored or sent. On since Dec 30 (DASH_DOOR_ON), and without both settings there is no route at all. Held by scripts/dash-door-pg.mjs.
export const DASH_DOOR_ON = true;

declare module 'express-session' {
  interface SessionData {
    ownerDoorAt?: number;
  }
}

const OPEN_FOR_MS = 30 * 60_000;
const LOCK_FOR_MS = 15 * 60_000;
const WRONG_TRIES = 5;
const WHO = 'owner';

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function fromBase32(text: string): Buffer | null {
  const clean = text.replace(/[\s=]/g, '').toUpperCase();
  if (!clean || /[^A-Z2-7]/.test(clean)) return null;
  const out: number[] = [];
  let bits = 0, value = 0;
  for (const ch of clean) {
    value = ((value << 5) | B32.indexOf(ch)) & 0xfff;
    bits += 5;
    if (bits >= 8) { bits -= 8; out.push((value >>> bits) & 0xff); }
  }
  return Buffer.from(out);
}

/** The six digits for one half-minute (RFC 6238: HMAC-SHA1 of the step number, truncated). `step` is seconds since 1970 divided by 30. */
export function codeAt(secret: string, step: number): string {
  const key = fromBase32(secret);
  if (!key) throw new Error('not a secret');
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(step));
  const mac = createHmac('sha1', key).update(msg).digest();
  const at = mac[mac.length - 1] & 0x0f;
  return String((mac.readUInt32BE(at) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}

const SCREENS: Record<string, (db: { query(sql: string): Promise<{ rows: any[] }> }) => Promise<unknown>> = {
  this_week: async (db) => (await readDash(db)).s1,
  coming_back: async (db) => (await readDash(db)).s2,
  writing: async (db) => (await readDash(db)).s3,
  doors: async (db) => (await readDash(db)).s4,
  first_steps: async (db) => (await readDash(db)).s5,
  upkeep: async (db) => { const d = await readDash(db); return { asks: d.s6, storage: d.storage, copies: await readCopies(db) }; },
  support: async (db) => ({ opened: await readOpened(db) }),
};

async function readAsDashRead<T>(pool: Pool, ask: (db: { query(sql: string): Promise<{ rows: any[] }> }) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('begin transaction read only');
    await client.query('set local role dash_read');
    return await ask(client);
  } finally {
    await client.query('rollback').catch(() => {});
    client.release();
  }
}

export interface DoorOptions { pool: Pool; on?: boolean; ownerId?: string; secret?: string; lookupOn?: boolean; now?: () => number }

export function dashDoorRouter(opts: DoorOptions): Router {
  const router = Router();
  // trimmed: a value handed in from a file or a clipboard ends in a line break, and the account is compared letter for letter
  const ownerId = (opts.ownerId ?? process.env.OWNER_ACCOUNT_ID ?? '').trim();
  const secret = opts.secret ?? process.env.OWNER_CODE_SECRET ?? '';
  if (!(opts.on ?? DASH_DOOR_ON) || !ownerId || (fromBase32(secret)?.length ?? 0) < 16) return router;
  const now = opts.now ?? Date.now;
  const pool = opts.pool;
  const lookupOn = opts.lookupOn ?? ACCOUNT_LOOKUP_ON;

  // in memory on purpose: forgotten when the server restarts
  let wrong = 0, lockedUntil = 0, lastStep = -1;

  const owners = (req: Request, res: Response, next: NextFunction): void => {
    if (req.session?.userId !== ownerId) { next('route'); return; }
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    next();
  };
  const opened = (req: Request, res: Response, next: NextFunction): void => {
    const at = req.session.ownerDoorAt;
    if (typeof at !== 'number' || now() - at < 0 || now() - at > OPEN_FOR_MS) { res.status(401).json({ error: 'code' }); return; }
    next();
  };
  const no = (res: Response): void => { res.status(503).json({ error: 'unavailable' }); };
  const sayLeft = (req: Request, res: Response): void => {
    res.setHeader('X-Owner-Door-Left', String(Math.max(0, Math.floor(((req.session.ownerDoorAt ?? 0) + OPEN_FOR_MS - now()) / 1000))));
  };

  router.post('/code', owners, asyncHandler(async (req: Request, res: Response) => {
    if (now() < lockedUntil) { res.status(429).json({ error: 'locked' }); return; }
    const given = (req.body as { code?: unknown } | undefined)?.code;
    const step = Math.floor(now() / 30_000);
    let match = -1;
    if (typeof given === 'string' && /^\d{6}$/.test(given)) {
      // this half-minute and one either side, for a phone whose clock is a little off; never a step at or before the last one used
      for (const s of [step - 1, step, step + 1]) {
        if (s > lastStep && timingSafeEqual(Buffer.from(given), Buffer.from(codeAt(secret, s)))) match = s;
      }
    }
    if (match < 0) {
      wrong += 1;
      if (wrong >= WRONG_TRIES) { wrong = 0; lockedUntil = now() + LOCK_FOR_MS; }
      res.status(401).json({ error: 'wrong' });
      return;
    }
    lastStep = match;
    wrong = 0;
    try {
      if (!(await recordOpened(pool, WHO, 'sign_in'))) { no(res); return; }
    } catch { no(res); return; }
    req.session.ownerDoorAt = now();
    sayLeft(req, res);
    res.status(204).end();
  }));

  router.get('/screen/:screen', (req: Request, _res: Response, next: NextFunction) => {
    next(Object.prototype.hasOwnProperty.call(SCREENS, String(req.params.screen)) ? undefined : 'route');
  }, owners, opened, asyncHandler(async (req: Request, res: Response) => {
    const screen = String(req.params.screen);
    let body: unknown;
    try {
      if (!(await recordOpened(pool, WHO, screen))) { no(res); return; }
      body = await readAsDashRead(pool, SCREENS[screen]);
      // the page draws the lookup's box only when there is a lookup to ask (its notice sentence has no yes yet)
      if (screen === 'support') body = { ...(body as object), lookup: lookupOn };
    } catch { no(res); return; }
    sayLeft(req, res);
    res.json(body);
  }));

  if (lookupOn) {
    router.post('/lookup', owners, opened, rateLimit(20, 60_000), asyncHandler(async (req: Request, res: Response) => {
      const email = (req.body as { email?: unknown } | undefined)?.email;
      if (typeof email !== 'string' || !email.trim() || email.length > 320) { res.status(400).json({ error: 'one address' }); return; }
      let answer: unknown;
      try {
        answer = await lookUpAccount(pool, WHO, email, { on: true });
      } catch { no(res); return; }
      sayLeft(req, res);
      res.json(answer);
    }));
  }

  return router;
}
