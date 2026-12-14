import { Router, type Request, type Response } from 'express';
import { pool } from './db';
import { requireAuth } from './auth';
import { asyncHandler } from './asyncHandler';
import { rateLimit } from './rateLimit';

// TRUST S7d, THE SUPPORT COPY, 30 DAYS (Q15; notice sentence 7; Fable, Dec 14, 3:39 pm: build it OFF). When she sends us a Page or Board because something is wrong, we keep that ONE copy to look into it and delete it after 30 days at most.
//   GET /api/support-copy   { left }: how many she may still send today and nothing else (it is how the app knows the control is there)
//   POST /api/support-copy { kind: 'page' | 'board', record: {..} }   204; 400 for anything else (another kind, a record that is not an object, one over 4,000,000 characters, any other key); 429 for a sixth in a day
//   purgeSupportCopies(db)   deletes every copy 30 days old or older and says how many; the daily run (accountPurgeJob.ts) calls it
// support_copies(id, user_id, kind, made_at, body) holds that and nothing else. NO route reads a body back and no role of the dashboard can reach the table: the only reader of a body is the database's owner, by hand, in Railway's own window
// (never a lane, never a script that holds an address). Her download carries her own copies and her delete removes them (accountTables.ts). OFF: the router has no route until the turn-on (SUPPORT_COPY_ON).
export const SUPPORT_COPY_ON = false;

export const SUPPORT_KEEP_DAYS = 30;
const PER_DAY = 5;

interface Db { query(sql: string, params?: unknown[]): Promise<{ rows: any[]; rowCount?: number | null }> }

export async function purgeSupportCopies(db: Db): Promise<number> {
  const r = await db.query(`delete from support_copies where made_at <= now() - interval '30 days'`);
  return r.rowCount ?? 0;
}

export interface SupportCopyOptions { on?: boolean; perMinute?: number }

export function supportCopyRouter(opts: SupportCopyOptions = {}): Router {
  const router = Router();
  if (!(opts.on ?? SUPPORT_COPY_ON)) return router;
  const limit = rateLimit(opts.perMinute ?? 10, 60_000, (req: Request) => String(req.session.userId));
  router.get('/support-copy', requireAuth, asyncHandler(async (req: Request, res: Response) => {
    const r = await pool.query(`select count(*)::int as n from support_copies where user_id = $1 and made_at > now() - interval '1 day'`, [req.session.userId]);
    res.setHeader('Cache-Control', 'no-store');
    res.json({ left: Math.max(0, PER_DAY - r.rows[0].n) });
  }));
  router.post('/support-copy', requireAuth, limit, asyncHandler(async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    const keys = body && typeof body === 'object' ? Object.keys(body) : [];
    const kind = body?.kind;
    const record = body?.record;
    if (keys.length !== 2 || !keys.includes('kind') || !keys.includes('record')) { res.status(400).end(); return; }
    if (kind !== 'page' && kind !== 'board') { res.status(400).end(); return; }
    if (record === null || typeof record !== 'object' || Array.isArray(record)) { res.status(400).end(); return; }
    const text = JSON.stringify(record);
    if (text.length > 4_000_000) { res.status(400).end(); return; }
    // five a day for each account: the sixth is refused
    const r = await pool.query(
      `insert into support_copies (user_id, kind, body)
       select $1, $2, $3::jsonb where (select count(*) from support_copies where user_id = $1 and made_at > now() - interval '1 day') < 5
       returning id`,
      [req.session.userId, kind, text]);
    if (r.rows.length === 0) { res.status(429).end(); return; }
    res.status(204).end();
  }));
  return router;
}
