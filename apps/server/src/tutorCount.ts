import { pool } from './db';

// TRUST S6a, THE TUTOR'S DAILY COUNT, THE WRITER (Q7; Fable, Dec 14, 9:31 am). tutor.ts says one word, "asked" or "stopped", each time a daily budget lets a call through or refuses one (setTutorCounter, held by scripts/harness/tutor-count.mjs).
// This adds one to today's total of that word in tutor_daily(day, kind, n), the UTC day from the database's own clock. It is handed no account, no words and no model, so it can keep none. A failure is let go: a count never stops an ask.
// OFF (TUTOR_COUNT_ON) until the turn-on: index.ts hands this to the Tutor only when it is true, and the table is made by the wall (dashWall.ts), which nothing calls yet.
export const TUTOR_COUNT_ON = false;

export function noteTutorCount(kind: unknown): void {
  if (kind !== 'asked' && kind !== 'stopped') return;
  pool.query(
    `insert into tutor_daily (day, kind, n) values ((now() at time zone 'utc')::date, $1, 1)
     on conflict (day, kind) do update set n = tutor_daily.n + 1`,
    [kind],
  ).catch(() => {});
}
