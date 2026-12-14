import { ALPHA_DOORS } from './alphaDoors';

// TRUST Q5 - THE ALPHA RECORD (Nick ruled Q5 A, Dec 1; Fable accepted the plan Dec 2, 10:24 pm). The rules, and the SQL, with the database handed in so scripts/harness/alpha-record.mjs can prove every step on a stand-in.
//   WHO      only a writer the owner has marked (users.alpha_invited_at, scripts/invite-alpha.mjs), and only after she says yes (users.alpha_consent_at). alpha_asked_at remembers that she answered, so a "No thanks" is not asked again.
//   WHAT     one row per door opened: her id, the door (a word on the fixed list, alphaDoors.ts) and the day, stamped by the database. No time of day, no words, no names, no device, nothing the browser says but the door.
//   HOW LONG until she switches it off (her rows go in the same transaction), deletes her account (the table is on accountTables.ts), or the Alpha ends (alphaEnd, by the daily job after ALPHA_ENDS_ON, or scripts/end-alpha.mjs).
// No email, no name, no id and no door is ever logged here.

export interface Queryable { query(sql: string, params?: any[]): Promise<{ rows: any[]; rowCount?: number | null }> }
export interface Client extends Queryable { release(): void }
export interface Connectable { connect(): Promise<Client> }

export const ALPHA_MAX_PER_REQUEST = 100;
export const ALPHA_MAX_PER_DAY = 100;   // Fable, Dec 13: 500 -> 100 (ceiling about 360 MB -> 72 MB a year for 20 writers, measured at 105 bytes a row; a writer past 100 in a day loses the LATER opens of that day: the weekly writers-per-door number is the same unless a door was first opened by her after her 100th that day)
const listed = new Set<string>(ALPHA_DOORS);

/** ALPHA_ENDS_ON as the owner typed it: a real date, YYYY-MM-DD, or nothing. */
export function parseEndsOn(raw: string | undefined | null): string | null {
  const s = (raw ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s ? s : null;
}
/** The Alpha lasts through its last day (UTC) and is over from the next. It takes the setting as typed (env.ts holds it so): what is not a real date is no date. No date: not over. */
export function alphaEnded(endsOn: string | null, now: Date = new Date()): boolean {
  const last = parseEndsOn(endsOn);
  return last !== null && now.toISOString().slice(0, 10) > last;
}

async function inOneTransaction<T>(pool: Connectable, work: (client: Client) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('begin');
    const out = await work(client);
    await client.query('commit');
    return out;
  } catch (err) {
    try { await client.query('rollback'); } catch { /* the original error is the one that matters */ }
    throw err;
  } finally {
    client.release();
  }
}

export interface AlphaState { invited: boolean; asked: boolean; on: boolean }
export async function alphaState(db: Queryable, userId: string, ended: boolean): Promise<AlphaState> {
  const none = { invited: false, asked: false, on: false };
  if (ended) return none;
  const { rows } = await db.query(`select alpha_invited_at, alpha_consent_at, alpha_asked_at from users where id = $1 and account_deleted_at is null`, [userId]);
  const u = rows[0];
  if (!u || !u.alpha_invited_at) return none;
  return { invited: true, asked: !!u.alpha_asked_at, on: !!u.alpha_consent_at };
}

/** Her yes or no, from the card or the Settings switch. "No" deletes what is held in the same transaction. */
export async function alphaAnswer(pool: Connectable, userId: string, yes: boolean, ended: boolean): Promise<'ok' | 'not invited'> {
  if (ended) return 'not invited';
  return inOneTransaction(pool, async (client) => {
    const changed = await client.query(`update users set alpha_consent_at = case when $2 then now() else null end, alpha_asked_at = now() where id = $1 and alpha_invited_at is not null and account_deleted_at is null returning id`, [userId, yes]);
    if (!changed.rowCount) return 'not invited';
    if (!yes) await client.query(`delete from alpha_events where user_id = $1`, [userId]);
    return 'ok';
  });
}

/** Doors she opened, as the browser reports them. Keeps only listed words, only with her yes, up to the daily limit; says how many. Her row is locked meanwhile, so a switch-off cannot slip between the check and the write. */
export async function alphaNoteDoors(pool: Connectable, userId: string, doors: unknown, ended: boolean): Promise<number> {
  if (ended || !Array.isArray(doors)) return 0;
  const wanted = doors.slice(0, ALPHA_MAX_PER_REQUEST).filter((d): d is string => typeof d === 'string' && listed.has(d));
  if (wanted.length === 0) return 0;
  return inOneTransaction(pool, async (client) => {
    const may = await client.query(`select id from users where id = $1 and alpha_invited_at is not null and alpha_consent_at is not null and account_deleted_at is null for update`, [userId]);
    if (may.rows.length === 0) return 0;
    const today = await client.query(`select count(*)::int as n from alpha_events where user_id = $1 and at = current_date`, [userId]);
    const room = ALPHA_MAX_PER_DAY - Number(today.rows[0]?.n ?? 0);
    const kept = wanted.slice(0, Math.max(0, room));
    if (kept.length > 0) await client.query(`insert into alpha_events (user_id, door, at) select $1, d, current_date from unnest($2::text[]) as t(d)`, [userId, kept]);
    return kept.length;
  });
}

/** The Alpha is over: every row goes, and every mark and answer is cleared. Safe to run again. */
export async function alphaEnd(pool: Connectable): Promise<{ rows: number; writers: number }> {
  return inOneTransaction(pool, async (client) => {
    const gone = await client.query(`delete from alpha_events`);
    const cleared = await client.query(`update users set alpha_invited_at = null, alpha_consent_at = null, alpha_asked_at = null where alpha_invited_at is not null or alpha_consent_at is not null or alpha_asked_at is not null`);
    return { rows: gone.rowCount ?? 0, writers: cleared.rowCount ?? 0 };
  });
}
