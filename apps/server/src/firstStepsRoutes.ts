import { Router, type Request, type Response } from 'express';
import { pool } from './db';
import { rateLimit } from './rateLimit';
import { asyncHandler } from './asyncHandler';

// TRUST S5, FIRST STEPS (Nick's Q10; notice sentence 2; Fable's go, Dec 14, 5:40 am). Before an account exists the dashboard has nobody to count, so each visit that reaches a first step adds ONE to a daily total.
//   POST /api/first-step  { step: 'started' | 'reached' | 'theme' }  ->  204, no body, no cookie, always (a capped day answers the same: nobody is told)
// The table, first_steps_daily(day, step, n), holds a UTC day, a step and a number. It has no id, no address, no time of day and no account; this file reads no session, no cookie, no header and no address of its own.
// The only thing that ever sees an address is the limiter below, which keeps it in memory for a minute and forgets it. A daily cap of 10,000 a step keeps one visitor from filling the table with noise.
// OFF: the route is not there until the turn-on (FIRST_STEPS_ON), as the nightly job is not (dashJob.ts). It is mounted in index.ts BEFORE the session middleware so no session can touch the answer.
export const FIRST_STEPS_ON = false;

const STEPS = ['started', 'reached', 'theme'];
const PER_ADDRESS = 30; // a minute; a page load makes at most three
const DAILY_CAP = 10000; // a step, a day

export interface FirstStepsOptions { on?: boolean; perAddress?: number; cap?: number }

export function firstStepsRouter(opts: FirstStepsOptions = {}): Router {
  const router = Router();
  if (!(opts.on ?? FIRST_STEPS_ON)) return router;
  const cap = opts.cap ?? DAILY_CAP;
  router.post('/first-step', rateLimit(opts.perAddress ?? PER_ADDRESS, 60_000), asyncHandler(async (req: Request, res: Response) => {
    const step = (req.body as { step?: unknown } | undefined)?.step;
    if (typeof step !== 'string' || !STEPS.includes(step)) { res.status(400).end(); return; }
    // one add; at the cap the row is left alone (the answer is the same either way)
    await pool.query(
      `insert into first_steps_daily (day, step, n) values ((now() at time zone 'utc')::date, $1, 1)
       on conflict (day, step) do update set n = first_steps_daily.n + 1 where first_steps_daily.n < $2`,
      [step, cap]);
    res.status(204).end();
  }));
  return router;
}
