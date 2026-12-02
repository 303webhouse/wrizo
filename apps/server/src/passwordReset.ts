import { createHash, randomBytes } from 'crypto';
import { MIN_PASSWORD_LENGTH } from './passwordHash';
import type { Connectable, Queryable } from './accountDelete';
import type { SendMail } from './mailer';

// TRUST T5 - PASSWORD RESET BY EMAIL. The rules and the SQL, with the database, the sender and the clock handed in so scripts/harness/password-reset.mjs can prove every step on stand-ins.
//   requestReset  asks for a link. It ALWAYS looks the same from outside (resetRoutes.ts answers 202 whatever happens here), so it never says whether an address has an account. For a live account it stores ONLY the token's hash,
//                 an expiry 60 minutes out and the time of the ask, and mails the link. A second ask inside a minute does nothing; after a minute a fresh token replaces the old one.
//   completeReset  spends the token: one transaction sets the new password's hash, clears the token (it works once) and ends every sign-in of hers.
// The link's web address is a SETTING (APP_BASE_URL), never read from a request: a request's own host can be forged to point a reset mail somewhere else. Nothing here logs an address, a token or a password.
export const RESET_MINUTES = 60;
export const RESET_MIN_GAP_MS = 60 * 1000;

const MINUTE_MS = 60 * 1000;
const LOOKS_LIKE_AN_ADDRESS = /^[^\s@]+@[^\s@]+$/;

export function newToken(): string {
  return randomBytes(32).toString('base64url');
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function requestReset(db: Queryable, send: SendMail, baseUrl: string | null, emailRaw: string, now: Date = new Date(), makeToken: () => string = newToken): Promise<void> {
  const email = String(emailRaw ?? '').trim().toLowerCase();
  if (!baseUrl || !LOOKS_LIKE_AN_ADDRESS.test(email)) return;
  const found = await db.query(`select id, reset_requested_at from users where email = $1 and account_deleted_at is null`, [email]);
  const row = found.rows[0];
  if (!row) return;
  const last = row.reset_requested_at ? new Date(row.reset_requested_at).getTime() : null;
  if (last !== null && now.getTime() - last < RESET_MIN_GAP_MS) return;
  const userId = String(row.id);
  const token = makeToken();
  const expires = new Date(now.getTime() + RESET_MINUTES * MINUTE_MS);
  await db.query(`update users set reset_token_hash = $2, reset_expires_at = $3, reset_requested_at = $4 where id = $1`, [userId, hashToken(token), expires, now]);
  const sent = await send({
    to: email,
    subject: 'Reset your Wrizo password',
    text: [
      'Someone asked to reset the password for your Wrizo account.',
      '',
      'If that was you, open this link within an hour:',
      `${baseUrl}/#/?reset=${token}`,
      '',
      'It works once. If it was not you, ignore this email: nothing changes until the link is used.',
    ].join('\n'),
  });
  // a plain line for the operator (a wrong key, an unverified sending domain): never the address, the key or the link
  if (!sent) console.error('password reset: the mail service did not accept a mail');
}

export type ResetResult = 'ok' | 'invalid' | 'weak';

export async function completeReset(pool: Connectable, token: string, newPassword: string, hashFn: (password: string) => Promise<string>, now: Date = new Date()): Promise<ResetResult> {
  if (typeof newPassword !== 'string' || newPassword.length < MIN_PASSWORD_LENGTH) return 'weak';
  if (typeof token !== 'string' || token.length === 0) return 'invalid';
  const passHash = await hashFn(newPassword);
  const client = await pool.connect();
  try {
    await client.query('begin');
    const spent = await client.query(
      `update users set pass_hash = $2, reset_token_hash = null, reset_expires_at = null where reset_token_hash = $1 and reset_expires_at > $3 and account_deleted_at is null returning id`,
      [hashToken(token), passHash, now],
    );
    if (!spent.rowCount) { await client.query('rollback'); return 'invalid'; }
    // connect-pg-simple's table: every device she was signed in on
    await client.query(`delete from session where sess->>'userId' = $1`, [String(spent.rows[0].id)]);
    await client.query('commit');
    return 'ok';
  } catch (err) {
    try { await client.query('rollback'); } catch { /* the original error is the one that matters */ }
    throw err;
  } finally {
    client.release();
  }
}
