import { Router, type Request, type Response } from 'express';
import { pool } from './db';
import { requireAuth } from './auth';
import { asyncHandler } from './asyncHandler';

// TRUST S7c, WHAT STAFF DID ON HER ACCOUNT, AND THE LIST SHE CAN SEE (Q14; notice sentence 6 as mended; Fable, Dec 14, 3:39 pm: build it OFF). One row, in staff_actions(id, user_id, at, what, why), each time someone at Wrizo
// acts on HER account: the word is one of the short list below (the table holds the same list), the line is one plain sentence of 200 characters at most. No body, no address, no copy of anything.
//   noteStaffAction(db, userId, what, why)   writes one row; says true, or false for a word off the list or a line that is empty or too long (it never throws on those)
//   GET /api/staff-actions                   her own rows only, newest first: { items: [{ day, what, why }] } (a UTC day, never a time, never an id or an account); never cached
// The hand-run scripts (set-password, restore-account, invite-alpha) write their own row through scripts/staff-note.mjs after they act. OFF: the router has no route until the turn-on (STAFF_LIST_ON).
// Her download carries the list and her delete removes it (accountTables.ts).
export const STAFF_LIST_ON = false;

export const STAFF_WHAT = ['account_restored', 'password_set', 'alpha_invited'] as const;
export const STAFF_WHY_MAX = 200;
const LIST_MAX = 100;

interface Db { query(sql: string, params?: unknown[]): Promise<{ rows: any[] }> }

export async function noteStaffAction(db: Db, userId: string, what: string, why: string): Promise<boolean> {
  const line = typeof why === 'string' ? why.trim() : '';
  if (!(STAFF_WHAT as readonly string[]).includes(what) || line.length < 1 || line.length > STAFF_WHY_MAX) return false;
  await db.query('insert into staff_actions (user_id, what, why) values ($1, $2, $3)', [userId, what, line]);
  return true;
}

export interface StaffListOptions { on?: boolean }

export function staffActionsRouter(opts: StaffListOptions = {}): Router {
  const router = Router();
  if (!(opts.on ?? STAFF_LIST_ON)) return router;
  router.get('/staff-actions', requireAuth, asyncHandler(async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const r = await pool.query(
      `select to_char(at at time zone 'utc', 'YYYY-MM-DD') as day, what, why from staff_actions where user_id = $1 order by at desc, id desc limit ${LIST_MAX}`,
      [req.session.userId]);
    res.json({ items: r.rows });
  }));
  return router;
}
