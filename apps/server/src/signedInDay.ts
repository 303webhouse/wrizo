import type { Request, Response, NextFunction, RequestHandler } from 'express';

// TRUST, THE DAY LAST SIGNED IN (Nick, Dec 15, 2:10 pm: "Day last signed into would be good, too"; Fable, 2:12 pm). users.last_signed_in_on is a UTC day and never a time. It is written when she signs in or makes her account, and read only by
// the owner's account lookup (dashWall.ts, support_desk.look_up). It is part of her row, so it is in her download and goes with her delete.
// It watches the answer of the two routes from outside (index.ts), so auth.ts is untouched: only a POST to /login or /register that succeeded, with a session that is hers, is noted. A failure to write it is let go: it never touches the sign-in.
// ON since notice sentence 13 is up (Nick's yes to its words, Jan 1, 2027, 11:43 am).
export const SIGNED_IN_DAY_ON = true;

interface Db { query(sql: string, params?: unknown[]): Promise<unknown> }

export async function noteSignedInDay(db: Db, userId: string, on: boolean = SIGNED_IN_DAY_ON): Promise<void> {
  if (!on) return;
  try {
    await db.query(
      `update users set last_signed_in_on = (now() at time zone 'utc')::date where id = $1 and last_signed_in_on is distinct from (now() at time zone 'utc')::date`,
      [userId],
    );
  } catch { /* a day not written is a day not written */ }
}

const WAYS_IN = ['/login', '/register'];

/** Mounted on /auth, ahead of the auth router. */
export function signedInDayWatch(db: Db, on: boolean = SIGNED_IN_DAY_ON): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    if (on && req.method === 'POST' && WAYS_IN.includes(req.path)) {
      res.on('finish', () => {
        const userId = req.session?.userId;
        if (userId && res.statusCode >= 200 && res.statusCode < 300) void noteSignedInDay(db, userId, on);
      });
    }
    next();
  };
}
