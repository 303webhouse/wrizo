// Bring back a deleted account, from the operator's own terminal, while it is still inside its 14 days.
//
// WHY: "Delete my account" (TRUST T3, Nick Dec 1, 3:26 pm) is instant for the writer but the server keeps her rows for 14 days. If she writes to the contact address
// on the privacy page and asks to come back, the owner runs this ONCE, from their own machine, against the production database. Nothing in the app can do it.
//
// RUN (from the repo root, in a terminal on the owner's own computer, logged in to Railway):
//   railway run --service Postgres node apps/server/scripts/restore-account.mjs
// `--service Postgres` hands the script that service's DATABASE_PUBLIC_URL, which a laptop can reach (as with set-password.mjs).
//
// WHAT IT DOES: asks for the account's email (shown as you type it); if that account was deleted 14 days ago or less, clears its deleted mark so she can sign in again with her
// own password, and everything she had is there. It prints exactly one line: "restored", "too late" (the daily purge has taken it, or is about to: nothing can bring it back),
// "not deleted" or "no such account".
//
// WHAT IT NEVER DOES: print the email back, print the database URL or any connection detail, write anything to a file or a log, or take the email from the command line or the
// environment. Errors print a short code, never a message.
//
// GRACE_DAYS MIRRORS apps/server/src/accountTables.ts (DELETE_GRACE_DAYS); scripts/harness/account-delete.mjs fails if they differ.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { normalizeEmail, readLine } from './set-password.mjs';
import { noteAfter } from './staff-note.mjs';

const require = createRequire(import.meta.url);

export const GRACE_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

// The whole effect, pure over any object with .query: 'restored' | 'too late' | 'not deleted' | 'no such account'.
export async function restoreAccount(client, email, now = new Date()) {
  const found = await client.query(`select account_deleted_at from users where email = $1`, [email]);
  if (found.rows.length === 0) return 'no such account';
  const stamped = found.rows[0].account_deleted_at;
  if (stamped === null || stamped === undefined) return 'not deleted';
  if (new Date(stamped).getTime() <= now.getTime() - GRACE_DAYS * DAY_MS) return 'too late';
  await client.query(`update users set account_deleted_at = null where email = $1 and account_deleted_at is not null`, [email]);
  return 'restored';
}

async function main() {
  if (!process.stdin.isTTY) {
    console.error('Run this in a terminal you are typing into (it reads the email from the keyboard).');
    process.exit(2);
  }
  const url = process.env.DATABASE_PUBLIC_URL || process.env.DATABASE_URL;
  if (!url) { console.error('No database connection is set. Run it as: railway run --service Postgres node apps/server/scripts/restore-account.mjs'); process.exit(2); }
  const email = normalizeEmail(await readLine('Account email: ', { hidden: false }));
  if (!email) { console.error('No email entered.'); process.exit(2); }

  const { Pool } = require('pg');
  // Railway's Postgres is reached over TLS with a self-signed chain (db.ts does the same).
  const pool = new Pool({ connectionString: url, ssl: { rejectUnauthorized: false }, max: 1 });
  try {
    const result = await restoreAccount(pool, email);
    console.log(result);
    if (result === 'restored') await noteAfter(pool, email, 'account_restored', 'restored at your request');   // Q14: the list she can see in Settings
  } catch (err) {
    console.error(`Could not finish (${err && err.code ? err.code : 'error'}). Nothing was changed.`);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main().catch((err) => { console.error(err && err.message === 'cancelled' ? 'Cancelled. Nothing was changed.' : 'Could not finish. Nothing was changed.'); process.exit(1); });
}
