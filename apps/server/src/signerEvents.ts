import { signText, signerFromEnv, pairwiseSub, type Signer } from './signer';
import { clientsFromEnv, type ReadClient } from './signerSignIn';

// TRUST: THE SIGNER, THIRD SLICE, WHAT READ HEARS ABOUT AN ACCOUNT (identity draft 1 §3b and its appendix, signed by Nick Nov 4, the outbox approved by him the same day; Fable, Dec 30, 9:58 pm: "two moments, not one").
// Held by scripts/signer-events-pg.mjs.
//
// WHAT: {type, id, sub, <when>} to each client's events address, signed ES256 with the sign-in keys in "Wrizo-Signature: t=..,v1=..,kid=..". No email, no name.
//   account.closing   (closingAt)   she pressed Delete my account. Read may answer it and do nothing yet.
//   account.reopened  (reopenedAt)  she was brought back inside her 14 days.
//   account.deleted   (deletedAt)   the PURGE removed her account for good, in the same step. Nothing Read deletes can be given back, so never sooner.
// HOW "closing" AND "reopened" ARE FOUND: once a minute the server looks at who has asked to be deleted and at what it has already told. So nothing in the press or in the restore script changes, and no
//   field is added to an account. (The restore script holds only the database's address: it could not work out her id in Read.)
// KEPT: one row in read_events for each client and writer id, holding the newest word. It goes when Read answers 200, except "closing", which is remembered until she is back or gone. Never her account's id.
//   A newer word takes the older one's place; nothing takes the place of "deleted".
// TRIES: after 1, 2, 4 minutes and so on, an hour at most; after 72 hours it is given up, kept, and said once in the log.
//
// IT FOLLOWS THE SETTINGS, NOT THE SWITCH (SIGNER_ON): with no signer settings nothing is queued and nothing is sent. Once they are there, a deletion reaches Read even if the sign-in is switched off
// again afterwards, because writers may already be in Read. Read answers 200 for an id it has never seen.

export interface EventDeps { signer: Signer; clients: ReadClient[] }
interface Db { query(sql: string, params?: any[]): Promise<{ rows: any[] }> }
export type Post = (to: string, headers: Record<string, string>, body: string) => Promise<number>;

const MINUTE = 60_000;
const GIVE_UP_MS = 72 * 60 * MINUTE;
const AT_ONCE = 20;

type Kind = 'closing' | 'reopened' | 'deleted';
const WHEN: Record<Kind, string> = { closing: 'closingAt', reopened: 'reopenedAt', deleted: 'deletedAt' };

export function eventsFromEnv(): EventDeps | null {
  const signer = signerFromEnv(true);
  if (!signer) return null;
  const clients = clientsFromEnv();
  return clients.length ? { signer, clients } : null;
}

/** The newest word about one writer id takes the older one's place, and starts its tries afresh. */
async function put(db: Db, kind: Kind, clientId: string, sub: string, at: Date): Promise<void> {
  await db.query(
    `insert into read_events (kind, client_id, sub, at) values ($1, $2, $3, $4)
     on conflict (client_id, sub) do update set id = gen_random_uuid(), kind = excluded.kind, at = excluded.at, created_at = now(), next_try_at = now(), attempts = 0, sent_at = null, gave_up_at = null
     where read_events.kind <> 'deleted' or excluded.kind = 'deleted'`,
    [kind, clientId, sub, at],
  );
}

/** Who has asked to be deleted, against what Read has been told: "closing" for a new one, "reopened" for one who is back. */
export async function noteClosings(db: Db, deps: EventDeps): Promise<void> {
  // one statement, so one moment's view of both: the purge cannot slip between them and make a removed account look like one brought back
  const { rows } = await db.query(
    `select id::text as who, account_deleted_at as at, null::text as client_id, null::text as sub from users where account_deleted_at is not null
     union all select null, null, client_id, sub from read_events where kind = 'closing'`,
  );
  const pressed = new Map<string, { client: string; sub: string; at: Date }>();
  for (const r of rows.filter((x) => x.who)) for (const c of deps.clients) {
    const sub = pairwiseSub(deps.signer, c.id, r.who);
    pressed.set(`${c.id} ${sub}`, { client: c.id, sub, at: r.at });
  }
  const told = rows.filter((x) => !x.who);
  const known = new Set(told.map((r) => `${r.client_id} ${r.sub}`));
  for (const [key, p] of pressed) if (!known.has(key)) await put(db, 'closing', p.client, p.sub, p.at);
  for (const r of told) {
    if (!pressed.has(`${r.client_id} ${r.sub}`) && deps.clients.some((c) => c.id === r.client_id)) await put(db, 'reopened', r.client_id, r.sub, new Date());
  }
}

