import { ACCOUNT_TABLES, DELETE_GRACE_DAYS } from './accountTables';

// TRUST T3 - "DELETE MY ACCOUNT" (Nick, Dec 1, 3:26 pm: "Instant for the User, but we should keep an account available for 14 days"). The rules, and the SQL, with the database handed in so scripts/harness/account-delete.mjs
// can prove every step on a stand-in.
//   softDeleteAccount   stamps her row (users.account_deleted_at) and ends every one of her sign-ins, in ONE transaction. For her it is instant: sign-in and /auth/me refuse a stamped account exactly as they refuse an unknown one.
//                       Her rows are untouched for DELETE_GRACE_DAYS, so scripts/restore-account.mjs can bring her back.
//   purgeDeletedAccounts  the daily job: accounts stamped DELETE_GRACE_DAYS ago or longer are removed from every table in accountTables.ts, `users` last, one transaction each, behind a database lock so two copies of the server never both run.
// No email, no name and no id is ever logged here.

export interface Queryable { query(sql: string, params?: any[]): Promise<{ rows: any[]; rowCount?: number | null }> }
export interface Client extends Queryable { release(): void }
export interface Connectable { connect(): Promise<Client> }

const DAY_MS = 24 * 60 * 60 * 1000;
const PURGE_LOCK_KEY = 7240114;   // any one number; the same on every copy of the server

async function rollbackQuietly(client: Queryable): Promise<void> {
  try { await client.query('rollback'); } catch { /* the original error is the one that matters */ }
}

/** true when her account was just stamped; false when it already was (or does not exist) and nothing changed. Throws, with nothing half-done, if her sign-ins could not be ended. */
export async function softDeleteAccount(pool: Connectable, userId: string): Promise<boolean> {
  const client = await pool.connect();
  try {
    await client.query('begin');
    const stamped = await client.query(`update users set account_deleted_at = now() where id = $1 and account_deleted_at is null returning id`, [userId]);
    if (!stamped.rowCount) { await client.query('rollback'); return false; }
    // connect-pg-simple's table: every device she is signed in on
    await client.query(`delete from session where sess->>'userId' = $1`, [userId]);
    await client.query('commit');
    return true;
  } catch (err) {
    await rollbackQuietly(client);
    throw err;
  } finally {
    client.release();
  }
}

/** how many accounts were removed for good. `beforeRemove` runs inside each account's own transaction, before its rows go (signerEvents.ts: what Read must hear); if it fails, that account is not removed. */
export async function purgeDeletedAccounts(pool: Connectable, now: Date = new Date(), beforeRemove?: (client: Queryable, userId: string) => Promise<void>): Promise<number> {
  const client = await pool.connect();
  let purged = 0;
  try {
    const lock = await client.query('select pg_try_advisory_lock($1) as locked', [PURGE_LOCK_KEY]);
    if (!lock.rows[0] || !lock.rows[0].locked) return 0;
    try {
      const cutoff = new Date(now.getTime() - DELETE_GRACE_DAYS * DAY_MS);
      const due = await client.query(`select id from users where account_deleted_at is not null and account_deleted_at <= $1`, [cutoff]);
      for (const row of due.rows) {
        const id = String(row.id);
        try {
          await client.query('begin');
          if (beforeRemove) await beforeRemove(client, id);
          await client.query(`delete from session where sess->>'userId' = $1`, [id]);
          // the table and key names come from the fixed list in accountTables.ts, never from a request
          for (const { table, key } of ACCOUNT_TABLES.slice().reverse()) await client.query(`delete from ${table} where ${key} = $1`, [id]);
          await client.query('commit');
          purged += 1;
        } catch (err) {
          await rollbackQuietly(client);
          console.error(`account purge: one account could not be removed (${(err as { code?: string } | null)?.code ?? 'error'}); it will be tried again`);
        }
      }
    } finally {
      await client.query('select pg_advisory_unlock($1)', [PURGE_LOCK_KEY]);
    }
  } finally {
    client.release();
  }
  return purged;
}
