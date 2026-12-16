// Mark one account as an invited Alpha writer, from the operator's own terminal.
//
// WHY: the Alpha record (TRUST Q5; Nick ruled Q5 A, Dec 1) is offered only to the writers the owner has invited. Marking an account does not record anything: at her next sign-in Wrizo asks her, and only her yes starts it.
//
// RUN (from the repo root, in a terminal on the owner's own computer, logged in to Railway), once for each writer:
//   railway run --service Postgres node apps/server/scripts/invite-alpha.mjs
// `--service Postgres` hands the script that service's DATABASE_PUBLIC_URL, which a laptop can reach (as with set-password.mjs).
//
// WHAT IT DOES: asks for the account's email (shown as you type it) and prints exactly one line: "invited", "already invited" or "no such account".
//
// WHAT IT NEVER DOES: print the email back, print the database URL or any connection detail, write anything to a file or a log, or take the email from the command line or the environment. Errors print a short code, never a message.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { normalizeEmail, readLine } from './set-password.mjs';
import { noteAfter } from './staff-note.mjs';

const require = createRequire(import.meta.url);

// The whole effect, pure over any object with .query: 'invited' | 'already invited' | 'no such account'.
export async function inviteAlpha(client, email) {
  const found = await client.query(`select id, alpha_invited_at from users where email = $1 and account_deleted_at is null`, [email]);
  if (found.rows.length === 0) return 'no such account';
  if (found.rows[0].alpha_invited_at) return 'already invited';
  await client.query(`update users set alpha_invited_at = now() where email = $1 and account_deleted_at is null and alpha_invited_at is null`, [email]);
  return 'invited';
}

async function main() {
  if (!process.stdin.isTTY) {
    console.error('Run this in a terminal you are typing into (it reads the email from the keyboard).');
    process.exit(2);
  }
  const url = process.env.DATABASE_PUBLIC_URL || process.env.DATABASE_URL;
  if (!url) { console.error('No database connection is set. Run it as: railway run --service Postgres node apps/server/scripts/invite-alpha.mjs'); process.exit(2); }
  const email = normalizeEmail(await readLine('Account email: ', { hidden: false }));
  if (!email) { console.error('No email entered.'); process.exit(2); }

  const { Pool } = require('pg');
  // Railway's Postgres is reached over TLS with a self-signed chain (db.ts does the same).
  const pool = new Pool({ connectionString: url, ssl: { rejectUnauthorized: false }, max: 1 });
  try {
    const result = await inviteAlpha(pool, email);
    console.log(result);
    if (result === 'invited') await noteAfter(pool, email, 'alpha_invited', 'invited to the Alpha');   // Q14: the list she can see in Settings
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
