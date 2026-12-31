import { signText, signerFromEnv, pairwiseSub, type Signer } from './signer';
import { clientsFromEnv, type ReadClient } from './signerSignIn';

// TRUST: THE SIGNER, THIRD SLICE, "ACCOUNT DELETED" (identity draft 1 §3b, signed by Nick Nov 4; the outbox approved by him the same day; the ten-line plan of Dec 30, line 7: it ships with the sign-in).
// Held by scripts/signer-events-pg.mjs.
//
// WHEN: at the PURGE, the day her account is removed for good (14 days after she asks), in the same step as the removal. Not when she presses Delete: Wrizo can give her account back within those days,
//       and what Read deletes cannot be given back.
// WHAT: {type:"account.deleted", id, sub, deletedAt} to each client's events address, signed ES256 with the sign-in keys in "Wrizo-Signature: t=..,v1=..,kid=..". No email, no name.
// KEPT: one row in read_events until Read answers 200: the client, her id in it, when she asked, and the tries. Never her account's id.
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

export function eventsFromEnv(): EventDeps | null {
  const signer = signerFromEnv(true);
  if (!signer) return null;
  const clients = clientsFromEnv();
  return clients.length ? { signer, clients } : null;
}

/** Inside the purge's own transaction: one event a client, or an error, and then the account is not removed. */
export async function queueDeleted(db: Db, deps: EventDeps, userId: string): Promise<void> {
  const { rows } = await db.query('select account_deleted_at from users where id = $1', [userId]);
  const asked = rows[0]?.account_deleted_at;
  if (!asked) return;
  for (const c of deps.clients) await db.query('insert into read_events (client_id, sub, deleted_at) values ($1, $2, $3)', [c.id, pairwiseSub(deps.signer, c.id, userId), asked]);
}

/** One try. A redirect is not followed, and ten seconds is the most it waits. */
export const postEvent: Post = async (to, headers, body) => {
  const r = await fetch(to, { method: 'POST', headers, body, redirect: 'manual', signal: AbortSignal.timeout(10_000) });
  return r.status;
};

/** Send what is due. Only a 200 ends an event (Read's "done", "already done" and "never heard of her"). */
export async function sendDue(db: Db, deps: EventDeps, { now = Date.now(), post = postEvent }: { now?: number; post?: Post } = {}): Promise<{ sent: number; kept: number; gaveUp: number }> {
  const done = { sent: 0, kept: 0, gaveUp: 0 };
  const { rows } = await db.query('select id, client_id, sub, deleted_at, created_at, attempts from read_events where gave_up_at is null and next_try_at <= $1 order by next_try_at limit $2', [new Date(now), AT_ONCE]);
  for (const row of rows) {
    const client = deps.clients.find((c) => c.id === row.client_id);
    const body = JSON.stringify({ type: 'account.deleted', id: row.id, sub: row.sub, deletedAt: new Date(row.deleted_at).toISOString() });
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
      await db.query('delete from read_events where id = $1', [row.id]);
      done.sent += 1;
      continue;
    }
    const attempts = Number(row.attempts) + 1;
    const over = now - new Date(row.created_at).getTime() >= GIVE_UP_MS;
    await db.query('update read_events set attempts = $2, next_try_at = $3, gave_up_at = $4 where id = $1', [row.id, attempts, new Date(now + Math.min(2 ** (attempts - 1), 60) * MINUTE), over ? new Date(now) : null]);
    if (over) {
      done.gaveUp += 1;
      console.error('signer: an account-deleted event was not delivered in 72 hours; it is kept in read_events');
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
    sendDue(db, deps)
      .then((r) => { if (r.sent > 0) console.log(`signer: ${r.sent} account-deleted event${r.sent === 1 ? '' : 's'} delivered`); })
      .catch((err: { code?: string } | null) => console.error(`signer: the account-deleted events could not be sent (${err?.code ?? 'error'})`))
      .finally(() => { running = false; });
  };
  setTimeout(run, 30_000).unref();
  setInterval(run, MINUTE).unref();
}
