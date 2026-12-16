import { createHmac, randomBytes } from 'node:crypto';
import { Router, type Request, type Response, type NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from './db';
import { rateLimit } from './rateLimit';
import { asyncHandler } from './asyncHandler';
import { env } from './env';
// The cost and the minimum length live in passwordHash.ts so the owner-run scripts hash exactly as sign-up does.
import { BCRYPT_COST, MIN_PASSWORD_LENGTH, hashPassword } from './passwordHash';

// ITEM 224, ROUND 2 — a fixed hash to compare against when no account
// matches the email, so sign-in runs the SAME ONE bcrypt.compare either
// way: an unknown email used to skip it entirely (`user ? compare(...) :
// false`), which is a timing tell an attacker can use to learn which
// emails have accounts. The dummy password is never a real one and never
// read back; only the hash's own cost matters, which matches real users'
// (BCRYPT_COST). Computed once at module load, not per request.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync('item224-round2-timing-parity-only', BCRYPT_COST);

// ITEM 224, ROUND 3 (URGENT, Fable 2026-10-01) — a per-ACCOUNT failed-login
// THROTTLE, independent of the per-IP limiter below: that one is defeated
// by spreading attempts against ONE account across many IPs. INTERIM (in
// memory, no schema, resets on restart) — named as such, not the lasting
// shape. Keyed by the email actually attempted (whether or not it belongs
// to a real account — the throttled reply is identical either way, so this
// adds no new way to learn an email exists).
//
// REVISED FROM ROUND 2's hard lockout, same day: NEVER AN INDEFINITE LOCK.
// After 8 failures, an attempt SLOWS to at most one per minute — it never
// stops outright, so the account's own owner, typing the right password,
// gets back in on their very next attempt once a minute has passed, not
// after waiting out a fixed window. The count itself clears after 15
// QUIET minutes — no attempt of ANY kind, throttled or not, for that long
// — not a fixed timer from the 8th failure: an attacker who keeps trying
// (even once a minute) keeps the window alive exactly because they are
// still not quiet.
const FAILED_LOGIN_THRESHOLD = 8;
const THROTTLE_INTERVAL_MS = 60 * 1000;       // once throttled: at most one attempt per minute
const QUIET_CLEAR_MS = 15 * 60 * 1000;        // 15 minutes with NO attempt clears the count
// TRUST (Fable, Dec 6, 4:55 am, condition 1): the table holds a HASH of the address (trimmed, lower-cased by the caller; keyed with a random per-process key that is never stored or logged), not the address:
// a memory dump or a stray log of this map names no one. It is bounded as it was: a key leaves 15 quiet minutes after its last attempt (pruneFailedLogins), and a restart clears it.
const EMAIL_KEY = randomBytes(32);
function emailKey(email: string): string {
  return createHmac('sha256', EMAIL_KEY).update(email).digest('hex');
}
const failedLogins = new Map<string, { count: number; lastAttemptAt: number }>();
function pruneFailedLogins(now: number): void {
  for (const [k, v] of failedLogins) {
    if (now - v.lastAttemptAt >= QUIET_CLEAR_MS) failedLogins.delete(k);
  }
}
// Checked BEFORE the real password check. true = refuse THIS attempt
// without touching the database or bcrypt; false = let it through (either
// under the threshold, or a full throttle interval has passed since the
// last attempt — exactly one attempt gets in per interval, never zero).
function isLoginThrottled(email: string): boolean {
  const now = Date.now();
  pruneFailedLogins(now);
  const entry = failedLogins.get(emailKey(email));
  if (!entry || entry.count < FAILED_LOGIN_THRESHOLD) return false;
  if (now - entry.lastAttemptAt < THROTTLE_INTERVAL_MS) {
    // Being refused is itself an attempt for "quiet" purposes — it must
    // NOT let the 15-minute clock expire out from under an attacker who is
    // still actively (if slowly) trying.
    entry.lastAttemptAt = now;
    return true;
  }
  return false;
}
function recordFailedLogin(email: string): void {
  const now = Date.now();
  const entry = failedLogins.get(emailKey(email));
  if (!entry || now - entry.lastAttemptAt >= QUIET_CLEAR_MS) {
    failedLogins.set(emailKey(email), { count: 1, lastAttemptAt: now });
  } else {
    entry.count += 1;
    entry.lastAttemptAt = now;
  }
}
function clearFailedLogins(email: string): void {
  failedLogins.delete(emailKey(email));
}

// ITEM 224 — session fixation: issue a FRESH session id at the moment a
// session gains an identity (sign-in or account creation), rather than
// reusing whatever anonymous session id the browser already held. Wraps
// express-session's own callback-style `regenerate` as a Promise; nothing
// of value lives in the pre-auth session to carry forward.
function regenerateSession(req: Request): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => (err ? reject(err) : resolve()));
  });
}

interface UserRow {
  /** Only on /me's row. */
  joined?: string;
  id: string;
  email: string;
  pass_hash: string;
  name: string | null;
}

// Guard for /api/* routes: 401 unless a session user exists.
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (!req.session.userId) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  next();
}

export const authRouter = Router();

// TRUST (Fable, Dec 6, 4:55 am: "GO, one tip, the figures as you set them"). THE LIMITER WAS ONE BUCKET FOR EVERYTHING: twenty a minute for an address across login, register, logout, /me and signup-status.
// Every start of the app, every window and the phone asks /me, so a class, an office or a writing group behind one address was refused sign-in, and a start that drew the 429 was read as "no connection".
// Only login and register GUESS anything, so only they keep a tight bucket (one for the two, 60 a minute per address: thirty people signing in at the bell are fine; the per-ACCOUNT throttle above is what stops
// thirty guesses at one email). /me, /logout and /signup-status only read her own cookie or a yes/no: a loose bucket (300 a minute) keyed by the account when there is one, else by the address, that exists only
// to stop a stuck loop. /forgot and /reset carry their own limits (resetRoutes.ts). Every refusal carries Retry-After (rateLimit.ts).
function askerKey(req: Request): string {
  return req.session?.userId ? 'u:' + req.session.userId : req.ip || req.socket.remoteAddress || 'unknown';
}
const guessLimiter = rateLimit(60, 60_000);
authRouter.use(['/login', '/register'], guessLimiter);
const readLimiter = rateLimit(300, 60_000, askerKey);
authRouter.use(['/me', '/logout', '/signup-status'], readLimiter);

