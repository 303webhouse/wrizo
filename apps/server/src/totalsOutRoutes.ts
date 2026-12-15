import { Router, type Request, type Response } from 'express';
import { pool } from './db';
import { requireAuth } from './auth';
import { asyncHandler } from './asyncHandler';
import { rateLimit } from './rateLimit';

// TRUST S7a, "LEAVE ME OUT OF THE TOTALS" (Q12; notice sentence 4; Fable, Dec 14, 3:39 pm: build it OFF). Two routes, each for the signed-in writer's own account and nothing else:
//   GET  /api/totals-out          { out: boolean }        whether her switch is on
//   POST /api/totals-out { out }  { out: boolean }        turns it on or off; the first "on" time is kept; 400 unless `out` is a boolean
// The switch is one nullable column, users.totals_out_at. The counts that start from an account (dashCounts.ts) leave an account that is set when a week is counted; a week already stored is never recounted.
// OFF: the router has no route at all until the turn-on (TOTALS_OUT_ON), as the nightly totals job and the other counts are not on. The write shares a limit of 20 a minute for each account.
export const TOTALS_OUT_ON = false;

export interface TotalsOutOptions { on?: boolean; perMinute?: number }

export function totalsOutRouter(opts: TotalsOutOptions = {}): Router {
  const router = Router();
  if (!(opts.on ?? TOTALS_OUT_ON)) return router;
  const limit = rateLimit(opts.perMinute ?? 20, 60_000, (req: Request) => String(req.session.userId));

  router.get('/totals-out', requireAuth, asyncHandler(async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const r = await pool.query('select totals_out_at is not null as out from users where id = $1', [req.session.userId]);
    res.json({ out: r.rows[0]?.out === true });
  }));

  router.post('/totals-out', requireAuth, limit, asyncHandler(async (req: Request, res: Response) => {
    const out = (req.body as { out?: unknown } | undefined)?.out;
    if (typeof out !== 'boolean') { res.status(400).end(); return; }
    // the first time it was turned on is kept: a second "on" changes nothing
    const r = await pool.query(
      `update users set totals_out_at = case when $2::boolean then coalesce(totals_out_at, now()) else null end
        where id = $1 returning totals_out_at is not null as out`,
      [req.session.userId, out]);
    res.json({ out: r.rows[0]?.out === true });
  }));

  return router;
}
