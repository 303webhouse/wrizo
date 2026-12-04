// End the Alpha now: delete the whole Alpha record, from the operator's own terminal.
//
// WHY: the Privacy notice promises that when the Alpha ends, all of the record is deleted (TRUST Q5). The server's daily job does it once the date in the ALPHA_ENDS_ON setting has passed; this does it the same minute, if the owner wants.
//
// RUN (from the repo root, in a terminal on the owner's own computer, logged in to Railway):
//   railway run --service Postgres node apps/server/scripts/end-alpha.mjs
//
// WHAT IT DOES: asks you to type the word end. Then it deletes every row of the record and clears every invitation and answer, in one transaction, and prints one line with the number of rows removed. Anything else typed changes nothing.
// It cannot be undone. WHAT IT NEVER DOES: print an email, a name, an id or any connection detail, or write anything to a file or a log. Errors print a short code, never a message.
//
// THE TWO STATEMENTS MIRROR apps/server/src/alphaRecord.ts (alphaEnd); scripts/harness/alpha-record.mjs runs both and fails if they differ.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { readLine } from './set-password.mjs';

const require = createRequire(import.meta.url);

// The whole effect, pure over any object with .query (one connection): 'ended: N rows removed' | 'nothing changed'.
export async function endAlpha(client, typed) {
  if (String(typed ?? '').trim().toLowerCase() !== 'end') return 'nothing changed';
  await client.query('begin');
  try {
    const gone = await client.query(`delete from alpha_events`);
    await client.query(`update users set alpha_invited_at = null, alpha_consent_at = null, alpha_asked_at = null where alpha_invited_at is not null or alpha_consent_at is not null or alpha_asked_at is not null`);
    await client.query('commit');
    return `ended: ${gone.rowCount ?? 0} rows removed`;
  } catch (err) {
    try { await client.query('rollback'); } catch { /* the original error is the one that matters */ }
    throw err;
  }
}

async function main() {
  if (!process.stdin.isTTY) {
    console.error('Run this in a terminal you are typing into (it asks before it deletes).');
    process.exit(2);
  }
  const url = process.env.DATABASE_PUBLIC_URL || process.env.DATABASE_URL;
  if (!url) { console.error('No database connection is set. Run it as: railway run --service Postgres node apps/server/scripts/end-alpha.mjs'); process.exit(2); }
  const typed = await readLine('This deletes the whole Alpha record and cannot be undone. Type end to do it: ', { hidden: false });

  const { Pool } = require('pg');
  // Railway's Postgres is reached over TLS with a self-signed chain (db.ts does the same).
  const pool = new Pool({ connectionString: url, ssl: { rejectUnauthorized: false }, max: 1 });
  let client;
  try {
    client = await pool.connect();
    console.log(await endAlpha(client, typed));
  } catch (err) {
    console.error(`Could not finish (${err && err.code ? err.code : 'error'}). Nothing was changed.`);
    process.exitCode = 1;
  } finally {
    if (client) client.release();
    await pool.end();
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main().catch((err) => { console.error(err && err.message === 'cancelled' ? 'Cancelled. Nothing was changed.' : 'Could not finish. Nothing was changed.'); process.exit(1); });
}
