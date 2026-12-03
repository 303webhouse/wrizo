import { Router, type Request, type Response } from 'express';
import { pool } from './db';
import { requireAuth } from './auth';
import { asyncHandler } from './asyncHandler';
import { rateLimit } from './rateLimit';
import { ACCOUNT_TABLES, EXPORT_COLUMNS, EXPORT_NEVER } from './accountTables';
import { softDeleteAccount } from './accountDelete';

// TRUST T2 - DOWNLOAD EVERYTHING, the server's half. GET /api/account/export gives the signed-in writer every row she owns, from every table in accountTables.ts, as one JSON
// file. Her own rows only (each statement is scoped by her session's user id); the password's hash and nothing else secret is left out (EXPORT_NEVER). The desktop turns this
// into the files she opens (store/accountExport.ts). Behind requireAuth, and 6 a minute at most: it reads a whole account.

// a bytea column (a box's picture) would serialise as a list of numbers; base64 is what a file can hold
function plain(value: unknown): unknown {
  return Buffer.isBuffer(value) ? { base64: value.toString('base64') } : value;
}

/** her rows from one table, minus the never-exported columns. The table and key names come from the fixed list in accountTables.ts, never from the request. */
export async function readAccountTable(table: string, key: string, userId: string): Promise<Record<string, unknown>[]> {
  const { rows } = await pool.query(`select ${EXPORT_COLUMNS[table] ?? '*'} from ${table} where ${key} = $1`, [userId]);
  return rows.map((row: Record<string, unknown>) => {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(row)) {
      if ((EXPORT_NEVER as readonly string[]).includes(k)) continue;
      out[k] = plain(v);
    }
    return out;
  });
}

// TRUST T3 - DELETE MY ACCOUNT. POST /api/account/delete with { confirm: "delete" } (the word she types). Instant for her: the account is stamped, every sign-in ends, this response clears the cookie. The server keeps
// her rows for DELETE_GRACE_DAYS (accountDelete.ts), so a recovery is possible by scripts/restore-account.mjs. 5 a minute at most.
export const DELETE_CONFIRM_WORD = 'delete';

export const accountRouter = Router();
accountRouter.use(requireAuth);

accountRouter.post('/account/delete', rateLimit(5, 60_000), asyncHandler(async (req: Request, res: Response) => {
  if (String(req.body?.confirm ?? '').trim().toLowerCase() !== DELETE_CONFIRM_WORD) {
    res.status(400).json({ error: 'Type the word to confirm' });
    return;
  }
  await softDeleteAccount(pool, req.session.userId as string);
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.setHeader('Clear-Site-Data', '"cache"');   // a sign-out like any other (auth.ts's /logout says why)
    res.status(204).end();
  });
}));

accountRouter.get('/account/export', rateLimit(6, 60_000), asyncHandler(async (req: Request, res: Response) => {
  const userId = req.session.userId as string;
  const tables: Record<string, Record<string, unknown>[]> = {};
  for (const { table, key } of ACCOUNT_TABLES) tables[table] = await readAccountTable(table, key, userId);
  res.setHeader('Cache-Control', 'no-store');
  res.json({ format: 'wrizo-account-export', version: 1, exportedAt: new Date().toISOString(), tables });
}));