/** Inside the purge's own transaction: one event a client, or an error, and then the account is not removed. */
export async function queueDeleted(db: Db, deps: EventDeps, userId: string): Promise<void> {
  const { rows } = await db.query('select account_deleted_at from users where id = $1', [userId]);
  const asked = rows[0]?.account_deleted_at;
  if (!asked) return;
  for (const c of deps.clients) await put(db, 'deleted', c.id, pairwiseSub(deps.signer, c.id, userId), asked);
}

/** One try. A redirect is not followed, and ten seconds is the most it waits. */
export const postEvent: Post = async (to, headers, body) => {
  const r = await fetch(to, { method: 'POST', headers, body, redirect: 'manual', signal: AbortSignal.timeout(10_000) });
  return r.status;
};

/** Send what is due. Only a 200 ends a word (Read's "done", "already done" and "never heard of her"). */
export async function sendDue(db: Db, deps: EventDeps, { now = Date.now(), post = postEvent }: { now?: number; post?: Post } = {}): Promise<{ sent: number; kept: number; gaveUp: number }> {
  const done = { sent: 0, kept: 0, gaveUp: 0 };
  const { rows } = await db.query('select id, kind, client_id, sub, at, created_at, attempts from read_events where sent_at is null and gave_up_at is null and next_try_at <= $1 order by next_try_at limit $2', [new Date(now), AT_ONCE]);
  for (const row of rows) {
    const client = deps.clients.find((c) => c.id === row.client_id);
    const body = JSON.stringify({ type: `account.${row.kind}`, id: row.id, sub: row.sub, [WHEN[row.kind as Kind]]: new Date(row.at).toISOString() });
    const t = Math.floor(now / 1000);
    let status = 0;
    if (client) {
      try {
        status = await post(client.eventsTo, { 'content-type': 'application/json', 'Wrizo-Signature': `t=${t},v1=${signText(deps.signer, `${t}.${body}`)},kid=${deps.signer.kid}` }, body);
      } catch {
        status = 0;   // unreachable: the reason is not logged, it can quote the address and what was sent
      }
    }
    if (status === 200) {
      // by the id that was sent: a newer word written meanwhile has its own, and stays
      if (row.kind === 'closing') await db.query('update read_events set sent_at = $2 where id = $1', [row.id, new Date(now)]);
      else await db.query('delete from read_events where id = $1', [row.id]);
      done.sent += 1;
      continue;
    }
    const attempts = Number(row.attempts) + 1;
    const over = now - new Date(row.created_at).getTime() >= GIVE_UP_MS;
    await db.query('update read_events set attempts = $2, next_try_at = $3, gave_up_at = $4 where id = $1', [row.id, attempts, new Date(now + Math.min(2 ** (attempts - 1), 60) * MINUTE), over ? new Date(now) : null]);
    if (over) {
      done.gaveUp += 1;
      console.error(`signer: an account.${row.kind} event was not delivered in 72 hours; it is kept in read_events`);
    } else done.kept += 1;
  }
  return done;
}

/** Once a minute, one run at a time. Nothing to start without the settings. */
export function startEventSender(db: Db, deps: EventDeps | null): void {
  if (!deps) return;
  let running = false;
  const run = (): void => {
    if (running) return;
    running = true;
    noteClosings(db, deps)
      .then(() => sendDue(db, deps))
      .then((r) => { if (r.sent > 0) console.log(`signer: ${r.sent} account event${r.sent === 1 ? '' : 's'} delivered`); })
      .catch((err: { code?: string } | null) => console.error(`signer: the account events could not be sent (${err?.code ?? 'error'})`))
      .finally(() => { running = false; });
  };
  setTimeout(run, 30_000).unref();
  setInterval(run, MINUTE).unref();
}
