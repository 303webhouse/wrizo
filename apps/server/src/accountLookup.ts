import type { Pool } from 'pg';

// TRUST, THE ACCOUNT LOOKUP (Nick's yes, Dec 15, 2:03 pm: "I should be able to look up if a specific account is active"; Fable, 2:05 pm: build it OFF). The owner types the address a writer wrote from and gets five facts about that one account.
// The work is in the database (dashWall.ts, support_desk.look_up): it writes the lookup into dash.opened and then answers. This file switches to the lookup's role, asks, and COMMITS BEFORE IT RETURNS: an answer whose record did not stay is never
// handed back. The address is a parameter and nothing more: it is not logged, not stored and not in any error this throws.
// ON since notice sentence 13 is up (Nick's yes to its words, Jan 1, 2027, 11:43 am). Its one caller is the dashboard's own door (dashDoor.ts). Held by scripts/account-lookup-pg.mjs on a real Postgres.
export const ACCOUNT_LOOKUP_ON = true;

export type LookupAnswer =
  | { kind: 'off' }
  | { kind: 'none' }
  | { kind: 'found'; madeOn: string; alpha: string; leftOut: boolean; state: string; lastSignedInOn: string | null };

export async function lookUpAccount(pool: Pool, who: string, typed: string, opts: { on?: boolean } = {}): Promise<LookupAnswer> {
  if (!(opts.on ?? ACCOUNT_LOOKUP_ON)) return { kind: 'off' };
  const client = await pool.connect();
  try {
    await client.query('begin');
    await client.query('set local role dash_support');
    const res = await client.query(
      `select made_on::text as made_on, alpha, left_out, state, last_signed_in_on::text as last_signed_in_on from support_desk.look_up($1, $2)`,
      [who, typed],
    );
    await client.query('commit');
    const r = res.rows[0];
    return r ? { kind: 'found', madeOn: r.made_on, alpha: r.alpha, leftOut: r.left_out, state: r.state, lastSignedInOn: r.last_signed_in_on } : { kind: 'none' };
  } catch (e) {
    await client.query('rollback').catch(() => {});
    // the code and nothing else: a database error's words can carry what was typed
    const code = e && typeof e === 'object' ? (e as { code?: unknown }).code : undefined;
    throw Object.assign(new Error('account lookup failed'), { code: typeof code === 'string' ? code : 'error' });
  } finally {
    client.release();
  }
}
