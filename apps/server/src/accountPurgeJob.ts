import { pool } from './db';
import { purgeDeletedAccounts } from './accountDelete';

// TRUST T3: the daily purge (the rules are accountDelete.ts's). A minute after the server starts, then every 24 hours. It logs a count, never a name, an address or an id.
const DAY_MS = 24 * 60 * 60 * 1000;

export function startAccountPurge(): void {
  const run = () => {
    purgeDeletedAccounts(pool)
      .then((n) => { if (n > 0) console.log(`account purge: ${n} account${n === 1 ? '' : 's'} removed for good`); })
      .catch((err: { code?: string } | null) => console.error(`account purge failed (${err?.code ?? 'error'})`));
  };
  setTimeout(run, 60_000).unref();
  setInterval(run, DAY_MS).unref();
}
