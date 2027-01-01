import { pool } from './db';
import { env } from './env';
import { purgeDeletedAccounts } from './accountDelete';
import { sweepUnnamedFiles } from './fileRoutes';
import { alphaEnd, alphaEnded, parseEndsOn } from './alphaRecord';
import { purgeSupportCopies } from './supportCopies';
import { eventsFromEnv, queueDeleted, startEventSender } from './signerEvents';

// TRUST T3: the daily purge (the rules are accountDelete.ts's), and the file store's sweep of files nothing names (fileRoutes.ts). A minute after the server starts, then every 24 hours. It logs a count, never a name, an address or an id.
// TRUST Q5: the same daily run deletes the Alpha record once the Alpha is over (ALPHA_ENDS_ON; alphaRecord.ts). It logs a count, and only when something was removed.
const DAY_MS = 24 * 60 * 60 * 1000;

export function startAccountPurge(): void {
  if (env.alphaEndsOn && !parseEndsOn(env.alphaEndsOn)) console.error('ALPHA_ENDS_ON is not a date written YYYY-MM-DD, so the Alpha has no end date yet');
  // TRUST, the signer: with its settings there, each account removed for good is queued for Read in the same step (signerEvents.ts), and the queue is sent once a minute
  const events = eventsFromEnv();
  startEventSender(pool, events);
  const run = () => {
    purgeDeletedAccounts(pool, new Date(), events ? (client, id) => queueDeleted(client, events, id) : undefined)
      .then((n) => { if (n > 0) console.log(`account purge: ${n} account${n === 1 ? '' : 's'} removed for good`); })
      .catch((err: { code?: string } | null) => console.error(`account purge failed (${err?.code ?? 'error'})`));
    sweepUnnamedFiles()
      .then((n) => { if (n > 0) console.log(`file sweep: ${n} file${n === 1 ? '' : 's'} nothing had named for a week, removed`); })
      .catch((err: { code?: string } | null) => console.error(`file sweep failed (${err?.code ?? 'error'})`));
    // TRUST S7d (Q15): a support copy is kept 30 days at most
    purgeSupportCopies(pool)
      .then((n) => { if (n > 0) console.log(`support copies: ${n} removed after 30 days`); })
      .catch((err: { code?: string } | null) => console.error(`support copy purge failed (${err?.code ?? 'error'})`));
    if (alphaEnded(env.alphaEndsOn)) {
      alphaEnd(pool)
        .then((r) => { if (r.rows > 0 || r.writers > 0) console.log(`alpha record: the Alpha is over; ${r.rows} rows removed`); })
        .catch((err: { code?: string } | null) => console.error(`alpha record: could not be removed (${err?.code ?? 'error'}); it will be tried again`));
    }
  };
  setTimeout(run, 60_000).unref();
  setInterval(run, DAY_MS).unref();
}
