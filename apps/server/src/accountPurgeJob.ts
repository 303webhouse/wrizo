import { pool } from './db';
import { purgeDeletedAccounts } from './accountDelete';
import { sweepUnnamedFiles } from './fileRoutes';

// TRUST T3: the daily purge (the rules are accountDelete.ts's), and the file store's sweep of files nothing names (fileRoutes.ts). A minute after the server starts, then every 24 hours. It logs a count, never a name, an address or an id.
const DAY_MS = 24 * 60 * 60 * 1000;

export function startAccountPurge(): void {
  const run = () => {
    purgeDeletedAccounts(pool)
      .then((n) => { if (n > 0) console.log(`account purge: ${n} account${n === 1 ? '' : 's'} removed for good`); })
      .catch((err: { code?: string } | null) => console.error(`account purge failed (${err?.code ?? 'error'})`));
    sweepUnnamedFiles()
      .then((n) => { if (n > 0) console.log(`file sweep: ${n} file${n === 1 ? '' : 's'} nothing had named for a week, removed`); })
      .catch((err: { code?: string } | null) => console.error(`file sweep failed (${err?.code ?? 'error'})`));
  };
  setTimeout(run, 60_000).unref();
  setInterval(run, DAY_MS).unref();
}