// ITEM 224, ROUND 2 — public (no auth, nothing account-specific): lets the
// sign-up screen know WHETHER it should show the form at all, so a closed
// gate reads as "by invitation" from the first paint, never as a 503 the
// writer only discovers after filling in a form and pressing Create.
authRouter.get('/signup-status', (_req: Request, res: Response) => {
  res.json({ open: env.inviteCodes.length > 0 });
});

authRouter.post('/register', asyncHandler(async (req: Request, res: Response) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const name = String(req.body?.name || '').trim().slice(0, 80) || null;
  // ITEM 224 — the invite code. Read and checked before anything expensive
  // (bcrypt, the DB) runs, so a bad or missing code costs the server nothing.
  const code = String(req.body?.code || '').trim();

  // The 18+ confirmation (Fable, Nov 18): the browser's tick is not the gate, this is. Only the boolean true passes.
  // Answered first, so a caller without the tick always reads this one refusal (the client maps the code to its
  // authAdultRequired line). The value is checked and dropped: nothing about it is stored. (adult-gate.mjs)
  if (req.body?.adult !== true) {
    res.status(400).json({ error: 'adult_required' });
    return;
  }

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    res.status(400).json({ error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` });
    return;
  }
  // ITEM 224 — sign-up by invite code, until launch. An EMPTY configured
  // list is a server misconfiguration (no codes were ever set), answered
  // honestly as "not open" rather than silently admitted — fails closed.
  if (env.inviteCodes.length === 0) {
    res.status(503).json({ error: 'Registration is not open right now' });
    return;
  }
  if (!env.inviteCodes.includes(code)) {
    res.status(403).json({ error: 'Invalid invite code' });
    return;
  }

  const passHash = await hashPassword(password);
  try {
    const { rows } = await pool.query<UserRow>(
      `insert into users (email, pass_hash, name) values ($1, $2, $3) returning id, email, pass_hash, name`,
      [email, passHash, name],
    );
    const user = rows[0];
    await regenerateSession(req);
    req.session.userId = user.id;
    res.status(201).json({ id: user.id, email: user.email, name: user.name });
  } catch (err: any) {
    if (err?.code === '23505') {
      // ITEM 224, ROUND 2 — a NEUTRAL reply: the previous wording ("an
      // account with that email already exists") confirmed the email's
      // registered to anyone who tried it, whether or not it was theirs.
      // Same status family as every other register refusal above (400) —
      // the status code itself no longer distinguishes this reason either.
      res.status(400).json({ error: 'Could not create an account with that information.' });
      return;
    }
    throw err;
  }
}));

authRouter.post('/login', asyncHandler(async (req: Request, res: Response) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  // ITEM 224, ROUND 3 — checked before the query/compare, so a throttled
  // attempt costs the server nothing further. Never a flat refusal: once a
  // full THROTTLE_INTERVAL_MS has passed, the very next attempt is let
  // through on its own merits.
  if (isLoginThrottled(email)) {
    res.setHeader('Retry-After', String(THROTTLE_INTERVAL_MS / 1000));   // the throttle lets one attempt in per interval
    res.status(429).json({ error: 'Too many attempts. Try again in a moment.' });
    return;
  }

  const { rows } = await pool.query<UserRow>(
    // TRUST T3: a deleted account (account_deleted_at stamped) is refused like an unknown one: same compare, same 401, so nothing says an account was ever here
    `select id, email, pass_hash, name from users where email = $1 and account_deleted_at is null`,
    [email],
  );
  const user = rows[0];
  // ITEM 224, ROUND 2 — ALWAYS one compare, real hash or the fixed dummy
  // one — see DUMMY_PASSWORD_HASH's own comment for why.
  const ok = await bcrypt.compare(password, user ? user.pass_hash : DUMMY_PASSWORD_HASH);
  if (!ok || !user) {
    recordFailedLogin(email);
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }
  clearFailedLogins(email);
  await regenerateSession(req);
  req.session.userId = user.id;
  res.json({ id: user.id, email: user.email, name: user.name });
}));

// TRUST (Fable, Dec 3): signing out also tells the browser to drop its kept copies (pictures and files are served for a year, so they could outlive the sign-in on a shared computer). The cache only: "storage" would
// erase what is still waiting on the device. accountRoutes.ts's delete sends the same; scripts/harness/signout-clear.mjs holds both.
authRouter.post('/logout', (req: Request, res: Response) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.setHeader('Clear-Site-Data', '"cache"');
    res.status(204).end();
  });
});

authRouter.get('/me', asyncHandler(async (req: Request, res: Response) => {
  if (!req.session.userId) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  const { rows } = await pool.query<UserRow>(
    // the day she joined, for the app's one line when the Privacy notice has changed (desktop store/noticeLine.ts)
    `select id, email, pass_hash, name, to_char(created_at at time zone 'UTC', 'YYYY-MM-DD') as joined from users where id = $1 and account_deleted_at is null`,
    [req.session.userId],
  );
  const user = rows[0];
  if (!user) {
    req.session.destroy(() => {});
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  res.json({ id: user.id, email: user.email, name: user.name, joined: user.joined });
}));
