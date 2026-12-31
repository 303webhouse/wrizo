// TRUST step C3c, second half: THE NIGHTLY TOTALS JOB. On since the dashboard went live (Dec 30, Nick's word of 4:49 pm): index.ts starts it at boot (startDashJob, at the foot). Held by apps/server/scripts/dash-job-pg.mjs on a real Postgres.
//
// One night's work, in one transaction, as the FILLING ROLE (dash_fill, which may read only the named columns and add totals):
//   1. the weeks whose ACCOUNT numbers are due (the day after the week ends): open, joined, leaving;
//   2. the weeks whose SESSION numbers are due (three days after that): everything else, grouped by the week's open accounts as already STORED, so every tile of a week shares one group;
//   3. the months whose COMING-BACK is due (38 days after the month ends).
// Which spans are due is dashWeeks.ts, the counting is dashCounts.ts, the floor is dashRows.ts through dashFloor.ts, and the table checks every row a second time. A span is written once: a second run the same night writes nothing. Oldest first, at most eight of each a night.
// A failure never reaches the app: runDashJob logs the error's CODE only (never its words, which may carry values) and returns.
import type { Pool } from 'pg';
import { weekCounts, monthCohort, weekVisits, dayTutor, dayStorage } from './dashCounts';
import { spansDue, addDays } from './dashWeeks';
import { accountRows, sessionRows, cohortRows, visitRows, tutorRows, storageRows } from './dashRows';
import type { TotalRow } from './dashRows';

/** On since Dec 30. With it false nothing is counted or stored. */
export const DASH_JOB_ON = true;
/** The first Monday the dashboard counts from, and the first month whose joiners it follows. Both are set when the job is turned on. */
export const DASH_FIRST_DAY = '2027-01-11';   // the first Monday at least seven days after the notice of Dec 30, so every writer has a week to find the switch first
export const DASH_FIRST_MONTH = '2027-02-01';   // not January: the app's mend to what a sitting records (L132) was not live by December 31, and a month half wrong costs trust (Fable, Dec 30)

// S5 First Steps' visit totals are counted on the server itself, so they are due the day after the week with the account numbers: no phone is off the network for them
const VISITS_LAG = 'accounts' as const;

// S6a the Tutor's daily totals are counted on the server itself, so a day is due the day after it
const TUTOR_LAG = 'accounts' as const;

/** firstDailyDay: the first day whose Tutor totals are kept (S6a). Without it the job writes no day numbers. */
export interface JobOptions { firstDay: string; firstMonth: string; firstDailyDay?: string }
export interface JobResult { wrote: string[] }

interface Db { query(sql: string, params?: unknown[]): Promise<{ rows: any[] }> }

async function filled(db: Db, span: 'week' | 'month' | 'day', measure: string, part = ''): Promise<string[]> {
  const r = await db.query('select starts::text as starts from dash.totals where span = $1 and measure = $2 and part = $3', [span, measure, part]);
  return r.rows.map((x) => String(x.starts));
}

async function put(db: Db, rows: TotalRow[]): Promise<void> {
  for (const r of rows) {
    await db.query(
      'insert into dash.totals (span, starts, measure, part, value, how, of_group) values ($1, $2::date, $3, $4, $5, $6, $7) on conflict do nothing',
      [r.span, r.starts, r.measure, r.part, r.value, r.how, r.of_group]);
  }
}

/** One night's work for the day given (UTC, 'YYYY-MM-DD'). It never reads the clock and has no switch: the caller decides when it runs. */
export async function fillDashTotals(pool: Pool, today: string, opts: JobOptions): Promise<JobResult> {
  const client = await pool.connect();
  const wrote: string[] = [];
  try {
    await client.query('begin');
    await client.query('set local role dash_fill');
    for (const start of spansDue({ span: 'week', lag: 'accounts', today, firstDay: opts.firstDay, filled: await filled(client, 'week', 'accounts_open') })) {
      await put(client, accountRows(start, await weekCounts(client, start)));
      wrote.push(`week ${start} accounts`);
    }
    for (const start of spansDue({ span: 'week', lag: VISITS_LAG, today, firstDay: opts.firstDay, filled: await filled(client, 'week', 'visits_first_step', 'started') })) {
      await put(client, visitRows(start, await weekVisits(client, start)));
      wrote.push(`week ${start} first steps`);
    }
    for (const start of spansDue({ span: 'week', lag: 'sessions', today, firstDay: opts.firstDay, filled: await filled(client, 'week', 'writers_wrote') })) {
      const open = (await client.query(`select value::int as v from dash.totals where span = 'week' and starts = $1::date and measure = 'accounts_open' and part = ''`, [start])).rows[0];
      await put(client, sessionRows(start, await weekCounts(client, start), open && open.v !== null ? Number(open.v) : null));
      wrote.push(`week ${start} sessions`);
    }
    if (opts.firstDailyDay) {
      for (const start of spansDue({ span: 'day', lag: TUTOR_LAG, today, firstDay: opts.firstDailyDay, filled: await filled(client, 'day', 'tutor_asks') })) {
        await put(client, tutorRows(start, await dayTutor(client, start)));
        wrote.push(`day ${start} tutor`);
      }
      // S6b storage is how it stands NOW, not history: a night the job missed is never made up with today's size, so only yesterday's row is ever written
      const yesterday = addDays(today, -1);
      const due = spansDue({ span: 'day', lag: TUTOR_LAG, today, firstDay: opts.firstDailyDay, filled: await filled(client, 'day', 'storage_db_bytes') });
      if (due.length > 0 && due[due.length - 1] === yesterday) {
        await put(client, storageRows(yesterday, await dayStorage(client)));
        wrote.push(`day ${yesterday} storage`);
      }
    }
    for (const start of spansDue({ span: 'month', lag: 'cohort', today, firstDay: opts.firstMonth, filled: await filled(client, 'month', 'writers_joined') })) {
      await put(client, cohortRows(start, await monthCohort(client, start)));
      wrote.push(`month ${start} coming back`);
    }
    await client.query('commit');
    return { wrote };
  } catch (e) {
    await client.query('rollback').catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

/** A failure's code and nothing else: its words may carry values. */
function failureName(e: unknown): string {
  const code = e && typeof e === 'object' ? (e as { code?: unknown }).code : undefined;
  return typeof code === 'string' && /^[A-Za-z0-9_]{1,20}$/.test(code) ? code : 'error';
}

/** One night's pass: the switch, the clock, and the promise that nothing it does can stop the app. */
export async function runDashJob(pool: Pool): Promise<void> {
  if (!DASH_JOB_ON) return;
  try {
    const done = await fillDashTotals(pool, todayUtc(), { firstDay: DASH_FIRST_DAY, firstMonth: DASH_FIRST_MONTH, firstDailyDay: DASH_FIRST_DAY });
    console.log(`dash job: ran, ${done.wrote.length} written`);
  } catch (e) {
    console.error(`dash job failed: ${failureName(e)}`);
  }
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Started at boot (index.ts), as the account purge runs: a minute after, then every 24 hours. A span is written once, so a restart writes nothing twice. */
export function startDashJob(pool: Pool): void {
  if (!DASH_JOB_ON) return;
  setTimeout(() => { void runDashJob(pool); }, 60_000).unref();
  setInterval(() => { void runDashJob(pool); }, DAY_MS).unref();
}
